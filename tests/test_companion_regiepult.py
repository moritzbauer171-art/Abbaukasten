"""Klassenbildschirm vom iPad aus: im Bild bedienen, alle Werkzeuge in einer Leiste, wenige Tipps."""
import pytest

FING = "() => { window.__f = (t, id, x, y, art) => { const b = document.querySelector('.lfc-cv').parentElement; b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: id, pointerType: art || 'touch', isPrimary: id === 1, button: 0, buttons: 1, pressure: art === 'pen' ? .5 : 0, clientX: x, clientY: y })); }; }"
DA = "() => [...document.querySelectorAll('.pr .tw')].map(e => e.className.match(/tw-(\\w+)/)[1]).join(' ')"
ORT = "s => [...document.querySelectorAll(s + ' .tw')].sort((a, b) => a.offsetTop - b.offsetTop > 60 ? 1 : b.offsetTop - a.offsetTop > 60 ? -1 : a.offsetLeft - b.offsetLeft).map(e => e.className.match(/tw-(\\w+)/)[1]).join(' ')"

def ks(lw, szene='still', groesse=(1180, 820), gs=True):
    pg = lw.open(); lw.grundschule(pg) if gs else None; pg.click('.brand .logo'); pg.wait_for_timeout(600); pg.click('.hm-hero-a [data-hm="ks"]'); pg.wait_for_timeout(600)
    pad = lw.open('?tafel', viewport={'width': groesse[0], 'height': groesse[1]}); pad.wait_for_selector('.lfc-prw .tw', timeout=10000); pad.evaluate(FING); pad.wait_for_timeout(500)
    if szene: pad.click(f'[data-bsz="{szene}"]'); pad.wait_for_timeout(900)
    return pg, pad
def mitte(pad, sel, dx=.5, dy=.5): r = pad.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }", sel); return r[0] + r[2] * dx, r[1] + r[3] * dy
def tipp(pad, sel, dx=.5, dy=.5): x, y = mitte(pad, sel, dx, dy); pad.evaluate("([x, y]) => { __f('pointerdown', 1, x, y); __f('pointerup', 1, x, y); }", [x, y]); pad.wait_for_timeout(500)
def zieh(pad, a, b, los=True, warten=0):
    pad.evaluate("([x, y]) => __f('pointerdown', 1, x, y)", list(a)); pad.wait_for_timeout(warten); pad.evaluate("([x, y, u, v]) => { for (let i = 1; i <= 12; i++) __f('pointermove', 1, x + (u - x) * i / 12, y + (v - y) * i / 12); }", [*a, *b])
    if los: pad.evaluate("([x, y]) => __f('pointerup', 1, x, y)", list(b)); pad.wait_for_timeout(900)

def test_leiste_ein_tipp_dazu_ein_tipp_weg_und_zurueck(lw):
    pg, pad = ks(lw); assert pg.evaluate(DA) == 'symbol ampel timer' and pad.locator('.dock .bed-c.da').count() == 3
    pad.click('[data-bdk="wuerfel"]'); pad.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol ampel timer wuerfel' and pad.locator('[data-bdk="wuerfel"].da').count() == 1
    # Der laufende Timer fliegt raus und kommt mit „Zurück“ laufend wieder
    assert pg.locator('.pr .tw-tm.run').count() == 1; pad.click('[data-bdk="timer"]'); pad.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol ampel wuerfel'
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol ampel timer wuerfel' and pg.locator('.pr .tw-tm.run').count() == 1
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol ampel timer'
    # Szene wechseln und zurück; Hintergrund
    pad.click('.lfc-szt [data-bsz="auf"]'); pad.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol timer'; pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol ampel timer' and pad.locator('.lfc-szt [data-bsz="still"].an').count() == 1
    vor = pg.evaluate("document.querySelector('.pr').style.getPropertyValue('--tbg')"); pad.click('[data-bdk="@bg"]'); pad.click('[data-bhg="nacht"]'); pad.wait_for_timeout(700); assert pg.evaluate("document.querySelector('.pr').style.getPropertyValue('--tbg')") != vor and pad.locator('[data-bhg="nacht"][aria-pressed="true"]').count() == 1
    assert not lw.errs, lw.errs

def test_tippen_und_drehen_am_timer(lw):
    pg, pad = ks(lw, 'auf'); assert pg.locator('.pr .tw-tm.run').count() == 1; tipp(pad, '.lfc-prw .tw-timer', .5, .06); assert pg.locator('.pr .tw-tm.run').count() == 0; tipp(pad, '.lfc-prw .tw-tm'); assert pg.locator('.pr .tw-tm.run').count() == 1
    # Von oben nach links unten gedreht: 20 Minuten. Die Klasse sieht das Rad mit, danach läuft der Timer mit der neuen Zeit weiter
    x, y = mitte(pad, '.lfc-prw .tw-tm svg'); r = pad.evaluate("document.querySelector('.lfc-prw .tw-tm svg').getBoundingClientRect().width") * .38
    pad.evaluate("([x, y, r]) => { __f('pointerdown', 1, x, y - r); for (let i = 1; i <= 24; i++) { const a = -i * 5 * Math.PI / 180; __f('pointermove', 1, x + r * Math.sin(a), y - r * Math.cos(a)); } }", [x, y, r]); pad.wait_for_timeout(500)
    assert pad.locator('.lfc-prw .waehl b').inner_text().startswith('20') and pg.locator('.pr .waehl b').inner_text().startswith('20')
    pad.evaluate("([x, y, r]) => { const a = -120 * Math.PI / 180; __f('pointerup', 1, x + r * Math.sin(a), y - r * Math.cos(a)); }", [x, y, r]); pad.wait_for_timeout(700)
    assert pg.locator('.pr .waehl').count() == 0 and pg.locator('.pr .tw-tm.run').count() == 1 and pg.locator('.pr .tw-timer .min [aria-pressed="true"]').get_attribute('data-v') == '20'
    # Über die Zwölf hinaus springt er nicht von einer Minute auf sechzig
    pad.evaluate("([x, y, r]) => { __f('pointerdown', 1, x - r * .87, y + r * .5); for (let i = 1; i <= 30; i++) { const a = (-120 + i * 5) * Math.PI / 180; __f('pointermove', 1, x + r * Math.sin(a), y - r * Math.cos(a)); } }", [x, y, r]); assert pad.locator('.lfc-prw .waehl b').inner_text().startswith('1\n')
    pad.evaluate("([x, y, r]) => __f('pointerup', 1, x + r * .5, y - r * .87)", [x, y, r]); pad.wait_for_timeout(300)

def test_ziehen_tauscht_und_entfernt(lw):
    pg, pad = ks(lw); vor = pg.evaluate(ORT, '.pr'); assert vor == 'symbol ampel timer'
    zieh(pad, mitte(pad, '.lfc-prw .tw-ampel', .5, .04), mitte(pad, '.lfc-prw .tw-symbol')); assert pg.evaluate(ORT, '.pr') == 'ampel symbol timer' == pad.evaluate(ORT, '.lfc-prw') and pg.evaluate(DA) == 'symbol ampel timer'
    # Der Timer lässt sich nach kurzem Halten auch an der Scheibe ziehen
    zieh(pad, mitte(pad, '.lfc-prw .tw-tm', .5, .2), mitte(pad, '.lfc-prw .tw-ampel'), warten=520); assert pg.evaluate(ORT, '.pr') == 'timer symbol ampel'
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(ORT, '.pr') == 'ampel symbol timer'
    # Neben die anderen gezogen: gleitet zurück. Nach unten hinaus: weg
    zieh(pad, mitte(pad, '.lfc-prw .tw-ampel', .5, .04), mitte(pad, '.lfc-prw .tw-ampel', .6, .3)); assert pg.evaluate(ORT, '.pr') == 'ampel symbol timer'
    zieh(pad, mitte(pad, '.lfc-prw .tw-ampel', .5, .04), (500, 790), los=False); assert pad.locator('.lfc-weg.an').count() == 1; pad.evaluate("__f('pointerup', 1, 500, 790)"); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol timer' and pad.locator('.lfc-weg').count() == 0
    # Die Anordnung übersteht das Speichern als Szene
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(700); pad.click('.lfc-szt [data-bszs]'); pad.fill('.sz-dlg input[type=text]', 'Lesen'); pad.click('.sz-dlg [data-szd="neu"]'); pad.wait_for_timeout(900); pad.click('.lfc-szt [data-bsz="auf"]'); pad.wait_for_timeout(700)
    pad.locator('.lfc-szt .sz', has_text='Lesen').click(); pad.wait_for_timeout(900); assert pg.evaluate(ORT, '.pr') == 'ampel symbol timer'
    assert not lw.errs, lw.errs

def test_zwei_finger_zeigen_ein_werkzeug_gross(lw):
    pg, pad = ks(lw); x, y = mitte(pad, '.lfc-prw .tw-symbol', .5, .4)
    Z = "([x, y, a, b]) => { __f('pointerdown', 1, x - a, y); __f('pointerdown', 2, x + a, y); for (let i = 1; i <= 8; i++) { const d = a + (b - a) * i / 8; __f('pointermove', 1, x - d, y); __f('pointermove', 2, x + d, y); } __f('pointerup', 2, x + b, y); __f('pointerup', 1, x - b, y); }"
    pad.evaluate(Z, [x, y, 40, 90]); pad.wait_for_timeout(900); assert pg.locator('.pr .tw-symbol.gross').count() == 1; x, y = mitte(pad, '.lfc-prw .tw-symbol'); pad.evaluate(Z, [x, y, 120, 50]); pad.wait_for_timeout(900); assert pg.locator('.pr .tw.gross').count() == 0

def test_notiz_und_direkte_tipps(lw):
    pg, pad = ks(lw, 'auf'); pad.click('[data-bdk="text"]'); pad.wait_for_selector('.lfc-bed textarea', timeout=5000); pad.fill('.lfc-bed textarea', 'Turnbeutel mitbringen'); pad.wait_for_timeout(700); assert pg.locator('.pr .tw-tx').inner_text() == 'Turnbeutel mitbringen'
    pad.click('.lfc-bed [data-bz0]'); pad.click('[data-bdk="gruppen"]'); pad.wait_for_timeout(900); tipp(pad, '.lfc-prw .tw-gruppen'); assert pg.locator('.pr .tw-gr > div').count() >= 2; vor = pg.locator('.pr .tw-gr').inner_text(); tipp(pad, '.lfc-prw .tw-gruppen'); assert pg.locator('.pr .tw-gr').inner_text() == vor, 'Fertige Gruppen mischt ein Tipp nicht neu'

@pytest.mark.parametrize('g', [(1133, 744), (820, 1180), (390, 844), (844, 390)])
def test_alles_erreichbar_auf_jedem_geraet(lw, g):
    pg, pad = ks(lw, None, g); flach = g == (844, 390)
    if flach: pad.click('[data-l="tmm"]'); pad.wait_for_timeout(300)
    pad.click('[data-bdk="wuerfel"]'); pad.wait_for_timeout(800); assert 'wuerfel' in pg.evaluate(DA)
    if flach: pad.locator('.lfc-sh [data-l="nomenu"]').last.click(); pad.click('[data-l="szs"]'); pad.wait_for_timeout(200)
    pad.click('[data-bsz="partner"]'); pad.wait_for_timeout(900); assert pg.evaluate(DA) == 'symbol ampel timer'
    if g[0] > 1000: assert pad.evaluate("() => { const r = document.querySelector('.lfc-szt'); return r.scrollWidth <= r.clientWidth + 2; }"), 'Szenen ohne Schieben zu sehen'
    assert not lw.errs, lw.errs
