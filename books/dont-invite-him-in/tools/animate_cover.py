import numpy as np, os, subprocess, shutil, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S='/tmp/claude-0/s/982989681100/scratchpad/'
OUTDIR='/home/user/my-plania/books/dont-invite-him-in/store/covers/'
W,H,FPS,DUR=1080,1728,24,14
N=FPS*DUR
rng=np.random.default_rng(7); random.seed(7)
art=Image.open(OUTDIR+'5-real-art-clean.png').convert('RGB').resize((W,H),Image.LANCZOS)
A=np.asarray(art).astype(np.float32)
R,G,B=A[...,0],A[...,1],A[...,2]
lum=0.3*R+0.59*G+0.11*B
warm=np.clip((R-B-25)/110,0,1)*np.clip(lum/170,0,1)
warm=np.asarray(Image.fromarray((warm*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)/255
k=W/1600
LAMP=(int(286*k*1.0),int(329*k)); WIN=(int(1473*k),int(1108*k)); DOOR=(int(590*k),int(1000*k))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def radial(c,r): return np.exp(-(((xx-c[0])**2+(yy-c[1])**2)/(2*r*r)))
lampglow=radial(LAMP,120); winglow=radial(WIN,18)
# fog texture
def noise(w,h,cell,blur):
    n=Image.fromarray((rng.random((h//cell+2,w//cell+2))*255).astype(np.uint8)).resize((w,h),Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur))
    a=np.asarray(n).astype(np.float32)/255; return (a-a.min())/(a.max()-a.min())
FOG=0.6*noise(W*2,H,90,40)+0.4*noise(W*2,H,30,15)
fogmask=np.clip((xx/W-0.5)/0.3,0,1)*0.9+np.clip((yy/H-0.78)/0.2,0,1)*0.6
fogmask=np.clip(fogmask,0,1)
FOGC=np.array([70,92,125],np.float32)
# rain
drops=[[random.uniform(-100,W),random.uniform(0,H),random.uniform(18,46),random.uniform(1500,2300),random.randint(35,95)] for _ in range(420)]
moths=[(random.uniform(0,6.28),random.uniform(25,75),random.uniform(1.5,3.2),random.uniform(0,6.28)) for _ in range(5)]
def flicker(t):
    f=1+0.05*math.sin(2*math.pi*0.9*t)+0.03*math.sin(2*math.pi*2.7*t+1)+0.025*(random.random()-0.5)
    for c,d in ((4.3,0.18),(4.62,0.08),(8.1,0.22)):
        if c<=t<c+d: f*=0.55
    return f
def font(name,size,w=None):
    f=ImageFont.truetype(S+'fonts/'+name,size)
    if w: f.set_variation_by_axes([w])
    return f
FT=font('CormorantGaramond[wght].ttf',150,500); FI=font('CormorantGaramond-Italic[wght].ttf',92,500)
FN=font('CormorantGaramond-Italic[wght].ttf',54,500); FE=font('CormorantGaramond[wght].ttf',66,600)
CREAM=(244,236,222)
def textlayer(items):
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); sh=Image.new('RGBA',(W,H),(0,0,0,0))
    d=ImageDraw.Draw(lay); ds=ImageDraw.Draw(sh)
    for txt,f,y,track in items:
        tw=sum(d.textlength(c,font=f) for c in txt)+track*(len(txt)-1); x=540-tw/2
        for c in txt:
            ds.text((x+3,y+5),c,font=f,fill=(0,0,0,220)); d.text((x,y),c,font=f,fill=CREAM+(255,)); x+=d.textlength(c,font=f)+track
    sh=sh.filter(ImageFilter.GaussianBlur(7)); sh.alpha_composite(lay); return sh
T1=textlayer([("DON’T",FT,55,4),("invite him",FI,205,0),("IN",FT,262,4)])
T2=textlayer([("A Novel",FN,1418,0),("EMBER",FE,1492,14)])
FA=font('CormorantGaramond[wght].ttf',44,700)
T3=textlayer([("NOW ON AMAZON",FA,1612,9)])
ImageDraw.Draw(T2).line([(500,1410),(580,1410)],fill=(170,40,35,255),width=3)
def ease(t): t=max(0,min(1,t)); return t*t*(3-2*t)
fd=S+'anim/f2'; shutil.rmtree(fd,ignore_errors=True); os.makedirs(fd)
for i in range(N):
    t=i/FPS; f=flicker(t)
    img=A*(1+(f-1)*1.6*warm[...,None])
    img+= (lampglow*(f-0.85)*90)[...,None]*np.array([1,0.75,0.4],np.float32)
    wf=1+0.35*math.sin(t*1.3)+(0.5 if 6.0<t<6.6 else 0)
    img+= (winglow*wf*60)[...,None]*np.array([1,0.7,0.35],np.float32)
    off=int(t*38)%W
    fog=FOG[:,off:off+W]*fogmask*0.42*(0.85+0.15*math.sin(t*0.5))
    img=img*(1-fog[...,None])+FOGC*fog[...,None]
    im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).convert('RGBA')
    # moths
    ml=Image.new('RGBA',(W,H),(0,0,0,0)); dm=ImageDraw.Draw(ml)
    for a0,rr,sp,ph in moths:
        a=a0+t*sp; x=LAMP[0]+math.cos(a)*rr+6*math.sin(t*11+ph); y=LAMP[1]+25+math.sin(a*1.3)*rr*0.6+5*math.cos(t*13+ph)
        s=2+abs(math.sin(t*20+ph))*2.5
        dm.ellipse([x-s,y-s*0.6,x+s,y+s*0.6],fill=(255,235,190,int(150*f)))
    im.alpha_composite(ml.filter(ImageFilter.GaussianBlur(0.8)))
    # rain
    rl=Image.new('RGBA',(W,H),(0,0,0,0)); dr=ImageDraw.Draw(rl)
    for dp in drops:
        x0,y0,L,sp,al=dp; y=(y0+sp*t)%(H+60)-60; x=x0+ (y-y0)*0.12
        x=(x%(W+100))-50
        dr.line([(x,y),(x+L*0.12,y+L)],fill=(185,200,225,al),width=1)
    im.alpha_composite(rl)
    # slow push-in toward the door
    z=1+0.06*ease(t/DUR)
    cw,ch=W/z,H/z; cx=W/2+(DOOR[0]-W/2)*0.25*(z-1)/0.06; cy=H/2+(DOOR[1]-H/2)*0.25*(z-1)/0.06
    x0=min(max(0,cx-cw/2),W-cw); y0=min(max(0,cy-ch/2),H-ch); box=(x0,y0,x0+cw,y0+ch)
    im=im.convert('RGB').resize((W,H),Image.BICUBIC,box=box).convert('RGBA')
    # text
    a1=ease((t-2.2)/1.8); a2=ease((t-4.6)/1.5)
    if a1>0:
        tl=T1.copy(); tl.putalpha(tl.getchannel('A').point(lambda p:int(p*a1))); im.alpha_composite(tl)
    a3=ease((t-7.0)/1.2)
    if a3>0:
        tl=T3.copy(); tl.putalpha(tl.getchannel('A').point(lambda p:int(p*a3))); im.alpha_composite(tl)
    if a2>0:
        tl=T2.copy(); tl.putalpha(tl.getchannel('A').point(lambda p:int(p*a2))); im.alpha_composite(tl)
    im=im.convert('RGB')
    # fade in/out from black
    fb=ease(t/1.2)*(1-ease((t-(DUR-0.8))/0.8))
    if fb<1: im=Image.fromarray((np.asarray(im)*fb).astype(np.uint8))
    im.save(f'{fd}/{i:04d}.png')
out=OUTDIR+'5-real-animated.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',fd+'/%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',out],check=True)
print(out)
