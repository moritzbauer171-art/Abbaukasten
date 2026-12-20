"""Rahmenlehrplan Deutsch: beide Pläne (1–10 und Oberstufe) kommen aus dem Repo (rlp/), aus jeder Klasse heraus umschaltbar; kein Hochladen mehr."""
import pathlib, pytest
RLP = pathlib.Path(__file__).parent.parent / 'rlp'

def serve(pg, hits, ok=True):
    def gh(route):
        f = route.request.url.split('/')[-1]; hits.append(route.request.url)
        if ok: route.fulfill(status=200, body=(RLP / f).read_bytes(), headers={'Content-Type': 'application/pdf', 'Access-Control-Allow-Origin': '*'})
        else: route.abort()
    pg.route('**/cdn.jsdelivr.net/gh/**', gh); pg.route('**/raw.githubusercontent.com/**', gh)
    pg.route('**/www.berlin.de/**', lambda r: (hits.append(r.request.url), r.abort()))

@pytest.mark.parametrize('kl,first,other', [('gk', 'deutsch-go-teil-c.pdf', 'deutsch-1-10-teil-c.pdf'), ('k10', 'deutsch-1-10-teil-c.pdf', 'deutsch-go-teil-c.pdf')])
def test_beide_plaene_aus_dem_repo(lw, kl, first, other):
    pg = lw.open(); lw.new_lesson(pg); hits = []; serve(pg, hits)
    pg.evaluate("k => { __S.sheet.klasse = k; }", kl)
    pg.evaluate("() => document.getElementById('btn-rlp').click()"); pg.wait_for_timeout(2500)
    assert any(h.endswith('/rlp/' + first) for h in hits), hits
    # kein Hochladen, keine eingebettete amtliche Seite
    assert pg.locator('#rlpv input[type=file]').count() == 0
    assert pg.locator('#rlpv iframe').count() == 0
    assert 'aus dem LehrWerk geladen' in pg.locator('#rlpv .rlpv-f').inner_text()
    # in die andere Stufe umschalten lädt den anderen Plan
    pg.locator('#rlpv [data-rlp="st"][aria-pressed="false"]').click(); pg.wait_for_timeout(2500)
    assert any(h.endswith('/rlp/' + other) for h in hits), hits
    assert pg.locator('#rlpv input[type=file]').count() == 0
    assert not any('berlin.de' in h for h in hits), hits
    assert not lw.errs, lw.errs

def test_ohne_internet_kein_hochladen(lw):
    pg = lw.open(); lw.new_lesson(pg); hits = []; serve(pg, hits, ok=False)
    pg.evaluate("() => document.getElementById('btn-rlp').click()"); pg.wait_for_timeout(2500)
    t = pg.locator('#rlpv').inner_text()
    assert 'ließ sich gerade nicht laden' in t and pg.locator('#rlpv [data-rlp="retry"]').count() == 1
    assert pg.locator('#rlpv input[type=file]').count() == 0
    lw.errs.clear()
