"""Prüfstand 2: ungewöhnlichere Bauweisen."""
import pathlib as _p, sys; sys.path[:0] = [str(_p.Path(__file__).resolve().parent), str(_p.Path(__file__).resolve().parents[1])]
from zufall1 import *
ZW=['Der Anfang','Was dann geschah','Ein Blick zurück','Die Folgen']
PH=['Der Text handelt von …','Am Anfang erfährt man, dass …','Das zeigt sich daran, dass …','Damit will der Autor erreichen, dass …','Im Vergleich dazu …']
BU=['kurze Sätze','ein offener Anfang','wenige Figuren','Alltagssprache','ein überraschendes Ende']
W1='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
def rahmen(p,**k): p._p.get_or_add_pPr().append(parse_xml(f'<w:pBdr {W1}>'+''.join(f'<w:{s} w:val="single" w:sz="6" w:space="4" w:color="444444"/>' for s in ['top','left','bottom','right'])+'</w:pBdr>'))
def erz2(seed,out):
    r=random.Random(seed+5000); sie=r.random()<.35; font=r.choice(['Arial','Calibri','Times New Roman','Comic Sans MS','Trebuchet MS']); pt=r.choice([10.5,11,12,13]); d=neu_docx(r.choice([1.5,2,2.5]),font,pt); W={'seed':seed,'M':[],'A':[],'I':[],'T':[],'L':0,'B':0,'opt':{},'P':0,'R':[]}
    o=W['opt']; nf=d.styles['Normal'].paragraph_format; abst=r.choice([0,0,4,6,8]); nf.space_after=Pt(abst); nf.space_before=Pt(0); nf.line_spacing=r.choice([1,1,1.15]); lz=lambda: d.add_paragraph() if abst<5 else None
    ti=r.choice(TI); nr=r.choice(['','4','9']); W['titel']=ti; W['nr']=nr; k=r.choice(['tabkopf','logo','einfach','farbbalken']); o.update(kopf=k,font=font,pt=pt,abst=abst)
    if k=='tabkopf':
        t=d.add_table(1,3); t.style='Table Grid'; t.cell(0,0).text='Musterschule\nDeutsch'; c=t.cell(0,1); c.text=''; x=c.paragraphs[0].add_run(ti); x.bold=True; x.font.size=Pt(15); t.cell(0,2).text=('AB '+nr) if nr else 'Datum:'
    elif k=='logo': b=bild(pathlib.Path(out).with_suffix('.png')); d.add_picture(str(b),width=Cm(2)); ab(d,(f'Arbeitsblatt {nr}: ' if nr else '')+ti,True,16)
    elif k=='farbbalken': p=ab(d,(f'AB {nr}: ' if nr else '')+ti,True,15); p._p.get_or_add_pPr().append(parse_xml(f'<w:shd {W1} w:val="clear" w:color="auto" w:fill="D9E2F3"/>'))
    else: ab(d,(f'Arbeitsblatt {nr}: ' if nr else '')+ti,True,16)
    lz()
    def intro():
        t=r.choice(['Lies zuerst den Text und bearbeite dann die Aufgaben.','Heute geht es um kurze Geschichten und ihre Wirkung.']) if not sie else 'Lesen Sie zuerst den Text und bearbeiten Sie dann die Aufgaben.'; ab(d,t); W['R'].append(t); lz()
    if r.random()<.35: intro(); o['intro']=1
    def material(i):
        T=r.sample(P,r.choice([2,3])); tt=r.choice(MT); art=r.choice(['zwi','kasten','liste','vorspann','kursiv','frei','rahmen']); o.setdefault('mat',[]).append(art); lab=r.choice([f'M{i}: ',f'Material {i}: ',f'M {i} ']); M={'art':'prosa','gl':0,'zn':art,'glart':'','titel':tt}
        if art=='kasten':
            t=d.add_table(1,1); t.style='Table Grid'; c=t.cell(0,0); c.paragraphs[0].add_run(lab+tt).bold=True; [c.add_paragraph(x) for x in T]; M['text']=' '.join(T)
        elif art=='rahmen': ab(d,lab+tt,True); [rahmen(ab(d,x)) for x in T]; M['text']=' '.join(T)
        elif art=='zwi':
            ab(d,lab+tt,True,pt+2); Z=r.sample(ZW,len(T)); L=[]
            for z,x in zip(Z,T): ab(d,z,True); ab(d,x); L+=['## '+z,x]
            M['text']=' '.join(L)
        elif art=='liste':
            ab(d,lab+tt,True); B=r.sample(BU,3); ab(d,T[0]); [d.add_paragraph(x,style='List Bullet') for x in B]; ab(d,T[1]); M['text']=' '.join([T[0]]+['- '+x for x in B]+[T[1]])
        elif art=='vorspann': ab(d,lab+tt,True); v='Der folgende Text stammt aus einer Schülerzeitung.'; ab(d,v).runs[0].italic=True; [ab(d,x) for x in T]; M['text']=' '.join([v]+T)
        elif art=='kursiv': ab(d,lab+tt,True); [setattr(ab(d,x).runs[0],'italic',True) for x in T]; M['text']=' '.join(T)
        else: ab(d,lab+tt,True); [ab(d,x) for x in T]; M['text']=' '.join(T)
        if r.random()<.5: ab(d,'Quelle: https://www.beispiel.de/texte/2024/neue-texte.html (Stand: 12.11.2024)' if r.random()<.4 else 'Ada Lind: Neue Texte. Berlin: Musterverlag 2024, S. 14.',gr=8); M['quelle']='eue'
        W['M'].append(M); lz()
    def aufgaben(teil):
        n=r.choice([2,3,4]); L=r.sample(TS if sie else TD,n); st=r.choice(['fettop','stern','tabelle','buchst','ueber','kaestchen','kasten']); o.setdefault('auf',[]).append(st); h=r.choice(['Aufgaben','Arbeitsaufträge:','Aufgaben:']); W['neu']=1
        if st=='kasten':
            t=d.add_table(1,1); t.style='Table Grid'; c=t.cell(0,0); c.paragraphs[0].add_run(h).bold=True; [c.add_paragraph(f'{i+1}. {x}') for i,x in enumerate(L)]; W['A']+=[{'text':x} for x in L]; lz(); return
        if st=='tabelle':
            ab(d,h,True); t=d.add_table(n,3); t.style='Table Grid'
            for i,x in enumerate(L): t.cell(i,0).text=str(i+1); t.cell(i,1).text=x; t.cell(i,2).text=r.choice(['EA','PA','GA']); 
            for i,b in enumerate([Cm(1),Cm(13),Cm(1.6)]): [setattr(z,'width',b) for z in t.columns[i].cells]
            W['A']+=[{'text':x} for x in L]; lz(); return
        ab(d,h,True,pt+1)
        for i,x in enumerate(L):
            A={'text':x}; W['A'].append(A)
            if st=='fettop': p=d.add_paragraph(f'{i+1}. '); w=x.split(' '); p.add_run(w[0]).bold=True; p.add_run(' '+' '.join(w[1:]))
            elif st=='stern': z=i==n-1; ab(d,f'{"* " if z else ""}{i+1}. {x}'); (z and A.update(rk=1))
            elif st=='buchst': ab(d,f'{"abcd"[i]}) {x}')
            elif st=='ueber': ab(d,f'Aufgabe {i+1}',True); ab(d,x)
            elif st=='kaestchen': 
                ab(d,f'{i+1}. {x}')
                if i==0: Q=['Das stimmt.','Das stimmt nicht.','Das steht nicht im Text.']; [ab(d,'☐ '+q) for q in Q]; A['ck']=Q
            if r.random()<.2:
                m=r.choice([2,4,6]); W['L']+=1
                if r.random()<.5: [ab(d,'_'*int(880/pt)) for _ in range(m)]
                else:
                    t=d.add_table(m,1)
                    for z in range(m): t.cell(z,0)._tc.get_or_add_tcPr().append(parse_xml(f'<w:tcBorders {W1}><w:bottom w:val="single" w:sz="4" w:color="777777"/></w:tcBorders>')); t.rows[z].height=Cm(.9)
                lz()
    vorher=r.random()<.2
    if vorher: aufgaben(0); lz()
    for i in range(r.choice([1,1,2])): material(i+1)
    if r.random()<.35:
        W['P']=1; Q=r.sample(PH,4); h=r.choice(['Formulierungshilfen','Satzanfänge:','Diese Formulierungshilfen kannst du nutzen:']); v=r.choice(['kasten','frei','punkte']); o['phr']=v
        if v=='kasten': t=d.add_table(1,1); t.style='Table Grid'; c=t.cell(0,0); c.paragraphs[0].add_run(h).bold=True; [c.add_paragraph(x) for x in Q]
        else: ab(d,h,True); [d.add_paragraph(x,style='List Bullet') if v=='punkte' else ab(d,x) for x in Q]
        lz()
    if not vorher: aufgaben(1)
    if r.random()<.3: d.sections[0].footer.paragraphs[0].text=r.choice(['Seite 1 von 1','Deutsch 10 | Bauer | 2026'])
    d.save(out); pathlib.Path(out).with_suffix('.json').write_text(json.dumps(W,ensure_ascii=False))
if __name__=='__main__':
    D=pathlib.Path(sys.argv[1]); a,b=int(sys.argv[2]),int(sys.argv[3]); D.mkdir(parents=True,exist_ok=True)
    for s in range(a,b): erz2(s,D/f'b{s:03d}.docx')
    subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',str(D)]+[str(D/f'b{s:03d}.docx') for s in range(a,b)],check=True,capture_output=True,timeout=280)
