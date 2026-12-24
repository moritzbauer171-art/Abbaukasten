"""Vergleicht ein eingelesenes Blatt mit seinem bekannten Inhalt; liefert eine Liste der Abweichungen."""
import re, difflib
def nor(s): s=re.sub(r'\\(?=[*_^+=\[\]])','',re.sub(r'\*\*|\+\+|==|(?<![\w*])\*(?=\S)|(?<=\S)\*(?![\w*])','',str(s or ''))); return re.sub(r'\s+',' ',s).replace(' – ',' - ').replace(' — ',' - ').replace('—','-').replace('–','-').replace('»','"').replace('«','"').replace('„','"').replace('“','"').replace('”','"').strip()
def diff(a,b):
    o=[]; 
    for t,i,j,k,l in difflib.SequenceMatcher(None,a.split(' '),b.split(' '),autojunk=False).get_opcodes():
        if t!='equal': o.append(f"-[{' '.join(a.split(' ')[i:j])[:70]}] +[{' '.join(b.split(' ')[k:l])[:90]}]")
    return ' '.join(o[:3])
FELD=re.compile(r'\s*\[\[(Linien|Kästchen|Rahmen|Tabelle) (\d+)(?:: ([^\]]*))?\]\]')
def felder(B): # Antwortfelder in Aufgaben zählen wie eigene Bausteine
    L=0; T=[]
    for b in B:
        for i in b.get('items',[]) if b['type']=='tasks' else []:
            for f in FELD.finditer(i['text']):
                if f[1]=='Tabelle': T.append((len(f[3].split('|')),int(f[2])))
                else: L+=1
    return L,T
def pruef(W,r,foto=False):
    I=[]; B=r['B']; FL,FT=felder(B); ok=lambda a,b: (difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()>.985 if foto else a==b)
    if not ok(nor(W['titel']),nor(r['meta']['title'])): I.append(('titel',f"{W['titel']} | {r['meta']['title']}"))
    if W['nr'] and r['meta']['nr']!=W['nr']: I.append(('nr',f"{W['nr']} | {r['meta']['nr']}"))
    if W.get('unter') and nor(W['unter'])!=nor(r['meta'].get('topic')): I.append(('unter',f"{W['unter']} | {r['meta'].get('topic')}"))
    ms=[b for b in B if b['type']=='material']; used=set(); mt=[nor(b['text']) for b in ms]
    for i,m in enumerate(W['M']):
        e=nor(m['text']); q=[(round(difflib.SequenceMatcher(None,e,t,autojunk=False).ratio(),3) if k not in used else 0,-k) for k,t in enumerate(mt)]; best=max(q) if q else (0,-1)
        if best[0]<.6: I.append(('M-fehlt',f"{m['art']} zn={m['zn']} gl={m['glart']} {m['titel'][:30]}")); continue
        best=(best[0],-best[1]); used.add(best[1]); b=ms[best[1]]
        if not ok(e,mt[best[1]]): I.append(('M-text',f"{m['art']} zn={m['zn']} gl={m['glart']}: "+diff(e,mt[best[1]])))
        if nor(m['titel']) not in nor(b['title']): I.append(('M-titel',f"{m['titel']} | {b['title']}"))
        if (m['art']=='gedicht')!=(b.get('form')=='gedicht'): I.append(('M-art',f"{m['art']} {m['titel'][:30]} zn={m['zn']}"))
        if m.get('quelle') and m['quelle'] not in nor(b.get('source')): I.append(('M-quelle',f"{b.get('source')}"))
        if not m.get('quelle') and nor(b.get('source')): I.append(('M-quelle+',f"{b.get('source')}"))
        if m['gl']!=len(b.get('glossary') or []): I.append(('M-gloss',f"{m['glart']} {m['gl']} | {[g['term'] for g in b.get('glossary') or []]}"))
    for k,t in enumerate(mt):
        if k not in used: I.append(('M-zuviel',t[:80]))
    A=[i for b in B if b['type']=='tasks' for i in b['items']]; g=[nor(FELD.sub('',a['text'])) for a in A]; w=[nor(a['text']+''.join(f' {"abc"[j]}) {x}' for j,x in enumerate(a.get('sub',[])))+''.join(' ☐ '+x for x in a.get('ck',[]))) for a in W['A']]
    if len(g)!=len(w): I.append(('A-zahl',f"{len(w)} | {len(g)}: "+' ## '.join(x[:40] for x in g)))
    for a,x in zip(W['A'],w):
        c=[k for k,y in enumerate(g) if ok(x,y)]
        if not c: 
            n=difflib.get_close_matches(x,g,1,.3); I.append(('A-text',f"{x[:60]} | {n[0][:120] if n else None}")); continue
        if a.get('soz') and A[c[0]].get('soz')!=a['soz']: I.append(('A-soz',f"{x[:40]} {a['soz']} | {A[c[0]].get('soz')}"))
        if a.get('rk') and not A[c[0]].get('rk'): I.append(('A-rk',x[:50]))
    inf=[nor(b['text']) for b in B if b['type']=='info']; wi=[nor(x) for x in W['I']]
    for x in wi:
        if not any(ok(x,y) for y in inf): I.append(('I',f"{x[:50]} | {[y[:60] for y in inf]}"))
    if len(inf)>len(wi): I.append(('I-zuviel',str([y[:60] for y in inf])))
    tb=[(len(b['cols']),len(b['rows'])) for b in B if b['type']=='table']+FT; wt=[(len(a),b) for a,b in W['T']]
    if sorted(tb)!=sorted(wt) and not (len(tb)==len(wt) and all(a[0]==b[0] and 0<=a[1]-b[1]<=1 for a,b in zip(sorted(tb),sorted(wt)))): I.append(('T',f"{wt} | {tb}"))
    ln=sum(b['type']=='lines' for b in B)+FL; im=sum(b['type']=='image' for b in B)
    if ln!=W['L']: I.append(('L',f"{W['L']} | {ln}"))
    if im!=W['B']: I.append(('B',f"{W['B']} | {im}"))
    rest=[nor(b['text']) for b in B if b['type'] in('text','heading') and nor(b['text'])]
    er=[nor(x) for x in W.get('R',[])]; rest=[x for x in rest if x not in er]
    if rest: I.append(('rest',str([x[:80] for x in rest])))
    pz=sum(b['type']=='phrases' for b in B)
    if pz!=W.get('P',0): I.append(('P',f"{W.get('P',0)} | {pz}"))
    return I
