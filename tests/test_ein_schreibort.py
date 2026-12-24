"""Am Rechner wird auf dem Blatt geschrieben; links stehen die Einstellungen und der Anfang des Textes."""
from conftest import blocks_standard
import pytest

@pytest.fixture
def blatt(lw):
    """Auslieferungszustand: ohne den Schalter „Textfelder zusätzlich links zeigen“, den die übrigen Tests setzen."""
    lw.ctx.add_init_script("if (!localStorage.getItem('tl.test')) localStorage.setItem('abw.textlinks', '0')")
    return lw

WO = "() => { const e = document.activeElement; return [!!e.closest('#pages'), e.dataset.k || '', (__S.sheet.blocks.find(b => b.id === __S.sel) || {}).type || '']; }"
SICHTBAR = "() => [...document.querySelectorAll('#editor .tl')].filter(n => getComputedStyle(n).display !== 'none' && n.closest('.card:not(.closed)')).map(n => n.dataset.tl)"
AKT = "__S.sheet.blocks.find(b => b.id === __S.sel)"

def neu(pg, q):
    pg.click('#editor [data-act="bk-open"]'); pg.fill('[data-bkq]', q); pg.wait_for_timeout(200); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)

def test_neuer_baustein_ist_auf_dem_blatt_offen(blatt):
    pg = blatt.open(); blatt.setup(pg, blocks_standard()); assert pg.evaluate(SICHTBAR) == []
    for q, typ, k, t in [('material', 'material', 'text', 'Hallo Welt'), ('gedicht', 'material', 'text', 'Erster Vers'), ('infokasten', 'info', 'text', 'Merksatz'), ('zitat', 'quote', 'text', 'Ein Zitat'), ('überschrift', 'heading', 'text', 'Vertiefung'), ('absatz', 'text', 'text', 'Ein Absatz')]:
        neu(pg, q); assert pg.evaluate(WO) == [True, k, typ], q
        pg.keyboard.type(t); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.evaluate(AKT + '.text') == t; assert t in pg.inner_text('#editor .card:not(.closed) .tl-go')
    neu(pg, 'tabelle'); assert pg.evaluate(WO) == [True, 'rows.0.0', 'table']; pg.keyboard.type('Zelle'); pg.keyboard.press('Tab'); pg.keyboard.type('zwei'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.evaluate(AKT + '.rows[0].slice(0, 2)') == ['Zelle', 'zwei']
    # Zeilen, Spalten und Breiten gibt es nur einmal: über der Tabelle auf dem Blatt
    assert pg.locator('#editor .card:not(.closed) [data-act="row-add"]').is_hidden(); pg.click('#editor .card:not(.closed) .tl-go >> visible=true'); pg.wait_for_timeout(400); n = pg.evaluate(AKT + '.rows.length'); pg.click('#tb-bar [data-tb="row+"]'); pg.wait_for_timeout(400); assert pg.evaluate(AKT + '.rows.length') == n + 1; pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    # Was nicht auf dem Blatt geschrieben werden kann, bleibt links
    neu(pg, 'zuordnen'); assert pg.evaluate(WO)[0] is False and pg.locator('#editor .card:not(.closed) [data-k="pairs.0.a"]').is_visible()

def test_aufgaben_auf_dem_blatt_einstellungen_links(blatt):
    pg = blatt.open(); blatt.setup(pg, blocks_standard()); neu(pg, 'aufgaben'); assert pg.evaluate(WO) == [True, 'items.0.text', 'tasks']
    pg.keyboard.type('Analysieren Sie den Text.'); pg.wait_for_timeout(300); K = '#editor .card:not(.closed) '
    assert pg.inner_text(K + '.task-ed .tl-go').strip() == 'Analysieren Sie den Text.'
    # Sozialform und Rakete stehen links bereit, auch während geschrieben wird
    pg.click(K + '[data-act="soz"][data-v="pa"]'); pg.wait_for_timeout(400); pg.click(K + '[data-act="it-rk"]'); pg.wait_for_timeout(400); it = pg.evaluate(AKT + '.items[0]'); assert it['soz'] == 'pa' and it['rk'] and it['text'] == 'Analysieren Sie den Text.'
    pg.click(K + '[data-act="task-add"]'); pg.wait_for_timeout(500); assert pg.evaluate(WO)[:2] == [True, 'items.1.text']; pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    # Operator einsetzen öffnet die Aufgabe auf dem Blatt, die Auslassung ist markiert
    pg.select_option(K + '.task-ed:not(.zu) [data-act="op"]', 'erläutern'); pg.wait_for_timeout(600); assert pg.evaluate(WO)[:2] == [True, 'items.1.text'] and pg.evaluate("getSelection().toString()") == '…'
    pg.keyboard.type('die Metapher.'); pg.wait_for_timeout(200); pg.keyboard.press('Escape'); pg.wait_for_timeout(400); assert pg.evaluate(AKT + '.items[1].text') == 'Erläutern Sie die Metapher.'; assert pg.locator('#rt-bar').is_hidden()

def test_material_links_ohne_textfeld(blatt):
    pg = blatt.open(); blatt.setup(pg, blocks_standard()); pg.click('#editor .card[data-bid="m1"] .card-h'); pg.wait_for_timeout(400); K = '#editor .card[data-bid="m1"] '
    assert pg.evaluate(SICHTBAR) == [] and 'Wörter' in pg.inner_text(K + '.tl-go'); assert pg.locator(K + '[data-k="title"]').is_visible() and pg.locator(K + '[data-k="source"]').is_visible()
    pg.click(K + '.tl-go'); pg.wait_for_timeout(500); assert pg.evaluate(WO)[:2] == [True, 'text']; pg.keyboard.type('Neu. '); pg.wait_for_timeout(300); assert pg.evaluate("__S.sheet.blocks.find(b => b.id === 'm1').text").startswith('Neu. Das Thema') and pg.inner_text(K + '.tl-go').strip().startswith('Neu.')
    # Zwischenüberschrift an der Schreibmarke, der Knopf steht links
    pg.click(K + '[data-act="mat-h"]'); pg.wait_for_timeout(400); assert pg.evaluate(WO)[:2] == [True, 'text']; pg.keyboard.type('Anfang'); pg.wait_for_timeout(300); assert pg.evaluate("__S.sheet.blocks.find(b => b.id === 'm1').text").startswith('## Anfang')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    # Markiertes Wort auf dem Blatt, „+ Worterklärung“ links
    pg.click(K + '.tl-go'); pg.wait_for_timeout(400); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Control+Shift+ArrowRight'); pg.wait_for_timeout(200); w = pg.evaluate("getSelection().toString().trim()"); assert w
    pg.click(K + '[data-act="gl-add"]'); pg.wait_for_timeout(500); assert w in pg.inner_text('#gl-root')

def test_feld_kommt_zurueck_wo_es_gebraucht_wird(blatt):
    pg = blatt.open(); blatt.setup(pg, blocks_standard()); pg.click('#editor .card[data-bid="k1"] .card-h'); pg.wait_for_timeout(400); assert pg.evaluate(SICHTBAR) == []
    # Nur auf der Folie: Der Auftrag steht nicht auf dem Blatt, also links
    pg.evaluate("__S.sheet.blocks.find(b => b.id === 'k1').items[0].fo = true; __RE(); __RP()"); pg.wait_for_timeout(500); assert pg.evaluate(SICHTBAR) == ['items.0.text']
    # Schmaler Bildschirm: wie bisher in den Karten
    pg.set_viewport_size({'width': 420, 'height': 860}); pg.wait_for_timeout(500); assert pg.evaluate("document.body.classList.contains('auf-blatt')") is False
    pg.set_viewport_size({'width': 1440, 'height': 900}); pg.wait_for_timeout(500); assert pg.evaluate("document.body.classList.contains('auf-blatt')") is True
    # Auf Wunsch immer, und zwar gemerkt
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(300); pg.keyboard.type('Textfelder auch links'); pg.wait_for_timeout(300); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
    assert pg.evaluate("localStorage.getItem('abw.textlinks')") == '1' and 'text' in pg.evaluate("() => [...document.querySelectorAll('#editor .tl')].filter(n => getComputedStyle(n).display !== 'none').map(n => n.dataset.tl)")

def test_leere_aufgabe_unter_noch_offen(blatt):
    B = blocks_standard(); B[4]['items'][0]['text'] = ''
    pg = blatt.open(); blatt.setup(pg, B); pg.locator('#editor .pfx [data-act="ol-go"]', has_text='leer').first.click(); pg.wait_for_timeout(600); assert pg.evaluate(WO)[:2] == [True, 'items.0.text']

def test_einfuegen_aus_dem_netz_auf_dem_blatt(blatt):
    pg = blatt.open(); blatt.setup(pg, blocks_standard()); neu(pg, 'material')
    pg.evaluate("""(() => { const f = document.activeElement, dt = new DataTransfer(); dt.setData('text/html', '<p>fand im <a href="https://bpb.de/x" style="text-decoration: underline">NS-Regime</a> rasche <u>echte</u> Verbreitung.</p><p>Zweiter Absatz.</p>'); dt.setData('text/plain', 'fand im NS-Regime rasche echte Verbreitung.');
      f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"""); pg.wait_for_timeout(600); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    t = pg.evaluate(AKT + '.text'); assert t.startswith('fand im NS-Regime rasche ++echte++ Verbreitung.') and t.endswith('Zweiter Absatz.'), t; assert 'NS-Regime' in pg.inner_text('#pages')
