"""iPad als Tastenfeld für die Wände: Tasten entstehen aus dem Gebauten, Tippen zeigt und verdeckt, Halten öffnet mehr."""
from test_waende import auf, vorschlag, BL
from test_waende_zeigen import SICHT, AN, verdeckt, los

def paar(lw, vor=None, groesse=(1180, 820)):
    pg = auf(lw); vorschlag(pg); vor(pg) if vor else None; pg.evaluate("__SV()"); pg.wait_for_timeout(1300); los(pg); pad = lw.open('?tafel', viewport={'width': groesse[0], 'height': groesse[1]}, init="localStorage.setItem('abw.camfs', '0')"); pad.wait_for_selector('.dk .dkt[data-dk]', timeout=10000)
    for _ in range(4):
        if pad.evaluate("__S.prefs.klassen[0].stufe") == 'gs': break
        pg.evaluate("__PF()"); pg.wait_for_timeout(1500); pad.reload(); pad.wait_for_selector('.dk .dkt[data-dk]', timeout=10000)
    pad.wait_for_timeout(1000); return pg, pad
def halt(pad, t, los=True): b = pad.locator('.dkt', has_text=t).bounding_box(); pad.mouse.move(b['x'] + 40, b['y'] + b['height'] - 40); pad.mouse.down(); pad.wait_for_timeout(560); (pad.mouse.up(), pad.wait_for_timeout(400)) if los else None; return b
def taste(pad, t): pad.locator('.dkt', has_text=t).click(position={'x': 30, 'y': 90}); pad.wait_for_timeout(700)

def test_tasten_zeigen_und_verdecken(lw):
    pg, pad = paar(lw, lambda p: verdeckt(p, '.tw-karte:has(.pr-k-tasks)', 1)); assert [x.strip() for x in pad.locator('.dkt b').all_inner_texts()] == ['Merke', 'M1', 'Aufgabe 1', 'Aufgabe 2', 'Arbeitsform', 'Timer', 'Werkzeug'] and pad.locator('.dkt.an').count() == 5 and [x.strip() for x in pad.locator('.dkw span').all_inner_texts()] == ['Aufgaben 1–2', 'Aufgabe 3', 'Schluss']
    # Das Bild oben zeigt dasselbe wie der Beamer, die Karten setzt das Gerät selbst
    assert 'Male den Igel' in pad.locator('.dk-bild').inner_text() and pad.locator('.dk-bild .pr-flt').count() == 1
    taste(pad, 'Aufgabe 2'); assert pg.evaluate(SICHT) == 'karte karte karte karte symbol timer' and pad.locator('.dkt.an').count() == 6 and 'Erzähle vom Igel' in pad.locator('.dk-bild').inner_text(); taste(pad, 'Merke'); assert pg.evaluate(SICHT) == 'karte karte karte symbol timer' and pad.locator('.dkt.an').count() == 5
    # Rückgängig oben rechts
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(SICHT) == 'karte karte karte karte symbol timer' and pad.locator('.dkt.an').count() == 6
    # Timer: antippen startet, die Restzeit steht auf der Taste; die Ecke nimmt ihn weg, er läuft weiter
    taste(pad, 'Timer'); assert pg.locator('.pr .tw-tm.run').count() == 1 and pad.locator('.dkt.laeuft strong').inner_text()[:3] in ('10:', '9:5'); pad.locator('.dkt', has_text='Timer').locator('[data-dke="zu"]').click(); pad.wait_for_timeout(700); assert 'timer' not in pg.evaluate(SICHT) and pad.locator('.dkt.laeuft:not(.an)').count() == 1; taste(pad, 'Timer'); assert 'timer' in pg.evaluate(SICHT) and pg.locator('.pr .tw-tm.run').count() == 1
    assert not lw.errs, lw.errs

def test_waende_wechseln_und_weiter(lw):
    pg, pad = paar(lw, lambda p: verdeckt(p, '.tw-timer')); assert 'Timer' in pad.locator('.dkf.pri').inner_text(); pad.click('.dkf.pri'); pad.wait_for_timeout(700); assert 'timer' in pg.evaluate(SICHT) and pg.evaluate(AN) == 'Aufgaben 1–2'; taste(pad, 'Timer'); pad.click('.dkf.pri'); pad.wait_for_timeout(800); assert pg.evaluate(AN) == 'Aufgabe 3' and pad.locator('.dkw.an span').inner_text() == 'Aufgabe 3'
    # Der Timer der ersten Wand läuft weiter, seine Restzeit steht an ihrer Taste
    assert pad.locator('.dkw em').inner_text()[:3] in ('10:', '9:5'); pad.click('[data-dkw="2"]'); pad.wait_for_timeout(800); assert pg.evaluate(AN) == 'Schluss' and pad.locator('.dkf.pri[disabled]').count() == 1; pad.click('[data-dkw="0"]'); pad.wait_for_timeout(800); assert pg.locator('.pr .tw-tm.run').count() == 1
    pad.click('.dkf[data-nav="black"]'); pad.wait_for_timeout(500); assert pg.locator('.pr-blackout').count() == 1; pad.click('.dkf[data-nav="black"]'); pad.wait_for_timeout(500); assert pg.locator('.pr-blackout').count() == 0; assert not lw.errs, lw.errs

def test_halten_oeffnet_mehr_und_ordnet_um(lw):
    pg, pad = paar(lw, lambda p: p.evaluate("__S.sheet.blocks[2].items[0].eh = 'mit Stacheln'; __RE()")); halt(pad, 'Timer'); pad.locator('.dk-m [data-ta="set"][data-v="3"]').click(); pad.wait_for_timeout(600); assert pg.locator('.pr .tw-timer .min [aria-pressed="true"]').get_attribute('data-v') == '3'; pad.click('[data-dkx]'); assert pad.locator('.dk-m').count() == 0
    # Erwartung nur am Gerät, Groß zeigen
    halt(pad, 'Aufgabe 1'); assert 'mit Stacheln' in pad.locator('.dk-eh').inner_text() and 'Stacheln' not in pg.locator('.pr .pr-stage').inner_text(); pad.locator('.dk-m [data-ta="gross"]').click(); pad.wait_for_timeout(600); assert pg.locator('.pr .tw.gross .pr-k-tasks').count() == 1; pad.locator('.dk-m [data-ta="gross"]').click(); pad.wait_for_timeout(500); pad.click('[data-dkx]')
    # Ziehen ordnet um; die Reihenfolge ist mit der Stunde gespeichert und gilt auch für „Weiter“
    halt(pad, 'Timer', los=False); z = pad.locator('.dkt', has_text='Merke').bounding_box(); pad.mouse.move(z['x'] + 60, z['y'] + 60, steps=12); pad.wait_for_timeout(350); pad.mouse.move(z['x'] + 62, z['y'] + 62); pad.wait_for_timeout(200); pad.mouse.up(); pad.wait_for_timeout(700); assert pad.locator('.dkt b').first.inner_text().strip() == 'Timer'
    assert pg.evaluate("__S.sheet.waende[0].t[0] === __S.sheet.waende[0].w.find(t => t.k === 'timer').i"); assert pad.locator('.dk-m').count() == 0 and not lw.errs, lw.errs

def test_loesungen_der_tabelle_vom_ipad(lw):
    pg = auf(lw, [{'id': 'tb', 'type': 'table', 'title': 'Tiere', 'cols': ['Tier', 'Futter'], 'rows': [['Igel', ''], ['Reh', '']], 'eh': [['', 'Käfer'], ['', 'Gras']]}] + BL[:1]); [pg.click(f'#wa-vorrat [data-wv="b:{k}"]') or pg.wait_for_timeout(400) for k in ('tb', 'i1')]; pg.evaluate("__SV()"); pg.wait_for_timeout(1300); los(pg)
    pad = lw.open('?tafel', viewport={'width': 1180, 'height': 820}, init="localStorage.setItem('abw.camfs', '0')"); pad.wait_for_selector('.dk .dkt[data-dk]', timeout=10000); pad.wait_for_timeout(1000); pad.click('[data-tab="fol"]'); pad.wait_for_timeout(700); C = pad.locator('.lfc-prw .tw-karte [data-tc]'); assert C.count() == 2
    b = C.nth(1).bounding_box(); pad.mouse.click(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); pad.wait_for_timeout(900); assert pg.evaluate("[...document.querySelectorAll('.pr .tw-karte [data-tc]')].map(e => e.classList.contains('on'))") == [False, True] and pad.evaluate("[...document.querySelectorAll('.lfc-prw .tw-karte [data-tc]')].map(e => e.classList.contains('on'))") == [False, True]
    b = C.nth(1).bounding_box(); pad.mouse.click(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); pad.wait_for_timeout(900); assert pg.locator('.pr .tw-karte [data-tc].on').count() == 0; assert not lw.errs, lw.errs

def test_werkzeug_dazu_und_bild_bedienen(lw):
    pg, pad = paar(lw); pad.click('.dkt.neu'); pad.wait_for_timeout(300); pad.locator('.lfc-sh [data-tmc*="wuerfel"]').click(); pad.wait_for_timeout(900); assert 'wuerfel' in pg.evaluate(SICHT) and pad.locator('.dkt', has_text='Würfel').count() == 1 and not any(t['k'] == 'wuerfel' for t in pg.evaluate("__S.sheet.waende[0].w"))
    # Reiter „Bild“: groß, mit Stiften; Geschriebenes landet auf der Wand
    pad.click('[data-l="dkstift"]'); pad.wait_for_timeout(700); assert pad.locator('.lfc-prw.pr-wand .tw-karte').count() == 4; b = pad.locator('.lfc-cv').bounding_box(); pad.mouse.move(b['x'] + 200, b['y'] + 200); pad.mouse.down(); pad.mouse.move(b['x'] + 420, b['y'] + 260, steps=8); pad.mouse.up(); pad.wait_for_timeout(900)
    P = "() => { const c = document.querySelector('.pr .pr-ink'), g = c.getContext('2d'), k = c.width / 1600, d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, x1 = 0, n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { n++; const x = (i - 3) / 4 % c.width / k; x0 = Math.min(x0, x); x1 = Math.max(x1, x); } return [n, x0, x1]; }"; n, x0, x1 = pg.evaluate(P); f = 1600 / b['width']; assert n > 100 and abs(x0 - 200 * f) < 25 and abs(x1 - 420 * f) < 25
    pad.click('[data-tab="deck"]'); pad.wait_for_timeout(500); assert pad.locator('.dk .dkt.an').count() >= 6; assert not lw.errs, lw.errs

def test_ohne_waende_bleibt_alles_beim_alten(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, BL, title='Der Igel'); pg.evaluate("__SV()"); pg.wait_for_timeout(1200); pg.evaluate("__OP(0)"); pg.wait_for_timeout(500); pad = lw.open('?tafel', viewport={'width': 1180, 'height': 820}); pad.wait_for_selector('.lfc-sl .pr-slide', timeout=10000); assert pad.locator('[data-tab="deck"], .dk').count() == 0 and pad.locator('[data-tab="fol"][aria-selected="true"]').count() == 1; assert not lw.errs, lw.errs
