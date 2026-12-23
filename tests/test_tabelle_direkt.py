"""Tabellen direkt auf dem Blatt: schreiben, springen, Zeilen und Spalten, einfügen, Ränder ziehen, Lehrerfassung."""
import pytest
PASTE = """([sel, text, html]) => { const el = document.querySelector(sel); const d = new DataTransfer(); d.setData('text/plain', text); if (html) d.setData('text/html', html); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }"""
T = "() => { const b = __S.sheet.blocks.find(x => x.type === 'table'); return { cols: b.cols, rows: b.rows, eh: b.eh, cw: b.cw, rowH: b.rowH, each: !!b.rowEach }; }"
AT = "() => { const e = document.activeElement; return e && e.classList.contains('ib-ed') ? e.dataset.k : null; }"
def tab(**k): return {'id': 't1', 'type': 'table', 'title': 'Vergleich', 'cols': ['Merkmal', 'Goethe', 'Schiller'], 'rows': [['Ort', '', ''], ['Zeit', '', '']], 'rowHeight': 'normal', 'firstBold': False, **k}
def start(lw, *blocks, vp=None):
    pg = lw.open(viewport=vp or {'width': 1440, 'height': 900}); lw.new_lesson(pg); lw.setup(pg, list(blocks) or [tab()]); return pg
def cell(pg, r, c, n=0): return pg.locator(f'#pages [data-rc="{r}.{c}"]').nth(n)

def test_schreiben_und_springen(lw):
    pg = start(lw); cell(pg, 0, 1).dblclick(); pg.wait_for_timeout(200)
    assert pg.evaluate(AT) == 'rows.0.1' and pg.locator('#tb-bar').is_visible()
    pg.keyboard.type('Weimar'); pg.keyboard.press('Tab'); pg.keyboard.type('Jena'); pg.keyboard.press('Enter'); pg.keyboard.type('1800')
    assert pg.evaluate(AT) == 'rows.1.2'
    pg.screenshot(path='tests/_out/tabelle.png')
    pg.keyboard.press('ArrowUp'); assert pg.evaluate(AT) == 'rows.0.2'
    pg.keyboard.press('Home'); pg.keyboard.press('ArrowLeft'); assert pg.evaluate(AT) == 'rows.0.1'
    pg.keyboard.press('ArrowUp'); assert pg.evaluate(AT) == 'cols.1'
    pg.keyboard.press('End'); pg.keyboard.type(' (Faust)'); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    d = pg.evaluate(T); assert d['rows'] == [['Ort', 'Weimar', 'Jena'], ['Zeit', '', '1800']] and d['cols'][1] == 'Goethe (Faust)', d
    assert cell(pg, 0, 2).inner_text() == 'Jena' and pg.locator('#tb-bar').is_hidden() and pg.locator('#pages .ib-ed').count() == 0
    assert not lw.errs, lw.errs

def test_enter_unten_schliesst_tab_haengt_an(lw):
    pg = start(lw); cell(pg, 1, 1).dblclick(); pg.keyboard.type('x'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    assert pg.evaluate(AT) is None and len(pg.evaluate(T)['rows']) == 2
    cell(pg, 1, 2).dblclick(); pg.keyboard.press('Tab'); pg.wait_for_timeout(200)
    assert pg.evaluate(AT) == 'rows.2.0'; pg.keyboard.type('Werk'); pg.keyboard.press('Shift+Tab'); assert pg.evaluate(AT) == 'rows.1.2'
    assert pg.evaluate(T)['rows'][2] == ['Werk', '', '']
    assert not lw.errs, lw.errs

def test_leiste_zeilen_spalten_kopf(lw):
    pg = start(lw, tab(cols=['', '', ''], cw=[50, 25, 25])); B = lambda k: pg.locator(f'#tb-bar [data-tb="{k}"]')
    assert pg.locator('#pages thead').count() == 0
    cell(pg, 0, 0).dblclick(); pg.keyboard.press('End'); pg.keyboard.type('e'); B('row+').click(); pg.wait_for_timeout(200)
    assert pg.evaluate(AT) == 'rows.1.0'; pg.keyboard.type('Neu')
    B('col+').click(); pg.wait_for_timeout(200); assert pg.evaluate(AT) == 'rows.1.1'
    d = pg.evaluate(T); assert d['rows'] == [['Orte', '', '', ''], ['Neu', '', '', ''], ['Zeit', '', '', '']] and abs(sum(d['cw']) - 100) < 1, d
    B('head').click(); pg.wait_for_timeout(200); assert pg.evaluate(AT) == 'cols.0'
    pg.keyboard.type('Kopf A'); pg.keyboard.press('Tab'); pg.keyboard.type('Kopf B'); assert pg.evaluate(AT) == 'cols.1'
    B('col-').click(); pg.wait_for_timeout(200); assert pg.evaluate(T)['cols'] == ['Kopf A', '', '']
    pg.keyboard.press('ArrowDown'); B('row-').click(); pg.wait_for_timeout(200)
    assert [r[0] for r in pg.evaluate(T)['rows']] == ['Neu', 'Zeit']
    pg.locator('.bar [data-act="undo"]').first.click(); pg.wait_for_timeout(400); assert len(pg.evaluate(T)['rows']) == 3
    # Leere Kopfzeile verschwindet wieder, wenn nichts hineingeschrieben wurde
    lw.setup(pg, [tab(cols=['', '', ''])]); cell(pg, 0, 0).dblclick(); B('head').click(); pg.wait_for_timeout(200); assert pg.locator('#pages thead').count() == 1
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.locator('#pages thead').count() == 0
    assert not lw.errs, lw.errs

@pytest.mark.parametrize('wo', ['blatt', 'karte', 'gross'])
def test_einfuegen(lw, wo):
    pg = start(lw, tab(cols=['', ''], rows=[['', ''], ['', '']]))
    H = '<table><tr><th>Figur</th><th>Ziel</th><th>Mittel</th></tr><tr><td>Faust</td><td><b>Wissen</b></td><td>Pakt</td></tr><tr><td>Mephisto</td><td>Seele</td><td>List</td></tr></table>'
    cell(pg, 0, 0).dblclick(); pg.wait_for_timeout(200); sel = '#pages .ib-ed'
    if wo == 'karte': pg.keyboard.press('Escape'); pg.wait_for_timeout(200); sel = '#editor [data-k="rows.0.0"]'; pg.click(sel)
    if wo == 'gross': pg.locator('#tb-bar [data-tb="gross"]').click(); pg.wait_for_timeout(300); sel = '#tbm [data-k="rows.0.0"]'; pg.click(sel)
    pg.evaluate(PASTE, [sel, 'x', H]); pg.wait_for_timeout(400)
    d = pg.evaluate(T); assert d['cols'] == ['Figur', 'Ziel', 'Mittel'] and d['rows'] == [['Faust', '**Wissen**', 'Pakt'], ['Mephisto', 'Seele', 'List']], d
    sel = {'blatt': '#pages .ib-ed', 'karte': '#editor [data-k="rows.1.0"]', 'gross': '#tbm [data-k="rows.1.0"]'}[wo]
    if wo == 'blatt': cell(pg, 1, 0).click(); pg.wait_for_timeout(200)
    pg.evaluate(PASTE, [sel, 'Gretchen\tLiebe\tHoffnung\tzu viel\t5\t6\t7\nValentin\t"Ehre\nRache"\tDegen', '']); pg.wait_for_timeout(400)
    d = pg.evaluate(T); assert len(d['cols']) == 6 and d['rows'][1][:3] == ['Gretchen', 'Liebe', 'Hoffnung'] and d['rows'][2][:3] == ['Valentin', 'Ehre Rache', 'Degen'], d
    assert not lw.errs, lw.errs

def test_liste_fuellt_spalte_und_einzelner_text(lw):
    pg = start(lw); cell(pg, 0, 1).dblclick(); pg.evaluate(PASTE, ['#pages .ib-ed', '1. Faust\n2. Egmont\n3. Stella', '']); pg.wait_for_timeout(300)
    assert [r[1] for r in pg.evaluate(T)['rows']] == ['Faust', 'Egmont', 'Stella'] and pg.evaluate(AT) == 'rows.2.1'
    pg.evaluate(PASTE, ['#pages .ib-ed', ' (1775)', '']); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    assert pg.evaluate(T)['rows'][2][1] == 'Stella (1775)', pg.evaluate(T)
    assert not lw.errs, lw.errs

def test_raender_ziehen(lw):
    pg = start(lw); a = cell(pg, 0, 0).bounding_box(); w = a['width']
    pg.mouse.move(a['x'] + w - 1, a['y'] + 8); assert pg.evaluate("document.body.classList.contains('tb-ew')")
    pg.mouse.down(); pg.mouse.move(a['x'] + w + 60, a['y'] + 8, steps=6); pg.mouse.up(); pg.wait_for_timeout(400)
    d = pg.evaluate(T); assert d['cw'] and d['cw'][0] > d['cw'][1] + 5 and pg.evaluate(AT) is None and abs(cell(pg, 0, 0).bounding_box()['width'] - w - 60) < 8, d
    b = cell(pg, 1, 1).bounding_box(); cell(pg, 1, 1).dblclick(); pg.keyboard.type('ab')
    pg.mouse.move(b['x'] + 30, b['y'] + b['height'] - 1); pg.mouse.down(); pg.mouse.move(b['x'] + 30, b['y'] + b['height'] + 80, steps=6); pg.mouse.up(); pg.wait_for_timeout(300)
    d = pg.evaluate(T); assert d['each'] and d['rowH'][1] > 20 and pg.evaluate(AT) == 'rows.1.1', d
    pg.keyboard.type('c'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.evaluate(T)['rows'][1][1] == 'abc' and cell(pg, 1, 1).bounding_box()['height'] > b['height'] + 60
    assert [x['id'] for x in pg.evaluate("__S.sheet.blocks.map(b => ({ id: b.id }))")] == ['t1']
    assert not lw.errs, lw.errs

def test_lehrerfassung_schreibt_erwartung(lw):
    pg = start(lw); pg.evaluate("() => { __S.fassung = 'lehrer'; __RP(); }"); pg.wait_for_timeout(300)
    cell(pg, 0, 1).dblclick(); pg.wait_for_timeout(200); assert pg.evaluate(AT) == 'eh.0.1'
    pg.keyboard.type('Weimar'); pg.keyboard.press('Enter'); pg.keyboard.type('Frankfurt'); pg.keyboard.press('Tab'); pg.keyboard.type('Marbach'); pg.screenshot(path='tests/_out/tabelle_eh.png'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    d = pg.evaluate(T); assert d['eh'][0] == ['', 'Weimar\nFrankfurt', 'Marbach'] and d['rows'][0] == ['Ort', '', ''], d
    assert cell(pg, 0, 1).locator('li').count() == 2
    cell(pg, 0, 0).dblclick(); assert pg.evaluate(AT) == 'rows.0.0'
    assert not lw.errs, lw.errs

@pytest.mark.parametrize('papier', ['a5x2', 'buch', 'a4q'])
def test_papierformate_und_seitenwechsel(lw, papier):
    pg = start(lw, tab(rows=[[f'Zeile {i}', '', ''] for i in range(40)])); pg.evaluate("p => { __S.sheet.meta.paper = p; __RP(); }", papier); pg.wait_for_timeout(500)
    n = 1 if papier == 'a5x2' else 0; c = cell(pg, 2, 1, n); c.dblclick(); pg.wait_for_timeout(200); y = pg.locator('#pages .ib-ed').bounding_box()
    pg.keyboard.type('eins'); pg.keyboard.press('Tab'); pg.keyboard.type('zwei'); z = pg.locator('#pages .ib-ed').bounding_box()
    assert abs(z['y'] - y['y']) < 40 and z['x'] > y['x'] + 20, (y, z)
    r = 39; cell(pg, r, 2, n).click(); pg.wait_for_timeout(200); pg.keyboard.press('Tab'); pg.wait_for_timeout(200); assert pg.evaluate(AT) == 'rows.40.0'
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); d = pg.evaluate(T); assert d['rows'][2] == ['Zeile 2', 'eins', 'zwei'] and len(d['rows']) == 41
    assert not lw.errs, lw.errs

def test_ankreuzspalte_wird_uebersprungen_und_ziehen_bleibt(lw):
    pg = start(lw, tab(ck=[False, True, False]), {'id': 'h1', 'type': 'heading', 'text': 'Danach'}); cell(pg, 0, 0).dblclick(); pg.keyboard.press('Tab'); assert pg.evaluate(AT) == 'rows.0.2'
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.keyboard.press('Escape')
    a = cell(pg, 0, 2).bounding_box(); pg.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); pg.mouse.down(); pg.mouse.move(a['x'] + 40, a['y'] + 160, steps=10); pg.mouse.up(); pg.wait_for_timeout(900)
    assert pg.evaluate("__S.sheet.blocks.map(b => b.id)") == ['h1', 't1']
    assert not lw.errs, lw.errs

def test_zitat_und_quelle_schreiben(lw):
    pg = start(lw, {'id': 'q1', 'type': 'quote', 'text': 'Nähe ist gut.', 'author': 'Anna'}, {'id': 'm1', 'type': 'material', 'title': 'M', 'text': 'Ein Text.', 'glossary': [], 'source': 'Quelle A', 'lineNumbers': True, 'memo': '', 'gaps': []})
    pg.locator('#pages .q-text').dblclick(); pg.keyboard.press('End'); pg.keyboard.type(' Oft.'); pg.locator('#pages .src').dblclick(); pg.wait_for_timeout(300); pg.keyboard.press('End'); pg.keyboard.type(', S. 3'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    assert pg.evaluate("[__S.sheet.blocks[0].text, __S.sheet.blocks[1].source]") == ['Nähe ist gut. Oft.', 'Quelle A, S. 3']
    assert not lw.errs, lw.errs
