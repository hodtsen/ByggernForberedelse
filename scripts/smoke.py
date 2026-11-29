"""Røyktest: åpner alle ruter i Chrome, samler konsollfeil, KaTeX-feil og tomme sider."""
import json, sys, os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:4173/ByggernForberedelse/')
import re
ROOT = os.path.join(os.path.dirname(__file__), '..', 'src', 'content')
routes = ['/', '/teori', '/lab', '/oppgaver', '/oppgaver?fane=gen', '/kode', '/eksamen', '/formler', '/dokumenter',
          '/fremdrift', '/sok?q=TCCR1B', '/finnesikke']
for d in ('teori', 'lab'):
    routes += ['/%s/%s' % (d, f.split('-')[0]) for f in sorted(os.listdir(os.path.join(ROOT, d)))]
for f in sorted(os.listdir(os.path.join(ROOT, 'kode'))):
    routes += ['/kode/' + m for m in re.findall(r'^- id: (\w+)', open(os.path.join(ROOT, 'kode', f)).read(), re.M)]
routes += ['/eksamen/' + f[:-5] for f in sorted(os.listdir(os.path.join(ROOT, 'eksamen')))] + ['/eksamen/tilfeldig-42']
shots = set(os.environ.get('SHOTS', '').split(',')) - {''}
os.makedirs('/tmp/shots', exist_ok=True)
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    cur = {'r': None}
    page.on('console', lambda m: errors.append((cur['r'], m.type, m.text)) if m.type in ('error',) else None)
    page.on('pageerror', lambda e: errors.append((cur['r'], 'pageerror', str(e))))
    for r in routes:
        cur['r'] = r
        page.goto(BASE + '#' + r)
        page.wait_for_timeout(350 if r not in shots else 1800)
        txt = page.inner_text('main')
        kerr = page.locator('.katex-error').count()
        warn = page.locator('.widget .warn:has-text("kunne ikke vises"), p.warn:has-text("Ukjent")').count()
        if len(txt.strip()) < 80: errors.append((r, 'empty', txt[:80]))
        if kerr: errors.append((r, 'katex', page.locator('.katex-error').first.get_attribute('title')))
        if warn: errors.append((r, 'widget', warn))
        if r in shots:
            page.screenshot(path=f"/tmp/shots/{r.strip('/').replace('/', '_') or 'home'}.png", full_page=False)
    b.close()
for e in errors: print(e)
print('routes', len(routes), 'errors', len(errors))
