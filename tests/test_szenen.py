"""Szenen: ein Tipp stellt die Werkzeuge um; eigene Szenen liegen im Konto."""
from test_werkzeuge_neben_der_folie import start, LAGE, schnitt
from test_companion_bedienfeld import start as mit_pad

ART = "[...document.querySelectorAll('.pr .tw')].map(e => e.className.match(/tw-(\\w+)/)[1]).join(' ')"
def menue(pg, sel): pg.click('.pr [data-p="tools"]'); pg.click(f'.pr-tmenu {sel}'); pg.wait_for_timeout(600)

def test_szene_an_und_wieder_aus(lw):
    pg = start(lw); pg.hover('.pr .tw-timer'); pg.click('.pr .tw-timer [data-ta="set"][data-v="3"]'); pg.keyboard.press('Escape'); vorher = pg.evaluate(ART)
    menue(pg, '[data-tsz="still"]'); assert pg.evaluate(ART) == 'symbol timer' and pg.locator('.pr .tw-sy b').inner_text() == 'Stillarbeit' and pg.locator('.pr .tw-sy svg').count() == 1 and pg.locator('.pr .tw-tm.run').count() == 1
    assert pg.evaluate("document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1") == 10; L = pg.evaluate(LAGE); assert all(schnitt(w[1:], L['f']) < 4 for w in L['w'])
    # Gemerkt wird die eigene Anordnung, nicht die Szene
    pg.wait_for_timeout(500); assert [w['k'] for w in pg.evaluate("JSON.parse(localStorage.getItem('abw.tafel')).gk.w")] == ['symbol', 'timer']
    menue(pg, '[data-tsz="still"]'); assert pg.evaluate(ART) == vorher and pg.locator('.pr .tw-tm.run').count() == 0 and pg.evaluate("document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1") == 3
    # Ohne Folie: groß über die ganze Fläche, „Weiter“ bringt zuerst die Folie zurück
    n = pg.locator('.pr .pr-n').first.inner_text(); menue(pg, '[data-tsz="auf"]'); assert pg.locator('.pr.pr-ohnef').count() == 1 and not pg.locator('.pr .tfl-strip').is_visible() and pg.locator('.pr .tw-timer').bounding_box()['height'] > 500 and pg.locator('.pr [data-p="next"] b').inner_text() == 'Folie zeigen'
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(600); assert pg.locator('.pr.pr-ohnef').count() == 0 and pg.locator('.pr .pr-n').first.inner_text() == n and pg.evaluate(ART) == vorher
    assert not lw.errs, lw.errs

def test_eigene_szene_im_konto(lw):
    pg = start(lw); menue(pg, '[data-tadd="uhr"]'); menue(pg, '[data-tszs]'); pg.keyboard.type('Lesezeit'); pg.click('.sz-dlg [data-szic="buch"]'); pg.check('.sz-dlg .sz-los input'); pg.click('.sz-dlg [data-szd="neu"]'); pg.wait_for_timeout(900)
    P = pg.evaluate("__S.prefs.szenen.gk"); assert len(P) == 1 and P[0]['l'] == 'Lesezeit' and P[0]['ic'] == 'buch' and P[0]['los'] and [w['k'] for w in P[0]['w']] == ['symbol', 'timer', 'uhr']
    menue(pg, '[data-tszx]'); assert pg.evaluate(ART) == 'symbol timer uhr'
    menue(pg, '[data-tsz="still"]'); menue(pg, f'[data-tsz="{P[0]["id"]}"]'); assert pg.evaluate(ART) == 'symbol timer uhr' and pg.locator('.pr .tw-tm.run').count() == 1
    # Vorlage anpassen: Stillarbeit mit 15 Minuten, dann wiederherstellen
    menue(pg, '[data-tsz="still"]'); pg.hover('.pr .tw-timer'); pg.click('.pr .tw-timer [data-ta="set"][data-v="15"]'); pg.keyboard.press('Escape'); menue(pg, '[data-tszs]'); pg.click('.sz-dlg [data-szd="ueber"]'); pg.wait_for_timeout(300)
    menue(pg, '[data-tszx]'); menue(pg, '[data-tsz="still"]'); MIN = "document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1"; assert pg.evaluate(MIN) == 15
    menue(pg, '[data-tszs]'); pg.click('.sz-dlg [data-szd="weg"]'); pg.wait_for_timeout(500); assert pg.evaluate(MIN) == 10
    # Eigene löschen; nach dem Neuladen ist das Konto auf demselben Stand
    menue(pg, f'[data-tsz="{P[0]["id"]}"]'); pg.wait_for_timeout(900); lw.neu_laden(pg); pg.wait_for_function("__S.klReady && __S.prefs.szenen && __S.prefs.szenen.gk", timeout=15000); assert [s['l'] for s in pg.evaluate("__S.prefs.szenen.gk")] == ['Lesezeit']
    assert not lw.errs, lw.errs

def test_ampel_ist_freundlich(lw):
    """Kein Verbot: blau statt rot, Bilder in den Lampen und keine Anweisung an der Wand; nichts ragt aus der Karte."""
    pg = start(lw, laut=True); menue(pg, '[data-tadd="ampel"]'); W = lambda: [x for x in pg.locator('.pr .tw-am i').evaluate_all('e => e.map(i => i.getAttribute("aria-label"))')]
    assert W() == ['Leise', 'Flüstern', 'Reden'] and pg.locator('.pr .tw-am i svg').count() == 3 and pg.locator('.pr .tw-am').inner_text().strip() == ''
    pg.click('.pr .tw-am i.r'); pg.wait_for_timeout(500); r, g, b = pg.locator('.pr .tw-am i.r.on').evaluate("e => getComputedStyle(e).backgroundColor.match(/\\d+/g).map(Number)"); assert b > r
    pg.hover('.pr .tw-ampel'); pg.click('.pr .tw-ampel [data-ta="art"]'); pg.wait_for_timeout(300); assert W() == ['Warten', 'Leise', 'Los'] and pg.locator('.pr .tw-am').inner_text().strip() == ''; pg.keyboard.press('Escape')
    menue(pg, '[data-tsz="partner"]'); menue(pg, '[data-tadd="ampel"]'); assert pg.evaluate("[...document.querySelectorAll('.pr .tw-sy-i > *')].every(e => { const a = e.getBoundingClientRect(), b = e.closest('.tw').getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1; })")
    assert not lw.errs, lw.errs

def test_ampel_und_lautstaerke_nur_auf_wunsch(lw):
    """Von Haus aus fehlen beide in jeder Auswahl; der Haken in den Einstellungen bringt sie zurück und bleibt gespeichert."""
    K = "s => [...document.querySelectorAll(s)].map(e => ([e.dataset.tadd, e.dataset.bdk, e.dataset.tmc].join(' ').match(/ampel|laut/) || [])[0]).filter(Boolean)"
    pg, pad = mit_pad(lw); assert pg.locator('.pr-tmenu [data-tadd]').count() == 11 and pg.evaluate(K, '.pr-tmenu [data-tadd]') == []
    pad.click('.lfc-bed .neu[data-l="tmm"]'); pad.wait_for_timeout(300); assert pad.locator('.lfc-sh [data-tmc*="wuerfel"]').count() == 1 and pad.evaluate(K, '.lfc-sh [data-tmc*="tadd"]') == []; pad.close()
    pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('[data-act=\"settings\"]').click()"); pg.click('#editor [data-act="set-tab"][data-v="pres"]'); h = pg.locator('#editor [data-pref="twLaut"]'); assert not h.is_checked(); h.check(); pg.wait_for_timeout(1500)
    lw.neu_laden(pg); pg.wait_for_function("__S.klReady && __S.prefs.twLaut === true", timeout=15000)
    pg.click('.brand .logo'); pg.wait_for_timeout(600); pg.click('.hm-hero-a [data-hm="ks"]'); pg.wait_for_timeout(700); assert pg.evaluate(K, '.pr-tmenu [data-tadd]') == ['ampel', 'laut']
    pad = lw.open('?tafel', viewport={'width': 1180, 'height': 820}); pad.wait_for_selector('.dock .bed-c', timeout=10000); assert pad.evaluate(K, '.dock [data-bdk]') == ['ampel', 'laut']
    # Wieder aus: Was schon dasteht, lässt sich weiter bedienen und wegnehmen
    pad.click('[data-bdk="ampel"]'); pad.wait_for_timeout(700); pg.evaluate("__S.prefs.twLaut = false; __PF()"); pad.click('[data-bdk="wuerfel"]'); pad.wait_for_timeout(900); assert pad.evaluate(K, '.dock [data-bdk]') == ['ampel']
    pad.click('[data-bdk="ampel"]'); pad.wait_for_timeout(900); assert pad.evaluate(K, '.dock [data-bdk]') == [] and pg.locator('.pr .tw-ampel').count() == 0
    assert not lw.errs, lw.errs

def test_zeit_der_aufgabe_geht_vor(lw):
    from test_companion_layout import T
    pg = start(lw, bl=[{'id': 't1', 'type': 'tasks', 'title': '', 'min': 4, 'items': [T('Lies den Text.')]}]); n = pg.evaluate("document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1"); menue(pg, '[data-tsz="partner"]'); assert n == 4 and pg.evaluate("document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1") == 4 and pg.locator('.pr .tw-sy b').inner_text() == 'Partnerarbeit'

def test_szenen_am_ipad(lw):
    pg, pad = mit_pad(lw); assert [x.strip() for x in pad.locator('.lfc-bed .bed-c.sz').all_inner_texts()] == ['Morgenkreis', 'Stillarbeit', 'Partnerarbeit', 'Aufräumen']
    pad.click('.lfc-bed [data-bsz="still"]'); pad.wait_for_timeout(1100); assert pg.evaluate(ART) == 'symbol timer' and pg.locator('.pr .tw-tm.run').count() == 1 and pad.locator('.lfc-prw .tw-symbol svg').count() == 1 and pad.locator('.lfc-bed [data-bsz="still"].an').count() == 1
    pad.click('.lfc-bed [data-bsz="morgen"]'); pad.wait_for_timeout(1100); assert pg.locator('.pr.pr-ohnef').count() == 1 and pad.locator('.lfc-prw.pr-ohnef .tw-uh.ana').count() == 1 and pad.locator('.lfc-g.wei b').inner_text() == 'Folie zeigen'
    # Schreiben geht erst wieder auf der Folie
    pad.click('.lfc-bot [data-tool="pen"]'); pad.evaluate("__finger([[.2, .5, .5, .5]], 'pen')"); pad.wait_for_timeout(500); assert pad.evaluate("__LB().sl.ink.length") == 0; pad.click('.lfc-bot [data-tool="nav"]')
    n = pg.locator('.pr .pr-n').first.inner_text(); pad.click('.lfc-g.wei'); pad.wait_for_timeout(1000); assert pg.locator('.pr.pr-ohnef').count() == 0 and pg.locator('.pr .pr-n').first.inner_text() == n and pg.evaluate(ART) == 'symbol timer' and pad.locator('.lfc-g.wei b').inner_text() == 'Weiter'
    # Eigene Szene vom iPad aus
    pad.click('.lfc-bed .neu[data-l="tmm"]'); pad.click('.lfc-sh [data-tmc*="wuerfel"]'); pad.wait_for_timeout(900); pad.click('.lfc-bed [data-bszs]'); pad.keyboard.type('Rechenspiel'); pad.click('.sz-dlg [data-szd="neu"]'); pad.wait_for_timeout(1500)
    assert [s['l'] for s in pg.evaluate("__S.prefs.szenen.gk")] == ['Rechenspiel'] and 'Rechenspiel' in pad.locator('.lfc-bed .bed-c.sz.an').inner_text()
    assert not lw.errs, lw.errs

def test_oberschule_hat_eigene_vorlagen(lw):
    pg = start(lw, gs=False); pg.click('.pr [data-p="tools"]'); assert pg.locator('.tm-sz [data-tsz]').all_inner_texts() == ['Einzelarbeit', 'Partnerarbeit', 'Gruppenarbeit', 'Plenum']; pg.click('[data-tsz="gruppe"]'); pg.wait_for_timeout(500); assert pg.locator('.pr .tw-tm b').inner_text() in ('15:00', '14:59') and pg.locator('.pr .tw-sy b').inner_text() == 'Gruppenarbeit'
