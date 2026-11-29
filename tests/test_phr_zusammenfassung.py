"""Formulierungshilfen für die Inhaltszusammenfassung (Deutsch, u. a. 9/10)."""

def test_vorlage_inhaltszusammenfassung(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'p1', 'type': 'phrases', 'title': 'Formulierungshilfen', 'cols': 2, 'groups': [{'head': '', 'text': ''}]}])
    pg.evaluate("__S.sel = 'p1'; __RE()"); pg.wait_for_timeout(400)
    opts = pg.evaluate("[...document.querySelectorAll('#editor select[data-act=\"phr-set\"] option')].map(o => o.textContent)")
    assert any('Inhaltszusammenfassung: Einleitung' in o for o in opts) and any('Redewiedergabe' in o for o in opts), opts
    i = next(k for k, o in enumerate(opts) if 'Inhaltszusammenfassung: Hauptteil' in o)
    pg.evaluate(f"(() => {{ const s = document.querySelector('#editor select[data-act=\"phr-set\"]'); s.selectedIndex = {i}; s.dispatchEvent(new Event('change', {{ bubbles: true }})); }})()"); pg.wait_for_timeout(500)
    G = pg.evaluate("__S.sheet.blocks[0].groups")
    assert any(g['head'] == 'Inhaltszusammenfassung: Hauptteil' and 'Daraufhin' in g['text'] for g in G), G
    assert 'Daraufhin' in pg.locator('#pages .blk-phr').inner_text()
