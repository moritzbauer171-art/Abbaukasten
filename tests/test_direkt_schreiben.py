"""Direkt auf dem Blatt schreiben und Aufgaben schneller anlegen (Enter, Liste einfügen, Kürzel „EA 10“)."""
import pytest
ITEMS = "() => __S.sheet.blocks.find(b => b.type === 'tasks').items.map(i => [i.text, i.soz || '', i.min || ''])"
PASTE = """([sel, text, html]) => { const el = document.querySelector(sel); const d = new DataTransfer(); d.setData('text/plain', text); if (html) d.setData('text/html', html); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }"""
def start(lw):
    pg = lw.open(viewport={'width': 1440, 'height': 900}); lw.new_lesson(pg); pg.wait_for_timeout(500); return pg
def click(pg, k, bt=''):
    pg.locator(f'#pages {bt} [data-ib="{k}"]').first.dblclick(); pg.wait_for_timeout(300); assert pg.locator('#pages .ib-ed').count() == 1

def test_titel_und_aufgaben(lw):
    pg = start(lw)
    click(pg, 'title', '.blk-head'); pg.keyboard.type('Nähe und Distanz')
    assert pg.input_value('#editor [data-bid="meta"] [data-k="title"]') == 'Nähe und Distanz'
    # Doppelklick auf eine andere Stelle, während noch geschrieben wird
    click(pg, 'items.0.text'); assert pg.evaluate("document.activeElement.dataset.k") == 'items.0.text'
    assert pg.locator('#pages h1').inner_text() == 'Nähe und Distanz'
    pg.keyboard.type('Analysieren Sie den Chat. EA 10'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    pg.keyboard.type('Beurteilen Sie die Wirkung.'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    assert pg.locator('#pages .task').count() == 3
    pg.screenshot(path='tests/_out/direkt.png')
    pg.mouse.click(1000, 800); pg.wait_for_timeout(600)
    assert pg.evaluate(ITEMS) == [['Analysieren Sie den Chat.', 'ea', '10'], ['Beurteilen Sie die Wirkung.', '', '']]
    assert pg.locator('#pages .ib-ed').count() == 0 and pg.locator('#pages .task').count() == 2
    assert not lw.errs, lw.errs

def test_zeilen_aufzaehlung_ruecktaste_esc(lw):
    pg = start(lw); click(pg, 'items.0.text')
    pg.keyboard.type('Untersuchen Sie:'); pg.keyboard.press('Enter'); pg.keyboard.type('- Sprache'); pg.keyboard.press('Enter'); pg.keyboard.type('Aufbau')
    pg.keyboard.press('Enter'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    assert pg.locator('#pages .task').count() == 2
    assert pg.evaluate(ITEMS)[0][0] == 'Untersuchen Sie:\n- Sprache\n- Aufbau', pg.evaluate(ITEMS)
    pg.keyboard.press('Backspace'); pg.wait_for_timeout(300)
    assert len(pg.evaluate(ITEMS)) == 1 and pg.evaluate("document.activeElement.classList.contains('ib-ed')")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    assert pg.locator('#pages .ib-ed').count() == 0
    assert not lw.errs, lw.errs

@pytest.mark.parametrize('wo', ['blatt', 'karte'])
def test_liste_einfuegen(lw, wo):
    pg = start(lw)
    if wo == 'blatt': click(pg, 'items.0.text'); sel = '#pages .ib-ed'
    else:
        click(pg, 'items.0.text'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        sel = '#editor [data-k="items.0.text"]'; pg.click(sel)
    pg.evaluate(PASTE, [sel, '1. Fassen Sie den Text zusammen. (EA, 15 Min.)\n2. Vergleichen Sie:\na) Ort\nb) Zeit\n3. Nehmen Sie Stellung. PA', ''])
    pg.wait_for_timeout(500)
    assert pg.evaluate(ITEMS) == [['Fassen Sie den Text zusammen.', 'ea', '15'], ['Vergleichen Sie:\na) Ort\nb) Zeit', '', ''], ['Nehmen Sie Stellung.', 'pa', '']]
    assert not lw.errs, lw.errs

def test_word_liste_operatoren_und_fliesstext(lw):
    pg = start(lw); click(pg, 'items.0.text')
    pg.evaluate(PASTE, ['#pages .ib-ed', 'x', '<ol><li>Analysieren Sie M1.</li><li>Erläutern Sie Z. 3.</li></ol>']); pg.wait_for_timeout(400)
    assert [x[0] for x in pg.evaluate(ITEMS)] == ['Analysieren Sie M1.', 'Erläutern Sie Z. 3.']
    pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    pg.evaluate(PASTE, ['#pages .ib-ed', 'Lies den Text.\nDas ist nur ein Hinweis dazu.', '']); pg.wait_for_timeout(400)
    assert len(pg.evaluate(ITEMS)) == 3
    assert not lw.errs, lw.errs

def test_karte_enter_und_kuerzel(lw):
    pg = start(lw); click(pg, 'items.0.text'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.click('#editor [data-k="items.0.text"]'); pg.keyboard.type('Vergleichen Sie PA und GA'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    pg.keyboard.type('Diskutieren Sie. GA 20'); pg.locator('#editor [data-act="task-add"]').click(); pg.wait_for_timeout(600)
    r = pg.evaluate(ITEMS); assert r[:2] == [['Vergleichen Sie PA und GA', '', ''], ['Diskutieren Sie.', 'ga', '20']] and len(r) == 3, r
    assert not lw.errs, lw.errs

def test_infokasten_mit_fussnoten_und_rueckgaengig(lw):
    pg = start(lw)
    lw.setup(pg, [{'id': 'i1', 'type': 'info', 'kind': 'Merke', 'title': 'Distanz', 'text': 'Eine Reflexion ist geplant.', 'glossary': [{'term': 'Reflexion', 'text': 'Nachdenken'}]}, {'id': 'h1', 'type': 'heading', 'text': 'Vertiefung'}])
    click(pg, 'text', '.blk-info'); assert pg.locator('#pages .ib-ed').inner_text().strip() == 'Eine Reflexion ist geplant.'
    pg.keyboard.press('End'); pg.keyboard.type(' Punkt.'); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    assert pg.evaluate("__S.sheet.blocks[0].text") == 'Eine Reflexion ist geplant. Punkt.' and pg.locator('#pages .info-notes').count() == 1
    click(pg, 'text', '.blk-h'); pg.keyboard.press('End'); pg.keyboard.type('!'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    assert pg.locator('#pages .blk-h h2').inner_text() == 'Vertiefung!'
    pg.locator('.bar [data-act="undo"]').first.click(); pg.wait_for_timeout(500)
    assert pg.locator('#pages .blk-h h2').inner_text() == 'Vertiefung'
    # ohne Änderung bleibt alles, wie es war
    a = pg.inner_html('#pages .blk-info'); click(pg, 'text', '.blk-info'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    assert pg.inner_html('#pages .blk-info') == a
    assert not lw.errs, lw.errs

def test_klick_waehlt_nur_aus(lw):
    """Ein Klick auf eine Aufgabe wählt aus und öffnet die Karte; erst der Doppelklick schreibt. Danach genügt in derselben Liste ein Klick."""
    pg = start(lw); lw.setup(pg, [{'id': 'k1', 'type': 'tasks', 'items': [{'text': 'Analysieren Sie M1.', 'tag': ''}, {'text': 'Beurteilen Sie die Wirkung.', 'tag': ''}]}, {'id': 'h1', 'type': 'heading', 'text': 'Vertiefung'}])
    A = pg.locator('#pages [data-ib="items.0.text"]'); Z = pg.locator('#pages [data-ib="items.1.text"]'); K = "() => document.activeElement.classList.contains('ib-ed') && document.activeElement.dataset.k"
    A.click(); pg.wait_for_timeout(700); assert pg.locator('#pages .ib-ed').count() == 0 and pg.evaluate("__S.sel") == 'k1' and pg.locator('#editor .card[data-bid="k1"] [data-k="items.0.text"]').is_visible()
    pg.keyboard.type('weg'); assert pg.evaluate(ITEMS)[0][0] == 'Analysieren Sie M1.'
    b = A.bounding_box(); pg.mouse.dblclick(b['x'] + b['width'] / 2, b['y'] + 6); pg.wait_for_timeout(300); assert pg.evaluate(K) == 'items.0.text' and pg.evaluate("getSelection().isCollapsed")
    pg.keyboard.press('End'); pg.keyboard.type(' Genau.'); Z.click(); pg.wait_for_timeout(300); assert pg.evaluate(K) == 'items.1.text'
    pg.locator('#pages [data-bid="h1"] [data-ib]').click(); pg.wait_for_timeout(700); assert pg.locator('#pages .ib-ed').count() == 0 and pg.evaluate("__S.sel") == 'h1'
    assert [x[0] for x in pg.evaluate(ITEMS)] == ['Analysieren Sie M1. Genau.', 'Beurteilen Sie die Wirkung.']; assert not lw.errs, lw.errs
