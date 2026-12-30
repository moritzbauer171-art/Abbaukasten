"""Bausteine am Rechner mit der Maus ziehen: Sie heben ab, die anderen weichen aus, das Mausrad scrollt weiter."""
import random
from conftest import blocks_standard
IDS = "() => __S.sheet.blocks.map(b => b.id)"
REST = '.bd-gone,.bd-dim,.bd-it,.bd-slot,.bd-ghost,.bd-top'
def start(lw, blocks=None, **kw):
    pg = lw.open(viewport={'width': 1440, 'height': 900}, **kw); lw.new_lesson(pg); lw.setup(pg, blocks or blocks_standard()); return pg
def mid(pg, sel, last=False):
    l = pg.locator(sel); b = (l.last if last else l.first).bounding_box(); return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2, b
def grab(pg, sel, dx=None):
    x, y, b = mid(pg, sel); x = b['x'] + dx if dx else x; pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y + 7, steps=2); pg.wait_for_timeout(60); return x, y
def drop(pg): pg.mouse.up(); pg.wait_for_timeout(1300)
def clean(pg, lw):
    assert pg.locator(REST).count() == 0 and not pg.evaluate("document.body.classList.contains('bd-on')")
    assert not lw.errs, lw.errs
top = lambda pg, s: pg.evaluate("s => document.querySelector(s).getBoundingClientRect().top", s)

def test_auf_dem_blatt_mit_mausrad(lw):
    pg = start(lw); ids = pg.evaluate(IDS); x, y = grab(pg, '#pages .blk-info')
    assert pg.locator('.bd-ghost .bd-f-page.on').count() == 1
    st = pg.evaluate("document.querySelector('#preview-scroll').scrollTop")
    pg.mouse.move(x, 450); pg.mouse.wheel(0, 3000); pg.wait_for_timeout(400)
    assert pg.evaluate("document.querySelector('#preview-scroll').scrollTop") > st + 300
    SC = "document.querySelector('#preview-scroll').scrollTop"; vor = -1
    while vor != (vor := pg.evaluate(SC)): pg.wait_for_timeout(250)  # das Rollen läuft aus
    _, _, b = mid(pg, '#pages [data-bid="k1"]'); assert 0 < b['y'] < 900, b
    # In kleinen Schritten, bis die Lücke zwischen k1 und k2 steht (wie weit das ist, hängt an der Schrift)
    ziel = b['y'] + b['height'] + 40
    for _ in range(40):
        pg.mouse.move(x, ziel, steps=2); pg.wait_for_timeout(300); s, a, e = (top(pg, q) if pg.locator(q).count() else 0 for q in ('#pages .bd-slot.on', '#pages [data-bid="k1"]', '#pages [data-bid="k2"]'))
        if a < s < e: break
        ziel += 10 if s <= a else -10
    pg.wait_for_timeout(300); assert pg.locator('#pages .bd-slot.on').count() == 1; pg.screenshot(path='tests/_out/ziehen.png')
    drop(pg); r = pg.evaluate(IDS); assert r.index('i1') == r.index('k1') + 1 and sorted(r) == sorted(ids), r
    assert pg.locator('#pages .ib-ed').count() == 0
    clean(pg, lw)

def test_andere_weichen_aus_und_zurueck(lw):
    pg = start(lw); ids = pg.evaluate(IDS); q0 = top(pg, '#pages [data-bid="q1"]'); i0 = top(pg, '#pages [data-bid="i1"]')
    x, y = grab(pg, '#pages .blk-info'); pg.wait_for_timeout(350)
    assert abs(top(pg, '#pages [data-bid="q1"]') - q0) < 1
    _, _, q = mid(pg, '#pages [data-bid="q1"]'); pg.mouse.move(x, q['y'] + 20, steps=6)
    pg.wait_for_timeout(60); m = top(pg, '#pages [data-bid="q1"]'); pg.wait_for_timeout(500); e = top(pg, '#pages [data-bid="q1"]')
    assert q0 <= m < e and e > q0 + 60, (q0, m, e)   # gleitet, statt zu springen
    pg.mouse.move(x, y + 5, steps=6); pg.wait_for_timeout(500); assert abs(top(pg, '#pages [data-bid="q1"]') - q0) < 1
    pg.mouse.move(x, q['y'] + 20, steps=6); pg.wait_for_timeout(100); pg.keyboard.press('Escape'); pg.wait_for_timeout(600)
    assert pg.evaluate(IDS) == ids and abs(top(pg, '#pages [data-bid="i1"]') - i0) < 1
    pg.mouse.up(); clean(pg, lw)

def test_hoher_baustein_klappt_zusammen(lw):
    pg = start(lw); x, y = grab(pg, '#pages [data-bid="m1"] .mat-head', 250); pg.wait_for_timeout(600)
    assert pg.locator('.bd-ghost .bd-face.on').bounding_box()['height'] < 190
    _, _, q = mid(pg, '#pages [data-bid="q1"]'); pg.mouse.move(x, q['y'] - 20, steps=8); pg.wait_for_timeout(200); drop(pg)
    assert pg.evaluate(IDS)[0] == 'm1' and pg.locator('#pages [data-bid="m1"]').first.bounding_box()['height'] > 500
    clean(pg, lw)

def test_karte_mit_mausrad_und_esc(lw):
    pg = start(lw); ids = pg.evaluate(IDS); x, y = grab(pg, '#editor .card[data-bid="q1"] .card-h')
    assert pg.locator('.bd-ghost .bd-f-cards.on').bounding_box()['height'] < 170
    pg.mouse.wheel(0, 60); pg.wait_for_timeout(200)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500); pg.mouse.up(); pg.wait_for_timeout(200); assert pg.evaluate(IDS) == ids
    pg.evaluate("document.querySelector('#editor').scrollTop = 0"); pg.wait_for_timeout(200)
    x, y = grab(pg, '#editor .card[data-bid="q1"] .card-h'); pg.wait_for_timeout(400)
    _, _, b = mid(pg, '#editor .card[data-bid="i1"]'); pg.mouse.move(x, b['y'] + b['height'], steps=6); pg.wait_for_timeout(100); drop(pg)
    assert pg.evaluate(IDS)[:2] == ['i1', 'q1'], pg.evaluate(IDS)
    # von der Karte links aufs Blatt; danach rückgängig
    now = pg.evaluate(IDS); grab(pg, '#editor .card[data-bid="q1"] .card-h'); _, _, b = mid(pg, '#pages [data-bid="i1"]')
    pg.mouse.move(b['x'] + 260, b['y'], steps=8); pg.wait_for_timeout(250); assert pg.locator('.bd-ghost .bd-f-page.on').count() == 1
    drop(pg); assert pg.evaluate(IDS)[:2] == ['q1', 'i1']
    pg.locator('.bar [data-act="undo"]').first.click(); pg.wait_for_timeout(80)
    assert pg.evaluate("document.getAnimations().filter(a => a.id === 'bd-flip').length") > 0
    pg.wait_for_timeout(600); assert pg.evaluate(IDS) == now
    clean(pg, lw)

def test_klick_und_markieren_bleiben(lw):
    pg = start(lw); ids = pg.evaluate(IDS)
    pg.locator('#pages [data-bid="i1"] [data-ib="text"]').dblclick(); pg.wait_for_timeout(300); assert pg.locator('#pages .ib-ed').count() == 1
    x, y, b = mid(pg, '#pages .ib-ed'); pg.mouse.move(b['x'] + 5, y); pg.mouse.down(); pg.mouse.move(b['x'] + 120, y, steps=4); pg.mouse.up()
    assert len(pg.evaluate("getSelection().toString()")) > 3 and pg.evaluate(IDS) == ids
    # Material über den Griff in der Leiste
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); x, y, b = mid(pg, '#pages [data-bid="m1"]'); pg.mouse.move(x, b['y'] + 60); pg.wait_for_timeout(300)
    x, y, _ = mid(pg, '#pv-tools .pvt-l'); pg.mouse.move(x, y, steps=5); pg.mouse.down(); _, _, q = mid(pg, '#pages [data-bid="q1"]'); pg.mouse.move(q['x'] + 80, q['y'] - 40, steps=8); pg.wait_for_timeout(500); drop(pg)
    assert pg.evaluate(IDS)[0] == 'm1', pg.evaluate(IDS)
    clean(pg, lw)

def test_karten_und_pfeile(lw):
    pg = start(lw); x, y = grab(pg, '#editor .card[data-bid="i1"] .card-h'); _, _, b = mid(pg, '#editor .card[data-bid="q1"] .card-h')
    pg.mouse.move(x, b['y'] + 3, steps=6); pg.wait_for_timeout(300); drop(pg); assert pg.evaluate(IDS)[:2] == ['i1', 'q1']
    x, y, b = mid(pg, '#pages [data-bid="q1"]'); pg.mouse.move(x, y); pg.wait_for_timeout(300); t0 = top(pg, '#pages [data-bid="q1"]')
    pg.click('#pv-tools [data-pv="up"]'); assert pg.evaluate("document.getAnimations().some(a => a.id === 'bd-flip')")
    assert top(pg, '#pages [data-bid="q1"]') > t0 - 60; pg.wait_for_timeout(700); assert pg.evaluate(IDS)[:2] == ['q1', 'i1']
    clean(pg, lw)

def T(i, **k): return {'id': i, 'type': 'tasks', 'items': [{'text': f'Analysieren Sie {i}.', 'tag': ''}], **k}
def test_ziellos_viele_zuege(lw):
    """Zufällige Züge über alle Zonen: Es landet immer dort, wo die Lücke war, nichts bleibt liegen, nichts geht verloren."""
    lg = 'Ein längerer Absatz über Nähe und Distanz in der Sprache. ' * 60
    B = [T('a1'), {'id': 'p1', 'type': 'pagebreak'}, {'id': 'x1', 'type': 'info', 'kind': 'Merke', 'title': 'Eins', 'text': 'Kurz.'}, T('a2', nb=True), T('a3', par=True), {'id': 'm1', 'type': 'material', 'title': 'Text', 'text': lg}, T('a4'), {'id': 'h1', 'type': 'heading', 'text': 'Ende'}]
    for paper in ['a4', 'buch', 'a5x2', 'a4q']:
        pg = start(lw, B); pg.evaluate("p => { __S.sheet.meta.paper = p; __RE(); __RP(); }", paper); pg.wait_for_timeout(500); R = random.Random(paper); ids = sorted(pg.evaluate(IDS)); moved = 0
        for n in range(9):
            src = pg.evaluate("""() => { const v = [...document.querySelectorAll('#editor .card-h[draggable="true"], #pages .task-body, #pages .info-title, #pages h2[data-ib], #pages .mat-head')].map(q => q.getBoundingClientRect()).filter(r => r.width && r.top > 100 && r.bottom < 880 && r.left > 0 && r.right < 1440).map(r => [r.left + Math.min(r.width / 2, 90), r.top + Math.min(r.height / 2, 14)]); return v; }""")
            x, y = R.choice(src); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 4, y + 6, steps=2)
            for _ in range(R.randint(1, 3)):
                pg.mouse.move(R.randint(20, 1400), R.randint(110, 880), steps=5); 
                if R.random() < .5: pg.mouse.wheel(0, R.choice([-500, 400, 900]))
                pg.wait_for_timeout(R.choice([0, 40, 350]))
            old = pg.evaluate(IDS); pg.mouse.up(); pg.wait_for_timeout(R.choice([0, 1200])); pg.wait_for_function("() => !document.body.classList.contains('bd-on')", timeout=5000)
            new = pg.evaluate(IDS); assert sorted(new) == ids, (paper, old, new); moved += old != new
        pg.wait_for_timeout(500); assert moved >= 2, paper; clean(pg, lw); pg.close()

def test_karten_landen_in_der_luecke(lw):
    pg = start(lw, [T(f't{i}') for i in range(7)]); R = random.Random(4)
    for n in range(8):
        src = R.choice(['t1', 't3', 't5']); pg.evaluate("s => document.querySelector(`#editor .card[data-bid=${s}]`).scrollIntoView({ block: 'center' })", src); pg.wait_for_timeout(100); x, y = grab(pg, f'#editor .card[data-bid="{src}"] .card-h', 120); pg.mouse.move(x, R.randint(240, 800), steps=6); pg.wait_for_timeout(450)
        seen = pg.evaluate("""s => { const sl = document.querySelector('#editor .bd-slot.on').getBoundingClientRect(); return [...document.querySelectorAll('#editor .card[data-bid^="t"]')].map(c => [c.dataset.bid === s ? sl.top : c.getBoundingClientRect().top, c.dataset.bid]).sort((a, b) => a[0] - b[0]).map(q => q[1]); }""", src)
        drop(pg); assert pg.evaluate(IDS) == seen
    clean(pg, lw)
