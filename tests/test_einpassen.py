"""Auf die Seite einpassen: Knopf nur, wenn ein kleiner Rest übersteht und es klappt; kleinste Stufe; rückgängig; freier Platz."""
import pytest
W = 'Das Thema Nähe und Distanz beschäftigt die Sprachwissenschaft seit vielen Jahren und bleibt aktuell. '
def mat(n, i='m1', **k): return {'id': i, 'type': 'material', 'title': 'Text', 'text': (W * n).strip(), 'glossary': [], 'source': 'Quelle A', 'lineNumbers': True, 'memo': '', 'gaps': [], 'fmt': {'size': 'M'}, **k}
def auf(n, i='k1'): return {'id': i, 'type': 'tasks', 'title': '', 'items': [{'text': f'Analysieren Sie Aspekt {j} des Textes.', 'eh': 'x'} for j in range(n)]}
N = "() => document.querySelectorAll('#pages .page').length"
def start(lw, blocks, **k):
    pg = lw.open(viewport={'width': 1440, 'height': 900}); lw.new_lesson(pg); lw.setup(pg, blocks); return pg

def test_knopf_passt_ein_und_rueckgaengig(lw):
    pg = start(lw, [mat(16), auf(12), {'id': 'l1', 'type': 'lines', 'style': 'linien', 'count': 9}]); assert pg.evaluate(N) == 2
    b = pg.locator('#btn-fit'); b.wait_for(state='visible', timeout=6000); assert b.inner_text() == 'Auf 1 Seite einpassen'; print(b.get_attribute('title'))
    pg.screenshot(path='tests/_out/fit1.png'); vorher = pg.evaluate("JSON.stringify([__S.sheet.blocks, __S.sheet.meta])")
    b.click(); pg.wait_for_timeout(500); assert pg.evaluate(N) == 1 and b.is_hidden()
    t = pg.locator('#toast-root').inner_text(); assert t.startswith('Passt jetzt auf 1 Seite.') and 'Abstände enger' in t, t
    pg.screenshot(path='tests/_out/fit2.png')
    pg.click('#toast-root button'); pg.wait_for_timeout(600); assert pg.evaluate(N) == 2 and pg.evaluate("JSON.stringify([__S.sheet.blocks, __S.sheet.meta])") == vorher
    assert not lw.errs, lw.errs

def test_kein_knopf_bei_grossem_rest_umbruch_oder_unmoeglich(lw):
    b = '#btn-fit'
    pg = start(lw, [mat(30), mat(30, 'm2')]); n = pg.evaluate(N); pg.wait_for_timeout(2500); assert n == 2 and pg.locator(b).is_hidden()
    # Der Rest nach einem Seitenumbruch ist Absicht
    lw.setup(pg, [mat(10), {'id': 'p', 'type': 'pagebreak'}, auf(2)]); pg.wait_for_timeout(1500); assert pg.evaluate(N) == 2 and pg.locator(b).is_hidden()
    # Schrift schon am kleinsten und nichts mehr zu holen
    lw.setup(pg, [mat(49, fmt={'size': 'S', 'lh': 'eng'}), {**auf(8), 'fs': 'S'}]); pg.evaluate("__S.sheet.meta.blkGap = 'e'; __RP()"); pg.wait_for_timeout(2500)
    if pg.evaluate(N) == 2: assert pg.locator(b).is_hidden()
    pg.keyboard.press('Control+k'); pg.keyboard.type('einpassen'); pg.keyboard.press('Enter'); pg.wait_for_timeout(700)
    assert 'hilft nur kürzen' in pg.locator('#toast-root').inner_text()
    assert not lw.errs, lw.errs

def test_schrift_untergrenze_und_probe_ohne_spuren(lw):
    pg = start(lw, [mat(34), auf(9)]); pg.wait_for_timeout(2500); n = pg.evaluate(N); h = pg.inner_html('#pages')
    assert pg.evaluate("document.querySelectorAll('#measure .pg-body > *').length") == 0
    if pg.locator('#btn-fit').is_visible():
        pg.click('#btn-fit'); pg.wait_for_timeout(500); assert pg.evaluate(N) == n - 1
        assert pg.evaluate("__S.sheet.blocks[0].fmt.size") in ('S', 'M10', 'M'), pg.evaluate("__S.sheet.blocks[0].fmt")
    else: assert pg.inner_html('#pages') == h
    assert not lw.errs, lw.errs

def test_schreibplatz_nur_wenn_noetig_und_freier_platz(lw):
    pg = start(lw, [{'id': 't1', 'type': 'table', 'title': '', 'cols': ['A', 'B'], 'rows': [['x', '']] * 9, 'rowHeight': 'sehrhoch', 'firstBold': False}])
    assert pg.evaluate(N) == 2; pg.locator('#btn-fit').wait_for(state='visible', timeout=6000); pg.click('#btn-fit'); pg.wait_for_timeout(500)
    assert pg.evaluate(N) == 1 and pg.evaluate("__S.sheet.blocks[0].rowMM") < 28 and 'Tabellenzeilen niedriger' in pg.locator('#toast-root').inner_text()
    lw.setup(pg, [auf(3)]); t = pg.locator('#pagecount').inner_text(); assert t.startswith('1 Seite · A4 · ') and t.endswith('cm frei'), t
    assert not lw.errs, lw.errs

@pytest.mark.parametrize('papier', ['a5x2', 'buch', 'a4q'])
def test_andere_formate(lw, papier):
    pg = start(lw, [mat(13), auf(5)]); pg.evaluate("p => { __S.sheet.meta.paper = p; __RP(); }", papier); pg.wait_for_timeout(2800)
    n = pg.evaluate("document.querySelectorAll('#pages .slot').length"); b = pg.locator('#btn-fit')
    if b.is_visible(): b.click(); pg.wait_for_timeout(500); assert pg.locator('#toast-root').inner_text().startswith('Passt jetzt auf')
    assert not lw.errs, lw.errs

def test_abstand_einstellen(lw):
    pg = start(lw, [auf(2), auf(2, 'k2')]); g = "() => { const a = [...document.querySelectorAll('#pages .blk-tasks')].map(x => x.getBoundingClientRect()); return a[1].top - a[0].bottom; }"
    a = pg.evaluate(g); pg.evaluate("__S.sheet.meta.blkGap = 'e'; __RP()"); pg.wait_for_timeout(200); assert abs(pg.evaluate(g) / a - .5) < .05
    assert not lw.errs, lw.errs
