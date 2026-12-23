"""Didaktischer Blick: Verweise, ungenutztes Material, AFB, Zeit, Lesezeit, Sicherung; abhaken; Basis bleibt schlank."""
import pytest
from test_einpassen import W
def M(i, t='Text', n=5, **k): return {'id': i, 'type': 'material', 'title': t, 'text': (W * n).strip(), 'glossary': [], 'source': 'Q', 'lineNumbers': True, 'memo': '', 'gaps': [], **k}
def A(i, *T, **k): return {'id': i, 'type': 'tasks', 'title': '', 'items': [({'text': t, 'eh': 'x'} if isinstance(t, str) else {'eh': 'x', **t}) for t in T], **k}
def start(lw, blocks, init=None):
    pg = lw.open(viewport={'width': 1440, 'height': 900}, init=init); lw.new_lesson(pg); neu(lw, pg, blocks); return pg
def neu(lw, pg, blocks): lw.setup(pg, blocks); pg.evaluate("__RE()")
O = "() => [...document.querySelectorAll('#editor .pfx:not(.dcx) li span')].map(x => x.textContent)"
D = "() => [...document.querySelectorAll('#editor .dcx li span')].map(x => x.textContent)"

def test_verweise_ins_leere_und_zeilen(lw):
    pg = start(lw, [M('m1'), M('m2', 'Anderes'), A('k1', 'Analysieren Sie M1.', 'Vergleichen Sie M1 mit M4.', 'Erläutern Sie M1, Z. 99.')])
    L = pg.evaluate(O); assert 'Aufgabe 2 nennt M4, das gibt es hier nicht.' in L and any(x.startswith('Aufgabe 3 verweist auf Z. 99, M1 hat aber nur') for x in L) and 'M2 kommt in keiner Aufgabe vor.' in L, L
    assert pg.locator('#editor .ol-c.ol-warn').count() == 1
    pg.locator('#editor .pfx:not(.dcx) li button', has_text='M2 kommt').click(); pg.wait_for_timeout(300); assert pg.evaluate('__S.sel') == 'm2'
    for text in ['Vergleichen Sie M1 und 2.', 'Vergleichen Sie M1–M2.', 'Vergleichen Sie beide Texte. Nutzen Sie M1.', 'Vergleichen Sie M1 mit dem anderen Text.', 'Lesen Sie im Buch S. 12 M7 und vergleichen Sie mit M1 und M2.']:
        neu(lw, pg, [M('m1'), M('m2', 'Anderes'), A('k1', text)]); assert not [x for x in pg.evaluate(O) if 'kommt in' in x or 'nennt' in x], (text, pg.evaluate(O))
    # Material mit eigenen Aufgaben direkt dahinter, ohne Nummern: nichts zu melden
    neu(lw, pg, [M('m1'), A('k1', 'Fassen Sie den Text zusammen.'), M('m2'), A('k2', 'Deuten Sie M2.')]); assert not [x for x in pg.evaluate(O) if 'kommt in' in x], pg.evaluate(O)
    assert not lw.errs, lw.errs

def test_afb_zeit_sicherung_und_abhaken(lw):
    pg = start(lw, [M('m1', n=60), A('k1', {'text': 'Nennen Sie drei Merkmale.', 'soz': 'ea', 'ph': 'era'}, {'text': 'Geben Sie den Inhalt wieder.', 'soz': 'ea', 'ph': 'era'}, {'text': 'Beschreiben Sie den Aufbau.', 'soz': 'ea', 'ph': 'era'}, min='5')])
    pg.evaluate("() => { __S.sheet.meta.lesson = '45'; __RE(); }"); L = pg.evaluate(D); print(L)
    assert any('weitgehend im AFB I.' in x for x in L) and any('Einzelarbeit' in x for x in L) and any('fehlt noch eine Sicherung' in x for x in L) and any('Lesen dauert etwa' in x for x in L), L
    assert pg.locator('#editor .dc-afb button').count() == 3 and '5 von 45 Min.' in pg.locator('#editor .dc-r em').inner_text()
    pg.locator('#editor .dcx').scroll_into_view_if_needed(); pg.screenshot(path='tests/_out/didaktik.png')
    n = len(L); pg.locator('#editor .dcx li', has_text='Einzelarbeit').locator('.dc-x').click(); pg.wait_for_timeout(200); assert len(pg.evaluate(D)) == n - 1 and 'Ein Hinweis ausgeblendet' in pg.locator('.dc-all').inner_text()
    pg.locator('.dc-all').click(); pg.wait_for_timeout(200); assert len(pg.evaluate(D)) == n
    pg.locator('#editor .dcx li', has_text='Sicherung').locator('.dc-a').click(); pg.wait_for_timeout(300); assert not any('fehlt noch eine Sicherung' in x for x in pg.evaluate(D))
    neu(lw, pg, [M('m1'), A('k1', 'Beurteilen Sie M1.', 'Nennen Sie die Merkmale.', 'Analysieren, erläutern und deuten.', min='50')]); L = pg.evaluate(D)
    assert any('verlangt gleich ein Urteil' in x for x in L) and any('geht es mit AFB I weiter' in x for x in L) and any('50 von 45 Minuten' in x for x in L), L
    assert not lw.errs, lw.errs

def test_ausgewogenes_blatt_ist_still(lw):
    pg = start(lw, [M('m1', n=6), A('k1', {'text': 'Fassen Sie M1 zusammen.', 'soz': 'ea', 'tips': ['x']}, {'text': 'Analysieren Sie die Wirkung.', 'soz': 'pa'}, {'text': 'Beurteilen Sie die These.', 'soz': 'pl'}, min='30')])
    assert pg.evaluate(D) == [], pg.evaluate(D); assert [x.strip() for x in pg.locator('#editor .dc-afb b').all_inner_texts()][-1] == 'II–III'
    assert not lw.errs, lw.errs

def test_basis_nur_fehler_und_ausgabe_warnt(lw):
    pg = start(lw, [M('m1'), A('k1', 'Analysieren Sie M3.')], init="localStorage.setItem('abw.umfang', JSON.stringify('basis'))")
    assert pg.locator('#editor .dcx').count() == 0 and 'Aufgabe 1 nennt M3, das gibt es hier nicht.' in pg.evaluate(O)
    pg.click('.bar [data-act="out"]'); pg.wait_for_timeout(300); assert 'nennt M3' in pg.locator('#dlg-root').inner_text()
    assert not lw.errs, lw.errs

def test_tippen_frischt_auf(lw):
    pg = start(lw, [M('m1'), M('m2'), A('k1', 'Analysieren Sie M1.')]); assert any('M2 kommt' in x for x in pg.evaluate(O))
    pg.locator('#pages [data-ib="items.0.text"]').dblclick(); pg.keyboard.press('End'); pg.keyboard.type(' Vergleichen Sie mit M2.'); pg.wait_for_timeout(1200)
    assert not any('M2 kommt' in x for x in pg.evaluate(O))
    assert not lw.errs, lw.errs
