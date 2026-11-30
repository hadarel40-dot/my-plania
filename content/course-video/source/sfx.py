import json, sys, wave, numpy as np
sr=44100; T=50.0; N=int(sr*T); out=np.zeros((N,2))
rng=np.random.default_rng(7)
def tt(d): return np.arange(int(sr*d))/sr
def bandnoise(d,lo,hi):
    n=rng.standard_normal(int(sr*d)); F=np.fft.rfft(n); f=np.fft.rfftfreq(len(n),1/sr)
    F[(f<lo)|(f>hi)]=0; x=np.fft.irfft(F,len(n)); return x/np.abs(x).max()
def ting(f0):
    t=tt(0.7); x=(np.sin(2*np.pi*f0*t)+0.08*np.sin(2*np.pi*f0*2*t))*np.exp(-t*7)
    return x*np.minimum(1,t/0.012)*0.16
def pop():
    t=tt(0.16); return 0.16*np.sin(2*np.pi*(520*t+900*t*t))*np.exp(-t*28)*np.minimum(1,t/0.006)
def click():
    t=tt(0.05); return 0.18*np.sin(2*np.pi*2400*t)*np.exp(-t*90)
def whoosh(d=0.55,v=0.35):
    t=tt(d); n=bandnoise(d,500,4500); env=np.sin(np.pi*np.minimum(1,t/d))**2; return v*n*env
def swipe():
    t=tt(0.35); return 0.3*np.sin(2*np.pi*(1600*t-1800*t*t))*np.exp(-t*7)
def boom():
    t=tt(0.9); return 0.55*np.sin(2*np.pi*(110*t-40*t*t))*np.exp(-t*5)+0.12*whoosh(0.9,1)[:len(t)]*np.exp(-t*4)
def notify():
    t=tt(0.6); a=np.sin(2*np.pi*988*t)*np.exp(-t*12)*(t<0.12); t2=np.clip(t-0.11,0,None)
    b=(np.sin(2*np.pi*1480*t2)+0.3*np.sin(2*np.pi*2960*t2))*np.exp(-t2*7)*(t>=0.11); return 0.13*(a+b)
def key():
    t=tt(0.03); return 0.06*bandnoise(0.03,1500,7000)*np.exp(-t*160)
def tick(f):
    t=tt(0.06); return 0.22*np.sin(2*np.pi*f*t)*np.exp(-t*110)*np.minimum(1,t/0.002)
def chaching():
    x=np.zeros(int(sr*1.0))
    for i,f in enumerate([1568,2093,2637]):
        t=tt(1.0-i*0.05); s=(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t))*np.exp(-t*6)*0.09
        o=int(i*0.05*sr); x[o:o+len(s)]+=s
    return x
def add(sig,t0,pan=0.0,gain=1.0):
    i=int(t0*sr)
    if i>=N: return
    s=sig[:N-i]*gain; l=np.sqrt(0.5*(1-pan)); r=np.sqrt(0.5*(1+pan))
    out[i:i+len(s),0]+=s*l*1.4; out[i:i+len(s),1]+=s*r*1.4
ev=json.load(open(sys.argv[1])); tp=[1047,1175,1319,1175,1397]; ti=0
for e in ev:
    k,t=e['k'],e['t']; pan=float(rng.uniform(-.35,.35))
    if k=='cut': pass
    elif k=='ting': add(ting(tp[ti%5]),t,pan); ti+=1
    elif k=='pop': add(pop(),t,pan)
    elif k=='click': pass
    elif k=='whoosh': add(ting(880)*0.8,t+0.1,pan)
    elif k=='swipe': pass
    elif k=='boom': add(ting(784)+ting(1175)*0.5,t)
    elif k=='notify': add(notify(),t,pan)
    elif k=='typing':
        x=t+0.1
        while x<t+1.2: add(key(),x,float(rng.uniform(-.2,.2))); x+=float(rng.uniform(0.06,0.13))
    elif k=='price':
        x=t+0.05; step=0.16
        while x<t+1.45: add(tick(1800)*0.45,x); x+=step; step=max(0.05,step*0.85)
        add(chaching(),t+1.45)
# clock tick-tock over the "every day" scene
x=17.65; i=0
while x<21.05: add(tick(1500 if i%2==0 else 1100),x,0.1 if i%2==0 else -0.1,0.9); x+=0.5; i+=1
pk=np.abs(out).max(); out=out*min(1.0,0.6/pk)
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print('peak',pk)
