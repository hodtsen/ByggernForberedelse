"""Interaksjonstest i Chrome: quiz, figur-luker, generator, kodeoppgave, eksamen, søk og fremdrift."""
import os, re
from playwright.sync_api import sync_playwright
B = os.environ.get('BASE', 'http://localhost:4173/') + '#'
ok, bad = [], []
def check(name, cond, info=''):
    (ok if cond else bad).append(f'{name} {info}'.strip())

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)

    # 1) Flervalg i kapittel: svar riktig via fasit-søk (prøv alle alternativ til ett gir «Riktig»)
    pg.goto(B + '/oppgaver?q=T12-01'); pg.wait_for_timeout(1200)
    card = pg.locator('.qcard').first
    n = card.locator('.choice > button').count()
    got = False
    for i in range(n):
        card.locator('.choice > button').nth(i).click()
        card.get_by_role('button', name='Sjekk svar').click()
        banner = card.locator('.score-banner').inner_text()
        if 'Riktig' in banner or '100' in banner: got = True; break
        card.get_by_role('button', name='Prøv igjen').click()
    check('mc riktig svar funnet', got)
    st = pg.evaluate("JSON.parse(localStorage.getItem('byggern.fremdrift.v1')||'{}')")
    check('fremdrift lagret for quiz', 'T12-01' in st.get('quiz', {}), str(st.get('quiz', {}).get('T12-01')))

    # 2) Figur-luker: fyll alle via nedtrekk, sjekk at poeng vises
    pg.goto(B + '/oppgaver?q=L0-01'); pg.wait_for_timeout(1200)
    card = pg.locator('.qcard').first
    sels = card.locator('.slot-row select')
    for i in range(sels.count()):
        sels.nth(i).select_option(index=1 + (i % max(1, sels.nth(i).locator('option').count() - 1)))
    card.get_by_role('button', name='Sjekk svar').click()
    check('slots retting', card.locator('.score-banner').count() == 1, card.locator('.score-banner').inner_text())
    check('slots fasit vises', card.locator('.fig-slot.mark-ok, .fig-slot.mark-bad').count() > 0)

    # 3) Generator: ny variant endrer oppgaven
    pg.goto(B + '/oppgaver?fane=gen'); pg.wait_for_timeout(1200)
    q1 = pg.locator('.qcard').first.inner_html()
    pg.get_by_role('button', name='Ny oppgave').click(); pg.wait_for_timeout(400)
    q2 = pg.locator('.qcard').first.inner_html()
    check('generator ny variant', q1 != q2)

    # 4) Kodeoppgave: skriv, autosave, fasit, diff, rubrikk
    pg.goto(B + '/kode/C02'); pg.wait_for_timeout(2000)
    pg.locator('.cm-content').first.click(); pg.keyboard.press('Control+End'); pg.keyboard.type('\n// test')
    pg.wait_for_timeout(900)
    st = pg.evaluate("JSON.parse(localStorage.getItem('byggern.fremdrift.v1')||'{}')")
    check('kode autosave', '// test' in (st.get('kode', {}).get('C02', {}).get('kode') or ''))
    pg.get_by_role('button', name='Vis fasit').click(); pg.wait_for_timeout(500)
    check('fasit vises', pg.locator('.solution').count() > 0)
    check('fasit har kommentarer', '/*' in pg.locator('.solution .codeblock').first.inner_text() or '//' in pg.locator('.solution .codeblock').first.inner_text())
    check('ingen kodesammenligning på skriveoppgaver', pg.get_by_role('button', name='Vis hva som er rettet').count() == 0)
    boxes = pg.locator('.rubric input[type=checkbox]')
    for i in range(boxes.count()): boxes.nth(i).check()
    check('rubrikk sum', '100' in pg.locator('.rub-sum').inner_text() or 'av' in pg.locator('.rub-sum').inner_text(), pg.locator('.rub-sum').inner_text())
    pg.get_by_role('button', name='Tilbakestill til startkode').click(); pg.get_by_role('button', name='Tilbakestill', exact=True).click(); pg.wait_for_timeout(300)
    check('tilbakestill', '// test' not in pg.locator('.cm-content').first.inner_text())

    pg.goto(B + '/kode/F01'); pg.wait_for_timeout(1500)
    pg.get_by_role('button', name='Vis hva som er rettet').click(); pg.wait_for_timeout(500)
    check('finn-feilen viser rettelser', pg.locator('.diff .d-add, .diff .d-del').count() > 0)

    # 5) Eksamen: start, svar på første, lever, vurder, resultat
    pg.goto(B + '/eksamen/sett-2'); pg.wait_for_timeout(1200)
    pg.get_by_role('button', name='Start eksamen').click(); pg.wait_for_timeout(600)
    pg.locator('.choice > button').first.click()
    pg.get_by_role('button', name='Lever eksamen').click(); pg.get_by_role('button', name='Lever likevel').click(); pg.wait_for_timeout(600)
    if pg.get_by_role('button', name='Se resultat').count():
        pg.get_by_role('button', name='Se resultat').click(); pg.wait_for_timeout(600)
    txt = pg.locator('main').inner_text()
    check('eksamen resultat', 'av 100' in txt or 'poeng' in txt, txt[:200].replace('\n', ' | '))
    st = pg.evaluate("JSON.parse(localStorage.getItem('byggern.fremdrift.v1')||'{}')")
    check('eksamen lagret', 'sett-2' in st.get('eksamen', {}))

    # 6) Tilfeldig sett er deterministisk
    pg.goto(B + '/eksamen/tilfeldig-123'); pg.wait_for_timeout(800); a = pg.locator('main').inner_text()
    pg.reload(); pg.wait_for_timeout(800); b2 = pg.locator('main').inner_text()
    check('tilfeldig sett stabilt', a == b2)

    # 7) Søk: Ctrl+K, skriv, Enter navigerer
    pg.goto(B + '/'); pg.wait_for_timeout(800)
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(300)
    pg.keyboard.type('bit stuffing'); pg.wait_for_timeout(700)
    n = pg.locator('.dialog .search-results li:not(.search-empty)').count()
    check('søk gir treff', n > 0, str(n))
    pg.keyboard.press('Enter'); pg.wait_for_timeout(1000)
    check('søk navigerer', '#/' in pg.url and pg.url.rstrip('/').split('#')[1] not in ('', '/'), pg.url)

    # 8) Merk kapittel lest + forsiden viser fremdrift
    pg.goto(B + '/teori/T01'); pg.wait_for_timeout(800)
    pg.get_by_role('button', name=re.compile('Merk kapitlet som lest')).click(); pg.wait_for_timeout(300)
    pg.goto(B + '/'); pg.wait_for_timeout(800)
    check('fremdrift forside', '1 av 16' in pg.locator('main').inner_text())

    # 9) Dokumentlenker: ingen tomme href, Canvas-oppføringer uten lenke
    pg.goto(B + '/dokumenter'); pg.wait_for_timeout(800)
    hrefs = pg.eval_on_selector_all('.doc a[href]', 'els => els.map(e => e.getAttribute("href"))')
    check('dokumentlenker gyldige', all(h and (h.startswith('http') or h.startswith('#')) for h in hrefs), str(len(hrefs)))

    # 10) Mobilmeny
    m = b.new_page(viewport={'width': 390, 'height': 844})
    m.goto(B + '/'); m.wait_for_timeout(800)
    m.locator('.menu-btn').click(); m.wait_for_timeout(300)
    m.locator('.sidenav a', has_text='Kodearena').click(); m.wait_for_timeout(600)
    check('mobilmeny navigerer', '/kode' in m.url)
    check('ingen JS-feil', not errs, str(errs[:3]))
    b.close()
print('OK', len(ok)); [print('  +', o) for o in ok]
print('FEIL', len(bad)); [print('  -', x) for x in bad]
