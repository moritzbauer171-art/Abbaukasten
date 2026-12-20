"""Folie vom Arbeitsblatt lösen: danach im Folienbereich bearbeitbar, auch wenn sie zu einem anderen AB der Stunde gehört."""
def setup(lw, other, basis=False):
    pg = lw.open(init="localStorage.setItem('abw.umfang', JSON.stringify('basis'))" if basis else None); lw.new_lesson(pg)
    info = {'id': 'in1', 'type': 'info', 'kind': 'Info', 'title': 'Hilfe im Pfarrhaus', 'text': 'Pfarrer Ratsch half.', 'pres': True}
    if other:
        pg.evaluate("""i => { const P = __S.sheet; P.abs = [{ id: 'a1', active: true }, { id: 'a2', meta: { nr: 'B', title: 'Zwei' }, zrefs: [], blocks: [i] }]; P.abActive = 0; P.stunde = { title: 'S' }; __RE(); __RP(); }""", info)
    else:
        pg.evaluate("""i => { __S.sheet.blocks.push(i); __RE(); __RP(); }""", info)
    pg.wait_for_timeout(500)
    pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(800)
    n = pg.evaluate("__PS(true).findIndex(s => s.k === 'info')"); assert n >= 0
    pg.locator('.pp-th').nth(n).click(); pg.wait_for_timeout(500)
    pg.locator('#pp-panel [data-act="pp-unlink"]').first.click(); pg.wait_for_timeout(300)
    pg.locator('.pp-cf [data-cf="ok"]').click(); pg.wait_for_timeout(800)
    return pg

def edit_check(pg):
    assert pg.locator('#pp-panel').inner_text().find('anderen Arbeitsblatt') < 0, pg.locator('#pp-panel').inner_text()[:200]
    f = pg.locator('#pp-panel .rtx[data-k="text"]'); assert f.count() == 1
    f.click(); pg.keyboard.press('End'); pg.keyboard.type(' Neu.'); pg.wait_for_timeout(700)
    txt = pg.evaluate("(() => { const all = [__S.sheet.blocks, ...(__S.sheet.abs || []).map(a => a.blocks || [])].flat(); const s = all.find(b => b.type === 'step' && b.pp); return s && s.text; })()")
    assert txt and txt.endswith('Neu.'), txt

def test_loesen_gleiches_ab(lw):
    edit_check(setup(lw, False))

def test_loesen_anderes_ab(lw):
    edit_check(setup(lw, True))

def test_spaeter_wieder_bearbeiten_anderes_ab(lw):
    pg = setup(lw, True)
    pg.locator('[data-act="area-set"][data-v="blatt"]').first.click(); pg.wait_for_timeout(500)
    pg.locator('#editor .ab-tab[data-abk="0"]').click(); pg.wait_for_timeout(500); assert pg.evaluate("__S.sheet.abActive") == 0
    pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(800)
    pg.locator('.pp-th').nth(0).click(); pg.wait_for_timeout(400)
    n = pg.evaluate("__PS(true).findIndex(s => s.k === 'step')"); assert n >= 0
    pg.locator('.pp-th').nth(n).click(); pg.wait_for_timeout(500)
    print(pg.evaluate("__S.sheet.abActive"))
    edit_check(pg)

def test_loesen_basis(lw):
    pg = setup(lw, True, basis=True)
    pg.screenshot(path='/tmp/basis.png')
    edit_check(pg)

def test_felder_oben_und_schmal(lw):
    pg = setup(lw, True)
    # Bearbeitungsfelder stehen vor Phase und Impuls
    assert pg.evaluate("(() => { const p = document.getElementById('pp-panel'); const c = p.querySelector('.pp-card'), i = p.querySelector('.pp-imp'); return !!c && (!i || (c.compareDocumentPosition(i) & 4)); })()")
    # schmaleres Fenster: Folienliste mit Bearbeitung statt leerer Leiste
    pg.set_viewport_size({'width': 820, 'height': 1180}); pg.wait_for_timeout(900)
    assert pg.locator('#editor .pp-th').count() == 0
