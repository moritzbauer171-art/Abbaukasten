"""Tour und Hilfe beschreiben Schreiben, Verschieben und Erklären auf dem Blatt (Handy mit eigenem Text)."""
import pytest
@pytest.mark.parametrize('vp', [{'width': 1440, 'height': 900}, {'width': 390, 'height': 800}])
def test_tour(lw, vp):
    pg = lw.open(viewport=vp, init="localStorage.removeItem('abw.tips'); localStorage.removeItem('abw.tour');"); pg.wait_for_selector('#tour-root .tour-card', timeout=30000); T = {}
    for _ in range(30):
        c = pg.locator('#tour-root .tour-card').bounding_box(); assert c['x'] >= 0 and c['y'] >= 0 and c['x'] + c['width'] <= vp['width'] + 1 and c['y'] + c['height'] <= vp['height'] + 1, c
        T[pg.locator('#tour-t').inner_text()] = pg.locator('#tour-root p').inner_text()
        n = pg.locator('#tour-root [data-tour="next"]')
        if not n.count(): break
        n.click(); pg.wait_for_timeout(120)
    for t in ['Direkt auf dem Blatt arbeiten', 'Wörter und Phrasen erklären', 'Die Präsentation entsteht mit', 'Folien bearbeiten wie in PowerPoint', 'Präsentieren und ausgeben']: assert t in T and '=>' not in T[t]
    assert len(T) == 11 and max(len(x) for x in T.values()) < 260, {k: len(x) for k, x in T.items()}
    assert ('Doppelklick' in T['Wörter und Phrasen erklären']) == (vp['width'] > 900)
    n = pg.locator('#tour-root [data-tour="end"]').last; n.click(); pg.wait_for_timeout(200); assert pg.evaluate('__S.area') == 'blatt'
    lw.errs.clear()

def test_tour_wechselt_in_die_praesentation(lw):
    pg = lw.open(viewport={'width': 1440, 'height': 900}, init="localStorage.removeItem('abw.tips'); localStorage.removeItem('abw.tour');"); pg.wait_for_selector('#tour-root .tour-card', timeout=30000); w = lambda k: (pg.click(f'#tour-root [data-tour="{k}"]'), pg.wait_for_timeout(500))
    for _ in range(6): w('next')
    s, r = pg.locator('.tour-spot').bounding_box(), pg.locator('#pp-strip').bounding_box(); assert pg.evaluate('__S.area') == 'pres' and abs(s['x'] + 6 - r['x']) < 3
    w('next'); s, r = pg.locator('.tour-spot').bounding_box(), pg.locator('.pp-big').bounding_box(); assert abs(s['width'] - 12 - r['width']) < 4
    w('prev'); w('prev'); assert pg.evaluate('__S.area') == 'blatt'; w('next'); w('next'); w('next'); s, a, b = pg.locator('.tour-spot').bounding_box(), pg.locator('#btn-pres').bounding_box(), pg.locator('#btn-out').bounding_box(); assert s['x'] < a['x'] and s['x'] + s['width'] > b['x'] + b['width']
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.evaluate('__S.area') == 'blatt' and not pg.locator('.tour-card').count(); lw.errs.clear()

def test_hilfe(lw):
    pg = lw.open(viewport={'width': 1440, 'height': 900}); pg.click('#btn-mmore'); pg.wait_for_timeout(200); pg.click('#mmore-pop [data-mm="btn-help"]'); pg.wait_for_timeout(300); h = pg.locator('#dlg-root .help').inner_text().lower()
    for t in ['direkt auf dem blatt', 'häufige fragen', 'phrase erklären', 'glossieren', 'enter am ende einer aufgabe', 'wall of fame', 'lehrerzimmer']: assert t in h, t
    pg.screenshot(path='tests/_out/hilfe.png'); assert not lw.errs, lw.errs
