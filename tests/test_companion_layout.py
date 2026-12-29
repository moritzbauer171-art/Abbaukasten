"""Companion: feste Leisten oben und unten, „Weiter“ unten rechts, sofortiges Blättern, letzter Stand bleibt bei Verbindungsabbruch stehen."""
import re
import pytest
VP = {'quer': (1180, 820), 'mini': (1024, 768), 'hoch': (820, 1180), 'klein': (744, 1133), 'handy': (390, 844), 'schmal': (360, 640), 'flach': (844, 390)}
T = lambda t, soz='ea', **k: {'text': t, 'soz': soz, **k}
BL = [{'id': 'm1', 'type': 'material', 'title': 'Der Umzug', 'text': 'Der alte Buchladen an der Ecke schließt. Nun zieht ein Handyladen ein.', 'source': 'Eigener Text'},
      {'id': 't1', 'type': 'tasks', 'title': '', 'items': [T('Beschreiben Sie, wie die Nachbarn reagieren.', eh='Bedauern, Neugier'), T('Vergleichen Sie Ihre Ergebnisse.', 'pa')]},
      {'id': 't2', 'type': 'tasks', 'title': '', 'items': [T('Beurteilen Sie, ob der Handyladen ein Gewinn ist.', 'pl')]}]
SICHT = """() => { const v = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none'; };
  return [...document.querySelectorAll('.lfc-top button, .lfc-bot button')].filter(v).map(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { n: (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' '), l: r.left, t: r.top, r: r.right, b: r.bottom, frei: !!t && (t === e || e.contains(t)), zu: [...e.querySelectorAll('span, b')].some(x => x.getClientRects().length && x.scrollWidth > x.clientWidth + 1 && !x.closest('small') && getComputedStyle(x).overflow === 'hidden') }; }); }"""

def verbinden(lw, g='quer', bl=None, init=None, **k):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, bl or BL); pg.evaluate("__SV()"); pg.wait_for_timeout(400); pg.evaluate("__OP(0)"); pg.wait_for_timeout(400)
    pad = lw.open('?tafel', viewport={'width': VP[g][0], 'height': VP[g][1]}, init=init, **k); pad.wait_for_selector('.lfc-seg', timeout=10000); pad.wait_for_selector('.lfc-sl .pr-slide', timeout=8000); return pg, pad
rechner = lambda pg: pg.locator('.pr .pr-n').first.inner_text()

@pytest.mark.parametrize('g', list(VP))
def test_alle_knoepfe_ganz_auf_dem_bildschirm(lw, g):
    pg, pad = verbinden(lw, g); w, h = VP[g]
    def pruef(wo):
        L = pad.evaluate(SICHT); assert len(L) > 5, wo
        for x in L: assert x['l'] >= -1 and x['r'] <= w + 1 and x['t'] >= -1 and x['b'] <= h + 1 and x['frei'], (wo, x)
        assert not [x['n'] for x in L if x['zu']], (wo, [x['n'] for x in L if x['zu']])
        return {x['n'].split(' ')[0]: x for x in L}
    K = pruef('Folie'); we, zu = K['Weiter'], K['Zurück'] if 'Zurück' in K else K['']
    assert we['r'] > w - 20 and we['b'] > h - 30, 'Weiter liegt unten rechts'
    assert (we['r'] - we['l']) * (we['b'] - we['t']) > 1.3 * (zu['r'] - zu['l']) * (zu['b'] - zu['t'])
    pad.click('[data-l="malen"]' if g in ('handy', 'schmal', 'flach') else '.lfc-bot [data-tool="pen"]'); pad.wait_for_timeout(200); pruef('Schreiben'); assert pad.locator('.lfc-farb .lfc-col').count() == 6
    pad.click('[data-tab="tafel"]'); pad.wait_for_timeout(400); pruef('Tafel')
    b = pad.locator('.lfc-board').bounding_box(); assert b['x'] >= -1 and b['x'] + b['width'] <= w + 1 and b['y'] + b['height'] <= pad.locator('.lfc-bot').bounding_box()['y'] + (1 if g != 'flach' else 999)
    # Nichts blendet sich aus
    pad.wait_for_timeout(4500); pruef('nach fünf Sekunden')
    assert not lw.errs, lw.errs

def test_weiter_wirkt_sofort_und_der_rechner_folgt(lw):
    pg, pad = verbinden(lw)
    assert '1 von 3' in pad.locator('.lfc-bot').inner_text()
    # im selben Augenblick, ohne auf den Rechner zu warten
    r = pad.evaluate("() => { document.querySelector('.lfc-g.wei').click(); return [document.querySelector('.lfc-bot').innerText, document.querySelector('.lfc-sl').innerText]; }")
    assert '2 von 3' in r[0] and 'Nachbarn' in r[1]
    pg.wait_for_timeout(900); assert rechner(pg).startswith('2 / 3')
    # zwei schnelle Tipps: beide zählen, nichts springt zurück
    pad.evaluate("document.querySelector('.lfc-g.zur').click()"); pad.evaluate("document.querySelector('.lfc-g.wei').click()"); pad.evaluate("document.querySelector('.lfc-g.wei').click()")
    S = []
    for _ in range(12): S.append(pad.locator('.lfc-bot [data-l="over"]').inner_text().strip()); pad.wait_for_timeout(120)
    assert set(S) == {'3 von 3'}, S
    pg.wait_for_timeout(700); assert rechner(pg).startswith('3 / 3') and pad.locator('.lfc-g.wei').is_disabled() and 'Letzte Folie' in pad.locator('.lfc-g.wei').inner_text()
    # Alle Folien: springen
    pad.click('.lfc-bot [data-l="over"]'); pad.click('.lfc-ovi[data-go="0"]'); pg.wait_for_timeout(900); assert rechner(pg).startswith('1 / 3') and '1 von 3' in pad.locator('.lfc-bot').inner_text()

def test_rechner_blaettert_companion_folgt(lw):
    pg, pad = verbinden(lw); pg.keyboard.press('ArrowRight'); pad.wait_for_function("document.querySelector('.lfc-bot').innerText.includes('2 von 3')", timeout=4000)
    pad.wait_for_timeout(2500); assert '2 von 3' in pad.locator('.lfc-bot').inner_text()

def test_tafel_am_beamer_und_zurueck(lw):
    pg, pad = verbinden(lw); pad.click('[data-tab="tafel"]'); pad.wait_for_timeout(300)
    assert pg.locator('.pr-boarding').count() == 0 and 'Am Beamer zeigen' in pad.locator('.lfc-fx').inner_text()
    pad.click('.lfc-fx'); pg.wait_for_timeout(900); assert pg.locator('.pr-boarding').count() == 1 and 'Am Beamer: an' in pad.locator('.lfc-fx').inner_text() and pad.locator('.lfc-back').count() == 0
    pad.click('[data-l="zurfolie"]'); pg.wait_for_timeout(900); assert pg.locator('.pr-boarding').count() == 0 and pad.locator('.lfc-g.wei').is_visible()
    # auch der Reiter „Folie“ holt die Folie an den Beamer zurück
    pad.click('[data-tab="tafel"]'); pad.click('.lfc-fx'); pg.wait_for_timeout(700); pad.click('[data-tab="fol"]'); pg.wait_for_timeout(900); assert pg.locator('.pr-boarding').count() == 0

FINGER = """([typ, dx, ms]) => new Promise(ok => { const b = document.querySelector('.lfc-board'), r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; window.__sent = [];
  const ev = (t, X) => b.dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: typ, clientX: X, clientY: y, bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1 }));
  ev('pointerdown', x); setTimeout(() => { for (let i = 1; i < 6; i++) ev('pointermove', x + dx * i / 5); ev('pointerup', x + dx); setTimeout(() => ok(window.__sent.map(m => m.t + (m.a ? ':' + m.a : ''))), 120); }, ms); })"""
def test_finger_wischen_blaettert_halten_zeigt(lw):
    pg, pad = verbinden(lw)
    s = pad.evaluate(FINGER, ['touch', -200, 20]); assert 'nav:next' in s and 'blas' not in s, s
    s = pad.evaluate(FINGER, ['touch', 120, 450]); assert 'blas' in s and not [x for x in s if x.startswith('nav')], s
    assert '2 von 3' in pad.locator('.lfc-bot').inner_text()

def test_verbindung_weg_folie_bleibt(lw):
    pg, pad = verbinden(lw); pg.keyboard.press('ArrowRight'); pad.wait_for_function("document.querySelector('.lfc-bot').innerText.includes('2 von 3')", timeout=4000)
    pad.evaluate("() => { const d = Date.now; window.__vor = 0; Date.now = () => d() + window.__vor; }")
    pg.evaluate("window.__blockRT = true")   # der Rechner sendet nichts mehr
    pad.evaluate("window.__vor = 20000"); pad.wait_for_function("document.querySelector('.lfc-st').innerText.includes('Verbinde neu')", timeout=5000)
    assert 'Nachbarn' in pad.locator('.lfc-sl').inner_text() and pad.locator('.lfc-g.wei').is_visible(), 'Folie bleibt stehen'
    assert pad.evaluate("getComputedStyle(document.querySelector('.lfc-bot')).pointerEvents") == 'none'
    pg.evaluate("window.__blockRT = false"); pad.wait_for_function("document.querySelector('.lfc-st').innerText.trim() === 'Verbunden'", timeout=8000)
    # Präsentation beendet: Wartebild mit Anleitung
    pg.keyboard.press('Escape'); pad.wait_for_selector('.lfc-wait, .lfc-vgs', timeout=8000); assert re.search('beendet|Was soll nach vorn', pad.locator('.lfc-wait, .lfc-vgs').first.inner_text()) and pad.locator('.lfc-bot button').count() == 0  # meldet sich der Rechner gleich, steht statt des Wartebilds die Auswahl da

def test_linkshaender_und_leisten_ausblenden(lw):
    pg, pad = verbinden(lw); x = lambda s: pad.locator(s).bounding_box()['x']; assert x('.lfc-g.wei') > x('.lfc-g.zur')
    pad.click('[data-l="menu"]'); pad.click('.lfc-shs [data-l="links"]'); pad.wait_for_timeout(200); assert x('.lfc-g.wei') < x('.lfc-g.zur')
    pad.click('[data-l="menu"]'); pad.click('.lfc-shs [data-l="pur"]'); pad.wait_for_timeout(300); assert not pad.locator('.lfc-top').is_visible() and not pad.locator('.lfc-bot').is_visible()
    pad.click('.lfc-purx'); pad.wait_for_timeout(300); assert pad.locator('.lfc-bot').is_visible() and pad.locator('.lfc-purx').count() == 0

def test_zwei_praesentationen_im_selben_konto(lw):
    # Eine ältere läuft noch (etwa zu Hause): Die Companion bleibt bei der zuletzt gestarteten und schaltet nur diese
    alt, pad0 = verbinden(lw); pad0.close(); pg, pad = verbinden(lw); pad.wait_for_timeout(500); pad.click('.lfc-g.wei'); S = []
    for _ in range(30): S.append(pad.locator('.lfc-bot [data-l="over"]').inner_text().strip()); pad.wait_for_timeout(200)
    assert set(S) == {'2 von 3'}, S
    assert rechner(pg).startswith('2 / 3') and rechner(alt).startswith('1 / 3')
    alt.keyboard.press('Escape'); pad.wait_for_timeout(800); assert pad.locator('.lfc-g.wei').is_visible(), 'Ende der alten beendet die neue nicht'

def test_notizen_und_naechste_folie(lw):
    pg, pad = verbinden(lw, 'hoch'); pad.click('.lfc-g.wei'); pad.wait_for_timeout(300); t = pad.locator('.lfc-side').inner_text(); assert 'Bedauern' in t and pad.locator('.lfc-nxs .pr-slide').count() == 1
    pg.close(); pad.close(); pg, pad = verbinden(lw, 'handy'); pad.click('.lfc-g.wei'); pad.wait_for_timeout(300); t = pad.locator('.lfc-side').inner_text(); assert 'Bedauern' in t and 'Beurteilen Sie' in t
    pg.close(); pad.close(); pg, pad = verbinden(lw, 'quer'); pad.click('.lfc-g.wei'); assert pad.locator('.lfc-side').count() == 0; pad.click('[data-l="ref"]'); pad.wait_for_timeout(300); assert 'Bedauern' in pad.locator('.lfc-side').inner_text() and pad.locator('.lfc-g.wei').is_visible()

@pytest.mark.parametrize('g', ['handy', 'quer'])
def test_foto_am_beamer_zeigen(lw, g):
    import io; from PIL import Image
    pg, pad = verbinden(lw, g); w = VP[g][0]; pad.click('[data-tab="cam"]'); pad.wait_for_selector('.cam-bar input[data-in="lib"]', state='attached')
    b = io.BytesIO(); Image.new('RGB', (900, 1200), '#dde').save(b, 'JPEG'); pad.set_input_files('.cam-bar input[data-in="lib"]', {'name': 'f.jpg', 'mimeType': 'image/jpeg', 'buffer': b.getvalue()})
    pad.click('[data-e="ok"]', timeout=15000); pad.wait_for_selector('.cam-live', timeout=15000); pad.wait_for_timeout(400)
    for n in pad.locator('.cam-nav button, .cam-bar button').all():
        if n.is_visible(): r = n.bounding_box(); assert r['x'] >= 0 and r['x'] + r['width'] <= w + 1, n.inner_text()
    pad.click('.cam-live'); pg.wait_for_timeout(1200); assert pg.locator('.pr-boarding').count() == 1 and 'Am Beamer: an' in pad.locator('.cam-live').inner_text()
    pg.keyboard.press('ArrowRight'); pad.wait_for_timeout(1200); assert 'Am Beamer zeigen' in pad.locator('.cam-live').inner_text(), 'Am Rechner geschlossen: Der Knopf zeigt den wahren Stand'
    assert not lw.errs, lw.errs

def test_verbinden_aus_dem_normalen_lehrwerk(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, BL); pg.evaluate("__SV()"); pg.wait_for_timeout(400)
    pad = lw.open(viewport={'width': 1180, 'height': 820}); pad.wait_for_timeout(2500); pg.evaluate("__OP(0)")
    pad.click('#lfc-ban .lfc-bgo', timeout=9000); pad.wait_for_selector('.lfc-sl .pr-slide', timeout=8000); pad.click('.lfc-g.wei'); pg.wait_for_timeout(900); assert rechner(pg).startswith('2 / 3')
    pad.click('[data-l="exit"]'); pad.wait_for_timeout(500); assert pad.locator('#lfc-root').count() == 0 and pad.locator('#editor').is_visible()
    assert not lw.errs, lw.errs
