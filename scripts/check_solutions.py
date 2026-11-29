#!/usr/bin/env python3
"""Kompilerer (og der det finnes tester: kjører) fasitene i src/content/kode/*.yaml.

  atmega162 → avr-gcc -mmcu=atmega162
  sam3x     → arm-none-eabi-gcc -mcpu=cortex-m3 med SAM3X-headere (sett SAM_HEADERS)
  generisk  → gcc (vert). Feltet `test` kompileres sammen med fasiten og kjøres.

Startkoden kompileres også, med mindre `startkode_kompilerer: false` (f.eks. «finn feilen»-oppgaver
der feilen er en kompileringsfeil).

Bruk: python3 scripts/check_solutions.py [ID ...]
"""
import os, sys, glob, subprocess, tempfile, yaml

ROOT = os.path.join(os.path.dirname(__file__), '..', 'src', 'content', 'kode')
SAM = os.environ.get('SAM_HEADERS', '/home/claude/ext/ext_node2/sam')

def cmd(mcu, src, obj):
    if mcu == 'atmega162':
        return ['avr-gcc', '-mmcu=atmega162', '-Os', '-std=gnu11', '-Wall', '-Wextra',
                '-Werror=implicit-function-declaration', '-c', src, '-o', obj]
    if mcu == 'sam3x':
        inc = []
        for d in ('', '/sam3x/include', '/sam3x/source', '/cmsis'):
            inc += ['-isystem', SAM + d]
        return ['arm-none-eabi-gcc', '-mcpu=cortex-m3', '-mthumb', '-std=gnu11', '-O2', '-D__SAM3X8E__',
                *inc, '-Wall', '-Wextra', '-Werror=implicit-function-declaration', '-c', src, '-o', obj]
    return ['gcc', '-std=c11', '-O2', '-Wall', '-Wextra', '-Werror=implicit-function-declaration', '-c', src, '-o', obj]

def compile_code(mcu, code, tmp, name):
    src = os.path.join(tmp, name + '.c'); obj = src[:-2] + '.o'
    open(src, 'w').write(code)
    r = subprocess.run(cmd(mcu, src, obj), capture_output=True, text=True)
    warn = [l for l in r.stderr.splitlines() if 'warning:' in l]
    return r.returncode == 0, r.stderr, warn

def run_test(code, test, tmp, name):
    src = os.path.join(tmp, name + '_test.c'); exe = src[:-2]
    open(src, 'w').write(code + '\n\n/* ---- test ---- */\n#include <assert.h>\n#include <stdio.h>\n' + test)
    r = subprocess.run(['gcc', '-std=c11', '-O2', '-Wall', '-Wextra', src, '-o', exe, '-lm'], capture_output=True, text=True)
    if r.returncode: return False, r.stderr
    r = subprocess.run([exe], capture_output=True, text=True, timeout=10)
    return r.returncode == 0, r.stdout + r.stderr

only = set(sys.argv[1:])
fails = 0; n = 0
with tempfile.TemporaryDirectory() as tmp:
    for p in sorted(glob.glob(os.path.join(ROOT, '*.yaml'))):
        for k in yaml.safe_load(open(p, encoding='utf-8')) or []:
            kid = k['id']
            if only and kid not in only: continue
            if k.get('kompiler') is False: print(f'{kid}: (hoppet over – kompiler: false)'); continue
            n += 1
            mcu = k.get('mcu', 'generisk')
            if k.get('type') == 'analyse':
                ok, err, warn = compile_code(mcu, k['kode'], tmp, kid + '_kode')
                status = 'OK' if ok and not warn else ('ADVARSEL' if ok else 'FEIL')
                if status == 'FEIL': fails += 1
                print(f'{kid} [{mcu}]: {status} (analysekode)')
                if not ok or warn: print('   ' + err.strip()[:2000])
                continue
            ok, err, warn = compile_code(mcu, k['fasit'], tmp, kid + '_fasit')
            status = 'OK' if ok and not warn else ('ADVARSEL' if ok else 'FEIL')
            msg = []
            if not ok or warn: msg.append(err.strip())
            if ok and k.get('test'):
                tok, out = run_test(k['fasit'], k['test'], tmp, kid)
                if not tok: status = 'FEIL'; msg.append('TEST: ' + out.strip())
                else: status += ' +test'
            if k.get('startkode') and k.get('startkode_kompilerer', True):
                sok, serr, _ = compile_code(mcu, k['startkode'], tmp, kid + '_start')
                if not sok: status = 'FEIL'; msg.append('STARTKODE: ' + serr.strip())
            elif k.get('startkode_kompilerer') is False:
                sok, _, _ = compile_code(mcu, k['startkode'], tmp, kid + '_start')
                if sok: status = 'FEIL'; msg.append('STARTKODE skulle ikke kompilere, men gjorde det')
            if status.startswith('FEIL'): fails += 1
            print(f'{kid} [{mcu}]: {status}')
            for m in msg: print('   ' + m.replace('\n', '\n   ')[:3000])
print(f'\n{n} fasiter sjekket, {fails} feil')
sys.exit(1 if fails else 0)
