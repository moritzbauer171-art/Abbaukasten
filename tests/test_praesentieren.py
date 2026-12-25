"""Präsentieren: Leiste wie in der Companion-App, Ruhe, Schreiben auf der Folie, alle Folien, Referentenansicht."""
from conftest import OUT

TEXT = 'Der alte Buchladen an der Ecke schließt. Vierzig Jahre lang hat Frau Lenz dort Romane empfohlen und Kindern vorgelesen.'
BL = [{'id': 's1', 'type': 'step', 'kind': 'frage', 'title': 'Einstieg', 'text': 'Welche Läden in Ihrer Straße gibt es nicht mehr?', 'fol': 'frage', 'ph': 'ein', 'soz': 'pl', 'min': 5, 'note': 'Kurz sammeln, nicht werten.'},
      {'id': 'm1', 'type': 'material', 'title': 'Der Umzug', 'text': TEXT, 'source': 'Eigener Text'},
      {'id': 't1', 'type': 'tasks', 'title': '', 'min': '15', 'items': [{'text': 'Beschreiben Sie, wie die Nachbarn reagieren.', 'soz': 'ea', 'eh': 'Bedauern, Neugier'}, {'text': 'Vergleichen Sie Ihre Ergebnisse.', 'soz': 'pa'}]},
      {'id': 't2', 'type': 'tasks', 'title': '', 'items': [{'text': 'Beurteilen Sie, ob der Handyladen ein Gewinn für das Viertel ist.', 'soz': 'pl'}]}]
N = lambda pg: pg.locator('.pr .pr-n').inner_text()
KL = lambda pg: pg.evaluate("document.querySelector('.pr').className")
DECK = lambda pg, q='.pr-bar': float(pg.evaluate("q => getComputedStyle(document.querySelector('.pr ' + q)).opacity", q))
FOLIE = lambda pg: pg.evaluate("(() => { const r = document.querySelector('.pr-stage > .pr-slide').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })()")

def start(lw, i=0, vp=(1366, 768), blocks=BL):
    pg = lw.open(viewport={'width': vp[0], 'height': vp[1]}); lw.new_lesson(pg); lw.setup(pg, blocks); pg.evaluate("__SV()"); pg.wait_for_timeout(300)
    pg.evaluate(f"__OP({i})"); pg.wait_for_timeout(700); return pg

def strich(pg, x=400, y=300):
    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 200, y + 30, steps=6); pg.mouse.up(); pg.wait_for_timeout(150)

def test_leiste_und_ruhe(lw):
    pg = start(lw); f = FOLIE(pg); assert abs(f[2] - 1366) < 3 and abs(f[3] - 768) < 3, f
    # alles liegt im Bild, nichts übereinander: jeder Knopf ist an seiner Mitte auch wirklich zu treffen
    schlecht = pg.evaluate("[...document.querySelectorAll('.pr .pr-bar button, .pr .pro-top button')].filter(b => { const r = b.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !t || !b.contains(t); }).map(b => b.dataset.p)"); assert not schlecht, schlecht
    pg.mouse.move(500, 300); pg.mouse.move(520, 320); assert DECK(pg) > .9
    pg.wait_for_timeout(3400); assert 'pro-ruhe' in KL(pg) and DECK(pg) == 0 and DECK(pg, '.pro-top') == 0
    # Blättern mit der Tastatur weckt die Leiste nicht, die Maus schon
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(400); assert N(pg).startswith('2 /') and DECK(pg) == 0
    pg.mouse.move(700, 400); pg.wait_for_timeout(400); assert DECK(pg) == 1
    assert 'Weiter' in pg.locator('.pr [data-p="next"]').inner_text() and 'Aufgaben 1–2' in pg.locator('.pr [data-p="next"] small').inner_text() and pg.locator('.pro-cnt').inner_text() == '2 von 4'
    pg.click('.pr [data-p="next"]'); pg.wait_for_timeout(400); assert N(pg).startswith('3 /')
    # Nach einem Klick auf einen Knopf gehört die Leertaste wieder der Folie
    pg.keyboard.press(' '); pg.wait_for_timeout(400); assert N(pg).startswith('4 /')
    pg.keyboard.press('End'); pg.wait_for_timeout(300); assert pg.locator('.pr [data-p="next"]').is_disabled() and 'letzte Folie' in pg.locator('.pr [data-p="next"]').inner_text()
    pg.keyboard.press('2'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); assert N(pg).startswith('2 /')

def test_auf_der_folie_schreiben(lw):
    pg = start(lw, 2); g0 = FOLIE(pg); pg.mouse.move(300, 300); pg.click('.pr [data-p="pen"]'); pg.wait_for_timeout(200)
    # Beim Schreiben steht die Leiste neben der Folie und verdeckt nichts
    f = FOLIE(pg); b = pg.locator('.pr-bar').bounding_box(); p = pg.locator('.pr-pen').bounding_box(); o = pg.locator('.pro-top').bounding_box()
    assert f[1] + f[3] <= b['y'] + 1 and p['x'] + p['width'] <= f[0] + 1 and o['x'] >= f[0] + f[2] - 1 and f[2] > g0[2] * .84
    strich(pg); assert not pg.locator('[data-ink="undo"]').is_disabled() and N(pg).startswith('3 /')
    pg.click('.pr [data-p="hl"]'); strich(pg, 420, 380); pg.keyboard.press('Control+z'); pg.wait_for_timeout(150)
    # Der Stift bleibt beim Weiterblättern in der Hand; Striche gehören zu ihrer Folie
    pg.click('.pr [data-p="next"]'); pg.wait_for_timeout(300); assert N(pg).startswith('4 /') and pg.locator('.pr [data-p="hl"]').get_attribute('aria-pressed') == 'true' and pg.locator('[data-ink="clr"]').is_disabled()
    pg.click('.pr [data-p="prev"]'); pg.wait_for_timeout(300); assert not pg.locator('[data-ink="clr"]').is_disabled()
    pg.click('.pr [data-p="er"]'); strich(pg, 400, 300); assert pg.locator('[data-ink="clr"]').is_disabled()
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150); assert pg.locator('.pr').count() == 1 and pg.locator('.pr [data-p="laser"]').get_attribute('aria-pressed') == 'true' and pg.locator('.pr-pen').is_hidden()
    pg.mouse.click(500, 300); pg.wait_for_timeout(400); assert N(pg).startswith('4 /')

def test_halten_zeigt_den_roten_punkt(lw):
    pg = start(lw, 2); rot = "(() => { const c = document.querySelector('.pr-ink'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 90 && d[i + 3] > 200) return true; return false })()"
    pg.mouse.move(500, 300); pg.mouse.down(); pg.wait_for_timeout(420); pg.mouse.move(560, 320, steps=4); assert pg.evaluate(rot)
    pg.mouse.up(); pg.wait_for_timeout(900); assert N(pg).startswith('3 /') and not pg.evaluate(rot)
    pg.mouse.click(500, 300); pg.wait_for_timeout(400); assert N(pg).startswith('4 /')

def test_alle_folien(lw):
    pg = start(lw); pg.click('.pr [data-p="pen"]'); strich(pg); pg.keyboard.press('Escape'); pg.click('.pr [data-p="ovw"]'); pg.wait_for_timeout(700)
    assert pg.locator('.pro-ovb').count() == 4 and pg.locator('.pro-ovb[aria-current]').get_attribute('data-i') == '0' and pg.locator('.pro-ovi').count() == 1
    assert 'Beschreiben Sie' in pg.locator('.pro-ovb').nth(2).inner_text() and pg.locator('.pro-ovb > small').nth(2).inner_text().replace('\n', ' ').startswith('3 Aufgaben 1–2')
    pg.screenshot(path=str(OUT / 'pr_alle.png')); pg.locator('.pro-ovb').nth(2).click(); pg.wait_for_timeout(400); assert N(pg).startswith('3 /') and pg.locator('.pro-ovw').count() == 0
    pg.keyboard.press('g'); pg.wait_for_timeout(300); pg.keyboard.press('ArrowRight'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400); assert N(pg).startswith('4 /')
    pg.keyboard.press('g'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); assert pg.locator('.pro-ovw').count() == 0 and pg.locator('.pr').count() == 1

def test_timer_ohne_einstellung(lw):
    """Jede Folie kann einen Timer bekommen, auch wenn beim Planen keiner gewählt war."""
    pg = start(lw, 2); assert pg.locator('.pr-slide .pr-timer').count() == 0 and '15 Min.' in pg.locator('.pr [data-p="timer"]').inner_text()
    pg.click('.pr [data-p="timer"]'); pg.wait_for_timeout(1300); assert pg.locator('.pr-slide .pr-timer.run').count() == 1 and pg.locator('.pro-tmz').inner_text().startswith('14:5') and 'Pause' in pg.locator('.pr [data-p="timer"]').inner_text()
    pg.click('.pr [data-p="timer"]'); pg.wait_for_timeout(200); assert 'Start' in pg.locator('.pr [data-p="timer"]').inner_text()
    # Folie ohne Zeit: Knopf „Timer“ fragt nach der Dauer
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(400); assert pg.locator('.pr [data-p="timer"]').inner_text().strip() == 'Timer'
    pg.click('.pr [data-p="timer"]'); pg.click('.pro-tmp [data-v="5"]'); pg.wait_for_timeout(1300); t = pg.locator('.pr-slide .pr-timer.run'); assert t.count() == 1 and '5 Min.' in t.inner_text()
    pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(400); assert 'Folie 4' in pg.locator('.pr-tl').inner_text()

def test_menue_und_folie_mit_timer(lw):
    pg = start(lw, 3); pg.click('.pr [data-p="menu"]'); pg.wait_for_timeout(200); t = pg.locator('.pro-menu').inner_text(); assert 'Folie mit Timer' in t and 'Referentenansicht' in t and 'Tastenkürzel' in t
    # Klick daneben schließt nur das Menü und blättert nicht
    pg.mouse.click(300, 400); pg.wait_for_timeout(250); assert pg.locator('.pro-menu').is_hidden() and N(pg).startswith('4 /')
    pg.click('.pr [data-p="menu"]'); pg.click('.pr [data-p="mode"]'); pg.wait_for_timeout(400); assert 'pr-tafel' in KL(pg) and 'pro-fest' in KL(pg) and pg.locator('.pr [data-p="tools"]').is_visible()
    pg.click('.pr [data-p="tools"]'); assert pg.locator('.pr-tmenu').is_visible(); pg.keyboard.press('Escape'); pg.wait_for_timeout(150); assert pg.locator('.pr-tmenu').is_hidden() and pg.locator('.pr').count() == 1
    pg.keyboard.press('?'); pg.wait_for_timeout(200); assert 'Roter Punkt' in pg.locator('.pro-keys').inner_text(); pg.keyboard.press('Escape'); pg.wait_for_timeout(150); assert pg.locator('.pro-keys').count() == 0 and pg.locator('.pr').count() == 1

def test_tafel_schwarz_beenden(lw):
    pg = start(lw, 3); pg.click('.pr [data-kind="tafel"]'); pg.wait_for_timeout(500); assert 'Zur Folie' in pg.locator('.pr [data-p="next"]').inner_text() and pg.locator('.pr [data-p="pen"]').get_attribute('aria-pressed') == 'true'
    pg.click('.pr [data-p="next"]'); pg.wait_for_timeout(300); assert pg.locator('.pr-boarding').count() == 0 and N(pg).startswith('4 /') and pg.locator('.pr [data-p="pen"]').get_attribute('aria-pressed') == 'false'
    pg.click('.pr [data-p="black"]'); pg.wait_for_timeout(200); assert pg.locator('.pr-blackout').count() == 1 and 'Bild zeigen' in pg.locator('.pr [data-p="next"]').inner_text()
    pg.click('.pr [data-p="next"]'); pg.wait_for_timeout(200); assert pg.locator('.pr-blackout').count() == 0 and N(pg).startswith('4 /')
    pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300); assert pg.locator('.pr').count() == 0

def test_referentenansicht(lw):
    pg = start(lw, 1); pg.evaluate("__S.sheet.imp = { [Object.keys(__S.sheet.imp || {})[0] || 'x']: '' }"); pg.click('.pr [data-p="menu"]')
    with pg.context.expect_page(timeout=8000) as pi: pg.click('.pro-menu [data-p="ref"]')
    aw = pi.value; aw.set_viewport_size({'width': 1280, 'height': 720}); aw.wait_for_timeout(600)
    f = FOLIE(pg); s = pg.locator('.pr-side').bounding_box(); b = pg.locator('.pr-bar').bounding_box(); o = pg.locator('.pro-top').bounding_box()
    assert f[0] + f[2] <= s['x'] and f[1] + f[3] <= b['y'] and f[1] >= o['y'] + o['height'], (f, s, b, o)
    t = pg.locator('.pr-side').inner_text(); assert 'Kurz sammeln, nicht werten.' in t and 'Beamer zeigt nur die Folie' in t and 'Beenden' in t and pg.locator('.prs-next').count() == 1
    pg.wait_for_timeout(3300); assert DECK(pg) == 1
    # Am Beamer: nur die Folie, ohne Leiste, mit den Strichen
    assert aw.locator('.pr-bar, .pro-top, .pr-side').count() == 0 and 'Welche Läden' in aw.locator('.pr-slide').inner_text()
    pg.click('.pr [data-p="pen"]'); strich(pg); assert aw.evaluate("(() => { const c = document.querySelector('.pr-ink'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return d.some((v, i) => i % 4 === 3 && v > 0) })()")
    pg.click('.pr-side [data-p="close"]'); pg.wait_for_timeout(500); assert pg.locator('.pr').count() == 0 and aw.is_closed()

def test_freie_tafel(lw):
    pg = lw.open(viewport={'width': 1366, 'height': 768}); lw.new_lesson(pg); pg.evaluate("__OP(0, { board: true })"); pg.wait_for_timeout(600); strich(pg)
    assert 'Neue Seite' in pg.locator('.pr [data-p="next"]').inner_text(); pg.click('.pr [data-p="next"]'); pg.wait_for_timeout(300); assert N(pg).startswith('2 / 2') and pg.locator('[data-ink="clr"]').is_disabled()
    pg.click('.pr [data-p="prev"]'); pg.wait_for_timeout(300); assert not pg.locator('[data-ink="clr"]').is_disabled()

def test_finger_auf_der_ruhenden_leiste(lw):
    """Am Touch-Bildschirm zeigt der erste Tipp auf die verborgene Leiste nur die Leiste."""
    pg = lw.open(viewport={'width': 1180, 'height': 820}); lw.new_lesson(pg); lw.setup(pg, BL); pg.evaluate("__OP(1)"); pg.wait_for_timeout(5600); assert DECK(pg) == 0
    b = pg.locator('.pr [data-p="next"]').bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    cdp = pg.context.new_cdp_session(pg); cdp.send('Emulation.setTouchEmulationEnabled', {'enabled': True})
    tipp = lambda: (cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}), cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}))
    tipp(); pg.wait_for_timeout(400); assert N(pg).startswith('2 /') and DECK(pg) == 1
    tipp(); pg.wait_for_timeout(400); assert N(pg).startswith('3 /')
