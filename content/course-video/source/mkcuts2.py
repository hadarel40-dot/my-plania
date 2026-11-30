import subprocess, os, sys, json
S=sys.argv[1]; B=S+'/build'
src={'N':S+'/raw/couch.mp4','car':S+'/clips/IMG_5835.mp4','sky':S+'/clips/IMG_6920.mp4','sun':S+'/clips/IMG_6500.mp4','trees':S+'/clips/IMG_5845.mp4'}
SEG={'a':('N',1.1,2.25),'b':('N',2.4,3.0),'c':('N',3.05,4.0),'d':('N',4.1,5.2),'e':('N',5.3,6.6),'g':('N',7.0,8.0),'h':('N',8.0,8.85),
'car':('car',0,2.4),'sky':('sky',0,1.8),'sun':('sun',0,2.55),'trees':('trees',0,3.8)}
durs=[2.6,4.85,3.05,4.0,3.0,3.6,4.72,4.73,1.47,1.88,1.65,3.1,3.05,4.8]
plan=[['a','b','c','d-z'],['c-z','d','g','h-z','a-m'],['e','e-z','b-z','c'],['car','car-zm'],['sky','sun'],['trees','e-m'],
['g','h','d-z','g-z','a'],['d','c','a-z','g-m','h'],['a-m','b','h-z','c'],['c-m','d-z','g','b'],['g-z','h','d'],['b-m','c-z','d-m','g'],
['g-m','sun'],['d','a','g','h','c-z','d-m','g-z','a-m']]
seqs={}
for si,(dur,keys) in enumerate(zip(durs,plan),1):
    t=0; parts=[]
    for j,key in enumerate(keys):
        if t>=dur-0.05: break
        base,var=(key.split('-')+[''])[:2]
        s,a,b=SEG[base]; L=min(b-a, dur-t)
        if j==len(keys)-1 and t+L<dur: L=b-a  # last: use full
        name=f'K{si:02d}_{j}'; d=f'{B}/frames/{name}'; os.makedirs(d,exist_ok=True); [os.remove(os.path.join(d,x)) for x in os.listdir(d)]
        vf=f"trim={a}:{a+L+0.1},setpts=PTS-STARTPTS"
        if 'z' in var: vf+=",crop=iw/1.35:ih/1.35:(iw-iw/1.35)/2:(ih-ih/1.35)*0.35"
        if 'm' in var: vf+=",hflip"
        vf+=",scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=30"
        n=int(round(L*30))+2
        subprocess.run(['ffmpeg','-v','error','-y','-i',src[s],'-an','-vf',vf,'-frames:v',str(n),'-q:v','2',f'{d}/f_%04d.jpg'],check=True)
        cnt=len(os.listdir(d)); parts.append(f'{name}:{t:.2f}:{L:.2f}:{cnt}'); t+=L
    if t<dur-0.05: print('SHORT',si,t,dur)
    seqs[si]='|'.join(parts); print(si,seqs[si],flush=True)
json.dump(seqs,open(S+'/work/seqs3.json','w'),indent=1)
