"""Folien wie in PowerPoint: Layouts, Text gestalten, mehrere Folien, kopieren, Raster, Bilder und Tabellen auf der Folie."""
import base64, io, re, zipfile
from PIL import Image
from conftest import OUT

T4 = 'Der Laden schließt.\nDie Nachbarn sind traurig.\nEin Handyladen zieht ein.\nDie Straße verändert sich.'
def step(i, **x): return {'id': i, 'type': 'step', 'pp': True, 'title': i, 'head': 'Folie ' + i, 'text': 'Text ' + i, 'quote': '', 'author': '', 'src': '', 'cap': '', 'link': '', 'note': '', 'eh': '', 'media': '', 'fol': 'text', **x}
L1 = [step('s1', head='Was fällt auf?', text=T4, ph='ein', min=5), {'id': 't1', 'type': 'tasks', 'items': [{'text': 'Beschreiben Sie die Lage.', 'soz': 'ea'}, {'text': 'Vergleichen Sie.', 'soz': 'pa'}]}, {'id': 'tb1', 'type': 'table', 'title': 'Übersicht', 'cols': ['Figur', 'Haltung'], 'rows': [['Alma', 'traurig'], ['Jens', 'neugierig']], 'pres': True}]
L5 = [step('s1', ph='ein'), step('s2', ph='ein'), step('s3', ph='era'), {'id': 't1', 'type': 'tasks', 'items': [{'text': 'Beschreiben Sie die Lage.', 'soz': 'ea'}]}, step('s4', ph='era'), step('s5', ph='era')]
IDS = "__S.sheet.blocks.map(b => b.id).join()"
B = lambda pg, i='s1': pg.evaluate("i => __S.sheet.blocks.find(b => b.id === i)", i)
SEL = "[...document.querySelectorAll('#pp-strip .pp-th')].map((n, i) => n.classList.contains('mk') || n.classList.contains('on') ? i : -1).filter(i => i >= 0).join()"
PASTE = "([t, h]) => { const d = new DataTransfer(); d.setData('text/plain', t); if (h) d.setData('text/html', h); (document.activeElement || document.body).dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }"
ABLAGE = """n => { const d = new DataTransfer(); return Promise.all(Array.from({ length: n }, (_, i) => new Promise(r => { const c = document.createElement('canvas'); c.width = 600 + i * 10; c.height = 400; const g = c.getContext('2d'); g.fillStyle = ['#C96', '#69C', '#6A6'][i % 3]; g.fillRect(0, 0, 900, 400); c.toBlob(b => { d.items.add(new File([b], i + '.png', { type: 'image/png' })); r(); }); }))).then(() => {
  const q = document.querySelector('.pp-big'), b = q.getBoundingClientRect(), o = { dataTransfer: d, bubbles: true, cancelable: true, clientX: b.left + 200, clientY: b.top + 200 }; q.dispatchEvent(new DragEvent('dragenter', o)); q.dispatchEvent(new DragEvent('dragover', o)); q.dispatchEvent(new DragEvent('drop', o)); }); }"""

def ed(lw, bl, i=1, vp=(1366, 768)):
    pg = lw.open(viewport={'width': vp[0], 'height': vp[1]}); lw.new_lesson(pg); lw.setup(pg, bl); pg.evaluate("__SV()"); pg.wait_for_timeout(300)
    pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(700); pg.locator('.pp-th').nth(i).click(); pg.wait_for_timeout(400); return pg
def lay(pg, k): pg.click('[data-pv="pp-layout"]'); pg.click(f'#pp-gal [data-ppk="{k}"]'); pg.wait_for_timeout(400)
def dbl(pg, sel, n=0, dx=30): b = pg.locator(sel).nth(n).bounding_box(); pg.mouse.dblclick(b['x'] + dx, b['y'] + 14); pg.wait_for_timeout(300)
def fb(pg, k): pg.click(f'#fe-bar [data-fb="{k}"]'); pg.wait_for_timeout(100)
def fp(pg, p, v): pg.click(f'#fe-bar [data-fp="{p}"][data-v="{v}"]'); pg.wait_for_timeout(200)
def jpg(c, w=900, h=600): b = io.BytesIO(); Image.new('RGB', (w, h), c).save(b, 'JPEG'); return {'src': 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), 'w': w, 'h': h}
th = lambda pg, i: pg.locator('#pp-strip .pp-th').nth(i)

def test_layout_wechseln_nimmt_den_inhalt_mit(lw):
    pg = ed(lw, L1); lay(pg, 'zwei'); b = B(pg); assert (b['text'].count('\n'), b['text2'].count('\n')) == (1, 1) and pg.locator('.pp-big .pr-sp').count() == 2
    lay(pg, 'tab'); b = B(pg); assert [r[0] for r in b['tab']['rows']] == T4.split('\n') and not b['text']; lay(pg, 'zitat'); assert B(pg)['quote'] == T4
    lay(pg, 'bild'); assert 'nicht zu sehen' in pg.locator('.toast').inner_text() and B(pg)['text'] == T4 and B(pg)['cap'] == 'Was fällt auf?'
    # Zurück: genau wie vorher
    lay(pg, 'text'); b = B(pg); assert b['text'] == T4 and b['head'] == 'Was fällt auf?' and not b.get('text2') and not b.get('tab')
    # Von Hand Geändertes zieht mit: Köpfe werden zu fetten Zeilen und wieder zu Köpfen
    pg.evaluate("Object.assign(__S.sheet.blocks[0], { fol: 'vgl', sa: 'Pro', sb: 'Contra', text: 'mehr Kunden', text2: 'höhere Mieten' }); __RE(); __RP()"); pg.wait_for_timeout(400); lay(pg, 'zwei'); assert B(pg)['text'] == '**Pro**\nmehr Kunden'
    lay(pg, 'tab'); assert B(pg)['tab'] == {'cols': ['Pro', 'Contra'], 'rows': [['mehr Kunden', 'höhere Mieten']]}; pg.keyboard.press('Control+z'); pg.wait_for_timeout(400); assert B(pg)['fol'] == 'zwei'

def test_layout_fuer_folien_vom_blatt(lw):
    pg = ed(lw, L1, 2); pg.click('[data-pv="pp-layout"]'); assert 'eigenständig' in pg.locator('#pp-gal').inner_text(); pg.keyboard.press('Escape'); assert pg.locator('#pp-gal').count() == 0; lay(pg, 'zwei')
    n = pg.evaluate("__S.sheet.blocks[2]"); assert n['fol'] == 'zwei' and n['text'].startswith('1. Beschreiben') and n['text2'].startswith('2. Vergleichen') and B(pg, 't1')['items'][0]['text'] == 'Beschreiben Sie die Lage.' and pg.evaluate("__S.sheet.meta.presOff.join()") == 't1:0,t1:1'
    # Eine Tabelle vom Blatt lässt sich jetzt auch lösen
    pg.locator('.pp-th').nth(3).click(); pg.wait_for_timeout(300); pg.click('#pp-side [data-act="pp-unlink"]'); pg.wait_for_timeout(400); n = [b for b in pg.evaluate("__S.sheet.blocks") if b.get('fol') == 'tab']; assert n[0]['tab']['rows'][1] == ['Jens', 'neugierig'] and n[0]['head'] == 'Übersicht'

def test_neue_folien_mit_layout(lw):
    pg = ed(lw, L1)
    for k, soll in (('zwei', ['Titel', 'links', 'rechts']), ('vgl', ['Titel', 'Pro', 'links', 'Contra', 'rechts']), ('tb', ['Titel', 'Text'])):
        pg.click('.pp-new'); pg.click(f'#pp-gal [data-ppk="{k}"]'); pg.wait_for_timeout(400); assert pg.locator('.fe-ed').count() == 1
        for i, t in enumerate(soll): pg.keyboard.type(t); pg.keyboard.press('Tab' if i < len(soll) - 1 else 'Escape'); pg.wait_for_timeout(60)
        pg.wait_for_timeout(200); b = pg.evaluate("i => __S.sheet.blocks[i]", int(pg.locator('.pp-th.on').get_attribute('data-i')) - 1); assert b['fol'] == k and b['head'] == 'Titel' and b['text'] == ('Text' if k == 'tb' else 'links') and b.get('text2', 'rechts') == 'rechts' and b.get('sb', 'Contra') == 'Contra', b
    # Leere Layouts stehen nur im Editor
    pg.click('.pp-new'); pg.click('#pp-gal [data-ppk="bilder"]'); pg.wait_for_timeout(400); assert pg.locator('.pp-big .pr-leer').count() == 1 and pg.evaluate("__PS(false).length") == pg.locator('.pp-th').count() - 1
    pg.keyboard.press('Control+m'); pg.wait_for_timeout(400); assert pg.evaluate("__S.sheet.blocks.filter(b => b.fol === 'bilder').length") == 2

def test_farbe_groesse_marker_ausrichtung(lw):
    pg = ed(lw, L1); dbl(pg, '.pp-big .pr-fit.pr-task'); pg.keyboard.press('Control+Home'); fb(pg, 'c'); fp(pg, 'c', 'r'); assert B(pg)['text'].startswith('{c:r}Der{c} Laden')
    pg.keyboard.press('Control+Home'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Home'); pg.keyboard.press('Shift+End'); fb(pg, 'm'); fp(pg, 'm', 'g'); assert B(pg)['text'].split('\n')[1] == '=={h:g}Die Nachbarn sind traurig.{h}=='
    fb(pg, 'z+'); assert '{z:4}' in B(pg)['text'].split('\n')[1]; pg.keyboard.press('Control+End'); fb(pg, 'z-'); p = B(pg)['fpx']; assert 40 < p < 60; fb(pg, 'zz'); fp(pg, 'z', '24'); assert B(pg)['fpx'] == 40 and pg.locator('.fe-pt').inner_text() == '24'
    fb(pg, 'zz'); fp(pg, 'z', '66'); assert 'passt der Text nicht' in pg.locator('.toast').inner_text(); fb(pg, 'zz'); fp(pg, 'z', '0'); assert 'fpx' not in B(pg)
    fb(pg, 'al'); fp(pg, 'al', 'c'); fb(pg, 'al'); fp(pg, 'va', 'o'); assert B(pg)['al'] == {'text': 'c'} and B(pg)['va'] == 'o'; pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    f = pg.locator('.pp-big .pr-fit'); assert pg.evaluate("[getComputedStyle(document.querySelector('.pp-big .tc-r')).color, getComputedStyle(document.querySelector('.pp-big .pr-fit')).textAlign, document.querySelector('.pp-big mark').className]") == ['rgb(192, 57, 43)', 'center', 'mk-g'] and '{' not in f.inner_text()
    # Noch einmal öffnen und schreiben lässt alles stehen, danach alles wieder weg
    v = B(pg)['text']; dbl(pg, '.pp-big .pr-fit.pr-task', dx=400); pg.keyboard.press('Control+End'); pg.keyboard.type(' Ende'); pg.wait_for_timeout(200); assert B(pg)['text'] == v + ' Ende'
    pg.keyboard.press('Control+a'); fb(pg, 'c'); fp(pg, 'c', ''); fb(pg, 'm'); fp(pg, 'm', 'x'); assert '{c' not in B(pg)['text'] and '==' not in B(pg)['text']

def test_farbe_steht_nicht_auf_dem_blatt(lw):
    pg = ed(lw, L1, 2); dbl(pg, '.pp-big .pr-tx', dx=20); fb(pg, 'c'); fp(pg, 'c', 'g'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert B(pg, 't1')['items'][0]['text'] == '{c:g}Beschreiben{c} Sie die Lage.' and pg.locator('.pp-big .pr-tx b').first.inner_text() == 'Beschreiben Sie'
    pg.locator('[data-act="area-set"][data-v="blatt"]').first.click(); pg.wait_for_timeout(700); assert pg.evaluate("getComputedStyle(document.querySelector('#pages .tc-g')).color") == 'rgb(28, 31, 39)' and '{c' not in pg.locator('#pages').inner_text() and pg.locator('#pages b', has_text='Beschreiben').count() == 1
    pg.click('#btn-out'); pg.wait_for_timeout(400); pg.click('#dlg-root [data-act="out-set"][data-f="fmt"][data-v="docx"]'); pg.wait_for_timeout(200)
    with pg.expect_download(timeout=30000) as d: pg.click('#dlg-root [data-act="out-go"]')
    f = OUT / 'farbe.docx'; d.value.save_as(str(f)); x = zipfile.ZipFile(f).read('word/document.xml').decode(); assert '{c' not in x and 'Beschreiben' in x

def test_mehrere_folien_auswaehlen_und_verschieben(lw):
    pg = ed(lw, L5); th(pg, 3).click(modifiers=['Shift']); pg.wait_for_timeout(300); assert pg.evaluate(SEL) == '1,2,3' and '3 ausgewählt' in pg.locator('.pp-nr').inner_text() and '3 Folien ausgewählt' in pg.locator('#pp-side').inner_text()
    th(pg, 2).click(modifiers=['Control']); pg.wait_for_timeout(300); assert pg.evaluate(SEL) == '1,3'; pg.click('#pp-side [data-act="pp-ph"][data-v="sich"]'); pg.wait_for_timeout(300); assert (B(pg, 's1')['ph'], B(pg, 's2')['ph'], B(pg, 's3')['ph']) == ('sich', 'ein', 'sich')
    pg.keyboard.press('Escape'); th(pg, 1).click(); th(pg, 2).click(modifiers=['Shift']); pg.wait_for_timeout(300); a = th(pg, 1).bounding_box(); e = th(pg, 5).bounding_box(); pg.mouse.move(a['x'] + 50, a['y'] + 30); pg.mouse.down(); pg.mouse.move(a['x'] + 60, a['y'] + 60, steps=3); pg.mouse.move(a['x'] + 60, e['y'] + e['height'] + 2, steps=8); assert pg.locator('.pp-zz').inner_text() == '2'; pg.mouse.up(); pg.wait_for_timeout(600)
    assert pg.evaluate(IDS) == 's3,t1,s4,s1,s2,s5' and pg.evaluate(SEL) == '4,5'; pg.keyboard.press('Control+a'); pg.wait_for_timeout(300); assert pg.evaluate(SEL) == '0,1,2,3,4,5,6'; pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    # Entfernen: eigene weg, Aufgaben nur ausgeblendet, ein Schritt zurück
    th(pg, 1).click(); th(pg, 2).click(modifiers=['Shift']); pg.keyboard.press('Delete'); pg.wait_for_timeout(400); assert pg.evaluate(IDS) == 't1,s4,s1,s2,s5' and pg.evaluate("__S.sheet.meta.presOff.join()") == 't1:0' and 'auf dem Blatt bleibt alles' in pg.locator('.toast').inner_text()
    pg.locator('.toast button').last.click(); pg.wait_for_timeout(400); assert pg.evaluate(IDS) == 's3,t1,s4,s1,s2,s5' and not pg.evaluate("(__S.sheet.meta.presOff || []).length")

def test_kopieren_auch_in_eine_andere_stunde(lw):
    pg = ed(lw, L5, 2); pg.evaluate("__S.sheet.imp = { 'step:s2': 'Nachfragen!' }"); th(pg, 4).click(modifiers=['Shift']); pg.wait_for_timeout(300); pg.keyboard.press('Control+c'); pg.wait_for_timeout(300); assert '3 Folien kopiert' in pg.locator('.toast').inner_text()
    pg.keyboard.press('Control+v'); pg.wait_for_timeout(500); bl = pg.evaluate("__S.sheet.blocks"); neu = bl[4:7]; assert len(bl) == 9 and [b['type'] for b in neu] == ['step'] * 3 and neu[2]['text'] == 'Beschreiben Sie die Lage.' and pg.evaluate("i => __S.sheet.imp['step:' + i]", neu[0]['id']) == 'Nachfragen!' and pg.evaluate(SEL) == '5,6,7'
    pg.keyboard.press('Control+x'); pg.wait_for_timeout(400); assert pg.evaluate(IDS) == 's1,s2,s3,t1,s4,s5'; pg.evaluate("__SV()"); pg.wait_for_timeout(300); lw.new_lesson(pg); pg.wait_for_timeout(500)
    if pg.evaluate("__S.area") != 'pres': pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(500)
    n = len(pg.evaluate("__S.sheet.blocks")); pg.keyboard.press('Control+v'); pg.wait_for_timeout(500); assert len(pg.evaluate("__S.sheet.blocks")) == n + 3 and '3 Folien eingefügt' in pg.locator('.toast').inner_text()
    # Auch über „Neue Folie“; Text aus einem anderen Programm wird zur Folie
    pg.click('.pp-new'); pg.click('#pp-gal [data-ein]'); pg.wait_for_timeout(400); assert len(pg.evaluate("__S.sheet.blocks")) == n + 6
    pg.evaluate(PASTE, ['Drei Gründe\nErstens dies.\nZweitens das.', '']); pg.wait_for_timeout(400); assert pg.evaluate("__S.sheet.blocks.some(b => b.head === 'Drei Gründe' && b.text === 'Erstens dies.\\nZweitens das.')")

def test_raster(lw):
    pg = ed(lw, L5); pg.click('[data-pv="pp-raster"]'); pg.wait_for_timeout(500); R = lambda i: pg.locator('#pp-raster .pp-th').nth(i); a, b = R(1).bounding_box(), R(5).bounding_box(); assert R(6).count() == 1
    pg.mouse.move(a['x'] + 80, a['y'] + 60); pg.mouse.down(); pg.mouse.move(a['x'] + 90, a['y'] + 80, steps=3); pg.mouse.move(b['x'] + b['width'] + 6, b['y'] + 60, steps=8); assert pg.locator('#pp-strich.hoch').count() == 1; pg.mouse.up(); pg.wait_for_timeout(500); assert pg.evaluate(IDS) == 's2,s3,t1,s4,s1,s5'
    R(1).click(); pg.locator('#pp-raster .pp-row').nth(3).hover(); pg.locator('#pp-raster .pp-kr').nth(3).click(); pg.wait_for_timeout(300); assert '2 ausgewählt' in pg.locator('.pp-rk').inner_text(); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); assert pg.locator('#pp-raster').count() == 1
    R(2).dblclick(); pg.wait_for_timeout(500); assert pg.locator('#pp-raster').count() == 0 and pg.locator('.pp-th.on').get_attribute('data-i') == '2' and pg.locator('.pp-big').is_visible()

def test_bilder_auf_der_folie(lw):
    pg = ed(lw, L5); pg.evaluate(ABLAGE, 1); pg.wait_for_timeout(700); b = B(pg); assert b['fol'] == 'tb' and b['fimg']['w'] == 600 and b['text'] == 'Text s1'
    pg.locator('.pp-big .pr-nb img').click(); pg.click('#bf-bar [data-bf="seite"]'); pg.wait_for_timeout(300); r = pg.evaluate("['.pr-nb', '.pr-fit'].map(q => document.querySelector('.pp-big ' + q).getBoundingClientRect().left)"); assert r[0] < r[1]; pg.click('#bf-bar [data-bf="gr"]'); pg.wait_for_timeout(300); assert B(pg)['fol'] == 'gb' and B(pg)['fimg']['pos'] == 'l'
    lay(pg, 'bilder'); pg.evaluate(ABLAGE, 2); pg.wait_for_timeout(900); assert [x['w'] for x in B(pg)['bilder']] == [600, 600, 610]; pg.locator('.pp-big .pr-bx img').nth(2).click(); pg.click('#bf-bar [data-bf="cap"]'); pg.wait_for_timeout(300); pg.keyboard.type('Der alte Laden'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    a, c = (pg.locator('.pp-big .pr-bx img').nth(i).bounding_box() for i in (2, 0)); pg.mouse.move(a['x'] + 30, a['y'] + 30); pg.mouse.down(); pg.mouse.move(c['x'] + 40, c['y'] + 40, steps=8); pg.mouse.up(); pg.wait_for_timeout(400); assert [x.get('cap', '') for x in B(pg)['bilder']] == ['Der alte Laden', '', '']
    pg.locator('.pp-big .pr-bx img').nth(1).click(); pg.keyboard.press('Delete'); pg.wait_for_timeout(300); assert len(B(pg)['bilder']) == 2; lay(pg, 'bild'); assert B(pg)['w'] == 610 and len(B(pg)['bilder']) == 1 and 'bleib' in pg.locator('.toast').inner_text(); lay(pg, 'bilder'); assert len(B(pg)['bilder']) == 2 and not B(pg)['src']

def test_tabelle_auf_der_folie(lw):
    pg = ed(lw, L5); pg.evaluate(PASTE, ['Figur\tHaltung\nAlma\ttraurig', '<table><tr><th>Figur</th><th>Haltung</th></tr><tr><td>Alma</td><td><b>traurig</b></td></tr></table>']); pg.wait_for_timeout(500); T = "__S.sheet.blocks.find(b => b.fol === 'tab')"
    assert pg.evaluate(T + '.tab') == {'cols': ['Figur', 'Haltung'], 'rows': [['Alma', '**traurig**']]}; dbl(pg, '.pp-big [data-tz="rows.0.1"]', dx=20); pg.keyboard.press('Tab'); pg.wait_for_timeout(300); pg.keyboard.type('Jens'); pg.keyboard.press('Tab'); pg.keyboard.type('neugierig'); pg.keyboard.press('ArrowUp'); pg.wait_for_timeout(200); assert pg.evaluate("document.activeElement.textContent") == 'traurig'
    fb(pg, 'tz'); fp(pg, 'tz', 's+'); pg.wait_for_timeout(300); pg.keyboard.type('Z. 12'); fb(pg, 'al'); fp(pg, 'al', 'c'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.evaluate(T + '.tab.rows') == [['Alma', '**traurig**', 'Z. 12'], ['Jens', 'neugierig', '']] and pg.evaluate(T + '.al') == {'tab2': 'c'}
    pg.click('.pt-g [data-pt="z+"]'); pg.wait_for_timeout(300); pg.evaluate(PASTE, ['a\tb\nc\td', '']); pg.wait_for_timeout(400); assert pg.evaluate(T + '.tab.rows').__len__() == 4 and pg.evaluate(T + '.tab.rows[3]') == ['c', 'd', '']
    dbl(pg, '.pp-big [data-tz="rows.0.0"]', dx=20); fb(pg, 'tz'); fp(pg, 'tz', 'sx'); pg.wait_for_timeout(300); assert pg.evaluate(T + '.tab.cols') == ['Haltung', ''] and pg.evaluate(T + '.al') == {'tab1': 'c'}

LA = [step('a', fol='zwei', text='{c:r}Erstens{c} gibt es {z:5}große{z} Wörter.\n- Liste eins\n- Liste ==zwei==', text2='Rechts', al={'text2': 'r'}), step('b', fol='vgl', sa='Pro', sb='Contra', text='mehr Kunden\nmehr Zeit', text2='höhere Mieten', stufig=True, ph='era', min=10),
      step('c', fol='tb', fimg=jpg('#C96'), fpx=40, va='o'), step('d', fol='bilder', bilder=[{**jpg('#C96'), 'cap': 'Bäckerei'}, jpg('#69C')], stufig=True), step('e', fol='tab', tab={'cols': ['Figur', 'Haltung'], 'rows': [['Alma', '{c:r}traurig{c}'], ['Jens', 'neugierig']]}, stufig=True)]
def test_praesentieren_und_powerpoint(lw):
    pg = ed(lw, LA); pg.evaluate("__OP(1)"); pg.wait_for_timeout(700); S = '.pr-stage>.pr-slide'; hid = lambda: pg.locator(S + ' .tf-hid').count(); w = lambda: (pg.keyboard.press('ArrowRight'), pg.wait_for_timeout(400)); assert '{' not in pg.locator(S).inner_text() and pg.locator(S + ' .tz-5').count() == 1
    w(); assert hid() == 4 and pg.locator(S + ' .pr-vh').count() == 2
    for _ in range(4): w()
    assert hid() == 0; w(); assert pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.pr-stage>.pr-slide .pr-fit')).fontSize)") == 40; w(); assert hid() == 1 and 'Bäckerei' in pg.locator(S).inner_text(); w(); w(); assert hid() == 1 and pg.locator(S + ' tr').count() == 3; pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.click('.pp-mehrb')
    pg.locator('#pp-menu button', has_text='PowerPoint').click(); pg.wait_for_timeout(300); assert pg.locator('[data-f="fmt"][data-v="pptx"]').get_attribute('aria-pressed') == 'true'
    with pg.expect_download(timeout=60000) as d: pg.click('[data-act="out-go"]')
    f = OUT / 'layouts.pptx'; d.value.save_as(str(f)); z = zipfile.ZipFile(f); X = [z.read(f'ppt/slides/slide{i}.xml').decode() for i in range(2, 7)]; assert not any(re.search(r'\{[czh]', x) for x in X)
    assert 'C0392B' in X[0] and 'buChar' in X[0] and 'algn="r"' in X[0] and 'FFE680' in X[0]; assert 'Contra' in X[1]; assert re.search(r'sz="(2[0-9]00|3[0-2]00)"', X[2]) and '<p:pic>' in X[2]; assert X[3].count('<p:pic>') == 2 and 'Bäckerei' in X[3]; assert X[4].count('<a:tr ') == 3 and 'C0392B' in X[4]

def test_layouts_am_handy(lw):
    pg = lw.open(viewport={'width': 390, 'height': 900}); lw.new_lesson(pg); lw.setup(pg, LA); pg.evaluate("document.querySelector('[data-act=\"area-set\"][data-v=\"pres\"]').click()"); pg.wait_for_timeout(600); auf = lambda i: (pg.locator('#editor [data-act="zw-open"]').nth(i).click(), pg.wait_for_timeout(400))
    auf(1); assert pg.locator('#editor [data-k="sb"]').is_visible(); pg.fill('#editor [data-k="sb"]', 'Dagegen'); pg.select_option('#editor [data-stfol]', 'zwei'); pg.wait_for_timeout(400); assert B(pg, 'b')['text2'] == '**Dagegen**\nhöhere Mieten'
    auf(4); t = pg.locator('[data-tabt]'); assert t.input_value() == 'Figur | Haltung\nAlma | traurig\nJens | neugierig'; t.fill('Figur | Haltung\nAlma | traurig\nJens | froh | neu'); pg.wait_for_timeout(200); assert B(pg, 'e')['tab'] == {'cols': ['Figur', 'Haltung', ''], 'rows': [['Alma', '{c:r}traurig{c}', ''], ['Jens', 'froh', 'neu']]}

def test_mehrere_in_ein_anderes_arbeitsblatt_ziehen(lw):
    pg = lw.open(viewport={'width': 1366, 'height': 768}); lw.new_lesson(pg); lw.setup(pg, L5[:2]); N = "(() => { const P = __S.sheet, a = P.abActive || 0; return P.abs.map((x, i) => (i === a ? P.blocks : x.blocks).map(b => b.id).join('+')).join('|'); })()"
    pg.evaluate("b => { const P = __S.sheet; P.abs = [{ id: 'a1', active: true }, { id: 'a2', meta: { nr: '2', title: 'Zwei' }, zrefs: [], blocks: [{ id: 'u1', type: 'tasks', title: '', items: [{ text: 'Notiere Fragen.' }] }, b] }]; P.abActive = 0; P.stunde = { title: 'Stunde' }; __SV(); __RE(); __RP(); }", step('u2', ph='era')); pg.wait_for_timeout(300)
    pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(700); th(pg, 3).click(); pg.click('#pp-side [data-act="pp-ph"][data-v="sich"]'); pg.wait_for_timeout(300); th(pg, 2).click(); th(pg, 3).click(modifiers=['Shift']); pg.wait_for_timeout(300)
    a, e = th(pg, 2).bounding_box(), th(pg, 6).bounding_box(); pg.mouse.move(a['x'] + 50, a['y'] + 30); pg.mouse.down(); pg.mouse.move(a['x'] + 60, a['y'] + 60, steps=3); pg.mouse.move(a['x'] + 60, e['y'] + e['height'] + 2, steps=8); pg.mouse.up(); pg.wait_for_timeout(600); assert pg.evaluate(N) == '|u1+u2+s1+s2' and pg.evaluate("__S.sheet.abActive") == 1
    pg.keyboard.press('Control+z'); pg.wait_for_timeout(400); assert pg.evaluate(N) == 's1+s2|u1+u2'
