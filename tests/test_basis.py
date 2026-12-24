"""Wächter für den Funktionsumfang „Basis“: nur Arbeitsblatt und Präsentation. Schlägt an, wenn Planung, Tafel, Druck-Extras o. Ä. in Basis auftauchen.
Dazu: Rakete und Arbeitsformen sind in Basis prominent da, und die Wahl Basis/Experte kommt nach dem Anmelden."""
BASIS = "localStorage.setItem('abw.umfang', JSON.stringify('basis'));"
T = lambda t: {'text': t, 'soz': 'ea'}

def vis(pg, sel):
    return pg.locator(sel).evaluate_all("L => L.filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').length")

def texts(pg, sel):
    return ' '.join(pg.locator(sel).all_inner_texts())

def esc(pg):
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)

def test_basis_nur_blatt_und_praesentation(lw):
    pg = lw.open(init=BASIS); lw.new_lesson(pg); pg.wait_for_timeout(500)
    assert pg.evaluate("document.body.classList.contains('basis')")
    # Kopfleiste: keine Tafel, kein Lehrerzimmer; der Rahmenlehrplan bleibt (Planungshilfe fürs Blatt); Chip zeigt „Basis“
    for s in ['#btn-tafel', '#btn-forum']: assert vis(pg, s) == 0, s
    assert vis(pg, '#btn-rlp') == 1
    assert pg.locator('#umfang-chip').inner_text().strip() == 'Basis'
    # keine Stundenzeit in der linken Leiste
    assert vis(pg, '#editor .st-zeit') == 0
    # Bausteine: Kernsatz, Rest aufklappbar; im Grundkurs keine Grundschul-Übungen
    pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(400)
    t = texts(pg, '#bk-list')
    for w in ['Material', 'Aufgaben', 'Infokasten', 'Tabelle', 'Schreibfläche']: assert w in t, w
    for w in ['Filmische Mittel', 'Suchsel', 'Silben', 'Tafelbild', 'Exit-Ticket']: assert w not in t, w
    pg.click('#bk-list [data-act="bk-all"]'); pg.wait_for_timeout(300); t = texts(pg, '#bk-list')
    assert 'Filmische Mittel' in t and 'Zuordnen' in t and 'Suchsel' not in t and 'Tafelbild' not in t
    esc(pg)
    # Strg+K
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(400); t = pg.locator('body').inner_text()
    for w in ['Tafel öffnen', 'Lehrerzimmer', 'Glossieren', 'Unterrichtsschritt']: assert w not in t, w
    assert 'Rahmenlehrplan' in t
    esc(pg)
    # Menü „…“
    pg.click('#btn-mmore'); pg.wait_for_timeout(300); t = texts(pg, '#mmore-pop')
    assert 'Tafel' not in t and 'Lehrerzimmer' not in t and 'Einstellungen' in t; esc(pg)
    # Ausgeben: kein Verlaufsplan, keine digitale Fassung, keine leeren Tippkarten; alle vier Papierformate
    pg.click('#btn-out'); pg.wait_for_timeout(500); t = texts(pg, '#dlg-root')
    for w in ['Verlaufsplan', 'Digital', 'Tippkarten', 'Ganze Stunde', 'Tafelbild']: assert w not in t, w
    for w in ['PDF', 'Word', 'PowerPoint', 'Lehrerfassung', 'A5 als Buch', 'A5 doppelt']: assert w in t, w
    esc(pg)
    # Kartenmenü ohne „Phase und Zeit“
    pg.locator('#editor .card[data-bid] [data-act="menu"]').first.click(); pg.wait_for_timeout(300)
    assert 'Phase und Zeit' not in pg.locator('body').inner_text(); esc(pg)
    # Einstellungen
    pg.click('#btn-mmore'); pg.wait_for_timeout(200); pg.locator('#mmore-pop :text("Einstellungen")').first.click(); pg.wait_for_timeout(500)
    def tab(name):
        pg.locator(f'#editor .set-tabs button:has-text("{name}"), #editor [data-act="set-tab"]:has-text("{name}")').first.click(); pg.wait_for_timeout(300)
        return pg.evaluate("() => [...document.querySelectorAll('#editor .set-card *')].filter(e => e.children.length === 0 && e.getClientRects().length).map(e => e.textContent).join(' ')")
    t = tab('Arbeitsblatt'); assert 'Klausur' not in t
    t = tab('Aussehen'); assert 'Mehr Designs' not in t and 'A5 als Buch' in t and 'A5 doppelt' in t and 'Abstand nach dem Kopf' not in t and 'A4 quer' in t
    t = tab('Präsentation'); assert 'Timer nach der Uhr' not in t and 'Phasenleiste' not in t and 'Sicherungen' not in t
    t = tab('App'); assert 'Startseite von selbst' not in t and 'Basis' in t
    assert not lw.errs, lw.errs

def test_basis_aufgabenkarte_rakete_und_arbeitsform(lw):
    pg = lw.open(init=BASIS); lw.new_lesson(pg); pg.wait_for_timeout(400)
    pg.evaluate("() => { const b = __S.sheet.blocks.find(x => x.type === 'tasks'); b.items = [{ text: 'Beschreiben Sie Olimpia.', soz: 'pa' }]; __RE(); __RP(); }"); pg.wait_for_timeout(500)
    pg.locator('#editor .card:has(.task-ed) .card-h').first.click(); pg.wait_for_timeout(500)
    assert vis(pg, '#editor .task-ed-h .tk-rk') == 1
    assert vis(pg, '#editor .tk-meta .soz.arb [data-act="arb"]') >= 8
    assert vis(pg, '#editor .tk-meta [data-act="soz"]') == 5
    pg.click('#editor .task-ed-h .tk-rk'); pg.wait_for_timeout(400)
    assert pg.evaluate("__S.sheet.blocks.find(x => x.type === 'tasks').items[0].rk") is True
    pg.click('#editor .tk-meta [data-act="arb"][data-v="lesen"]'); pg.wait_for_timeout(400)
    assert 'Lesen' in pg.locator('#editor .arb-sel').inner_text()
    assert not lw.errs, lw.errs

def test_experte_zeigt_alles(lw):
    pg = lw.open(); lw.new_lesson(pg); pg.wait_for_timeout(400)
    assert not pg.evaluate("document.body.classList.contains('basis')")
    assert pg.locator('#umfang-chip').inner_text().strip() == 'Experte'
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(400); assert 'Tafel öffnen' in pg.locator('body').inner_text(); esc(pg)
    pg.click('#btn-out'); pg.wait_for_timeout(500); assert 'Verlaufsplan' in texts(pg, '#dlg-root')
    assert not lw.errs, lw.errs

def test_wahl_nach_anmeldung_und_chip(lw):
    # Konto ohne gespeicherte Wahl: Auswahl erscheint nach dem Anmelden
    pg = lw.open(init="localStorage.removeItem('abw.umfang');"); pg.wait_for_timeout(1500)
    assert pg.locator('#dlg-root .umf-c').count() == 2
    pg.click('#dlg-root .umf-c[data-v="basis"]'); pg.wait_for_timeout(500)
    assert pg.evaluate("document.body.classList.contains('basis')") and pg.locator('#dlg-root .umf-c').count() == 0
    assert pg.evaluate("JSON.parse(localStorage.getItem('fakedb')).ab_einstellungen[0].data.umfang") == 'basis'
    # Chip öffnet die Wahl wieder
    pg.click('#umfang-chip'); pg.wait_for_timeout(300)
    pg.click('#dlg-root .umf-c[data-v="experte"]'); pg.wait_for_timeout(500)
    assert not pg.evaluate("document.body.classList.contains('basis')")
    assert pg.locator('#umfang-chip').inner_text().strip() == 'Experte'
    lw.errs.clear()

def test_basis_startseite_schlank(lw):
    pg = lw.open(init=BASIS); lw.new_lesson(pg); pg.wait_for_timeout(400)
    pg.evaluate("() => { __S.shared = []; __S.sharedAt = Date.now() + 1e9; }")
    pg.click('.brand .logo'); pg.wait_for_timeout(800)
    t = pg.locator('#home-root').inner_text()
    for w in ['Lehrerzimmer', 'Wall of Fame', 'Eine Stunde teilen', 'Von selbst zeigen']: assert w not in t, w
    for w in ['Zuletzt bearbeitet', 'Neu geteilt', 'Geteilte Stunden']: assert w in t, w
    assert pg.locator('#home-root [data-hm="new"]').count() >= 1
    pg.screenshot(path='/tmp/home_basis2.png')
    assert not lw.errs, lw.errs
