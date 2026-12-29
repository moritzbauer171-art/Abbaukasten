"""Wände vor der Klasse: verdeckte Teile holen, Wände wechseln, laufende Timer, Karten mit Schritten, Beamerfenster, Video."""
from test_companion_layout import T
from test_waende import auf, vorschlag, wahl, BL
SICHT = "() => [...document.querySelectorAll('.pr .tfl-ws .tw')].filter(e => e.offsetParent).map(e => e.className.match(/tw-(\\w+)/)[1]).sort().join(' ')"
AN = "() => document.querySelector('.pro-szn [aria-pressed=\"true\"] span').textContent"
def taste(pg, k, n=1): [(pg.keyboard.press(k), pg.wait_for_timeout(500)) for _ in range(n)]
def verdeckt(pg, sel, n=0): pg.locator(f'.wa-wand {sel}').nth(n).click(position={'x': 12, 'y': 12}); pg.click('.wa-wand .tw.akt [data-ta="zu"]'); pg.wait_for_timeout(400)
def los(pg): pg.keyboard.press('Escape'); pg.keyboard.press('F5'); pg.wait_for_selector('.pr .tw', timeout=6000, state='attached'); pg.wait_for_timeout(900)

def test_verdecktes_kommt_mit_weiter(lw):
    pg = auf(lw); vorschlag(pg); verdeckt(pg, '.tw-timer'); verdeckt(pg, '.tw-karte:has(.pr-k-tasks)', 1); assert [t.get('zu') for t in pg.evaluate("__S.sheet.waende[0].w")] == [None, None, None, 1, None, 1] and pg.locator('.wa-wand .tw.verd').count() == 2
    pg.click('[data-pv="wa-start"]'); pg.wait_for_timeout(400); assert pg.evaluate("[...document.querySelectorAll('.wa-wand .tw')].filter(e => e.offsetParent).length") == 4; pg.click('[data-pv="wa-start"]'); los(pg)
    assert pg.evaluate(SICHT) == 'karte karte karte symbol' and pg.locator('.pr .tw-sy b').inner_text() == 'Einzelarbeit' and 'Aufgabe 2' in pg.locator('.pr [data-p="next"]').inner_text() and pg.locator('.pro-tl em').inner_text() == '2'
    taste(pg, 'ArrowRight'); assert pg.evaluate(SICHT) == 'karte karte karte karte symbol' and pg.locator('.pr .tw-sy b').inner_text() == 'Partnerarbeit'  # Arbeitsform folgt der gezeigten Aufgabe
    taste(pg, 'ArrowRight'); assert 'timer' in pg.evaluate(SICHT) and pg.evaluate(AN) == 'Aufgaben 1–2'; taste(pg, 'ArrowRight'); assert pg.evaluate(AN) == 'Aufgabe 3'
    # zurück: Die Wand steht so da, wie man sie verlassen hat; noch einmal zurück geht erst, wenn es eine davor gibt
    taste(pg, 'ArrowLeft'); assert pg.evaluate(AN) == 'Aufgaben 1–2' and 'timer' in pg.evaluate(SICHT); pg.click('.pr [data-p="teile"]'); assert pg.locator('.pr-teile button').count() == 6; pg.locator('.pr-teile button', has_text='Merke').click(); pg.wait_for_timeout(500); assert pg.evaluate(SICHT) == 'karte karte karte symbol timer'
    # Verändert ist nur die laufende Präsentation, nicht die Stunde
    pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(500); assert [t.get('zu') for t in pg.evaluate("__S.sheet.waende[0].w")] == [None, None, None, 1, None, 1]; assert not lw.errs, lw.errs

def test_timer_laeuft_beim_wechsel_der_wand_weiter(lw):
    pg = auf(lw); vorschlag(pg); los(pg); pg.evaluate("document.querySelector('.pr .tw-timer [data-ta=\"go\"]').click()"); pg.wait_for_timeout(300); assert pg.locator('.pr .tw-tm.run').count() == 1; taste(pg, 'ArrowRight'); assert pg.evaluate(AN) == 'Aufgabe 3' and pg.locator('.pr .tw-tm.run').count() == 0 and pg.evaluate("document.querySelector('.pr .tw-timer .min [aria-pressed=\"true\"]') === null")
    pg.wait_for_timeout(1200); taste(pg, 'ArrowLeft'); assert pg.locator('.pr .tw-tm.run').count() == 1; pg.evaluate("document.querySelector('.pr .tw-timer [data-ta=\"zi\"]').click()"); pg.wait_for_timeout(300); assert pg.locator('.pr .tw-tm b').inner_text().startswith('9:5')
    # verdeckt läuft er ebenfalls weiter
    pg.evaluate("document.querySelector('.pr .tw-timer [data-ta=\"zu\"]').click()"); pg.wait_for_timeout(900); assert 'timer' not in pg.evaluate(SICHT); taste(pg, 'ArrowRight'); assert 'timer' in pg.evaluate(SICHT) and pg.locator('.pr .tw-tm.run').count() == 1; assert not lw.errs, lw.errs

def test_gezogener_name_und_szene_bleiben_getrennt(lw):
    pg = auf(lw); vorschlag(pg); pg.click('#wa-vorrat [data-wt="namen"]'); pg.wait_for_timeout(400); pg.evaluate("localStorage.setItem('abw.namen', JSON.stringify({ gk: ['Ada', 'Ben', 'Can'] }))"); los(pg); pg.evaluate("document.querySelector('.pr .tw-namen [data-ta=\"draw\"]').click()"); pg.wait_for_timeout(1100); n = pg.locator('.pr .tw-nm b').inner_text(); assert n in ('Ada', 'Ben', 'Can')
    taste(pg, 'ArrowRight'); assert 'namen' not in pg.evaluate(SICHT); taste(pg, 'ArrowLeft'); assert pg.locator('.pr .tw-nm b').inner_text() == n
    # Szene dazwischen (Aufräumen) und zurück zur Wand
    vor = pg.evaluate(SICHT); pg.click('.pr [data-p="tools"]'); pg.click('.pr-tmenu [data-tsz="auf"]'); pg.wait_for_timeout(600); assert pg.evaluate(SICHT) == 'symbol timer'; pg.click('.pro-szn [data-twa="0"]'); pg.wait_for_timeout(600); assert pg.evaluate(SICHT) == vor and pg.locator('.pr .tw-nm b').inner_text() == n
    pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(500); assert [w['k'] for w in pg.evaluate("(JSON.parse(localStorage.getItem('abw.tafel')).gk || { w: [] }).w")] == ['symbol', 'timer']; assert not lw.errs, lw.errs

def test_seiten_schritte_und_erwartung(lw):
    bl = [{'id': 'q', 'type': 'step', 'tpl': 'frei', 'pp': True, 'fol': 'quiz', 'title': 'Quiz', 'head': 'Quiz', 'qz': [{'t': 'mc', 'q': 'Was frisst der Igel?', 'o': ['Käfer', 'Gras'], 'ok': 0}, {'t': 'open', 'q': 'Wo schläft er?', 'a': 'im Laub'}]},
          {'id': 'tb', 'type': 'table', 'title': 'Tiere', 'cols': ['Tier', 'Futter'], 'rows': [['Igel', ''], ['Reh', '']], 'eh': [['', 'Käfer'], ['', 'Gras']]}]
    pg = auf(lw, bl); [pg.click(f'#wa-vorrat [data-wv="b:{k}"]') or pg.wait_for_timeout(400) for k in ('q', 'tb')]; los(pg); Q = '.pr .tw-karte:has(.pr-qz)'
    assert pg.locator(Q + ' .ok .qz-mark.tf-hid').count() == 1; pg.locator(Q + ' .qz-q').click(); pg.wait_for_timeout(300); assert pg.locator(Q + ' .ok .qz-mark:not(.tf-hid)').count() == 1; pg.locator(Q + ' .qz-q').click(); pg.wait_for_timeout(300); assert 'Wo schläft er?' in pg.locator(Q).inner_text() and '2 von 2' in pg.locator(Q).inner_text()
    pg.evaluate("document.querySelector('.pr .tw-karte [data-ta=\"zur\"]').click()"); pg.wait_for_timeout(300); assert 'Was frisst' in pg.locator(Q).inner_text()
    # Lösungen der Tabelle: verdeckt, ein Klick auf die Zelle zeigt sie, der nächste nimmt sie weg; beim Wechsel der Wand bleibt es dabei
    C = pg.locator('.pr .tw-karte [data-tc]'); assert C.count() == 2 and pg.locator('.pr .tw-karte [data-tc].on').count() == 0 and pg.evaluate("[...document.querySelectorAll('.pr .pr-tsol')].every(e => !e.getClientRects().length)")
    C.first.click(); pg.wait_for_timeout(300); assert pg.evaluate("[...document.querySelectorAll('.pr .tw-karte [data-tc]')].map(e => e.classList.contains('on'))") == [True, False]; pg.wait_for_timeout(200); assert pg.locator('.pr .pr-tsol').first.inner_text() == 'Käfer'
    # Groß und wieder klein
    pg.evaluate("document.querySelector('.pr .tw-karte [data-ta=\"gross\"]').click()"); pg.wait_for_timeout(500); assert pg.locator('.pr .tw.gross').count() == 1 and float(pg.evaluate("document.querySelector('.pr .tw.gross').style.width").replace('px', '')) == 1552; assert not lw.errs, lw.errs

def test_beamerfenster_und_video(lw):
    bl = BL[:1] + [{'id': 'v', 'type': 'step', 'tpl': 'frei', 'pp': True, 'fol': 'video', 'title': 'Video', 'cap': 'Der Igel', 'yt': 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'text': ''}]
    pg = auf(lw, bl); [pg.click(f'#wa-vorrat [data-wv="b:{k}"]') or pg.wait_for_timeout(400) for k in ('i1', 'v')]; verdeckt(pg, '.tw-karte:has(.pr-k-info)'); los(pg); pg.click('.pr [data-p="menu"]')
    with pg.expect_popup() as pop: pg.click('.pro-menu [data-p="ref"]')
    aw = pop.value; aw.wait_for_timeout(900); S = "() => [...document.querySelectorAll('.tw')].filter(e => e.offsetParent).length"; assert aw.evaluate(S) == 1 and aw.locator('.pr.pr-wand.kl-gs').count() == 1 and aw.locator('.tw-ctl').count() == 0; assert pg.locator('.prs-teile button').count() == 2
    pg.locator('.prs-teile button', has_text='Merke').click(); pg.wait_for_timeout(700); assert aw.evaluate(S) == 2 and 'Winterschlaf' in aw.locator('.pr-stage').inner_text()
    # Das Video läuft nur am Beamer und lädt beim Abgleich nicht neu
    pg.locator('.pr .tw-karte .pr-yt-go').click(); pg.wait_for_timeout(500); assert aw.locator('.tw iframe').count() == 1 and pg.locator('.pr .tw iframe').count() == 0 and 'Läuft im Beamerfenster' in pg.locator('.pr .pr-stage').inner_text(); aw.evaluate("document.querySelector('.tw iframe').dataset.mark = 1")
    pg.locator('.prs-teile button', has_text='Merke').click(); pg.wait_for_timeout(700); assert aw.locator('.tw iframe[data-mark]').count() == 1; pg.locator('.pr .tw-karte [data-ya="stop"]').click(); pg.wait_for_timeout(500); assert aw.locator('.tw iframe').count() == 0 and aw.locator('.pr-yt-go').count() == 1
    # Läuft es und wird verdeckt, ist auch am Beamer der Ton aus
    pg.locator('.pr .tw-karte .pr-yt-go').click(); pg.wait_for_timeout(500); assert aw.locator('.tw iframe').count() == 1; pg.locator('.prs-teile button', has_text='Video').click(); pg.wait_for_timeout(700); assert aw.locator('iframe').count() == 0
    assert not lw.errs, lw.errs

def test_video_ohne_beamerfenster(lw):
    pg = auf(lw, [{'id': 'v', 'type': 'step', 'tpl': 'frei', 'pp': True, 'fol': 'video', 'title': 'Video', 'cap': 'Der Igel', 'yt': 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'text': ''}] + BL[:1]); [pg.click(f'#wa-vorrat [data-wv="b:{k}"]') or pg.wait_for_timeout(400) for k in ('v', 'i1')]; assert pg.locator('.wa-wand iframe').count() == 0; los(pg)
    pg.locator('.pr .tw-karte .pr-yt-go').click(); pg.wait_for_timeout(500); assert pg.locator('.pr .tw iframe').count() == 1; pg.evaluate("document.querySelector('.pr .tw iframe').dataset.mark = 1")
    # Ein anderes Teil geht weg und kommt wieder: Das Video läuft weiter. Verlässt man die Wand oder nimmt es weg, hört es auf
    pg.click('.pr [data-p="teile"]'); pg.locator('.pr-teile button', has_text='Merke').click(); pg.wait_for_timeout(500); assert pg.locator('.pr .tw iframe[data-mark]').count() == 1; pg.locator('.pr-teile button', has_text='Merke').click(); pg.wait_for_timeout(500); assert pg.locator('.pr .tw iframe[data-mark]').count() == 1
    pg.locator('.pr-teile button', has_text='Video').click(); pg.wait_for_timeout(600); assert pg.locator('.pr .tw iframe').count() == 0; pg.locator('.pr-teile button', has_text='Video').click(); pg.wait_for_timeout(600); assert pg.locator('.pr .tw iframe').count() == 0 and pg.locator('.pr .pr-yt-go').is_visible(); assert not lw.errs, lw.errs

def test_ohne_eigene_wand_zeigt_den_vorschlag(lw):
    pg = auf(lw); pg.keyboard.press('F5'); pg.wait_for_selector('.pr .tw', timeout=6000); pg.wait_for_timeout(500); assert pg.locator('.pro-szn [data-twa]').count() == 3 and pg.evaluate("__S.sheet.waende || null") is None and pg.evaluate("__S.sheet.blocks[2].items[0].wid || null") is None
    # Stift: jede Wand hat ihre eigene Schreibfläche
    pg.click('.pr [data-p="pen"]'); b = pg.locator('.pr .pr-stage').bounding_box(); pg.mouse.move(b['x'] + 300, b['y'] + 300); pg.mouse.down(); pg.mouse.move(b['x'] + 500, b['y'] + 360, steps=6); pg.mouse.up(); P = "() => { const c = document.querySelector('.pr .pr-ink'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }"; pg.wait_for_timeout(300); assert pg.evaluate(P) > 200 and pg.evaluate("getComputedStyle(document.querySelector('.pr .pr-ink')).opacity") == '1'
    taste(pg, 'ArrowRight'); assert pg.evaluate(P) == 0; taste(pg, 'ArrowLeft'); assert pg.evaluate(P) > 200; assert not lw.errs, lw.errs

BREIT = "() => { const s = document.createElement('style'); s.textContent = '.pr-fit,.pr-fit *{font-family:monospace!important;letter-spacing:.06em!important}'; document.head.appendChild(s); }"  # wie eine Schrift, die erst nach dem Ausmessen ankommt
PASST = "q => [...document.querySelectorAll(q + ' .pr-body')].filter(b => b.getClientRects().length).map(b => b.scrollHeight <= b.clientHeight + 1)"
def test_schrift_kommt_spaeter_an(lw):
    da = "document.fonts.dispatchEvent(new Event('loadingdone'))"; pg = auf(lw); vorschlag(pg); assert all(pg.evaluate(PASST, '.wa-wand')); pg.evaluate(BREIT); assert not all(pg.evaluate(PASST, '.wa-wand')); pg.evaluate(da); pg.wait_for_timeout(600); assert all(pg.evaluate(PASST, '.wa-wand'))
    # auch mitten in der Präsentation, mit Wänden und mit Folien
    pg.evaluate("document.head.lastElementChild.remove()"); pg.evaluate(da); pg.wait_for_timeout(600); los(pg); pg.evaluate(BREIT); assert not all(pg.evaluate(PASST, '.pr .tw-karte')); pg.evaluate(da); pg.wait_for_timeout(500); assert all(pg.evaluate(PASST, '.pr .tw-karte')); pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(400)
    pg.evaluate("document.head.lastElementChild.remove()"); lw.wand(pg, False); pg.evaluate("__S.sheet.blocks[1].pres = true; __RE(); __OP(__PS(false).findIndex(s => s.k === 'mat'))"); pg.wait_for_timeout(700); assert all(pg.evaluate(PASST, '.pr .pr-slide')); pg.evaluate(BREIT); vor = pg.evaluate(PASST, '.pr .pr-slide'); pg.evaluate(da); pg.wait_for_timeout(500); assert all(pg.evaluate(PASST, '.pr .pr-slide')) and vor == [False]; assert not lw.errs, lw.errs
