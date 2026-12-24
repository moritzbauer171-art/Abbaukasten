"""„Vorhandenes Blatt verwandeln“ mit Fotos: schief fotografiert, Schatten, blasse Linien, Notizen mit dem Stift, dazu Bauarten
echter Blätter (Seitenrahmen mit Kopftabelle, „o“ als Anstrich, „a.“, Kästchenspalten, verbundene Zellen, QR-Code)."""
import base64, json
import pytest
from conftest import FIX
from pruefstand.vergleich import nor, pruef
from test_blatt_pruefstand import lesen
from test_blatt_verwandeln import oeffnen

FO, BA = FIX / 'blaetter' / 'fotos', FIX / 'blaetter' / 'bauarten'

@pytest.mark.parametrize('name', sorted(p.stem for p in FO.glob('*.jpg')))
def test_foto(lw, name):
    pg = lw.open(); lw.new_lesson(pg); r = lesen(pg, FO / f'{name}.jpg'); ab = pruef(json.loads((FO / f'{name}.json').read_text()), r, True); assert not ab, ab

def rahmen_stimmt(r):
    m, B = r['meta'], r['B']; assert m['title'] == 'Nachrichten prüfen' and m['nr'] == '4' and m['topic'] == 'Woran erkenne ich, ob eine Meldung stimmt?', m
    A = [nor(i['text']) for b in B if b['type'] == 'tasks' for i in b['items']]; assert len(A) == 5 and A[3] == 'Notiere, was du über die Meldung herausgefunden hast. a) Wer hat die Meldung geschrieben? b) Wann ist sie erschienen? c) Welche Quellen werden genannt?', A
    T = '\n'.join(b['text'] for b in B if b['type'] == 'text'); assert '- ein Tablet mit Internet\n- die Meldung aus der letzten Stunde\n- einen Partner oder eine Partnerin' in T, T
    assert [b['type'] for b in B].count('image') == 1 and not [b for b in B if b['type'] == 'table']

def zellen_stimmen(r):
    T = [b for b in r['B'] if b['type'] == 'table']; assert r['meta']['nr'] == '6' and len(T) == 2, r['meta']
    assert T[0]['cols'] == ['Meldung', 'stimmt', 'erfunden', 'Woran erkennst du das?'] and [z[1:3] for z in T[0]['rows']] == [['[ ]', '[ ]']] * 3, T[0]
    assert nor(T[1].get('title')) == 'So bewerten wir die Quellen' and T[1]['cols'] == ['Merkmal', 'gute Quelle', 'schlechte Quelle'] and T[1]['rows'] == [['Impressum', 'vollständig', 'fehlt'], ['Sprache', 'sachlich', 'reißerisch']], T[1]

def test_rahmen_und_kopftabelle(lw):
    pg = lw.open(); lw.new_lesson(pg); rahmen_stimmt(lesen(pg, BA / 'rahmen.pdf')); rahmen_stimmt(lesen(pg, BA / 'rahmen_handy.jpg'))

def test_kaestchen_und_verbundene_zellen(lw):
    pg = lw.open(); lw.new_lesson(pg); zellen_stimmen(lesen(pg, BA / 'zellen.pdf')); zellen_stimmen(lesen(pg, BA / 'zellen_scan.jpg'))

def test_notizen_bleiben_weg_und_werden_gemeldet(lw):
    pg = lw.open(); oeffnen(pg); pg.set_input_files('#vw-file', str(FO / 'notiz_blau.jpg'))
    try: pg.wait_for_selector('#vw[data-st="fertig"]', timeout=90000)
    except Exception: pytest.skip('Leseprogramm nicht erreichbar')
    f = pg.locator('#vw .vw-chips, #vw .vw-fuss, #vw').first.inner_text(); assert 'Notizen weggelassen' in f, f[-600:]
    assert 'Montag' not in pg.inner_text('#vw-neu')

FUELL = 'Der alte Buchladen an der Ecke schließt Vierzig Jahre lang hat Frau Lenz dort Romane empfohlen Kindern vorgelesen und Kaffee gekocht'
WOERTER = """([T, c]) => { let x = 40, y = 100; const items = T.map(s => { if (x > 480) { x = 40; y += 14; } const o = { s, x, y, w: s.length * 5, h: 10, base: y + 8, sz: 11, b: 0, i: 0, dk: .3, c, sp: 1 }; x += s.length * 5 + 3.4; return o; }); return window.__VW.wz({ items, w: 595, h: 842 }).map(o => o.s).join(' '); }"""

def test_verlesene_woerter(lw):
    """Berichtigt wird nur, was eindeutig ist; Wörter, die es gibt, und Apostrophe bleiben stehen."""
    pg = lw.open()
    for alt, neu in [('Die’Idee kam', 'Die Idee kam'), ('alte‘Buchladen', 'alte Buchladen'), ('Behälterund von', 'Behälter und von'), ('Manche’gingen nach', 'Manche gingen nach'), ('$o klein', 'so klein'),
                     ('er of+ Wertungen', 'er oft Wertungen'), ('die Menschen® vor', 'die Menschen vor'), ('ohne langes Uberlegen', 'ohne langes Überlegen'), ('die Frläutern Sie', 'die Erläutern Sie'),
                     ('wie geht’s dir', 'wie geht’s dir'), ('Kinder Wunder Verbund anderen einander', 'Kinder Wunder Verbund anderen einander'), ('Buchhandlung Einzelhandel Doktorin', 'Buchhandlung Einzelhandel Doktorin')]:
        r = pg.evaluate(WOERTER, [FUELL.split() + alt.split() + FUELL.split(), 80]); assert r == f'{FUELL} {neu} {FUELL}', (alt, r[len(FUELL):-len(FUELL)])

ABSATZ = """L => { let y = 100; return window.__VW.ft({ kind: 'foto', pages: [{ w: 595, h: 842 }], els: L.map(([t, o]) => { const e = { id: 'e' + y, t: 'p', runs: [{ t }], sz: 11, b: false, pg: 0, q: [], box: { x: 60, y, w: 470, h: 12 }, L: [{ o: 0, t, x: 60, x1: 530, y, h: 12 }, { o: 0, t: '', x: 60, x1: 300, y, h: 12 }], ...o }; y += 30; return e; }) }); }"""

def test_verlesene_satzzeichen(lw):
    pg = lw.open(); voll = 'Der alte Buchladen an der Ecke schließt. Viele Nachbarn sind traurig. '
    F = [('Er nahm den Koffer. und ging los, die lange Straße hinunter.', 'Er nahm den Koffer und ging los, die lange Straße hinunter.'), ('Er kam an, Also nahm er seinen Koffer und ging los.', 'Er kam an. Also nahm er seinen Koffer und ging los.'),
         ('Man musste nah herangehen. musste lange schauen und warten.', 'Man musste nah herangehen musste lange schauen und warten.'), ('Das war So klein und 50 klein, dass man es kaum sah.', 'Das war so klein und so klein, dass man es kaum sah.'),
         ('„Du kommst zu spät“ sagte sie, ohne auf zusehen. Er ging.', '„Du kommst zu spät“, sagte sie, ohne aufzusehen. Er ging.'), ('Nun zieht ein Handyladen ein. Viele Nachbarn sind traurig.', 'Nun zieht ein Handyladen ein. Viele Nachbarn sind traurig.'),
         ('Sie blieben-den ganzen Tag dort und sahen sich die, Figur an.', 'Sie blieben den ganzen Tag dort und sahen sich die Figur an.'), ('Er sagte z. B. nichts und ging usw. einfach nach Hause.', 'Er sagte z. B. nichts und ging usw. einfach nach Hause.')]
    r = pg.evaluate(ABSATZ, [[voll + a, {}] for a, _ in F]); assert r == [voll + b for _, b in F], [x for x, (_, b) in zip(r, F) if x != voll + b]

def test_formulierungshilfen_zeile_fuer_zeile(lw):
    """Kurze Zeilen in einem Kasten sind einzelne Satzanfänge und kein Fließtext."""
    pg = lw.open(); lw.new_lesson(pg)
    h = ('<p><b>Arbeitsblatt 3: Üben</b></p><p>Aufgaben</p><p>1. Lies den Text und unterstreiche unbekannte Wörter.</p><p><b>Formulierungshilfen:</b></p><p>Der Text handelt von …<br>Im Vergleich dazu …<br>Das zeigt sich daran, dass …</p>')
    B = pg.evaluate("h => { const V = window.__VW, d = V.html(h, 'x'), T = V.erk(d); return V.bau(d, T, V.kl(d).id).blocks; }", h); P = [b for b in B if b['type'] == 'phrases']
    assert P and P[0]['groups'][0]['text'].split('\n') == ['Der Text handelt von …', 'Im Vergleich dazu …', 'Das zeigt sich daran, dass …'], B
