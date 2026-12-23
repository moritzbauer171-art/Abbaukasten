"""Selbstkontrolle nach dem Verwandeln und die Meldedatei „Passt nicht“."""
import base64, json
import pytest
from conftest import FIX
from pruefstand.meldung import anlagen, zusammen
from test_blatt_verwandeln import ruhig, verwandeln

BL = FIX / 'blaetter'
# tut: was vor dem Umbau kaputtgeht ('' = nichts, 'absatz' = ein Absatz geht verloren, 'zeile' = eine Zeile wird nie gelesen, 'nummer' = Aufgabe 2 fehlt)
KON = """async ([b, n, tut]) => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)), f = new File([u], n, { type: /png$/.test(n) ? 'image/png' : /jpg$/.test(n) ? 'image/jpeg' : '' }), V = window.__VW; let d;
  try { d = /docx$/.test(n) ? await V.docx(f) : /pdf$/.test(n) ? await V.pdf(f) : await V.foto([f]); } catch (e) { return { err: e.message }; }
  if (tut === 'zeile') { const pg = d.pages[0], Z = {}; pg.wo.forEach(o => { const k = Math.round(o.base / 3); (Z[k] = Z[k] || []).push(o); }); const z = Object.values(Z).filter(z => z.map(o => o.s).join(' ').length > 25)[2]; pg.wo = pg.wo.filter(o => !z.includes(o)); }
  const T = V.erk(d), num = e => /^\\s*\\d+[.)]/.test(e.txt || '') || e.mk && e.mk.k === 'num';
  if (tut === 'absatz') { const t = T.find(t => t.art === 'material' && t.els.filter(e => (e.txt || '').length > 90).length); t.els = t.els.filter(e => e !== t.els.find(e => (e.txt || '').length > 90)); }
  if (tut === 'nummer') { const t = T.find(t => t.art === 'aufgaben' && t.els.filter(num).length > 2); if (!t) return { ohne: 1 }; const e = t.els.filter(num)[1]; t.els = t.els.filter(x => x !== e); }
  return { K: V.kon(d, T, V.bau(d, T, V.kl(d).id)) }; }"""
def kon(pg, p, tut=''):
    r = pg.evaluate(KON, [base64.b64encode(p.read_bytes()).decode(), p.name, tut])
    if r.get('err') == 'NETZ': pytest.skip('Leseprogramm nicht erreichbar')
    assert not r.get('err'), (p.name, r); return r

def test_richtige_blaetter_bleiben_still(lw):
    pg = lw.open(); laut = {}
    for p in [*sorted((BL / 'zufall').glob('*.docx')), *sorted((BL / 'zufall').glob('*.pdf')), *sorted((BL / 'schulbuch').glob('*.pdf')), BL / 'schulbuch' / 'b036_s.png', BL / 'kafka.docx', BL / 'medien.pdf']:
        K = kon(pg, p)['K']
        if K: laut[p.name] = [(k['k'], k['m']) for k in K]
    assert not laut, laut

def test_verlorenes_faellt_auf(lw):
    pg = lw.open()
    for p in sorted((BL / 'schulbuch').glob('*.pdf')):
        assert 'wort' in [k['k'] for k in kon(pg, p, 'absatz')['K']], p.name
        assert 'tinte' in [k['k'] for k in kon(pg, p, 'zeile')['K']], p.name
        r = kon(pg, p, 'nummer'); assert r.get('ohne') or 'nr' in [k['k'] for k in r['K']], (p.name, r)
    p = sorted((BL / 'zufall').glob('*.docx'))[0]; assert 'wort' in [k['k'] for k in kon(pg, p, 'absatz')['K']]

def test_nachtragen_rueckgaengig_und_meldedatei(lw, tmp_path):
    pg = ruhig(lw, viewport={'width': 412, 'height': 880}); verwandeln(pg, 'schulbuch/b009.pdf'); assert 'Selbstkontrolle: nichts aufgefallen' in pg.inner_text('.vw-cs')
    # Ein Wort mitten in einer Zeile wurde nicht gelesen
    w = pg.evaluate("""() => { const S = __VW.S(), P = S.doc.pages[0], e = S.T.find(t => t.art === 'material').els.filter(x => x.t === 'p' && !x.rolle && x.L.length > 2)[0], l = e.L[1], o = P.wo.find(o => Math.abs(o.y - l.y) < 4 && o.x > l.x - 2 && o.x < l.x1); S.probe = l.t; P.wo = P.wo.filter(x => x !== o); P.offen = null; return l.t; }""")
    pg.select_option('#vw-kls', 'k10'); pg.wait_for_timeout(500); b = pg.locator('[data-k="kon"]'); assert b.count() == 1 and 'Selbstkontrolle: 1 Stelle' == b.inner_text(), pg.inner_text('.vw-cs')
    b.click(); assert pg.locator('#vw-kc canvas').count() == 1; text = "() => __VW.S().sh.blocks.find(b => b.type === 'material').text"; vor = pg.evaluate(text)
    pg.fill('#vw-ki', 'NACHGETRAGEN'); pg.click('[data-a="ein"]'); pg.wait_for_timeout(700); assert 'NACHGETRAGEN' in pg.evaluate(text) and 'nichts aufgefallen' in pg.inner_text('.vw-cs'), w
    pg.click('#toast-root button'); pg.wait_for_timeout(700); assert pg.evaluate(text) == vor
    # Dieselbe Stelle als Bild übernehmen
    pg.click('[data-k="kon"]') if pg.locator('[data-k="kon"]').count() else pg.evaluate("() => { __VW.S().kok = null; }"); pg.select_option('#vw-kls', 'k10'); pg.evaluate("() => { __VW.S().kok = null; }"); pg.select_option('#vw-kls', 'gk'); pg.wait_for_timeout(600); n = pg.evaluate("__VW.S().sh.blocks.filter(b => b.type === 'image').length")
    pg.click('[data-k="kon"]'); pg.click('[data-a="bild"]'); pg.wait_for_timeout(700); assert pg.evaluate("__VW.S().sh.blocks.filter(b => b.type === 'image' && b.src).length") == n + 1
    pg.click('[data-vw="meld"]'); pg.fill('#vw-mt', 'Zeile 2 fehlt (ä ö ü).')
    with pg.expect_download(timeout=60000) as d: pg.click('[data-vw="meld-ok"]')
    f = tmp_path / 'm.pdf'; d.value.save_as(f); assert d.value.suggested_filename.startswith('LehrWerk-Meldung_') and d.value.suggested_filename.endswith('.pdf')
    A = anlagen(f.read_bytes()); assert A['original_1.pdf'] == (BL / 'schulbuch' / 'b009.pdf').read_bytes(); D = json.loads(A['meldung.json']); assert D['notiz'] == 'Zeile 2 fehlt (ä ö ü).' and D['blatt']['blocks'] and 'aufgaben' in zusammen(D) and 'data:image' not in A['meldung.json'].decode()
