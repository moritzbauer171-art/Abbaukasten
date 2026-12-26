"""Klassenbildschirm ohne Stunde und Tagesplan mit Bildern: am Rechner und vom Companion-Gerät."""
from test_companion_zoomen import FINGER

TIPP = "([s]) => { const r = document.querySelector(s).getBoundingClientRect(), b = document.querySelector('.lfc-cv').parentElement; ['pointerdown', 'pointerup'].forEach(t => b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', isPrimary: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }))); }"
STAND = "[...document.querySelectorAll('%s .pl-r')].map(e => (e.classList.contains('weg') ? '-' : e.classList.contains('jetzt') ? '>' : '') + e.querySelector('b').textContent).join(' ')"
def start(lw, gs=True, init=None):
    pg = lw.open(init=init); lw.grundschule(pg) if gs else None; pg.click('.brand .logo'); pg.wait_for_timeout(700); pg.click('.hm-hero-a [data-hm="ks"]'); pg.wait_for_timeout(700); return pg
def plan(pg, L):
    for b in L: pg.click(f'[data-plb="{b}"]')
    pg.click('[data-plx="ok"]'); pg.wait_for_timeout(400)

def test_tagesplan_anlegen_abhaken_und_wieder_da(lw):
    pg = start(lw); assert pg.locator('.pr.pr-ohne .tw').count() == 3 and pg.locator('.pr .pr-stage > .pr-slide').evaluate("e => getComputedStyle(e).opacity") == '0' and not pg.locator('.pr [data-p="next"]').is_visible()
    pg.click('.pr .pl-an'); plan(pg, ['kreis', 'deutsch', 'essen', 'mathe']); assert pg.evaluate(STAND % '.pr') == '>Morgenkreis Deutsch Frühstück Mathe'
    pg.click('.pr .pl-r[data-v="0"]'); assert pg.evaluate(STAND % '.pr') == '-Morgenkreis >Deutsch Frühstück Mathe'
    # Ein Klick auf einen späteren Eintrag springt dorthin, die Pfeile gehen einzeln
    pg.click('.pr .pl-r[data-v="3"]'); assert pg.evaluate(STAND % '.pr') == '-Morgenkreis -Deutsch -Frühstück >Mathe'; pg.click('.pr [data-ta="pln"][data-v="-1"]'); assert pg.evaluate(STAND % '.pr') == '-Morgenkreis -Deutsch >Frühstück Mathe'
    # Bearbeiten: umbenennen, umsortieren, streichen, für einen anderen Tag übernehmen
    pg.click('.pr [data-ta="pled"]'); pg.fill('.pl-z[data-i="1"] input[type=text]', 'Schreiben'); pg.click('.pl-z[data-i="3"] [data-plm="-1"]'); pg.click('.pl-z[data-i="0"] [data-pld]')
    tag = pg.evaluate("new Date().getDay() || 7"); n = 2 if tag != 2 else 3; pg.click(f'[data-plt="{n}"]'); pg.click(f'[data-plk="{tag}"]'); pg.click('[data-plx="ok"]'); pg.wait_for_timeout(900)
    P = pg.evaluate("__S.prefs.tagplan.gk"); assert [x['t'] for x in P[str(tag)]] == ['Schreiben', 'Mathe', 'Frühstück'] == [x['t'] for x in P[str(n)]]
    # Szene wechseln, schließen, wieder öffnen: gleiche Szene, gleicher Plan
    pg.click('.pro-szn [data-tsz="still"]'); pg.wait_for_timeout(500); assert pg.locator('.pr .tw-plan').count() == 0 and pg.locator('.pr .tw-tm.run').count() == 1; pg.click('.pro-szn [data-tsz="morgen"]'); pg.wait_for_timeout(700)
    pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(400); assert pg.locator('.pr').count() == 0 and pg.locator('.hm').is_visible(); pg.click('.hm-kl.cur [data-hm="ks"]'); pg.wait_for_timeout(700); assert pg.locator('.pr .pl-r').count() == 3 and pg.locator('.pro-szn [aria-pressed="true"] span').inner_text() == 'Morgenkreis'
    # Schwarz, Tafel und Pfeiltasten: nichts blättert, die Tafel geht auf und zu
    pg.keyboard.press('ArrowRight'); pg.keyboard.press('g'); assert pg.locator('.pro-ovw').count() == 0; pg.keyboard.press('b'); pg.wait_for_timeout(400); assert pg.locator('.pr.pr-boarding').count() == 1 and pg.locator('.pr-pen').is_visible(); pg.keyboard.press('b'); pg.wait_for_timeout(400); assert pg.locator('.pr.pr-boarding').count() == 0 and pg.locator('.pr .pl-r').count() == 3
    assert not lw.errs, lw.errs

def test_uhrzeiten_schieben_den_plan_weiter(lw):
    pg = lw.open(); lw.grundschule(pg)
    pg.evaluate("() => { const d = new Date(), f = m => { const x = Math.max(0, Math.min(1439, d.getHours() * 60 + d.getMinutes() + m)); return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; }; __S.prefs.tagplan = { gk: { [d.getDay() || 7]: [{ b: 'deutsch', t: 'Deutsch', z: f(-90) }, { b: 'mathe', t: 'Mathe', z: f(-5) }, { b: 'sport', t: 'Sport', z: f(60) }] } }; __PF(); }")
    pg.click('.brand .logo'); pg.wait_for_timeout(700); pg.click('.hm-hero-a [data-hm="ks"]'); pg.wait_for_timeout(700); assert pg.evaluate(STAND % '.pr') == '-Deutsch >Mathe Sport'
    pg.click('.pr .pl-r[data-v="1"]'); assert pg.evaluate(STAND % '.pr') == '-Deutsch -Mathe >Sport'

def test_companion_steuert_ohne_stunde(lw):
    pg = start(lw); pad = lw.open('?tafel', viewport={'width': 1180, 'height': 820}); pad.wait_for_selector('.lfc-prw .tw-plan', timeout=10000); pad.evaluate(FINGER); pad.wait_for_timeout(700)
    assert pad.locator('.lfc-seg button').all_inner_texts() == ['Werkzeuge', 'Tafel'] and pad.locator('[data-nav="next"]').count() == 0
    # Plan am iPad anlegen und antippen
    pad.evaluate(TIPP, ['.lfc-prw .tw-plan']); pad.wait_for_timeout(300); pad.click('.lfc-bed [data-ta="pled"]'); pad.wait_for_selector('.pl-dlg', timeout=4000); plan(pad, ['kreis', 'mathe', 'pause']); pad.wait_for_timeout(1200)
    assert pg.evaluate(STAND % '.pr') == '>Morgenkreis Mathe Hofpause' == pad.evaluate(STAND % '.lfc-prw'); assert [x['t'] for x in pg.evaluate("Object.values(__S.prefs.tagplan.gk)[0]")] == ['Morgenkreis', 'Mathe', 'Hofpause']
    pad.evaluate(TIPP, ['.lfc-prw .pl-r[data-v="0"]']); pad.wait_for_timeout(1200); assert pg.evaluate(STAND % '.pr') == '-Morgenkreis >Mathe Hofpause' == pad.evaluate(STAND % '.lfc-prw')
    # Szene und Tafel
    if pad.locator('.lfc-bed [data-sz]').count() == 0: pad.evaluate(TIPP, ['.lfc-prw .tw-plan'])
    pad.click('.lfc-seg button >> nth=1'); pad.wait_for_timeout(300); b = pad.locator('.lfc-cv').bounding_box(); pad.click('[data-tool="pen"]'); pad.mouse.move(b['x'] + 200, b['y'] + 200); pad.mouse.down(); pad.mouse.move(b['x'] + 500, b['y'] + 220, steps=8); pad.mouse.up(); pad.wait_for_timeout(700)
    assert pg.locator('.pr.pr-boarding').count() == 1; pg.click('.pr [data-p="next"]'); pg.wait_for_timeout(400); assert pg.locator('.pr.pr-boarding').count() == 0 and pg.locator('.pr .pl-r').count() == 3
    assert not lw.errs, lw.errs

def test_oberschule_und_basis(lw):
    pg = start(lw, gs=False); assert pg.locator('.pr .tw').count() == 2 and pg.locator('.pro-szn button').count() == 4 and pg.locator('.pro-klw option').count() == 3
    # Klasse wechseln, ohne die offene Stunde anzufassen
    kl = pg.evaluate("__S.klasse"); pg.select_option('.pro-klw select', 'k10'); pg.wait_for_timeout(700); assert pg.locator('.pr.pr-ohne').count() == 1 and pg.locator('.pro-klw select').input_value() == 'k10' and pg.evaluate("__S.klasse") == kl
    pg.click('.pro-szn [data-tsz="gruppe"]'); pg.wait_for_timeout(500); assert pg.locator('.pr .tw-tm.run').count() == 1; pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(300)

def test_basis_ohne_klassenbildschirm(lw):
    pg = lw.open(init="localStorage.setItem('abw.umfang', JSON.stringify('basis'))"); pg.click('.brand .logo'); pg.wait_for_timeout(700); assert pg.locator('.hm-kl').count() == 3 and pg.locator('[data-hm="ks"]').count() == 0
