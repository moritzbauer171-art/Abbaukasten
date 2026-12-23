"""Blätter mit Zeilennummern in allen Spielarten: python3 zeilennummern.py ORDNER"""
import pathlib as _p, sys; sys.path[:0] = [str(_p.Path(__file__).resolve().parent), str(_p.Path(__file__).resolve().parents[1])]
import io
D = sys.argv[1] if len(sys.argv) > 1 else '.'
from blaetter import *
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import glob
F=[f for f in glob.glob('/usr/share/fonts/**/DejaVuSans.ttf',recursive=True)][0]; pdfmetrics.registerFont(TTFont('S',F)); pdfmetrics.registerFont(TTFont('B',F.replace('Sans.ttf','Sans-Bold.ttf')))
Z1='''Wer morgens sein Handy entsperrt, sieht zuerst, was ein
Algorithmus für ihn ausgewählt hat. Die Auswahl folgt keiner
Redaktion, sondern der Frage, was uns möglichst lange auf der
Plattform hält. Beiträge, die Wut oder Angst auslösen, werden
häufiger geteilt und deshalb weiter verbreitet. So entsteht der
Eindruck, dass extreme Positionen viel stärker vertreten sind,
als es in Wirklichkeit der Fall ist. Forscherinnen und Forscher
sprechen von Echokammern, in denen Menschen vor allem
Meinungen hören, die der eigenen ähneln. Ob diese Räume
tatsächlich so geschlossen sind, ist umstritten. Mehrere
Studien zeigen, dass viele Nutzer auch andere Ansichten sehen.
Entscheidend ist daher, wie wir mit diesen Beiträgen umgehen.
Wer Quellen prüft, nachfragt und auch einmal nicht antwortet,
nimmt dem Algorithmus einen Teil seiner Macht.'''.split('\n')
Z2='''Eine Zeitung hat eine Redaktion. Menschen entscheiden dort
jeden Tag, welche Nachricht auf die erste Seite kommt. Sie
streiten, wägen ab und können sich irren. Aber sie müssen ihre
Entscheidung begründen, und wer mit ihr nicht einverstanden
ist, kann einen Leserbrief schreiben. Ein Algorithmus erklärt
nichts. Er rechnet und zeigt uns das Ergebnis, ohne dass wir
erfahren, warum gerade dieser Beitrag oben steht. Deshalb
fordern viele, dass die Regeln offengelegt werden müssen.
Andere halten das für unmöglich, weil sich die Regeln ständig
ändern und kaum jemand sie noch vollständig versteht.'''.split('\n')
MO=[v for s in MOND for v in s+['']][:-1]
def pdf(name, teile, aufg=True, seiten=None):
    """teile: Liste (titel, zeilen, start, schritt, seite, versatz, gr, art)"""
    c=canvas.Canvas(f'{D}/{name}.pdf',pagesize=(595,842)); y=780; c.setFont('B',16); c.drawString(70,y,'Arbeitsblatt 3: Nachrichten'); y-=34
    for t in teile:
        ti,Z,start,schr,wo,ab,gr,art=t
        if ti=='NEU': c.showPage(); y=780; ti=''
        if ti: c.setFont('B',11); c.drawString(70,y,ti); y-=20
        n=start-1; x0=95 if wo=='l' else 70
        for z in Z:
            if not z: y-=9; continue
            n+=1; nr=n%schr==0 if schr>1 else True
            if art=='innen' and nr: c.setFont('S',10.5); c.drawString(x0-22 if ab else x0,y,f'{n}   {z}' if not ab else f'{n}'+' '*3+z)
            else:
                c.setFont('S',10.5); c.drawString(x0,y,z)
                if nr:
                    c.setFont('S',gr); s=str(n)
                    if wo=='l': c.drawRightString(x0-ab,y,s)
                    else: c.drawString(430+ab,y,s)
            y-=15.5
        y-=16
    if aufg:
        c.setFont('B',11); c.drawString(70,y,'Aufgaben'); y-=18; c.setFont('S',10.5)
        for i,a in enumerate(['Fasse den Text zusammen (Z. 1–5).','Erkläre einen Begriff aus dem Text.','Nimm Stellung zu der Meinung im Text.']): c.drawString(70,y,f'{i+1}. {a}'); y-=16
    c.save()
pdf('p_eine5',[('M1: Handy am Morgen',Z1[:8],1,5,'l',8,7,'')])
pdf('p_rechts',[('M1: Handy am Morgen',Z1,1,5,'r',12,8,'')])
pdf('p_jede',[('M1: Handy am Morgen',Z1,1,1,'l',8,7,'')])
pdf('p_neustart',[('M1: Handy am Morgen',Z1,1,5,'l',8,8,''),('M2: Die Zeitung',Z2,1,5,'l',8,8,'')])
pdf('p_dreier',[('M1: Handy am Morgen',Z1,1,3,'l',8,8,'')])
pdf('p_gross',[('M1: Handy am Morgen',Z1,1,5,'l',5,10.5,'')])
pdf('p_innen',[('M1: Handy am Morgen',Z1,1,5,'l',1,10.5,'innen')])
pdf('p_buendig',[('M1: Handy am Morgen',Z1,1,5,'l',0,10.5,'innen')])
pdf('p_gedicht',[('M1: Joseph von Eichendorff: Mondnacht (1837)',MO,1,5,'l',10,8,'')])
pdf('p_gedicht_r',[('M1: Joseph von Eichendorff: Mondnacht (1837)',MO,1,5,'r',10,8,'')])
pdf('p_seiten',[('M1: Handy am Morgen',Z1,1,5,'l',8,8,''),('NEU',Z2[:7],15,10,'l',8,8,'')])
# Gegenproben: Hier darf nichts verschwinden
def gegen():
    c=canvas.Canvas(f'{D}/g_tabelle.pdf',pagesize=(595,842)); c.setFont('B',16); c.drawString(70,780,'Lesen in der Freizeit'); y=745; c.setFont('S',10.5); c.drawString(70,y,'Die Tabelle zeigt, wie viele Minuten am Tag gelesen wird.'); y-=30
    X=[70,170,300,430]
    for i,r in enumerate([('Alter','Buch','Handy'),('5','10','0'),('10','25','15'),('15','20','60'),('20','15','95')]):
        c.setFont('B' if not i else 'S',10.5)
        for j,t in enumerate(r): c.drawString(X[j]+6,y+6,t)
        y-=20
    for k in range(6): c.line(70,745-30+20-k*20,430,745-30+20-k*20)
    for x in X: c.line(x,735,x,635)
    y-=20; c.setFont('B',11); c.drawString(70,y,'Aufgaben'); y-=18; c.setFont('S',10.5)
    for i,a in enumerate(['Beschreibe die Tabelle.','Vergleiche Buch und Handy.','Erkläre die Unterschiede.','Nenne Gründe dafür.','Beurteile die Entwicklung.','Schreibe einen Kommentar.']): c.setFont('B',10.5); c.drawString(70,y,str(i+1)); c.setFont('S',10.5); c.drawString(90,y,a); y-=16
    c.save()
gegen()
# Word
def d0(): d=neu_docx(); ab(d,'Arbeitsblatt 3: Nachrichten',True,16); ab(d,'M1: Handy am Morgen',True); return d
def ende(d,n): ab(d,'Aufgaben',True); [ab(d,t) for t in ['1. Fasse den Text zusammen (Z. 1–5).','2. Erkläre einen Begriff aus dem Text.','3. Nimm Stellung zu der Meinung im Text.']]; d.save(f'{D}/{n}.docx')
def zl(i,schr=5): return str(i+1) if (i+1)%schr==0 else ''
d=d0(); p=d.add_paragraph()
for i,z in enumerate(Z1):
    if i: p.add_run().add_break()
    p.add_run(f'{zl(i)}\t{z}')
ende(d,'w_tab')
d=d0(); [d.add_paragraph(f'{zl(i)}\t{z}') for i,z in enumerate(Z1)]; ende(d,'w_absaetze')
d=d0(); [d.add_paragraph(f'{i+1}\t{z}') for i,z in enumerate(Z1)]; ende(d,'w_jede')
d=d0(); p=d.add_paragraph()
for i,z in enumerate(v for v in MO if v):
    if i: p.add_run().add_break()
    p.add_run(z+('\t'+zl(i) if zl(i) else ''))
ende(d,'w_gedicht_r')
def tab(name,li,schr=5,jezeile=False):
    d=d0(); n=len(Z1); nums='\n'.join(zl(i,schr) for i in range(n)); t=d.add_table(n if jezeile else 1,2); a,b=(0,1) if li else (1,0)
    if jezeile:
        for i,z in enumerate(Z1): t.cell(i,a).text=zl(i,schr); t.cell(i,b).text=z
    else: t.cell(0,a).text=nums; t.cell(0,b).text=' '.join(Z1)
    ende(d,name)
tab('w_tabelle_r',False); tab('w_tabelle_jede',True,1); tab('w_tabelle_zeilen',True,5,True)
W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:v="urn:schemas-microsoft-com:vml"'
def feld(name, L):
    d=d0(); p=d.add_paragraph(' '.join(Z1)); x=''.join(f'<w:p><w:r><w:t>{t}</w:t></w:r></w:p>' for t in L); p._p.insert(0,parse_xml(f'<w:r {W}><w:pict><v:shape style="position:absolute;margin-left:-30pt;width:24pt;height:300pt" stroked="f"><v:textbox><w:txbxContent>{x}</w:txbxContent></v:textbox></v:shape></w:pict></w:r>')); ende(d,name)
feld('w_textfeld',['','','','','5','','','','','10']); feld('w_textfeld_eine',['5'])
d=d0(); L=[]; 
for i,z in enumerate(Z1): L.append((zl(i)+' ' if zl(i) else '')+z)
d.add_paragraph(' '.join(L)); ende(d,'w_kopiert')
d=d0(); d.add_paragraph('Im Jahr 2020 lasen 5 von 10 Kindern täglich, 15 Prozent sogar mehr als 20 Minuten. Die Studie befragte 25 Schulen in 30 Städten. '+' '.join(Z1)); ende(d,'g_zahlen_im_text')
