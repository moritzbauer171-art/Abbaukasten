"""Meldung aus LehrWerk („Passt nicht“) auspacken: python3 meldung.py MELDUNG.pdf ORDNER
Legt das Original und meldung.json in den Ordner und fasst zusammen, was gemeldet wurde.
Danach: Original einlesen, Regel verbessern und das Blatt mit einem Soll (siehe zufall1.py) als Test ablegen – aber nur eigene Texte, keine Verlagsseiten."""
import json, pathlib, re, sys

def anlagen(b):
    """Die Anlagen stehen unkomprimiert im PDF; Reihenfolge und Namen kommen aus den Filespec-Objekten."""
    A = {}
    for m in re.finditer(rb'/Type /Filespec /F \(([^)]+)\).*?/EF << /F (\d+) 0 R', b):
        i = b.index(b'\n%d 0 obj\n' % int(m[2])); n = int(re.search(rb'/Length (\d+)', b[i:i + 300])[1]); s = b.index(b'stream\n', i) + 7; A[m[1].decode()] = b[s:s + n]
    return A

def zusammen(d):
    Z = [f"{d['name']} ({d['art']}, Klasse {d['klasse']}), {d['zeit'][:16]}", f"Notiz: {d['notiz'] or '–'}"]
    Z += ['Selbstkontrolle: ' + (h['k'] + ' ' + h['m']) for h in d['hinweise']] or ['Selbstkontrolle: nichts aufgefallen']
    return '\n'.join(Z + [f"{t['art']:9} {' | '.join((e.get('txt') or e['t'])[:60] for e in t['els'])[:150]}" for t in d['teile']])

if __name__ == '__main__':
    A, D = anlagen(pathlib.Path(sys.argv[1]).read_bytes()), pathlib.Path(sys.argv[2]); D.mkdir(parents=True, exist_ok=True)
    for n, b in A.items(): (D / pathlib.Path(n).name).write_bytes(b)
    print(zusammen(json.loads(A['meldung.json']))); print('Ausgepackt:', ', '.join(A))
