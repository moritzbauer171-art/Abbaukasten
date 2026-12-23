"""Reihenplanung: Termine aus Unterrichtstagen, Ferien und Ausfall, umsortieren, Stunde anlegen und verknüpfen, Startseite, Export."""
import json, zipfile, io, pytest
R = "() => Object.values(__S.prefs.reihen)[0]"
D = "() => [...document.querySelectorAll('#rp .rp-r .rp-d b')].map(x => x.textContent)"
T = "() => [...document.querySelectorAll('#rp .rp-r')].map(r => (r.querySelector('[data-f=\"t\"]') || {}).value ?? r.querySelector('.rp-tl').textContent)"
PASTE = "([sel, text]) => { const el = document.querySelector(sel); const d = new DataTransfer(); d.setData('text/plain', text); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }"
UHR = "(() => { const O = Date, t0 = new O('2026-12-23T10:00:00').getTime() - O.now(); window.Date = class extends O { constructor(...a) { super(...(a.length ? a : [O.now() + t0])); } static now() { return O.now() + t0; } }; })();"
def start(lw, vp=None, uhr=True):
    pg = lw.open(viewport=vp or {'width': 1440, 'height': 900}, init=UHR if uhr else None); lw.new_lesson(pg); return pg
def auf(lw, alt):
    """Zweites Fenster mit demselben Konto, fertig geladen. Chromium reicht den Speicher von file://-Seiten nicht immer weiter: dann neu öffnen."""
    for _ in range(6):
        alt.evaluate("localStorage.setItem('probe', '1')"); alt.wait_for_timeout(300)
        q = lw.open(viewport={'width': 1440, 'height': 900}, init=UHR); q.wait_for_function('__S.klReady && !!__S.prefs')
        if q.evaluate("localStorage.getItem('probe')"): q.wait_for_timeout(300); return q
        q.close(); alt.wait_for_timeout(1500)
    pytest.skip('Speicher zwischen den Fenstern nicht geteilt')
def neu(pg, name='Kopf oder Herz'):
    pg.keyboard.press('Escape'); pg.keyboard.press('Control+k'); pg.keyboard.type('Neue Reihe'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
    pg.fill('#rp .rp-name', name)
def setz(pg, start='2027-01-04', tage=(1, 4), end=''):
    pg.fill('#rp [data-f="start"]', start); pg.locator('#rp [data-f="start"]').dispatch_event('change')
    for n in tage: pg.click(f'#rp [data-rp="tag"][data-n="{n}"]')
    if end: pg.fill('#rp [data-f="end"]', end); pg.locator('#rp [data-f="end"]').dispatch_event('change')
LISTE = '1. Was ist Aufklärung? – Kants Definition erklären\n2. Lessing: Ringparabel\n3. Empfindsamkeit – Merkmale an Werther zeigen\n4. Sturm und Drang\n5. Prometheus\n6. Kopf oder Herz?\n7. Rückblick\n8. Klausur\n9. Rückgabe'

def test_termine_ferien_und_ausfall(lw):
    pg = start(lw); neu(pg); pg.evaluate(PASTE, ['#rp [data-f="neu"]', LISTE]); pg.wait_for_timeout(200)
    assert pg.evaluate(T)[0] == 'Was ist Aufklärung?' and pg.evaluate("document.querySelector('#rp .rp-r [data-f=\"z\"]').value") == 'Kants Definition erklären' and pg.evaluate(T)[1] == 'Lessing: Ringparabel'
    assert pg.evaluate(D)[0] == '1.'
    setz(pg); d = pg.evaluate(D); assert d == ['Mo 4.1.', 'Do 7.1.', 'Mo 11.1.', 'Do 14.1.', 'Mo 18.1.', 'Do 21.1.', 'Mo 25.1.', 'Do 28.1.', 'Mo 8.2.'], d
    assert any('Winterferien · 1.2. bis 6.2.' in x for x in pg.locator('#rp .rp-off').all_inner_texts())
    pg.locator('#rp [data-rp="bis"]').first.click(); pg.wait_for_timeout(100); assert pg.input_value('#rp [data-f="end"]') == '2027-01-31'
    s = pg.locator('#rp .rp-st').inner_text(); assert '9 Stunden · 8 Termine bis 31.1.' in s and '1 Stunde zu viel' in s, s
    pg.screenshot(path='tests/_out/reihe.png')
    # Donnerstag fällt aus: alles rückt nach, wieder zurück
    pg.locator('#rp .rp-r').nth(3).locator('.rp-d').click(); pg.locator('#rp-pop [data-rp="aus"]').click(); pg.wait_for_timeout(100)
    assert pg.evaluate(D)[3] == 'Mo 18.1.' and any('Do 14.1. fällt aus' in x for x in pg.locator('#rp .rp-off').all_inner_texts())
    pg.locator('#rp [data-rp="doch"]').click(); assert pg.evaluate(D)[3] == 'Do 14.1.'
    # Festes Datum: die anderen weichen aus
    pg.locator('#rp .rp-r').nth(7).locator('.rp-d').click(); pg.fill('#rp-pop [data-pf]', '2027-01-21'); pg.locator('#rp-pop [data-pf]').dispatch_event('change'); pg.wait_for_timeout(150)
    d = pg.evaluate(D); assert d[7] == 'Do 21.1.' and d[5] == 'Mo 25.1.' and d.count('Do 21.1.') == 1, d
    assert not lw.errs, lw.errs

def test_feiertage_minuten_und_speichern(lw):
    pg = start(lw); neu(pg); pg.evaluate(PASTE, ['#rp [data-f="neu"]', 'A\nB\nC\nD']); setz(pg, '2027-03-01', (1,)); d = pg.evaluate(D)
    assert d == ['Mo 1.3.', 'Mo 15.3.', 'Mo 5.4.', 'Mo 12.4.'], d
    pg.fill('#rp [data-f="min1"]', '75'); pg.locator('#rp [data-f="min1"]').dispatch_event('change'); assert '75 Min.' in pg.locator('#rp .rp-r').first.inner_text()
    pg.click('#rp [data-f="be"]'); assert pg.evaluate(D) == ['Mo 1.3.', 'Mo 8.3.', 'Mo 15.3.', 'Mo 22.3.']
    pg.fill('#rp [data-f="frage"]', 'Kopf oder Herz?'); pg.keyboard.press('Escape'); pg.wait_for_timeout(900); assert pg.locator('#rp').count() == 0
    r = pg.evaluate(R); assert r['frage'] == 'Kopf oder Herz?' and r['tage'] == {'1': 75} and len(r['L']) == 4 and r['be'] is False
    q = auf(lw, pg); r2 = q.evaluate(R); assert r2['frage'] == 'Kopf oder Herz?' and [x['t'] for x in r2['L']] == ['A', 'B', 'C', 'D']
    assert not lw.errs, lw.errs

def test_tasten_und_ziehen(lw):
    pg = start(lw); neu(pg); pg.click('#rp [data-f="neu"]'); pg.keyboard.type('Eins'); pg.keyboard.press('Enter'); pg.keyboard.type('Zwei'); pg.keyboard.press('Enter'); pg.keyboard.type('Drei'); pg.keyboard.press('Enter')
    assert pg.evaluate(T) == ['Eins', 'Zwei', 'Drei'] and pg.evaluate("document.activeElement.dataset.f") == 'neu'
    pg.keyboard.press('ArrowUp'); pg.keyboard.press('ArrowUp'); pg.keyboard.press('Enter'); pg.wait_for_timeout(100); pg.keyboard.type('Zweieinhalb'); assert pg.evaluate(T) == ['Eins', 'Zwei', 'Zweieinhalb', 'Drei']
    setz(pg); g = pg.locator('#rp .rp-r').nth(3).locator('.rp-grip').bounding_box(); z = pg.locator('#rp .rp-r').first.bounding_box()
    pg.mouse.move(g['x'] + 5, g['y'] + 10); pg.mouse.down(); pg.mouse.move(g['x'] + 5, z['y'] + 10, steps=12); pg.wait_for_timeout(400); pg.screenshot(path='tests/_out/reihe_zieh.png'); pg.mouse.up(); pg.wait_for_timeout(500)
    assert pg.evaluate(T) == ['Drei', 'Eins', 'Zwei', 'Zweieinhalb'] and pg.evaluate(D)[0] == 'Mo 4.1.' and pg.evaluate("[...document.querySelectorAll('#rp .rp-r')].every(r => !r.style.translate)")
    pg.locator('#rp .rp-r').first.locator('.rp-mn').click(); pg.locator('#rp-pop [data-rp="down"]').click(); assert pg.evaluate(T)[1] == 'Drei'
    pg.locator('#rp .rp-r').first.locator('.rp-mn').click(); pg.locator('#rp-pop [data-rp="del"]').click(); pg.wait_for_timeout(100); assert len(pg.evaluate(T)) == 3
    pg.click('#toast-root button'); pg.wait_for_timeout(200); assert pg.evaluate(T)[0] == 'Eins' and len(pg.evaluate(T)) == 4
    assert not lw.errs, lw.errs

def test_stunde_anlegen_standards_und_rueckweg(lw):
    pg = start(lw); neu(pg); pg.evaluate(PASTE, ['#rp [data-f="neu"]', 'Was ist Aufklärung? – Kants Definition erklären\nErörtern']); setz(pg)
    r = pg.locator('#rp .rp-r').first; r.locator('[data-rp="std"]').click(); pg.fill('#rp-pop [data-sq]', 'sachtext'); pg.wait_for_timeout(150); pg.locator('#rp-pop .rp-si').first.click(); pg.wait_for_timeout(150)
    assert pg.locator('#rp-pop').count() == 1; code = pg.evaluate(R)['L'][0]['s'][0]; pg.mouse.click(700, 60); assert pg.locator('#rp-pop').count() == 0
    pg.locator('#rp .rp-r').first.locator('[data-rp="make"]').click(); pg.wait_for_timeout(1500)
    m = pg.evaluate("({ t: __S.sheet.meta.title, z: __S.sheet.meta.vp.ziel, d: __S.sheet.meta.vp.datum, l: __S.sheet.meta.lesson, id: __S.sheet.id })"); assert m['t'] == 'Was ist Aufklärung?' and m['z'] == 'Kants Definition erklären' and m['d'] == '4.1.2027' and pg.evaluate(R)['L'][0]['sid'] == m['id'], m
    # Standard an einer Aufgabe: im Plan als abgedeckt
    pg.evaluate("c => { const b = __S.sheet.blocks.find(x => x.type === 'tasks'); b.items[0].text = 'Analysieren Sie den Sachtext.'; b.items[0].rlp = [c]; __RE(); }", code); pg.wait_for_timeout(200)
    assert 'Stunde 1 von 2 · Mo 4.1.' in pg.locator('#editor .sv-rp').inner_text(); pg.click('#editor .sv-rp'); pg.wait_for_timeout(500)
    assert pg.locator('#rp .rp-r').first.locator('.rp-c.ok').count() == 1 and '1 Aufgabe' in pg.locator('#rp .rp-r').first.locator('.rp-a').inner_text() and pg.locator('#rp .rp-r').first.locator('.rp-zl').inner_text() == 'Kants Definition erklären'
    pg.screenshot(path='tests/_out/reihe2.png')
    pg.click('#rp [data-rp="stds"]'); pg.wait_for_timeout(600); assert 'Kopf oder Herz' in pg.locator('#dlg-root h2').inner_text(); pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    # Aus der Reihe nehmen: die Stunde bleibt, liegt aber ohne Ordner
    pg.locator('#rp .rp-r').first.locator('.rp-mn').click(); pg.locator('#rp-pop [data-rp="del"]').click(); pg.wait_for_timeout(200); assert pg.evaluate("i => __S.prefs.place[i] || ''", m['id']) == '' and pg.evaluate(T) == ['Erörtern']
    pg.click('#toast-root button'); pg.wait_for_timeout(200); assert pg.evaluate("i => !!__S.prefs.place[i]", m['id'])
    assert not lw.errs, lw.errs

def test_vorhandener_ordner_und_startseite(lw):
    pg = start(lw); pg.evaluate("() => { __S.sheet.meta.title = 'Prometheus'; __SV(); }"); pg.wait_for_timeout(700); sid = pg.evaluate("__S.sheet.id")
    pg.click('#btn-stunden'); pg.click('#mmore-pop [data-mm="btn-lib"]'); pg.wait_for_timeout(300); pg.click('#lib-root [data-act="lib-fnew"]'); pg.fill('#lib-fnew', 'Lyrik'); pg.click('#lib-root [data-act="lib-fnew-ok"]'); pg.wait_for_timeout(200)
    pg.evaluate("s => { __S.prefs.place[s] = __S.prefs.folders.find(f => f.name === 'Lyrik').id; }", sid)
    pg.locator('#lib-root .lib-f', has_text='Lyrik').locator('[data-act="lib-fplan"]').click(); pg.wait_for_timeout(700)
    assert pg.evaluate(T) == ['Prometheus'] and pg.locator('#lib-root .drawer').count() == 0; setz(pg); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.click('.brand .logo'); pg.wait_for_timeout(900); h = pg.locator('.hm-rp').inner_text(); assert 'Als Nächstes' in h and 'Mo 4.1.' in h and 'Prometheus' in h, h
    pg.screenshot(path='tests/_out/reihe_home.png')
    assert not lw.errs, lw.errs

def test_word_datei(lw):
    pg = start(lw); neu(pg); pg.evaluate(PASTE, ['#rp [data-f="neu"]', 'Was ist Aufklärung? – Kant erklären\nLessing & Co']); setz(pg)
    with pg.expect_download() as dl: pg.click('#rp [data-rp="docx"]')
    z = zipfile.ZipFile(io.BytesIO(open(dl.value.path(), 'rb').read())); x = z.read('word/document.xml').decode()
    assert dl.value.suggested_filename.startswith('Reihenplan_') and 'Was ist Aufklärung?' in x and 'Lessing &amp; Co' in x and 'Mo, 4.1.2027' in x
    import xml.dom.minidom; xml.dom.minidom.parseString(x)
    assert not lw.errs, lw.errs

def test_handy(lw):
    pg = start(lw, {'width': 390, 'height': 844}) if False else lw.open(viewport={'width': 390, 'height': 844}, init=UHR); pg.wait_for_timeout(300)
    pg.keyboard.press('Control+k'); pg.keyboard.type('Neue Reihe'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400); pg.evaluate(PASTE, ['#rp [data-f="neu"]', LISTE]); setz(pg); pg.wait_for_timeout(200)
    assert pg.evaluate("document.querySelector('#rp .rp-sc').scrollWidth <= innerWidth + 1"); pg.screenshot(path='tests/_out/reihe_handy.png')
    assert not lw.errs, lw.errs

def test_anderes_geraet_ueberschreibt_den_plan_nicht(lw):
    """Zwei Fenster mit demselben Konto: Das zweite kennt den Plan nicht und speichert eine Einstellung."""
    a = start(lw); b = auf(lw, a)
    neu(a); a.evaluate(PASTE, ['#rp [data-f="neu"]', 'A\nB']); setz(a); a.keyboard.press('Escape'); a.wait_for_timeout(1200)
    assert not b.evaluate("Object.keys(__S.prefs.reihen || {}).length")
    b.wait_for_timeout(3200); b.keyboard.press('Control+k'); b.keyboard.type('Aufgaben'); b.keyboard.press('Enter'); b.wait_for_timeout(1500)
    a = auf(lw, a); r = a.evaluate(R); assert [x['t'] for x in r['L']] == ['A', 'B'] and a.evaluate("__S.prefs.folders.map(f => f.name)") == ['Kopf oder Herz']
    # Gelöschte Reihen kommen nicht zurück
    a.click('#btn-stunden'); a.click('#mmore-pop [data-mm="btn-lib"]'); a.wait_for_timeout(300); a.click('#lib-root [data-act="lib-fmenu"]'); a.click('#lib-root [data-act="lib-fdel"]'); a.click('#lib-root [data-act="lib-fdel-yes"]'); a.wait_for_timeout(900)
    a = auf(lw, a); assert a.evaluate("Object.keys(__S.prefs.reihen || {}).length") == 0 and a.evaluate("__S.prefs.folders.length") == 0
    assert not lw.errs, lw.errs
