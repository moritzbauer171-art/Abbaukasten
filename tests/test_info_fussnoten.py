"""Infokasten mit echten Fußnoten (Worterklärungen wie beim Material)."""
from test_quer_beschriftung import docx

def test_info_fussnote(lw):
    pg = lw.open(); lw.new_lesson(pg)
    pg.evaluate("""() => { __S.sheet.blocks = [{ id: 'i1', type: 'info', kind: 'Info', title: 'Die Köpenicker Blutwoche', text: 'Im Juni 1933 verschleppten SA- und SS-Männer Hunderte Menschen. Die SA brachte sie in Sturmlokale.' }]; __RE(); __RP(); }""")
    pg.wait_for_timeout(700)
    pg.locator('#pages [data-bid="i1"]').click(); pg.wait_for_timeout(500)
    card = pg.locator('#editor [data-bid="i1"]')
    card.locator('[data-act="gl-add"]').click(); pg.wait_for_timeout(300)
    pg.fill('#gl-term', 'SA'); pg.fill('#gl-text', 'Sturmabteilung, Kampftruppe der NSDAP')
    pg.locator('#gl-form').evaluate("f => f.requestSubmit()"); pg.wait_for_timeout(900)
    g = pg.evaluate("__S.sheet.blocks[0].glossary")
    assert g and g[0]['term'] == 'SA' and g[0]['text'].startswith('Sturmabteilung'), g
    box = pg.locator('#pages [data-bid="i1"]')
    assert box.locator('sup.gl').count() == 1 and box.locator('sup.gl').inner_text() == '1'
    assert box.locator('b.glw').inner_text() == 'SA'
    assert 'Sturmabteilung' in box.locator('.info-notes').inner_text()
    # Erklärung steht in der Editor-Liste
    assert card.locator('.gl-row').count() == 1
    xml = docx(pg, 'info_fn.docx'); assert 'Sturmabteilung' in xml and 'w:vertAlign w:val="superscript"' in xml
    assert not lw.errs, lw.errs
