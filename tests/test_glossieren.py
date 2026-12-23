"""Schreiben, Glossieren und Verschieben greifen ineinander: Klick schreibt, Doppelklick erklärt, Ziehen verschiebt."""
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
def word(pg, i, nth=0):
    w = pg.locator(f'#pages .mat-body .w[data-i="{i}"]').nth(nth); w.scroll_into_view_if_needed(); pg.wait_for_timeout(100); return w, w.bounding_box()
def term(pg): return ' '.join(pg.locator('#gpop .gl-ph b').inner_text().split())
def save(pg, t): pg.fill('#gl-text', t); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)

def test_klick_schreibt_und_nichts_springt(lw):
    pg = start(lw)
    for i in (60, 420):
        w, b = word(pg, i); t = w.get_attribute('data-t'); pg.mouse.click(b['x'] + 1, b['y'] + b['height'] / 2); pg.wait_for_timeout(300)
        r = pg.evaluate("() => { const s = getSelection(), q = s.getRangeAt(0).getBoundingClientRect(); return [s.anchorNode.nodeValue.slice(s.anchorOffset), q.top]; }")
        assert t[1:] in r[0][:len(t) + 1] or r[0].startswith(t), (t, r); assert abs(r[1] - b['y']) < 4, (r, b)
        assert pg.locator('#gpop').count() == 0
        pg.keyboard.type('ZZ'); pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
        assert 'ZZ' in pg.locator(f'#pages .mat-body .w[data-i="{i}"]').first.get_attribute('data-t'); assert abs(word(pg, i)[1]['y'] - b['y']) < 6
        assert 'ZZ' in pg.evaluate(TXT)
    # ohne Änderung wieder hinaus: alles wie vorher
    h = pg.inner_html('#pages'); w, b = word(pg, 420); st = pg.evaluate("document.querySelector('#preview-scroll').scrollTop"); w.click(); pg.wait_for_timeout(200); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    assert pg.inner_html('#pages') == h and abs(pg.evaluate("document.querySelector('#preview-scroll').scrollTop") - st) < 4
    assert not lw.errs, lw.errs

def test_doppelklick_und_phrase(lw):
    pg = start(lw); w, b = word(pg, 60); t = w.get_attribute('data-t').strip('.,'); w.dblclick(); pg.wait_for_timeout(400)
    assert term(pg) == t; assert pg.locator('#pages .glpick').count() >= 1; save(pg, 'eins')
    assert pg.evaluate(GL)[0][0] == t and pg.locator('#pages .notes').count() == 1 and pg.locator('#pages .ib-ed').count() == 0
    # doppelt klicken und weiterziehen = Phrase
    x, a = word(pg, 32); y, c = word(pg, 34); pg.mouse.move(a['x'] + 5, a['y'] + 8); pg.mouse.down(); pg.mouse.up(); pg.mouse.down(click_count=2); pg.mouse.move(c['x'] + c['width'] - 3, c['y'] + 8, steps=6); pg.mouse.up(click_count=2); pg.wait_for_timeout(400)
    ph = term(pg); assert ph == ' '.join(pg.evaluate("[32,33,34].map(i => document.querySelector(`#pages .w[data-i='${i}']`).dataset.t).join(' ')").split()).strip('.,'), ph
    save(pg, 'zwei'); assert [ph, 'zwei'] in [[g[0], g[2]] for g in pg.evaluate(GL)]
    # erklärtes Wort: ein Klick öffnet die Erklärung, auch mitten in der Phrase
    word(pg, 33)[0].click(); pg.wait_for_timeout(300); assert term(pg) == ph and pg.input_value('#gl-text') == 'zwei'; pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    assert not lw.errs, lw.errs

def test_nachbarwort_dazu_und_weg(lw):
    pg = start(lw, B('Er gibt zu **Protokoll**, dass es ==so== war.\n\nNeuer Absatz.')); word(pg, 3)[0].dblclick(); pg.wait_for_timeout(300); assert term(pg) == 'Protokoll'
    pg.click('#gpop [data-d="l+"]'); assert term(pg) == 'zu Protokoll'; pg.click('#gpop [data-d="l+"]'); assert term(pg) == 'gibt zu Protokoll' and pg.locator('#pages .glpick').count() == 3
    pg.click('#gpop [data-d="r+"]'); assert term(pg) == 'gibt zu Protokoll, dass'; pg.click('#gpop [data-d="r-"]'); assert term(pg) == 'gibt zu Protokoll'
    save(pg, 'sagt offiziell aus'); assert pg.evaluate(GL) == [['gibt zu Protokoll', 0, 'sagt offiziell aus']] and pg.locator('#pages .notes').inner_text().strip() == '1 gibt zu Protokoll: sagt offiziell aus'
    # nachträglich erweitern ändert dieselbe Erklärung
    word(pg, 2)[0].click(); pg.wait_for_timeout(300); pg.click('#gpop [data-d="l+"]'); pg.click('#gpop [type="submit"]'); pg.wait_for_timeout(500); assert pg.evaluate(GL) == [['Er gibt zu Protokoll', 0, 'sagt offiziell aus']]
    assert not lw.errs, lw.errs

def test_markieren_erklaeren_luecke(lw):
    pg = start(lw, B('Das Haus war alt und das Haus war leer. Das Haus steht.')); w, b = word(pg, 6); w.click(); pg.wait_for_timeout(700)
    _ = pg.evaluate("() => { const e = document.querySelector('.ib-ed'), n = e.querySelector('div').firstChild, i = n.nodeValue.indexOf('Haus war leer'), r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 13); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }"); pg.wait_for_timeout(200)
    assert pg.locator('#rt-bar [data-rt="gl"]').is_visible(); pg.click('#rt-bar [data-rt="gl"]'); pg.wait_for_timeout(400); assert term(pg) == 'Haus war leer'; save(pg, 'x'); assert pg.evaluate(GL) == [['Haus war leer', 0, 'x']]
    word(pg, 11)[0].click(); pg.wait_for_timeout(700); pg.keyboard.press('End'); pg.keyboard.press('Control+Shift+ArrowLeft'); pg.keyboard.press('Control+Shift+ArrowLeft'); pg.wait_for_timeout(200); pg.click('#rt-bar [data-rt="lk"]'); pg.wait_for_timeout(500)
    assert [g['term'] for g in pg.evaluate("__S.sheet.blocks[1].gaps")] == ['steht'] and pg.locator('#pages .gapb').count() == 1
    assert not lw.errs, lw.errs

def test_erklaerung_wandert_mit(lw):
    pg = start(lw, B('Das Haus ist alt. Eine Reflektion hilft. Das Haus bleibt.', glossary=[{'term': 'Reflektion', 'n': 0, 'text': 'Nachdenken'}, {'term': 'Haus', 'n': 1, 'text': 'Gebäude'}], gaps=[{'term': 'bleibt', 'n': 0}]))
    word(pg, 0)[0].click(position={'x': 1, 'y': 6}); pg.wait_for_timeout(700); pg.keyboard.press('Home'); pg.keyboard.type('Haus und Haus. ')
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
    w = pg.locator('#pages .mat-body .w[data-t="Haus"]').last; i = int(w.get_attribute('data-i')); w.scroll_into_view_if_needed(); w.dblclick(); pg.wait_for_timeout(500); assert term(pg) == 'Haus'; save(pg, 'Gebäude')
    g = pg.evaluate(GL); assert len(g) == 1 and g[0][1] == pg.evaluate("i => [...Array(i).keys()].filter(k => document.querySelector(`#pages .w[data-i='${k}']`).dataset.t === 'Haus').length", i), g
    assert pg.locator('#pages .notes').count() == (2 if paper == 'a5x2' else 1) and pg.locator(f'#pages .w.glw[data-i="{i}"]').count() >= 1
    assert not lw.errs, lw.errs

def test_schalter_glossieren(lw):
    pg = start(lw); w, b = word(pg, 40); w.hover(); pg.wait_for_timeout(300); pg.click('#pv-tools [data-pv="gm"]'); pg.wait_for_timeout(200); assert pg.locator('#gm-bar').is_visible()
    word(pg, 40)[0].click(); pg.wait_for_timeout(300); assert pg.locator('#pages .ib-ed').count() == 0 and pg.locator('#gpop').count() == 1; pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    a, c = word(pg, 42)[1], word(pg, 44)[1]; pg.mouse.move(a['x'] + 3, a['y'] + 8); pg.mouse.down(); pg.mouse.move(c['x'] + c['width'] - 2, c['y'] + 8, steps=8); pg.mouse.up(); pg.wait_for_timeout(300)
    assert len(term(pg).split()) == 3 and pg.locator('.bd-ghost').count() == 0
    pg.fill('#gl-text', 'x'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500); assert len(pg.evaluate(GL)) == 1
    if pg.locator('#pages .glsug').count():
        assert pg.locator('#gpop').count() == 1; t = term(pg); pg.click('#gpop [data-act="gl-skip"]'); pg.wait_for_timeout(300); assert pg.locator('#gpop').count() == 0 or term(pg) != t
    for _ in range(3):
        if pg.locator('#gm-bar').is_visible(): pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    assert not pg.locator('#gm-bar').is_visible() and pg.locator('#pages .glsug').count() == 0
    word(pg, 50)[0].click(); pg.wait_for_timeout(200); assert pg.locator('#pages .ib-ed').count() == 1
    assert not lw.errs, lw.errs

def test_ziehen_mitten_im_text_fussnote_infokasten(lw):
    pg = start(lw, B('Das Haus war alt. ' * 12, glossary=[{'term': 'Haus', 'n': 0, 'text': 'Gebäude'}])); ids = "() => __S.sheet.blocks.map(b => b.id)"
    w, b = word(pg, 20); x, y = b['x'] + 5, b['y'] + 8; pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y - 40, steps=4); assert pg.locator('.bd-ghost').count() == 1; pg.mouse.move(x, y - 190, steps=8); pg.wait_for_timeout(300); pg.mouse.up(); pg.wait_for_timeout(1300)
    assert pg.evaluate(ids) == ['m1', 'i1', 'k1'] and pg.locator('#pages .ib-ed').count() == 0
    pg.locator('#pages .notes [data-ib]').click(); pg.wait_for_timeout(200); pg.keyboard.press('End'); pg.keyboard.type(', Bau'); pg.keyboard.press('Escape'); pg.wait_for_timeout(500); assert pg.evaluate(GL)[0][2] == 'Gebäude, Bau' and 'Haus: Gebäude, Bau' in pg.locator('#pages .notes').inner_text()
    r = pg.evaluate("() => { const n = document.querySelector('#pages [data-bid=i1] [data-ib=text]'), t = document.createTreeWalker(n, 4); let q; while (q = t.nextNode()) { const i = q.nodeValue.indexOf('Reflexion'); if (i >= 0) { const r = document.createRange(); r.setStart(q, i); r.setEnd(q, i + 9); const b = r.getBoundingClientRect(); return [b.x + 20, b.y + 6]; } } }")
    pg.mouse.dblclick(*r); pg.wait_for_timeout(400); assert term(pg) == 'Reflexion'; save(pg, 'Nachdenken'); assert pg.evaluate("__S.sheet.blocks[1].glossary") == [{'term': 'Reflexion', 'n': 0, 'text': 'Nachdenken'}] and pg.locator('#pages .info-notes').count() == 1
    assert not lw.errs, lw.errs

def test_wechsel_zwischen_bausteinen(lw):
    """Aus einem Material auf Seite 2 heraus direkt in die Aufgabe klicken: Der Klick trifft, obwohl die Seite neu gesetzt wird."""
    pg = start(lw); word(pg, 430)[0].click(); pg.wait_for_timeout(300); pg.keyboard.type('Neu '); t = pg.locator('#pages [data-bid="k1"] [data-ib="items.0.text"]'); t.scroll_into_view_if_needed(); b = t.bounding_box()
    pg.mouse.click(b['x'] + 30, b['y'] + 6); pg.wait_for_timeout(500); assert pg.evaluate("document.activeElement.dataset.k") == 'items.0.text'; assert abs(pg.locator('#pages .ib-ed').bounding_box()['y'] - b['y']) < 8
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert 'Neu ' in pg.evaluate(TXT); assert not lw.errs, lw.errs

@pytest.mark.parametrize('m', [{'fmt': {'cols': '2'}}, {'form': 'gedicht'}, {'post': {'name': 'A', 'pf': 'x'}}, {'fmt': {'margin': True}}])
def test_formen(lw, m):
    t = 'Der Abend sinkt auf Dächer\nund niemand sieht den Mond\n\nDie Straße schweigt noch schwächer\nals wer hier oben wohnt' if m.get('form') else LG * 5
    pg = start(lw, B(t, **m)); w, b = word(pg, 8); tw = w.get_attribute('data-t'); w.click(); pg.wait_for_timeout(300); assert pg.locator('#pages .ib-mat').count() == 1; pg.screenshot(path=f"tests/_out/mat_{list(m)[0]}_{list(list(m.values())[0])[0] if isinstance(list(m.values())[0], dict) else 'g'}.png")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); word(pg, 8)[0].dblclick(); pg.wait_for_timeout(300); assert term(pg) == tw.strip('.,'); save(pg, 'x'); assert pg.locator('#pages .notes').count() == 1 and pg.evaluate(TXT) == t
    assert not lw.errs, lw.errs
