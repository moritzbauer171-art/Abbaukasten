"""Aufgabenkarte: Text, Sozialform, Arbeitsform und Rakete sichtbar und beschriftet, alles andere hinter „Mehr“."""
import pytest
ZU = "localStorage.setItem('abw.tkmehr', '\"0\"');"
BL = [{'id': 't1', 'type': 'tasks', 'items': [{'text': 'Beschreiben Sie die Lage.', 'soz': 'ea', 'eh': 'Bedauern', 'tips': ['Lies Zeile 3.'], 'ph': 'era'}, {'text': 'Vergleichen Sie.', 'soz': 'pa'}, {'text': ''}]}]
K = '#editor .card[data-bid="t1"] .task-ed:not(.zu) '
def auf(lw, w=1366, h=900, touch=False, umf='experte'):
    I = ZU + f"localStorage.setItem('abw.umfang', JSON.stringify('{umf}'));"; pg = lw.tablet(w, h, init=I) if touch else lw.open(viewport={'width': w, 'height': h}, init=I); lw.new_lesson(pg); lw.setup(pg, BL)
    pg.evaluate("__S.taskAct = { t1: 0 }; __S.sel = 't1'; __S.closed.delete('t1'); __RE()"); pg.wait_for_timeout(300); return pg
it = lambda pg, i=0: pg.evaluate("i => __S.sheet.blocks[0].items[i]", i)

@pytest.mark.parametrize('w,h,touch', [(1366, 900, False), (1180, 820, True), (390, 844, True)])
def test_wenig_gross_und_beschriftet(lw, w, h, touch):
    pg = auf(lw, w, h, touch)
    if w < 640: pg.click('#editor .card[data-bid="t1"] .card-h'); pg.wait_for_timeout(300)  # Handy: Der Baustein füllt den Bildschirm
    B = pg.evaluate("q => [...document.querySelectorAll(q)].filter(b => b.offsetWidth && !b.closest('.fmtbar')).map(b => { const r = b.getBoundingClientRect(), s = b.querySelector('span'); return [b.dataset.act, b.textContent.trim(), r.width, r.height, s ? s.scrollWidth - s.clientWidth : 0]; })", K + 'button, ' + K + 'select')
    A = [b[0] for b in B]; assert A.count('soz') == 5 and A.count('arb') == 9 and A.count('it-rk') == 1 and A.count('tk-mehr') == 1 and not set(A) & {'tx', 'op', 'task-del', 'it-fo'}, A
    # jedes Symbol hat ein Wort, keins ist abgeschnitten, alles ist gut zu treffen
    S = [b for b in B if b[0] in ('soz', 'arb')]; assert all(b[1] for b in S) and all(b[4] <= 1 for b in S), S; assert min(min(b[2], b[3]) for b in B) >= (44 if touch else 36), B
    assert 'Erwartung ✓ · 1 Tipp · Erarbeitung' in pg.locator(K + '.tk-mehrb').inner_text().replace('\n', ' ')
    pg.click(K + '[data-act="arb"][data-v="lesen"]'); pg.wait_for_timeout(200); pg.click(K + '[data-act="soz"][data-v="ga"]'); pg.wait_for_timeout(200); pg.click(K + '.tk-rk'); pg.wait_for_timeout(300); assert it(pg)['soz'] == 'ga' and it(pg)['rk'] is True and 'lesen' in str(it(pg)); assert not lw.errs, lw.errs

def test_mehr_bleibt_offen(lw):
    pg = auf(lw); pg.click(K + '.tk-mehrb'); pg.wait_for_timeout(300); assert pg.locator(K + '[data-act="tx"][data-w="eh"]').is_visible() and pg.locator(K + '[data-act="op"]').is_visible() and pg.locator(K + '.ph-sel').is_visible()
    pg.click('#editor .tk-z[data-i="1"]'); pg.wait_for_timeout(300); assert pg.locator(K + '[data-act="tx"][data-w="eh"]').is_visible(); pg.click(K + '[data-act="tx"][data-w="eh"]'); pg.wait_for_timeout(200); assert pg.locator(K + '[data-k="items.1.eh"], ' + K + '[data-rt="items.1.eh"]').count() or 'Lehrerfassung' in pg.locator(K).first.inner_text()
    pg.click(K + '[data-act="task-up"]'); pg.wait_for_timeout(300); assert it(pg, 0)['text'] == 'Vergleichen Sie.'; pg.click(K + '.tk-mehrb'); pg.wait_for_timeout(300); assert not pg.locator(K + '.tk-mehr').count() and pg.evaluate("localStorage.getItem('abw.tkmehr')") == '"0"'; assert not lw.errs, lw.errs

def test_operator_als_starthilfe(lw):
    pg = auf(lw); assert not pg.locator(K + '[data-act="op"]').is_visible(); pg.click('#editor .tk-z[data-i="2"]'); pg.wait_for_timeout(300); assert pg.locator(K + '[data-act="op"]').is_visible(); pg.select_option(K + '[data-act="op"]', 'erläutern'); pg.wait_for_timeout(500); assert it(pg, 2)['text'].startswith('Erläutern'); assert not lw.errs, lw.errs

def test_basis_und_lehrerfassung(lw):
    pg = auf(lw, umf='basis'); assert pg.locator(K + '.tk-mehrb').count() == 1; pg.click('#pv-opts [data-pv="fassung"][data-v="lehrer"]'); pg.wait_for_timeout(600); assert pg.locator('#pages').inner_text().count('Bedauern') >= 1; assert not lw.errs, lw.errs
