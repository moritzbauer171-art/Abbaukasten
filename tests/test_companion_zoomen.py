"""Companion: mit zwei Fingern in Folie und Tafel zoomen; der Beamer geht mit, außer bei „Nur bei mir“."""
from test_companion_layout import verbinden

FINGER = """() => { const P = {}; const b = () => document.querySelector('.lfc-board');
  const ev = (t, id, x, y, typ) => { const r = b().getBoundingClientRect(); b().dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: typ || 'touch', pressure: .5, isPrimary: id === 11, clientX: r.left + x * r.width, clientY: r.top + y * r.height, bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1 })); };
  const warte = ms => new Promise(f => setTimeout(f, ms));
  // Finger von A nach B (Anteile der Fläche), in Schritten; jeder Finger: [x0, y0, x1, y1]
  window.__finger = async (F, typ, n = 10) => { F.forEach((f, i) => ev('pointerdown', 11 + i, f[0], f[1], typ)); for (let k = 1; k <= n; k++) { F.forEach((f, i) => ev('pointermove', 11 + i, f[0] + (f[2] - f[0]) * k / n, f[1] + (f[3] - f[1]) * k / n, typ)); await warte(16); } F.forEach((f, i) => ev('pointerup', 11 + i, f[2], f[3], typ)); await warte(60); };
  window.__tipp = async (x, y, n = 1) => { for (let i = 0; i < n; i++) { ev('pointerdown', 11, x, y); await warte(30); ev('pointerup', 11, x, y); await warte(60); } }; }"""
# sichtbarer Ausschnitt der Folie, gemessen an der Lage von Fläche und Folie: [z, x, y]
HIER = "() => { const b = document.querySelector('.lfc-board').getBoundingClientRect(), s = document.querySelector('.lfc-sl').getBoundingClientRect(), z = s.width / b.width; return [z, (b.left - s.left) / s.width * 1600, (b.top - s.top) / s.height * 900]; }"
BEAMER = "() => { const st = document.querySelector('.pr .pr-stage'), c = document.querySelector('.pr .pr-slide').getBoundingClientRect(), w = st.clientWidth, h = st.clientHeight, k = Math.min(w / 1600, h / 900), o = st.offsetParent.getBoundingClientRect(), l = o.left + st.offsetLeft + (w - 1600 * k) / 2, t = o.top + st.offsetTop + (h - 900 * k) / 2, z = c.width / (1600 * k); return [z, (l - c.left) / c.width * 1600, (t - c.top) / c.height * 900]; }"
nah = lambda a, b, tol=14: abs(a[0] - b[0]) < .03 and abs(a[1] - b[1]) < tol and abs(a[2] - b[2]) < tol

def start(lw, g='quer', **k):
    pg, pad = verbinden(lw, g, **k); pad.evaluate(FINGER); return pg, pad

def test_zwei_finger_vergroessern_und_der_beamer_geht_mit(lw):
    pg, pad = start(lw)
    pad.evaluate("__finger([[.6, .5, .5, .5], [.7, .5, .8, .5]])"); pad.wait_for_timeout(700)
    h = pad.evaluate(HIER); b = pg.evaluate(BEAMER)
    assert 2.3 < h[0] < 3.2, h
    # Die Stelle zwischen den Fingern ist liegen geblieben: 65 % der Breite, halbe Höhe
    assert abs(h[1] + 1600 * .65 / h[0] - 1040) < 25 and abs(h[2] + 450 / h[0] - 450) < 15, h
    assert nah(h, b), (h, b)
    # Ein Finger verschiebt jetzt, statt zu blättern
    pad.evaluate("__finger([[.7, .5, .3, .5]])"); pad.wait_for_timeout(600); h2 = pad.evaluate(HIER)
    assert h2[1] > h[1] + 150 and nah(h2, pg.evaluate(BEAMER)) and pg.locator('.pr .pr-n').first.inner_text().startswith('1 /')
    # über den Rand hinaus geht es nicht
    pad.evaluate("__finger([[.9, .5, .1, .5]])"); pad.evaluate("__finger([[.9, .5, .1, .5]])"); pad.wait_for_timeout(500); h3 = pad.evaluate(HIER)
    assert abs(h3[1] - (1600 - 1600 / h3[0])) < 2, h3
    # Doppeltippen zeigt wieder alles
    pad.evaluate("__tipp(.5, .5, 2)"); pad.wait_for_timeout(900)
    assert abs(pad.evaluate(HIER)[0] - 1) < .001 and abs(pg.evaluate(BEAMER)[0] - 1) < .001 and pad.locator('.lfc-zm').count() == 0
    # und wieder hinein: Doppeltippen in der Mitte
    pad.evaluate("__tipp(.5, .4, 2)"); pad.wait_for_timeout(900); assert abs(pad.evaluate(HIER)[0] - 2) < .001 and nah(pad.evaluate(HIER), pg.evaluate(BEAMER))
    # Die nächste Folie ist wieder ganz zu sehen, hier und am Beamer
    pad.click('.lfc-g.wei'); pad.wait_for_timeout(900)
    assert pg.locator('.pr .pr-n').first.inner_text().startswith('2 /') and abs(pad.evaluate(HIER)[0] - 1) < .001 and abs(pg.evaluate(BEAMER)[0] - 1) < .001
    # Wischen blättert dann wieder
    pad.evaluate("__finger([[.7, .5, .3, .5]])"); pad.wait_for_timeout(800); assert pg.locator('.pr .pr-n').first.inner_text().startswith('3 /')
    assert not lw.errs, lw.errs

def test_nur_bei_mir_und_ganz_zeigen_am_rechner(lw):
    pg, pad = start(lw)
    pad.evaluate("__finger([[.45, .5, .3, .5], [.55, .5, .7, .5]])"); pad.wait_for_timeout(500); assert pg.evaluate(BEAMER)[0] > 2
    pad.click('[data-l="zmnur"]'); pad.wait_for_timeout(700)
    assert abs(pg.evaluate(BEAMER)[0] - 1) < .001 and pad.evaluate(HIER)[0] > 2 and pad.locator('[data-l="zmnur"]').get_attribute('aria-pressed') == 'true'
    pad.evaluate("__finger([[.5, .5, .4, .4]])"); pad.wait_for_timeout(400); assert abs(pg.evaluate(BEAMER)[0] - 1) < .001
    pad.click('[data-l="zmnur"]'); pad.wait_for_timeout(700); assert nah(pg.evaluate(BEAMER), pad.evaluate(HIER))
    # Am Rechner: Der Knopf hebt den Ausschnitt auf, er steht nur dann da
    assert pg.evaluate("document.querySelector('.pr-bar [data-p=\"zmaus\"]').hidden") is False
    pg.keyboard.press('Escape'); pg.wait_for_timeout(700); assert abs(pg.evaluate(BEAMER)[0] - 1) < .001 and pg.locator('.pr').count() == 1 and pg.evaluate("document.querySelector('.pr-bar [data-p=\"zmaus\"]').hidden")
    assert not lw.errs, lw.errs

def test_stift_schreibt_vergroessert_an_der_richtigen_stelle(lw):
    pg, pad = start(lw)
    pad.evaluate("__finger([[.45, .5, .3, .5], [.55, .5, .7, .5]])"); pad.wait_for_timeout(500); z, x, y = pad.evaluate(HIER)
    pad.click('.lfc-bot [data-tool="pen"]'); pad.wait_for_timeout(200)
    pad.evaluate("__finger([[.25, .25, .75, .5]], 'pen')"); pad.wait_for_timeout(700)
    p = pad.evaluate("__LB().sl.ink[0].p"); s = 3 if len(p) % 3 == 0 else 2
    assert abs(p[0] - (x + 400 / z)) < 6 and abs(p[1] - (y + 225 / z)) < 6 and abs(p[-s] - (x + 1200 / z)) < 6 and abs(p[-s + 1] - (y + 450 / z)) < 6, (p[:3], p[-3:], z, x, y)
    # Am Beamer liegt der Strich im Ausschnitt an derselben Stelle: Farbe an der Mitte des Strichs
    FARBE = """(sel) => { const c = document.querySelector(sel), g = c.getContext('2d'), n = g.getImageData(c.width * .5 - 14, c.height * .375 - 14, 28, 28).data; let k = 0; for (let i = 3; i < n.length; i += 4) if (n[i] > 100) k++; return k; }"""
    assert pad.evaluate(FARBE, '.lfc-cv') > 20 and pg.evaluate(FARBE, '.pr-stage > .pr-ink') > 20
    # und deckt genau die sichtbare Fläche
    r = pg.evaluate("() => { const c = document.querySelector('.pr-stage > .pr-ink').getBoundingClientRect(), st = document.querySelector('.pr .pr-stage'), k = Math.min(st.clientWidth / 1600, st.clientHeight / 900); return [c.width / (1600 * k), c.height / (900 * k)]; }"); assert abs(r[0] - 1) < .01 and abs(r[1] - 1) < .01, r
    assert not lw.errs, lw.errs

def test_tafel_rollen_und_zoomen(lw):
    pg, pad = start(lw); pad.click('[data-tab="tafel"]'); pad.wait_for_timeout(300); pad.click('.lfc-bot [data-l="beam"]') if pad.locator('.lfc-bot [data-l="beam"]').count() else None; pad.wait_for_timeout(500)
    # zwei Finger gemeinsam nach oben: Die Tafel rollt wie bisher, ohne zu vergrößern
    pad.evaluate("__finger([[.4, .8, .4, .3], [.6, .8, .6, .3]], 'touch', 14)"); pad.wait_for_timeout(700); sy = pad.evaluate("__LB().tafel.sy")
    assert sy > 200 and pad.evaluate(HIER)[0] == 1, sy
    pad.evaluate("__finger([[.45, .5, .3, .5], [.55, .5, .7, .5]])"); pad.wait_for_timeout(600); h = pad.evaluate(HIER); assert h[0] > 2.3 and nah(h, pg.evaluate(BEAMER))
    # vergrößert weiterschieben: erst im Ausschnitt, dann rollt die Tafel
    for _ in range(6): pad.evaluate("__finger([[.4, .2, .4, .9], [.6, .2, .6, .9]])")
    pad.wait_for_timeout(500); assert pad.evaluate("__LB().tafel.sy") == 0 and pad.evaluate(HIER)[2] < 1 and pad.evaluate(HIER)[0] > 2.3
    # Zurück zur Folie: kein alter Ausschnitt
    pad.click('[data-tab="fol"]'); pad.wait_for_timeout(700); assert abs(pad.evaluate(HIER)[0] - 1) < .001 and abs(pg.evaluate(BEAMER)[0] - 1) < .001
    assert not lw.errs, lw.errs

def test_knoepfe_passen_aufs_handy(lw):
    pg, pad = start(lw, 'schmal'); pad.evaluate("__finger([[.45, .5, .3, .5], [.55, .5, .7, .5]])"); pad.wait_for_timeout(500)
    b = pad.locator('.lfc-zm').bounding_box(); w = pad.locator('.lfc-board').bounding_box(); assert b['x'] >= 4 and b['x'] + b['width'] <= 356 and b['y'] >= w['y'] + w['height'] - 1 and b['y'] + b['height'] < pad.locator('.lfc-bot').bounding_box()['y']
    pad.click('[data-l="zmaus"]'); pad.wait_for_timeout(500); assert pad.locator('.lfc-zm').count() == 0 and abs(pad.evaluate(HIER)[0] - 1) < .001

def test_beamerfenster_und_folie_mit_timer(lw):
    pg, pad = start(lw)
    with pg.expect_popup() as p: pg.evaluate("document.querySelector('.pro-menu [data-p=\"ref\"]').click()")
    aw = p.value; aw.wait_for_selector('.pr-aud .pr-slide', state='attached'); aw.wait_for_timeout(600)
    pad.evaluate("__finger([[.6, .4, .5, .4], [.7, .4, .8, .4]])"); pad.wait_for_timeout(900); h = pad.evaluate(HIER)
    assert nah(aw.evaluate(BEAMER), h) and nah(pg.evaluate(BEAMER), h), (h, aw.evaluate(BEAMER), pg.evaluate(BEAMER))
    # In der Referentenansicht ragt nichts über die Folie hinaus: Rechts daneben liegt weiter die Seitenleiste
    assert pg.evaluate("() => { const s = document.querySelector('.pr-side').getBoundingClientRect(), e = document.elementFromPoint(s.left + 30, s.top + s.height / 2); return !!e.closest('.pr-side'); }")
    pad.evaluate("__finger([[.25, .25, .75, .5]], 'pen')"); assert aw.evaluate("() => { const c = document.querySelector('.pr-stage > .pr-ink'); return !c || c.getBoundingClientRect().width <= innerWidth + 2; }")
    pad.click('[data-l="zmaus"]'); pad.wait_for_timeout(800); assert abs(aw.evaluate(BEAMER)[0] - 1) < .001 and aw.evaluate("document.querySelector('.pr-stage').style.clipPath") == ''
    # Folie mit Timer: Folie und Werkzeuge wachsen gemeinsam
    pad.evaluate("document.querySelector('.lfc-b.nur').click()"); pad.click('[data-nav="mode"]'); pad.wait_for_selector('.lfc-prw .tw', timeout=6000); pad.wait_for_timeout(600)
    V = "() => { const st = document.querySelector('.pr-stage'), q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width]; }, a = q(document.querySelector('.pr-stage > .pr-slide')), b = q(document.querySelector('.pr-stage .tw')); return (b[0] - a[0]) / a[2]; }"
    v0 = aw.evaluate(V); pad.evaluate("__finger([[.45, .5, .3, .5], [.55, .5, .7, .5]])"); pad.wait_for_timeout(900)
    assert pad.evaluate(HIER)[0] > 2 and abs(aw.evaluate(V) - v0) < .01 and aw.evaluate("document.querySelector('.pr-stage').style.transform").startswith('translate')
    assert not lw.errs, lw.errs
