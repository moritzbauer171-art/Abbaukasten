"""Museumsvitrine (Geschichte): Fächer, Sockel, Schilder; Erwartungen nur in der Lehrerfassung; Word-Export; Import in passende Klasse."""
import json
from test_quer_beschriftung import docx
KL = json.dumps([{'id': 'gk', 'label': 'Grundkurs', 'fach': 'deutsch'}, {'id': 'x7', 'label': 'Geschichte 10', 'course': 'Geschichte Klasse 10', 'fach': 'gp', 'anrede': 'du'}])
V = {'id': 'v1', 'type': 'vitrine', 'title': 'Täter und Helfende', 'sockel': 'Köpenicker Blutwoche · Juni 1933', 'n': 2, 'h': 80, 'lines': 3,
     'faecher': [{'name': 'Halber Ast', 'ref': 'Q1, Z. 8', 'frage': 'Was tat die SA damit?', 'eh': 'Schläge im Lokal „Seidler“', 'idee': 'dicker Ast'},
                 {'name': 'Handtasche', 'ref': 'Q2, Z. 5', 'frage': 'Was trug sie darin?', 'eh': 'Matrizen der „Roten Fahne“', 'idee': ''}]}

def test_vitrine(lw):
    pg = lw.open(); lw.new_lesson(pg)
    pg.evaluate("__S.prefs.klassen = %s; __AK(); __S.sheet.klasse = 'x7'" % KL)
    pg.evaluate("""v => { __S.sheet.blocks = [v]; __RE(); __RP(); }""", V); pg.wait_for_timeout(900)
    assert pg.locator('#pages .blk-vit .vit-fach').count() == 2
    assert pg.locator('#pages .vit-ln').count() == 6 and pg.locator('#pages .blk-vit .tb-eh').count() == 0
    assert 'Halber Ast · Q1, Z. 8' in pg.locator('#pages .vit-schild').first.inner_text()
    pg.get_by_role('button', name='Lehrerfassung').first.click(); pg.wait_for_timeout(900)
    assert pg.locator('#pages .blk-vit .tb-eh').count() == 3 and pg.locator('#pages .vit-ln').count() == 0
    pg.get_by_role('button', name='Schülerfassung').first.click(); pg.wait_for_timeout(600)
    # Zahl der Fächer ändern
    pg.evaluate("__S.sheet.blocks[0].n = 3; __RE(); __RP()"); pg.wait_for_timeout(700)
    assert pg.locator('#pages .blk-vit .vit-fach').count() == 3
    xml = docx(pg, 'vitrine.docx'); assert 'KÖPENICKER BLUTWOCHE' in xml and 'FACH 3' in xml
    assert not lw.errs, lw.errs

def test_import_klasse_ueber_fach(lw, tmp_path):
    pg = lw.open(); pg.evaluate("__S.prefs.klassen = %s; __AK()" % KL); pg.wait_for_timeout(300)
    sh = {'id': 'ab-vit1', 'klasse': 'g10-unbekannt', 'klasseHint': {'fach': 'gp', 'jg': 10}, 'updatedAt': 1, 'meta': {'title': 'Vitrine'}, 'blocks': [V]}
    f = tmp_path / 'v.json'; f.write_text(json.dumps({'app': 'AB-Werkstatt', 'version': 1, 'sheets': [sh]}))
    pg.set_input_files('#import-file', str(f)); pg.wait_for_timeout(2500)
    assert pg.evaluate("__S.sheet.klasse") == 'x7'
    assert pg.locator('#pages .blk-vit').count() == 1
