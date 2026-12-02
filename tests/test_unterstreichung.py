"""Links aus Webseiten werden beim Einfügen nicht unterstrichen; vorhandene Unterstreichungen lassen sich entfernen."""

def test_link_nicht_unterstrichen(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'Volksempfänger', 'text': '', 'source': '', 'glossary': []}]); pg.evaluate("__S.sel = 'm1'; __RE()"); pg.wait_for_timeout(500)
    pg.evaluate("""(() => { const f = document.querySelector('#editor .card[data-bid="m1"] [data-k="text"]'); f.focus();
      const dt = new DataTransfer(); dt.setData('text/html', '<p>fand im <a href="https://bpb.de/x" style="text-decoration: underline">NS-Regime</a> rasche <u>echte</u> Verbreitung.</p>'); dt.setData('text/plain', 'fand im NS-Regime rasche echte Verbreitung.');
      f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"""); pg.wait_for_timeout(800)
    t = pg.evaluate("__S.sheet.blocks[0].text")
    assert 'NS-Regime' in t and '++NS-Regime++' not in t and '++echte++' in t, t

def test_unterstreichungen_entfernen(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'V', 'text': 'im ++NS-Regime++ und ++Joseph Goebbels++ **fett**', 'source': '', 'glossary': []}]); pg.evaluate("__S.sel = 'm1'; __RE()"); pg.wait_for_timeout(500)
    b = pg.locator('#editor [data-act="mat-noul"]')
    assert '(2)' in b.inner_text()
    pg.evaluate("document.querySelector('#editor [data-act=\"mat-noul\"]').click()"); pg.wait_for_timeout(500)
    assert pg.evaluate("__S.sheet.blocks[0].text") == 'im NS-Regime und Joseph Goebbels **fett**'

def test_link_nicht_fett(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'V', 'text': '', 'source': '', 'glossary': []}]); pg.evaluate("__S.sel = 'm1'; __RE()"); pg.wait_for_timeout(500)
    pg.evaluate("""(() => { const f = document.querySelector('#editor .card[data-bid="m1"] [data-k="text"]'); f.focus();
      const dt = new DataTransfer(); dt.setData('text/html', '<p>im <a href="https://bpb.de/x" style="font-weight: 700; text-decoration: underline">NS-Regime</a> und <strong>wirklich fett</strong>.</p>'); dt.setData('text/plain', 'im NS-Regime und wirklich fett.');
      f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"""); pg.wait_for_timeout(800)
    t = pg.evaluate("__S.sheet.blocks[0].text")
    assert '**NS-Regime**' not in t and '**wirklich fett**' in t, t

def test_fettdruck_entfernen(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'V', 'text': 'im **NS-Regime** und **Goebbels**', 'source': '', 'glossary': []}]); pg.evaluate("__S.sel = 'm1'; __RE()"); pg.wait_for_timeout(500)
    assert '(2)' in pg.locator('#editor [data-act="mat-nobd"]').inner_text()
    pg.evaluate("document.querySelector('#editor [data-act=\"mat-nobd\"]').click()"); pg.wait_for_timeout(400)
    assert pg.evaluate("__S.sheet.blocks[0].text") == 'im NS-Regime und Goebbels'

def test_glossar_hervorheben(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'Volksempfänger', 'text': 'Der Volksempfänger fand im NS-Regime rasche Verbreitung.', 'source': '', 'glossary': [{'term': 'Volksempfänger', 'text': 'Radiogerät ab 1933'}]}]); pg.evaluate("__RP()"); pg.wait_for_timeout(500)
    assert 'glhi-fett' in pg.locator('#pages .blk-mat').first.get_attribute('class')
    st = pg.evaluate("(() => { const s = getComputedStyle(document.querySelector('#pages .mat-body .w.glw')); const n = getComputedStyle(document.querySelector('#pages .mat-body .w:not(.glw)')); return [s.fontWeight, s.color, n.color, s.textDecorationLine]; })()")
    assert st[0] == '600' and st[1] != st[2] and st[3] == 'none', st
    pg.evaluate("__S.sheet.meta.glHi = 'aus'; __RP()"); pg.wait_for_timeout(500)
    assert pg.evaluate("getComputedStyle(document.querySelector('#pages .mat-body .w.glw')).fontWeight") == '400'

def test_glossar_word_halbfett(lw):
    from test_quer_beschriftung import docx
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'V', 'text': 'Der Volksempfänger fand im NS-Regime rasche Verbreitung.', 'source': '', 'glossary': [{'term': 'Volksempfänger', 'text': 'Radiogerät ab 1933'}]}]); pg.evaluate("__RP()"); pg.wait_for_timeout(400)
    x = docx(pg, 'gl.docx'); i = x.index('Volksempfänger')
    run = x[x.rindex('<w:r>', 0, i):i]
    assert '<w:b/>' in run, run
    assert 'fand im' in x and '**' not in x

def test_glossar_spalten(lw):
    from conftest import OUT
    from test_quer_beschriftung import docx
    pg = lw.open(); lw.new_lesson(pg)
    G = [{'term': 'Volksempfänger', 'text': 'historisch: schlichtes Radiogerät, ab 1933'}, {'term': 'Propagandaministerium', 'text': 'Behörde zur Verbreitung politischer oder weltanschaulicher Ideen'},
         {'term': 'Standardisierung', 'text': 'Normung oder Vereinheitlichung'}, {'term': 'Nationalsozialisten', 'text': 'Anhänger des Nationalsozialismus'}, {'term': 'Wehrmachtsberichte', 'text': 'Rundfunksendung über die militärische Lage'}]
    txt = 'Der Volksempfänger fand rasch Verbreitung. Das Propagandaministerium wollte Standardisierung. Die Nationalsozialisten nutzten Wehrmachtsberichte.'
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'Arnulf Scriba: Der Volksempfänger', 'text': txt, 'source': 'Quelle: LeMO', 'glossary': G}]); pg.evaluate("__RP()"); pg.wait_for_timeout(500)
    assert pg.locator('#pages .notes').first.get_attribute('class') == 'notes'  # Standard: untereinander
    pg.evaluate("__S.sheet.meta.glCols = '2'; __RP()"); pg.wait_for_timeout(500)
    n = pg.locator('#pages .notes').first
    assert 'c2' in n.get_attribute('class')
    h2 = n.bounding_box()['height']
    pg.evaluate("__S.sheet.meta.glCols = '1'; __RP()"); pg.wait_for_timeout(500)
    h1 = pg.locator('#pages .notes').first.bounding_box()['height']
    assert h2 < h1 * .75, (h1, h2)
    pg.evaluate("__S.sheet.meta.glCols = '3'; __RP()"); pg.wait_for_timeout(500)
    assert 'c3' in pg.locator('#pages .notes').first.get_attribute('class')
    pg.evaluate("__S.sheet.meta.glCols = '2'; __RP()"); pg.wait_for_timeout(400)
    x = docx(pg, 'glsp.docx'); assert x.count('Wehrmachtsberichte:') == 1 and 'Volksempfänger:' in x
