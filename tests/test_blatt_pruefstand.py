"""Prüfstand für „Vorhandenes Blatt verwandeln“: Blätter mit bekanntem Inhalt, dazu Zeilennummern in allen Spielarten (siehe pruefstand/LIESMICH.md)."""
import base64, json, os, pathlib, re
import pytest
from conftest import FIX
from pruefstand.vergleich import nor, pruef

ZN, ZU, SB = FIX / 'blaetter' / 'zeilennummern', FIX / 'blaetter' / 'zufall', FIX / 'blaetter' / 'schulbuch'
LESEN = """async ([b, n]) => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)), f = new File([u], n, { type: /jpg$/.test(n) ? 'image/jpeg' : /png$/.test(n) ? 'image/png' : '' }), V = window.__VW; let d;
  try { d = /docx$/.test(n) ? await V.docx(f) : /pdf$/.test(n) ? await V.pdf(f) : await V.foto([f]); } catch (e) { return { err: e.message }; }
  const T = V.erk(d), k = V.kl(d), sh = V.bau(d, T, k.id); return { art: T.map(t => t.art), meta: sh.meta, B: sh.blocks, lz: (d.lz || 0) + d.pages.reduce((a, p) => a + (p.lz || 0), 0) }; }"""

def stamm(p): return re.sub(r'_(foto|s|h)$', '', p.stem)

def lesen(pg, p):
    r = pg.evaluate(LESEN, [base64.b64encode(p.read_bytes()).decode(), p.name])
    if r.get('err') == 'NETZ': pytest.skip('Leseprogramm nicht erreichbar')
    assert not r.get('err'), (p.name, r); return r

def test_alte_zeilennummern_verschwinden(lw):
    """Am Rand, in jeder Zeile, alle drei oder fünf, als Spalte, im Textfeld, mit Tabulator oder in kopiertem Text."""
    pg = lw.open(); T = json.loads((ZN / 'texte.json').read_text()); a, b = ' '.join(T['Z1']), ' '.join(T['Z2']); falsch = []
    soll = {'p_eine5': [' '.join(T['Z1'][:8])], 'p_neustart': [a, b], 'p_seiten': [a, ' '.join(T['Z2'][:7])]}
    for p in sorted([*ZN.glob('[pw]_*.docx'), *ZN.glob('[pw]_*.pdf')]):
        r = lesen(pg, p); t = ' '.join(nor(x['text']) for x in r['B'] if x['type'] == 'material'); A = [i for x in r['B'] if x['type'] == 'tasks' for i in x['items']]
        if 'gedicht' in p.stem: gut = 'Es war, als hätt der Himmel Die Erde still geküsst, Dass sie im Blütenschimmer Von ihm nun träumen müsst.' in t
        else: gut = all(nor(w) in t for w in soll.get(p.stem, [a]))
        if not gut or re.search(r'(?<!\w)\d{1,3}(?!\w)', t) or len(A) != 3 or not r['lz']: falsch.append((p.name, r['art'], t[:300]))
    assert not falsch, falsch

def test_zahlen_im_text_und_in_tabellen_bleiben(lw):
    pg = lw.open(); r = lesen(pg, ZN / 'g_zahlen_im_text.docx'); t = ' '.join(nor(x['text']) for x in r['B'] if x['type'] == 'material')
    assert 'lasen 5 von 10 Kindern täglich, 15 Prozent sogar mehr als 20 Minuten. Die Studie befragte 25 Schulen in 30 Städten.' in t and not r['lz']
    r = lesen(pg, ZN / 'g_tabelle.pdf'); tb = [b for b in r['B'] if b['type'] == 'table']; assert tb and tb[0]['rows'][1] == ['10', '25', '15'] and not r['lz']

@pytest.mark.parametrize('art', ['docx', 'pdf'])
def test_zufallsblaetter(lw, art):
    pg = lw.open(); falsch = {}
    for p in sorted(ZU.glob(f'*.{art}')):
        ab = pruef(json.loads(p.with_suffix('.json').read_text()), lesen(pg, p))
        if ab: falsch[p.name] = ab
    assert not falsch, falsch

def test_foto_mit_grosser_ueberschrift(lw):
    """Die große Überschrift übersieht die Texterkennung im ersten Durchgang; die Nachlese holt sie."""
    r = lesen(lw.open(), ZU / 'c309_foto.jpg'); assert r['meta']['title'] == 'Dialoge lesen und spielen' and r['art'][:3] == ['kopf', 'material', 'material'], r['meta']

@pytest.mark.parametrize('art', ['pdf', 'png', 'jpg'])
def test_schulbuchseiten(lw, art):
    """Zwei versetzte Spalten, Karikatur mit Sprechblasen, Zeilennummern links und rechts, weiße Aufgabennummern auf Farbe: als PDF, Bildschirmfoto der Seite (_s), des Handys (_h) und Foto."""
    pg = lw.open(); falsch = {}; F = sorted(SB.glob(f'*.{art}')); assert F
    for p in F:
        ab = pruef(json.loads((SB / (stamm(p) + '.json')).read_text()), lesen(pg, p), art != 'pdf')
        if ab: falsch[p.name] = ab
    assert not falsch, falsch

def test_hinweis_auf_alte_zeilennummern(lw):
    pg = lw.open(); pg.emulate_media(reduced_motion='reduce'); pg.evaluate("() => { const h = document.createElement('button'); h.dataset.cra = 'vw'; document.querySelector('#mmore-pop').append(h); h.click(); h.remove(); }")
    pg.wait_for_selector('#vw[data-st="wahl"]'); pg.set_input_files('#vw-file', str(ZN / 'w_tab.docx')); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=60000); assert 'Alte Zeilennummern weggelassen' in pg.inner_text('.vw-cs')

@pytest.mark.skipif(not os.environ.get('LW_BLAETTER'), reason='nur mit eigenem Ordner (pruefstand/alle.py)')
def test_ordner(lw):
    pg = lw.open(); D, art = pathlib.Path(os.environ['LW_BLAETTER']), os.environ.get('LW_ART', 'docx'); F = sorted(D.glob(f'*.{art}')); gut = 0
    for p in F:
        ab = pruef(json.loads((D / (stamm(p) + '.json')).read_text()), lesen(pg, p), art in ('jpg', 'png')); gut += not ab
        for x in ab: print(p.name, *x)
    print(f'{gut} von {len(F)} fehlerfrei')
