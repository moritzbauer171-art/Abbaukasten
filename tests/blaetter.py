"""Übungsblätter für den Import: so, wie sie in Kollegien herumliegen (Word, PDF, Foto). Texte sind gemeinfrei (Kafka 1915, Eichendorff 1837)."""
import io, pathlib, subprocess, zipfile
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml.ns import qn
from docx.oxml import OxmlElement, parse_xml
KAFKA = ['Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt. Er lag auf seinem panzerartig harten Rücken und sah, wenn er den Kopf ein wenig hob, seinen gewölbten, braunen, von bogenförmigen Versteifungen geteilten Bauch, auf dessen Höhe sich die Bettdecke, zum gänzlichen Niedergleiten bereit, kaum noch erhalten konnte. Seine vielen, im Vergleich zu seinem sonstigen Umfang kläglich dünnen Beine flimmerten ihm hilflos vor den Augen.',
         '»Was ist mit mir geschehen?« dachte er. Es war kein Traum. Sein Zimmer, ein richtiges, nur etwas zu kleines Menschenzimmer, lag ruhig zwischen den vier wohlbekannten Wänden. Über dem Tisch, auf dem eine auseinandergepackte Musterkollektion von Tuchwaren ausgebreitet war – Samsa war Reisender –, hing das Bild, das er vor kurzem aus einer illustrierten Zeitschrift ausgeschnitten und in einem hübschen, vergoldeten Rahmen untergebracht hatte.']
MOND = [['Es war, als hätt der Himmel', 'Die Erde still geküsst,', 'Dass sie im Blütenschimmer', 'Von ihm nun träumen müsst.'], ['Die Luft ging durch die Felder,', 'Die Ähren wogten sacht,', 'Es rauschten leis die Wälder,', 'So sternklar war die Nacht.'], ['Und meine Seele spannte', 'Weit ihre Flügel aus,', 'Flog durch die stillen Lande,', 'Als flöge sie nach Haus.']]

def shade(cell, fill):
    p = cell._tc.get_or_add_tcPr(); s = OxmlElement('w:shd'); s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), fill); p.append(s)

def bild(path):
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (900, 560), '#DCE6F5'); d = ImageDraw.Draw(im); d.ellipse((300, 110, 600, 470), fill='#5A4632'); d.rectangle((60, 480, 840, 520), fill='#8A6F4E')
    for i in range(6): d.line((310 + i * 50, 440, 260 + i * 70, 530), fill='#2B1F14', width=10)
    im.save(path); return path

def kafka_docx(out):
    """Gewöhnliches Word-Blatt: Kopfzeile, Namensfeld, echte Fußnoten, automatische Nummerierung, Tabelle, grauer Merkkasten, Unterstriche, Bild."""
    d = Document(); s = d.sections[0]; s.page_width, s.page_height = Cm(21), Cm(29.7); s.left_margin = s.right_margin = Cm(2.2); s.top_margin = Cm(2.2)
    st = d.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(11)
    s.header.paragraphs[0].text = 'Waldseeschule\tDeutsch Klasse 10\tHerr Bauer'; s.footer.paragraphs[0].text = 'Seite 1'
    p = d.add_paragraph(); p.add_run('Name: ______________________    Datum: ______________')
    p = d.add_paragraph(); r = p.add_run('Arbeitsblatt 4: Franz Kafka – Die Verwandlung'); r.bold = True; r.font.size = Pt(16)
    p = d.add_paragraph(); r = p.add_run('Thema: Der Anfang der Erzählung'); r.italic = True
    p = d.add_paragraph(); r = p.add_run('M1: Franz Kafka: Die Verwandlung (1915), Anfang'); r.bold = True
    for i, t in enumerate(KAFKA):
        p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        if i == 0:
            a, b = t.split('Ungeziefer'); p.add_run(a + 'Ungeziefer'); fn(p, 1); b1, b2 = b.split('Niedergleiten'); p.add_run(b1 + 'Niedergleiten'); fn(p, 2); p.add_run(b2)
        else: p.add_run(t)
    p = d.add_paragraph(); r = p.add_run('Quelle: Franz Kafka: Die Verwandlung. Leipzig: Kurt Wolff Verlag 1915, S. 3 f.'); r.font.size = Pt(8)
    d.add_picture(str(bild(pathlib.Path(out).with_suffix('.png'))), width=Cm(7)); d.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    p = d.add_paragraph('Abb. 1: Gregor als Ungeziefer (Zeichnung)'); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.runs[0].font.size = Pt(9)
    t = d.add_table(1, 1); t.style = 'Table Grid'; c = t.cell(0, 0); shade(c, 'E7E6E6'); c.paragraphs[0].add_run('Merke: Personaler Erzähler').bold = True
    c.add_paragraph('Der personale Erzähler berichtet aus der Sicht einer Figur in der Er-/Sie-Form.'); c.add_paragraph('Er weiß nur, was diese Figur sieht, denkt und fühlt.')
    p = d.add_paragraph(); r = p.add_run('Aufgaben'); r.bold = True; r.font.size = Pt(13)
    for x in ['Fasse den Anfang der Erzählung in eigenen Worten zusammen. (EA, 10 Min.)', 'Untersuche, wie Gregor auf die Verwandlung reagiert. Belege mit Zeilenangaben. (Partnerarbeit)']: d.add_paragraph(x, style='List Number')
    p = d.add_paragraph('Trage deine Ergebnisse in die Tabelle ein.', style='List Number')
    t = d.add_table(4, 3); t.style = 'Table Grid'
    for i, h in enumerate(['Textstelle (Z.)', 'Erzählweise', 'Wirkung']): t.cell(0, i).paragraphs[0].add_run(h).bold = True
    d.add_paragraph(); p = d.add_paragraph('Beurteile, ob der Anfang der Erzählung komisch oder erschreckend wirkt.', style='List Number')
    for _ in range(4): d.add_paragraph('_' * 78)
    p = d.add_paragraph(); p.add_run('Für Schnelle: ').bold = True; p.add_run('Schreibe Gregors ersten Gedanken als Tagebucheintrag.')
    tmp = io.BytesIO(); d.save(tmp); fussnoten(tmp, out, ['Ungeziefer: schädliches Kleintier, hier vermutlich ein Käfer', 'das langsame Herunterrutschen']); return out

def fn(p, i):
    r = parse_xml(f'<w:r xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteReference w:id="{i}"/></w:r>'); p._p.append(r)
def fussnoten(src, out, L):
    W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
    note = lambda i, t, ty='': f'<w:footnote {ty} w:id="{i}"><w:p><w:r>{t}</w:r></w:p></w:footnote>'
    x = f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:footnotes {W}>' + note(-1, '<w:separator/>', 'w:type="separator"') + note(0, '<w:continuationSeparator/>', 'w:type="continuationSeparator"') + ''.join(f'<w:footnote w:id="{i}"><w:p><w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteRef/></w:r><w:r><w:t xml:space="preserve"> {t}</w:t></w:r></w:p></w:footnote>' for i, t in enumerate(L, 1)) + '</w:footnotes>'
    zi = zipfile.ZipFile(src); zo = zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED)
    for n in zi.namelist():
        b = zi.read(n)
        if n == '[Content_Types].xml': b = b.replace(b'</Types>', b'<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/></Types>')
        if n == 'word/_rels/document.xml.rels': b = b.replace(b'</Relationships>', b'<Relationship Id="rIdFN" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/></Relationships>')
        zo.writestr(n, b)
    zo.writestr('word/footnotes.xml', x); zo.close()

def layout_docx(out):
    """Mit Layout-Tabelle gebaut: linke Spalte Zeilennummern, rechte Spalte Text. Aufgaben von Hand nummeriert, Worterklärungen als eigene Liste."""
    d = Document(); d.styles['Normal'].font.name = 'Arial'; d.styles['Normal'].font.size = Pt(11)
    p = d.add_paragraph(); r = p.add_run('Mondnacht – ein Gedicht der Romantik'); r.bold = True; r.font.size = Pt(18); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p = d.add_paragraph(); r = p.add_run('Joseph von Eichendorff: Mondnacht (1837)'); r.bold = True
    for s in MOND:
        p = d.add_paragraph()
        for i, v in enumerate(s):
            if i: p.add_run().add_break()
            p.add_run(v)
    p = d.add_paragraph(); r = p.add_run('Aus: Joseph von Eichendorff: Gedichte. Berlin: Duncker und Humblot 1837.'); r.italic = True; r.font.size = Pt(9)
    p = d.add_paragraph(); r = p.add_run('Text 2: Über die Romantik'); r.bold = True
    t = d.add_table(1, 2); nz = t.cell(0, 0); tx = t.cell(0, 1); nz.width = Cm(1); nz.text = '\n\n\n\n5\n\n\n\n\n10'; tx.text = 'Die Romantik war eine Epoche der Literatur, der Musik und der Malerei. Sie dauerte ungefähr von 1795 bis 1848. Viele Dichter wandten sich von der Vernunft der Aufklärung ab und suchten das Geheimnisvolle in der Natur, in Märchen und in Träumen. Die Nacht war für sie kein bedrohlicher Ort, sondern eine Zeit, in der die Seele frei wird und sich nach dem Unendlichen sehnt.'
    for a in ['Arbeitsaufträge:']: d.add_paragraph().add_run(a).bold = True
    for a in ['1. Lies das Gedicht und beschreibe die Stimmung.', '2. Untersuche die sprachlichen Mittel.', 'a) Markiere Vergleiche und Personifikationen.', 'b) Erkläre ihre Wirkung.', '3. Vergleiche das Gedicht mit Text 2. Was ist typisch romantisch?']: d.add_paragraph(a)
    d.add_paragraph().add_run('Worterklärungen').bold = True
    for a in ['Blütenschimmer: sanfter Glanz der Blüten', 'sacht: ganz leise, vorsichtig']: d.add_paragraph(a)
    d.save(out); return out

def neu_docx(rand=2.2, font='Arial', pt=11):
    d = Document(); s = d.sections[0]; s.page_width, s.page_height = Cm(21), Cm(29.7); s.left_margin = s.right_margin = Cm(rand); st = d.styles['Normal']; st.font.name = font; st.font.size = Pt(pt); return d
def ab(d, t, fett=False, gr=None, **k):
    p = d.add_paragraph(**k); r = p.add_run(t); r.bold = fett or None
    if gr: r.font.size = Pt(gr)
    return p

def klausur_docx(out):
    """Klausur der Oberstufe: Material nach den Aufgaben, Punkte in Klammern, römische Teile, Hilfsmittel und Bearbeitungszeit im Kopf."""
    d = neu_docx(); ab(d, 'Georg-Herwegh-Gymnasium          Grundkurs Deutsch Q2          Schuljahr 2026/27'); ab(d, 'Name: ____________________'); ab(d, '1. Klausur: Sachtexte erschließen und erörtern', True, 15); ab(d, 'Bearbeitungszeit: 90 Minuten. Hilfsmittel: Wörterbuch der deutschen Rechtschreibung')
    ab(d, 'Aufgabenstellung', True, 12)
    ab(d, '1. Analysieren Sie den Text „Das vermessene Leben“. Berücksichtigen Sie dabei den Argumentationsgang (Z. 1–9) und die sprachlichen Mittel. (60 %)'); ab(d, '2. Erörtern Sie, ob Selbstvermessung zu mehr Freiheit führt. (40 %)')
    ab(d, 'Material', True, 12); ab(d, 'Lena Sommer: Das vermessene Leben (2025)', True)
    ab(d, 'Wir zählen unsere Schritte, unseren Schlaf und unsere Pulsschläge. Die Uhr am Handgelenk lobt uns, wenn wir uns bewegen, und sie schweigt vorwurfsvoll, wenn wir sitzen bleiben. Was als Spiel begann, ist für viele längst eine Pflicht geworden. Wer sich misst, vergleicht sich, und wer sich vergleicht, findet immer jemanden, der besser ist.')
    ab(d, 'Dabei verspricht die Zahl etwas, das sie nicht halten kann: Klarheit. Eine Zahl sagt, wie lange ich geschlafen habe, aber nicht, ob ich ausgeruht bin. Sie sagt, wie weit ich gegangen bin, aber nicht, ob der Weg schön war. Gerade darin liegt die Gefahr. Wir hören auf, uns selbst zu fragen, und lesen stattdessen ab.')
    ab(d, 'Aus: Lena Sommer: Zahlen lügen nicht? Berlin: Musterverlag 2025, S. 12 f.', gr=8); ab(d, 'Viel Erfolg!'); d.save(out); return out

def drama_docx(out):
    """Szene mit Sprechernamen, Regieanweisungen und Fragen mit Fragezeichen statt Operatoren."""
    d = neu_docx(font='Times New Roman', pt=12); ab(d, 'Das Klassenzimmer – eine Szene', True, 16); ab(d, 'Deutsch, Klasse 9'); ab(d, 'M2 Der Streit', True)
    for w, t in [('', '(Pausenlärm. Mira steht am Fenster, Jonas kommt herein.)'), ('MIRA', 'Du hast es ihm also gesagt.'), ('JONAS', '(leise) Ich musste. Er hat gefragt.'), ('MIRA', 'Man muss nie. Man kann auch schweigen.'), ('JONAS', 'Und dann? Dann hätte er es morgen von allen erfahren.'), ('MIRA', '(dreht sich um) Von allen? Wer weiß es denn noch?'), ('JONAS', 'Niemand. Noch nicht.')]:
        p = d.add_paragraph(); p.add_run(w + (': ' if w else '')).bold = True; r = p.add_run(t); r.italic = not w or None
    ab(d, 'Fragen zum Text:', True); ab(d, '1) Warum hat Jonas geredet?'); ab(d, '2) Wie verändert sich das Verhältnis der beiden im Lauf der Szene?'); ab(d, '3) Spielt die Szene zu zweit. Eine dritte Person gibt Rückmeldung (Gruppenarbeit, 20 Min.).'); ab(d, '*4) Schreibt die Szene weiter.'); d.save(out); return out

def quiz_docx(out):
    """Ankreuzfragen, Lückentext mit Wortspeicher, Zuordnung als Tabelle."""
    d = neu_docx(font='Calibri'); ab(d, 'Test: Wortarten', True, 18).alignment = WD_ALIGN_PARAGRAPH.CENTER; ab(d, 'Name:                         Klasse:             Datum:')
    ab(d, '1. Kreuze die richtige Antwort an. (3 P.)', True); ab(d, 'Das Wort „laufen“ ist ein')
    for x in ['☐ Nomen', '☐ Verb', '☐ Adjektiv']: ab(d, x)
    ab(d, '2. Setze die passenden Wörter ein. (4 P.)', True); ab(d, 'Der ______ Hund rennt über die ______. Er sieht eine ______ und bellt ______.'); ab(d, 'Wörter: laut – Katze – kleine – Straße')
    ab(d, '3. Ordne zu. (3 P.)', True); t = d.add_table(4, 2); t.style = 'Table Grid'
    for i, (a, b) in enumerate([('Wort', 'Wortart'), ('Haus', ''), ('schön', ''), ('singen', '')]): t.cell(i, 0).text = a; t.cell(i, 1).text = b
    ab(d, '4. Schreibe drei Sätze mit je einem Adjektiv.', True); [ab(d, '_' * 80) for _ in range(3)]; ab(d, '____ / 14 Punkte'); d.save(out); return out

def kasten_docx(out):
    """Blatt aus Textfeldern, wie es viele in Word zusammenschieben: Titel, Tipp und Aufgaben stehen in frei liegenden Kästen."""
    W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:v="urn:schemas-microsoft-com:vml"'; d = neu_docx()
    def tf(L, w=400, h=80):
        x = ''.join(f'<w:p><w:r>{"<w:rPr><w:b/></w:rPr>" if f else ""}<w:t xml:space="preserve">{t}</w:t></w:r></w:p>' for t, f in L); p = d.add_paragraph(); p._p.append(parse_xml(f'<w:r {W}><w:pict><v:shape style="width:{w}pt;height:{h}pt"><v:textbox><w:txbxContent>{x}</w:txbxContent></v:textbox></v:shape></w:pict></w:r>'))
    ab(d, 'Ein Vorgang wird beschrieben', True, 20); tf([('Tipp', 1), ('Schreibe im Präsens und in der richtigen Reihenfolge.', 0)]); ab(d, 'Papierflieger falten', True, 13)
    ab(d, 'Zuerst legst du das Blatt hochkant vor dich hin. Dann faltest du es in der Mitte und klappst es wieder auf. Danach knickst du die beiden oberen Ecken bis zur Mittellinie. Es entsteht eine Spitze. Nun klappst du die schrägen Kanten noch einmal zur Mitte. Zum Schluss faltest du den Flieger zusammen und biegst die Flügel nach außen. Jetzt kann er fliegen.')
    tf([('Arbeitsaufträge', 1), ('1. Unterstreiche alle Wörter, die eine Reihenfolge anzeigen.', 0), ('2. Beschreibe, wie man einen Schuh bindet.', 0)]); d.save(out); return out

def sachtext_pdf(out):
    """Aus einem Schulbuch-Layout: zwei Spalten mit Zeilennummern, farbiger Kasten mit runden Ecken, Schreiblinien, Fußnoten mit Ziffern."""
    from reportlab.pdfgen import canvas
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    base = '/usr/share/fonts/truetype/dejavu/'
    pdfmetrics.registerFont(TTFont('S', base + 'DejaVuSans.ttf')); pdfmetrics.registerFont(TTFont('SB', base + 'DejaVuSans-Bold.ttf'))
    W, H = A4; c = canvas.Canvas(str(out), pagesize=A4)
    c.setFont('S', 8); c.drawString(50, H - 30, 'Politische Bildung · Klasse 9/10'); c.drawRightString(W - 50, H - 30, 'Name: ____________________')
    c.setFont('SB', 17); c.drawString(50, H - 70, 'Soziale Medien und Demokratie'); c.setFont('S', 10); c.drawString(50, H - 88, 'Wie Algorithmen unsere Meinung beeinflussen')
    c.setFont('SB', 10.5); c.drawString(50, H - 118, 'M 1  Was uns die Timeline zeigt')
    T = ('Wer morgens sein Handy entsperrt, sieht zuerst, was ein Algorithmus1 für ihn ausgewählt hat. Die Auswahl folgt keiner Redaktion, sondern der Frage, was uns möglichst lange auf der Plattform hält. '
         'Beiträge, die Wut oder Angst auslösen, werden häufiger geteilt und deshalb weiter verbreitet. So entsteht der Eindruck, dass extreme Positionen viel stärker vertreten sind, als es in Wirklichkeit der Fall ist. '
         'Forscherinnen und Forscher sprechen von Echokammern2, in denen Menschen vor allem Meinungen hören, die der eigenen ähneln. Ob diese Räume tatsächlich so geschlossen sind, ist umstritten. Mehrere Studien zeigen, dass viele Nutzer auch andere Ansichten sehen. '
         'Entscheidend ist daher, wie wir mit diesen Beiträgen umgehen: Wer Quellen prüft, nachfragt und auch einmal nicht antwortet, nimmt dem Algorithmus einen Teil seiner Macht.')
    from reportlab.pdfbase.pdfmetrics import stringWidth as sw
    fs, lead, cw = 9.5, 13.5, 225; words = T.split(); lines = []; cur = ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if sw(t, 'S', fs) > cw: lines.append(cur); cur = w
        else: cur = t
    lines.append(cur); half = (len(lines) + 1) // 2
    for k, L in enumerate([lines[:half], lines[half:]]):
        x = 66 + k * 255; y = H - 140
        for i, l in enumerate(L):
            n = i + 1 + k * half; xx = x
            for w in l.split(' '):
                m = next((d for d in '12' if w.rstrip('.,').endswith(d) and len(w) > 3 and not w[0].isdigit()), None)
                if m:
                    a, b = w.split(m, 1); c.setFont('S', fs); c.drawString(xx, y, a); q = xx + sw(a, 'S', fs); c.setFont('S', 6); c.drawString(q, y + 3.5, m); q += sw(m, 'S', 6); c.setFont('S', fs); c.drawString(q, y, b); xx = q + sw(b + ' ', 'S', fs)
                else: c.setFont('S', fs); c.drawString(xx, y, w); xx += sw(w + ' ', 'S', fs)
            if n % 5 == 0: c.setFont('S', 7); c.drawRightString(x - 6, y, str(n))
            y -= lead
    y = H - 140 - half * lead - 4; c.setFont('S', 7.5); c.drawString(66, y, '1 Algorithmus: feste Folge von Rechenschritten'); c.drawString(66, y - 11, '2 Echokammer: Raum, in dem man nur die eigene Meinung zurückbekommt'); c.drawString(66, y - 24, 'Quelle: Autorentext, 2026'); y -= 44
    c.setFillColorRGB(.90, .95, 1); c.setStrokeColorRGB(.2, .4, .8); c.roundRect(50, y - 62, W - 100, 62, 8, fill=1, stroke=1); c.setFillColorRGB(0, 0, 0)
    c.setFont('SB', 10); c.drawString(62, y - 16, 'Tipp: So prüfst du einen Beitrag'); c.setFont('S', 9.5); c.drawString(62, y - 32, '• Wer hat ihn geschrieben?'); c.drawString(62, y - 46, '• Welche Belege werden genannt?'); y -= 84
    c.setFont('SB', 11); c.drawString(50, y, 'Arbeitsaufträge'); y -= 18; c.setFont('S', 10)
    for t in [['1.', 'Fasse zusammen, wie der Algorithmus Beiträge auswählt (Z. 1–6).'], ['2.', 'Erkläre den Begriff „Echokammer“ mithilfe von Z. 11.'], ['3.', 'Nimm Stellung: Sollten Plattformen offenlegen, wie sie auswählen? Schreibe', 'mindestens fünf Sätze.']]:
        c.drawString(50, y, t[0]); c.drawString(68, y, t[1]); y -= 14
        for q in t[2:]: c.drawString(68, y, q); y -= 14
        y -= 3
    y -= 12
    for _ in range(5): c.setLineWidth(.5); c.setStrokeColorRGB(.4, .4, .4); c.line(50, y, W - 50, y); y -= 24
    c.setFont('S', 8); c.drawCentredString(W / 2, 28, '1'); c.save(); return out

def pdf_aus(docx, ordner):
    subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', str(ordner), str(docx)], check=True, capture_output=True, timeout=120); return pathlib.Path(ordner) / (pathlib.Path(docx).stem + '.pdf')

def foto(pdf, out, seite=1):
    """Blatt auf dem Tisch, schräg von oben fotografiert, mit Schatten und leichtem Rauschen."""
    import cv2, numpy as np
    stem = str(pathlib.Path(out).with_suffix('')) + '_roh'; subprocess.run(['pdftoppm', '-r', '190', '-f', str(seite), '-l', str(seite), '-singlefile', '-png', str(pdf), stem], check=True)
    im = cv2.imread(stem + '.png'); h, w = im.shape[:2]; W, H = int(w * 1.28), int(h * 1.2); bg = np.full((H, W, 3), (58, 84, 112), np.uint8)
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]]); dst = np.float32([[W * .13, H * .07], [W * .90, H * .10], [W * .95, H * .93], [W * .07, H * .95]]); M = cv2.getPerspectiveTransform(src, dst)
    o = cv2.warpPerspective(im, M, (W, H), dst=bg.copy(), borderMode=cv2.BORDER_TRANSPARENT, flags=cv2.INTER_AREA)
    gx = np.linspace(1.0, .72, W, dtype=np.float32)[None, :] * np.linspace(1.0, .9, H, dtype=np.float32)[:, None]; o = np.clip(o.astype(np.float32) * gx[..., None] * np.float32([.92, .98, 1.0]), 0, 255)
    rng = np.random.default_rng(3); o = np.clip(o + rng.normal(0, 4, o.shape), 0, 255).astype(np.uint8); o = cv2.GaussianBlur(o, (3, 3), 0); cv2.imwrite(str(out), o, [cv2.IMWRITE_JPEG_QUALITY, 88]); return out

if __name__ == '__main__':
    import sys
    D = pathlib.Path(sys.argv[1]); D.mkdir(parents=True, exist_ok=True); a = kafka_docx(D / 'kafka.docx'); b = layout_docx(D / 'mondnacht.docx'); s = sachtext_pdf(D / 'medien.pdf'); pa = pdf_aus(a, D); pb = pdf_aus(b, D); foto(s, D / 'medien_foto.jpg'); foto(pa, D / 'kafka_foto.jpg')
