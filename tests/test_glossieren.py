"""Eine Regel auf dem Blatt: Klick wählt aus, Doppelklick schreibt, Ziehen verschiebt. Erklärt wird nur im Schreibfeld über „Erklären“."""
import pytest
LG = 'Wer so spricht, gibt zu Protokoll, dass ihm die Kommunikationsfähigkeiten seiner Mitmenschen gleichgültig geworden sind. Das Haus war alt und die Verwandtschaft kundgeworden. '
def B(text=None, **m):
    return [{'id': 'i1', 'type': 'info', 'kind': 'Merke', 'title': 'Distanz', 'text': 'Eine Reflexion ist geplant.', 'glossary': []},
            {'id': 'm1', 'type': 'material', 'title': 'Text', 'text': text or (LG * 3 + '\n\n') * 7 + '## Ein Titel\n' + LG * 2 + '\nLetzte Zeile hier.', 'glossary': [], 'source': 'Quelle', **m},
            {'id': 'k1', 'type': 'tasks', 'items': [{'text': 'Analysieren Sie M1.', 'tag': ''}]}]
def start(lw, blocks=None, paper=None):
    pg = lw.open(viewport={'width': 1440, 'height': 900}); lw.new_lesson(pg); lw.setup(pg, blocks or B())
    if paper: pg.evaluate("p => { __S.sheet.meta.paper = p; __RE(); __RP(); }", paper); pg.wait_for_timeout(500)
    return pg
GL = "() => __S.sheet.blocks.find(b => b.id === 'm1').glossary.map(g => [g.term, g.n, g.text])"
TXT = "() => __S.sheet.blocks.find(b => b.id === 'm1').text"
SEL = "() => getSelection().toString()"
def word(pg, i, nth=0):
    w = pg.locator(f'#pages .mat-body .w[data-i="{i}"]').nth(nth); w.scroll_into_view_if_needed(); pg.wait_for_timeout(100); return w, w.bounding_box()
def term(pg): return ' '.join(pg.locator('#gpop .gl-ph b').inner_text().split())
def opn(pg, i, nth=0):
    """Doppelklick auf Wort i: schreiben, das Wort ist markiert"""
    w = word(pg, i, nth)[0]; t = w.get_attribute('data-t'); w.dblclick(); pg.wait_for_timeout(300); assert pg.locator('#pages .ib-mat').count() == 1; return t
def expl(pg): pg.click('#rt-bar [data-rt="gl"]'); pg.wait_for_timeout(300)
def save(pg, t): pg.fill('#gl-text', t); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
def mark(pg, s):
    """Text im Schreibfeld markieren (erste Stelle)"""
    pg.evaluate("s => { const e = document.querySelector('.ib-ed'), t = document.createTreeWalker(e, 4); let q; while (q = t.nextNode()) { const i = q.nodeValue.replace(/\\u00a0/g, ' ').indexOf(s); if (i >= 0) { const r = document.createRange(); r.setStart(q, i); r.setEnd(q, i + s.length); const x = getSelection(); x.removeAllRanges(); x.addRange(r); return; } } throw s; }", s); pg.wait_for_timeout(150)

def test_klick_waehlt_doppelklick_schreibt(lw):
    pg = start(lw)
    for i in (60, 420):
        w, b = word(pg, i); t = w.get_attribute('data-t'); pg.mouse.click(b['x'] + 1, b['y'] + b['height'] / 2); pg.wait_for_timeout(600)
        assert pg.locator('#pages .ib-ed').count() == 0 and pg.locator('#gpop').count() == 0 and pg.evaluate("__S.sel") == 'm1' and pg.locator('#editor .card[data-bid="m1"] [data-k="text"]').is_visible()
        assert opn(pg, i) == t and pg.evaluate(SEL) == t.strip('.,') and pg.locator('#gpop').count() == 0
        r = pg.evaluate("() => getSelection().getRangeAt(0).getBoundingClientRect().top"); assert abs(r - b['y']) < 4, (r, b)
        pg.keyboard.press('ArrowLeft'); pg.keyboard.type('ZZ'); pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
        assert 'ZZ' in pg.locator(f'#pages .mat-body .w[data-i="{i}"]').first.get_attribute('data-t'); assert abs(word(pg, i)[1]['y'] - b['y']) < 6
        assert 'ZZ' in pg.evaluate(TXT)
    # ohne Änderung wieder hinaus: alles wie vorher
    h = pg.inner_html('#pages'); word(pg, 420); st = pg.evaluate("document.querySelector('#preview-scroll').scrollTop"); opn(pg, 420); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    assert pg.inner_html('#pages') == h and abs(pg.evaluate("document.querySelector('#preview-scroll').scrollTop") - st) < 4
    # zwei langsame Klicks sind kein Doppelklick, erklärte Wörter und Vorschläge machen keine Ausnahme
    for _ in range(2): word(pg, 60)[0].click(); pg.wait_for_timeout(800)
    assert pg.locator('#pages .ib-ed').count() == 0
    pg.evaluate("() => { __S.sheet.blocks[1].glossary = [{ term: 'Protokoll', n: 0, text: 'x' }]; __RP(); }"); pg.wait_for_timeout(300); pg.locator('#pages .w.glw').first.click(); pg.wait_for_timeout(600); assert pg.locator('#gpop').count() == 0
    assert not lw.errs, lw.errs

def test_mehrere_woerter_nacheinander(lw):
    pg = start(lw); t = opn(pg, 60).strip('.,'); expl(pg); assert term(pg) == t and pg.locator('#pages .glpick').count() >= 1; save(pg, 'eins')
    # Danach geht es im Text weiter, hinter dem Wort; die Fußnote steht schon da
    assert pg.evaluate(GL)[0][0] == t and pg.locator('#pages .notes').count() == 1 and pg.locator('#pages .ib-mat').count() == 1 and pg.evaluate("document.activeElement.classList.contains('ib-mat')")
    assert pg.evaluate("() => { const s = getSelection(); return s.isCollapsed && s.anchorNode.nodeValue.slice(0, s.anchorOffset); }").endswith(t)
    # nächstes Wort: Doppelklick im Schreibfeld markiert es wie überall
    r = pg.evaluate("() => { const t = document.createTreeWalker(document.querySelector('.ib-ed'), 4); let q; while (q = t.nextNode()) { const i = q.nodeValue.indexOf('Mitmenschen'); if (i >= 0) { const r = document.createRange(); r.setStart(q, i); r.setEnd(q, i + 5); const b = r.getBoundingClientRect(); if (b.top > 80 && b.bottom < innerHeight - 40) return [b.x + 8, b.y + 6]; } } }")
    pg.mouse.dblclick(*r); pg.wait_for_timeout(200); expl(pg); assert term(pg) == 'Mitmenschen'; save(pg, 'zwei'); assert len(pg.evaluate(GL)) == 2
    # Esc im Fenster: zurück in den Text, noch einmal Esc: fertig
    mark(pg, 'gibt zu Protokoll'); expl(pg); assert term(pg) == 'gibt zu Protokoll'; pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.locator('#gpop').count() == 0 and pg.locator('#pages .ib-mat').count() == 1
    pg.keyboard.type('!'); assert 'gibt zu Protokoll!' in pg.evaluate(TXT); pg.keyboard.press('Escape'); pg.wait_for_timeout(400); assert pg.locator('#pages .ib-ed').count() == 0 and pg.locator('#pages .notes').count() == 1
    assert not lw.errs, lw.errs

def test_phrase_nachbarwort_und_aendern(lw):
    pg = start(lw, B('Er gibt zu **Protokoll**, dass es ==so== war.\n\nNeuer Absatz.')); opn(pg, 3); expl(pg); assert term(pg) == 'Protokoll'
    pg.click('#gpop [data-d="l+"]'); assert term(pg) == 'zu Protokoll'; pg.click('#gpop [data-d="l+"]'); assert term(pg) == 'gibt zu Protokoll' and pg.locator('#pages .glpick').count() == 3
    pg.click('#gpop [data-d="r+"]'); assert term(pg) == 'gibt zu Protokoll, dass'; pg.click('#gpop [data-d="r-"]'); assert term(pg) == 'gibt zu Protokoll'
    save(pg, 'sagt offiziell aus'); assert pg.evaluate(GL) == [['gibt zu Protokoll', 0, 'sagt offiziell aus']]; pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.locator('#pages .notes').inner_text().strip() == '1 gibt zu Protokoll: sagt offiziell aus'
    # Ein Wort mitten in der Phrase markieren öffnet die vorhandene Erklärung; nachträglich erweitern ändert dieselbe
    opn(pg, 2); expl(pg); assert term(pg) == 'gibt zu Protokoll' and pg.input_value('#gl-text') == 'sagt offiziell aus'
    pg.click('#gpop [data-d="l+"]'); pg.click('#gpop [type="submit"]'); pg.wait_for_timeout(500); assert pg.evaluate(GL) == [['Er gibt zu Protokoll', 0, 'sagt offiziell aus']]
    # entfernen
    mark(pg, 'gibt'); expl(pg); pg.click('#gpop [data-act="gl-del"]'); pg.wait_for_timeout(400); assert pg.evaluate(GL) == [] and pg.locator('#pages .ib-mat').count() == 1
    assert not lw.errs, lw.errs

def test_markieren_erklaeren_luecke(lw):
    pg = start(lw, B('Das Haus war alt und das Haus war leer. Das Haus steht.')); opn(pg, 6); mark(pg, 'Haus war leer')
    assert pg.locator('#rt-bar [data-rt="gl"]').is_visible(); expl(pg); assert term(pg) == 'Haus war leer'; save(pg, 'x'); assert pg.evaluate(GL) == [['Haus war leer', 0, 'x']]
    mark(pg, 'steht'); pg.click('#rt-bar [data-rt="lk"]'); pg.wait_for_timeout(500)
    assert [g['term'] for g in pg.evaluate("__S.sheet.blocks[1].gaps")] == ['steht'] and pg.locator('#pages .gapb').count() == 1
    # derselbe Knopf in der Karte
    f = '#editor .card[data-bid="m1"] [data-k="text"]'; pg.click(f); pg.keyboard.press('Control+Home'); pg.keyboard.press('ArrowRight'); pg.keyboard.press('Control+Shift+ArrowRight'); pg.keyboard.press('Control+Shift+ArrowRight')
    pg.click('#editor .card[data-bid="m1"] [data-mwc="gl"]'); pg.wait_for_timeout(300); assert term(pg) == 'Das Haus'; save(pg, 'y'); assert ['Das Haus', 0, 'y'] in pg.evaluate(GL) and pg.locator('#pages .ib-ed').count() == 0
    assert not lw.errs, lw.errs

def test_erklaerung_wandert_mit(lw):
    pg = start(lw, B('Das Haus ist alt. Eine Reflektion hilft. Das Haus bleibt.', glossary=[{'term': 'Reflektion', 'n': 0, 'text': 'Nachdenken'}, {'term': 'Haus', 'n': 1, 'text': 'Gebäude'}], gaps=[{'term': 'bleibt', 'n': 0}]))
    opn(pg, 0); pg.keyboard.press('Home'); pg.keyboard.type('Haus und Haus. ')
    pg.evaluate("() => { const n = document.querySelector('.ib-ed div').firstChild, i = n.nodeValue.indexOf('Reflektion') + 5, s = getSelection(); s.collapse(n, i + 1); }"); pg.keyboard.press('Backspace'); pg.keyboard.press('Delete'); pg.keyboard.type('x')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
    assert 'Reflexion' in pg.evaluate(TXT); assert pg.evaluate(GL) == [['Reflexion', 0, 'Nachdenken'], ['Haus', 3, 'Gebäude']], pg.evaluate(GL)
    # dasselbe links in der Karte
    f = '#editor .card[data-bid="m1"] [data-k="text"]'; pg.click(f); pg.keyboard.press('Control+Home'); pg.keyboard.type('Haus? '); pg.wait_for_timeout(500); assert pg.evaluate(GL)[1] == ['Haus', 4, 'Gebäude']
    assert not lw.errs, lw.errs

@pytest.mark.parametrize('paper', ['a5x2', 'buch', 'a4q'])
def test_richtige_stelle_auf_jedem_papier(lw, paper):
    """Früher zählte A5 doppelt jedes Wort zweimal: Die Erklärung landete an einer Stelle, die es nicht gibt."""
    pg = start(lw, B('Das Haus war alt. Die Kommunikationsfähigkeiten waren gut. ' * 60 + '\n\nDas Haus war weit.'), paper)
    w = pg.locator('#pages .mat-body .w[data-t="Haus"]').last; i = int(w.get_attribute('data-i')); w.scroll_into_view_if_needed(); w.dblclick(); pg.wait_for_timeout(500); expl(pg); assert term(pg) == 'Haus'; save(pg, 'Gebäude'); assert pg.locator('#pages .ib-mat').count() == 1; pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    g = pg.evaluate(GL); assert len(g) == 1 and g[0][1] == pg.evaluate("i => [...Array(i).keys()].filter(k => document.querySelector(`#pages .w[data-i='${k}']`).dataset.t === 'Haus').length", i), g
    assert pg.locator('#pages .notes').count() == (2 if paper == 'a5x2' else 1) and pg.locator(f'#pages .w.glw[data-i="{i}"]').count() >= 1
    assert not lw.errs, lw.errs

def test_schalter_ist_weg_vorschlaege_bleiben(lw):
    pg = start(lw); w, b = word(pg, 40); w.hover(); pg.wait_for_timeout(300); assert pg.locator('#pv-tools').is_visible() and pg.locator('[data-pv="gm"], [data-act="gm-on"]').count() == 0
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(300); pg.keyboard.type('glossieren'); pg.wait_for_timeout(300); h = pg.locator('#cmd-ov').inner_text(); assert 'Vorschläge zum Glossieren' in h and 'nacheinander' not in h
    pg.keyboard.press('Enter'); pg.wait_for_timeout(400); S = pg.locator('#pages .glsug'); assert S.count() > 0; S.first.click(); pg.wait_for_timeout(600); assert pg.locator('#gpop').count() == 0
    # beim Schreiben bleiben sie sichtbar
    S.first.dblclick(); pg.wait_for_timeout(300); assert pg.evaluate("CSS.highlights.has('lw-sug') && CSS.highlights.get('lw-sug').size") > 0; expl(pg); assert pg.locator('#gpop').count() == 1; save(pg, 'x'); assert len(pg.evaluate(GL)) == 1
    pg.evaluate("localStorage.removeItem('abw.glsug')"); assert not lw.errs, lw.errs

def test_ziehen_mitten_im_text_fussnote_infokasten(lw):
    pg = start(lw, B('Das Haus war alt. ' * 12, glossary=[{'term': 'Haus', 'n': 0, 'text': 'Gebäude'}])); ids = "() => __S.sheet.blocks.map(b => b.id)"
    w, b = word(pg, 20); x, y = b['x'] + 5, b['y'] + 8; pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y - 40, steps=4); assert pg.locator('.bd-ghost').count() == 1; pg.mouse.move(x, y - 190, steps=8); pg.wait_for_timeout(300); pg.mouse.up(); pg.wait_for_timeout(1300)
    assert pg.evaluate(ids) == ['m1', 'i1', 'k1'] and pg.locator('#pages .ib-ed').count() == 0
    # Fußnote ändern; wer im Material schreibt, kommt mit einem Klick in die Fußnote und zurück
    opn(pg, 5); pg.locator('#pages .notes [data-ib]').click(); pg.wait_for_timeout(200); assert pg.evaluate("document.activeElement.dataset.k") == 'glossary.0.text'
    pg.keyboard.press('End'); pg.keyboard.type(', Bau'); word(pg, 5)[0].click(); pg.wait_for_timeout(300); assert pg.evaluate("document.activeElement.dataset.k") == 'text' and pg.evaluate("getSelection().isCollapsed"); pg.keyboard.press('Escape'); pg.wait_for_timeout(500); assert pg.evaluate(GL)[0][2] == 'Gebäude, Bau' and 'Haus: Gebäude, Bau' in pg.locator('#pages .notes').inner_text()
    r = pg.evaluate("() => { const n = document.querySelector('#pages [data-bid=i1] [data-ib=text]'), t = document.createTreeWalker(n, 4); let q; while (q = t.nextNode()) { const i = q.nodeValue.indexOf('Reflexion'); if (i >= 0) { const r = document.createRange(); r.setStart(q, i); r.setEnd(q, i + 9); const b = r.getBoundingClientRect(); return [b.x + 20, b.y + 6]; } } }")
    pg.mouse.dblclick(*r); pg.wait_for_timeout(400); assert pg.evaluate(SEL) == 'Reflexion'; expl(pg); assert term(pg) == 'Reflexion'; save(pg, 'Nachdenken'); assert pg.evaluate("__S.sheet.blocks[1].glossary") == [{'term': 'Reflexion', 'n': 0, 'text': 'Nachdenken'}] and pg.locator('#pages .info-notes').count() == 1
    assert pg.evaluate("document.activeElement.closest('.blk-info') && getSelection().anchorNode.nodeValue.slice(0, getSelection().anchorOffset)") == 'Eine Reflexion'
    assert not lw.errs, lw.errs

def test_wechsel_zwischen_bausteinen(lw):
    """Aus einem Material auf Seite 2 heraus doppelt in die Aufgabe klicken: Beide Klicks treffen, obwohl die Seite dazwischen neu gesetzt wird."""
    pg = start(lw); opn(pg, 430); pg.keyboard.press('ArrowLeft'); pg.keyboard.type('Neu ' * 30); t = pg.locator('#pages [data-bid="k1"] [data-ib="items.0.text"]'); t.scroll_into_view_if_needed(); b = t.bounding_box()
    pg.mouse.dblclick(b['x'] + 30, b['y'] + 6, delay=20); pg.wait_for_timeout(500); assert pg.evaluate("document.activeElement.dataset.k") == 'items.0.text' and pg.evaluate("getSelection().isCollapsed"); assert abs(pg.locator('#pages .ib-ed').bounding_box()['y'] - b['y']) < 8
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert 'Neu ' in pg.evaluate(TXT)
    # ein einfacher Klick beendet das Schreiben und wählt den anderen Baustein
    opn(pg, 430); t.scroll_into_view_if_needed(); t.click(); pg.wait_for_timeout(600); assert pg.locator('#pages .ib-ed').count() == 0 and pg.evaluate("__S.sel") == 'k1'
    assert not lw.errs, lw.errs

@pytest.mark.parametrize('m', [{'fmt': {'cols': '2'}}, {'form': 'gedicht'}, {'post': {'name': 'A', 'pf': 'x'}}, {'fmt': {'margin': True}}])
def test_formen(lw, m):
    t = 'Der Abend sinkt auf Dächer\nund niemand sieht den Mond\n\nDie Straße schweigt noch schwächer\nals wer hier oben wohnt' if m.get('form') else LG * 5
    pg = start(lw, B(t, **m)); tw = opn(pg, 8); pg.screenshot(path=f"tests/_out/mat_{list(m)[0]}_{list(list(m.values())[0])[0] if isinstance(list(m.values())[0], dict) else 'g'}.png")
    expl(pg); assert term(pg) == tw.strip('.,'); save(pg, 'x'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.locator('#pages .notes').count() == 1 and pg.evaluate(TXT) == t
    assert not lw.errs, lw.errs

def test_volle_vorschau_und_hinweis(lw):
    """In der vollen Vorschau verschiebt der erste Klick nichts, der zweite trifft. Der Hinweis kommt nur, solange man ihn braucht."""
    pg = start(lw); pg.click('#btn-wide'); pg.wait_for_timeout(500); assert pg.evaluate("__S.wide"); b = word(pg, 60)[1]; pg.mouse.click(b['x'] + 4, b['y'] + 6); pg.wait_for_timeout(900)
    assert pg.evaluate("__S.wide") and abs(word(pg, 60)[1]['x'] - b['x']) < 2 and 'doppelt auf den Text klicken' in pg.locator('body').inner_text()
    opn(pg, 60); assert pg.evaluate("__S.wide") and pg.evaluate("localStorage.getItem('abw.dblhint')") == '9'
    assert not lw.errs, lw.errs

def test_tablet_doppeltipp(lw):
    """Tablet: ein Tipp wählt aus und öffnet die Gestaltung, ein Doppeltipp schreibt, ohne dass das Gestaltungsfenster dazwischenkommt."""
    pg = start(lw); pg.set_viewport_size({'width': 1180, 'height': 820}); c = pg.context.new_cdp_session(pg); c.send('Emulation.setTouchEmulationEnabled', {'enabled': True}); c.send('Emulation.setEmulatedMedia', {'features': [{'name': 'hover', 'value': 'none'}, {'name': 'pointer', 'value': 'coarse'}]}); pg.wait_for_timeout(500)
    def tap(x, y): c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}); c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    b = word(pg, 60)[1]; x, y = b['x'] + 6, b['y'] + 7; tap(x, y); pg.wait_for_timeout(900); assert pg.locator('#pages .ib-ed').count() == 0 and pg.evaluate("__S.dz && __S.dz.bid") == 'm1'
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); tap(x, y); pg.wait_for_timeout(90); tap(x, y); pg.wait_for_timeout(900)
    assert pg.locator('#pages .ib-mat').count() == 1 and not pg.evaluate("!!__S.dz") and pg.evaluate(SEL); assert pg.locator('#rt-bar [data-rt="gl"]').is_visible(); assert not lw.errs, lw.errs

def test_handy_nur_in_der_karte(lw):
    pg = start(lw); pg.set_viewport_size({'width': 390, 'height': 800}); pg.wait_for_timeout(500); pg.locator('[data-act="tab"][data-v="preview"]:visible, #mbar [data-mb="preview"]:visible').first.click(); pg.wait_for_timeout(400)
    w = pg.locator('#pages .mat-body .w[data-i="10"]').first; w.click(); pg.wait_for_timeout(700); assert pg.locator('#gpop').count() == 0 and pg.locator('#pages .ib-ed').count() == 0 and pg.locator('#editor .card[data-bid="m1"] [data-k="text"]').is_visible()
    assert not lw.errs, lw.errs
