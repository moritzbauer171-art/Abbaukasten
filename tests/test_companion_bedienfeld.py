"""Companion: Timer, Ampel und Co. mit großen Knöpfen bedienen; am Handy fest unter der Folie, quer als Leiste."""
import pytest
from test_companion_layout import VP, T
from test_companion_zoomen import FINGER

BL = [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [T('Lies den Text.'), T('Kreise alle Tiere ein.', 'pa')]}, {'id': 't2', 'type': 'tasks', 'title': '', 'items': [T('Schreibe einen Satz über den Igel.')]}]
def start(lw, g='quer', init=None, laut=False):
    pg = lw.open(init=init); lw.grundschule(pg); pg.evaluate("__S.prefs.twLaut = true; __PF()") if laut else None; lw.new_lesson(pg); lw.setup(pg, BL, title='Der Igel'); pg.evaluate("__SV()"); pg.wait_for_timeout(500); pg.evaluate("__OP(1)"); pg.wait_for_timeout(500)
    pad = lw.open('?tafel', viewport={'width': VP[g][0], 'height': VP[g][1]}); pad.wait_for_selector('.lfc-prw .tw-timer .tw-tm', timeout=15000); pad.evaluate(FINGER); pad.wait_for_timeout(700); return pg, pad
def tippe(pad, k, x=.5, y=.5):
    b = pad.locator(f'.lfc-prw .tw-{k}').bounding_box(); pad.mouse.click(b['x'] + b['width'] * x, b['y'] + b['height'] * y); pad.wait_for_timeout(350)

@pytest.mark.parametrize('g', ['quer', 'mini', 'hoch', 'handy', 'schmal', 'flach'])
def test_grosse_knoepfe_auf_jedem_geraet(lw, g):
    pg, pad = start(lw, g); w, h = VP[g]
    assert pad.locator('.lfc-prw .tw-c').count() == 0, 'Im Bild stehen keine kleinen Knöpfe mehr'
    if g in ('hoch', 'handy', 'schmal'): assert pad.locator('.lfc-bed[data-art="feld"] [data-ta="go"]').is_visible(), 'Der Timer ist gleich bedienbar'
    tippe(pad, 'timer'); go = pad.locator('.lfc-bed [data-ta="go"]'); b = go.bounding_box(); assert b['height'] >= 50 and b['width'] >= 110 and b['x'] >= 0 and b['x'] + b['width'] <= w and b['y'] + b['height'] <= h - (0 if g in ('flach',) else 60), b
    L = pad.evaluate("[...document.querySelectorAll('.lfc-bed .twb button')].map(e => { const r = e.getBoundingClientRect(); return [e.innerText, Math.round(r.width), Math.round(r.height)]; })"); assert len(L) >= 14 and all(x[1] >= 38 and x[2] >= 50 for x in L), L
    # Der Tipp ins Bild hat den Timer schon gestartet. Pause und Weiter wirken hier sofort und dann am Rechner; beide zählen gleich
    assert pg.locator('.pr .tw-tm.run').count() == 1; pad.click('.lfc-bed [data-ta="go"]'); pad.wait_for_timeout(400); assert pg.locator('.pr .tw-tm.run').count() == 0
    assert pad.evaluate("() => { document.querySelector('.lfc-bed [data-ta=\"go\"]').click(); return !!document.querySelector('.lfc-prw .tw-tm.run') && document.querySelector('.lfc-bed [data-ta=\"go\"]').innerText.includes('Pause'); }")
    pad.wait_for_timeout(2600); pad.locator('.lfc-bed [data-ta="zi"]').evaluate('e => e.click()'); pad.wait_for_timeout(700); a, c = pad.locator('.lfc-prw .tw-tm b').inner_text(), pg.locator('.pr .tw-tm b').inner_text(); s = lambda t: int(t.split(':')[0]) * 60 + int(t.split(':')[1])
    assert pg.locator('.pr .tw-tm.run').count() == 1 and abs(s(a) - s(c)) <= 1 and s(a) < 299, (a, c)
    assert not lw.errs, lw.errs

def test_ampel_direkt_und_werkzeuge_wechseln(lw):
    pg, pad = start(lw, laut=True); assert pad.locator('.lfc-bed [data-bw]').count() == 2
    pad.click('.lfc-bed .neu[data-l="tmm"]'); pad.click('.lfc-sh [data-tmc*="ampel"]'); pad.wait_for_selector('.lfc-prw .tw-ampel', timeout=8000); pad.wait_for_timeout(600)
    b = pad.locator('.lfc-prw .tw-ampel i.r').bounding_box(); pad.mouse.click(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); pad.wait_for_timeout(700)
    assert pg.locator('.pr .tw-ampel i.r.on').count() == 1 and pad.locator('.lfc-bed .licht.r[aria-pressed="true"]').count() == 1
    pad.click('.lfc-bed .licht.y'); pad.wait_for_timeout(500); assert pg.locator('.pr .tw-ampel i.y.on').count() == 1
    # Neben das Werkzeug tippen: Knöpfe zu, die Folie bleibt
    f = pad.locator('.lfc-prw .pr-slide').bounding_box(); n = pg.locator('.pr .pr-n').first.inner_text(); pad.mouse.click(f['x'] + 40, f['y'] + f['height'] * .8); pad.wait_for_timeout(500); assert pg.locator('.pr .pr-n').first.inner_text() == n and pad.locator('.lfc-bed [data-bw]').count() == 3
    # Entfernen und zurückholen
    pad.locator('.lfc-bed [data-bw]').nth(2).click(); pad.click('.lfc-bed [data-ta="x"]'); pad.wait_for_timeout(700); assert pg.locator('.pr .tw-ampel').count() == 0; pad.click('.lfc-bed .zur'); pad.wait_for_timeout(800); assert pg.locator('.pr .tw-ampel i.y.on').count() == 1
    # Arbeitsform
    tippe(pad, 'symbol'); assert pad.locator('.lfc-bed [data-ta="sym"][data-v="fluestern"]').count() == 0; pad.click('.lfc-bed [data-ta="sym"][data-v="leise"]'); pad.wait_for_timeout(600); assert pg.locator('.pr .tw-sy b').inner_text() == 'Stillarbeit' and 'Stillarbeit' in pad.locator('.lfc-prw .tw-sy').inner_text()
    assert not lw.errs, lw.errs

def test_namen_am_ipad_eintragen(lw):
    pg, pad = start(lw); pad.click('.lfc-bed .neu[data-l="tmm"]'); pad.click('.lfc-sh [data-tmc*="namen"]'); pad.wait_for_selector('.lfc-prw .tw-namen', timeout=8000); pad.wait_for_timeout(500)
    tippe(pad, 'namen'); pad.wait_for_selector('.lfc-nam textarea', timeout=4000); pad.fill('.lfc-nam textarea', 'Ada\nBen\n\n Clara '); pad.click('.lfc-nam [data-nam="ok"]'); pad.wait_for_timeout(800)
    assert pg.evaluate("JSON.parse(localStorage.getItem('abw.namen')).gk") == ['Ada', 'Ben', 'Clara'] and pg.locator('.pr-namen').count() == 0
    pad.click('.lfc-bed [data-ta="draw"]'); pad.wait_for_timeout(1700); assert pad.locator('.lfc-prw .tw-nm b').inner_text() == pg.locator('.pr .tw-nm b').inner_text() and pg.locator('.pr .tw-nm b').inner_text() in ('Ada', 'Ben', 'Clara')
    # nichts davon im Konto
    assert 'Clara' not in pg.evaluate("Object.entries(localStorage).filter(([k]) => k !== 'abw.namen').map(([k, v]) => v).join(' ')")

def test_ziehen_groesse_und_notiz(lw):
    pg, pad = start(lw); b = pad.locator('.lfc-prw .tw-timer').bounding_box(); a = pad.locator('.lfc-board').bounding_box()
    pad.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); pad.mouse.down(); pad.mouse.move(a['x'] + a['width'] * .3, a['y'] + a['height'] * .6, steps=8); pad.mouse.up(); pad.wait_for_timeout(900)
    x = pg.evaluate("parseFloat(document.querySelector('.pr .tw-timer').style.left)"); assert 150 < x < 480, x
    tippe(pad, 'timer'); b = pad.locator('.lfc-prw .tw-timer').bounding_box(); pad.mouse.move(b['x'] + b['width'] - 4, b['y'] + b['height'] - 4); pad.mouse.down(); pad.mouse.move(b['x'] + b['width'] + 60, b['y'] + b['height'] + 40, steps=6); pad.mouse.up(); pad.wait_for_timeout(900)
    assert pg.evaluate("parseFloat(document.querySelector('.pr .tw-timer').style.width)") > 400
    pad.click('.lfc-bed [data-ta="ein"]'); pad.wait_for_timeout(700); assert pg.evaluate("parseFloat(document.querySelector('.pr .tw-timer').style.left)") > 1200
    pad.click('.lfc-bed [data-bz0]'); pad.click('.lfc-bed .neu[data-l="tmm"]'); pad.click('.lfc-sh [data-tmc*="text"]'); pad.wait_for_selector('.lfc-prw .tw-text', timeout=8000); pad.wait_for_timeout(500); tippe(pad, 'text'); pad.locator('.lfc-bed textarea').press_sequentially('Turnbeutel'); pad.wait_for_timeout(900)
    assert pg.locator('.pr .tw-tx').inner_text() == 'Turnbeutel' and pad.locator('.lfc-bed textarea').input_value() == 'Turnbeutel'
    assert not lw.errs, lw.errs
