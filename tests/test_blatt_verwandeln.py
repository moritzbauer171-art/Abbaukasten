"""Vorhandenes Blatt verwandeln: Word, PDF, Foto und eingefügter Text werden zu Bausteinen.
Die Übungsblätter liegen in fixtures/blaetter und stammen aus blaetter.py (Texte gemeinfrei oder selbst geschrieben)."""
import base64, json
import pytest
from conftest import FIX, NODE

BL = FIX / 'blaetter'
LESEN = """async ([b, n, t]) => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)), f = new File([u], n, { type: t }), V = window.__VW; let d;
  try { d = /docx$/.test(n) ? await V.docx(f) : /pdf$/.test(n) ? await V.pdf(f) : await V.foto([f]); } catch (e) { return { err: e.message }; }
  const T = V.erk(d), k = V.kl(d), sh = V.bau(d, T, k.id); return { kl: k.id, art: T.map(t => t.art).filter(a => a !== 'weg'), meta: sh.meta, B: sh.blocks, weg: T.filter(t => t.art === 'weg').flatMap(t => t.els.map(e => e.txt || '')), n: d.pages.length }; }"""

def lesen(pg, name):
    r = pg.evaluate(LESEN, [base64.b64encode((BL / name).read_bytes()).decode(), name, 'image/jpeg' if name.endswith('jpg') else 'image/png' if name.endswith('png') else ''])
    if r.get('err') == 'NETZ': pytest.skip('Leseprogramm nicht erreichbar')
    assert not r.get('err'), r; return r
def erste(r, typ, k=0): return [b for b in r['B'] if b['type'] == typ][k]
def aufgaben(r): return [i for b in r['B'] if b['type'] == 'tasks' for i in b['items']]
def oeffnen(pg):
    pg.evaluate("() => { const h = document.createElement('button'); h.dataset.cra = 'vw'; document.querySelector('#mmore-pop').append(h); h.click(); h.remove(); }"); pg.wait_for_selector('#vw[data-st="wahl"]')
def verwandeln(pg, name):
    oeffnen(pg); pg.set_input_files('#vw-file', str(BL / name)); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=90000); pg.wait_for_timeout(300)
def ruhig(lw, **k):
    pg = lw.open(**k); pg.emulate_media(reduced_motion='reduce'); return pg

def test_word_blatt(lw):
    r = lesen(lw.open(), 'kafka.docx')
    assert r['kl'] == 'k10' and r['meta']['nr'] == '4' and r['meta']['title'] == 'Franz Kafka – Die Verwandlung' and r['meta']['topic'] == 'Der Anfang der Erzählung'
    m = erste(r, 'material'); assert m['title'].startswith('Franz Kafka: Die Verwandlung') and [g['term'] for g in m['glossary']] == ['Ungeziefer', 'Niedergleiten'] and 'Kurt Wolff' in m['source']
    A = aufgaben(r); assert [a.get('soz', '') for a in A][:2] == ['ea', 'pa'] and len(A) == 5 and A[-1].get('rk') and not any('(EA' in a['text'] for a in A)
    assert A[2]['text'].endswith('\n[[Tabelle 3: Textstelle (Z.) | Erzählweise | Wirkung]]') and A[3]['text'].endswith('\n[[Linien 4]]') # leere Tabelle und Linien stehen in der Aufgabe, zu der sie gehören
    assert erste(r, 'info')['title'] == 'Personaler Erzähler' and erste(r, 'image')['src'].startswith('data:image')
    assert any('Name:' in x for x in r['weg'])

@pytest.mark.parametrize('name,art', [
    ('mondnacht.docx', ['kopf', 'gedicht', 'material', 'aufgaben']),
    ('klausur.docx', ['kopf', 'absatz', 'aufgaben', 'material']),
    ('drama.docx', ['kopf', 'material', 'aufgaben']),
    ('quiz.docx', ['kopf', 'aufgaben', 'tabelle', 'aufgaben', 'linien']),
    ('kasten.docx', ['kopf', 'info', 'material', 'aufgaben']),
])
def test_blattformen(lw, name, art):
    r = lesen(lw.open(), name); assert r['art'] == art, r['art']; A = aufgaben(r); t = json.dumps(r['B'], ensure_ascii=False)
    if name == 'mondnacht.docx': assert erste(r, 'material')['text'].count('\n\n') == 2 and 'a) Markiere' in A[1]['text'] and 'Duncker' in erste(r, 'material')['source'] and not erste(r, 'material', 1)['source']
    if name == 'klausur.docx': assert r['kl'] == 'gk' and 'Bearbeitungszeit' in erste(r, 'text')['text'] and any('Viel Erfolg' in x for x in r['weg'])
    if name == 'drama.docx': assert '**MIRA:**' in erste(r, 'material')['text'] and erste(r, 'material').get('form') != 'gedicht' and len(A) == 4 and A[3].get('rk') and A[3]['text'] == 'Schreibt die Szene weiter.'
    if name == 'quiz.docx': assert '☐ Verb' in A[0]['text'] and A[0]['pts'] == '3 P.' and '___' in A[1]['text'] and len(A) == 4
    if name == 'kasten.docx': assert erste(r, 'info')['kind'] == 'Tipp' and erste(r, 'tasks')['title'] == 'Arbeitsaufträge' and 'Arbeitsaufträge' not in t.replace('"title": "Arbeitsaufträge"', '')

def test_pdf_zwei_spalten_und_luecken(lw):
    pg = lw.open(); r = lesen(pg, 'medien.pdf'); m = erste(r, 'material'); assert r['kl'] == 'k910' and r['art'] == ['kopf', 'material', 'info', 'aufgaben', 'linien']
    assert m['text'].index('Beiträge, die Wut') < m['text'].index('Forscher sprechen') and not any(c in m['text'] for c in ['5 möglichst', '15 Mehrere']) and len(m['glossary']) == 2
    q = lesen(pg, 'quiz.pdf'); assert '\n☐ Verb\n' in aufgaben(q)[0]['text'] and aufgaben(q)[1]['text'].count('___') == 4

def test_zeilenangaben_wandern_mit(lw):
    pg = ruhig(lw); lw.new_lesson(pg); verwandeln(pg, 'medien.pdf')
    sh = pg.evaluate("__VW.S().sh"); t = [i['text'] for b in sh['blocks'] if b['type'] == 'tasks' for i in b['items']]
    assert len(sh['zrefs']) == 2 and '(Z. 1–6)' not in t[0] and '(Z. 1–' in t[0] and 'von Z. ' in t[1], t
    assert 'Zeilenangaben angepasst' in pg.inner_text('.vw-cs') and not pg.locator('[data-k="zeil"]').count()
    # Ohne Zeilennummern im Original lässt sich nichts zuordnen: Hinweis statt stiller Übernahme
    pg.click('[data-vw="neu"]'); pg.set_input_files('#vw-file', str(BL / 'klausur.docx')); pg.wait_for_selector('#vw[data-st="fertig"]'); assert 'Z. 1–9 prüfen' in pg.inner_text('.vw-cs')

def test_pruefen_aendern_uebernehmen(lw):
    pg = ruhig(lw); lw.new_lesson(pg); vorher = pg.evaluate("JSON.stringify(__S.sheet.blocks)"); verwandeln(pg, 'mondnacht.docx')
    arten = lambda: pg.evaluate("__VW.S().T.filter(t => t.art !== 'weg').map(t => t.art)"); assert arten() == ['kopf', 'gedicht', 'material', 'aufgaben']
    assert pg.evaluate("JSON.stringify(__S.sheet.blocks)") == vorher   # bis zum Übernehmen bleibt die offene Stunde, wie sie ist
    pg.locator('.vw-tb', has_text='Aufgaben').click(); pg.click('#vw-pop [data-vw="teilen"]'); pg.locator('.vw-cut').nth(1).click(); pg.wait_for_selector('#vw-pop'); assert arten() == ['kopf', 'gedicht', 'material', 'aufgaben', 'aufgaben']
    pg.click('#vw-pop [data-a="info"]'); pg.wait_for_timeout(400); assert arten()[-1] == 'info'; pg.keyboard.press('Control+z'); pg.wait_for_timeout(400); assert arten()[-1] == 'aufgaben'
    pg.locator('.vw-tb', has_text='Aufgaben').nth(1).click(); pg.click('#vw-pop [data-vw="verb"]'); pg.wait_for_timeout(400); assert arten() == ['kopf', 'gedicht', 'material', 'aufgaben']
    pg.locator('.vw-tb', has_text='Material').click(); pg.click('#vw-pop [data-vw="weg"]'); pg.wait_for_timeout(400); assert arten() == ['kopf', 'gedicht', 'aufgaben']
    pg.locator('.vw-rg.weg').first.click(); pg.click('#vw-pop [data-a="absatz"]'); pg.wait_for_timeout(400); assert 'absatz' in arten()
    pg.select_option('#vw-kls', 'gk'); pg.wait_for_timeout(500); assert 'GRUNDKURS' in pg.inner_text('#vw-neu').upper(); pg.select_option('#vw-dss', 'zeitung'); pg.wait_for_timeout(1200); assert pg.evaluate("__VW.S().sh.meta.design") == 'zeitung'
    pg.click('[data-vw="ok"]'); pg.wait_for_selector('#vw', state='detached'); S = pg.evaluate("({ t: __S.sheet.meta.title, k: __S.sheet.klasse, d: __S.sheet.meta.design, n: __S.sheet.blocks.length, id: __S.sheet.id })")
    assert S['t'].startswith('Mondnacht') and S['k'] == 'gk' and S['d'] == 'zeitung' and S['n'] == 3

def test_zur_offenen_stunde(lw):
    pg = ruhig(lw); lw.new_lesson(pg); lw.setup(pg, [{'id': 'x1', 'type': 'text', 'text': 'Schon da.'}], title='Meine Stunde'); i = pg.evaluate("__S.sheet.id"); verwandeln(pg, 'kasten.docx')
    pg.click('[data-vw="dazu"]'); pg.wait_for_selector('#vw', state='detached'); r = pg.evaluate("({ id: __S.sheet.id, n: (__S.sheet.abs || []).length, t: __S.sheet.meta.title })"); assert r == {'id': i, 'n': 2, 't': 'Ein Vorgang wird beschrieben'}

def test_ablegen_einfuegen_fehler(lw):
    pg = ruhig(lw); lw.new_lesson(pg)
    dt = lambda n, t, b: pg.evaluate_handle("([n, t, b]) => { const d = new DataTransfer(); d.items.add(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], n, { type: t })); return d; }", [n, t, base64.b64encode(b).decode()])
    d = dt('foto.jpg', 'image/jpeg', b'x'); pg.dispatch_event('body', 'dragenter', {'dataTransfer': d}); assert pg.locator('.vw-dzf').count() == 2; pg.dispatch_event('body', 'dragleave', {'dataTransfer': d}); assert not pg.locator('#vw-dz').count()
    d = dt('drama.docx', '', (BL / 'drama.docx').read_bytes()); pg.dispatch_event('body', 'dragenter', {'dataTransfer': d}); assert pg.locator('.vw-dzf').count() == 1; pg.dispatch_event('.vw-dzf', 'drop', {'dataTransfer': d}); pg.wait_for_selector('#vw[data-st="fertig"]'); pg.click('[data-vw="neu"]')
    for n, x in [('alt.doc', 'alte Word-Format'), ('a.odt', 'LibreOffice'), ('b.xlsx', 'Word-Datei (.docx)'), ('kaputt.docx', 'lässt sich nicht öffnen')]:
        pg.set_input_files('#vw-file', {'name': n, 'mimeType': '', 'buffer': b'kaputt'}); pg.wait_for_selector('.vw-err'); assert x in pg.inner_text('.vw-err'); pg.evaluate("document.querySelector('.vw-err').remove()")
    pg.evaluate("() => { const d = new DataTransfer(); d.setData('text/plain', 'Arbeitsblatt 2: Kurzgeschichten\\n\\nLest den Text im Buch auf S. 14.\\n\\n1. Nenne drei Merkmale.\\n2. Erkläre, was ein offenes Ende ist.\\n3. Schreibe ein Ende. (Partnerarbeit, 15 Min.)'); document.querySelector('#vw').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }")
    pg.wait_for_selector('#vw[data-st="fertig"]'); sh = pg.evaluate("__VW.S().sh"); assert [b['type'] for b in sh['blocks']] == ['text', 'tasks'] and len(sh['blocks'][1]['items']) == 3 and sh['meta']['nr'] == '2'
    pg.keyboard.press('Escape'); pg.wait_for_selector('#vw', state='detached')

def test_flug_und_handy(lw):
    pg = lw.open(viewport={'width': 390, 'height': 800}); oeffnen(pg); assert 'ziehen' not in pg.inner_text('.vw-drop'); pg.click('[data-vw="bsp"]')
    pg.wait_for_selector('#vw[data-st="flug"]', timeout=15000); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=20000); pg.wait_for_timeout(300); assert not pg.locator('.vw-st').count() and not pg.locator('.vw-zu').count()
    b = pg.locator('.vw-x').bounding_box(); assert b['x'] + b['width'] <= 390 and pg.get_attribute('#vw', 'data-tab') == 'neu'
    pg.click('[data-vw="tab"][data-v="alt"]'); pg.wait_for_timeout(500); pg.locator('.vw-rg').nth(3).click(); assert pg.locator('#vw-pop').count() == 1
    pg.go_back(); pg.wait_for_timeout(400); assert not pg.locator('#vw-pop').count() and pg.locator('#vw').count() == 1; pg.go_back(); pg.wait_for_timeout(500); assert not pg.locator('#vw').count()   # Zurück schließt erst das Blatt unten, dann das Fenster

def test_einstiege(lw):
    pg = ruhig(lw); pg.click('#btn-stunden'); pg.click('#mmore-pop [data-cra="vw"]'); pg.wait_for_selector('#vw[data-st="wahl"]'); pg.keyboard.press('Escape'); pg.wait_for_selector('#vw', state='detached')
    pg.click('#btn-stunden'); pg.click('#mmore-pop [data-mm="btn-new"]'); pg.click('#dlg-root [data-act="nw-vw"]'); pg.wait_for_selector('#vw[data-st="wahl"]'); assert not pg.locator('#dlg-root .dlg').count(); pg.keyboard.press('Escape'); pg.wait_for_selector('#vw', state='detached')
    pg.click('#btn-stunden'); pg.click('#mmore-pop [data-mm="btn-home"]'); pg.wait_for_timeout(500); pg.click('[data-hm="vw"]'); pg.click('[data-vw="bsp"]'); pg.wait_for_selector('#vw[data-st="fertig"]'); pg.click('[data-vw="ok"]'); pg.wait_for_timeout(700)
    assert pg.evaluate("__S.sheet.meta.title") == 'Der Panther' and pg.locator('#preview .page, #preview-scroll .page').first.is_visible() and not pg.locator('.hm-hero').count()

@pytest.mark.skipif(not NODE, reason='Texterkennung nur mit LW_NODE (Sprachpaket liegt lokal)')
def test_foto(lw):
    pg = ruhig(lw); lw.new_lesson(pg); r = lesen(pg, 'medien_foto.jpg'); assert r['kl'] == 'k910' and r['art'] == ['kopf', 'material', 'info', 'aufgaben', 'linien'] and r['meta']['title'] == 'Soziale Medien und Demokratie'
    m = erste(r, 'material'); assert 'Beiträge, die Wut oder Angst auslösen' in m['text'] and len(m['glossary']) == 2 and len(aufgaben(r)) == 3 and any(a['text'].endswith('\n[[Linien 5]]') for a in aufgaben(r))
    verwandeln(pg, 'medien_foto.jpg'); assert pg.locator('[data-vw="dreh"]').count() == 1 and len(pg.evaluate("__VW.S().sh.zrefs")) == 2
    pg.evaluate("() => { const e = __VW.S().T.find(t => t.art === 'material').els.find(x => /Beiträge/.test(x.txt)); e.q.push({ w: 'Redaktion,', c: 20, box: { x: e.box.x, y: e.box.y, w: 60, h: 12 } }); }"); pg.select_option('#vw-kls', 'k10'); pg.wait_for_timeout(500)
    pg.click('[data-k="wort"]'); pg.wait_for_selector('#vw-wi'); n = pg.evaluate("__VW.S().wq.length"); pg.fill('#vw-wi', 'Zeitung,') if n == 1 else None; pg.keyboard.press('Enter'); pg.wait_for_timeout(700)
    if n == 1: assert 'Zeitung,' in pg.evaluate("__VW.S().sh.blocks.find(b => b.type === 'material').text") and not pg.locator('[data-k="wort"]').count()

ENDE = "() => [...document.querySelectorAll('#vw-neu .page')].map(p => Math.round(p.querySelector('.pg-foot').getBoundingClientRect().top - p.querySelector('.pg-body').lastElementChild.getBoundingClientRect().bottom))"
def test_seiten_laufen_nicht_ueber_und_einpassen(lw):
    """Ein Bild zählt beim Setzen sofort mit seiner Höhe; reicht eine Seite nicht, bietet die Fußleiste das Einpassen an."""
    pg = ruhig(lw, viewport={'width': 412, 'height': 880}); verwandeln(pg, 'schulbuch/b036.pdf'); frei = pg.evaluate(ENDE); assert min(frei) >= 0, frei
    # Etwas mehr Text, dann passt es nicht mehr auf eine Seite
    pg.evaluate("w => { const e = __VW.S().T.find(t => t.art === 'material').els.filter(x => x.t === 'p' && !x.rolle && x.runs).pop(); e.runs.push({ ...e.runs[0], sup: 0, t: ' ' + w }); e.raw += ' ' + w; e.txt += ' ' + w; }", 'Der Text geht noch ein kleines Stück weiter als gedacht. ' * 24); pg.select_option('#vw-kls', 'k10'); pg.wait_for_timeout(900); frei = pg.evaluate(ENDE); assert min(frei) >= 0, frei
    assert pg.evaluate("[...document.querySelectorAll('#vw-neu .blk-img img')].every(i => +i.getAttribute('width') > 0 && +i.getAttribute('height') > 0)")
    b = pg.locator('[data-vw="ein"]'); n = len(frei); assert b.count() == 1, pg.inner_text('.vw-cs')
    if b.get_attribute('aria-pressed') == 'false':
        assert n == 2 and b.inner_text() == 'Auf 1 Seite einpassen'; b.click(); pg.wait_for_timeout(900)
    frei = pg.evaluate(ENDE); assert len(frei) == 1 and frei[0] >= 0 and b.inner_text() == 'Auf 1 Seite eingepasst', frei
    b.click(); pg.wait_for_timeout(900); frei = pg.evaluate(ENDE); assert len(frei) == 2 and min(frei) >= 0 and b.get_attribute('aria-pressed') == 'false'

def test_bild_ohne_gespeicherte_masse(lw):
    """Ältere Bilder ohne Maße: einmal nachsehen, dann steht die Höhe fest."""
    pg = lw.open(); lw.new_lesson(pg); src = pg.evaluate("() => { const c = document.createElement('canvas'); c.width = 400; c.height = 700; c.getContext('2d').fillRect(0, 0, 400, 700); return c.toDataURL('image/jpeg'); }")
    lw.setup(pg, [{'id': 'b1', 'type': 'image', 'src': src, 'w': 0, 'h': 0, 'width': 70, 'caption': 'Hochformat'}, {'id': 't1', 'type': 'tasks', 'title': '', 'items': [{'text': f'Beschreiben Sie Teil {j} des Bildes genau.'} for j in range(9)]}])
    assert pg.locator('#pages .blk-img img').first.get_attribute('height') == '700' and pg.evaluate("document.querySelectorAll('#pages .page').length") == 2

@pytest.mark.parametrize('vp', [{'width': 1440, 'height': 900}, {'width': 390, 'height': 800}])
def test_rangfolge_word_pdf_foto(lw, vp):
    pg = ruhig(lw, viewport=vp); oeffnen(pg); K = pg.locator('.vw-rang .vw-rk'); assert [t.split('\n')[1] for t in K.all_inner_texts()] == ['Word', 'PDF', 'Foto']
    B = [K.nth(i).bounding_box() for i in range(3)]; assert B[0]['width'] > B[1]['width'] > B[2]['width'] and B[0]['height'] > B[1]['height'] > B[2]['height'] and B[2]['x'] + B[2]['width'] < vp['width'], B
