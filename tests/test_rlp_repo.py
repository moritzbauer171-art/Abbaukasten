"""Rahmenlehrplan: ohne gespeicherte PDF lädt LehrWerk zuerst die Kopie aus dem Repo (rlp/), erst danach die amtliche Adresse."""
import pathlib
PDF = pathlib.Path(__file__).parent.parent / 'rlp' / 'deutsch-go-teil-c.pdf'

import pytest

@pytest.mark.parametrize('kl,f', [('gk', 'deutsch-go-teil-c.pdf'), ('k10', 'deutsch-1-10-teil-c.pdf')])
def test_rlp_aus_repo(lw, kl, f):
    pg = lw.open(); lw.new_lesson(pg); hits = []
    pg.evaluate("k => { __S.sheet.klasse = k; }", kl)
    def gh(route):
        hits.append(route.request.url); route.fulfill(status=200, body=(PDF.parent / f).read_bytes(), headers={'Content-Type': 'application/pdf', 'Access-Control-Allow-Origin': '*'})
    pg.route('**/cdn.jsdelivr.net/gh/**', gh)
    pg.route('**/www.berlin.de/**', lambda r: (hits.append(r.request.url), r.abort()))
    pg.evaluate("() => document.getElementById('btn-rlp').click()"); pg.wait_for_timeout(2500)
    assert any(('cdn.jsdelivr.net/gh/moritzbauer171-art/abbaukasten@main/rlp/' + f) in h for h in hits), hits
    # die geladene Kopie wird angezeigt (blob:), nicht mehr die amtliche Adresse
    src = pg.locator('#rlpv iframe.rlp-pdf').get_attribute('src') if pg.locator('#rlpv iframe.rlp-pdf').count() else ''
    assert src.startswith('blob:') or pg.locator('#rlpv-q').count() == 1, src
    # Fehler aus dem eingebetteten Rahmen der amtlichen Adresse (in der Testumgebung gesperrt) zählen nicht
    errs = [e for e in lw.errs if 'localStorage' not in e]; lw.errs.clear()
    assert not errs, errs
