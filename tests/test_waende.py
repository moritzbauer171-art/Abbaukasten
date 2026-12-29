"""Wände bauen: Klassenbildschirm statt Folien, aus dem Vorrat der Stunde per Ziehen und Ablegen."""
import pytest
from test_companion_layout import T

TX = ' '.join(['Im Herbst frisst der Igel viel.', 'Er sucht sich einen Platz unter Laub und Ästen.', 'Dort schläft er bis zum Frühling.'] * 6)
BL = [{'id': 'i1', 'type': 'info', 'kind': 'Merke', 'title': 'Der Igel', 'text': 'Der Igel hält Winterschlaf.'}, {'id': 'm1', 'type': 'material', 'title': 'Der Igel im Winter', 'text': TX, 'glossary': [], 'lineNumbers': False},
      {'id': 't1', 'type': 'tasks', 'title': '', 'min': 10, 'items': [T('Male den Igel.'), T('Erzähle vom Igel.', 'pa')]}, {'id': 't2', 'type': 'tasks', 'title': '', 'min': 4, 'items': [T('Schreibe einen Satz.')]},
      {'id': 's1', 'type': 'step', 'tpl': 'frei', 'pp': True, 'fol': 'text', 'title': 'x', 'head': 'Schluss', 'text': 'Sag einen Satz.', 'ph': 'sich'}]
W = "() => (__S.sheet.waende || []).map(w => w.w.map(t => (t.k === 'karte' ? t.c.r.replace(/:i[a-z0-9]{6,}$/, ':x') : t.k) + '@' + t.sp + (t.zu ? '!' : '')))"

def auf(lw, bl=BL, gs=True, groesse=(1440, 900)):
    pg = lw.open(viewport={'width': groesse[0], 'height': groesse[1]}); lw.grundschule(pg) if gs else None; lw.new_lesson(pg); lw.setup(pg, bl, title='Der Igel'); lw.wand(pg); pg.locator('#editor .area-bar [data-v="pres"]').click(); pg.wait_for_selector('.wa-wand', timeout=8000); pg.wait_for_timeout(500); return pg
def vorschlag(pg): pg.click('.wa-leer [data-act="wa-vor"]'); pg.wait_for_timeout(700)
def wahl(pg, i): pg.click(f'#pp-panel [data-act="wa-sel"][data-i="{i}"]'); pg.wait_for_timeout(500)
def zieh(pg, sel, x, y, los=True, n=0):
    l = pg.locator(sel).nth(n); l.scroll_into_view_if_needed(); b = l.bounding_box(); w = pg.locator('.wa-wand').bounding_box(); a = (b['x'] + b['width'] / 2, b['y'] + min(b['height'] / 2, 60)); z = (w['x'] + w['width'] * x, w['y'] + w['height'] * y)
    pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(a[0] + 9, a[1] + 2); pg.mouse.move(*z, steps=10); pg.wait_for_timeout(120)
    if los: pg.mouse.up(); pg.wait_for_timeout(600)

def test_ziehen_legt_spalten_an(lw):
    pg = auf(lw); assert pg.locator('#pp-strip').count() == 0 and pg.locator('.wa-leer').is_visible() and pg.evaluate("__S.sheet.waende || null") is None
    zieh(pg, '#wa-vorrat [data-wv="b:m1"]', .5, .5); assert pg.evaluate(W) == [['b:m1@0']] and not pg.locator('.wa-leer').is_visible()
    # rechts daneben: neue Spalte; schon beim Ziehen rückt der Text zur Seite
    zieh(pg, '#wa-vorrat .wv-kd [data-wv]', .93, .5, los=False); assert pg.locator('.wa-platz').count() == 1 and pg.locator('.wa-geist').count() == 1 and float(pg.evaluate("document.querySelector('.wa-wand .tw-karte').style.width").replace('px', '')) < 1000
    pg.mouse.up(); pg.wait_for_timeout(600); assert pg.evaluate(W) == [['b:m1@0', 't:t1:x@1']] and pg.locator('.wa-geist, .wa-platz').count() == 0
    # unter die Aufgabe, dann ganz links, dann in die Kopfzeile
    zieh(pg, '#wa-vorrat .wv-kd [data-wv]', .8, .9, n=1); assert pg.evaluate(W) == [['b:m1@0', 't:t1:x@1', 't:t1:x@1']]
    zieh(pg, '#wa-vorrat [data-wt="timer"]', .01, .5); assert pg.evaluate(W)[0][0:1] == ['b:m1@1'] and 'timer@0' in pg.evaluate(W)[0] and pg.evaluate("__S.sheet.waende[0].w.find(t => t.k === 'timer').c.min") == 10
    zieh(pg, '#wa-vorrat [data-wv="titel"]', .5, .02); assert 'titel@-1' in pg.evaluate(W)[0]; k = pg.locator('.wa-wand .tw-karte:has(.pr-k-title)').bounding_box(); w = pg.locator('.wa-wand').bounding_box(); assert k['width'] > w['width'] * .9 and k['height'] < w['height'] * .25
    # Neben der Wand losgelassen: nichts passiert. Escape bricht ab
    vor = pg.evaluate(W); zieh(pg, '#wa-vorrat [data-wv="b:i1"]', .5, 1.12); assert pg.evaluate(W) == vor; zieh(pg, '#wa-vorrat [data-wv="b:i1"]', .5, .5, los=False); pg.keyboard.press('Escape'); pg.mouse.up(); pg.wait_for_timeout(300); assert pg.evaluate(W) == vor and pg.locator('.wa-geist').count() == 0
    # Nichts überdeckt sich, nichts ragt hinaus
    R = pg.evaluate("[...document.querySelectorAll('.wa-wand .tw')].map(e => ['left', 'top', 'width', 'height'].map(k => parseFloat(e.style[k])))"); assert all(x >= 23 and y >= 23 and x + b <= 1577 and y + h <= 877 for x, y, b, h in R)
    assert not [1 for i, a in enumerate(R) for b in R[i + 1:] if a[0] < b[0] + b[2] - 1 and b[0] < a[0] + a[2] - 1 and a[1] < b[1] + b[3] - 1 and b[1] < a[1] + a[3] - 1]
    assert not lw.errs, lw.errs

def test_freier_platz_unter_werkzeugen(lw):
    pg = auf(lw); vorschlag(pg); zieh(pg, '#wa-vorrat [data-wt="namen"]', .96, .95); assert pg.evaluate(W)[0][-3:] == ['symbol@3', 'timer@3', 'namen@3']; zieh(pg, '#wa-vorrat [data-wt="uhr"]', .985, .2); assert 'uhr@4' in pg.evaluate(W)[0]; assert not lw.errs, lw.errs

def test_klick_umziehen_entfernen_rueckgaengig(lw):
    pg = auf(lw); [pg.click(f'#wa-vorrat {s}') or pg.wait_for_timeout(400) for s in ('[data-wv="b:m1"]', '[data-wv^="t:t2"]', '[data-wt="symbol"]', '[data-wt="timer"]')]; assert pg.evaluate(W) == [['b:m1@0', 't:t2:x@1', 'symbol@2', 'timer@2']]
    # Noch einmal angeklickt: steht schon da; noch einmal hingezogen: zieht um statt sich zu verdoppeln
    pg.click('#wa-vorrat [data-wv="b:m1"]'); pg.wait_for_timeout(300); assert len(pg.evaluate(W)[0]) == 4 and pg.locator('#wa-vorrat [data-wv="b:m1"].da').count() == 1
    zieh(pg, '#wa-vorrat [data-wv="b:m1"]', .985, .5); assert sorted(pg.evaluate(W)[0]) == ['b:m1@2', 'symbol@1', 't:t2:x@0', 'timer@1']
    # Ein Teil in der Wand verschieben
    zieh(pg, '.wa-wand .tw-timer', .02, .5); assert 'timer@0' in pg.evaluate(W)[0] and len({x.split('@')[1] for x in pg.evaluate(W)[0]}) == 4
    # Hinaus gezogen ist es weg, Rückgängig holt es zurück
    zieh(pg, '.wa-wand .tw-timer', .5, 1.15); assert not any(x.startswith('timer') for x in pg.evaluate(W)[0]); pg.click('.bar [data-act="undo"]'); pg.wait_for_timeout(700); assert any(x.startswith('timer') for x in pg.evaluate(W)[0]) and pg.locator('.wa-wand .tw-timer').count() == 1
    # Entf nimmt das gewählte Teil weg
    pg.locator('.wa-wand .tw-symbol').click(); pg.keyboard.press('Delete'); pg.wait_for_timeout(500); assert not any(x.startswith('symbol') for x in pg.evaluate(W)[0]); assert not lw.errs, lw.errs

def test_groesse_ziehen_und_doppelklick(lw):
    pg = auf(lw); [pg.click(f'#wa-vorrat {s}') or pg.wait_for_timeout(400) for s in ('[data-wv="b:m1"]', '.wv-kd [data-wv] >> nth=0', '.wv-kd [data-wv] >> nth=1')]; B = "() => [...document.querySelectorAll('.wa-wand .tw')].map(e => [parseFloat(e.style.width), parseFloat(e.style.height)])"; v = pg.evaluate(B)
    b = pg.locator('.wa-gr.q').bounding_box(); pg.mouse.move(b['x'] + b['width'] / 2, b['y'] + 200); pg.mouse.down(); pg.mouse.move(b['x'] - 200, b['y'] + 200, steps=6); pg.mouse.up(); pg.wait_for_timeout(500); n = pg.evaluate(B); assert n[0][0] < v[0][0] - 150 and n[1][0] > v[1][0] + 150
    b = pg.locator('.wa-gr.h').bounding_box(); pg.mouse.move(b['x'] + 60, b['y'] + b['height'] / 2); pg.mouse.down(); pg.mouse.move(b['x'] + 60, b['y'] + 120, steps=6); pg.mouse.up(); pg.wait_for_timeout(500); m = pg.evaluate(B); assert m[1][1] > n[1][1] + 80 and m[2][1] < n[2][1] - 80
    # gespeichert, und nach dem Verlassen des Bereichs noch da
    pg.locator('#editor .area-bar [data-v="blatt"]').click(); pg.wait_for_timeout(500); assert pg.locator('.wa-wand').count() == 0; pg.locator('#editor .area-bar [data-v="pres"]').click(); pg.wait_for_timeout(900); assert all(abs(a - b) < 3 for x, y in zip(pg.evaluate(B), m) for a, b in zip(x, y))
    pg.locator('.wa-gr.q').dblclick(position={'x': 5, 'y': 60}); pg.wait_for_timeout(500); assert abs(pg.evaluate(B)[0][0] - v[0][0]) < 3
    assert not lw.errs, lw.errs

def test_text_aendert_sich_auf_blatt_und_wand(lw):
    pg = auf(lw); pg.locator('#wa-vorrat [data-wv^="t:t2"]').click(); pg.wait_for_timeout(500); pg.locator('.wa-wand .tw-karte').dblclick(); pg.wait_for_timeout(400); pg.keyboard.press('Control+End'); pg.keyboard.type(' Lies ihn vor.'); pg.wait_for_timeout(900)
    assert pg.evaluate("__S.sheet.blocks[3].items[0].text") == 'Schreibe einen Satz. Lies ihn vor.' and 'Lies ihn vor' in pg.locator('.wa-wand .tw-karte').inner_text() and 'Lies ihn vor' in pg.locator('#wa-vorrat [data-wv^="t:t2"]').inner_text()
    pg.click('[data-act="wa-edzu"]'); assert not pg.locator('#pp-side').is_visible()
    # Aufgaben umsortiert: Die Karte meint weiter dieselbe Aufgabe
    pg.locator('#wa-vorrat .wv-kd [data-wv]').nth(1).click(); pg.wait_for_timeout(400); pg.evaluate("__S.sheet.blocks[2].items.reverse(); __RE(); __RP()"); pg.wait_for_timeout(600); assert 'Erzähle vom Igel' in pg.locator('.wa-wand').inner_text() and 'Male den Igel' not in pg.locator('.wa-wand').inner_text()
    # Baustein gelöscht: Die Karte verschwindet, kommt er mit Rückgängig wieder, ist sie wieder da
    pg.evaluate("window.__b = __S.sheet.blocks.splice(2, 1)[0]; __RE(); __RP()"); pg.wait_for_timeout(600); assert 'Erzähle' not in pg.locator('.wa-wand').inner_text(); pg.evaluate("__S.sheet.blocks.splice(2, 0, window.__b); __RE(); __RP()"); pg.wait_for_timeout(700); assert len(pg.evaluate(W)[0]) == 2
    assert not lw.errs, lw.errs

def test_eigene_karte_und_titel_oben(lw):
    pg = auf(lw); pg.click('.wv-e [data-k="frei"]'); pg.wait_for_timeout(600); pg.keyboard.type('Guten Morgen'); pg.wait_for_timeout(700); assert 'Guten Morgen' in pg.locator('.wa-wand .wk.frage').inner_text() and pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.wa-wand .wk .pr-fit')).fontSize)") > 60; b = pg.evaluate("__S.sheet.blocks[__S.sheet.blocks.length - 1]"); assert b['type'] == 'step' and b['head'] == 'Guten Morgen'
    pg.click('[data-act="wa-edzu"]'); pg.locator('#wa-vorrat [data-wv="titel"]').click(); pg.wait_for_timeout(500); assert [x.split('@')[1] for x in pg.evaluate(W)[0]] == ['0', '-1']
    # steht nicht auf dem Arbeitsblatt
    pg.locator('#editor .area-bar [data-v="blatt"]').click(); pg.wait_for_timeout(900); assert 'Guten Morgen' not in pg.locator('#pages').inner_text(); assert not lw.errs, lw.errs

def test_eigene_karte_ganz_loeschen(lw):
    pg = auf(lw); pg.click('.wv-e [data-k="frei"]'); pg.wait_for_timeout(600); pg.keyboard.type('Hausaufgabe'); pg.wait_for_timeout(700); pg.click('[data-act="wa-edzu"]'); K = pg.locator('#wa-vorrat .wv-k', has_text='Hausaufgabe'); assert K.count() == 1 and pg.locator('#wa-vorrat .wv-x').count() == 2 and pg.locator('#wa-vorrat [data-wv="b:m1"] .wv-x').count() == 0  # auch der Schluss ist eine reine Wandkarte
    zieh(pg, '.wa-wand .tw-karte', .5, 1.15); assert pg.evaluate(W) == [[]] or pg.evaluate("(__S.sheet.waende || [{ w: [] }])[0].w.length") == 0; assert K.count() == 1
    n = pg.evaluate("__S.sheet.blocks.length"); K.hover(); K.locator('.wv-x').click(); pg.wait_for_timeout(600); assert K.count() == 0 and pg.evaluate("__S.sheet.blocks.length") == n - 1; pg.locator('#toast-root button').click(); pg.wait_for_timeout(700); assert K.count() == 1 and pg.evaluate("__S.sheet.blocks.length") == n
    # aus dem Feld heraus, während sie auf der Wand liegt
    K.click(); pg.wait_for_timeout(500); pg.locator('.wa-wand .tw-karte').dblclick(); pg.wait_for_timeout(400); pg.locator('#pp-side [data-act="wa-loe"]').click(); pg.wait_for_timeout(600); assert K.count() == 0 and pg.locator('.wa-wand .tw').count() == 0 and not pg.locator('#pp-side').is_visible(); assert not lw.errs, lw.errs

def test_gespeichert_wieder_geoeffnet_und_kopiert(lw):
    pg = auf(lw); vorschlag(pg); vor = pg.evaluate(W); pg.evaluate("__SV()"); pg.wait_for_timeout(900); meine = lambda: (lw.stunden(pg), pg.click('#mmore-pop [data-mm="btn-lib"]'), pg.wait_for_timeout(500))
    # Eine andere Stunde öffnen, dann zurück; die Wände kommen aus der Ablage
    lw.new_lesson(pg); assert pg.evaluate("(__S.sheet.waende || []).length") == 0; meine(); pg.locator('#lib-root [data-act="lib-open-sheet"]', has_text='Der Igel').first.click(); pg.wait_for_timeout(1200); assert pg.evaluate("__S.sheet.meta.title") == 'Der Igel' and pg.evaluate(W) == vor
    # Kopie der Stunde: Karten hängen an denselben Bausteinen und sind alle da
    meine(); pg.evaluate("[...document.querySelectorAll('#lib-root [data-act=\"lib-open-sheet\"]')].find(e => /Der Igel/.test(e.textContent)).closest('[data-id]').querySelector('[data-act=\"lib-copy\"]').click()"); pg.wait_for_timeout(300); pg.locator('#lib-root [data-act="lib-copy-to"]').first.click(); pg.wait_for_timeout(1500); assert pg.evaluate("__S.sheet.meta.title").endswith('(Kopie)') and pg.evaluate(W) == vor
    pg.locator('#editor .area-bar [data-v="pres"]').click(); pg.wait_for_selector('.wa-wand .tw', timeout=8000); pg.wait_for_timeout(700); assert pg.locator('.wa-wand .tw').count() == len(vor[0]); assert not lw.errs, lw.errs

def test_vorschlag_und_mehrere_waende(lw):
    pg = auf(lw); vorschlag(pg); L = pg.evaluate("__S.sheet.waende.map(w => w.l)"); assert L[-1] == 'Schluss' and 'Aufgabe 3' in L and len(L) == 3; assert pg.evaluate(W)[0] == ['b:i1@0', 'b:m1@1', 't:t1:x@2', 't:t1:x@2', 'symbol@3', 'timer@3']; assert pg.locator('#pp-panel .wr-b .wa-mini .tw').count() == 6 + 3 + 1
    # Neue Wand hinter der offenen, Szene als Vorlage, Name und Zeichen
    pg.click('#pp-panel [data-act="wa-neu"]'); pg.locator('#pp-menu button', has_text='Aufräumen').click(); pg.wait_for_timeout(500); assert pg.evaluate("__S.sheet.waende.map(w => w.l)")[1] == 'Aufräumen' and pg.evaluate(W)[1] == ['symbol@0', 'timer@0'] and pg.evaluate("__S.sheet.waende[1].w[1].c.los") is True
    pg.click('#wa-nb'); pg.click('.wa-dlg [data-n="Pause"]'); pg.click('.wa-dlg [data-szd="ok"]'); pg.wait_for_timeout(400); assert pg.evaluate("[__S.sheet.waende[1].l, __S.sheet.waende[1].ic]") == ['Pause', 'apfel']
    # Umstellen am kleinen Bild, duplizieren, löschen, zurück
    a, b = pg.locator('#pp-panel .wr-t').nth(1).bounding_box(), pg.locator('#pp-panel .wr-t').nth(0).bounding_box(); pg.mouse.move(a['x'] + 70, a['y'] + 40); pg.mouse.down(); pg.mouse.move(a['x'] + 40, a['y'] + 40); pg.mouse.move(b['x'] + 30, b['y'] + 40, steps=8); pg.mouse.up(); pg.wait_for_timeout(500); assert pg.evaluate("__S.sheet.waende[0].l") == 'Pause' and pg.locator('#pp-panel .wr-t.on').get_attribute('data-wi') == '0'
    pg.click('#pp-panel [data-act="wa-menu"][data-i="1"]'); pg.locator('#pp-menu button', has_text='Duplizieren').click(); pg.wait_for_timeout(500); assert pg.evaluate("__S.sheet.waende.map(w => w.l)")[2].endswith(' 2') and len(set(pg.evaluate("__S.sheet.waende.flatMap(w => w.w.map(t => t.i))"))) == sum(len(x) for x in pg.evaluate(W))
    pg.click('#pp-panel [data-act="wa-menu"][data-i="2"]'); pg.locator('#pp-menu button', has_text='löschen').click(); pg.wait_for_timeout(500); assert len(pg.evaluate(W)) == 4; pg.locator('#toast-root button').click(); pg.wait_for_timeout(600); assert len(pg.evaluate(W)) == 5
    assert not lw.errs, lw.errs

def test_wahl_an_der_klasse(lw):
    pg = lw.open(); pg.locator('#cr-kl').click(); pg.locator('[data-cra="klassen"]').click(); pg.wait_for_timeout(400); K = "() => [...document.querySelectorAll('.kl-row')].map(r => r.querySelector('.kl-zg [aria-pressed=\"true\"]').dataset.v)"; assert set(pg.evaluate(K)) == {'folien'}
    pg.click('[data-act="kl-add"]'); pg.keyboard.type('2c'); pg.locator('.kl-row').last.locator('[data-f="stufe"][data-v="gs"]').click(); assert pg.evaluate(K)[-1] == 'wand' and set(pg.evaluate(K)[:-1]) == {'folien'}  # neue Grundschulklasse: Klassenbildschirm vorausgewählt
    pg.locator('.kl-row').last.locator('[data-f="zg"][data-v="folien"]').click(); pg.locator('.kl-row').last.locator('[data-f="stufe"][data-v="os"]').click(); pg.locator('.kl-row').last.locator('[data-f="stufe"][data-v="gs"]').click(); assert pg.evaluate(K)[-1] == 'folien'  # selbst gewählt bleibt gewählt
    pg.locator('.kl-row').first.locator('[data-f="zg"][data-v="wand"]').click(); pg.click('[data-act="kl-save"]'); pg.wait_for_timeout(900); pg.locator('#editor .area-bar [data-v="pres"]').click(); pg.wait_for_timeout(700); assert pg.locator('.wa-wand').count() == 1
    # Umschalten geht auch von dort und zurück; die Wände bleiben gespeichert
    pg.locator('#wa-vorrat [data-wv]').nth(1).click(); pg.wait_for_timeout(400); vor = pg.evaluate(W); pg.click('#wa-mb'); pg.locator('#pp-menu button', has_text='Lieber Folien').click(); pg.wait_for_timeout(800); assert pg.locator('#pp-strip .pp-th').count() > 1 and pg.locator('.wa-wand').count() == 0 and pg.evaluate(W) == vor
    pg.locator('#toast-root button').click(); pg.wait_for_timeout(800); assert pg.locator('.wa-wand .tw').count() == 1; assert not lw.errs, lw.errs

def test_fremde_daten_kommen_nur_geprueft_an(lw):
    pg = auf(lw); pg.evaluate("""() => { __S.sheet.waende = [{ id: 'x"><img src=x onerror=alert(1)>', l: '<b>Hallo</b>'.repeat(9), ic: 'gibtsnicht', w: [{ k: 'karte', c: { r: 'b:m1"><script>' } }, { k: 'karte', i: 'a', c: { r: 'b:m1', mehr: 1 }, sp: 99, b: 'x', v: -4 }, { k: 'laut', c: { th: 1e9 }, sp: -7 }, { k: 'bild', c: { b: 'x' } }, { k: 'text', c: { t: 'y'.repeat(5000), col: 'url(x)' }, sp: 2 }, null, 7] }, 5, null]; __RE(); __RP(); }"""); pg.wait_for_timeout(700)
    assert pg.locator('.wa-wand .tw').count() == 3 and pg.locator('.wa-wand img[src="x"]').count() == 0; pg.locator('#wa-vorrat [data-wv="b:i1"]').click(); pg.wait_for_timeout(500); w = pg.evaluate("__S.sheet.waende"); assert len(w) == 1 and w[0]['ic'] == 'stern' and len(w[0]['l']) <= 24 and w[0]['id'] == 'w0'
    t = w[0]['w']; assert [x['k'] for x in t][:3] == ['karte', 'laut', 'text'] and t[0]['c'] == {'r': 'b:m1'} and t[1]['c'] == {'th': 95} and len(t[2]['c']['t']) == 600 and 'col' not in {k for k in t[2]['c'] if t[2]['c'][k] == 'url(x)'}; assert not lw.errs, lw.errs

def test_tour_und_hilfe_passen_dazu(lw):
    pg = auf(lw); vorschlag(pg); pg.evaluate("localStorage.removeItem('abw.tour'); document.querySelector('#toast-root').innerHTML = ''"); pg.click('#btn-mmore'); pg.wait_for_timeout(200); pg.click('#mmore-pop [data-mm="btn-help"]'); pg.wait_for_timeout(300); assert 'klassenbildschirm statt folien' in pg.locator('#dlg-root .help').inner_text().lower()
    pg.locator('#dlg-root button', has_text='Tour').first.click(); pg.wait_for_selector('.tour-card', timeout=6000); T = {}
    for _ in range(20):
        pg.wait_for_timeout(150); k = pg.locator('#tour-t').inner_text(); T[k] = pg.locator('#tour-root p').inner_text(); s = pg.locator('.tour-spot'); n = pg.locator('#tour-root [data-tour="next"]')
        if k.startswith('Der Klassenbildschirm'): a, b = s.bounding_box(), pg.locator('#wa-vorrat').bounding_box(); assert abs(a['x'] + 6 - b['x']) < 8 and a['height'] > 300
        if not n.count(): break
        n.click()
    assert 'Der Klassenbildschirm entsteht aus der Stunde' in T and 'Mehrere Wände, bedient vom iPad' in T and not any('PowerPoint' in k or 'Folien' in k for k in T) and max(len(x) for x in T.values()) < 300, {k: len(x) for k, x in T.items()}; assert not lw.errs, lw.errs

def test_zwei_blaetter_auf_einer_wand(lw):
    pg = auf(lw); pg.evaluate("""() => { const P = __S.sheet; P.abs = [{ id: 'ab1', active: true }, { id: 'ab2', meta: { nr: '', title: 'Der Dachs', topic: '' }, zrefs: [], blocks: [{ id: 'tz', type: 'tasks', title: '', items: [{ text: 'Male den Dachs.', soz: 'ea' }] }] }]; P.abActive = 0; __RE(); __RP(); }"""); pg.wait_for_timeout(900)
    v = pg.locator('#wa-vorrat').inner_text(); assert 'Male den Igel' in v and 'Male den Dachs' in v and 'AB 2' in v
    [pg.locator('#wa-vorrat .wv-k', has_text=t).last.click() or pg.wait_for_timeout(500) for t in ('Male den Igel', 'Male den Dachs')]; w = pg.locator('.wa-wand').inner_text(); assert 'Male den Igel' in w and 'Male den Dachs' in w
    # Der Text des zweiten Blatts lässt sich von hier ändern, das offene Blatt bleibt offen
    pg.locator('.wa-wand .tw-karte', has_text='Dachs').dblclick(); pg.wait_for_timeout(500); pg.keyboard.press('Control+End'); pg.keyboard.type(' Ganz groß.'); pg.wait_for_timeout(900); assert 'Ganz groß' in pg.locator('.wa-wand').inner_text() and 'Ganz groß' in pg.evaluate("JSON.stringify(__S.sheet)")
    pg.keyboard.press('Escape'); pg.evaluate("__SV()"); pg.wait_for_timeout(900); los = pg.evaluate("__S.sheet.abs.map(a => a.active ? 'x' : (a.blocks || []).map(b => (b.items || []).map(i => i.text)).flat().join())"); assert any('Ganz groß' in x for x in los) or pg.evaluate("__S.sheet.blocks.some(b => (b.items || []).some(i => /Ganz groß/.test(i.text)))"); assert not lw.errs, lw.errs

def test_folien_als_datei_gibt_es_weiter(lw):
    pg = auf(lw); pg.click('#btn-out'); pg.wait_for_timeout(500); assert pg.locator('.ow[data-v="pres"]').count() == 1; pg.click('.ow[data-v="pres"]'); pg.wait_for_timeout(300); assert pg.locator('.fx-info').count() == 1 and pg.locator('.out-fmt').first.inner_text().startswith('PowerPoint'); assert not lw.errs, lw.errs

def test_basis_ohne_die_wahl_und_erste_einrichtung(lw):
    pg = lw.open(init="localStorage.setItem('abw.umfang', JSON.stringify('basis'));"); pg.locator('#cr-kl').click(); pg.locator('[data-cra="klassen"]').click(); pg.wait_for_timeout(400); assert pg.locator('.kl-row').count() >= 1 and pg.locator('.kl-zg').count() == 0
    pg.click('[data-act="kl-add"]'); pg.keyboard.type('1b'); pg.locator('.kl-row').last.locator('[data-f="stufe"][data-v="gs"]').click(); pg.click('[data-act="kl-save"]'); pg.wait_for_timeout(900); assert {k.get('zg') for k in pg.evaluate("__S.prefs.klassen")} == {'folien'}; assert not lw.errs, lw.errs

@pytest.mark.parametrize('hg', ['tafel', 'nacht'])
def test_dunkler_hintergrund_bleibt_lesbar(lw, hg):
    pg = auf(lw); vorschlag(pg); pg.click('[data-pv="wa-hg"]'); pg.wait_for_timeout(300); pg.click(f'.wa-hg [data-k="{hg}"]'); pg.wait_for_timeout(500); pg.keyboard.press('Escape')
    assert pg.evaluate("[...document.querySelectorAll('.wa-wand .tw')].every(e => /255, 255, 255/.test(getComputedStyle(e).backgroundColor))"); pg.screenshot(path=str(__import__('conftest').OUT / f'wand_{hg}.png')); assert not lw.errs, lw.errs
