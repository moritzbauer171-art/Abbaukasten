# Prüfstand für „Vorhandenes Blatt verwandeln“

Zufällig gestaltete Arbeitsblätter, deren Inhalt bekannt ist. So lässt sich zählen, wie oft das Einlesen fehlerfrei gelingt.

- `zufall1.py ORDNER VON BIS` und `zufall2.py ORDNER VON BIS` bauen je Startzahl ein Blatt als Word, PDF (über LibreOffice) und JSON (der bekannte Inhalt).
- `zufall3.py ORDNER VON BIS` baut Schulbuchseiten (zwei versetzte Spalten, Karikatur mit Sprechblasen, farbige Aufgabennummern) als PDF, Bildschirmfoto der Seite (`_s.png`) und des Handys (`_h.png`).
- `zeilennummern.py ORDNER` baut Blätter mit Zeilennummern in allen Spielarten.
- `meldung.py MELDUNG.pdf ORDNER` packt eine Datei aus, die LehrWerk mit „Passt nicht“ gespeichert hat: Original, erkannte Teile, Notiz.
- `alle.py ORDNER [docx|pdf|jpg|png]` liest einen Ordner ein und nennt jede Abweichung. Fotos entstehen mit `blaetter.foto(pdf, jpg)`.

Eine kleine Auswahl liegt in `fixtures/blaetter` und läuft bei jedem Test mit (`test_blatt_pruefstand.py`). Wer eine Regel in `072c`, `072c2`, `072c3` oder `072d` ändert, lässt vorher und nachher einige hundert Blätter laufen, auch mit neuen Startzahlen.

## Fotos und Bauarten

`tests/test_blatt_foto.py` liest selbst erzeugte Fotos (`fixtures/blaetter/fotos`: schief, geknickt, Schatten, blasse Linien, Notizen mit dem Stift, stark verkleinert) und Blätter in Bauarten, die in Kollegien vorkommen (`fixtures/blaetter/bauarten`, erzeugt mit `bauarten.py`). Fremde Blätter liegen hier nicht.
