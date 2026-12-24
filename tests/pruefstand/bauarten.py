"""Blätter in Bauarten, die in echten Kollegien vorkommen, mit eigenem Text: Seitenrahmen mit Kopftabelle, „o“ als Anstrich,
„a.“ statt „a)“, durchgezählte Schritte ohne Operator, verbundene Zellen, Kästchenspalten, QR-Code.
Aufruf: python3 tests/pruefstand/bauarten.py  → tests/fixtures/blaetter/bauarten/*.pdf"""
import pathlib
from playwright.sync_api import sync_playwright
ZIEL = pathlib.Path(__file__).resolve().parent.parent / 'fixtures' / 'blaetter' / 'bauarten'
QR = lambda n: ''.join(f'<rect x="{x}" y="{y}" width="1" height="1"/>' for y in range(21) for x in range(21) if (x < 7 and y < 7 or x > 13 and y < 7 or x < 7 and y > 13) and (x % 14 in (0, 6) or y % 14 in (0, 6) or 2 <= x % 14 <= 4 and 2 <= y % 14 <= 4) or not (x < 8 and y < 8 or x > 12 and y < 8 or x < 8 and y > 12) and (x * 7 + y * 13 + x * y * n) % 5 < 2)
CSS = '''@page{size:A4;margin:0} body{margin:0;font:11.5pt/1.32 "Liberation Sans",Arial,sans-serif} .s{box-sizing:border-box;width:210mm;height:296.5mm;padding:12mm;page-break-after:always}
.r{border:1.4pt solid #222;height:100%;box-sizing:border-box;padding:0 9mm 6mm} .k{width:calc(100% + 18mm);margin:0 -9mm 5mm;border-collapse:collapse} .k td{border-bottom:1.4pt solid #222;border-right:1.4pt solid #222;padding:2.5mm 4mm;vertical-align:middle} .k td:last-child{border-right:0}
.k .t{font-size:17pt;font-weight:bold} .k .u{font-size:11pt} .k .n{font-size:15pt;text-align:center;width:22mm} p{margin:0 0 2.6mm} ol{margin:0 0 3mm;padding-left:7mm} ol li{margin-bottom:1.8mm} .o{list-style:none;padding-left:7mm;margin:0 0 3mm} .o li:before{content:"o";font-family:"Liberation Mono",monospace;position:absolute;margin-left:-6mm}
.a{list-style:none;padding-left:6mm;margin:1mm 0} table.g{border-collapse:collapse;width:100%;margin:3mm 0} .g td,.g th{border:.8pt solid #333;padding:1.6mm 2.4mm;text-align:left;vertical-align:top} .kb{display:inline-block;width:3.2mm;height:3.2mm;border:.9pt solid #222} h3{font-size:12.5pt;margin:4mm 0 2mm}'''
SEITEN = {
 'rahmen': '''<div class="s"><div class="r"><table class="k"><tr><td style="width:26mm;font-weight:bold;color:#2741B5">Medien</td><td><div class="t">Nachrichten prüfen</div><div class="u">Woran erkenne ich, ob eine Meldung stimmt?</div></td><td class="n">B4</td></tr></table>
   <p>Jeden Tag bekommen wir Meldungen aufs Handy. Viele davon stimmen, manche sind ungenau, einige frei erfunden. Heute lernst du, wie man eine Meldung in wenigen Minuten überprüft.</p>
   <h3>Das brauchst du</h3><ul class="o"><li>ein Tablet mit Internet</li><li>die Meldung aus der letzten Stunde</li><li>einen Partner oder eine Partnerin</li></ul>
   <h3>Aufgaben</h3><ol><li>Lies die Meldung noch einmal genau durch.</li><li>Gehe auf die Seite, die ihr in der letzten Stunde kennengelernt habt.</li><li>Tippe die Überschrift der Meldung in das Suchfeld ein.</li><li>Notiere, was du über die Meldung herausgefunden hast.
   <ul class="a"><li>a. Wer hat die Meldung geschrieben?</li><li>b. Wann ist sie erschienen?</li><li>c. Welche Quellen werden genannt?</li></ul></li><li>Vergleiche deine Ergebnisse mit denen deines Partners.</li></ol>
   <div style="display:flex;gap:9mm;align-items:center;margin-top:7mm"><svg viewBox="-1 -1 23 23" style="width:28mm;height:28mm">%s</svg><p style="margin:0">Hinter diesem Code findest du weitere Beispiele.</p></div></div></div>''' % QR(3),
 'zellen': '''<div class="s"><h3 style="font-size:16pt">Arbeitsblatt 6: Echt oder erfunden?</h3><p>Entscheide bei jeder Meldung, ob sie stimmt. Kreuze an und begründe deine Entscheidung.</p>
   <table class="g"><tr><th style="width:52%%">Meldung</th><th style="width:12%%">stimmt</th><th style="width:14%%">erfunden</th><th>Woran erkennst du das?</th></tr>%s</table>
   <table class="g"><tr><th colspan="3">So bewerten wir die Quellen</th></tr><tr><th>Merkmal</th><th>gute Quelle</th><th>schlechte Quelle</th></tr><tr><td>Impressum</td><td>vollständig</td><td>fehlt</td></tr><tr><td>Sprache</td><td>sachlich</td><td>reißerisch</td></tr></table>
   <h3>Aufgaben</h3><ol><li>Vergleiche deine Tabelle mit der deines Nachbarn.</li><li>Begründe, welche Meldung am schwersten zu durchschauen war.</li></ol></div>''' % ''.join(f'<tr><td>{t}</td><td><span class="kb"></span></td><td><span class="kb"></span></td><td></td></tr>' for t in ['Ein Dorf stellt seine Uhren ab, damit alle länger schlafen.', 'Eine Stadt pflanzt für jedes neugeborene Kind einen Baum.', 'Ein Hund hat die Wahl zum Bürgermeister gewonnen.']),
}
if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        for n, h in SEITEN.items(): pg.set_content(f'<!doctype html><html lang="de"><meta charset="utf-8"><style>{CSS}</style>{h}'); pg.pdf(path=ZIEL / f'{n}.pdf', format='A4', print_background=True); print(n)
        b.close()
