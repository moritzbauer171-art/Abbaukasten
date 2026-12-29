"""Folien der Grundschule: Du-Form in den Beispielen, größere Schrift, Texte ohne Zeilennummern fließen."""
import re
from test_companion_layout import T
from test_folien_ausgeben import fenster, laden, pptx, txt

TEXT = ' '.join(['Im Herbst frisst der Igel viel.', 'Er sucht sich einen Platz unter Laub und Ästen.', 'Dort schläft er bis zum Frühling.', 'Sein Herz schlägt dann ganz langsam.'] * 5)
MAT = lambda i, **k: {'id': i, 'type': 'material', 'title': 'Der Igel', 'text': TEXT, 'glossary': [], 'source': '', 'lineNumbers': False, 'fmt': {}, 'memo': '', 'nl': 1, 'gaps': [], 'pres': True, **k}
BL = [{'id': 't1', 'type': 'tasks', 'title': '', 'min': 10, 'items': [T('Male den Igel.'), T('Erzähle vom Igel.', 'pa')]}, MAT('m1'), {'id': 's1', 'type': 'step', 'tpl': 'frei', 'pp': True, 'fol': 'text', 'title': 'x', 'head': 'Schluss', 'text': 'Sag einen Satz.'}]

def ed(lw, bl=BL, gs=True, titel='Der Igel', view=None):
    pg = lw.open(viewport=view); lw.grundschule(pg) if gs else None; lw.new_lesson(pg); lw.setup(pg, bl, title=titel); pg.locator('#editor .area-bar [data-v="pres"]').click(); pg.wait_for_timeout(700); return pg
def th(pg, i): pg.click(f'#pp-strip .pp-th[data-i="{i}"]'); pg.wait_for_timeout(350)
PX = "s => parseFloat(getComputedStyle(document.querySelector(s)).fontSize)"

def test_beispiele_passen_zur_schulform(lw):
    pg = ed(lw, gs=False); du = pg.evaluate("__S.sheet.meta.anrede") == 'du'; p = pg.locator('#pp-imp-t').get_attribute('placeholder'); assert ('Schau dir' if du else 'Schauen Sie') in p
    pg = ed(lw); p = pg.locator('#pp-imp-t').get_attribute('placeholder'); assert 'Schaut' in p and 'Sie' not in p.split()
    assert not lw.errs, lw.errs

def test_schrift_ist_groesser_und_bleibt_auf_der_folie(lw):
    pg = ed(lw, gs=False); th(pg, 1); os_ = pg.evaluate(PX, '.pp-big .pr-fit'), pg.evaluate(PX, '.pp-big .pr-ttl'); pg = ed(lw); th(pg, 1); gs = pg.evaluate(PX, '.pp-big .pr-fit'), pg.evaluate(PX, '.pp-big .pr-ttl')
    assert gs[0] > 1.3 * os_[0] and gs[1] > 1.25 * os_[1] and os_ == (60, 48)
    # Von Hand gewählte Größe gilt weiter
    pg.evaluate("__S.sheet.blocks[0].fpx = 50; __RP()"); pg.wait_for_timeout(500); assert pg.evaluate(PX, '.pp-big .pr-fit') == 50
    # Beim Präsentieren und im Beamerfenster dieselbe Größe
    pg.evaluate("__S.sheet.blocks[0].fpx = 0; __RP()"); pg.wait_for_timeout(300); pg.evaluate("__OP(1)"); pg.wait_for_timeout(600); assert pg.evaluate(PX, '.pr .pr-fit') == gs[0]
    pg.click('.pr [data-p="menu"]')
    with pg.expect_popup() as p: pg.click('.pro-menu [data-p="ref"]')
    aw = p.value; aw.wait_for_timeout(700); assert aw.evaluate(PX, '.pr .pr-ttl') == gs[1] and 'Andika' in aw.evaluate("getComputedStyle(document.querySelector('.pr .pr-slide')).fontFamily"); aw.close()
    assert not lw.errs, lw.errs

def test_text_ohne_zeilennummern_fliesst(lw):
    # In der Oberschule und mit Zeilennummern bleiben die Zeilen des Blatts
    pg = ed(lw, gs=False); th(pg, 2); assert pg.locator('.pp-big .pr-lines .pr-lt').count() > 3
    pg = ed(lw); S = pg.evaluate("__PS(true).map(s => [s.k, s.part, s.of, (s.lines || []).map(l => l.t).join(' ')])"); M = [s for s in S if s[0] == 'mat']
    assert len(M) == 2 and re.sub(r'\s+', ' ', ' '.join(m[3] for m in M)) == TEXT and all(m[3].endswith('.') for m in M)
    for i in (2, 3):
        th(pg, i); assert pg.evaluate(PX, '.pp-big .pr-fit') >= 42 and pg.evaluate("(() => { const b = document.querySelector('.pp-big .pr-body'); return b.scrollHeight <= b.clientHeight + 8; })()")  # bis 8 px: Unterlängen der letzten Zeile
    pg = ed(lw, [MAT('m1', lineNumbers=True)]); th(pg, 1); assert pg.locator('.pp-big .pr-lines .pr-lt').count() > 3
    assert not lw.errs, lw.errs

def test_langer_titel_passt(lw):
    pg = ed(lw, titel='Wir lernen den Igel kennen und schreiben einen Steckbrief über seine Nahrung, seinen Winterschlaf und seine Feinde im Wald')
    assert pg.evaluate("(() => { const b = document.querySelector('.pp-big .pr-tbody'); return b.scrollHeight <= b.clientHeight + 1; })()") and pg.evaluate(PX, '.pp-big .pr-h1') < 112
    assert not lw.errs, lw.errs

def test_powerpoint_nimmt_die_groesse_mit(lw):
    pg = ed(lw); fenster(pg, 'pptx'); X = pptx(laden(pg)[1])[1]; assert 'Male' in txt(X[1]) and 'sz="5040"' in X[1] or 'sz="50' in X[1], re.findall(r'sz="\d+"', X[1])[:9]
    assert TEXT[:60] in txt(X[2]); assert not lw.errs, lw.errs
