#!/usr/bin/env python3
"""Validerer innholdet i src/content: quiz-YAML, kodeoppgaver, eksamenssett og kryssreferanser.

Kjør: python3 scripts/validate_content.py
Avslutter med kode 1 ved feil, slik at det kan brukes i CI/bygg.
"""
import os, re, sys, glob
import yaml

ROOT = os.path.join(os.path.dirname(__file__), '..', 'src', 'content')
errors, warnings = [], []
def err(m): errors.append(m)
def warn(m): warnings.append(m)

QUIZ_TYPES = {'mc', 'multi', 'tf', 'num', 'text', 'match', 'code', 'slots', 'fields', 'gen'}
GENERATORS = {'spi', 'canarb', 'canstuff', 'uart', 'timer', 'adc', 'minnekart', 'canbittiming'}
NORMALISERE = {'hex', 'tall', 'bin', 'liste', 'tekst'}
FIGURER = {'buck', 'boost', 'lm7805', 'i2c', 'node1', 'node2', 'hbro'}

def load(p):
    try:
        return yaml.safe_load(open(p, encoding='utf-8'))
    except Exception as e:
        err(f'{p}: YAML-feil: {e}')
        return None

# ---------- quiz ----------
quiz_ids = {}
for p in sorted(glob.glob(os.path.join(ROOT, 'quiz', '*.yaml'))):
    d = load(p)
    if d is None: continue
    if not isinstance(d, list): err(f'{p}: forventet liste'); continue
    for q in d:
        qid = q.get('id', '?')
        where = f'{os.path.basename(p)}:{qid}'
        if qid in quiz_ids: err(f'{where}: duplisert id (også i {quiz_ids[qid]})')
        quiz_ids[qid] = os.path.basename(p)
        t = q.get('type')
        if t not in QUIZ_TYPES: err(f'{where}: ukjent type {t}'); continue
        if t != 'gen' and not q.get('sporsmal'): err(f'{where}: mangler sporsmal')
        if q.get('niva') not in (1, 2, 3): warn(f'{where}: niva mangler/ugyldig')
        if not q.get('kilde'): warn(f'{where}: mangler kilde')
        if t in ('mc', 'multi'):
            alt = q.get('alternativer') or []
            n = sum(1 for a in alt if a.get('riktig') is True)
            if len(alt) < 2: err(f'{where}: for få alternativer')
            if t == 'mc' and n != 1: err(f'{where}: mc må ha nøyaktig ett riktig svar (har {n})')
            if t == 'multi' and n < 1: err(f'{where}: multi uten riktige')
            for a in alt:
                if 'riktig' not in a or not isinstance(a.get('riktig'), bool): err(f'{where}: alternativ uten boolsk riktig: {a.get("tekst")!r}')
        elif t == 'tf':
            ps = q.get('pastander') or []
            if not ps: err(f'{where}: tf uten pastander')
            for s in ps:
                if not isinstance(s.get('svar'), bool): err(f'{where}: påstand uten boolsk svar')
        elif t == 'num':
            if not isinstance(q.get('svar'), (int, float)): err(f'{where}: num uten numerisk svar')
            if 'toleranse' not in q: warn(f'{where}: num uten toleranse')
        elif t == 'text':
            if not isinstance(q.get('svar'), list) or not q['svar']: err(f'{where}: text uten svarliste')
            if q.get('normaliser') and q['normaliser'] not in NORMALISERE: err(f'{where}: ukjent normaliser')
        elif t == 'match':
            par = q.get('par') or []
            if len(par) < 2: err(f'{where}: match med for få par')
            hs = [x.get('hoyre') for x in par]
            if len(set(hs)) != len(hs): err(f'{where}: like høyresider i match')
        elif t == 'code':
            kode = q.get('kode', '')
            luker = q.get('luker') or []
            nums = sorted({int(m) for m in re.findall(r'\{\{(\d+)\}\}', kode)})
            if nums != list(range(1, len(luker) + 1)): err(f'{where}: luker i kode {nums} matcher ikke {len(luker)} luker')
            for i, l in enumerate(luker, 1):
                v = l.get('valg') or []
                r = l.get('riktig')
                if not isinstance(r, int) or not (0 <= r < len(v)): err(f'{where}: luke {i} har ugyldig riktig-indeks')
                if len(set(v)) != len(v): err(f'{where}: luke {i} har like valg')
        elif t == 'slots':
            if q.get('figur') not in FIGURER: err(f'{where}: ukjent figur {q.get("figur")}')
            et = {e['id'] for e in (q.get('etiketter') or [])}
            used = [l.get('riktig') for l in (q.get('luker') or [])]
            for r in used:
                if r not in et: err(f'{where}: luke peker på ukjent etikett {r}')
            if len(used) != len(set(used)) and not q.get('gjenbruk'): err(f'{where}: samme etikett brukt flere ganger uten gjenbruk: true')
        elif t == 'fields':
            fs = q.get('felter') or []
            if not fs: err(f'{where}: fields uten felter')
            for f in fs:
                if not isinstance(f.get('svar'), list) or not f['svar']: err(f'{where}: felt {f.get("etikett")!r} uten svarliste')
                if f.get('normaliser') and f['normaliser'] not in NORMALISERE: err(f'{where}: felt med ukjent normaliser')
                if f.get('normaliser') == 'tall':
                    for s in f['svar']:
                        try: float(str(s).replace(',', '.'))
                        except ValueError: err(f'{where}: felt {f.get("etikett")!r} har ikke-numerisk svar {s!r}')
                if f.get('normaliser') == 'hex':
                    for s in f['svar']:
                        if not re.fullmatch(r'(0x)?[0-9A-Fa-f]+', str(s)): err(f'{where}: ugyldig hex {s!r}')
        elif t == 'gen':
            if q.get('generator') not in GENERATORS: err(f'{where}: ukjent generator {q.get("generator")}')

# ---------- kapitler ----------
chapters = {}
for p in sorted(glob.glob(os.path.join(ROOT, '*', '*.md'))):
    txt = open(p, encoding='utf-8').read()
    m = re.match(r'^---\n(.*?)\n---\n', txt, re.S)
    if not m:
        if os.path.basename(os.path.dirname(p)) in ('teori', 'lab'): err(f'{p}: mangler frontmatter')
        continue
    fm = yaml.safe_load(m.group(1))
    chapters[fm.get('id')] = (p, fm, txt)

for cid, (p, fm, txt) in chapters.items():
    name = os.path.basename(p)
    for q in re.findall(r'```quiz\n(.*?)\n```', txt, re.S):
        ref = q.strip().split(':')[0].strip()
        if not any(k.startswith(ref + '-') for k in quiz_ids): err(f'{name}: quiz-blokk {ref} har ingen spørsmål')
        if ':' in q:
            for n in q.split(':', 1)[1].split(','):
                if f'{ref}-{int(n):02d}' not in quiz_ids: err(f'{name}: quiz {ref}:{n.strip()} finnes ikke')
    for key in ('lab', 'teori'):
        for ref in fm.get(key) or []:
            if ref not in chapters: warn(f'{name}: frontmatter {key} peker på {ref} som (ennå) ikke finnes')
    for link in re.findall(r'\]\(/(teori|lab|kode|eksamen)/([A-Za-z0-9_-]+)\)', txt):
        if link[0] in ('teori', 'lab') and link[1] not in chapters: warn(f'{name}: lenke til /{link[0]}/{link[1]} som ikke finnes')
    if txt.count('```') % 2: err(f'{name}: ulikt antall ``` (åpen kodeblokk)')

# ---------- kodeoppgaver ----------
kode_ids = set()
doc_refs = []
for p in sorted(glob.glob(os.path.join(ROOT, 'kode', '*.yaml'))):
    d = load(p)
    if d is None: continue
    for k in (d if isinstance(d, list) else [d]):
        kid = k.get('id', '?'); where = f'{os.path.basename(p)}:{kid}'
        if kid in kode_ids: err(f'{where}: duplisert kode-id')
        kode_ids.add(kid)
        ktype = k.get('type', 'skriv')
        if ktype not in ('skriv', 'finnfeil', 'analyse'): err(f'{where}: ukjent kodeoppgavetype {ktype}')
        req = ('tittel', 'mcu', 'oppgave', 'kode', 'felter', 'forklaring') if ktype == 'analyse' else ('tittel', 'mcu', 'oppgave', 'startkode', 'fasit', 'forklaring')
        for f in req:
            if not k.get(f): err(f'{where}: mangler {f}')
        for f in k.get('felter') or []:
            if not isinstance(f.get('svar'), list) or not f['svar']: err(f'{where}: felt uten svarliste')
            if f.get('normaliser') and f['normaliser'] not in NORMALISERE: err(f'{where}: ukjent normaliser')
        for d in k.get('dokumenter') or []:
            if not isinstance(d, dict) or 'dok' not in d: err(f'{where}: dokumentreferanse uten dok')
            else: doc_refs.append((where, d))
        if k.get('mcu') not in ('atmega162', 'sam3x', 'generisk'): err(f'{where}: ugyldig mcu {k.get("mcu")}')
        rub = k.get('rubrikk') or []
        if not rub and ktype != 'analyse': warn(f'{where}: mangler rubrikk')

for cid, (p, fm, txt) in chapters.items():
    for ref in fm.get('kode') or []:
        if kode_ids and ref not in kode_ids: warn(f'{os.path.basename(p)}: kode-ref {ref} finnes ikke')

# ---------- eksamenssett ----------
for p in sorted(glob.glob(os.path.join(ROOT, 'eksamen', '*.yaml'))):
    d = load(p)
    if d is None: continue
    where = os.path.basename(p)
    tot = 0; design = 0
    for o in d.get('oppgaver', []):
        for x in o.get('deler', []):
            tot += x.get('poeng', 0)
            if o.get('del') == 'design': design += x.get('poeng', 0)
            r = x.get('ref', '')
            if r.startswith('quiz:'):
                if r[5:] not in quiz_ids: err(f'{where}: ukjent quiz-ref {r}')
            elif r.startswith('kode:'):
                if r[5:] not in kode_ids: err(f'{where}: ukjent kode-ref {r}')
            elif r.startswith('gen:'):
                if r[4:] not in GENERATORS: err(f'{where}: ukjent generator {r}')
            else: err(f'{where}: ugyldig ref {r}')
    if abs(tot - 100) > 0.01: err(f'{where}: poengsum {tot} ≠ 100')
    if not d.get('designcase'): err(f'{where}: mangler designcase')
    print(f'Eksamenssett {where}: {tot} p (design {design} p)')

# ---------- dokumenter ----------
docs = load(os.path.join(ROOT, 'dokumenter.yaml')) or []
doc_ids = set()
for d in docs:
    if d['id'] in doc_ids: err(f"dokumenter.yaml: duplisert id {d['id']}")
    doc_ids.add(d['id'])
    for a in d.get('alias') or []: doc_ids.add(a)
    if d.get('tilgang') not in ('offentlig', 'canvas'): err(f"dokumenter.yaml:{d['id']}: ugyldig tilgang")
    if d.get('tilgang') == 'offentlig' and not d.get('url'): err(f"dokumenter.yaml:{d['id']}: offentlig uten url")
    if d.get('tilgang') == 'canvas' and d.get('url'): err(f"dokumenter.yaml:{d['id']}: canvas-dokument skal ikke ha url")
    for sd in d.get('sider') or []:
        if not isinstance(sd.get('side'), int): err(f"dokumenter.yaml:{d['id']}: side uten heltall")
for cid, (p, fm, txt) in chapters.items():
    for ref in fm.get('dokumenter') or []:
        if ref not in doc_ids: err(f'{os.path.basename(p)}: ukjent dokument {ref}')
for where, d in doc_refs:
    if d['dok'] not in doc_ids: err(f"{where}: ukjent dokument {d['dok']}")

print(f'Quiz: {len(quiz_ids)} spørsmål, kapitler: {len(chapters)}, kodeoppgaver: {len(kode_ids)}, dokumenter: {len(docs)}')
for w in dict.fromkeys(warnings): print('ADVARSEL', w)
for e in errors: print('FEIL', e)
sys.exit(1 if errors else 0)
