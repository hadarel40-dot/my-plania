import sys, math
from PIL import ImageFont
src,dst=sys.argv[1],sys.argv[2]; LIM=float(sys.argv[3]) if len(sys.argv)>3 else 999
def ts(x): return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
RLM='\u200f'
WINE="&H00241D6B&"; RUST="&H002E33B5&"; CREAM="&H00D3E6F3&"; WHITE="&H00FFFFFF&"; GREY="&H00A0A0A0&"
FF='/root/.fonts/Fredoka-700.ttf'
E=[]
STY="Style: Call,Fredoka Light,60,&H00FFFFFF,&H00FFFFFF,&HFF000000,&HFF000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,-1\nStyle: Num,Fredoka Light,58,&H00241D6B,&H00241D6B,&HFF000000,&HFF000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,-1"
def ev(l,a,b,st,txt):
    if a<LIM: E.append(f"Dialogue: {l},{ts(a)},{ts(b)},{st},,0,0,0,,{txt}")
def rect(w,h,r,ox=0,oy=0):
    P=lambda x,y:f"{x+ox:.0f} {y+oy:.0f}"
    return (f"m {P(r,0)} l {P(w-r,0)} b {P(w,0)} {P(w,0)} {P(w,r)} l {P(w,h-r)} b {P(w,h)} {P(w,h)} {P(w-r,h)} "
            f"l {P(r,h)} b {P(0,h)} {P(0,h)} {P(0,h-r)} l {P(0,r)} b {P(0,0)} {P(0,0)} {P(r,0)}")
def circ(r):
    k=r*0.552
    return f"m 0 {-r} b {k} {-r} {r} {-k} {r} 0 b {r} {k} {k} {r} 0 {r} b {-k} {r} {-r} {k} {-r} 0 b {-r} {-k} {-k} {-r} 0 {-r}"
def heart(s):
    return (f"m 0 {s*0.35} b {-s*0.1} {s*0.2} {-s*0.5} {s*0.05} {-s*0.5} {-s*0.25} b {-s*0.5} {-s*0.55} {-s*0.1} {-s*0.6} 0 {-s*0.3} "
            f"b {s*0.1} {-s*0.6} {s*0.5} {-s*0.55} {s*0.5} {-s*0.25} b {s*0.5} {s*0.05} {s*0.1} {s*0.2} 0 {s*0.35}")
P1="\\p1"; P0="{\\p0}"
# ---------- wine callout box (like day 3), wipe-in from the right, slide-out
def box(t0,t1,text,y=1168):
    w=ImageFont.truetype(FF,60).getlength(text)+70; h=100; x=540-w/2
    d=(t1-t0)*1000
    ev(6,t0,t1,'Shape',f"{{\\an7\\pos({x:.0f},{y-h/2+12:.0f})\\1c&H000000&\\alpha&HFF&\\blur14\\t(250,400,\\alpha&HB0&)\\t({d-300:.0f},{d-100:.0f},\\alpha&HFF&)\\p1}}{rect(w,h,12)}{P0}")
    clip_in=f"\\clip({x+w:.0f},0,{x+w:.0f},1920)\\t(0,320,0.5,\\clip({x-4:.0f},0,{x+w+4:.0f},1920))"
    clip_out=f"\\t({d-280:.0f},{d-20:.0f},2,\\clip({x-4:.0f},0,{x-4:.0f},1920))"
    ev(7,t0,t1,'Shape',f"{{\\an7\\pos({x:.0f},{y-h/2:.0f}){clip_in}{clip_out}\\p1}}{rect(w,h,12)}{P0}")
    ev(8,t0+0.12,t1,'Call',f"{{\\pos(540,{y})\\alpha&HFF&\\blur4\\fscx104\\fscy104\\t(0,260,\\alpha&H00&\\blur0.6\\fscx100\\fscy100)\\t({d-380:.0f},{d-220:.0f},\\alpha&HFF&)}}{RLM}{text}")
    # small accent underline sweep under the box
    ev(7,t0+0.3,t1,'Shape',f"{{\\an7\\pos({x+18:.0f},{y+h/2+8:.0f})\\1c{CREAM}\\clip({x+w:.0f},0,{x+w:.0f},1920)\\t(0,350,0.5,\\clip(0,0,1080,1920))\\t({d-650:.0f},{d-450:.0f},\\alpha&HFF&)\\p1}}{rect(w-36,8,4)}{P0}")
# ---------- illustration card, tilted, elastic pop; children share rotation
CX,CY,TILT=885,440,6
CW,CH=230,180
def card(t0,t1,draw):
    d=(t1-t0)*1000
    pop="\\fscx0\\fscy0\\t(0,180,\\fscx112\\fscy112)\\t(180,300,\\fscx95\\fscy95)\\t(300,400,\\fscx100\\fscy100)"
    out=f"\\t({d-250:.0f},{d:.0f},1.5,\\fscx0\\fscy0)"
    sway=''.join(f"\\t({a:.0f},{a+1400:.0f},0.5,\\frz{TILT+(1.5 if k%2==0 else -1.5)})" for k,a in enumerate(range(400,int(d)-400,1400)))
    ev(9,t0,t1,'Shape',f"{{\\an5\\pos({CX},{CY+14})\\frz{TILT}\\1c&H000000&\\alpha&HB0&\\blur16{pop}{out}\\p1}}{rect(CW,CH,22)}{P0}")
    ev(10,t0,t1,'Shape',f"{{\\an5\\pos({CX},{CY})\\frz{TILT}\\1c{WHITE}\\3c{WINE}\\bord6{pop}{out}{sway}\\p1}}{rect(CW,CH,22)}{P0}")
    # children: each with org at card center so they tilt together; appear after card lands
    def child(dx,dy,dr,a0,extra,an=7,l=11,dur_to=None):
        a=t0+a0; dd=(t1-a)*1000
        sw=''.join(f"\\t({x-a0*1000:.0f},{x-a0*1000+1400:.0f},0.5,\\frz{TILT+(1.5 if k%2==0 else -1.5)+dr})" for k,x in enumerate(range(400,int(d)-400,1400)) if x-a0*1000>-1400)
        ev(l,a,t1,'Shape',f"{{\\an{an}\\pos({CX+dx:.0f},{CY+dy:.0f})\\org({CX},{CY})\\frz{TILT+dr}{extra}{sw}\\t({dd-260:.0f},{dd-120:.0f},\\alpha&HFF&)\\p1}}")
        return len(E)-1
    draw(child,d)
def add(i,s): 
    if i<len(E) and E[i].endswith('\\p1}'): E[i]+=s+P0
POP="\\fscx0\\fscy0\\t(0,160,\\fscx120\\fscy120)\\t(160,280,\\fscx100\\fscy100)"
def avatar_x(child,d):
    add(child(0,-30,0,0.35,f"\\1c{WINE}"+POP),circ(26))
    add(child(0,30,0,0.45,f"\\1c{WINE}"+POP),"m -48 22 b -48 -20 -26 -30 0 -30 b 26 -30 48 -20 48 22 l -48 22")
    for k,ang in enumerate((45,-45)):
        add(child(-58*math.cos(math.radians(ang))*1,-58*math.sin(math.radians(ang))*-1 if False else 0,0,0.85+k*0.22,""),"")
    # X strokes: grow from one end
    for k,ang in enumerate((40,-40)):
        r=math.radians(ang); L=150
        sx=CX-L/2*math.cos(r); sy=CY+L/2*math.sin(r)
        a=0.85+k*0.25
        add(child(sx-CX,sy-CY,ang,a,f"\\1c{RUST}\\3c{WHITE}\\bord4\\fscx0\\t(0,200,0.6,\\fscx100)",an=7,l=12),rect(L,18,9,0,-9))
def battery(child,d):
    add(child(-8,0,0,0.35,f"\\1a&HFF&\\3c{WINE}\\bord7"+POP),rect(140,74,14,-70,-37))
    add(child(72,0,0,0.4,f"\\1c{WINE}"+POP),rect(14,30,5,-7,-15))
    for k in range(4):
        add(child(-58+k*32,0,0,0.75+k*0.28,f"\\1c{RUST if k<3 else '&H004BA62E&'}\\fscy0\\t(0,150,\\fscy115)\\t(150,250,\\fscy100)"),rect(24,52,5,-12,-26))
    # zap glow pulses
    add(child(-8,0,0,2.0,f"\\1a&HFF&\\3c{CREAM}\\bord3\\blur3\\alpha&HFF&\\t(0,300,\\alpha&H30&)\\t(300,700,\\alpha&HFF&)\\t(1400,1700,\\alpha&H30&)\\t(1700,2100,\\alpha&HFF&)",l=10),rect(158,92,18,-79,-46))
def feed(child,d):
    for k in range(6):
        r,c=divmod(k,3)
        add(child(-62+c*62,-40+r*52,0,0.3+k*0.1,f"\\1c{GREY}"+POP),rect(52,44,8,-26,-22))
        add(child(-62+c*62-9,-44+r*52,0,0.35+k*0.1,f"\\1c{WHITE}"+POP,l=12),circ(4))
        add(child(-62+c*62+9,-44+r*52,0,0.35+k*0.1,f"\\1c{WHITE}"+POP,l=12),circ(4))
    add(child(-22,70,0,1.4,f"\\1c{RUST}"+POP,l=12),heart(40))
def chat(child,d):
    add(child(0,-8,0,0.3,f"\\1c{WINE}"+POP),rect(150,90,26,-75,-45)+" m -40 40 l -60 70 l -10 44")
    for k in range(3):
        a=0.6+k*0.12
        bounce=''.join(f"\\t({j*600:.0f},{j*600+180:.0f},\\fscx135\\fscy135)\\t({j*600+180:.0f},{j*600+360:.0f},\\fscx100\\fscy100)" for j in range(4))
        add(child(-36+k*36,-8,0,a,f"\\1c{WHITE}\\fscx100{bounce}\\t(2200,2350,\\alpha&HFF&)",l=12),circ(10))
# question mark appears after typing (text event)
def qmark(t0,t1):
    dd=(t1-t0-3.0)*1000
    ev(12,t0+3.0,t1,'Num',f"{{\\pos({CX},{CY-8})\\org({CX},{CY})\\frz{TILT}\\c{WHITE}\\fs80\\fscx0\\fscy0\\t(0,180,\\fscx125\\fscy125)\\t(180,300,\\fscx100\\fscy100)\\t({dd-260:.0f},{dd-120:.0f},\\alpha&HFF&)}}?")
def zero(t0,t1):
    a=t0+1.55; dd=(t1-a)*1000
    ev(12,a,t1,'Num',f"{{\\pos({CX+28},{CY+66})\\org({CX},{CY})\\frz{TILT}\\c{RUST}\\fscx0\\fscy0\\t(0,160,\\fscx125\\fscy125)\\t(160,280,\\fscx100\\fscy100)\\t({dd-260:.0f},{dd-120:.0f},\\alpha&HFF&)}}0")
# ---------- floating hearts at "למצלמה"
def hearts(t,x,y):
    for k,(dx,s,c,dl) in enumerate([(0,46,RUST,0),(60,32,"&H00A88BF2&",0.15),(-30,26,CREAM,0.3)]):
        ev(9,t+dl,t+dl+1.4,'Shape',f"{{\\an7\\move({x+dx},{y},{x+dx+20*(-1)**k},{y-230},0,1400)\\1c{c}\\frz{10*(-1)**k}\\fscx0\\fscy0\\t(0,160,\\fscx120\\fscy120)\\t(160,280,\\fscx100\\fscy100)\\t(300,700,\\frz{-10*(-1)**k})\\t(700,1100,\\frz{10*(-1)**k})\\t(900,1400,\\alpha&HFF&)\\p1}}{heart(s)}{P0}")
hearts(2.55,900,1260)
C=[(20.0,23.7,"אוואטר של עצמך",avatar_x,None),
   (23.9,31.5,"בן אדם זה אנרגיה",battery,None),
   (39.0,43.9,"זה לא יעניין אף אחד",feed,zero),
   (62.6,66.4,"AI לא יעזור פה",chat,qmark)]
for t0,t1,txt,dr,extra in C:
    box(t0,t1,txt); card(t0+0.15,t1,dr)
    if extra: extra(t0+0.15,t1)
E=[e for e in E if not e.endswith('\\p1}')]
s=open(src).read().replace("[Events]",STY+"\n\n[Events]",1) if False else open(src).read()
s=s.replace("\n\n[Events]","\n"+STY+"\n\n[Events]",1)
open(dst,'w').write(s+'\n'.join(E)+'\n'); print('extras',len(E))
