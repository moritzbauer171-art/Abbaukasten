"""Werkzeuge neben der Folie: ordnen sich selbst an, verdecken die Folie nie und zeigen ihre Knöpfe erst beim Anfassen."""
import pytest
from test_companion_layout import T

BL = [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [T('Lies den Text.'), T('Kreise alle Tiere ein.', 'pa')]}, {'id': 't2', 'type': 'tasks', 'title': '', 'items': [T('Schreibe einen Satz.')]}]
LAGE = """() => { const q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; return { f: q(document.querySelector('.pr .pr-stage > .pr-slide')), s: q(document.querySelector('.pr .tfl-strip')), w: [...document.querySelectorAll('.pr .tw')].map(e => [e.dataset.tw, ...q(e)]) }; }"""
schnitt = lambda a, b: max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))

def start(lw, bl=None, gs=True, laut=False):
    """laut: Ampel und Lautstärke sind in den Einstellungen eingeschaltet."""
    pg = lw.open(); lw.grundschule(pg) if gs else None; pg.evaluate("__S.prefs.twLaut = true; __PF()") if laut else None; lw.new_lesson(pg); lw.setup(pg, bl or BL, title='Der Igel'); pg.evaluate("__SV()"); pg.wait_for_timeout(300); pg.evaluate("__OP(1)"); pg.wait_for_timeout(500)
    if not gs: pg.click('.pr [data-p="menu"]'); pg.click('.pr [data-p="mode"]'); pg.wait_for_timeout(400)
    return pg
def dazu(pg, k): pg.click('.pr [data-p="tools"]'); pg.click(f'.pr-tmenu [data-tadd="{k}"]'); pg.wait_for_timeout(450)

def test_nichts_verdeckt_die_folie(lw):
    pg = start(lw, laut=True)
    for k in ['ampel', 'namen', 'wuerfel', 'uhr', 'text', 'gruppen', 'laut']:
        dazu(pg, k); L = pg.evaluate(LAGE); W = L['w']
        for i, a in enumerate(W):
            assert schnitt(a[1:], L['f']) < 4 and schnitt(a[1:], L['s']) < 4, (k, a)
            assert a[3] - a[1] > 90 and a[4] - a[2] > 60, (k, a)
            for b in W[i + 1:]: assert schnitt(a[1:], b[1:]) < 4, (k, a, b)
    # Weniger Werkzeuge: Die Folie wächst wieder
    klein = pg.evaluate(LAGE)['f']; pg.click('.pr [data-p="tools"]'); pg.click('.pr-tmenu [data-tdef]'); pg.wait_for_timeout(700); gross = pg.evaluate(LAGE)['f']
    assert gross[2] - gross[0] > 1.25 * (klein[2] - klein[0]) and pg.locator('.pr .tw').count() == 2
    assert not lw.errs, lw.errs

def test_knoepfe_erst_beim_zeigen_und_ziehen_macht_frei(lw):
    pg = start(lw); go = pg.locator('.pr .tw-timer [data-ta="go"]'); pg.mouse.move(300, 300); pg.wait_for_timeout(300); assert not go.is_visible()
    pg.hover('.pr .tw-timer'); pg.wait_for_timeout(400); assert go.is_visible(); go.click(); pg.wait_for_timeout(300); assert pg.locator('.pr .tw-tm.run').count() == 1
    # Klick daneben schließt nur die Leiste und blättert nicht; Knöpfe der Leisten bleiben mit einem Klick bedienbar
    n = pg.locator('.pr .pr-n').first.inner_text(); pg.mouse.click(300, 300); pg.wait_for_timeout(300); assert pg.locator('.pr .pr-n').first.inner_text() == n and pg.locator('.pr .tw.akt').count() == 0
    pg.click('.pr .tw-symbol'); pg.click('.pr [data-p="menu"]'); assert pg.locator('.pro-menu').is_visible(); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    # Ziehen am Werkzeug selbst
    b = pg.locator('.pr .tw-timer').bounding_box(); pg.mouse.move(b['x'] + 60, b['y'] + 60); pg.mouse.down(); pg.mouse.move(400, 520, steps=8); pg.mouse.up(); pg.wait_for_timeout(500)
    c = pg.locator('.pr .tw-timer').bounding_box(); assert abs(c['x'] + 60 - 400) < 6 and abs(c['y'] + 60 - 520) < 6 and pg.locator('.pr .tw-tm.run').count() == 1
    pg.click('.pr .tw-timer [data-ta="ein"]'); pg.wait_for_timeout(500); L = pg.evaluate(LAGE); assert all(schnitt(a[1:], L['f']) < 4 for a in L['w'])
    # Groß zeigen: über der Folie, danach wieder an seinem Platz
    pg.click('.pr .tw-timer [data-ta="gross"]'); pg.wait_for_timeout(500); L = pg.evaluate(LAGE); t = pg.locator('.pr .tw-timer').bounding_box(); assert abs(t['width'] - (L['f'][2] - L['f'][0])) < 4
    pg.click('.pr .tw-timer [data-ta="gross"]'); pg.wait_for_timeout(500); assert pg.locator('.pr .tw-timer').bounding_box()['width'] < 400
    # Entfernen und zurückholen
    pg.click('.pr .tw-timer [data-ta="set"][data-v="10"]'); pg.click('.pr .tw-timer [data-ta="x"]'); pg.wait_for_timeout(400); assert pg.locator('.pr .tw-timer').count() == 0
    pg.click('.pr [data-p="tools"]'); pg.click('.pr-tmenu [data-tundo]'); pg.wait_for_timeout(400); assert pg.locator('.pr .tw-timer [data-ta="set"][data-v="10"][aria-pressed="true"]').count() == 1
    assert not lw.errs, lw.errs

def test_alte_anordnung_wird_eingeordnet(lw):
    alt = "localStorage.setItem('abw.tafel', JSON.stringify({ gk: { bg: 'wiese', w: [{ k: 'symbol', x: 1232, y: 24, w: 344, h: 290, c: { auto: true, v: 'ea' } }, { k: 'timer', x: 1232, y: 330, w: 344, h: 360, c: { min: 7, snd: false } }, { k: 'ampel', x: 300, y: 200, w: 170, h: 390, c: { v: 'r' } }, { k: 'uhr', x: 1240, y: 720, w: 320, h: 150, c: {} }] } }))"
    pg = lw.open(init="if (!localStorage.getItem('abw.tafel')) " + alt); lw.grundschule(pg); lw.new_lesson(pg); lw.setup(pg, BL); pg.evaluate("__OP(1)"); pg.wait_for_timeout(700); L = pg.evaluate(LAGE)
    assert pg.locator('.pr .tw').count() == 4 and pg.locator('.pr .tw-ampel i.r.on').count() == 1 and pg.evaluate("document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1") == 7
    assert all(schnitt(a[1:], L['f']) < 4 for a in L['w'])
    u = pg.evaluate("[...document.querySelectorAll('.pr .tw')].find(e => e.classList.contains('tw-uhr')).style.top"); assert u.startswith('720')

def test_namen_gruppen_und_beamerfenster(lw):
    pg = start(lw); dazu(pg, 'namen'); pg.click('.pr .tw-namen [data-ta="list"]'); pg.fill('.pr-namen textarea', '\n'.join(['Ada', 'Ben', 'Clara', 'Deniz', 'Emil', 'Fatima'])); pg.click('.pr-namen button'); pg.click('.pr .tw-namen [data-ta="draw"]'); pg.wait_for_timeout(1100)
    assert pg.locator('.pr .tw-nm b').inner_text() in ['Ada', 'Ben', 'Clara', 'Deniz', 'Emil', 'Fatima'] and 'noch 5 von 6' in pg.locator('.pr .tw-nm small').inner_text()
    dazu(pg, 'gruppen'); pg.click('.pr .tw-gruppen [data-ta="g"][data-v="-1"]'); pg.click('.pr .tw-gruppen [data-ta="mix"]'); pg.wait_for_timeout(500); assert pg.locator('.pr .tw-gr > div').count() == 3 and pg.locator('.pr .tw-gr span').count() == 6
    assert pg.evaluate("[...document.querySelectorAll('.pr .tw-gr > div')].every(d => d.scrollHeight <= d.clientHeight + 2)")
    pg.keyboard.press('Escape'); pg.click('.pr [data-p="menu"]')
    with pg.expect_popup() as p: pg.click('.pro-menu [data-p="ref"]')
    aw = p.value; aw.wait_for_selector('.pr-aud .tw-gruppen', state='attached'); aw.wait_for_timeout(700)
    # Am Beamer dieselben Werkzeuge an derselben Stelle, aber keine Knöpfe
    P = "() => [...document.querySelectorAll('.pr .tw')].map(e => [e.dataset.tw, e.style.left, e.style.top, e.style.width])"
    assert aw.evaluate(P) == pg.evaluate(P) and aw.locator('.tw-c, .tw-rs').count() == 0
    pg.hover('.pr .tw-timer'); pg.click('.pr .tw-timer [data-ta="go"]'); pg.wait_for_timeout(2300); assert aw.locator('.tw-tm.run').count() == 1; pg.click('.pr .tw-timer [data-ta="zi"]'); aw.wait_for_timeout(300); assert aw.locator('.tw-tm b').inner_text() in ('4:58', '4:57', '4:56')
    assert not lw.errs, lw.errs

def test_oberschule_sachlich(lw):
    pg = start(lw, gs=False); assert pg.locator('.pr.pr-tos .tw').count() == 2; pg.click('.pr .tw-symbol'); assert pg.locator('.pr .tw-symbol .bildk').count() == 11
    pg.click('.pr .tw-symbol [data-ta="sym"][data-v="lesen"]'); assert pg.locator('.pr .tw-sy b').inner_text() == 'Lesen'

REST = "(() => { const c = document.querySelector('.pr .tw-tm .rest'); if (!c) return null; const [a, b] = c.getAttribute('stroke-dasharray').split(' ').map(Number); return a / b; })()"
def test_timer_als_scheibe(lw):
    pg = start(lw); assert pg.locator('.pr .tw-tm.scheibe').count() == 1 and pg.locator('.pr .tw-tm b').count() == 0 and pg.evaluate(REST) == 1
    # fünf Minuten = fünf Stücke
    assert pg.evaluate("document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1") == 5
    pg.hover('.pr .tw-timer'); pg.click('.pr .tw-timer [data-ta="set"][data-v="1"]'); pg.click('.pr .tw-timer [data-ta="go"]'); pg.wait_for_timeout(6100); r = pg.evaluate(REST); assert .86 < r < .91, r
    # Uhrzeigersinn: Die Fläche beginnt am Zeiger und endet oben
    w = pg.evaluate("parseFloat(document.querySelector('.pr .tw-tm .rest').getAttribute('transform').slice(7)) + 90"); assert abs(w - (1 - pg.evaluate(REST)) * 360) < 4
    pg.click('.pr .tw-timer [data-ta="zi"]'); assert pg.locator('.pr .tw-tm b').inner_text().startswith('0:5'); pg.click('.pr .tw-timer [data-ta="art"]'); assert pg.locator('.pr .tw-tm.scheibe').count() == 0 and pg.locator('.pr .tw-tm b').inner_text().startswith('0:5')
    pg.click('.pr .tw-timer [data-ta="art"]'); pg.evaluate("() => { const o = Date.now; Date.now = () => o() + 60000; }"); pg.wait_for_timeout(700); assert 'Zeit um!' in pg.locator('.pr .tw-tm.end').inner_text()
    assert not lw.errs, lw.errs

def test_oberschule_behaelt_den_ring(lw):
    pg = start(lw, gs=False); assert pg.locator('.pr .tw-tm.scheibe').count() == 0 and pg.locator('.pr .tw-tm b').inner_text() == '5:00'; pg.mouse.move(300, 300); pg.wait_for_timeout(400); pg.hover('.pr .tw-timer'); pg.click('.pr .tw-timer [data-ta="art"]'); assert pg.locator('.pr .tw-tm.scheibe').count() == 1
