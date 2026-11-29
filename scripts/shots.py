"""Element-skjermbilder for visuell kontroll: python3 scripts/shots.py route selector [index] [navn] ..."""
import sys, os
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://localhost:4173/ByggernForberedelse/')
args = sys.argv[1:]
jobs = [args[i:i + 4] for i in range(0, len(args), 4)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': int(os.environ.get('W', 1440)), 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    for route, sel, idx, name in jobs:
        pg.goto(BASE + '#' + route); pg.wait_for_timeout(1500)
        el = pg.locator(sel).nth(int(idx))
        el.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        el.screenshot(path=f'/tmp/shots/{name}.png')
    print('errors', errs)
    b.close()
