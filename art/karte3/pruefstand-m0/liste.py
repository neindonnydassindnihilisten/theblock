# Erzeugt docs/plan/pruefstand-m0.md aus den Ergebnissen (vorher/nachher) und der Ursachen-Tabelle URS.
import json,os,re,sys,time
R='/home/user/theblock'
def lade(p):
    try: return json.load(open(p))
    except Exception: return {}
VN=lade(R+'/art/karte3/pruefstand-m0/ergebnis.json')            # Ausgangswert Rechentests (node:…)
VW=lade(R+'/art/karte3/pruefstand-m0/vorher/ergebnis-welt.json') # Ausgangswert Welttests
NW=lade(R+'/art/karte3/pruefstand-m0/nachher/ergebnis.json'); NN=dict(NW)
MU=lade('/tmp/ps/mut/ergebnis.json')
URS=json.load(open(sys.argv[1]))
zeilen=[]
def rc(d,k): r=d.get(k); return None if r is None else r['rc']
WA=['k3-autos-bild','k3-flug','k3-verkehr-motor','k3-wagenwahl']
alle=sorted(set(k for k in list(VN)+list(VW)+list(NW)+list(NN) if not k.startswith('mut:') and not (k.startswith('node:') and k[5:] in WA)), key=lambda k:(k.split(':')[0]!='node',k))
gr={'gruen_vorher':0,'gruen_nachher':0,'rot_nachher':0,'n':0}
for k in alle:
    art,name=k.split(':',1)
    v=rc(VN,k) if art=='node' else rc(VW,k)
    if art=='welt' and v is None: v=rc(VN,'node:'+name)   # war vorher als Rechentest gelaufen (F87)
    n=rc(NN,k) if art=='node' else rc(NW,k)
    end=n if n is not None else v
    gr['n']+=1; gr['gruen_vorher']+= v==0; gr['gruen_nachher']+= end==0; gr['rot_nachher']+= end!=0
    u=URS.get(name,['',''])
    zeilen.append('| %s | %s | %s | %s | %s | %s |'%(name, 'Welt' if art=='welt' else 'Rechnen', '–' if v is None else ('grün' if v==0 else 'rot' if v==1 else str(v)), '' if n is None else ('grün' if n==0 else 'rot' if n==1 else str(n)), u[0] if end!=0 or u[0] else '', u[1] if end!=0 or u[1] else ''))
mz=['| %s | %s | %ss |'%(k.split(':')[1],'grün' if r['rc']==0 else 'rot' if r['rc']==1 else r['rc'],r['dauer']) for k,r in sorted(MU.items())]
out=open(sys.argv[2]).read().replace('@@TABELLE@@','\n'.join(zeilen)).replace('@@MUT@@','\n'.join(mz) if mz else '| (noch keiner fertig) | | |')
for a,b in gr.items(): out=out.replace('@@%s@@'%a,str(b))
out=out.replace('@@MUTN@@',str(len(MU)))
open(R+'/docs/plan/pruefstand-m0.md','w').write(out)
print(gr,len(MU))
