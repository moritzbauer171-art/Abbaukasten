"""Folien-Editor zeigt die Folie so, wie sie an der Wand steht: Hintergrund, Werkzeuge, Ablauf. Werkzeuge lassen sich dort anfassen."""
from test_werkzeuge_je_folie import BL, ed, waehle, dazu, zeig, ART, FORM, MIN
from test_grundschule_folien import th
from test_folien_editor import doppel

REL = """a => { const q = s => document.querySelector(s), W = q(a[0]).getBoundingClientRect(), f = e => { const r = e.getBoundingClientRect(); return [(r.left - W.left) / W.width, (r.top - W.top) / W.width, r.width / W.width, r.height / W.width]; };
  return { f: f(q(a[1])), w: [...document.querySelectorAll(a[2] + ' .tw')].map(f), s: f(q(a[2] + ' .tfl-strip')) }; }"""
WART = "[...document.querySelectorAll('.pp-wand .tw')].map(e => e.className.match(/tw-(\\w+)/)[1]).join(' ')"
WFORM = "document.querySelector('.pp-wand .tw-sy b').innerText"
WMIN = "document.querySelector('.pp-wand .tw-tm .teil').getAttribute('d').split('M').length - 1"

def test_editor_zeigt_dasselbe_wie_die_wand(lw):
    pg = ed(lw); waehle(pg, 2, 'still'); dazu(pg, 'Uhr'); pg.wait_for_timeout(500); a = pg.evaluate(REL, ['.pp-wand', '.pp-big', '.pp-wand']); bg = pg.evaluate("getComputedStyle(document.querySelector('.pp-wand')).backgroundImage")
    zeig(pg, 2); pg.wait_for_timeout(500); b = pg.evaluate(REL, ['.pr .tfl', '.pr .pr-stage > .pr-slide', '.pr']); assert bg == pg.evaluate("getComputedStyle(document.querySelector('.pr .pr-stage')).backgroundImage") and 'gradient' in bg
    for x, y in zip([a['f'], a['s'], *a['w']], [b['f'], b['s'], *b['w']]): assert all(abs(p - q) < .004 for p, q in zip(x, y)), (x, y)
    assert len(a['w']) == 3; pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300)
    # Ablaufleiste blättert; ohne Timer-Ansicht ist wieder nur die Folie da
    pg.click('.pp-wand [data-tfl-go="3"]'); pg.wait_for_timeout(500); assert pg.locator('#pp-strip .pp-th[data-i="3"].on').count() == 1 and pg.evaluate(WART) == 'symbol timer' and pg.evaluate(WMIN) == 4
    w = pg.locator('.pp-big').bounding_box()['width']; pg.click('#pp-side [data-act="pp-mode"][data-v="folien"]'); pg.wait_for_timeout(400); assert pg.locator('.pp-wand').count() == 0 and pg.locator('.pp-big').bounding_box()['width'] > 1.3 * w
    assert not lw.errs, lw.errs

def test_zeit_am_timer_ist_die_zeit_der_aufgabe(lw):
    pg = ed(lw); th(pg, 2); pg.click('.pp-wand .tw-timer'); assert not pg.locator('.pp-wand .tw-timer [data-ta="go"]').is_visible(); pg.click('.pp-wand .tw-timer [data-ta="set"][data-v="20"]'); pg.wait_for_timeout(600)
    assert pg.evaluate("__S.sheet.blocks[1].min") == '20' and pg.evaluate("__S.sheet.wz || null") is None and pg.locator('.pp-rib [data-pv="pp-zeit"]').inner_text().strip() == '20 Min.' and pg.locator('#pp-side [data-k="min"]').input_value() == '20' and pg.locator('.pp-wand .tw-timer.akt').count() == 1
    # Umgekehrt: Zeit in der Seitenleiste stellt den Timer
    pg.fill('#pp-side [data-k="min"]', '3'); pg.wait_for_timeout(900); assert pg.evaluate(WMIN) == 3
    # Folie ohne eigene Zeit: Die Zeit steht dann an den Werkzeugen
    th(pg, 1); pg.click('.pp-wand .tw-timer'); pg.click('.pp-wand .tw-timer [data-ta="set"][data-v="2"]'); pg.wait_for_timeout(500); assert [w['c'].get('min') for w in pg.evaluate("__S.sheet.wz['info:i1'].w") if w['k'] == 'timer'] == [2]; zeig(pg, 1); assert pg.evaluate(MIN) == 2
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(500); assert pg.evaluate(MIN) == 3; assert not lw.errs, lw.errs

def test_werkzeuge_direkt_anfassen(lw):
    pg = ed(lw); th(pg, 2); pg.click('.pp-wand .tw-symbol'); pg.click('.pp-wand .tw-symbol [data-ta="sym"][data-v="kreis"]'); pg.wait_for_timeout(500); assert pg.evaluate(WFORM) == 'Sitzkreis' and 'tasks:t1' in pg.evaluate("Object.keys(__S.sheet.wz)")
    # Leiste ragt über die Wand hinaus und bleibt ganz zu treffen
    x = pg.locator('.pp-wand .tw-symbol [data-ta="x"]'); b = x.bounding_box(); assert pg.evaluate("([x, y]) => !!document.elementFromPoint(x, y).closest('[data-ta=\"x\"]')", [b['x'] + b['width'] / 2, b['y'] + b['height'] / 2]) and b['height'] > 30
    # Ziehen auf das andere tauscht, daneben liegt es frei; beides steht nachher auch an der Wand
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); q = lambda s: pg.locator(f'.pp-wand .tw-{s}').bounding_box(); a, t = q('symbol'), q('timer'); pg.mouse.move(a['x'] + 40, a['y'] + 40); pg.mouse.down(); pg.mouse.move(t['x'] + 60, t['y'] + 60, steps=8); pg.mouse.up(); pg.wait_for_timeout(700); assert q('symbol')['y'] > q('timer')['y']
    a = q('timer'); W = pg.locator('.pp-wand').bounding_box(); pg.mouse.move(a['x'] + 40, a['y'] + 40); pg.mouse.down(); pg.mouse.move(W['x'] + 60, W['y'] + W['height'] + 200, steps=8); pg.mouse.up(); pg.wait_for_timeout(600); f = q('timer'); assert f['x'] < W['x'] + 80 and f['y'] + f['height'] <= W['y'] + W['height'] + 2
    o = next(w for w in pg.evaluate("__S.sheet.wz['tasks:t1'].w") if w['k'] == 'timer'); assert o['f'] == 1; zeig(pg, 2); r = pg.evaluate("[...document.querySelectorAll('.pr .tw')].find(e => e.classList.contains('tw-timer')).style.left"); assert abs(float(r[:-2]) - o['x']) < 1; pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300)
    # Entf nimmt das ausgewählte Werkzeug weg, nicht die Folie; Strg+Z holt es zurück
    pg.click('.pp-wand .tw-timer'); pg.keyboard.press('Delete'); pg.wait_for_timeout(500); assert pg.evaluate(WART) == 'symbol' and pg.locator('#pp-strip .pp-th').count() == 5; pg.keyboard.press('Control+z'); pg.wait_for_timeout(700); assert sorted(pg.evaluate(WART).split()) == ['symbol', 'timer']
    assert not lw.errs, lw.errs

def test_notiz_schreiben_und_auf_der_folie_schreiben(lw):
    pg = ed(lw); th(pg, 2); dazu(pg, 'Notiz'); pg.click('.pp-wand .tw-tx'); pg.keyboard.type('Fertig? Lies weiter.'); pg.wait_for_timeout(900); assert pg.evaluate("document.activeElement.classList.contains('tw-tx')"); pg.keyboard.type(' Leise!'); pg.wait_for_timeout(600)
    assert [w['c']['t'] for w in pg.evaluate("__S.sheet.wz['tasks:t1'].w") if w['k'] == 'text'] == ['Fertig? Lies weiter. Leise!']
    doppel(pg, '.pp-big [data-fei="0"]'); pg.keyboard.press('End'); pg.keyboard.type(' Nimm Stifte.'); pg.wait_for_timeout(300); pg.keyboard.press('Escape'); pg.wait_for_timeout(400); assert pg.evaluate("__S.sheet.blocks[1].items[0].text").endswith('Nimm Stifte.')
    zeig(pg, 2); assert pg.locator('.pr .tw-tx').inner_text() == 'Fertig? Lies weiter. Leise!'; assert not lw.errs, lw.errs

def test_hintergrund_gilt_fuer_die_klasse(lw):
    pg = ed(lw); pg.click('#pp-side [data-act="wz-hg"][data-v="wiese"]'); pg.wait_for_timeout(300); assert pg.locator('#pp-side [data-act="wz-hg"][data-v="wiese"][aria-pressed="true"]').count() == 1 and pg.evaluate("__S.sheet.wz || null") is None
    B = pg.evaluate("getComputedStyle(document.querySelector('.pp-wand')).backgroundImage"); th(pg, 3); assert pg.evaluate("getComputedStyle(document.querySelector('.pp-wand')).backgroundImage") == B; zeig(pg, 0); assert pg.evaluate("getComputedStyle(document.querySelector('.pr .pr-stage')).backgroundImage") == B and pg.evaluate(ART) == 'symbol timer'; pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300)
    # Eigenes Bild
    from PIL import Image; import io; o = io.BytesIO(); Image.new('RGB', (320, 180), '#C08040').save(o, 'PNG')
    with pg.expect_file_chooser() as f: pg.click('#pp-side [data-act="wz-hg"][data-v="bild"]')
    f.value.set_files({'name': 'wald.png', 'mimeType': 'image/png', 'buffer': o.getvalue()}); pg.wait_for_timeout(700); assert 'data:image/jpeg' in pg.evaluate("getComputedStyle(document.querySelector('.pp-wand')).backgroundImage"); th(pg, 2); assert 'data:image/jpeg' in pg.evaluate("getComputedStyle(document.querySelector('.pp-wand')).backgroundImage")
    zeig(pg, 0); assert 'data:image/jpeg' in pg.evaluate("getComputedStyle(document.querySelector('.pr .pr-stage')).backgroundImage")
    assert not lw.errs, lw.errs

def test_auf_dem_tablet_mit_dem_finger(lw):
    pg = lw.tablet(1180, 820); lw.grundschule(pg); lw.new_lesson(pg); lw.setup(pg, BL, title='Der Igel'); pg.locator('#editor .area-bar [data-v="pres"]').tap(); pg.wait_for_timeout(700); pg.locator('#pp-strip .pp-th[data-i="2"]').tap(); pg.wait_for_timeout(500)
    pg.locator('.pp-wand .tw-timer').tap(); pg.wait_for_timeout(300); k = pg.locator('.pp-wand .tw-timer [data-ta="set"][data-v="15"]'); assert k.bounding_box()['height'] >= 36; k.tap(); pg.wait_for_timeout(500); assert pg.evaluate("__S.sheet.blocks[1].min") == '15'
    pg.locator('.pp-seiteb').tap(); pg.wait_for_timeout(400); pg.locator('#pp-side [data-act="wz"][data-v="partner"]').tap(); pg.wait_for_timeout(500); assert pg.evaluate(WFORM) == 'Partnerarbeit'
    # Anderer Bereich: Die Tafel wird abgebaut
    pg.locator('#editor .area-bar [data-v="blatt"]').tap(); pg.wait_for_timeout(700); assert pg.locator('.pp-wand').count() == 0 and pg.evaluate("document.body.classList.contains('pp-wd')") is False
    assert not lw.errs, lw.errs
