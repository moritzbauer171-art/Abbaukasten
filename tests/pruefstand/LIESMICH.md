# Prüfstand für „Vorhandenes Blatt verwandeln“

Zufällig gestaltete Arbeitsblätter, deren Inhalt bekannt ist. So lässt sich zählen, wie oft das Einlesen fehlerfrei gelingt.

- `zufall1.py ORDNER VON BIS` und `zufall2.py ORDNER VON BIS` bauen je Startzahl ein Blatt als Word, PDF (über LibreOffice) und JSON (der bekannte Inhalt).
- `zeilennummern.py ORDNER` baut Blätter mit Zeilennummern in allen Spielarten.
- `alle.py ORDNER [docx|pdf|jpg]` liest einen Ordner ein und nennt jede Abweichung. Fotos entstehen mit `blaetter.foto(pdf, jpg)`.

Eine kleine Auswahl liegt in `fixtures/blaetter` und läuft bei jedem Test mit (`test_blatt_pruefstand.py`). Wer eine Regel in `072c`, `072c2` oder `072d` ändert, lässt vorher und nachher einige hundert Blätter laufen, auch mit neuen Startzahlen.
