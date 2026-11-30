import subprocess, os, sys, json
S=sys.argv[1]; B=S+'/build'
src={'N':S+'/raw/couch.mp4','car':S+'/clips/IMG_5835.mp4','sky':S+'/clips/IMG_6920.mp4','sun':S+'/clips/IMG_6500.mp4','trees':S+'/clips/IMG_5845.mp4'}
N={'a':(1.1,2.25),'b':(2.4,3.0),'c':(3.05,4.0),'d':(4.1,5.2),'e':(5.3,6.6),'f':(6.7,7.0),'g':(7.0,8.0),'h':(8.0,8.85)}
def seg(k):
    if k in N: return ('N',)+N[k]
    return {'car':('car',0,2.4),'sky':('sky',0,1.8),'sun':('sun',0,2.55),'trees':('trees',0,3.8)}[k]
plan={1:[('a',1.7),('b',1.8)],2:[('c',1.2),('d',1.2),('g',1.2)],3:[('e',3.4)],4:[('car',4.4)],5:[('sky',1.85),('sun',1.95)],
6:[('trees',1.8),('f',1.8)],7:[('g',2.0),('h',2.0)],8:[('d',4.2)],9:[('a',2.9)],10:[('c',3.4)],11:[('h',2.5)],12:[('b',2.7)],
13:[('g',1.6),('sun',1.8)],14:[('d',2.5),('a',2.5),('g',2.5)]}
seqs={}
for sc,cuts in plan.items():
    st=0; parts=[]
    for i,(k,du) in enumerate(cuts):
        s,a,b=seg(k); f=(b-a)/du; name=f'C{sc:02d}_{i}'; d=f'{B}/frames/{name}'
        os.makedirs(d,exist_ok=True)
        n=int(round(du*30))+3
        if len(os.listdir(d))>=n-3 and os.path.exists(d+'/.done'):
            cnt=len([x for x in os.listdir(d) if x.endswith('.jpg')]); parts.append(f'{name}:{st:.2f}:{du:.2f}:{cnt}'); st+=du; print('skip',name,flush=True); continue
        [os.remove(os.path.join(d,x)) for x in os.listdir(d)]
        vf=f"trim={a}:{b},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
        if f<0.97: vf+=f",minterpolate=fps={30/f:.3f}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=PTS/{f:.5f}"
        vf+=",fps=30"
        n=int(round(du*30))+3
        subprocess.run(['ffmpeg','-v','error','-y','-i',src[s],'-an','-vf',vf,'-frames:v',str(n),'-q:v','2',f'{d}/f_%04d.jpg'],check=True)
        open(d+'/.done','w').close(); cnt=len([x for x in os.listdir(d) if x.endswith('.jpg')]); parts.append(f'{name}:{st:.2f}:{du:.2f}:{cnt}'); st+=du
        print(name,k,cnt,f'{f:.2f}',flush=True)
    seqs[sc]='|'.join(parts)
json.dump(seqs,open(S+'/work/seqs.json','w'),indent=1)
