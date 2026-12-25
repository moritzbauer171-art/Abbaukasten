"""Folien-Editor: große Folie, Schreiben auf der Folie, ziehen, Bilder ablegen, Seitenleiste."""
from conftest import OUT
from test_praesentieren import TEXT

BL = [{'id': 's1', 'type': 'step', 'pp': True, 'title': 'Einstieg', 'head': '', 'text': 'Welche Läden gibt es nicht mehr?', 'fol': 'text', 'ph': 'ein', 'soz': 'pl', 'min': 5},
      {'id': 'm1', 'type': 'material', 'title': 'Der Umzug', 'text': TEXT, 'source': 'Eigener Text'},
      {'id': 't1', 'type': 'tasks', 'title': '', 'min': '15', 'items': [{'text': 'Beschreiben Sie, wie die Nachbarn reagieren.', 'soz': 'ea', 'eh': 'Bedauern, Neugier'}, {'text': 'Vergleichen Sie Ihre Ergebnisse.', 'soz': 'pa'}]},
      {'id': 't2', 'type': 'tasks', 'title': '', 'items': [{'text': 'Beurteilen Sie, ob der Handyladen ein Gewinn für das Viertel ist.', 'soz': 'pl'}]}]
IDS = "__S.sheet.blocks.map(b => b.id).join()"
B = lambda pg, i: pg.evaluate("i => __S.sheet.blocks.find(b => b.id === i)", i)

def ed(lw, i=2, vp=(1366, 768)):
    pg = lw.open(viewport={'width': vp[0], 'height': vp[1]}); lw.new_lesson(pg); lw.setup(pg, BL); pg.evaluate("__SV()"); pg.wait_for_timeout(300)
    pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(700); pg.locator('.pp-th').nth(i).click(); pg.wait_for_timeout(400); return pg

def doppel(pg, sel, n=0):
    b = pg.locator(sel).nth(n).bounding_box(); pg.mouse.dblclick(b['x'] + b['width'] - 4, b['y'] + b['height'] / 2); pg.wait_for_timeout(250)

def zieh(pg, von, y):
    a = pg.locator('.pp-th').nth(von).bounding_box(); pg.mouse.move(a['x'] + 60, a['y'] + 40); pg.mouse.down(); pg.mouse.move(a['x'] + 66, a['y'] + 60, steps=3); pg.mouse.move(a['x'] + 70, y, steps=8)

ABLAGE = """([sel, art]) => new Promise(r => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; c.getContext('2d').fillRect(0, 0, 600, 400);
  c.toBlob(bl => { const d = new DataTransfer(); d.items.add(new File([bl], 'a.png', { type: 'image/png' })); const n = document.querySelector(sel), q = n.getBoundingClientRect(), o = { dataTransfer: d, bubbles: true, cancelable: true, clientX: q.left + 20, clientY: q.bottom - 2 };
    n.dispatchEvent(new DragEvent('dragenter', o)); n.dispatchEvent(new DragEvent('dragover', o)); const s = [(document.querySelector('#pp-ablage') || {}).textContent || '', !!document.querySelector('#pp-strich'), !!document.querySelector('#vw-dz')]; n.dispatchEvent(new DragEvent('drop', o)); r(s); }, 'image/png'); })"""

def test_folie_gross_und_ganz_zu_sehen(lw):
    for vp, soll in (((1366, 768), 36), ((1920, 1080), 45), ((1280, 720), 34), ((1440, 900), 33)):
        pg = ed(lw, vp=vp); r = pg.locator('.pp-big').bounding_box(); s = pg.locator('#pp-side').bounding_box(); n = pg.locator('.pp-imp').bounding_box()
        assert 100 * r['width'] * r['height'] / vp[0] / vp[1] >= soll, (vp, r); assert r['x'] + r['width'] <= s['x'] + 1 and r['y'] + r['height'] <= n['y'] and n['y'] + n['height'] <= vp[1] and n['height'] > 90
        assert pg.evaluate("['#preview-scroll', '#preview'].every(q => { const e = document.querySelector(q); return e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1 })"), vp
        pg.close()

def test_auf_der_folie_schreiben_aendert_das_blatt(lw):
    pg = ed(lw); assert 'Steht auch auf' in pg.locator('#pp-side .ps-link').inner_text(); doppel(pg, '.pp-big .pr-tx', 1); assert pg.locator('.fe-ed').count() == 1 and pg.locator('#fe-bar').is_visible()
    pg.keyboard.press('End'); pg.keyboard.type(' Nennen Sie Belege.'); pg.wait_for_timeout(400); assert B(pg, 't1')['items'][1]['text'] == 'Vergleichen Sie Ihre Ergebnisse. Nennen Sie Belege.'
    # Das Vorschaubild zieht mit, die Folie bleibt beim Schreiben stehen
    assert 'Belege' in pg.locator('.pp-th.on').inner_text() and pg.locator('.fe-ed').count() == 1
    # Ein Klick auf den nächsten Text geht dort weiter
    b = pg.locator('.pp-big .pr-tx').nth(0).bounding_box(); pg.mouse.click(b['x'] + 60, b['y'] + 12); pg.wait_for_timeout(300); assert 'Beschreiben' in pg.locator('.fe-ed').inner_text()
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert pg.locator('.fe-ed, #fe-bar').count() == 0 and 'Nennen Sie' in pg.locator('.pp-big').inner_text()
    pg.locator('[data-act="area-set"][data-v="blatt"]').first.click(); pg.wait_for_timeout(700); assert 'Nennen Sie Belege.' in pg.locator('#pages').inner_text()

def test_klick_waehrend_des_schreibens_geht_nicht_verloren(lw):
    pg = ed(lw, 1); doppel(pg, '.pp-big .pr-fit.pr-task'); pg.keyboard.type(' Warum?'); pg.locator('.pp-th').nth(3).click(); pg.wait_for_timeout(500); assert pg.locator('.pp-th.on').get_attribute('data-i') == '3' and 'Warum?' in B(pg, 's1')['text']
    pg.locator('.pp-th').nth(1).click(); pg.wait_for_timeout(300); pg.click('[data-pv="pp-zeit"]'); pg.keyboard.type('8'); pg.click('#pp-side [data-act="pp-ph"][data-v="sich"]'); pg.wait_for_timeout(500); b = B(pg, 's1'); assert b['min'] == '8' and b['ph'] == 'sich'

def test_neue_folie_cursor_steht_drin(lw):
    pg = ed(lw); pg.click('.pp-new'); pg.click('#pp-gal [data-ppk="frei"]'); pg.wait_for_timeout(400); pg.keyboard.type('Was fällt Ihnen auf?'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    n = [b for b in pg.evaluate("__S.sheet.blocks") if b['type'] == 'step' and b['id'] != 's1']; assert len(n) == 1 and n[0]['text'] == 'Was fällt Ihnen auf?' and not n[0].get('ph') and pg.evaluate(IDS).startswith('s1,m1,t1,' + n[0]['id'])
    # Leere Bildfolie: im Editor mit Platzhalter, beim Präsentieren nicht dabei
    pg.click('.pp-new'); pg.click('#pp-gal [data-ppk="bild"]'); pg.wait_for_timeout(400); assert 'Bild hierher ziehen' in pg.locator('.pp-big').inner_text() and pg.evaluate("__PS(false).length") == pg.locator('.pp-th').count() - 1
    pg.click('.pp-new'); pg.click('#pp-gal [data-ppk="equiz"]'); pg.wait_for_timeout(400); pg.keyboard.type('Wie heißt der Laden?'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert 'Wie heißt der Laden?' in pg.locator('.pp-big .qz-q').inner_text()

def test_folien_ziehen(lw):
    pg = ed(lw, 1); e = pg.locator('.pp-th').nth(3).bounding_box(); zieh(pg, 1, e['y'] + e['height'] + 4); assert pg.locator('#pp-strich').count() == 1 and pg.locator('.pp-zieh').count() == 1; pg.mouse.up(); pg.wait_for_timeout(500)
    assert pg.evaluate(IDS) == 'm1,t1,t2,s1' and pg.locator('.pp-th.on').get_attribute('data-i') == '3' and pg.locator('#pp-strich, .pp-zieh').count() == 0
    # Aufgaben behalten die Reihenfolge des Blatts und sagen es
    e = pg.locator('.pp-th').nth(2).bounding_box(); zieh(pg, 1, e['y'] + e['height'] + 2); pg.mouse.up(); pg.wait_for_timeout(400); assert pg.evaluate(IDS) == 'm1,t1,t2,s1' and 'Reihenfolge' in pg.locator('.toast').inner_text()
    # Mit der Tastatur
    pg.locator('.pp-th').nth(3).click(); pg.wait_for_timeout(300); pg.keyboard.press('Alt+ArrowUp'); pg.wait_for_timeout(400); assert pg.evaluate(IDS) == 'm1,t1,s1,t2'

def test_bilder_ablegen(lw):
    pg = ed(lw, 1); r = pg.evaluate(ABLAGE, ['.pp-big', 1]); assert r == ['Bild neben den Text', False, False], r
    pg.wait_for_timeout(800); assert B(pg, 's1')['fimg']['src'].startswith('data:image') and pg.locator('.pp-big .pr-nb img').count() == 1; pg.locator('.pp-big').screenshot(path=str(OUT / 'fe_bild.png'))
    a = pg.locator('.pp-big .pr-fit').bounding_box(); i = pg.locator('.pp-big .pr-nb').bounding_box(); assert a['x'] + a['width'] <= i['x']
    # Auf einer Aufgabenfolie entsteht dahinter eine neue Folie, zwischen zwei Vorschaubildern genau dort
    pg.locator('.pp-th').nth(2).click(); pg.wait_for_timeout(300); r = pg.evaluate(ABLAGE, ['.pp-big', 1]); assert 'neue Folie' in r[0]; pg.wait_for_timeout(800); assert pg.locator('.pp-th').count() == 5 and pg.locator('.pp-th.on').get_attribute('data-i') == '3'
    r = pg.evaluate(ABLAGE, ['.pp-row[data-i="0"]', 1]); assert r[1] and not r[0]; pg.wait_for_timeout(800); assert pg.locator('.pp-th').count() == 6 and pg.locator('.pp-th.on').get_attribute('data-i') == '1'

def test_schritt_fuer_schritt(lw):
    pg = ed(lw); pg.click('#pp-side [data-act="pp-sec"][data-v="aus"]'); pg.locator('#pp-side [data-ppst]').check(); pg.wait_for_timeout(300); assert B(pg, 't1')['stufig'] is True
    pg.click('#btn-pres'); pg.wait_for_timeout(700); assert pg.locator('.pr .pr-n').inner_text().startswith('3 / 4 · Schritt 0 von 1') and pg.locator('.pr .pr-it.tf-hid').count() == 1 and 'Schritt 1 von 1' in pg.locator('.pr [data-p="next"]').inner_text()
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(200); assert pg.locator('.pr .pr-it.tf-hid').count() == 0; pg.keyboard.press('Escape'); pg.wait_for_timeout(300); pg.keyboard.press('Escape')

def test_nur_diese_folie_aendern(lw):
    pg = ed(lw); pg.click('#pp-side [data-act="pp-unlink"]'); pg.wait_for_timeout(500); assert pg.locator('.pp-cf').count() == 0 and 'eigenständig' in pg.locator('.toast').inner_text()
    doppel(pg, '.pp-big .pr-ttl'); pg.keyboard.press('Control+a'); pg.keyboard.type('Los geht es'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300); assert 'Los geht es' in pg.locator('.pp-big').inner_text() and B(pg, 't1')['items'][0]['text'].startswith('Beschreiben')
    pg.click('[data-pv="pp-dup"]'); pg.wait_for_timeout(400); assert pg.locator('.pp-th').count() == 5

def test_erwartung_und_rechtsklick(lw):
    pg = ed(lw); assert '1 von 2' in pg.locator('#pp-side [data-ps="eh"]').inner_text(); pg.click('#pp-side [data-act="pp-sec"][data-v="eh"]'); pg.locator('#pp-side .rtx').nth(1).click(); pg.keyboard.type('Viele Gemeinsamkeiten'); pg.wait_for_timeout(300); assert B(pg, 't1')['items'][1]['eh'] == 'Viele Gemeinsamkeiten'
    pg.locator('.pp-th').nth(1).click(button='right'); pg.wait_for_timeout(300); t = pg.locator('#pp-menu').inner_text(); assert 'Löschen' in t and 'Nur diese Folie' not in t; pg.locator('#pp-menu button', has_text='Löschen').click(); pg.wait_for_timeout(400); assert pg.locator('.pp-th').count() == 3 and 's1' not in pg.evaluate(IDS)

def test_schmaleres_fenster(lw):
    pg = ed(lw, vp=(1024, 768)); assert pg.locator('#pp-side').is_hidden(); pg.click('.pp-seiteb'); pg.wait_for_timeout(300); assert pg.locator('#pp-side').is_visible(); w = pg.locator('.pp-big').bounding_box()['width']
    pg.set_viewport_size({'width': 1366, 'height': 768}); pg.wait_for_timeout(500); assert pg.locator('.pp-big').bounding_box()['width'] > w and pg.locator('.pp-seiteb').is_hidden()
