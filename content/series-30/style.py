import json,subprocess
tr=json.load(open('tr.json'))
words=[[a,b,t.strip()] for s in tr for (a,b,t) in s['w']]
drop=[(5.95,12.4),(16.7,17.45),(20.7,21.4),(29.2,33.0),(34.65,36.15),(66.1,67.18),(68.5,69.4),(72.8,73.82),(51.25,51.70),(94.7,96.15),(97.3,103.7),(105.0,105.68)]
words=[w for w in words if not any(d0<=w[0]<d1 for d0,d1 in drop)]
# merge "ה" + "-AI"
m=[]
for w in words:
    if m and w[2].startswith('-'):
        m[-1][1]=w[1]; m[-1][2]+=w[2]
    else: m.append(w)
words=m
fix={'מדלקת':'נדלקת','הפיט':'הפיד','אבטאר':'אוואטר','ולאבטאר':'ולאוואטר','אבטארים':'אוואטרים'}
for w in words:
    w[2]=fix.get(w[2],w[2])
    if abs(w[0]-50.64)<0.01: w[1]=51.23
    if abs(w[0]-51.72)<0.01: w[0]=51.80; w[2]='שום עניין'
sil=[tuple(map(float,l.split())) for l in open('silpairs3.txt')]
# keep intervals
iv=[]
for a,b,_ in words:
    a=max(0,a-0.05); b=b+0.08
    if iv and a-iv[-1][1]<0.15: iv[-1][1]=max(iv[-1][1],b)
    else: iv.append([a,b])
# subtract inner silences
out=[]
for a,b in iv:
    cur=[[a,b]]
    for s0,s1 in sil:
        s0+=0.06; s1-=0.06
        if s1-s0<0.15: continue
        nc=[]
        for x,y in cur:
            if s0>x and s1<y: nc+= [[x,s0],[s1,y]]
            else: nc.append([x,y])
        cur=nc
    out+=cur
iv=[x for x in out if x[1]-x[0]>0.12]
total=sum(b-a for a,b in iv)
print(len(iv),'segments, out duration %.1f'%total)
def mapt(t):
    acc=0
    for a,b in iv:
        if t<a: return acc
        if t<=b: return acc+t-a
        acc+=b-a
    return acc


from PIL import ImageFont
def ts(x):
    h=int(x//3600);mi=int(x%3600//60);sec=x%60
    return f"{h}:{mi:02d}:{sec:05.2f}"
TITLE="\u200fAI כן, אוואטר לא"
F900="/root/.fonts/Rubik-900.ttf"; F800="/root/.fonts/Rubik-800.ttf"
tw=ImageFont.truetype(F800,68).getlength(TITLE.replace('\u200f',''))
bw=tw+72; L_=540-bw/2; R_=540+bw/2; T_=403; B_=403+68*1.2+44
WINE="&H00241D6B&"; RUST="&H002E33B5&"; CREAM="&H00D3E6F3&"
H=["""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Day,Rubik Light Black,180,&H00FFFFFF,&H00FFFFFF,&H90000000,&HFF000000,0,0,0,0,100,100,0,0,1,6,0,8,0,0,0,-1
Style: BoxT,Rubik Light ExtraBold,68,&H00FFFFFF,&H00FFFFFF,&HFF000000,&HFF000000,0,0,0,0,100,100,0,0,1,0,0,8,0,0,0,-1
Style: Shape,Rubik Light ExtraBold,20,&H00241D6B,&H00241D6B,&HFF000000,&H80000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,-1
Style: Cap,Rubik Light ExtraBold,78,&H00FFFFFF,&H00FFFFFF,&H261A1A1A,&HFF000000,0,0,0,0,100,100,0,0,1,4,0,5,0,0,0,-1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"""]
E=4.0
# day number: pop in, hold, exit up
H.append(f"Dialogue: 3,{ts(0)},{ts(3.3)},Day,,0,0,0,,{{\\move(540,240,540,210,2900,3200)\\blur12\\fscx60\\fscy60\\alpha&HFF&\\t(0,300,\\fscx108\\fscy108\\alpha&H00&)\\t(300,450,\\fscx100\\fscy100)\\t(2900,3200,\\fscx90\\fscy90\\alpha&HFF&)}}יום 4")
# box shape with right-to-left reveal and close to the right
w=int(bw); hgt=int(B_-T_)
clip0=f"\\clip({int(R_)},{int(T_)-30},{int(R_)},{int(B_)+30})"
clip1=f"\\clip({int(L_)},{int(T_)-30},{int(R_)},{int(B_)+30})"
# shadow under box
H.append(f"Dialogue: 1,{ts(0)},{ts(3.3)},Shape,,0,0,0,,{{\\pos({L_:.0f},{T_+8:.0f})\\c&H000000&\\alpha&HB0&\\blur14{clip0}\\t(250,600,0.5,{clip1})\\t(2800,3100,2,{clip0})\\p1}}m 0 0 l {w} 0 {w} {hgt} 0 {hgt}{{\\p0}}")
H.append(f"Dialogue: 2,{ts(0)},{ts(3.3)},Shape,,0,0,0,,{{\\pos({L_:.0f},{T_:.0f}){clip0}\\t(250,600,0.5,{clip1})\\t(2800,3100,2,{clip0})\\p1}}m 0 0 l {w} 0 {w} {hgt} 0 {hgt}{{\\p0}}")
ty=T_+20
H.append(f"Dialogue: 4,{ts(0.45)},{ts(3.3)},BoxT,,0,0,0,,{{\\move(540,{ty+20:.0f},540,{ty:.0f},0,300)\\alpha&HFF&\\t(0,300,\\alpha&H00&){clip1}\\t(2350,2650,2,{clip0})}}{TITLE}")
# captions
STOP=set("את של עם זה זו לא כל גם אז אני הוא היא אם מה לי יש וזה שאני שזה אבל ה ב ל ו ש כי עכשיו ככה פשוט אותו דבר ממש יחסית כבר ישר מלא פה מספר מתוך שלי שלך שלכם בהם באמת".split())
ch=[];cur=[]
for w_ in words:
    cur.append(w_)
    if w_[2][-1] in ',.?' or len(cur)>=3: ch.append(cur);cur=[]
if cur: ch.append(cur)
def key(c):
    best=None;bl=0
    for k,x in enumerate(c):
        t=x[2].rstrip(',.?')
        core=t.split('-')[-1]
        if t in STOP or core in STOP or len(core)<3: continue
        if len(core)>bl: best,bl=k,len(core)
    return best
for ci,c in enumerate(ch):
    st=mapt(c[0][0])
    nxt=mapt(ch[ci+1][0][0]) if ci+1<len(ch) else total
    en=min(nxt, mapt(c[-1][1])+0.3)
    if en-st<0.06: continue
    k=key(c) if len(c)>1 else None
    txt=lambda hl: ' '.join(('{\\c'+RUST+'\\3c'+CREAM+'\\3a&H00&\\bord6\\blur0'+(f'\\fscx100\\fscy100\\t(0,120,\\fscx115\\fscy115)\\t(120,240,\\fscx108\\fscy108)' if hl=='bounce' else '\\fscx108\\fscy108')+'}'+x[2].rstrip(',.')+'{\\r}') if (hl and i==k) else x[2].rstrip(',.') for i,x in enumerate(c))
    ent='{\\pos(540,1306)\\blur1.5\\bord5\\fscx85\\fscy85\\alpha&HFF&\\t(0,120,\\fscx100\\fscy100\\alpha&H00&)}'
    if k is None:
        H.append(f"Dialogue: 0,{ts(st)},{ts(en)},Cap,,0,0,0,,{ent}{txt(None)}")
    else:
        ks=max(st,mapt(c[k][0]))
        if ks-st>0.05: H.append(f"Dialogue: 0,{ts(st)},{ts(ks)},Cap,,0,0,0,,{ent}{txt(None)}")
        else: ks=st
        pre='{\\pos(540,1306)\\blur1.5\\bord5}' if ks>st else ent
        H.append(f"Dialogue: 0,{ts(ks)},{ts(en)},Cap,,0,0,0,,{pre}{txt('bounce')}")
open('subs6.ass','w').write('\n'.join(H)+'\n')
print('ok',len(H),'box',L_,R_,T_,B_)
