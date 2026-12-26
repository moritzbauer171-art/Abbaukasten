"""Klassenbildschirm vom iPad aus: im Bild bedienen, alle Werkzeuge in einer Leiste, wenige Tipps."""
import pytest

FING = "() => { window.__f = (t, id, x, y, art) => { const b = document.querySelector('.lfc-cv').parentElement; b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: id, pointerType: art || 'touch', isPrimary: id === 1, button: 0, buttons: 1, pressure: art === 'pen' ? .5 : 0, clientX: x, clientY: y })); }; }"
DA = "() => [...document.querySelectorAll('.pr .tw')].map(e => e.className.match(/tw-(\\w+)/)[1]).join(' ')"
ORT = "s => [...document.querySelectorAll(s + ' .tw')].sort((a, b) => a.offsetTop - b.offsetTop > 60 ? 1 : b.offsetTop - a.offsetTop > 60 ? -1 : a.offsetLeft - b.offsetLeft).map(e => e.className.match(/tw-(\\w+)/)[1]).join(' ')"

def ks(lw, szene='still', groesse=(1180, 820), gs=True):
    pg = lw.open(); lw.grundschule(pg) if gs else None; pg.evaluate("__S.prefs.twLaut = true; __PF()"); pg.click('.brand .logo'); pg.wait_for_timeout(600); pg.click('.hm-hero-a [data-hm="ks"]'); pg.wait_for_timeout(600)
    pad = lw.open('?tafel', viewport={'width': groesse[0], 'height': groesse[1]}); pad.wait_for_selector('.lfc-prw .tw', timeout=10000); pad.evaluate(FING); pad.wait_for_timeout(500)
    if szene: pad.click(f'[data-bsz="{szene}"]'); pad.wait_for_timeout(900)
    if szene == 'still': assert pg.evaluate(DA) == 'symbol timer'; pad.click('[data-bdk="ampel"]'); pad.wait_for_timeout(800)
    return pg, pad
def mitte(pad, sel, dx=.5, dy=.5): r = pad.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }", sel); return r[0] + r[2] * dx, r[1] + r[3] * dy
def tipp(pad, sel, dx=.5, dy=.5): x, y = mitte(pad, sel, dx, dy); pad.evaluate("([x, y]) => { __f('pointerdown', 1, x, y); __f('pointerup', 1, x, y); }", [x, y]); pad.wait_for_timeout(500)
def zieh(pad, a, b, los=True, warten=0):
    pad.evaluate("([x, y]) => __f('pointerdown', 1, x, y)", list(a)); pad.wait_for_timeout(warten); pad.evaluate("([x, y, u, v]) => { for (let i = 1; i <= 12; i++) __f('pointermove', 1, x + (u - x) * i / 12, y + (v - y) * i / 12); }", [*a, *b])
    if los: pad.evaluate("([x, y]) => __f('pointerup', 1, x, y)", list(b)); pad.wait_for_timeout(900)

def test_leiste_ein_tipp_dazu_ein_tipp_weg_und_zurueck(lw):
    pg, pad = ks(lw); assert pg.evaluate(DA) == 'symbol timer ampel' and pad.locator('.dock .bed-c.da').count() == 3
    pad.click('[data-bdk="wuerfel"]'); pad.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol timer ampel wuerfel' and pad.locator('[data-bdk="wuerfel"].da').count() == 1
    # Der laufende Timer fliegt raus und kommt mit „Zurück“ laufend wieder
    assert pg.locator('.pr .tw-tm.run').count() == 1; pad.click('[data-bdk="timer"]'); pad.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol ampel wuerfel'
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol timer ampel wuerfel' and pg.locator('.pr .tw-tm.run').count() == 1
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol timer ampel'
    # Szene wechseln und zurück; Hintergrund
    pad.click('.lfc-szt [data-bsz="auf"]'); pad.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol timer'; pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol timer ampel' and pad.locator('.lfc-szt [data-bsz="still"].an').count() == 1
    vor = pg.evaluate("document.querySelector('.pr').style.getPropertyValue('--tbg')"); pad.click('[data-bdk="@bg"]'); pad.click('[data-bhg="nacht"]'); pad.wait_for_timeout(700); assert pg.evaluate("document.querySelector('.pr').style.getPropertyValue('--tbg')") != vor and pad.locator('[data-bhg="nacht"][aria-pressed="true"]').count() == 1
    assert not lw.errs, lw.errs

def test_tippen_und_drehen_am_timer(lw):
    pg, pad = ks(lw, 'auf'); assert pg.locator('.pr .tw-tm.run').count() == 1; tipp(pad, '.lfc-prw .tw-timer', .5, .06); assert pg.locator('.pr .tw-tm.run').count() == 0; tipp(pad, '.lfc-prw .tw-tm'); assert pg.locator('.pr .tw-tm.run').count() == 1
    # Von oben nach links unten gedreht: 20 Minuten. Die Klasse sieht das Rad mit, danach läuft der Timer mit der neuen Zeit weiter
    x, y = mitte(pad, '.lfc-prw .tw-tm svg'); r = pad.evaluate("document.querySelector('.lfc-prw .tw-tm svg').getBoundingClientRect().width") * .38
    pad.evaluate("([x, y, r]) => { __f('pointerdown', 1, x, y - r); for (let i = 1; i <= 24; i++) { const a = -i * 5 * Math.PI / 180; __f('pointermove', 1, x + r * Math.sin(a), y - r * Math.cos(a)); } }", [x, y, r]); pad.wait_for_timeout(500)
    assert pad.locator('.lfc-prw .waehl b').inner_text().startswith('20') and pg.locator('.pr .waehl b').inner_text().startswith('20')
    pad.evaluate("([x, y, r]) => { const a = -120 * Math.PI / 180; __f('pointerup', 1, x + r * Math.sin(a), y - r * Math.cos(a)); }", [x, y, r]); pad.wait_for_timeout(700)
    assert pg.locator('.pr .waehl').count() == 0 and pg.locator('.pr .tw-tm.run').count() == 1 and pg.locator('.pr .tw-timer .min [aria-pressed="true"]').get_attribute('data-v') == '20'
    # Über die Zwölf hinaus springt er nicht von einer Minute auf sechzig
    pad.evaluate("([x, y, r]) => { __f('pointerdown', 1, x - r * .87, y + r * .5); for (let i = 1; i <= 30; i++) { const a = (-120 + i * 5) * Math.PI / 180; __f('pointermove', 1, x + r * Math.sin(a), y - r * Math.cos(a)); } }", [x, y, r]); assert pad.locator('.lfc-prw .waehl b').inner_text().startswith('1\n')
    pad.evaluate("([x, y, r]) => __f('pointerup', 1, x + r * .5, y - r * .87)", [x, y, r]); pad.wait_for_timeout(300)

def test_ziehen_tauscht_und_entfernt(lw):
    pg, pad = ks(lw); vor = pg.evaluate(ORT, '.pr'); assert vor == 'symbol timer ampel'
    zieh(pad, mitte(pad, '.lfc-prw .tw-ampel', .5, .04), mitte(pad, '.lfc-prw .tw-symbol')); assert pg.evaluate(ORT, '.pr') == 'ampel timer symbol' == pad.evaluate(ORT, '.lfc-prw') and pg.evaluate(DA) == 'symbol timer ampel'
    # Der Timer lässt sich nach kurzem Halten auch an der Scheibe ziehen
    zieh(pad, mitte(pad, '.lfc-prw .tw-tm', .5, .2), mitte(pad, '.lfc-prw .tw-ampel'), warten=520); assert pg.evaluate(ORT, '.pr') == 'timer ampel symbol'
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(ORT, '.pr') == 'ampel timer symbol'
    # Neben die anderen gezogen: gleitet zurück. Nach unten hinaus: weg
    zieh(pad, mitte(pad, '.lfc-prw .tw-ampel', .5, .04), mitte(pad, '.lfc-prw .tw-ampel', .6, .3)); assert pg.evaluate(ORT, '.pr') == 'ampel timer symbol'
    zieh(pad, mitte(pad, '.lfc-prw .tw-ampel', .5, .04), (500, 790), los=False); assert pad.locator('.lfc-weg.an').count() == 1; pad.evaluate("__f('pointerup', 1, 500, 790)"); pad.wait_for_timeout(800); assert pg.evaluate(DA) == 'symbol timer' and pad.locator('.lfc-weg').count() == 0
    # Die Anordnung übersteht das Speichern als Szene
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(700); pad.click('.lfc-szt [data-bszs]'); pad.fill('.sz-dlg input[type=text]', 'Lesen'); pad.click('.sz-dlg [data-szd="neu"]'); pad.wait_for_timeout(900); pad.click('.lfc-szt [data-bsz="auf"]'); pad.wait_for_timeout(700)
    pad.locator('.lfc-szt .sz', has_text='Lesen').click(); pad.wait_for_timeout(900); assert pg.evaluate(ORT, '.pr') == 'ampel timer symbol'
    assert not lw.errs, lw.errs

def test_zwei_finger_zeigen_ein_werkzeug_gross(lw):
    pg, pad = ks(lw); x, y = mitte(pad, '.lfc-prw .tw-symbol', .5, .4)
    Z = "([x, y, a, b]) => { __f('pointerdown', 1, x - a, y); __f('pointerdown', 2, x + a, y); for (let i = 1; i <= 8; i++) { const d = a + (b - a) * i / 8; __f('pointermove', 1, x - d, y); __f('pointermove', 2, x + d, y); } __f('pointerup', 2, x + b, y); __f('pointerup', 1, x - b, y); }"
    pad.evaluate(Z, [x, y, 40, 90]); pad.wait_for_timeout(900); assert pg.locator('.pr .tw-symbol.gross').count() == 1; x, y = mitte(pad, '.lfc-prw .tw-symbol'); pad.evaluate(Z, [x, y, 120, 50]); pad.wait_for_timeout(900); assert pg.locator('.pr .tw.gross').count() == 0

def test_notiz_und_direkte_tipps(lw):
    pg, pad = ks(lw, 'auf'); pad.click('[data-bdk="text"]'); pad.wait_for_selector('.lfc-bed textarea', timeout=5000); pad.fill('.lfc-bed textarea', 'Turnbeutel mitbringen'); pad.wait_for_timeout(700); assert pg.locator('.pr .tw-tx').inner_text() == 'Turnbeutel mitbringen'
    pad.click('.lfc-bed [data-bz0]'); pad.click('[data-bdk="gruppen"]'); pad.wait_for_timeout(900); tipp(pad, '.lfc-prw .tw-gruppen'); assert pg.locator('.pr .tw-gr > div').count() >= 2; vor = pg.locator('.pr .tw-gr').inner_text(); tipp(pad, '.lfc-prw .tw-gruppen'); assert pg.locator('.pr .tw-gr').inner_text() == vor, 'Fertige Gruppen mischt ein Tipp nicht neu'

@pytest.mark.parametrize('g', [(1133, 744), (1024, 768), (820, 1180), (390, 844), (844, 390)])
def test_alles_erreichbar_auf_jedem_geraet(lw, g):
    pg, pad = ks(lw, None, g); flach = g == (844, 390)
    if flach: pad.click('[data-l="tmm"]'); pad.wait_for_timeout(300)
    pad.click('[data-bdk="wuerfel"]'); pad.wait_for_timeout(800); assert 'wuerfel' in pg.evaluate(DA)
    if flach: pad.locator('.lfc-sh [data-l="nomenu"]').last.click(); pad.click('[data-l="szs"]'); pad.wait_for_timeout(200)
    pad.click('[data-bsz="partner"]'); pad.wait_for_timeout(900); assert pg.evaluate(DA) == 'symbol timer'
    if g[0] > 1000: assert pad.evaluate("() => ['.lfc-szt', '.dock'].every(s => { const r = document.querySelector(s); return r.scrollWidth <= r.clientWidth + 2; })"), 'Szenen und Werkzeuge ohne Schieben zu sehen'
    assert not lw.errs, lw.errs

FARBE = "s => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n; }"
vorn = lambda pg: pg.evaluate(FARBE, '.pr .pr-stage > .pr-ink'); hier = lambda pad: pad.evaluate(FARBE, '.lfc-cv')
def strich(pad, art='touch', y=.3): a, b = mitte(pad, '.lfc-board', .1, y), mitte(pad, '.lfc-board', .5, y + .1); pad.evaluate("([x, y, u, v, art]) => { __f('pointerdown', 1, x, y, art); for (let i = 1; i <= 12; i++) __f('pointermove', 1, x + (u - x) * i / 12, y + (v - y) * i / 12, art); __f('pointerup', 1, u, v, art); }", [*a, *b, art]); pad.wait_for_timeout(500)

def test_ueberall_schreiben_je_szene(lw):
    pg, pad = ks(lw)
    # Der Pencil schreibt sofort über die Werkzeuge, ohne dass etwas gewählt ist; der Finger bedient weiter
    strich(pad, 'pen'); assert vorn(pg) > 400 and hier(pad) > 400 and pg.evaluate(DA) == 'symbol timer ampel' and float(pg.locator('.pr .pr-stage > .pr-ink').evaluate('e => getComputedStyle(e).opacity')) == 1
    # Gleiche Stelle auf beiden Geräten
    LAGE = "s => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3) if (d[(y * c.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0 / c.width, x1 / c.width, y0 / c.height, y1 / c.height]; }"
    a, b = pg.evaluate(LAGE, '.pr .pr-stage > .pr-ink'), pad.evaluate(LAGE, '.lfc-cv'); assert all(abs(p - q) < .01 for p, q in zip(a, b)), (a, b); assert abs(a[0] - .1) < .02 and abs(a[2] - .3) < .02, a
    # Andere Szene, andere Seite; zurück ist alles wieder da
    pad.click('.lfc-szt [data-bsz="auf"]'); pad.wait_for_timeout(900); assert vorn(pg) == 0 == hier(pad); pad.click('.lfc-szt [data-bsz="still"]'); pad.wait_for_timeout(900); assert vorn(pg) > 400 and hier(pad) > 400
    # Stiftleiste offen: „Zurück“ nimmt Striche und Werkzeuge der Reihe nach zurück
    n = vorn(pg); pad.click('[data-bdk="@st"]'); strich(pad, 'pen', y=.6); assert vorn(pg) > n + 300; pad.click('.lfc-bed [data-bz0]'); pad.click('[data-bdk="wuerfel"]'); pad.wait_for_timeout(700); assert 'wuerfel' in pg.evaluate(DA)
    pad.click('[data-l="rueck"]'); pad.wait_for_timeout(700); assert 'wuerfel' not in pg.evaluate(DA) and vorn(pg) > n + 300; pad.click('[data-l="rueck"]'); pad.wait_for_timeout(500); assert abs(vorn(pg) - n) < 60
    # Der Finger bedient danach wieder
    pad.click('[data-bdk="ampel"]'); pad.wait_for_timeout(700); tipp(pad, '.lfc-prw .tw-ampel i.g'); assert pg.locator('.pr .tw-ampel i.g.on').count() == 1
    # Alles weg, ohne Nachfrage, und zurück; am Rechner zugemacht und wieder auf: noch da
    pad.click('.lfc-board', position={'x': 5, 'y': 5}); pad.click('[data-bdk="@st"]'); pad.click('.lfc-bed [data-l="clr"]'); pad.wait_for_timeout(500); assert vorn(pg) == 0; pad.click('.lfc-bed [data-l="undo"]'); pad.wait_for_timeout(1300); assert vorn(pg) > 400
    pg.click('.pr [data-p="close"]'); pg.wait_for_timeout(400); pg.click('.hm-hero-a [data-hm="ks"]'); pg.wait_for_timeout(900); assert vorn(pg) > 400
    assert not lw.errs, lw.errs

def test_am_rechner_ueber_die_werkzeuge_schreiben(lw):
    pg, pad = ks(lw); pg.click('.pr [data-p="pen"]'); pg.mouse.move(300, 300); pg.mouse.down(); pg.mouse.move(700, 420, steps=8); pg.mouse.up(); pad.wait_for_timeout(900); assert vorn(pg) > 400 and hier(pad) > 400
    pg.click('.pr [data-p="laser"]'); pg.click('.pr .tw-ampel i.y'); pad.wait_for_timeout(300); assert pg.locator('.pr .tw-ampel i.y.on').count() == 1

def test_mit_dem_finger_schreiben_und_radieren(lw):
    pg, pad = ks(lw, groesse=(820, 1180)); pad.click('[data-bdk="@st"]'); pad.click('.lfc-bed .lfc-col >> nth=1'); strich(pad); assert vorn(pg) > 400 and pg.evaluate(DA) == 'symbol timer ampel'
    assert pg.evaluate("() => { const c = document.querySelector('.pr .pr-stage > .pr-ink'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) return d[i - 3] > 180 && d[i - 1] < 120; }"), 'rot'
    pad.click('.lfc-bed [data-tool="er"]'); strich(pad); assert vorn(pg) == 0; pad.click('[data-bdk="@st"]'); tipp(pad, '.lfc-prw .tw-ampel i.g'); assert pg.locator('.pr .tw-ampel i.g.on').count() == 1

def bilddatei(farbe=(200, 40, 40), g=(1800, 1200)):
    import io, random
    from PIL import Image, ImageDraw
    random.seed(1); im = Image.new('RGB', g, farbe); d = ImageDraw.Draw(im)
    for _ in range(1500): x, y = random.randrange(g[0]), random.randrange(g[1]); d.ellipse([x, y, x + 40, y + 40], fill=tuple(random.randrange(256) for _ in range(3)))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=92); return {'name': 'foto.jpg', 'mimeType': 'image/jpeg', 'buffer': b.getvalue()}
GELADEN = "s => { const i = document.querySelector(s); return !!i && i.complete && i.naturalWidth > 600 ? [i.naturalWidth, i.naturalHeight] : null; }"

def test_foto_vom_ipad_steht_vorn(lw):
    pg, pad = ks(lw)
    with pad.expect_file_chooser() as fc: pad.click('[data-bdk="bild"]')
    fc.value.set_files(bilddatei()); pad.wait_for_function(GELADEN, arg='.lfc-prw .tw-bild img', timeout=25000); assert pg.evaluate(GELADEN, '.pr .tw-bild img') == [1700, 1133] and pg.evaluate(DA) == 'symbol timer ampel bild'
    # Drehen, füllen, groß; ersetzen behält den Platz
    tipp(pad, '.lfc-prw .tw-bild'); pad.click('.lfc-bed [data-ta="dr"]'); pad.wait_for_timeout(600); assert pg.locator('.pr .tw-bi[data-dr="1"]').count() == 1 and pad.locator('.lfc-prw .tw-bi[data-dr="1"] img').evaluate('e => e.naturalWidth') == 1700
    alt = pg.locator('.pr .tw-bild img').get_attribute('data-bild')
    with pad.expect_file_chooser() as fc: pad.click('.lfc-bed [data-ta="neu"]')
    fc.value.set_files(bilddatei((20, 60, 200), (900, 1200))); pad.wait_for_function("a => { const i = document.querySelector('.lfc-prw .tw-bild img'); return i && i.dataset.bild !== a && i.complete && i.naturalWidth === 900; }", arg=alt, timeout=20000); assert pg.locator('.pr .tw-bild').count() == 1
    # Weg und zurück; als Hintergrund
    pad.click('.lfc-bed [data-ta="x"]'); pad.wait_for_timeout(600); assert pg.locator('.pr .tw-bild').count() == 0; pad.click('[data-l="rueck"]'); pad.wait_for_timeout(800); assert pg.evaluate(GELADEN, '.pr .tw-bild img') == [900, 1200]
    pad.click('[data-bdk="@bg"]')
    with pad.expect_file_chooser() as fc: pad.click('[data-bhg="@foto"]')
    fc.value.set_files(bilddatei((30, 160, 80))); pad.wait_for_function("() => /url\\(/.test(document.querySelector('.lfc-prw').style.getPropertyValue('--tbg'))", timeout=20000); assert 'url(' in pg.evaluate("document.querySelector('.pr').style.getPropertyValue('--tbg')")
    # Nichts davon landet im Konto oder in der Ablage
    assert 'image/jpeg' not in pg.evaluate("JSON.stringify(__S.prefs)") and pg.evaluate("(localStorage.getItem('fakedb') || '').includes('image/jpeg')") is False
    # Ein zweites Gerät holt sich das Bild nach
    zwei = lw.open('?tafel', viewport={'width': 820, 'height': 1180}); zwei.wait_for_function(GELADEN, arg='.lfc-prw .tw-bild img', timeout=20000)
    assert not lw.errs, lw.errs

def test_bild_vom_rechner(lw):
    pg, pad = ks(lw, 'auf')
    with pg.expect_file_chooser() as fc: pg.click('.pr [data-p="tools"]'); pg.click('.pr-tmenu [data-tadd="bild"]')
    fc.value.set_files(bilddatei()); pad.wait_for_function(GELADEN, arg='.lfc-prw .tw-bild img', timeout=20000); assert pg.evaluate(GELADEN, '.pr .tw-bild img')
