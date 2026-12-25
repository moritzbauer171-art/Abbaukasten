"""Platzhalter sieht nur die Lehrkraft: nicht beim Präsentieren, nicht in PowerPoint und PDF, nicht auf dem Blatt; vorher kommt ein Hinweis."""
import io, re, zipfile
import pytest
from test_folien_layouts import ed, step, th
from test_folien_ausgeben import fenster, laden, pptx, txt

BL = [step('f', fol='frage', head='Stundenfrage', text='', ph='ein'), step('g', fol='frage', head='Stundenfrage', text='Stellen Sie Vermutungen an.'), step('v', fol='video', head='', text=''), {'id': 't1', 'type': 'tasks', 'items': [{'text': 'Beschreiben Sie die Lage.', 'soz': 'ea'}]}]
F = '.pr-stage>.pr-slide'

def test_hinweis_und_keine_platzhalter(lw):
    pg = ed(lw, BL, 1); assert pg.locator('.pp-th').count() == 5 and 'Stundenfrage' in pg.locator('.pp-big').inner_text(); pg.click('#btn-pres'); pg.wait_for_timeout(300)
    d = pg.locator('.dlg').inner_text(); assert '3 Folien sind noch nicht fertig' in d and 'Folie 2' in d and 'die Stundenfrage fehlt' in d and 'noch kein Link zum Video' in d and not pg.locator('.pr').count()
    # Enter präsentiert: nur, was fertig ist
    pg.keyboard.press('Enter'); pg.wait_for_timeout(700); T = []
    for _ in range(4): T.append(pg.locator(F).inner_text()); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350)
    assert not any('eingetragen' in t for t in T) and 'Stellen Sie Vermutungen' in T[0] + T[1] and any('Beschreiben Sie' in t for t in T); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    # Der Hinweis kommt nur einmal; „Ab hier“ trifft trotz fehlender Folien die richtige
    th(pg, 4).click(); pg.wait_for_timeout(200); pg.keyboard.press('Shift+F5'); pg.wait_for_timeout(700); assert 'Beschreiben Sie' in pg.locator(F).inner_text(); pg.keyboard.press('Escape'); assert not lw.errs, lw.errs

def test_jetzt_ergaenzen(lw):
    pg = ed(lw, BL[:1] + BL[3:], 2); pg.keyboard.press('F5'); pg.wait_for_timeout(300); assert 'Eine Folie ist noch nicht fertig' in pg.locator('.dlg').inner_text(); pg.click('.dlg [data-act="lk-hin"].btn'); pg.wait_for_timeout(700)
    pg.keyboard.type('Was heißt Nähe?'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.evaluate("__S.sheet.meta.frage") == 'Was heißt Nähe?'; pg.keyboard.press('F5'); pg.wait_for_timeout(700); assert pg.locator('.pr').count() == 1 and not pg.locator('.dlg').count(); assert not lw.errs, lw.errs

def test_export_ohne_platzhalter(lw):
    pg = ed(lw, BL, 1); fenster(pg, 'pptx'); assert 'Folie 2 (die Stundenfrage fehlt)' in pg.locator('.fx-fehlt').inner_text(); X = pptx(laden(pg)[1])[1]; assert len(X) == 3 and not any('eingetragen' in txt(x) for x in X)

def test_neues_blatt_ohne_titel(lw):
    pypdf = pytest.importorskip('pypdf'); pg = lw.open(viewport={'width': 1366, 'height': 768}); lw.new_lesson(pg); pg.wait_for_timeout(400); assert pg.locator('#pages .plh').count() == 3
    pg.evaluate("__PP = null; (() => { const p = document.querySelector('#printroot'); })()"); pg.evaluate("window.print = () => {}"); pg.click('#btn-out'); pg.wait_for_timeout(300); assert 'noch keinen Titel' in pg.locator('.out-chk').inner_text()
    pg.click('[data-f="fmt"][data-v="print"]'); pg.click('[data-act="out-go"]'); pg.wait_for_timeout(500); V = pg.evaluate("[...document.querySelectorAll('#printroot .plh')].map(n => n.style.visibility)"); assert V == ['hidden'] * 3
    # Titelfolie erst mit Titel
    pg.evaluate("__S.sheet.blocks[1].items[0].text = 'Beschreiben Sie die Lage.'; __RE(); __RP()"); pg.wait_for_timeout(300); n = pg.evaluate("__PS(true).map(s => s.k).join()"); assert n == 'tasks'; pg.evaluate("__S.sheet.meta.title = 'Nähe'; __SV()"); assert pg.evaluate("__PS(true).map(s => s.k).join()") == 'title,tasks'; assert not lw.errs, lw.errs
