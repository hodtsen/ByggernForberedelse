import sys
from playwright.sync_api import sync_playwright
B='http://localhost:4173/ByggernForberedelse/#'
scheme = sys.argv[1] if len(sys.argv) > 1 else 'light'
pre = 'L' if scheme == 'light' else 'D'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':1440,'height':900},color_scheme=scheme)
    pg=ctx.new_page()
    pg.goto(B+'/'); pg.wait_for_timeout(2200); pg.screenshot(path=f'/tmp/shots/{pre}_home.png')
    pg.goto(B+'/teori/T12?s=arbitrering'); pg.wait_for_timeout(2000); pg.screenshot(path=f'/tmp/shots/{pre}_t12.png')
    pg.goto(B+'/oppgaver?q=T05-01'); pg.wait_for_timeout(1200)
    c=pg.locator('.qcard').first; c.locator('.choice > button').nth(1).click(); c.get_by_role('button',name='Sjekk svar').click(); pg.wait_for_timeout(300)
    c.screenshot(path=f'/tmp/shots/{pre}_quiz.png')
    pg.goto(B+'/kode/C11'); pg.wait_for_timeout(2000); pg.locator('.editor').scroll_into_view_if_needed(); pg.screenshot(path=f'/tmp/shots/{pre}_kode.png')
    print(pg.evaluate("document.documentElement.dataset.theme"))
    b.close()
