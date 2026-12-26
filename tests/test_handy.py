"""Handy: eine Kopfzeile, ein Baustein füllt den Bildschirm, Vorschau mit Blatt von unten, Zoom nur fürs Arbeitsblatt, Querformat."""
import pytest
from conftest import blocks_standard

GR = [(390, 844), (360, 640), (844, 390), (932, 430)]
KLEIN = """() => { const out = []; document.querySelectorAll('button,select,input:not([type=hidden]):not([type=checkbox]),[role=tab]').forEach(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) return; const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!t || !(e === t || e.contains(t))) return;
  if (Math.min(r.width, r.height) < 40 && !e.closest('.ins-row,.hb-g')) out.push((e.getAttribute('aria-label') || e.innerText || e.className).trim().slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }); return out; }"""
ORT = "t => { const e = [...document.querySelectorAll('#pages [data-bid] *')].filter(x => x.textContent.includes(t) && x.getClientRects().length).pop(), r = e.getBoundingClientRect(); return [r.x + Math.min(50, r.width / 2), r.y + Math.min(6, r.height / 2)]; }"

def auf(lw, w=390, h=844, init=None):
    pg = lw.tablet(w, h, init=init); lw.new_lesson(pg); lw.setup(pg, blocks_standard(), title='Multimodalität'); pg.wait_for_timeout(300); return pg
def karte(pg, t): pg.locator('#editor .card-h', has_text=t).first.tap(); pg.wait_for_timeout(350)
def titel(pg): return pg.locator('#hb-kopf .hb-t b').inner_text()

@pytest.mark.parametrize('g', GR)
def test_alles_gross_genug_und_nichts_ragt_heraus(lw, g):
    pg = auf(lw, *g); quer = g[0] > g[1]
    def gut(wo): assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth") and pg.evaluate(KLEIN) == [], (wo, pg.evaluate(KLEIN))
    gut('Liste'); assert pg.locator('#hd-wo').is_visible() != quer
    if quer: r = pg.locator('#mbar').bounding_box(); assert r['width'] < 80 and r['x'] == 0
    karte(pg, 'Aufgaben 1'); gut('Aufgabe'); pg.tap('#hb-kopf [data-hb="zu"]'); pg.wait_for_timeout(300)
    karte(pg, 'Sprache der Distanz'); gut('Infokasten'); pg.tap('#hb-kopf [data-hb="zu"]'); pg.wait_for_timeout(300)
    pg.tap('#mbar [data-mb="preview"]'); pg.wait_for_timeout(700); gut('Vorschau'); pg.tap('#mbar [data-mb="add"]'); pg.wait_for_timeout(400); gut('Baustein wählen'); pg.tap('.bk.open [data-act="bk-close"]')
    pg.tap('#btn-mmore'); pg.wait_for_timeout(400); gut('Menü'); assert not lw.errs, lw.errs

def test_titel_wechselt_stunde_und_klasse(lw):
    pg = auf(lw); assert 'Multimodalität' in pg.locator('#hd-wo').inner_text() and pg.locator('#editor .card:not(.closed)').count() == 0
    pg.tap('#hd-wo'); pg.wait_for_timeout(350); r = pg.locator('#mmore-pop').bounding_box(); assert r['y'] + r['height'] > 800 and pg.locator('#mmore-pop [data-crk]').count() >= 3
    # Daneben getippt schließt nur das Menü, dahinter passiert nichts
    x = pg.locator('#editor [data-v="pres"]').first.bounding_box(); pg.touchscreen.tap(x['x'] + 20, x['y'] + 20); pg.wait_for_timeout(350); assert pg.locator('#mmore-pop').is_hidden() and pg.evaluate("__S.area || 'blatt'") == 'blatt'
    pg.locator('#editor .card', has_text='Sprache der Distanz').locator('[data-act="menu"]').tap(); pg.wait_for_timeout(300); pg.touchscreen.tap(x['x'] + 20, x['y'] + 20); pg.wait_for_timeout(350); assert pg.locator('#mn').count() == 0 and pg.evaluate("__S.area || 'blatt'") == 'blatt'
    assert not lw.errs, lw.errs

def test_baustein_fuellt_den_bildschirm(lw):
    pg = auf(lw); karte(pg, 'Aufgaben 1'); assert titel(pg) == 'Aufgabe 1' and pg.locator('header.bar').is_hidden() and pg.locator('#mbar').is_hidden() and pg.locator('#editor .card:visible').count() == 1
    # Reiter: immer nur eine Aufgabe; Nächster geht erst durch die Aufgaben, dann zum nächsten Baustein
    assert pg.locator('.hb-cur .task-ed:visible').count() == 1; pg.tap('.hb-tk [data-i="1"]'); pg.wait_for_timeout(250); assert titel(pg) == 'Aufgabe 2' and pg.locator('.hb-tk [aria-selected="true"]').inner_text() == '2' and pg.evaluate("document.activeElement.tagName") == 'BODY'
    pg.tap('#hb-fuss [data-hb="nach"]'); pg.wait_for_timeout(250); assert titel(pg) == 'Aufgabe 3'; pg.tap('#hb-fuss [data-hb="vor"]'); pg.wait_for_timeout(250); assert titel(pg) == 'Aufgabe 2'
    f = pg.locator('.hb-cur .task-ed:not(.zu) .rtx').first; f.tap(); pg.keyboard.press('Control+End'); pg.keyboard.type(' Und los.'); assert pg.evaluate("__S.sheet.blocks[3].items[1].text").endswith('Und los.')
    # Weitere Aufgabe steht gleich offen; Rückgängig nimmt sie zurück
    pg.tap('.hb-tk .neu'); pg.wait_for_timeout(400); assert pg.evaluate("__S.sheet.blocks[3].items.length") == 3 and titel(pg) == 'Aufgabe 3'; pg.tap('#hb-kopf [data-hb="undo"]'); pg.wait_for_timeout(400); assert pg.evaluate("__S.sheet.blocks[3].items.length") == 2 and pg.locator('#hb-kopf').count() == 1
    # Zurück-Geste führt zur Liste, der Baustein ist zu sehen
    pg.go_back(); pg.wait_for_timeout(400); assert pg.locator('#hb-kopf').count() == 0 and pg.locator('#editor .card-h', has_text='Aufgaben 1').is_visible()
    # Letzter: „Neu“ öffnet die Auswahl, das Eingefügte steht gleich allein da
    karte(pg, 'Aufgabe 3'); pg.tap('#hb-fuss [data-hb="nach"]'); pg.wait_for_timeout(300); assert pg.locator('.bk.open').is_visible(); pg.locator('.bk.open .bk-it', has_text='Infokasten').tap(); pg.wait_for_timeout(500); assert pg.locator('#hb-kopf small').inner_text().startswith('Infokasten') and pg.evaluate("__S.sheet.blocks[5].type") == 'info'
    # Löschen über ⋯ führt zurück zur Liste
    pg.tap('#hb-kopf [data-hb="menu"]'); pg.tap('#mn [data-mn="del"]'); pg.wait_for_timeout(400); assert pg.locator('#hb-kopf').count() == 0 and pg.evaluate("__S.sheet.blocks.length") == 5
    assert not lw.errs, lw.errs

def test_hin_oeffnet_den_baustein(lw):
    pg = auf(lw); pg.locator('.pfx [data-act="ol-go"]').first.tap(); pg.wait_for_timeout(500); assert titel(pg).startswith('Aufgabe'); assert not lw.errs, lw.errs

def test_neue_stunde_beginnt_beim_titel(lw):
    pg = lw.tablet(390, 844); lw.new_lesson(pg); assert pg.locator('#hb-kopf small').inner_text().startswith('Kopf') and pg.locator('.hb-cur [data-k="title"]').is_visible(); pg.fill('.hb-cur [data-k="title"]', 'Der Igel'); assert titel(pg) == 'Der Igel'; assert not lw.errs, lw.errs

def test_vorschau_oeffnet_den_baustein_von_unten(lw):
    pg = auf(lw); pg.tap('#mbar [data-mb="preview"]'); pg.wait_for_timeout(700); pg.touchscreen.tap(*pg.evaluate(ORT, 'Merkmale: Planung')); pg.wait_for_timeout(800)
    k = pg.locator('#hb-kopf').bounding_box(); assert titel(pg).startswith('Merke') and 250 < k['y'] < 450 and pg.locator('.hb-cur .rtx').first.is_visible()
    # Der Baustein steht über dem Fenster; was man schreibt, erscheint auf dem Blatt
    b = pg.locator('#pages [data-bid="i1"]').first.bounding_box(); assert b['y'] >= 0 and b['y'] + b['height'] < k['y']
    f = pg.locator('.hb-cur .rtx').first; f.tap(); pg.keyboard.press('Control+End'); pg.keyboard.type(' Neu.'); pg.wait_for_timeout(1500); assert 'Neu.' in pg.locator('#pages [data-bid="i1"]').first.inner_text()
    pg.tap('.hb-tabs [data-v="dz"]'); pg.wait_for_timeout(300); pg.tap('#dz [data-act="blk-stil"][data-v="rahmen"]'); pg.wait_for_timeout(700); assert pg.evaluate("__S.sheet.blocks[1].stil") == 'rahmen' and pg.locator('#dz.hb').is_visible()
    # Aufgabe 2 angetippt: genau diese ist offen. Gleiche Karte, anderer Baustein: Gestaltung gibt es dort nicht
    pg.tap('#hb-kopf [data-hb="zu"]'); pg.wait_for_timeout(300); assert pg.locator('#dz').count() == 0 and pg.locator('#mbar').is_visible() and pg.locator('#editor').is_hidden()
    pg.locator('#pages [data-ib="items.1.text"]').first.scroll_into_view_if_needed(); pg.touchscreen.tap(*pg.evaluate(ORT, 'Flussdiagramm')); pg.wait_for_timeout(700); assert titel(pg) == 'Aufgabe 2' and pg.locator('.hb-tabs').count() == 0
    # Nach oben ziehen: ganzer Bildschirm; „Im Blatt“ zurück; nach unten ziehen: zu
    ZIEH = "([y0, y1]) => { const k = document.querySelector('#hb-kopf .hb-t'), f = (t, y) => k.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: 150, clientY: y })); f('pointerdown', y0); f('pointermove', (y0 + y1) / 2); f('pointermove', y1); f('pointerup', y1); }"
    pg.evaluate(ZIEH, [400, 300]); pg.wait_for_timeout(400); assert pg.evaluate("document.body.classList.contains('hb-voll')") and pg.evaluate("__S.view") == 'edit'; pg.tap('#hb-fuss [data-hb="blatt"]'); pg.wait_for_timeout(700); assert pg.evaluate("document.body.classList.contains('hb-bl')") and titel(pg) == 'Aufgabe 2'
    pg.evaluate(ZIEH, [400, 520]); pg.wait_for_timeout(400); assert pg.locator('#hb-kopf').count() == 0 and pg.evaluate("__S.view") == 'preview'
    assert not lw.errs, lw.errs

def test_zwei_finger_zoomen_nur_das_blatt(lw):
    pg = auf(lw); pg.tap('#mbar [data-mb="preview"]'); pg.wait_for_timeout(700); c = pg.context.new_cdp_session(pg); B = "document.querySelector('#pages .slot').getBoundingClientRect().width"; vor = pg.evaluate(B); x, y = pg.evaluate(ORT, 'Merkmale: Planung'); y += 120
    st = "([x, y]) => { const r = document.querySelector('#pages .slot').getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; }"; a = pg.evaluate(st, [195, y])
    P = lambda d: [{'x': 195 - d, 'y': y, 'id': 1}, {'x': 195 + d, 'y': y, 'id': 2}]; c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': P(40)})
    for i in range(1, 11): c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': P(40 + 6 * i)}); pg.wait_for_timeout(16)
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(500); n = pg.evaluate(B); b = pg.evaluate(st, [195, y])
    assert 2.3 < n / vor < 2.7 and pg.evaluate("visualViewport.scale") == 1 and pg.locator('#hb-kopf').count() == 0 and abs(a[0] - b[0]) < .02 and abs(a[1] - b[1]) < .02, (n / vor, a, b)
    # Auch der linke Rand ist erreichbar; die Lupe stellt zurück und vergrößert
    pg.evaluate("document.querySelector('#preview-scroll').scrollLeft = 0"); assert pg.evaluate("document.querySelector('#pages .slot').getBoundingClientRect().left") >= 0
    pg.tap('#btn-zoom'); pg.wait_for_timeout(300); assert abs(pg.evaluate(B) - vor) < 2; pg.tap('#btn-zoom'); pg.wait_for_timeout(300); assert abs(pg.evaluate(B) / vor - 2) < .05
    assert not lw.errs, lw.errs

VV = """(() => { const t = new EventTarget(); let h = innerHeight; Object.defineProperties(t, { height: { get: () => h }, width: { get: () => innerWidth }, scale: { get: () => 1 }, offsetTop: { get: () => 0 }, pageTop: { get: () => 0 } }); window.__kb = v => { h = innerHeight - v; t.dispatchEvent(new Event('resize')); }; Object.defineProperty(window, 'visualViewport', { get: () => t }); })()"""
def test_tastatur_verdeckt_die_schreibstelle_nicht(lw):
    pg = auf(lw, init=VV); karte(pg, 'Wer nah ist'); f = pg.locator('.hb-cur input[data-k="author"]'); f.tap(); pg.evaluate("__kb(560)"); pg.wait_for_timeout(500); r = f.bounding_box(); assert pg.locator('#hb-fuss').is_hidden() and r['y'] + r['height'] < 284, r
    pg.evaluate("document.activeElement.blur(); __kb(0)"); pg.wait_for_timeout(400); assert pg.locator('#hb-fuss').is_visible() and pg.evaluate("document.querySelector('#app').getBoundingClientRect().height") > 700; assert not lw.errs, lw.errs

def test_startseite_beginnt_mit_weiterarbeiten(lw):
    pg = auf(lw); pg.evaluate("__SV()"); pg.wait_for_timeout(500); pg.evaluate("document.querySelector('.brand .logo').click()"); pg.wait_for_timeout(900); w = pg.locator('.hm-wt'); r = w.bounding_box(); assert 'Multimodalität' in w.inner_text() and r['y'] < 200 and r['height'] >= 80 and pg.locator('.hm-ka').count() == 4
    pg.locator('.hm-ka', has_text='Neue Stunde').tap(); pg.wait_for_timeout(400); assert pg.locator('#dlg-root .dlg').is_visible(); assert not lw.errs, lw.errs

def test_quer_baustein_neben_dem_blatt_und_drehen(lw):
    pg = auf(lw, 844, 390); pg.tap('#mbar [data-mb="preview"]'); pg.wait_for_timeout(700); pg.touchscreen.tap(*pg.evaluate(ORT, 'Merkmale: Planung')); pg.wait_for_timeout(700); e, s = pg.locator('#editor').bounding_box(), pg.locator('#pages .slot').first.bounding_box(); assert e['x'] > 330 and s['x'] + s['width'] <= e['x'] + 4 and s['width'] > 250
    # Gedreht bleibt der Baustein offen
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(900); assert titel(pg).startswith('Merke') and pg.locator('#editor').bounding_box()['width'] == 390
    assert not lw.errs, lw.errs

def test_rechner_und_tablet_bleiben_wie_sie_sind(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, blocks_standard()); assert not pg.evaluate("document.body.classList.contains('handy')") and pg.locator('#hd-wo').is_hidden() and pg.locator('#cr-st').is_visible(); pg.locator('#editor .card-h', has_text='Aufgaben 1').click(); pg.wait_for_timeout(300); assert pg.locator('#hb-kopf').count() == 0 and pg.locator('header.bar').is_visible()
    for g in [(820, 1180), (1180, 820), (1024, 768)]: t = lw.tablet(*g); assert not t.evaluate("document.body.classList.contains('handy')") and t.locator('#btn-stunden').is_visible(), g
    assert not lw.errs, lw.errs
