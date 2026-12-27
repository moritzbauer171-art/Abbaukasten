"""Werkzeuge je Folie: beim Vorbereiten gewählt, beim Weiterklicken wechseln sie von selbst."""
from test_companion_layout import T
from test_grundschule_folien import th

BL = [{'id': 'i1', 'type': 'info', 'kind': 'Merke', 'title': 'Der Igel', 'text': 'Der Igel hält Winterschlaf.', 'pres': True}, {'id': 't1', 'type': 'tasks', 'title': '', 'min': 10, 'items': [T('Male den Igel.'), T('Erzähle vom Igel.', 'pa')]},
      {'id': 't2', 'type': 'tasks', 'title': '', 'min': 4, 'items': [T('Schreibe einen Satz.')]}, {'id': 's1', 'type': 'step', 'tpl': 'frei', 'pp': True, 'fol': 'text', 'title': 'x', 'head': 'Schluss', 'text': 'Sag einen Satz.'}]
ART = "[...document.querySelectorAll('.pr .tw')].map(e => e.className.match(/tw-(\\w+)/)[1]).sort().join(' ')"
FORM = "document.querySelector('.pr .tw-sy b').innerText"
MIN = "document.querySelector('.pr .tw-tm .teil').getAttribute('d').split('M').length - 1"
LIEF = "!!document.querySelector('.pr .tw-tm.run')"

def ed(lw, bl=BL, gs=True):
    pg = lw.open(); lw.grundschule(pg) if gs else None; lw.new_lesson(pg); lw.setup(pg, bl, title='Der Igel'); pg.locator('#editor .area-bar [data-v="pres"]').click(); pg.wait_for_timeout(700); return pg
def waehle(pg, i, v): th(pg, i); pg.click(f'#pp-side [data-act="wz"][data-v="{v}"]'); pg.wait_for_timeout(350)
def dazu(pg, l): pg.click('#pp-side [data-act="wz-neu"]'); pg.locator('#pp-menu button', has_text=l).click(); pg.wait_for_timeout(350)
def zeig(pg, i): pg.evaluate(f"__OP({i})"); pg.wait_for_timeout(600)
def taste(pg, k): pg.keyboard.press(k); pg.wait_for_timeout(450)

def test_werkzeuge_wechseln_mit_der_folie(lw):
    pg = ed(lw); waehle(pg, 2, 'still'); dazu(pg, 'Würfel'); assert 'eigene Auswahl' in pg.locator('#pp-strip .pp-th[data-i="2"] .pp-wz').get_attribute('title'); waehle(pg, 3, 'partner'); assert pg.locator('#pp-side [data-act="wz"][data-v="partner"][aria-pressed="true"]').count() == 1
    zeig(pg, 1); assert pg.evaluate(ART) == 'symbol timer' and pg.evaluate(FORM) == 'Alle zusammen'
    taste(pg, 'ArrowRight'); assert pg.evaluate(ART) == 'symbol timer wuerfel' and pg.evaluate(FORM) == 'Stillarbeit' and pg.evaluate(MIN) == 10
    taste(pg, 'ArrowRight'); assert pg.evaluate(ART) == 'symbol timer' and pg.evaluate(FORM) == 'Partnerarbeit' and pg.evaluate(MIN) == 4
    taste(pg, 'ArrowRight'); assert pg.evaluate(ART) == 'symbol timer' and pg.evaluate(FORM) == 'Alle zusammen'
    taste(pg, 'ArrowLeft'); taste(pg, 'ArrowLeft'); assert pg.evaluate(ART) == 'symbol timer wuerfel' and pg.evaluate(FORM) == 'Stillarbeit'
    # Der Standard der Klasse bleibt davon unberührt
    pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(700); assert [w['k'] for w in pg.evaluate("JSON.parse(localStorage.getItem('abw.tafel')).gk.w")] == ['symbol', 'timer']
    pg.evaluate("__SV()"); pg.wait_for_timeout(1200); assert sorted(pg.evaluate("Object.keys(__S.sheet.wz)")) == ['tasks:t1', 'tasks:t2']
    # Wieder Standard, Rückgängig holt die Wahl zurück
    waehle(pg, 3, ''); assert pg.evaluate("Object.keys(__S.sheet.wz)") == ['tasks:t1'] and pg.locator('#pp-strip .pp-th[data-i="3"] .pp-wz').count() == 0
    pg.click('.bar [data-act="undo"]'); pg.wait_for_timeout(500); assert 'tasks:t2' in pg.evaluate("Object.keys(__S.sheet.wz)")
    assert not lw.errs, lw.errs

def test_laufender_timer_geht_nicht_verloren(lw):
    pg = ed(lw); waehle(pg, 2, 'still'); waehle(pg, 3, 'partner'); waehle(pg, 4, 'still'); zeig(pg, 2); taste(pg, 't'); assert pg.evaluate(LIEF) and pg.evaluate(MIN) == 10
    # Folie mit eigener Zeit: ihr Timer wartet; zurückgeblättert läuft der erste noch
    taste(pg, 'ArrowRight'); assert not pg.evaluate(LIEF) and pg.evaluate(MIN) == 4; taste(pg, 'ArrowLeft'); assert pg.evaluate(LIEF) and pg.evaluate(MIN) == 10
    # Folie ohne eigene Zeit: Der laufende Timer läuft dort weiter, auch neben eigenen Werkzeugen
    taste(pg, 'ArrowRight'); taste(pg, 't'); assert pg.evaluate(LIEF) and pg.evaluate(MIN) == 4; taste(pg, 'ArrowRight'); assert pg.evaluate(FORM) == 'Stillarbeit' and pg.evaluate(LIEF) and pg.evaluate(MIN) == 4
    # Dort angehalten, ist er auch auf seiner Folie angehalten
    taste(pg, 't'); assert not pg.evaluate(LIEF); taste(pg, 'ArrowLeft'); assert not pg.evaluate(LIEF) and pg.evaluate(MIN) == 4
    # Auf einer Folie mit Standard ebenso
    taste(pg, 'ArrowLeft'); taste(pg, 'ArrowLeft'); assert pg.evaluate(LIEF) and pg.evaluate(MIN) == 10 and pg.evaluate(FORM) == 'Alle zusammen'
    assert not lw.errs, lw.errs

def test_timer_startet_mit_der_folie(lw):
    pg = ed(lw); th(pg, 2); pg.check('#pp-side [data-wzlos]'); pg.wait_for_timeout(300); assert pg.evaluate("__S.sheet.blocks[1].timer") == 'auto' and pg.evaluate("__S.sheet.wz || null") is None
    waehle(pg, 1, 'still'); pg.check('#pp-side [data-wzlos]'); pg.wait_for_timeout(300); assert pg.evaluate("__S.sheet.wz['info:i1'].los") is True
    zeig(pg, 0); assert not pg.evaluate(LIEF); taste(pg, 'ArrowRight'); assert pg.evaluate(LIEF) and pg.evaluate(MIN) == 10
    # Nur ein Timer: der auf der Folie ist ausgeblendet, die Taste T meint den an der Wand
    taste(pg, 'ArrowRight'); S = '.pr .pr-stage > .pr-slide '; assert pg.locator(S + '.pr-timer').count() == 1 and not pg.locator(S + '.pr-timer').is_visible()
    taste(pg, 'ArrowRight'); assert pg.locator(S + '.pr-soz').count() == 1 and not pg.locator(S + '.pr-soz').is_visible(); taste(pg, 'ArrowLeft'); assert pg.evaluate(LIEF)
    taste(pg, 't'); assert not pg.evaluate(LIEF) and pg.locator('.pr .pr-timer.run').count() == 0
    # Zurückgeblättert startet er nicht noch einmal von selbst
    taste(pg, 'ArrowRight'); taste(pg, 'ArrowLeft'); assert not pg.evaluate(LIEF)
    assert not lw.errs, lw.errs

def test_szene_ueber_den_werkzeugen_der_folie(lw):
    pg = ed(lw); waehle(pg, 2, 'partner'); dazu(pg, 'Uhr'); zeig(pg, 2); menue = lambda s: (pg.click('.pr [data-p="tools"]'), pg.click(f'.pr-tmenu {s}'), pg.wait_for_timeout(600))
    menue('[data-tsz="still"]'); assert pg.evaluate(ART) == 'symbol timer' and pg.evaluate(FORM) == 'Stillarbeit'; menue('[data-tszx]'); assert pg.evaluate(ART) == 'symbol timer uhr' and pg.evaluate(FORM) == 'Partnerarbeit'
    # Szene ohne Folie, „Weiter“ bringt die Folie mit ihren Werkzeugen zurück
    menue('[data-tsz="auf"]'); assert pg.locator('.pr.pr-ohnef').count() == 1; taste(pg, 'ArrowRight'); assert pg.locator('.pr.pr-ohnef').count() == 0 and pg.evaluate(ART) == 'symbol timer uhr'
    # Im Unterricht dazugenommen: bleibt an der Folie, aber nicht im Standard
    menue('[data-tadd="wuerfel"]'); taste(pg, 'ArrowRight'); assert pg.evaluate(ART) == 'symbol timer'; taste(pg, 'ArrowLeft'); assert pg.evaluate(ART) == 'symbol timer uhr wuerfel'
    assert not lw.errs, lw.errs

def test_nichts_daneben_und_mehrere_auf_einmal(lw):
    pg = ed(lw); waehle(pg, 1, '-'); zeig(pg, 1); r = pg.evaluate("(() => { const a = document.querySelector('.pr .pr-stage > .pr-slide').getBoundingClientRect(), b = document.querySelector('.pr .tfl').getBoundingClientRect(); return [a.left - b.left, b.right - a.right]; })()"); assert pg.locator('.pr .tw').count() == 0 and abs(r[0] - r[1]) < 3
    taste(pg, 'ArrowRight'); assert pg.evaluate(ART) == 'symbol timer'; pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300)
    th(pg, 1); pg.click('#pp-strip .pp-th[data-i="3"]', modifiers=['Shift']); pg.wait_for_timeout(300); pg.click('#pp-side [data-act="wz"][data-v="still"]'); pg.wait_for_timeout(300); assert sorted(pg.evaluate("Object.keys(__S.sheet.wz)")) == ['info:i1', 'tasks:t1', 'tasks:t2']
    # Als Standard der Klasse
    waehle(pg, 4, 'partner'); dazu(pg, 'Uhr'); pg.click('#pp-side [data-act="wz-std"]'); pg.wait_for_timeout(300); assert [w['k'] for w in pg.evaluate("JSON.parse(localStorage.getItem('abw.tafel')).gk.w")] == ['symbol', 'timer', 'uhr'] and 'step:s1' not in pg.evaluate("Object.keys(__S.sheet.wz)")
    assert not lw.errs, lw.errs

def test_kopie_nimmt_werkzeuge_mit(lw):
    pg = ed(lw); waehle(pg, 4, 'partner'); pg.click('.pp-rib [data-pv="pp-dup"]'); pg.wait_for_timeout(400); n = pg.evaluate("__S.sheet.blocks[4].id"); assert pg.evaluate("Object.keys(__S.sheet.wz)") == ['step:s1', 'step:' + n]
    th(pg, 1); waehle(pg, 1, 'still'); pg.click('#pp-side [data-act="pp-unlink"]'); pg.wait_for_timeout(500); K = pg.evaluate("Object.keys(__S.sheet.wz)"); assert len([k for k in K if k.startswith('step:')]) == 3
    assert not lw.errs, lw.errs

def test_fremde_stunde_bringt_nichts_mit_was_nicht_hingehoert(lw):
    """Geteilte Stunden: Unbekannte Werkzeuge, Felder und Werte kommen nicht durch."""
    pg = ed(lw); pg.evaluate("""__S.sheet.wz = { 'info:i1': { w: [{ k: 'text', c: { t: '<img src=x onerror="window.__boese=1">', fs: '20px"><img src=x onerror="window.__boese=1">', col: '"><b>' } }, { k: 'quatsch', c: {} }, { k: 'bild', c: { b: 'x' } }, { k: 'timer', c: { min: 'x', art: '"><i>' } }, { k: 'uhr', f: 1, x: 99999, y: -5, w: 'a', h: 1e9, c: {} }], los: 'ja' }, 'tasks:t1': 'kaputt', 'tasks:t2': { w: 7 } }; __RP()""")
    zeig(pg, 1); assert pg.evaluate(ART) == 'text timer uhr' and pg.locator('.pr .tw-tx').inner_text().startswith('<img') and pg.evaluate("window.__boese || 0") == 0 and pg.evaluate(MIN) == 5 and not pg.evaluate(LIEF)
    taste(pg, 'ArrowRight'); taste(pg, 'ArrowRight'); assert pg.evaluate(ART) == 'symbol timer'; assert not lw.errs, lw.errs

def test_nur_folie_je_klasse_und_oberschule(lw):
    pg = ed(lw, gs=False); th(pg, 2); assert pg.locator('#pp-side [data-ps="wz"]').count() == 0; pg.click('.pp-mehrb'); pg.locator('#pp-menu button', has_text='Folie mit Timer').click(); pg.wait_for_timeout(300)
    assert [x.strip() for x in pg.locator('#pp-side .wz-g button').all_inner_texts()] == ['Standard', 'Einzelarbeit', 'Partnerarbeit', 'Gruppenarbeit', 'Plenum', 'Nichts']; pg.click('#pp-side [data-act="wz"][data-v="gruppe"]'); pg.wait_for_timeout(300)
    zeig(pg, 2); assert pg.evaluate(FORM) == 'Gruppenarbeit' and pg.locator('.pr .tw-tm b').inner_text() == '10:00'; pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300)
    pg.click('#pp-side [data-act="pp-mode"][data-v="folien"]'); pg.wait_for_timeout(300); assert pg.locator('#pp-side [data-ps="wz"]').count() == 0; zeig(pg, 2); assert pg.locator('.pr.pr-tafel').count() == 0; pg.click('.pr [data-p="close"]')
    pg = ed(lw); pg.click('#pp-side [data-act="pp-mode"][data-v="folien"]'); pg.wait_for_timeout(300); assert pg.locator('#pp-side [data-ps="wz"] .wz-g').count() == 0 and pg.locator('#pp-side [data-act="pp-mode"][data-v="tafel"]').count() == 1
    assert not lw.errs, lw.errs
