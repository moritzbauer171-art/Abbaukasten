"""Infokasten „Grau“ (Etikett + Titel über grauem Kasten, Fußnoten darunter), Art ohne Bezeichnung, Rakete im Kopf."""
from test_quer_beschriftung import docx

def test_grau_und_rakete(lw):
    pg = lw.open(); lw.new_lesson(pg)
    pg.evaluate("""() => { const P = __S.sheet; P.meta.nr = 'A'; P.blocks = [
      { id: 'i1', type: 'info', kind: 'Info', stil: 'grau', title: 'Die Köpenicker Blutwoche', text: 'SA-Männer verschleppten Menschen.', glossary: [{ term: 'SA', n: 0, text: 'Sturmabteilung' }] },
      { id: 'i2', type: 'info', kind: '-', stil: 'grau', title: '', text: 'Gedenkstätte in der Puchanstraße.' }]; __RE(); __RP(); }""")
    pg.wait_for_timeout(800)
    g = pg.locator('#pages [data-bid="i1"]')
    assert g.locator('.ig-pill').inner_text() == 'Info' and 'Blutwoche' in g.locator('.ig-t').inner_text()
    assert g.locator('.info-text .info-notes').count() == 1 and g.locator('sup.gl').count() == 1
    h = pg.locator('#pages [data-bid="i2"]'); assert h.locator('.ig-h').count() == 0 and h.locator('.info-kind').count() == 0
    # Kopf: große Nummer, dann Rakete
    assert pg.locator('#pages .hd-nr b').inner_text() == 'A'
    pg.evaluate("__S.sheet.meta.nrRk = true; __RE(); __RP()"); pg.wait_for_timeout(600)
    assert pg.locator('#pages .hd-nr.hd-rk .rk-i').count() == 1 and pg.locator('#pages .hd-nr small').inner_text() == 'AB A'
    # Haken im Kopf-Editor vorhanden
    pg.evaluate("__S.sel = 'meta'; __RE()"); pg.wait_for_timeout(300)
    assert pg.locator('#editor input[data-k="nrRk"]').count() >= 1
    xml = docx(pg, 'grau.docx'); assert 'EDEEF1' in xml and 'Sturmabteilung' in xml
    assert not lw.errs, lw.errs
