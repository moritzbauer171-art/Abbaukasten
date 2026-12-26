"""Was auf dem iPad gelöscht ist, ist auch am Beamer weg: kein Geisterstrich, verlorene Nachrichten werden nachgeholt."""
from test_companion_layout import T

BL = [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [T('Lies den Text.'), T('Vergleiche.')]}, {'id': 't2', 'type': 'tasks', 'title': '', 'items': [T('Schreibe einen Satz.')]}]
FARBE = "s => { const c = document.querySelector(s); if (!c) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n; }"

class Verlust:
    """Nachrichten einer Seite unterwegs verschwinden lassen: v.weg['"op":"rm"'] = 1 verliert die nächste davon."""
    def __init__(self, pg):
        self.weg = {}; self.verloren = 0
        def h(route):
            d = route.request.post_data or ''
            if route.request.method == 'POST' and not d.startswith('{"db"'):
                e = d.replace('\\', '')
                for k in list(self.weg):
                    if self.weg[k] > 0 and k in e: self.weg[k] -= 1; self.verloren += 1; route.fulfill(status=200, headers={'access-control-allow-origin': '*'}, body='{}'); return
            route.fallback()
        pg.route('http://127.0.0.1:1/**', h)

def start(lw, folie=1):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, BL, title='Der Igel'); pg.evaluate("__SV()"); pg.wait_for_timeout(500); pg.evaluate(f"__OP({folie})"); pg.wait_for_timeout(500)
    pad = lw.open('?tafel', viewport={'width': 1180, 'height': 820}); pad.wait_for_selector('.lfc-sl .pr-slide', timeout=10000); pad.wait_for_timeout(700); return pg, pad
def feld(pad): return pad.locator('.lfc-cv').bounding_box()
def strich(pad, y=.4, x0=.3, x1=.6, halt=8):
    b = feld(pad); pad.click('[data-tool="pen"]'); pad.mouse.move(b['x'] + b['width'] * x0, b['y'] + b['height'] * y); pad.mouse.down()
    for i in range(1, 13): pad.mouse.move(b['x'] + b['width'] * (x0 + (x1 - x0) * i / 12), b['y'] + b['height'] * y); pad.wait_for_timeout(halt)
    pad.mouse.up()
def radiere(pad, y=.4, x=.45, los=True):
    b = feld(pad); pad.click('[data-tool="er"]'); pad.mouse.move(b['x'] + b['width'] * x, b['y'] + b['height'] * (y - .08)); pad.mouse.down()
    for i in range(1, 9): pad.mouse.move(b['x'] + b['width'] * x, b['y'] + b['height'] * (y - .08 + .02 * i)); pad.wait_for_timeout(12)
    if los: pad.mouse.up()
am = lambda pg: pg.evaluate(FARBE, '.pr .pr-stage > .pr-ink')
hier = lambda pad: pad.evaluate(FARBE, '.lfc-cv')

def test_kein_geisterstrich_nach_dem_radieren(lw):
    pg, pad = start(lw)
    for halt in [3, 9, 17, 25]:
        strich(pad, halt=halt); pad.wait_for_timeout(350); assert am(pg) > 500; radiere(pad); pad.wait_for_timeout(450)
        assert hier(pad) == 0 and am(pg) == 0, halt

def test_verlorene_nachrichten_werden_nachgeholt(lw):
    pg, pad = start(lw); v = Verlust(pad)
    strich(pad); pad.wait_for_timeout(300); assert am(pg) > 500
    # Das Löschen geht verloren: Es kommt von selbst noch einmal
    v.weg['"op":"rm"'] = 1; radiere(pad); pad.wait_for_timeout(200); assert v.verloren == 1 and hier(pad) == 0
    pad.wait_for_timeout(2600); assert am(pg) == 0 and hier(pad) == 0
    # Der Strich geht verloren, wird aber gleich wieder gelöscht: Er darf nicht nachträglich auftauchen
    v.weg['"op":"add"'] = 1; v.weg['"op":"live"'] = 99; strich(pad); radiere(pad); pad.wait_for_timeout(3000); assert v.verloren >= 2 and am(pg) == 0 and hier(pad) == 0
    # Der Strich geht verloren und bleibt stehen: Er kommt nach
    v.weg['"op":"add"'] = 1; strich(pad); pad.wait_for_timeout(2600); assert am(pg) > 500

def test_quittung_verloren_und_rueckgaengig(lw):
    pg, pad = start(lw); v = Verlust(pg)
    v.weg['"t":"bok"'] = 2; strich(pad); pad.wait_for_timeout(300); radiere(pad); pad.wait_for_timeout(3500); assert v.verloren == 2 and am(pg) == 0 and hier(pad) == 0
    # Rückgängig holt den gelöschten Strich auf beiden Geräten zurück, noch einmal nimmt ihn weg
    pad.click('[data-l="undo"]'); pad.wait_for_timeout(500); assert am(pg) > 500 and hier(pad) > 500
    pad.click('[data-l="undo"]'); pad.wait_for_timeout(500); assert am(pg) == 0 and hier(pad) == 0

def test_loeschen_gilt_fuer_die_folie_auf_der_radiert_wurde(lw):
    pg, pad = start(lw); v = Verlust(pad); strich(pad); pad.wait_for_timeout(400); assert am(pg) > 500
    v.weg['"op":"rm"'] = 1; radiere(pad); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(400); assert pg.evaluate("document.querySelector('.pr .pr-n').textContent").startswith('3'); pad.wait_for_timeout(2600)
    pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(500); assert am(pg) == 0

def test_abweichung_faellt_beim_lebenszeichen_auf(lw):
    pg, pad = start(lw); strich(pad); pad.wait_for_timeout(500); v = Verlust(pg)
    # Am Rechner geleert, die Nachricht darüber geht verloren
    v.weg['"t":"bfull"'] = 1; pg.click('.pr [data-p="er"]'); pg.click('.pr [data-ink="clr"]'); pg.wait_for_timeout(700); assert v.verloren == 1 and am(pg) == 0 and hier(pad) > 500
    pad.wait_for_timeout(6000); assert hier(pad) == 0

def test_zweiter_finger_beim_radieren(lw):
    pg, pad = start(lw); strich(pad); pad.wait_for_timeout(400); assert am(pg) > 500; pad.click('[data-tool="er"]'); b = feld(pad)
    pad.evaluate("""([x, y, h]) => { const b = document.querySelector('.lfc-cv').parentElement, f = (t, id, X, Y) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: id === 11, button: 0, buttons: 1, clientX: X, clientY: Y }));
      f('pointerdown', 11, x, y - 40); for (let i = 1; i < 9; i++) f('pointermove', 11, x, y - 40 + i * 10); f('pointerdown', 12, x + 160, y); f('pointermove', 12, x + 170, y); f('pointerup', 12, x + 170, y); f('pointerup', 11, x, y + 40); }""", [b['x'] + b['width'] * .45, b['y'] + b['height'] * .4, b['height']])
    pad.wait_for_timeout(500); assert hier(pad) == 0 and am(pg) == 0

def test_foto_ohne_geisterstrich(lw):
    import io
    from PIL import Image
    from test_companion_layout import verbinden
    pg, pad = verbinden(lw, 'quer'); pad.click('[data-tab="cam"]'); pad.wait_for_selector('.cam-bar input[data-in="lib"]', state='attached')
    b = io.BytesIO(); Image.new('RGB', (900, 1200), '#dde').save(b, 'JPEG'); pad.set_input_files('.cam-bar input[data-in="lib"]', {'name': 'f.jpg', 'mimeType': 'image/jpeg', 'buffer': b.getvalue()})
    pad.click('[data-e="ok"]', timeout=15000); pad.wait_for_selector('.cam-live', timeout=15000); pad.wait_for_timeout(400); pad.click('.cam-live'); pg.wait_for_timeout(1000)
    N = "s => { const e = document.querySelector(s); return e ? e.querySelectorAll('path,polyline,circle,line').length : 0; }"; pc = lambda: pg.evaluate(N, '.pr .lf-ink'); hierF = lambda: pad.evaluate(N, '.cam-svg')
    pad.click('[data-c="tool"][data-v="pen"]'); r = pad.locator('.cam-v').bounding_box(); x, y = r['x'] + r['width'] * .5, r['y'] + r['height'] * .4
    # Strich angefangen, dann kommt ein zweiter Finger dazu: Er verschwindet auf beiden Geräten
    pad.evaluate("""([x, y]) => { const v = document.querySelector('.cam-v'), f = (t, id, X, Y) => v.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: X, clientY: Y })); f('pointerdown', 21, x, y); for (let i = 1; i < 12; i++) f('pointermove', 21, x + i * 6, y + i * 4); f('pointerdown', 22, x + 90, y + 90); f('pointerup', 22, x + 90, y + 90); f('pointerup', 21, x + 70, y + 40); }""", [x, y])
    pad.wait_for_timeout(700); assert hierF() == 0 and pc() == 0
    # Zurückgenommen, die Nachricht darüber geht verloren: Sie kommt noch einmal
    pad.mouse.move(x, y); pad.mouse.down(); pad.mouse.move(x + 80, y + 40, steps=10); pad.mouse.up(); pad.wait_for_timeout(1300); assert hierF() == 1 == pc()
    v = Verlust(pad); v.weg['"t":"ink"'] = 1; pad.click('[data-c="undo"]'); pad.wait_for_timeout(1700); assert v.verloren == 1 and hierF() == 0 and pc() == 0
