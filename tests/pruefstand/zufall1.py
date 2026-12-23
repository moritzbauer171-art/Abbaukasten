"""Prüfstand: zufällig gestaltete Arbeitsblätter mit bekanntem Inhalt."""
import pathlib as _p, sys; sys.path[:0] = [str(_p.Path(__file__).resolve().parent), str(_p.Path(__file__).resolve().parents[1])]
import random, json, pathlib, subprocess, re
from blaetter import *
from docx.enum.section import WD_SECTION
P=['Am Montag fiel der Strom aus. Zuerst merkte es niemand, weil die Sonne schien und alle draußen waren. Erst als es dunkel wurde, standen die Menschen vor ihren Häusern und wussten nicht, was sie tun sollten.',
'Seit drei Jahren sammelt die Schule Regenwasser. Es fließt vom Dach in zwei große Behälter und von dort in den Garten. Im Sommer reicht das für die Beete, im Winter bleibt sogar etwas übrig. Die Idee kam von einer siebten Klasse.',
'Der alte Buchladen an der Ecke schließt. Vierzig Jahre lang hat Frau Lenz dort Romane empfohlen, Kindern vorgelesen und Kaffee gekocht. Nun zieht ein Handyladen ein. Viele Nachbarn sind traurig, aber gekauft haben sie ihre Bücher zuletzt woanders.',
'Sprache verändert sich ständig. Wörter kommen dazu, andere verschwinden, und manche bekommen eine neue Bedeutung. Wer sich darüber ärgert, vergisst leicht, dass auch die eigene Sprache einmal neu war.',
'Er stieg aus dem Zug und sah sich um. Der Bahnhof war leer, nur ein Hund lag vor der Tür und schlief. Niemand war gekommen, um ihn abzuholen. Also nahm er seinen Koffer und ging los, die lange Straße hinunter, die er noch aus seiner Kindheit kannte.',
'„Du kommst zu spät“, sagte sie, ohne aufzusehen. Er stellte die Tasche auf den Tisch und schwieg. Draußen schlug eine Uhr. Es war genau acht, und er hatte acht gesagt.',
'Viele Jugendliche schlafen zu wenig. Das zeigen Befragungen aus mehreren Ländern. Fachleute empfehlen acht bis zehn Stunden, tatsächlich sind es an Schultagen oft weniger als sieben. Als Gründe gelten der frühe Unterrichtsbeginn und das Handy am Abend.',
'Eine Reportage erzählt von einem wirklichen Ereignis. Die Reporterin war selbst dort, hat mit Menschen gesprochen und beschreibt, was sie gesehen, gehört und gerochen hat. Trotzdem ist der Text nicht neutral, denn sie wählt aus, was sie uns zeigt.',
'Wir fuhren die ganze Nacht. Mein Vater redete nicht, und ich fragte nicht. Gegen Morgen hielten wir an einem See. Das Wasser war grau und vollkommen still. Da sagte er endlich, dass wir nicht zurückkehren würden.',
'Wer in der Stadt wohnt, sieht nachts kaum noch Sterne. Straßenlaternen, Werbung und Scheinwerfer machen den Himmel hell. Das stört nicht nur Menschen, die gern in den Himmel schauen, sondern auch Vögel, Insekten und Fledermäuse.',
'Ein Kommentar vertritt eine Meinung und begründet sie. Er will die Leserinnen und Leser überzeugen. Deshalb verwendet er oft Wertungen, Fragen und Vergleiche. Die Nachricht dagegen soll nur berichten, was geschehen ist.',
'Als das Museum öffnete, warteten schon zweihundert Leute. Drinnen gab es nur ein einziges Bild zu sehen, und das war so klein, dass man ganz nah herangehen musste. Manche gingen enttäuscht nach Hause. Andere blieben den ganzen Tag.']
G=[('Heinrich Heine: Ein Jüngling liebt ein Mädchen (1823)',['Ein Jüngling liebt ein Mädchen,|Die hat einen andern erwählt;|Der andre liebt eine andre,|Und hat sich mit dieser vermählt.','Das Mädchen heiratet aus Ärger|Den ersten besten Mann,|Der ihr in den Weg gelaufen;|Der Jüngling ist übel dran.','Es ist eine alte Geschichte,|Doch bleibt sie immer neu;|Und wem sie just passieret,|Dem bricht das Herz entzwei.']),
('Johann Wolfgang Goethe: Wandrers Nachtlied (1780)',['Über allen Gipfeln|Ist Ruh,|In allen Wipfeln|Spürest du|Kaum einen Hauch;|Die Vögelein schweigen im Walde.|Warte nur, balde|Ruhest du auch.']),
('Rainer Maria Rilke: Herbsttag (1902)',['Herr: es ist Zeit. Der Sommer war sehr groß.|Leg deinen Schatten auf die Sonnenuhren,|und auf den Fluren laß die Winde los.','Befiehl den letzten Früchten voll zu sein;|gib ihnen noch zwei südlichere Tage,|dränge sie zur Vollendung hin und jage|die letzte Süße in den schweren Wein.','Wer jetzt kein Haus hat, baut sich keines mehr.|Wer jetzt allein ist, wird es lange bleiben,|wird wachen, lesen, lange Briefe schreiben|und wird in den Alleen hin und her|unruhig wandern, wenn die Blätter treiben.']),
('Joseph von Eichendorff: Mondnacht (1837)',['|'.join(s) for s in MOND])]
S=[['MARA: Hast du den Brief gelesen?','TIM: (zögernd) Ja. Gestern schon.','MARA: Und warum sagst du nichts?','TIM: Weil ich nicht wusste, wie ich anfangen soll. Es steht doch alles drin.','MARA: Nein. Es steht nichts drin. Das ist ja das Schlimme.','TIM: Dann fragen wir ihn. Heute noch.'],
['Lehrerin: Wer möchte anfangen?','Jan: Ich, aber nur, wenn keiner lacht.','Lehrerin: Hier lacht niemand.','Jan: (liest leise) Es war ein Tag wie jeder andere.','Lehrerin: Schön. Und weiter?']]
TI=['Kurzgeschichten verstehen','Der erste Satz','Sprachwandel untersuchen','Eine Reportage schreiben','Figuren charakterisieren','Gedichte vergleichen','Meinungen begründen','Nachricht und Kommentar','Das offene Ende','Stadt und Nacht','Dialoge lesen und spielen','Heimat – was ist das?']
MT=['Der Ausfall','Regen für den Garten','Abschied vom Buchladen','Wörter kommen und gehen','Ankunft','Zu spät','Wer schläft, verliert?','Was ist eine Reportage?','Am See','Kein Stern zu sehen','Das kleine Bild']
AU=['Lena Sommer','Paul Brandt','Mira Vogt','Jonas Keller','Ada Lind']
SU=['Einen Text erschließen','Merkmale erkennen','Sprache und Wirkung','Übung zur Klassenarbeit','Wiederholung']
TD=['Fasse den Text in eigenen Worten zusammen.','Beschreibe die Stimmung am Anfang des Textes.','Erkläre, warum die Figur am Ende schweigt.','Untersuche, mit welchen sprachlichen Mitteln der Text arbeitet.','Nenne drei Merkmale, die du wiedererkennst.','Vergleiche deine Ergebnisse mit denen deines Partners.','Schreibe eine Fortsetzung. Sie soll mindestens eine halbe Seite lang sein.','Begründe deine Meinung mit zwei Beispielen aus dem Text.','Markiere alle Stellen, an denen die Zeit eine Rolle spielt.','Lies den Text und unterstreiche unbekannte Wörter.','Beurteile, ob der Titel passt.','Welche Frage bleibt am Ende offen?','Stelle die Szene mit deiner Gruppe nach.','Formuliere eine eigene Überschrift und erläutere sie.']
TS=['Fassen Sie den Text in eigenen Worten zusammen.','Analysieren Sie den Aufbau und die sprachliche Gestaltung.','Erläutern Sie die Bedeutung des letzten Satzes.','Erörtern Sie, ob die These des Textes überzeugt.','Vergleichen Sie die beiden Materialien.','Interpretieren Sie das Verhalten der Figuren. Gehen Sie dabei auch auf die Erzählperspektive ein.','Beurteilen Sie die Wirkung des Schlusses.','Verfassen Sie einen Leserbrief zu diesem Thema.','Untersuchen Sie das Verhältnis von Titel und Inhalt.']
SUB=[['Notiere Stichpunkte.','Schreibe daraus einen Satz.'],['Suche zwei Beispiele.','Erkläre ihre Wirkung.','Vergleiche sie miteinander.']]
IN=[('Merke','Der Erzähler','Der Erzähler ist nicht die Autorin oder der Autor. Er ist eine erfundene Stimme, die uns durch die Geschichte führt.'),('Tipp','','Lies den Text zweimal. Achte beim zweiten Lesen auf Wiederholungen.'),('Info','Die Kurzgeschichte','Eine Kurzgeschichte beginnt unvermittelt und hat oft ein offenes Ende. Sie zeigt einen Ausschnitt aus dem Alltag.'),('Definition','Metapher','Eine Metapher überträgt ein Wort in einen neuen Zusammenhang, ohne dass „wie“ dabei steht.'),('Hinweis','','Du darfst ein Wörterbuch benutzen.')]
TA=[(['Textstelle','Wirkung'],3),(['Merkmal','Beispiel','Zeile'],4),(['Figur','Verhalten','Deutung'],2),(['Pro','Contra'],3),(['Strophe','Inhalt','Sprachliche Mittel'],3)]
GL=['ohne langes Überlegen','eine alte Bezeichnung für Freude','hier: abwesend, in Gedanken','sehr großer Raum','etwas ständig wiederholen']
def erz(seed, out):
    r=random.Random(seed); sie=r.random()<.35; font=r.choice(['Arial','Calibri','Times New Roman','Verdana','Cambria']); pt=r.choice([10,10.5,11,11,12,12]); d=neu_docx(r.choice([1.8,2,2.5]),font,pt); W={'seed':seed,'M':[],'A':[],'I':[],'T':[],'L':0,'B':0,'opt':{}}
    o=W['opt']; nf=d.styles['Normal'].paragraph_format; abst=r.choice([0,0,3,6,8,12]); nf.space_after=Pt(abst); nf.space_before=Pt(0); nf.line_spacing=r.choice([1,1,1.08,1.15,1.5]); o.update(font=font,pt=pt,abst=abst,zeile=nf.line_spacing)
    def leer(n=1): [d.add_paragraph() for _ in range(n)]
    lz=lambda: leer() if abst<5 and r.random()<.8 else None
    kl=r.choice(['Deutsch, Klasse 10','Klasse 9/10','Grundkurs Deutsch','Deutsch Klasse 10b']) if r.random()<.6 else ''
    k=r.choice(['','kopfzeile','zeile','name','name2','tab']); o['kopf']=k
    if k=='kopfzeile': d.sections[0].header.paragraphs[0].text='Musterschule\t'+(kl or 'Deutsch')+'\t'+r.choice(['Datum: ________','23.12.2026','Herr Bauer'])
    if k=='zeile': ab(d,'Musterschule Berlin – '+(kl or 'Fach: Deutsch'))
    if k in('name','zeile') : ab(d,'Name: ____________________   Datum: ____________')
    if k=='name2': ab(d,'Name:'+' '*40+'Klasse:'+' '*12+'Datum:')
    if k=='tab': t=d.add_table(1,3); t.style='Table Grid'; [setattr(t.cell(0,i),'text',x) for i,x in enumerate(['Name:','Klasse:','Datum:'])]; leer()
    nr=r.choice(['','','3','7','12']); ti=r.choice(TI); nf2=r.choice(['Arbeitsblatt {}: ','AB {} – ','AB {}: ','Arbeitsblatt Nr. {}: ']) if nr else ''; gr=r.choice([14,16,18,20]); W['titel']=ti; W['nr']=nr
    st=r.choice(['fett','fett','heading','title','zentriert','unterstrichen']); o['titel']=st
    if st=='heading': p=d.add_heading(nf2.format(nr)+ti,1)
    elif st=='title': p=d.add_paragraph(nf2.format(nr)+ti,style='Title')
    else:
        p=ab(d,nf2.format(nr)+ti,True,gr)
        if st=='zentriert': p.alignment=WD_ALIGN_PARAGRAPH.CENTER
        if st=='unterstrichen': p.runs[0].underline=True
    if r.random()<.35: s=r.choice(SU); q=ab(d,r.choice(['Thema: ','',''])+s); q.runs[0].italic=r.random()<.5 or None; W['unter']=s
    lz(); nm=r.choice([1,1,1,2,2,3]); marke=r.choice(['M{}: ','M {}  ','Material {}: ','Text {}: ','']) if nm>1 or r.random()<.75 else ''; o['marke']=marke; dopp=r.random()<.15; o['spalten']=dopp
    def info():
        a,b,c=r.choice(IN); f=r.choice(['tab','tab','rand','fuellung','feld']); o['info']=f; kopf=a+(': '+b if b else r.choice([':','','!'])); W['I'].append(c)
        if f=='tab': t=d.add_table(1,1); t.style='Table Grid'; q=t.cell(0,0); (r.random()<.5 and shade(q,'E7E6E6')); q.paragraphs[0].add_run(kopf).bold=True; q.add_paragraph(c)
        elif f in('rand','fuellung'):
            for i,x in enumerate([kopf,c]):
                p=ab(d,x,i==0); pr=p._p.get_or_add_pPr()
                if f=='rand': pr.append(parse_xml('<w:pBdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+''.join(f'<w:{s} w:val="single" w:sz="6" w:space="4" w:color="444444"/>' for s in ['top','left','bottom','right'])+'</w:pBdr>'))
                else: pr.append(parse_xml('<w:shd xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:val="clear" w:color="auto" w:fill="FFF2CC"/>'))
        else: 
            WN='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:v="urn:schemas-microsoft-com:vml"'; x=f'<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>{kopf}</w:t></w:r></w:p><w:p><w:r><w:t>{c}</w:t></w:r></w:p>'; p=d.add_paragraph(); p._p.append(parse_xml(f'<w:r {WN}><w:pict><v:shape style="width:420pt;height:70pt" strokecolor="#333333"><v:textbox><w:txbxContent>{x}</w:txbxContent></v:textbox></v:shape></w:pict></w:r>'))
        lz()
    if r.random()<.25: info()
    for i in range(nm):
        a=r.choice(['prosa','prosa','prosa','gedicht','szene']); lab=marke.format(i+1); M={'art':a,'gl':0}; gw=None; fnl=[]
        if a=='prosa': T=r.sample(P,r.choice([1,2,2,3])); tt=r.choice(MT); au=r.choice(AU); kopf=r.choice([f'{au}: {tt} ({r.choice([2019,2023,2025])})',tt,tt])
        elif a=='gedicht': kopf,T=r.choice(G)
        else: T=r.choice(S); kopf=r.choice(['Der Brief','In der Klasse','Szene 1'])
        M['titel']=kopf; hd=r.choice(['fett','fett','h2']) if lab or a!='prosa' or r.random()<.8 else 'fett'
        if hd=='h2': d.add_heading(lab+kopf,2)
        else: ab(d,lab+kopf,True,r.choice([None,None,pt+1]))
        zn=r.choice(['','','','tab5','tabj','lz']) if a!='szene' else ''; M['zn']=zn; al=WD_ALIGN_PARAGRAPH.JUSTIFY if a=='prosa' and r.random()<.4 else None
        glo=r.choice(['','','stern','ziffer','liste']) if a!='szene' else ''; M['glart']=glo; words=[]
        if glo: 
            cand=[w for w in re.findall(r'[A-ZÄÖÜ][a-zäöüß]{5,}',' '.join(T).replace('|',' ')) if ' '.join(T).count(w)==1]; words=r.sample(cand,min(len(cand),r.choice([1,2,3]))) if cand else []; words.sort(key=lambda w:' '.join(T).index(w)); M['gl']=len(words)
        def lauf(p,t):
            while True:
                hit=[(t.index(w),w) for w in words if w in t]
                if not hit or glo=='liste': p.add_run(t); return
                k,w=min(hit); j=words.index(w); p.add_run(t[:k+len(w)]); x=p.add_run('*'*(j+1) if glo=='stern' else str(j+1)); x.font.superscript=True if glo=='ziffer' else None; t=t[k+len(w):]
        def text(ziel):
            erst=True
            for t in T:
                p=ziel.paragraphs[0] if erst and hasattr(ziel,'_tc') else ziel.add_paragraph(); erst=False
                if al: p.alignment=al
                if a=='gedicht':
                    for q,v in enumerate(t.split('|')):
                        if q: p.add_run().add_break()
                        lauf(p,v)
                    if abst<4 and t is not T[-1]: ziel.add_paragraph()
                elif a=='szene': n,s=t.split(': ',1); p.add_run(n+': ').bold=True; p.add_run(s)
                else: lauf(p,t)
        if zn in('tab5','tabj'):
            t=d.add_table(1,2); t.autofit=False; b=[Cm(1),Cm(15)]; 
            for q in (0,1): t.cell(0,q).width=b[q]; t.columns[q].width=b[q]
            text(t.cell(0,1)); n=sum(len(x.split('|')) for x in T) if a=='gedicht' else max(2,len(' '.join(T))//int(1100/pt)); nn=[str(q) if zn=='tabj' or q%5==0 else '' for q in range(1,n+1)]; t.cell(0,0).text='\n'.join(nn).rstrip()
            if not t.cell(0,0).text.strip(): M['zn']=''
        else:
            if dopp and a=='prosa':
                s=d.add_section(WD_SECTION.CONTINUOUS); s._sectPr.append(parse_xml('<w:cols xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:num="2" w:space="500"/>'))
            text(d)
            if dopp and a=='prosa': s=d.add_section(WD_SECTION.CONTINUOUS); [c.getparent().remove(c) for c in s._sectPr.findall(qn('w:cols'))]
        M['text']=' '.join(x.replace('|',' ') for x in T)
        if r.random()<.6: au=r.choice(AU); q=r.choice(['Quelle: {}: Neue Texte. Berlin: Musterverlag 2024, S. 14.','Aus: {}: Neue Texte. Berlin: Musterverlag 2024, S. 14.','(aus: {}: Neue Texte, Berlin 2024, S. 14)','{}: Neue Texte. Berlin: Musterverlag 2024, S. 14 f.']).format(au); qp=ab(d,q,gr=r.choice([8,8,9])); M['quelle']='Neue Texte'; qp.alignment=r.choice([None,None,WD_ALIGN_PARAGRAPH.RIGHT])
        if words:
            if glo=='liste': ab(d,r.choice(['Worterklärungen:','Worterklärungen','Vokabelhilfen:']),True)
            for j,w in enumerate(words): g=GL[j]; ab(d,{'stern':'*'*(j+1)+' ','ziffer':f'{j+1} ','liste':''}[glo]+f'{w}: {g}',gr=9 if glo!='liste' else None)
        W['M'].append(M); lz()
        if r.random()<.18: b=bild(pathlib.Path(out).with_suffix('.png')); d.add_picture(str(b),width=Cm(r.choice([5,7,9]))); W['B']+=1; (r.random()<.6 and ab(d,'Abb. 1: Ein Tier (Zeichnung)',gr=9)); lz()
        if r.random()<.15: info()
    # Aufgaben
    n=r.choice([2,3,3,4,5]); L=r.sample(TS if sie else TD,n); h=r.choice(['Aufgaben','Aufgaben:','Arbeitsaufträge','Arbeitsaufträge:','Aufgabenstellung','']); nu=r.choice(['auto','punkt','punkt','klammer','aufgabe','fettnr']); o['nummer']=nu; o['aufg']=h
    if h: ab(d,h,True,r.choice([None,pt+1,pt+2])) if r.random()<.8 else d.add_heading(h,2)
    for i,t in enumerate(L):
        z=t; A={'text':t}; soz=r.choice(['','','','(EA)','(Partnerarbeit)','(GA, 15 Min.)','(10 min)','(Einzelarbeit, 10 Minuten)']); pk=f'({r.choice([4,6,10])} P.)' if r.random()<.12 else ''
        A['soz']={'(EA)':'ea','(Partnerarbeit)':'pa','(GA, 15 Min.)':'ga','(Einzelarbeit, 10 Minuten)':'ea'}.get(soz,''); z=' '.join(x for x in [z,soz,pk] if x)
        if nu=='auto': p=d.add_paragraph(z,style='List Number')
        elif nu=='fettnr': p=d.add_paragraph(); p.add_run(f'{i+1}. ').bold=True; p.add_run(z)
        elif nu=='aufgabe': p=d.add_paragraph(); p.add_run(f'Aufgabe {i+1}: ').bold=True; p.add_run(z)
        else: p=ab(d,{'punkt':f'{i+1}. ','klammer':f'{i+1}) '}[nu]+z)
        if r.random()<.15:
            s=r.choice(SUB); A['sub']=s
            for j,x in enumerate(s): q=ab(d,f'{"abc"[j]}) {x}'); q.paragraph_format.left_indent=Cm(r.choice([0,.6,1.2]))
        W['A'].append(A)
        if r.random()<.14 and i<n-1 or r.random()<.2 and i==n-1:
            w=r.choice(['tab','linien','linien'])
            if w=='tab': hh,z2=r.choice(TA); t=d.add_table(z2+1,len(hh)); t.style='Table Grid'; [t.cell(0,q).paragraphs[0].add_run(x).__setattr__('bold',r.random()<.7 or None) for q,x in enumerate(hh)]; W['T'].append([hh,z2]); (abst<5 and leer())
            else: m=r.choice([2,3,5,8]); [ab(d,'_'*int(960/pt)) for _ in range(m)]; W['L']+=1
        elif abst<5 and r.random()<.3: leer()
    if r.random()<.2: ab(d,r.choice(['Für Schnelle: ','Zusatzaufgabe: '])+(x:=('Schreiben Sie einen Dialog.' if sie else 'Schreibe einen Dialog.'))); W['A'].append({'text':x,'rk':1})
    if r.random()<.15: ab(d,'Viel Erfolg!')
    if r.random()<.2: d.sections[0].footer.paragraphs[0].text=r.choice(['Seite 1','© Musterschule 2026'])
    d.save(out); pathlib.Path(out).with_suffix('.json').write_text(json.dumps(W,ensure_ascii=False)); return W
if __name__=='__main__':
    D=pathlib.Path(sys.argv[1]); a,b=int(sys.argv[2]),int(sys.argv[3]); D.mkdir(parents=True,exist_ok=True)
    for s in range(a,b): erz(s,D/f'b{s:03d}.docx')
    subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',str(D)]+[str(D/f'b{s:03d}.docx') for s in range(a,b)],check=True,capture_output=True,timeout=280)
