import sys, math
exec(open('base6.py').read())
from PIL import ImageFont
END=float(sys.argv[1]) if len(sys.argv)>1 else total
OUT=sys.argv[2] if len(sys.argv)>2 else 'subs_A2.ass'
def ts(x): return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
RLM='\u200f'; TW=["AI","כן,","אוואטר","לא"]
WINE="&H00241D6B&"; RUST="&H002E33B5&"; CREAM="&H00D3E6F3&"
FN='Fredoka Light'; FF='/root/.fonts/Fredoka-700.ttf'
BS=70; tw=ImageFont.truetype(FF,BS).getlength(' '.join(TW))
bw=int(tw+80); bh=int(BS*1.25+40); L_=540-bw//2; T_=410; DY=250
H=[f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Day,{FN},190,&H00FFFFFF,&H00FFFFFF,&H70000000,&HFF000000,0,0,0,0,100,100,0,0,1,6,0,5,0,0,0,-1
Style: BoxT,{FN},{BS},&H00FFFFFF,&H00FFFFFF,&HFF000000,&HFF000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,-1
Style: Shape,Arial,20,&H00241D6B,&H00241D6B,&HFF000000,&HFF000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,-1
Style: Cap,{FN},86,&H00FFFFFF,&H00FFFFFF,&H261A1A1A,&H90000000,0,0,0,0,100,100,0,0,1,5,4,5,0,0,0,-1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"""]
def ev(l,a,b,st,txt): H.append(f"Dialogue: {l},{ts(a)},{ts(b)},{st},,0,0,0,,{txt}")
def rect(w,h,r,ox=0,oy=0):
    P=lambda x,y:f"{x+ox} {y+oy}"
    return (f"m {P(r,0)} l {P(w-r,0)} b {P(w,0)} {P(w,0)} {P(w,r)} l {P(w,h-r)} b {P(w,h)} {P(w,h)} {P(w-r,h)} "
            f"l {P(r,h)} b {P(0,h)} {P(0,h)} {P(0,h-r)} l {P(0,r)} b {P(0,0)} {P(0,0)} {P(r,0)}")
def circ(r):
    k=r*0.552
    return f"m 0 {-r} b {k} {-r} {r} {-k} {r} 0 b {r} {k} {k} {r} 0 {r} b {-k} {r} {-r} {k} {-r} 0 b {-r} {-k} {-k} {-r} 0 {-r}"
IN_END=3.45
# ---- "יום 4": drop, squash & stretch, soft shadow, pop-out exit
anim="\\fscx75\\fscy125\\t(380,470,\\fscx122\\fscy80)\\t(470,600,\\fscx94\\fscy108)\\t(600,700,\\fscx100\\fscy100)\\t(2900,3020,\\fscx112\\fscy112)\\t(3020,3250,\\fscx0\\fscy0\\alpha&HFF&)"
ev(2,0,IN_END,'Day',f"{{\\move(540,40,540,{DY+14},0,380)\\c&H000000&\\3a&HFF&\\alpha&HA0&\\blur14{anim}}}יום 4")
ev(3,0,IN_END,'Day',f"{{\\move(540,30,540,{DY},0,380)\\blur1{anim}}}יום 4")
# landing burst: ring + confetti
LT=0.38
ev(1,LT,LT+0.55,'Shape',f"{{\\an7\\pos(540,{DY})\\1a&HFF&\\3c{CREAM}\\bord7\\fscx35\\fscy35\\blur1\\t(0,500,0.6,\\fscx150\\fscy150\\bord1\\3a&HFF&)\\p1}}{circ(140)}{{\\p0}}")
cols=[CREAM,RUST,"&H00FFFFFF&",WINE]
for i in range(10):
    a=math.radians(i*36+12); r=250+40*(i%2)
    x2=540+r*math.cos(a); y2=DY+r*0.75*math.sin(a)
    ev(1,LT+0.02,LT+0.62,'Shape',f"{{\\an7\\move(540,{DY},{x2:.0f},{y2:.0f},0,420)\\1c{cols[i%4]}\\blur0.6\\t(250,600,\\fscx10\\fscy10\\alpha&HFF&)\\p1}}{circ(9 if i%2 else 13)}{{\\p0}}")
# ---- wine pill: slide in with motion stretch, elastic overshoot, squeeze-out exit
P0=0.55; P1=P0+0.26; P2=P1+0.16
shp=rect(bw,bh,bh//2)
cx=L_+bw//2; cy=T_+bh//2
ev(4,P0,P1,'Shape',f"{{\\an5\\move({1150+bw//2},{cy},{cx-46},{cy},0,260)\\blur5\\fscx125\\t(0,260,\\fscx100\\blur1)\\p1}}{shp}{{\\p0}}")
cx=L_+bw//2; cy=T_+bh//2
ex=(IN_END-0.65-P1)*1000
X0=IN_END-0.62
ev(4,P1,X0,'Shape',f"{{\\an5\\move({cx-46},{cy},{cx},{cy},0,160)\\blur1\\p1}}{shp}{{\\p0}}")
ev(4,X0,X0+0.32,'Shape',f"{{\\an5\\move({cx},{cy},{-bw//2-80},{cy},60,320)\\blur1\\t(0,90,\\fscx92)\\t(90,320,\\fscx135\\blur5)\\p1}}{shp}{{\\p0}}")
# pill shadow
ev(3,P1,X0+0.1,'Shape',f"{{\\an5\\pos({cx},{cy+12})\\1c&H000000&\\alpha&HFF&\\blur16\\t(0,200,\\alpha&HB0&)\\t({(X0-P1)*1000-150:.0f},{(X0-P1)*1000+50:.0f},\\alpha&HFF&)\\p1}}{shp}{{\\p0}}")
# title words: staggered vertical pop (no reflow), then drop away before the pill closes
T0=P1+0.08; xo=(X0-0.2-T0)*1000
parts=[]
for i,w in enumerate(TW):
    d=i*85
    parts.append(f"{{\\alpha&HFF&\\fscy0\\t({d},{d+60},\\alpha&H00&)\\t({d},{d+150},\\fscy125)\\t({d+150},{d+260},\\fscy100)\\t({xo+i*40:.0f},{xo+i*40+180:.0f},\\fscy0\\alpha&HFF&)}}{w}")
ev(5,T0,X0+0.1,'BoxT',f"{{\\pos({cx},{cy})\\blur0.6}}{RLM}"+' '.join(parts))
# shine sweep across the pill, clipped to its shape
S0=T0+0.55
ev(6,S0,S0+0.6,'Shape',f"{{\\an7\\move({L_-140},{T_-10},{L_+bw+40},{T_-10},0,520)\\1c&HFFFFFF&\\1a&H90&\\blur6\\clip({rect(bw,bh,bh//2,L_,T_)})\\p1}}m 40 0 l 90 0 l 50 {bh+20} l 0 {bh+20}{{\\p0}}")
# ---- captions: word-by-word, vertical pop with blur, chunk rises in, key word color-pulse
STOP=set("את של עם זה זו לא כל גם אז אני הוא היא אם מה לי יש וזה שאני שזה אבל ה ב ל ו ש כי עכשיו ככה פשוט אותו דבר ממש יחסית כבר ישר מלא פה מספר מתוך שלי שלך שלכם בהם באמת".split())
ch=[];cur=[]
for w_ in words:
    if mapt(w_[0])>END: break
    cur.append(w_)
    if w_[2][-1] in ',.?' or len(cur)>=3: ch.append(cur);cur=[]
if cur: ch.append(cur)
def key(c):
    best=None;bl=0
    for k,x in enumerate(c):
        t=x[2].rstrip(',.?'); core=t.split('-')[-1]
        if t in STOP or core in STOP or len(core)<3: continue
        if len(core)>bl: best,bl=k,len(core)
    return best if len(c)>1 else None
for ci,c in enumerate(ch):
    nxt=mapt(ch[ci+1][0][0]) if ci+1<len(ch) else total
    en=min(nxt, mapt(c[-1][1])+0.3)
    k=key(c); c0=mapt(c[0][0])
    for wi in range(len(c)):
        st=mapt(c[wi][0]); e2=mapt(c[wi+1][0]) if wi+1<len(c) else en
        if e2-st<0.04: continue
        parts=[]
        for i,x in enumerate(c):
            t=x[2].rstrip(',.')
            if i>wi: parts.append('{\\alpha&HFF&}'+t+'{\\alpha&H00&}'); continue
            new=(i==wi)
            if i==k:
                tag='{\\c'+RUST+'\\3c'+CREAM+'\\3a&H00&\\bord6\\blur0.8\\fscx108'
                tag+=('\\fscy0\\c&HFFFFFF&\\t(0,140,\\fscy132)\\t(140,250,\\fscy108)\\t(70,230,\\c'+RUST+')' if new else '\\fscy108')+'}'
                parts.append(tag+t+'{\\r\\blur1.5}')
            elif new:
                parts.append('{\\alpha&HFF&\\fscy30\\blur8\\t(0,80,\\alpha&H00&)\\t(0,130,\\fscy114\\blur1.5)\\t(130,220,\\fscy100)}'+t+'{\\r\\blur1.5}')
            else: parts.append(t)
        pos='\\move(540,1336,540,1306,0,160)' if wi==0 else '\\pos(540,1306)'
        out=f'\\t({(e2-st)*1000-90:.0f},{(e2-st)*1000:.0f},\\alpha&HFF&)' if wi==len(c)-1 and e2-st>0.25 else ''
        ev(0,st,e2,'Cap',f"{{{pos}\\blur1.5{out}}}{' '.join(parts)}")
open(OUT,'w').write('\n'.join(H)+'\n')
print('events',len(H))
