"""Neue Stunde: erst der Titel, dann gleich in den Text; Seltenes liegt hinter einer Zeile."""
import pytest
def neu(lw, pg): pg.click('#btn-stunden'); pg.click('#mmore-pop [data-mm="btn-new"]'); pg.wait_for_timeout(400)
AKT = "(() => { const a = document.activeElement, c = a.closest('.card'); return [c ? c.dataset.bid === 'meta' ? 'meta' : __S.sheet.blocks.find(b => b.id === c.dataset.bid).type : '', a.dataset.k || '', a.classList.contains('rtx') || a.tagName === 'TEXTAREA']; })()"

@pytest.mark.parametrize('vp', [(1366, 768), (390, 844)])
def test_mit_titel_gleich_ins_material(lw, vp):
    pg = lw.open(viewport={'width': vp[0], 'height': vp[1]}); neu(lw, pg); assert pg.evaluate("document.activeElement.id") == 'nw-title'
    y = [pg.locator(q).first.bounding_box()['y'] for q in ['.nw-tit', '.nw-kl', '.nw-tpl', '.nw-mehr']]; assert y == sorted(y) and not pg.locator('#nw-topic').is_visible()
    pg.keyboard.type('Der Umzug'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600); assert pg.evaluate("__S.sheet.meta.title") == 'Der Umzug'; a = pg.evaluate(AKT); assert a[0] == 'material' and a[2], a
    pg.keyboard.type('Frau Schmidt schließt.'); pg.wait_for_timeout(400); assert 'Frau Schmidt' in pg.evaluate("__S.sheet.blocks[0].text"); assert not lw.errs, lw.errs

@pytest.mark.parametrize('vp', [(1366, 768), (390, 844)])
def test_ohne_titel_erst_der_titel(lw, vp):
    pg = lw.open(viewport={'width': vp[0], 'height': vp[1]}); neu(lw, pg); pg.click('[data-act="nw-go"]'); pg.wait_for_timeout(600); assert pg.evaluate(AKT)[:2] == ['meta', 'title']
    pg.keyboard.type('Nähe'); pg.wait_for_timeout(200); assert pg.evaluate("__S.sheet.meta.title") == 'Nähe'; pg.keyboard.press('Enter'); pg.wait_for_timeout(400); a = pg.evaluate(AKT); assert a[0] == 'material' and a[2], a; assert not lw.errs, lw.errs

def test_thema_und_papier_aufklappen(lw):
    pg = lw.open(viewport={'width': 1366, 'height': 768}); neu(lw, pg); pg.click('.nw-mehr summary'); pg.fill('#nw-topic', 'Sprache'); pg.click('[data-act="nw-paper"][data-v="buch"]'); pg.wait_for_timeout(200); assert pg.locator('#nw-topic').is_visible() and pg.input_value('#nw-topic') == 'Sprache'
    pg.click('[data-act="nw-tpl"][data-k="gedicht"]') if pg.locator('[data-act="nw-tpl"][data-k="gedicht"]').count() else None; pg.wait_for_timeout(200); assert 'A5 als Buch' in pg.locator('.nw-mehr summary').inner_text(); pg.fill('#nw-title', 'Abendlied'); pg.click('[data-act="nw-go"]'); pg.wait_for_timeout(600)
    m = pg.evaluate("__S.sheet.meta"); assert (m['title'], m['topic'], m['paper']) == ('Abendlied', 'Sprache', 'buch'); assert not lw.errs, lw.errs
