"""Tablet: ruhige Kopfzeile, eine Leiste über der Vorschau, Knöpfe mindestens 44 Pixel hoch."""
import pytest
from conftest import blocks_standard
SICHT = "q => [...document.querySelectorAll(q)].filter(b => b.offsetWidth && getComputedStyle(b).visibility !== 'hidden')"
def auf(lw, w, h, umf='experte'):
    pg = lw.tablet(w, h, init=f"localStorage.setItem('abw.umfang', JSON.stringify('{umf}'))"); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 't1', 'type': 'tasks', 'items': [{'text': 'Beschreiben Sie die Lage.', 'soz': 'ea', 'eh': 'Bedauern', 'tips': ['Lies Zeile 3.']}]}], title='Nähe und Distanz in der politischen Kommunikation'); return pg

@pytest.mark.parametrize('w,h', [(1180, 820), (1080, 810), (1024, 768), (820, 1180), (744, 1133)])
def test_kopfzeile(lw, w, h):
    pg = auf(lw, w, h); K = pg.evaluate(f"({SICHT})('.bar button, .area-bar button, .pv-bar button').map(b => {{ const r = b.getBoundingClientRect(); return [(b.textContent.trim() || b.title).slice(0, 20), r.left, r.right, r.width, r.height]; }})")
    assert min(k[4] for k in K) >= 44 and min(k[3] for k in K) >= 40, [k for k in K if k[4] < 44 or k[3] < 40]; assert all(k[1] >= -1 and k[2] <= w + 1 for k in K), [k for k in K if k[2] > w + 1 or k[1] < -1]
    # beschriftet statt nur Symbol, Klasse und Nummer ganz zu lesen
    t = pg.locator('.bar .actions').inner_text(); assert 'Stunden' in t and 'Präsentieren' in t; assert pg.evaluate("['cr-kl', 'cr-ab'].every(i => { const s = document.querySelector('#' + i + '>span') || document.getElementById(i); return s.scrollWidth <= s.clientWidth + 1; })")
    # eine Zeile quer, höchstens zwei hochkant; Leiste über der Vorschau ohne Umbruch
    assert pg.locator('.bar').bounding_box()['height'] <= (64 if w >= 900 else 116)
    if w >= 900: assert pg.locator('.pv-bar').bounding_box()['height'] <= 64
    # Rahmenlehrplan hinter „⋯“
    pg.click('#btn-mmore'); pg.wait_for_timeout(300); assert pg.locator('#mmore-pop [data-mm="btn-rlp"]').is_visible(); pg.click('#mmore-pop [data-mm="btn-rlp"]'); pg.wait_for_timeout(500); assert not lw.errs, lw.errs

def test_maus_bleibt_wie_sie_war(lw):
    pg = lw.open(viewport={'width': 1366, 'height': 768}); lw.new_lesson(pg); assert pg.locator('#btn-rlp').is_visible() and 'Schülerfassung' in pg.locator('#pv-opts').inner_text() and pg.evaluate("getComputedStyle(document.querySelector('#pv-opts [data-v=\"schueler\"]')).fontSize") != '0px'
    # schmales Fenster am Rechner: Bearbeiten und Vorschau bleiben erreichbar
    pg.set_viewport_size({'width': 820, 'height': 900}); pg.wait_for_timeout(300); assert pg.locator('#tab-prev').is_visible() and pg.locator('#btn-out').is_visible() and pg.locator('.bar').bounding_box()['height'] < 110; assert not lw.errs, lw.errs
