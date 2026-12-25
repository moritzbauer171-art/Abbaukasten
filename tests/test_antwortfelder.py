"""Antwortfelder in Aufgaben: Linien, Kästchen, freie Fläche, Tabelle, Ankreuzen – Karte, Blatt, Umbruch, Folie, Word, digital."""
import re
from conftest import OUT
from test_quer_beschriftung import docx

T = ('Untersuchen Sie das Verhältnis der Figuren.\na) Beschreiben Sie, wie die Figuren sprechen.\n[[Linien 3]]\nb) Belegen Sie Ihre Beobachtung.\n'
     '[[Tabelle 2: Textstelle | Wirkung]]\nc) Was trifft zu?\n☐ Die Figuren sind sich fremd.\n☑ Die Figuren verstehen sich ohne Worte.\n☐ Darüber sagt der Text nichts.')
ED = '#editor .card[data-bid="t1"] '

def tasks(*texte): return [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [{'text': t, 'tag': '', 'soz': 'ea'} for t in texte]}]
def text(pg, i=0): return pg.evaluate(f'__S.sheet.blocks[0].items[{i}].text')
def start(lw, *texte):
    pg = lw.open(viewport={'width': 1500, 'height': 1000}); lw.new_lesson(pg); lw.setup(pg, tasks(*texte)); pg.evaluate("__S.sel = 't1'; __RE(); __RP()"); pg.wait_for_timeout(700); return pg
def panel(pg, i):
    pg.locator(ED + '.task-ed').nth(i).click(); pg.wait_for_timeout(250)
    if not pg.locator(ED + '.task-ed').nth(i).locator('.af-set').count(): pg.locator(ED + '[data-act="tx"][data-w="af"]').nth(i).click(); pg.wait_for_timeout(250)

def test_blatt_und_lehrerfassung(lw):
    pg = start(lw, T, 'Skizzieren Sie den Raum.\n[[Kästchen 5]]\n[[Rahmen 3]]')
    P = '#pages .blk-tasks '
    assert pg.locator(P + '.af-l .wl').count() == 3 and pg.locator(P + '.af-tb th').all_inner_texts() == ['Textstelle', 'Wirkung'] and pg.locator(P + '.af-tb tbody tr').count() == 2
    assert pg.locator(P + '.af-ck li').count() == 3 and pg.locator(P + '.af-k').count() == 1 and pg.locator(P + '.af-r').count() == 1
    assert pg.evaluate("getComputedStyle(document.querySelector('#pages .af-ck svg.ck')).display") == 'inline-block'  # als Block schneidet das PDF die Unterkante ab
    assert pg.locator(P + 'svg.ck.x').count() == 0 and '[[' not in pg.locator('#pages').inner_text()  # die Lösung bleibt verborgen
    pg.get_by_text('Lehrerfassung', exact=True).first.click(); pg.wait_for_timeout(700)
    assert pg.locator(P + '.af-ck li').nth(1).locator('svg.ck path').count() == 1 and pg.locator(P + '.af-ck li').nth(0).locator('svg.ck path').count() == 0

def test_schreiben_laesst_felder_stehen(lw):
    pg = start(lw, T); f = pg.locator(ED + "[data-k='items.0.text']"); f.click(position={'x': 80, 'y': 12}); pg.keyboard.press('End'); pg.keyboard.type(' Neu.'); pg.wait_for_timeout(300)
    assert text(pg) == T.replace('Figuren.\na)', 'Figuren. Neu.\na)')
    li = pg.locator(ED + "[data-k='items.0.text'] ul.ck>li"); li.nth(0).click(position={'x': 8, 'y': 9}); pg.wait_for_timeout(250)
    assert [z[0] for z in text(pg).split('\n')[-3:]] == ['☑', '☑', '☐']
    # Enter in der letzten Antwort schreibt die nächste, Enter in der leeren beginnt die nächste Aufgabe
    li.nth(2).click(); pg.keyboard.press('End'); pg.keyboard.press('Enter'); pg.keyboard.type('Vierte'); pg.wait_for_timeout(300)
    assert text(pg).endswith('nichts.\n☐ Vierte')
    pg.keyboard.press('Enter'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
    assert pg.evaluate('__S.sheet.blocks[0].items.length') == 2 and text(pg).endswith('☐ Vierte')

def test_einsetzen_aendern_rueckgaengig(lw):
    pg = start(lw, 'Erklären Sie.\na) den Anfang\nb) das Ende', 'Zweite.'); panel(pg, 0)
    pg.locator(ED + "[data-k='items.0.text']").click(position={'x': 60, 'y': 32}); pg.locator(ED + '[data-act="af-ein"][data-v="linien"]').first.click(); pg.wait_for_timeout(400)
    assert text(pg) == 'Erklären Sie.\na) den Anfang\n[[Linien 3]]\nb) das Ende'
    pg.locator(ED + '[data-act="af-alle"]').first.click(); pg.locator(ED + '[data-act="af-ein"][data-v="tabelle"]').first.click(); pg.wait_for_timeout(400)
    assert text(pg) == 'Erklären Sie.\na) den Anfang\n[[Linien 3]]\nb) das Ende\n[[Tabelle 3: Textstelle | Wirkung]]'
    pg.locator(ED + 'img.fld').nth(1).click(); pg.wait_for_timeout(250); pg.locator('.af-pop [data-afp="+"]').click(); pg.locator('.af-pop [data-afk="0"]').fill('Merkmal'); pg.locator('.af-pop [data-afp="sp+"]').click(); pg.wait_for_timeout(250)
    assert text(pg).endswith('[[Tabelle 4: Merkmal | Wirkung | ]]')
    pg.locator('.af-pop [data-afp="art"][data-v="rahmen"]').click(); pg.wait_for_timeout(200); assert text(pg).endswith('[[Rahmen 4]]')
    pg.locator('.af-pop [data-afp="weg"]').click(); pg.wait_for_timeout(300); assert text(pg).endswith('b) das Ende') and not pg.locator('.af-pop').count()
    pg.locator('#toast button, .toast button').first.click(); pg.wait_for_timeout(400); assert text(pg).endswith('[[Rahmen 4]]')

def test_auf_dem_blatt_ziehen(lw):
    pg = start(lw, T); b = pg.locator('#pages .af-l').first.bounding_box(); x, y = b['x'] + 200, b['y'] + b['height'] - 1
    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y + 30, steps=4); pg.mouse.move(x, y + 78, steps=4); pg.mouse.up(); pg.wait_for_timeout(600)
    assert '[[Linien 5]]' in text(pg)
    pg.locator('#pages .af-l').first.click(position={'x': 100, 'y': 20}); pg.wait_for_timeout(300); assert pg.locator('.af-pop output').inner_text() == '5 Schreiblinien'
    pg.locator('.af-pop [data-afp="-"]').click(); pg.wait_for_timeout(700); assert '[[Linien 4]]' in text(pg) and pg.locator('.af-pop').count() == 1

def test_lange_aufgabe_bricht_um(lw):
    pg = start(lw, 'Bearbeiten Sie die Teilaufgaben.\n' + '\n'.join(f'{c}) Beschreiben Sie Punkt {c}.\n[[Linien 10]]' for c in 'abc'), 'Zweite.\n[[Linien 24]]')
    S = pg.evaluate("[...document.querySelectorAll('#pages .page')].map(p => { const r = p.getBoundingClientRect(); return { t: p.querySelectorAll('.task').length, ueber: [...p.querySelectorAll('.wl')].some(w => w.getBoundingClientRect().bottom > r.bottom - 20), n: p.querySelectorAll('.wl').length }; })")
    assert S[0]['t'] and not any(s['ueber'] for s in S) and sum(s['n'] for s in S) == 54, S
    nr = pg.evaluate("[...document.querySelectorAll('#pages .task')].filter(t => getComputedStyle(t.querySelector('.task-no')).visibility === 'visible').map(t => t.querySelector('.task-no').textContent.trim())"); assert nr == ['1', '2']
    # Schreiben auf dem Blatt: Der ganze Text ist offen, der Rest auf der nächsten Seite verschwindet solange
    pg.locator('#pages .task [data-ib="items.0.text"] p').first.dblclick(); pg.wait_for_timeout(400); assert pg.locator('#pages .ib-ed img.fld').count() == 3 and pg.locator('#pages .ib-weg').count() == 1
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500); assert pg.locator('#pages .ib-weg').count() == 0 and text(pg).count('[[Linien 10]]') == 3

def test_folie_ohne_felder(lw):
    pg = start(lw, T); pg.evaluate('__OP(0)'); pg.wait_for_timeout(1000)
    for _ in range(6):
        if 'Untersuchen' in pg.locator('.pr .pr-slide').inner_text(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350)
    pg.locator('.pr .pr-slide').screenshot(path='/tmp/ph/ui.png'); F = pg.locator('.pr .pr-slide').inner_text(); assert '[[' not in F and '☑' not in F and 'verstehen sich ohne Worte' in F, F

def test_word(lw):
    pg = start(lw, T, 'Skizzieren Sie den Raum.\n[[Kästchen 5]]\n[[Rahmen 3]]'); x = docx(pg, 'antwortfelder.docx')
    assert '[[' not in x and '☒' not in x and x.count('☐') == 3 and x.count('<w:tbl>') >= 4 and 'Textstelle' in x

def test_digital(lw):
    pg = start(lw, T, 'Ohne Feld.'); pg.click('#btn-out'); pg.wait_for_timeout(400); pg.click('#dlg-root [data-act="out-set"][data-f="fmt"][data-v="digital"]'); pg.wait_for_timeout(250); pg.click('#dlg-root [data-act="out-go"]'); pg.wait_for_timeout(700)
    with pg.expect_download(timeout=30000) as d: pg.click('[data-act="dg-file"]')
    f = OUT / 'antwortfelder.html'; d.value.save_as(str(f)); assert '☑' not in f.read_text() and 'ck x' not in f.read_text()
    p2 = pg.context.browser.new_context().new_page() # eigener Speicher, wie auf dem Gerät eines Schülers
    p2.goto('file://' + str(f)); p2.wait_for_timeout(700); assert (p2.locator('.dg-area').count(), p2.locator('.dg-cell').count(), p2.locator('svg.ck').count(), p2.locator('[data-a="ans"]').count()) == (1, 4, 3, 1)
    p2.locator('.dg-area').first.fill('Sie schweigen.'); p2.locator('svg.ck').nth(1).click(); p2.wait_for_timeout(500); p2.reload(); p2.wait_for_timeout(700); assert p2.locator('.dg-area').first.input_value() == 'Sie schweigen.' and p2.locator('svg.ck.x').count() == 1

ALT = ('<p><b>Arbeitsblatt 4: Der Nachbar</b></p><p><b>M1: Der Umzug</b></p><p>Der alte Buchladen an der Ecke schließt. Vierzig Jahre lang hat Frau Lenz dort Romane empfohlen, Kindern vorgelesen und Kaffee gekocht. Nun zieht ein Handyladen ein.</p>'
       '<p><b>Aufgaben</b></p><p>1. Beschreibe, wie die Nachbarn reagieren.</p>' + '<p>' + '_' * 78 + '</p>' * 1 + '<p>' + '_' * 78 + '</p>'
       '<p>2. Untersuche die Sprache des Textes.</p><p>a) Nenne zwei Adjektive.</p><p>' + '_' * 78 + '</p><p>b) Erkläre, wie sie wirken.</p><p>' + '_' * 78 + '</p><p>' + '_' * 78 + '</p>'
       '<p>3. Trage passende Textstellen ein.</p><table border="1"><tr><th>Textstelle</th><th>Wirkung</th></tr><tr><td></td><td></td></tr><tr><td></td><td></td></tr></table>'
       '<p>4. Was stimmt? Kreuze an.</p><p>☐ Der Laden schließt.</p><p>☐ Alle kaufen dort ein.</p>')

def test_altes_blatt_bekommt_antwortfelder(lw):
    """Aus „Aufgaben – Linien – Aufgaben“ wird ein Block; „b)“ hinter den Linien von a) setzt dieselbe Aufgabe fort."""
    pg = lw.open(); lw.new_lesson(pg)
    r = pg.evaluate("h => { const V = window.__VW, d = V.html(h, 'x'), T = V.erk(d), sh = V.bau(d, T, V.kl(d).id); return { B: sh.blocks, K: V.kon(d, T, sh).map(k => k.m) }; }", ALT)
    A = [b for b in r['B'] if b['type'] == 'tasks']; assert len(A) == 1 and [b['type'] for b in r['B']] == ['material', 'tasks'], [b['type'] for b in r['B']]
    assert [i['text'] for i in A[0]['items']] == ['Beschreibe, wie die Nachbarn reagieren.\n[[Linien 2]]', 'Untersuche die Sprache des Textes.\na) Nenne zwei Adjektive.\n[[Linien 1]]\nb) Erkläre, wie sie wirken.\n[[Linien 2]]',
                                                    'Trage passende Textstellen ein.\n[[Tabelle 2: Textstelle | Wirkung]]', 'Was stimmt? Kreuze an.\n☐ Der Laden schließt.\n☐ Alle kaufen dort ein.'], A[0]['items']
    assert not r['K'], r['K']
