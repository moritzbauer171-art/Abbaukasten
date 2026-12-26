"""Folie mit Timer: Was das iPad schreibt oder zeigt, liegt am Beamer an derselben Stelle der Folie."""
from test_companion_layout import verbinden
from test_companion_zoomen import FINGER

# Lage eines Punktes der Folie (Anteile) im Fenster und Farbe der Zeichenfläche dort
FOLIE = "(sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }"
FARBE = """([sel, fol, x, y]) => { const c = document.querySelector(sel), k = c.getBoundingClientRect(), f = document.querySelector(fol).getBoundingClientRect(), px = (f.left + f.width * x - k.left) / k.width * c.width, py = (f.top + f.height * y - k.top) / k.height * c.height;
  const n = c.getContext('2d').getImageData(px - 9, py - 9, 18, 18).data; let z = 0; for (let i = 3; i < n.length; i += 4) if (n[i] > 100) z++; return z; }"""

def test_strich_und_laser_treffen_die_folie(lw):
    pg, pad = verbinden(lw); pad.evaluate(FINGER); pad.click('.lfc-g.wei'); pad.wait_for_timeout(400)
    pad.click('.lfc-b.nur'); pad.click('[data-nav="mode"]'); pad.wait_for_selector('.lfc-prw .tw', timeout=8000); pad.wait_for_timeout(900)
    b = pad.locator('.lfc-board').bounding_box(); f = pad.evaluate(FOLIE, '.lfc-prw .pr-slide'); an = lambda x, y: [(f[0] + f[2] * x - b['x']) / b['width'], (f[1] + f[3] * y - b['y']) / b['height']]
    pad.click('.lfc-bot [data-tool="pen"]'); (x0, y0), (x1, y1) = an(.2, .7), an(.6, .7)
    pad.evaluate(f"__finger([[{x0}, {y0}, {x1}, {y1}]], 'pen')"); pad.wait_for_timeout(800)
    p = pad.evaluate("__LB().sl.ink[0].p"); assert abs(p[0] - 320) < 6 and abs(p[1] - 630) < 6, p[:3]
    for x in (.25, .4, .55):
        assert pad.evaluate(FARBE, ['.lfc-cv', '.lfc-prw .pr-slide', x, .7]) > 15 and pg.evaluate(FARBE, ['.pr-stage > .pr-ink', '.pr-stage > .pr-slide', x, .7]) > 15
    # Zurück zur großen Folie: Der Strich bleibt an seinem Wort
    pad.click('.lfc-bot [data-tool="nav"]'); pad.click('.lfc-b.nur'); pad.click('[data-nav="mode"]'); pad.wait_for_timeout(1500)
    assert pad.evaluate(FARBE, ['.lfc-cv', '.lfc-sl .pr-slide', .4, .7]) > 15 and pg.evaluate(FARBE, ['.pr-stage > .pr-ink', '.pr-stage > .pr-slide', .4, .7]) > 15
    assert not lw.errs, lw.errs
