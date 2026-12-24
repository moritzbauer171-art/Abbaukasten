"""Baut src/js/072h-wortliste.js: die 80.000 häufigsten deutschen Wörter als Bloom-Filter (nur zum Nachschlagen, nicht zum Auslesen).
Quelle: wordfreq von Robyn Speer, Wortdaten unter CC BY-SA 4.0 (https://github.com/rspeer/wordfreq). Aufruf: pip install wordfreq; python3 tools/wortliste.py"""
import base64, pathlib, re
from wordfreq import top_n_list, zipf_frequency
N, BITS, K = 80000, 12, 8
def h(s, seed):
    x = (2166136261 ^ seed) & 0xffffffff
    for c in s: x = ((x ^ ord(c)) * 16777619) & 0xffffffff
    x ^= x >> 15; x = (x * 2246822507) & 0xffffffff; x ^= x >> 13; return x
W = [w for w in top_n_list('de', 400000, wordlist='large') if re.fullmatch(r'[a-zäöüß]{3,24}', w)][:N]
# Schreibungen ohne Umlautpunkte, die nur als Tippfehler vorkommen („fur“, „konnen“), gehören nicht hinein
ohne = str.maketrans('äöü', 'aou'); z = lambda w: zipf_frequency(w, 'de', wordlist='large'); weg = {w.translate(ohne) for w in W if re.search('[äöü]', w) and z(w) - z(w.translate(ohne)) > 1.25}
ECHT = set('ware mochte mochten mochtest hort losen schone schoner lauft tragt schlagt fangt fallt verlasst gerate gelost gehort horte fuhre traume wunsche raume berat kundigen brause holle bruste kampfe arger'.split()); weg -= ECHT; W = [w for w in W if w not in weg]
m = N * BITS; B = bytearray(m // 8)
for w in W:
    a, b = h(w, 0), h(w, 77) | 1
    for i in range(K): p = (a + i * b) % m; B[p >> 3] |= 1 << (p & 7)
# Wörter, die es mit und ohne Umlaut gibt, mit Umlaut aber mindestens gleich oft: „möchte“ neben „mochte“
S = set(W)
U = [w for w in W[:40000] if re.search('[äöü]', w) and w.translate(ohne) in S and z(w) > 3.2 and z(w) > z(w.translate(ohne)) - .15]
out = pathlib.Path(__file__).resolve().parent.parent / 'src/js/072h-wortliste.js'
out.write_text(f"""
/* Deutsche Wörter zum Nachschlagen, erzeugt von tools/wortliste.py. Wortdaten: wordfreq (Robyn Speer), CC BY-SA 4.0 */
const VW_WL = {{ m: {m}, k: {K}, b64: '{base64.b64encode(bytes(B)).decode()}' }};
const VW_UM = '{' '.join(U)}';
""")
print(len(weg), 'ohne Punkte entfernt'); print(len(U), 'Umlautpaare', U[:40]); print(len(W), 'Wörter', out.stat().st_size // 1024, 'KB')
