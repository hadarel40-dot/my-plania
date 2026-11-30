import numpy as np, wave, sys
sr=44100; T=50.0; n=int(sr*T); t=np.arange(n)/sr
out=np.zeros(n)
bpm=92; beat=60/bpm; bar=beat*4
def f(m): return 440*2**((m-69)/12)
prog=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,67]]  # Cmaj7 Am7 Fmaj7 G
bass=[36,33,29,31]
i=0; s=0.0
while s<T:
    ch=prog[i%4]; e=min(s+bar*2,T); a=int(s*sr); b=int(e*sr); tt=t[a:b]-s
    env=np.minimum(1,tt/0.8)*np.minimum(1,(e-s-tt)/0.8)
    for m in ch:
        out[a:b]+=0.05*env*(np.sin(2*np.pi*f(m)*tt)+0.3*np.sin(2*np.pi*f(m)*2.003*tt))
    out[a:b]+=0.07*env*np.sin(2*np.pi*f(bass[i%4])*tt)
    # plucks arpeggio 8ths
    k=0; p=s
    while p<e-0.01:
        m=ch[[0,2,1,3,2,1,3,2][k%8]]+12; pa=int(p*sr); pb=min(int((p+1.2)*sr),n); pt=t[pa:pb]-p
        out[pa:pb]+=0.06*np.exp(-pt*4)*np.sin(2*np.pi*f(m)*pt)*np.minimum(1,pt/0.005)
        p+=beat/2; k+=1
    s=e; i+=1
# soft kick from bar 2 onward
p=bar
while p<T-1:
    pa=int(p*sr); pb=min(pa+int(0.25*sr),n); pt=t[pa:pb]-p
    out[pa:pb]+=0.18*np.exp(-pt*18)*np.sin(2*np.pi*(50+80*np.exp(-pt*30))*pt)
    p+=beat
# simple stereo delay
L=out.copy(); R=out.copy(); d=int(0.23*sr); R[d:]+=0.35*out[:-d]; L[2*d:]+=0.2*out[:-2*d]
fade=np.minimum(1,t/1.0)*np.minimum(1,(T-t)/2.5)
st=np.stack([L*fade,R*fade],1); st/=np.abs(st).max()*1.25
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
