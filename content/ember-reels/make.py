import os, sys, subprocess, math, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
S='/tmp/claude-0/s/982989681100/scratchpad/'
OUT='/home/user/my-plania/content/ember-reels/'; os.makedirs(OUT,exist_ok=True)
W,H,FPS=1080,1920,30
CREAM=(248,243,236); TERRA=(189,78,31); DARK=(37,23,14); TXT=(76,58,47)
def font(size,bold=False,italic=False):
    if italic: f=ImageFont.truetype(S+'fonts/CormorantGaramond-Italic[wght].ttf',size); f.set_variation_by_axes([500]); return f
    f=ImageFont.truetype(S+'fonts/PlayfairDisplay[wght].ttf',size); f.set_variation_by_axes([700 if bold else 400]); return f
DI=Image.open('/home/user/my-plania/books/dont-invite-him-in/store/covers/5-real-en.jpg').convert('RGB')
FB=Image.open('/home/user/my-plania/books/pirchim-bakane/store/covers/cover-en.jpg').convert('RGB')
CX=500; MAXW=720   # keep right 230px clear (action rail)
def ease(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def wrap(d,text,f,maxw):
    lines=[];cur=''
    for w in text.split():
        t=(cur+' '+w).strip()
        if d.textlength(t,font=f)<=maxw: cur=t
        else: lines.append(cur); cur=w
    lines.append(cur); return lines
def text_block(img,text,f,y,fill,alpha=1.0,maxw=MAXW,spacing=1.25,shadow=True,cx=CX,track=0):
    if alpha<=0: return y
    lay=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(lay)
    lh=int(f.size*spacing)
    for ln in (text.split('\n') if '\n' in text else wrap(d,text,f,maxw)):
        if track:
            tw=sum(d.textlength(c,font=f) for c in ln)+track*(len(ln)-1); x=cx-tw/2
            for c in ln:
                if shadow: d.text((x+2,y+3),c,font=f,fill=(0,0,0,int(140*alpha)))
                d.text((x,y),c,font=f,fill=fill+(int(255*alpha),)); x+=d.textlength(c,font=f)+track
        else:
            tw=d.textlength(ln,font=f)
            if shadow: d.text((cx-tw/2+2,y+3),ln,font=f,fill=(0,0,0,int(150*alpha)))
            d.text((cx-tw/2,y),ln,font=f,fill=fill+(int(255*alpha),))
        y+=lh
    if shadow:
        sh=lay.filter(ImageFilter.GaussianBlur(1)); img.alpha_composite(sh)
    else: img.alpha_composite(lay)
    return y
def cover_bg(src,zoom,dark=0.45,blur=0,ox=0.5,oy=0.5):
    sw,sh=src.size; s=max(W/sw,H/sh)*zoom
    im=src.resize((int(sw*s),int(sh*s)),Image.LANCZOS)
    x=int((im.width-W)*ox); y=int((im.height-H)*oy); im=im.crop((x,y,x+W,y+H))
    if blur: im=im.filter(ImageFilter.GaussianBlur(blur))
    im=ImageEnhance.Brightness(im).enhance(1-dark)
    return im.convert('RGBA')
def card(src,h,shadow=True):
    sw,sh=src.size; w=int(sw*h/sh); im=src.resize((w,h),Image.LANCZOS).convert('RGBA')
    if not shadow: return im
    pad=40; c=Image.new('RGBA',(w+pad*2,h+pad*2),(0,0,0,0)); s=Image.new('RGBA',c.size,(0,0,0,0))
    ImageDraw.Draw(s).rectangle([pad,pad+14,pad+w,pad+h+14],fill=(0,0,0,170)); s=s.filter(ImageFilter.GaussianBlur(18))
    c.alpha_composite(s); c.alpha_composite(im,(pad,pad)); return c
def vignette():
    v=Image.new('L',(W,H),0); d=ImageDraw.Draw(v)
    for i in range(60): d.rectangle([i*9,i*16,W-i*9,H-i*16],fill=int(i*4.2))
    v=v.filter(ImageFilter.GaussianBlur(60)); a=Image.new('RGBA',(W,H),DARK+(0,)); a.putalpha(v.point(lambda p:255-p)); return a
VIG=vignette()
def ember_mark(img,y,alpha=1,size=44):
    text_block(img,'✦',ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSerif.ttf',size),y,TERRA,alpha,shadow=False)
def render(name,dur,frame_fn):
    d=S+'reels/f_'+name; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    n=int(dur*FPS)
    for i in range(n):
        frame_fn(i/FPS).convert('RGB').save(f'{d}/{i:04d}.jpg',quality=92)
    out=OUT+name+'.mp4'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',d+'/%04d.jpg',
      '-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-shortest','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',
      '-c:a','aac','-movflags','+faststart',out],check=True)
    frame_fn(dur*0.6).convert('RGB').save(OUT+name+'-cover.jpg',quality=90)
    print(out)

# ---------- REEL 1: montage "Two new novels" (~12.5s) ----------
def fade(t,a,b,f=0.25):
    if t<a or t>b: return 0
    return min(1,(t-a)/f,(b-t)/f)
def reel1(t):
    if t<2.2:   # both covers slide in on cream
        img=Image.new('RGBA',(W,H),CREAM+(255,))
        e=ease(t/0.8); h=700
        a=card(DI,h); b=card(FB,h)
        img.alpha_composite(a,(int(-a.width+(115+a.width)*e)-40, 520))
        img.alpha_composite(b,(int(W-(W-560)*e)-40, 560))
        text_block(img,'TWO NEW NOVELS.',font(66,True),330,DARK,1,shadow=False)
        text_block(img,'First chapter of each, free.',font(54,italic=True),1330,TERRA,ease((t-0.6)/0.4),shadow=False)
        return img
    if t<4.6:
        lt=t-2.2; img=cover_bg(DI,1.06+0.05*lt/2.4,dark=0.4,blur=6,oy=0.35); img.alpha_composite(VIG)
        text_block(img,'A small town.',font(80,True),620,CREAM,fade(lt,0.0,2.4))
        text_block(img,'A long fog.',font(80,True),740,CREAM,fade(lt,0.45,2.4))
        text_block(img,'Four minutes.',font(80,True),860,(240,170,130),fade(lt,0.9,2.4))
        text_block(img,'DON’T INVITE HIM IN  ·  THRILLER',font(34),1240,CREAM,fade(lt,1.2,2.4),track=3)
        return img
    if t<7.0:
        lt=t-4.6; img=cover_bg(FB,1.06+0.05*lt/2.4,dark=0.4,blur=6,oy=0.3); img.alpha_composite(VIG)
        text_block(img,'Hollywood, 1960s.',font(76,True),620,CREAM,fade(lt,0.0,2.4))
        text_block(img,'A love they were',font(76,True),740,CREAM,fade(lt,0.45,2.4))
        text_block(img,'never allowed.',font(76,True),850,(240,170,130),fade(lt,0.45,2.4))
        text_block(img,'FLOWERS IN THE BARREL  ·  ROMANCE',font(34),1240,CREAM,fade(lt,1.0,2.4),track=3)
        return img
    if t<9.6:
        lt=t-7.0; img=Image.new('RGBA',(W,H),DARK+(255,))
        lines=[('Chapter one: free.',0.0),('No account.',0.5),('No card.',0.9),('EPUB + PDF to your inbox.',1.3)]
        y=640
        for s,st in lines:
            text_block(img,s,font(66,True) if st==0 else font(58),y,CREAM if st else (240,170,130),ease((lt-st)/0.3),shadow=False); y+=130
        return img
    lt=t-9.6; img=Image.new('RGBA',(W,H),CREAM+(255,))
    a=card(DI,430); b=card(FB,430)
    img.alpha_composite(a,(CX-a.width+30,1010)); img.alpha_composite(b,(CX-30,1010))
    ember_mark(img,420,ease(lt/0.4))
    text_block(img,'Emberbookd',font(110,True),500,DARK,ease(lt/0.4),shadow=False)
    text_block(img,'COMING SOON',font(52),680,TERRA,ease((lt-0.4)/0.4),shadow=False,track=10)
    text_block(img,'Two novels. One shelf.',font(48,italic=True),790,TXT,ease((lt-0.8)/0.4),shadow=False)
    return img

# ---------- REEL 2: 8.5s text reel, one slow shot ----------
R2=['1960s Hollywood.','A TV star with a morals clause.','A boy with a draft card','and a daisy behind his ear.','They were never supposed to meet.']
def reel2(t):
    img=cover_bg(FB,1.04+0.10*t/8.5,dark=0.5,blur=9,oy=0.85); img.alpha_composite(VIG)
    a=ease(t/0.3)
    y=470
    for i,s in enumerate(R2):
        f=font(64,True) if i==0 else font(54)
        col=(240,170,130) if i==0 else CREAM
        y=text_block(img,s,f,y,col,a)+(26 if i in (0,1,3) else 0)
    y+=50
    y=text_block(img,'Chapter one is free.',font(60,italic=True) if False else font(58,italic=True),y,CREAM,a)
    ember_mark(img,y+40,a,40)
    text_block(img,'EMBERBOOKD  ·  COMING SOON',font(36),y+110,CREAM,a,track=4)
    return img

which=sys.argv[1:] or ['1','2']
if '1' in which: render('reel1-two-new-novels',12.6,reel1)
if '2' in which: render('reel2-flowers-text',8.5,reel2)
