"""Prüfstand 3: Seiten wie aus einem Schulbuch, dazu als Handy-Screenshot. python3 zufall3.py ORDNER VON BIS
Zwei Spalten mit versetzten Zeilen, Karikatur mit Sprechblasen, Zeilennummern links und rechts, farbige Aufgabennummern, Teilaufgaben ohne Klammer."""
import pathlib as _p, sys; sys.path[:0] = [str(_p.Path(__file__).resolve().parent), str(_p.Path(__file__).resolve().parents[1])]
import json, random, re
from playwright.sync_api import sync_playwright
from zufall1 import P, TS

NAMEN = ['Jonas Keller', 'Mira Vogt', 'Lena Sommer', 'Paul Brandt', 'Ada Lind']
TITEL = ['Der Blick nach oben', 'Am Rand der Stadt', 'Was uns bleibt', 'Kein Netz', 'Die langen Abende', 'Ein Montag ohne Strom']
KAP = ['1.1 Nie ohne Netz? – Kommunikation im Alltag', '2.3 Texte lesen und verstehen', 'Sprache und Wandel', '3 Kurze Prosa untersuchen']
TEIL = ['Nennen Sie die wichtigsten Aussagen des Textes.', 'Erläutern Sie mit Hilfe der Beispiele aus dem Text einige Veränderungen.', 'Begründen Sie, inwiefern Sie diese Veränderungen mit eigenen Beobachtungen belegen oder ergänzen können, z. B. im Vergleich mit anderen Generationen Ihrer Familie.', 'Diskutieren Sie unter Einbezug der Karikatur, ob Sie dem Autor zustimmen.', 'Stellen Sie Ihre Ergebnisse im Kurs vor.']
SILB = {'Befragungen': 'Befra-gungen', 'Straßenlaternen': 'Stra-ßen-later-nen', 'Scheinwerfer': 'Schein-wer-fer', 'tatsächlich': 'tat-säch-lich', 'Schultagen': 'Schul-tagen', 'Unterrichtsbeginn': 'Unter-richts-beginn', 'Handyladen': 'Handy-laden', 'verschwinden': 'ver-schwin-den', 'Regenwasser': 'Regen-wasser', 'überzeugen': 'über-zeu-gen', 'berichten': 'berich-ten', 'wirklichen': 'wirk-lichen', 'beschreibt': 'be-schreibt', 'empfohlen': 'emp-fohlen', 'vorgelesen': 'vor-gelesen', 'enttäuscht': 'ent-täuscht', 'zweihundert': 'zwei-hundert', 'herangehen': 'heran-gehen', 'Fledermäuse': 'Fleder-mäuse', 'aufzusehen': 'auf-zusehen', 'Wertungen': 'Wer-tungen', 'Bedeutung': 'Bedeu-tung', 'vergisst': 'ver-gisst'}
def silben(t): return re.sub(r'\w+', lambda m: SILB.get(m[0], m[0]).replace('-', '\u00ad'), t)
def figur(w, h, r):
    f = r.choice(['#d9c79a', '#a9cfe6', '#e7b7a3']); g = r.choice(['#7fb2d6', '#b7d69a', '#d6a9c8'])
    return f'''<svg width="{w}" height="{h}" viewBox="0 0 300 150" preserveAspectRatio="none" style="display:block"><path d="M4 128 Q80 116 150 128 T296 126 L290 142 Q150 150 10 140 Z" fill="#cfc4a4" stroke="#8a7f5f" stroke-width="1"/>
<g stroke="#222" stroke-width="2" fill="none"><path d="M70 70 Q60 100 58 126 L112 126 Q112 90 100 66 Z" fill="{f}"/><circle cx="92" cy="52" r="15" fill="#f0c9a5"/><path d="M104 54 l16 4 -14 5M86 48h6M97 47h6M112 92 l24 4 -4 30M136 96l12 28"/><path d="M212 74 Q236 70 240 96 L234 126 M222 100 L214 126 M212 74 L196 88 L186 80" /><path d="M206 66 Q240 62 246 100 L216 102 Z" fill="{g}"/><circle cx="202" cy="54" r="14" fill="#f3cda8"/><path d="M190 58 l-14 6 13 3"/></g>
<g stroke="#333" stroke-width="1.4" fill="#fff"><path d="M46 12 Q42 24 50 30 L78 31 L84 40 L88 31 L124 30 Q132 20 124 8 Q84 2 46 12Z"/><path d="M168 10 Q162 24 172 30 L196 31 L200 40 L206 31 L240 30 Q246 18 238 8 Q202 2 168 10Z"/></g>
<text x="54" y="24" font-family="Comic Sans MS, cursive" font-size="12">{r.choice(["Schmerzen?", "Verloren?", "Kein Empfang?"])}</text><text x="178" y="24" font-family="Comic Sans MS, cursive" font-size="12">{r.choice(["Handy!", "Netz weg!", "Moment!"])}</text></svg>'''
def seite(s):
    r = random.Random(s + 9000); n = r.choice([4, 5, 6]); T = r.sample(P, n); au, ti = r.choice(NAMEN), r.choice(TITEL); farbe = r.choice(['#f39019', '#0a7f8c', '#b3132b', '#2f62ad', '#5a8f29']); serif = r.choice(['Georgia,"DejaVu Serif",serif', '"Times New Roman",serif', '"Liberation Serif",serif', 'Arial,sans-serif']); sans = r.choice(['Calibri,Carlito,sans-serif', 'Arial,sans-serif'])
    O = dict(bild=r.choice(['rechts', 'rechts', 'mitte', 'nein']), zn=r.choice(['aussen', 'aussen', 'links', 'nein']), num=r.choice(['feld', 'feld', 'farbig', 'kreis', 'fett']), teil=r.choice(['farbig', 'farbig', 'fett', 'klammer']), versatz=r.choice([0, 5, 8, 9, 11]), pt=r.choice([13, 13.5, 14]), block=r.random() < .8, kopf=r.random() < .8, fn=r.random() < .5)
    A = []; k = r.choice([2, 3]); nr0 = r.choice([1, 1, 3]); L = r.sample(TS, 3)
    for i in range(k):
        if r.random() < .5: q = r.sample(TEIL, r.choice([2, 3])); A.append({'sub': q})
        else: A.append({'t': L[i]})
    zf = lambda i: {'feld': f'<b class="nr" style="background:{farbe};color:#fff;padding:1px 6px 1px 12px">{i}</b>', 'farbig': f'<b class="nr" style="color:{farbe};font-size:18px">{i}</b>', 'kreis': f'<b class="nr" style="background:{farbe};color:#fff;border-radius:50%;width:20px;height:20px;line-height:20px;text-align:center">{i}</b>', 'fett': f'<b class="nr">{i}</b>'}[O['num']]
    bf = lambda b: f'<b class="bu" style="{"color:" + farbe if O["teil"] == "farbig" else ""}">{b}{")" if O["teil"] == "klammer" else ""}</b>'
    ah = ''.join(f'<div class="a">{zf(i + nr0)}' + (''.join(f'<div class="t">{bf("abc"[j])}{x}</div>' for j, x in enumerate(a['sub'])) if 'sub' in a else f'<div class="t">{a["t"]}</div>') + '</div>' for i, a in enumerate(A))
    w = 'Vierzig' if any('Vierzig' in t for t in T) else None; O['fn'] = bool(O['fn'] and w); fw = T[[i for i, t in enumerate(T) if 'Vierzig' in t][0]] if w else ''
    html = f'''<!doctype html><html lang="de"><meta charset="utf-8"><style>*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#1a1a1a;font-family:{sans}}}.s{{position:relative;width:794px;height:1123px;padding:0}}.k{{position:absolute;right:42px;top:34px;font-size:12.5px}}h1{{position:absolute;left:92px;top:104px;margin:0;font:600 16.5px {serif}}}h1 span{{color:#6d6a55}}h1 i{{font-style:normal;font-weight:400}}
.c{{position:absolute;width:310px;font-variant-ligatures:none;font:{O["pt"]}px/19.4px {serif};text-align:{"justify" if O["block"] else "left"};hyphens:manual}}.c p{{margin:0}}.c p.w{{text-align-last:{"justify" if O["block"] else "auto"}}}.z{{position:absolute;font:9.5px {sans};color:#777;width:20px}}sup{{font-size:8px;line-height:0}}.fn{{font:11px/14px {sans};margin-top:16px;border-top:0}}.fn i{{display:block;width:28px;border-top:1.5px solid #888;margin-bottom:9px}}
.A{{position:absolute;left:92px;width:660px;font-size:14px;line-height:19.4px}}.a{{position:relative;margin-bottom:9px}}.nr{{position:absolute;left:-42px;top:0;font-size:13.5px;line-height:17px}}.t{{position:relative}}.bu{{position:absolute;left:-15px}}.p{{position:absolute;right:8px;bottom:36px;color:#888;font-size:14px}}</style>
<div class="s">{f'<div class="k">{r.choice(KAP)}</div>' if O['kopf'] else ''}<h1><span>{au}:</span> {ti} <i>({r.choice([2019, 2022, 2024])})</i></h1><div class="c" id="l" style="left:92px;top:134px"></div><div class="c" id="r" style="left:440px"></div><div id="b" style="position:absolute"></div><div class="A">{ah}</div><div class="p">{r.choice([5, 17, 112])}</div></div></html>'''
    return html, O, T, au, ti, A, nr0, farbe, r, fw
LAY = """([T, bild, svg, zn, versatz, fn]) => { const l = document.querySelector('#l'), r = document.querySelector('#r'), b = document.querySelector('#b'); const LH = 19.4; let hR = 0;
  if (bild === 'rechts') { const f = document.createElement('div'); f.style.cssText = `float:right;width:62px;height:${LH * 11.2}px`; l.append(f); b.innerHTML = svg; b.style.left = '374px'; b.style.top = '130px'; hR = LH * 11 + versatz; } else hR = versatz;
  r.style.top = 134 + hR + 'px';
  const ges = T.reduce((n, t) => n + t.length, 0) / 47 * LH, ziel = (ges + hR + (bild === 'mitte' ? 170 : 0)) / 2 + 10; let sp = l;
  T.forEach(t => { let p = document.createElement('p'); sp.append(p); const W = t.split(' '); W.forEach((w, i) => { const vor = p.innerHTML; p.innerHTML = vor + (vor ? ' ' : '') + w; if (sp === l && l.getBoundingClientRect().height - (bild === 'rechts' ? 0 : 0) > ziel && p.getBoundingClientRect().bottom - 134 > ziel) { p.innerHTML = vor; if (!vor) p.remove(); else p.className = 'w'; sp = r; p = document.createElement('p'); sp.append(p); p.innerHTML = w; if (bild === 'mitte') p.dataset.nach = 1; } }); });
  if (bild === 'mitte') { const P = [...r.querySelectorAll('p')], d = document.createElement('div'); d.innerHTML = svg; d.style.margin = '14px 0'; if (P.length > 1) P[0].after(d); else r.append(d); }
  if (fn) { const d = document.createElement('div'); d.className = 'fn'; d.innerHTML = `<i></i>1&ensp;<b>Vierzig</b>: hier: eine sehr lange Zeit`; r.append(d); }
  const Z = []; [l, r].forEach((c, k) => { const Y = []; c.querySelectorAll('p').forEach(p => { const g = document.createRange(); g.selectNodeContents(p); [...g.getClientRects()].filter(q => q.height > 11).forEach(q => { if (!Y.some(y => Math.abs(y - q.bottom) < 7)) Y.push(q.bottom); }); }); Y.sort((a, b) => a - b).forEach(y => Z.push([k, y])); });
  if (zn !== 'nein') Z.forEach(([k, y], i) => { if ((i + 1) % 5) return; const d = document.createElement('div'); d.className = 'z'; d.textContent = i + 1; const re = zn === 'aussen' && k; d.style.top = y - 14 + 'px'; if (re) d.style.left = '757px'; else { d.style.left = (k ? 402 : 58) + 'px'; d.style.textAlign = 'right'; } document.querySelector('.s').append(d); });
  const u = Math.max(l.getBoundingClientRect().bottom, r.getBoundingClientRect().bottom); document.querySelector('.A').style.top = u + 30 + 'px'; return [Z.length, document.querySelector('.A').getBoundingClientRect().bottom]; }"""
def rahmen(png, out, s):
    """Handy-Screenshot: Statusleiste, Adresszeile, graue Fläche um die Seite."""
    from PIL import Image, ImageDraw, ImageFont
    r = random.Random(s); im = Image.open(png).convert('RGB'); w, h = im.size; o = Image.new('RGB', (1080, 2400), r.choice([(240, 243, 251), (232, 232, 236), (82, 86, 89)])); d = ImageDraw.Draw(o); f = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    d.rectangle([0, 0, 1080, 318], fill=(250, 249, 254)); d.text((80, 70), '15:44', fill=(20, 20, 20), font=f(34)); d.text((800, 70), '5G   68', fill=(20, 20, 20), font=f(32)); d.rounded_rectangle([126, 194, 828, 298], 52, fill=(232, 230, 238)); d.text((210, 220), r.choice(['schulbuch-online.de', 'lesen.verlag.de/buch', 'beispiel.org/seite']), fill=(50, 50, 60), font=f(40)); d.line([0, 319, 1080, 319], fill=(210, 210, 215), width=2)
    x = r.choice([0, 21]); o.paste(im.crop((0, 0, 1080 - x, h)), (x, 560)); d.rectangle([0, 2320, 1080, 2400], fill=(236, 239, 242)); d.text((520, 2335), '5', fill=(20, 20, 20), font=f(26)); o.save(out)
if __name__ == '__main__':
    D = _p.Path(sys.argv[1]); D.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); 
        for s in range(int(sys.argv[2]), int(sys.argv[3])):
            html, O, T, au, ti, A, nr0, farbe, r, fw = seite(s); T2 = [silben(t) for t in T]
            if O['fn']: T2 = [t.replace('Vierzig', 'Vierzig<sup>1</sup>', 1) for t in T2]
            c = b.new_context(viewport={'width': 794, 'height': 1123}, device_scale_factor=1080 / 794); g = c.new_page(); g.set_content(html); svg = figur(380 if O['bild'] == 'rechts' else 300, 195 if O['bild'] == 'rechts' else 150, r)
            n, u = g.evaluate(LAY, [T2, O['bild'], svg, O['zn'], O['versatz'], O['fn']]); O['zeilen'], O['unten'] = n, u
            g.pdf(path=str(D / f'b{s:03d}.pdf'), width='794px', height='1123px', print_background=True); g.screenshot(path=str(D / f'b{s:03d}_s.png')); c.close(); rahmen(D / f'b{s:03d}_s.png', D / f'b{s:03d}_h.png', s)
            W = {'seed': s, 'titel': ti, 'nr': '', 'M': [{'art': 'prosa', 'gl': 1 if O['fn'] else 0, 'zn': O['zn'], 'glart': 'ziffer' if O['fn'] else '', 'titel': f'{au}: {ti}', 'text': ' '.join(T)}], 'A': [{'text': a.get('t', ''), 'sub': a.get('sub', [])} for a in A], 'I': [], 'T': [], 'L': 0, 'B': 0 if O['bild'] == 'nein' else 1, 'P': 0, 'R': [], 'opt': O}
            (D / f'b{s:03d}.json').write_text(json.dumps(W, ensure_ascii=False))
        b.close()
