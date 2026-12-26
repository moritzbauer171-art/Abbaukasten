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
    assert 'Lesen' in pg.locator('#editor [data-act="arb"][aria-pressed="true"]').inner_text()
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


# ---------- Seltenes einen Klick tiefer (Dezember 2026) ----------
BL = "localStorage.setItem('abw.textlinks', '0');"   # wie am Rechner üblich: geschrieben wird auf dem Blatt
LI = "localStorage.setItem('abw.textlinks', '1');"   # Textfelder links, wie auf Handy und Tablet hochkant
def karten(eh=''):
    return [{'id': 'm1', 'type': 'material', 'title': 'Der Umzug', 'text': 'Der alte Buchladen an der Ecke schließt. Nun zieht ein Handyladen ein.', 'glossary': []},
            {'id': 't1', 'type': 'tasks', 'title': 'Arbeitsaufträge', 'items': [{'text': 'Beschreibe, wie die Nachbarn reagieren.', 'soz': 'ea', 'eh': eh}, {'text': 'Untersuche die Sprache.', 'soz': 'pa'}]}]

def auf(pg, bid):
    pg.evaluate("id => { __S.sel = id; }", bid); c = pg.locator(f'#editor .card[data-bid="{bid}"]')
    if 'closed' in c.get_attribute('class'): c.locator('.card-h').click(position={'x': 150, 'y': 15}); pg.wait_for_timeout(400)
    return f'#editor .card[data-bid="{bid}"] '

def mn(pg, bid, was):
    pg.locator(f'#editor .card[data-bid="{bid}"] [data-act="menu"]').click(); pg.wait_for_timeout(200); pg.click(f'#mn [data-mn="{was}"]'); pg.wait_for_timeout(500)

def test_basis_materialkarte_eine_werkzeugzeile(lw):
    pg = lw.open(init=BASIS + LI); lw.new_lesson(pg); lw.setup(pg, karten()); K = auf(pg, 'm1'); W = K + '.mw-wt '
    assert pg.locator(W).bounding_box()['height'] < 50
    for s in ['[data-mwc="b"]', '[data-mwc="i"]', '[data-mwc="u"]', '[data-mwc="m"]', '[data-mwc="gl"]', '.mw-mehr']: assert vis(pg, W + s) == 1, s
    for s in [W + '[data-mwc="h"]', W + '[data-mwc="x"]', W + '[data-mwc="undo"]', W + '.mw-sel', W + '.mw-hy', K + '.mw-wh', K + '[data-act="mat-h"]', K + '[data-act="gl-add"]', K + '[data-act="ocr-open"]', K + '[data-k="mno"]']: assert vis(pg, s) == 0, s
    # „Mehr …“ behält Text und Schreibmarke, die Wahl bleibt beim nächsten Material
    pg.click(K + '.rtx[data-k="text"]'); pg.keyboard.press('Control+End'); pg.keyboard.type(' Neu.')
    pg.click(W + '.mw-mehr'); pg.wait_for_timeout(200); pg.keyboard.type(' Weiter.')
    assert pg.evaluate("__S.sheet.blocks[0].text").endswith('Neu. Weiter.')
    for s in ['[data-mwc="h"]', '[data-mwc="x"]', '.mw-sel-font', '.mw-sel-size', '.mw-hy', '.mw-xg']: assert vis(pg, W + s) == 1, s
    assert vis(pg, W + '[data-mwc="undo"]') == 0   # oben in der Kopfleiste
    pg.click(W + '.mw-xg'); pg.wait_for_timeout(300); assert vis(pg, K + '.mw-big') == 1 and pg.locator(K + '.mw-max').count() == 1
    pg.click(K + '.mw-big'); pg.wait_for_timeout(300); assert pg.locator(K + '.mw-max').count() == 0
    pg.evaluate("__RE()"); assert vis(pg, W + '.mw-sel-font') == 1
    pg.click(W + '.mw-mehr'); pg.wait_for_timeout(200); assert vis(pg, W + '.mw-sel-font') == 0
    # Nummer und Foto-Übernahme hinter der Zeile unten
    pg.click(K + '.more-b'); pg.wait_for_timeout(300); assert vis(pg, K + '.more-in [data-k="mno"]') == 1 and vis(pg, K + '.more-in [data-act="ocr-open"]') == 1
    pg.fill(K + '[data-k="mno"]', '3'); pg.click(K + '.more-b'); pg.wait_for_timeout(400); assert vis(pg, K + '.mno-row [data-k="mno"]') == 1   # gesetzt: bleibt sichtbar
    assert not lw.errs, lw.errs

def test_basis_leeres_material_bietet_foto_an(lw):
    pg = lw.open(init=BASIS + LI); lw.new_lesson(pg); L = karten(); L[0]['text'] = ''; lw.setup(pg, L); K = auf(pg, 'm1')
    assert vis(pg, K + '[data-act="ocr-open"]') == 1

def test_basis_worterklaerung_steht_erst_da_wenn_es_eine_gibt(lw):
    pg = lw.open(init=BASIS + BL); lw.new_lesson(pg); L = karten(); lw.setup(pg, L); K = auf(pg, 'm1'); assert vis(pg, K + '.gl-box') == 0
    L[0]['glossary'] = [{'term': 'Buchladen', 'n': 0, 'text': 'Geschäft für Bücher'}]; lw.setup(pg, L); K = auf(pg, 'm1')
    assert vis(pg, K + '.gl-row') == 1 and vis(pg, K + '[data-act="gl-add"]') == 0
    # Infokasten: Wo links geschrieben wird, bleibt der Knopf (dort gibt es kein „Erklären“ in der Leiste)
    pg2 = lw.open(init=BASIS + LI); lw.new_lesson(pg2); lw.setup(pg2, [{'id': 'i1', 'type': 'info', 'kind': 'Merke', 'title': '', 'text': 'Ein Verlag druckt Bücher.'}]); assert vis(pg2, auf(pg2, 'i1') + '[data-act="gl-add"]') == 1

def test_basis_aufgabenkarte_ruhig_und_erwartung_im_menue(lw):
    pg = lw.open(init=BASIS + BL); lw.new_lesson(pg); lw.setup(pg, karten()); K = auf(pg, 't1')
    assert vis(pg, '#editor .pfx') == 0 and vis(pg, K + '.prog') == 0 and vis(pg, K + '.more-card') == 0 and vis(pg, K + '[data-w="eh"]') == 0
    assert vis(pg, '#editor .card.warn') == 0 and 'Erwartung' not in texts(pg, '#editor')
    assert vis(pg, K + '[data-w="tips"]') == 1 and vis(pg, K + '[data-w="af"]') == 1
    # Ohne Inhalt in der Lehrerfassung kein Umschalter über der Vorschau
    assert vis(pg, '#pv-opts [data-pv="fassung"]') == 0
    mn(pg, 't1', 'ehs'); assert vis(pg, K + '[data-k="items.0.eh"]') == 1
    pg.keyboard.type('nennt zwei Reaktionen'); pg.wait_for_timeout(1500)
    assert pg.evaluate("__S.sheet.blocks[1].items[0].eh") == 'nennt zwei Reaktionen' and vis(pg, '#pv-opts [data-pv="fassung"]') == 2
    pg.click(K + '.tk-z[data-i="1"]'); pg.wait_for_timeout(300); assert vis(pg, K + '[data-act="tx"][data-w="eh"]') == 1
    pg.click('#pv-opts [data-v="lehrer"]'); pg.wait_for_timeout(1200); assert 'nennt zwei Reaktionen' in pg.locator('#pages').inner_text()
    # Überschrift, Zeit, Wahlaufgabe: über ⋯ holen; was benutzt wird, bleibt stehen
    mn(pg, 't1', 'mehr'); assert vis(pg, K + '.more-in [data-k="title"]') == 1
    pg.evaluate("() => { __S.sheet.blocks[1].restart = true; __S.fmtOpen.clear(); __RE(); }"); assert vis(pg, K + '.more-card .more-b') == 1
    assert not lw.errs, lw.errs

def test_basis_vorhandene_erwartung_bleibt_sichtbar(lw):
    pg = lw.open(init=BASIS + BL); lw.new_lesson(pg); lw.setup(pg, karten('zwei Reaktionen')); K = auf(pg, 't1')
    assert vis(pg, K + '[data-act="tx"][data-w="eh"]') == 1 and vis(pg, '#pv-opts [data-pv="fassung"]') == 2

def test_basis_kopf_suche_und_grosse_vorschau_im_menue(lw):
    pg = lw.open(init=BASIS + LI); lw.new_lesson(pg); lw.setup(pg, karten()); assert vis(pg, '#btn-cmd') == 0 and vis(pg, '#btn-wide') == 0 and vis(pg, '#btn-rlp') == 1
    pg.click('#btn-mmore'); pg.wait_for_timeout(200); pg.click('#mmore-pop [data-mm="btn-wide"]'); pg.wait_for_timeout(400)
    assert pg.evaluate("__S.wide") and vis(pg, '#btn-wide') == 1; pg.click('#btn-wide'); pg.wait_for_timeout(400); assert not pg.evaluate("__S.wide") and vis(pg, '#btn-wide') == 0
    pg.click('#btn-mmore'); pg.wait_for_timeout(200); pg.click('#mmore-pop [data-mm="btn-cmd"]'); pg.wait_for_timeout(400); assert pg.evaluate("document.activeElement.tagName") == 'INPUT'; esc(pg)
    pg.set_viewport_size({'width': 1024, 'height': 768}); pg.wait_for_timeout(400); assert vis(pg, '.hd-hist [data-act="undo"]') == 1   # iPad quer: Rückgängig bleibt erreichbar
    assert not lw.errs, lw.errs

def test_basis_handy_alle_knoepfe_in_einer_zeile(lw):
    """Am Handy füllt das Material den Bildschirm: eine Zeile zum Wischen statt „Mehr …“, Schrift und Größe unter „Gestaltung“."""
    pg = lw.open(init=BASIS + LI, viewport={'width': 390, 'height': 844}); lw.new_lesson(pg); lw.setup(pg, karten()); pg.click('#editor .card[data-bid="m1"] .card-h'); pg.wait_for_timeout(300); K = '#editor .card[data-bid="m1"] '; W = K + '.mw-wt '
    assert pg.locator(W).bounding_box()['height'] < 56 and vis(pg, W + '[data-mwc="undo"]') == 1 and vis(pg, W + '.mw-mehr') == 0 and vis(pg, W + '.mw-sel-font') == 0
    pg.click('#hb-kopf [data-v="dz"]'); pg.wait_for_timeout(300); assert vis(pg, '#dz [data-fmtsel="font"]') == 1; assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")

def test_experte_unveraendert(lw):
    pg = lw.open(init=LI); lw.new_lesson(pg); lw.setup(pg, karten()); K = auf(pg, 'm1')
    for s in ['.mw-wh', '.mw-sel-font', '.mw-hy', '[data-mwc="h"]', '[data-mwc="undo"]', '[data-act="mat-h"]', '[data-act="gl-add"]', '[data-act="ocr-open"]', '[data-k="mno"]']: assert vis(pg, K + s) == 1, s
    assert pg.locator('#editor .mw-mehr, #editor .mw-xg').count() == 0 and vis(pg, '#editor .pfx') >= 1 and vis(pg, '#btn-cmd') == 1 and vis(pg, '#btn-wide') == 1 and vis(pg, '#pv-opts [data-pv="fassung"]') == 2
    K = auf(pg, 't1'); assert vis(pg, K + '[data-w="eh"]') == 1 and vis(pg, K + '.more-card') == 1 and vis(pg, K + '.prog') == 1
    pg.locator(K + '[data-act="menu"]').click(); pg.wait_for_timeout(200); assert pg.locator('#mn [data-mn="ehs"], #mn [data-mn="mehr"]').count() == 0
