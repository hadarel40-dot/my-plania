import subprocess, os, sys
S=sys.argv[1]; B=S+'/build'
src={'N':S+'/raw/couch.mp4','car':S+'/clips/IMG_5835.mp4','sky':S+'/clips/IMG_6920.mp4','sun':S+'/clips/IMG_6500.mp4','trees':S+'/clips/IMG_5845.mp4'}
# scene: (name, src, in, out, dur)
scenes=[('S01','N',1.1,3.0,3.5),('S02','N',3.0,5.2,3.5),('S03','N',5.3,6.6,3.4),('S04','car',0,2.4,4.4),
('S05','sky',0,1.8,3.8),('S06','trees',0,3.8,3.6),('S07','N',7.0,8.85,4.0),('S08','N',3.05,4.0,4.2),
('S09','N',1.2,2.2,2.9),('S10','N',7.0,8.0,3.4),('S11','N',4.1,5.2,2.5),('S12','N',2.45,3.0,2.7),('S13','sun',0,2.55,3.4),('S14','N',7.0,8.85,7.4)]
for name,k,a,b,dur in scenes:
    seg=b-a; f=seg/dur  # speed factor
    d=f'{B}/frames/{name}'; os.makedirs(d,exist_ok=True)
    for x in os.listdir(d): os.remove(os.path.join(d,x))
    vf=f"trim={a}:{b},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
    if f<0.97:
        vf+=f",minterpolate=fps={30/f:.3f}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=PTS/{f:.5f}"
    vf+=",fps=30"
    subprocess.run(['ffmpeg','-v','error','-y','-i',src[k],'-an','-vf',vf,'-frames:v',str(int(dur*30)),'-q:v','2',f'{d}/f_%04d.jpg'],check=True)
    print(name,len(os.listdir(d)),f'speed {f:.2f}',flush=True)
