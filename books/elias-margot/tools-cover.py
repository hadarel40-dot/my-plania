from PIL import Image, ImageDraw, ImageFont, ImageFilter
F='/tmp/claude-0/s/982989681100/scratchpad/fonts/'
B='/home/user/my-plania/books/elias-margot/'
D=B+'store/covers/'
W,H=1600,2560
def font(path,size,wght=None):
    f=ImageFont.truetype(path,size)
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f
def grad(img,top,bot,strength=200):
    ov=Image.new('L',(W,H),0); d=ImageDraw.Draw(ov)
    for y in range(top[0]):
        d.line([(0,y),(W,y)],fill=int(strength*(1-y/top[0])**1.3))
    for y in range(H-bot[0],H):
        t=(y-(H-bot[0]))/bot[0]; d.line([(0,y),(W,y)],fill=int(strength*t**1.3))
    black=Image.new('RGB',(W,H),(8,8,12)); return Image.composite(black,img,ov)
def text(img,xy,s,f,fill,spacing=0,anchor='mm',shadow=True,direction=None):
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    kw={'direction':direction} if direction else {}
    if spacing:
        # manual letter spacing (LTR only)
        widths=[d.textlength(c,font=f) for c in s]; total=sum(widths)+spacing*(len(s)-1)
        x=xy[0]-total/2
        for c,w in zip(s,widths):
            d.text((x,xy[1]),c,font=f,fill=fill,anchor='lm'); x+=w+spacing
    else:
        d.text(xy,s,font=f,fill=fill,anchor=anchor,**kw)
    if shadow:
        sh=lay.split()[3].filter(ImageFilter.GaussianBlur(14))
        dark=Image.new('RGBA',(W,H),(0,0,0,0)); dark.putalpha(sh.point(lambda v:int(v*0.85)))
        img=Image.alpha_composite(img.convert('RGBA'),dark)
    return Image.alpha_composite(img.convert('RGBA'),lay)
def rule(img,y,w=260,col=(214,176,110,230)):
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    d.line([(W/2-w/2,y),(W/2+w/2,y)],fill=col,width=3)
    d.ellipse([W/2-7,y-7,W/2+7,y+7],outline=col,width=3)
    return Image.alpha_composite(img.convert('RGBA'),lay)
GOLD=(226,190,124); CREAM=(240,232,214)
cfg={1:dict(off=40,ty=340),2:dict(off=0,ty=330),3:dict(off=0,ty=340)}
for i,c in cfg.items():
    art=Image.open(D+f'art{i}.jpg').convert('RGB').crop((0,c['off'],W,c['off']+H))
    base=grad(art,(1050,),(700,),215)
    ty=c['ty']
    # English
    im=base.copy()
    im=text(im,(W/2,ty-170),'A NOVEL',font(F+'CormorantGaramond[wght].ttf',46,600),CREAM,spacing=14)
    im=text(im,(W/2,ty),'THE LAST',font(F+'PlayfairDisplay[wght].ttf',170,700),CREAM,spacing=10)
    im=text(im,(W/2,ty+190),'BAR',font(F+'PlayfairDisplay[wght].ttf',250,800),GOLD,spacing=34)
    im=rule(im,ty+360)
    im=text(im,(W/2,ty+440),'France, 1918. A soldier sent to fight in someone else’s army.',font(F+'EBGaramond-Italic[wght].ttf',46,400),CREAM)
    im=text(im,(W/2,ty+500),'A nurse who trusts no uniform.',font(F+'EBGaramond-Italic[wght].ttf',46,400),CREAM)
    im=text(im,(W/2,H-190),'EMBER',font(F+'CormorantGaramond[wght].ttf',96,700),CREAM,spacing=40)
    im.convert('RGB').save(D+f'cover-en-{i}.jpg',quality=94)
    # Hebrew
    im=base.copy()
    im=text(im,(W/2,ty-150),'רומן',font(B+'frank-400.ttf',56),CREAM,direction='rtl')
    im=text(im,(W/2,ty+10),'השורה',font(B+'suez.ttf',210),CREAM,direction='rtl')
    im=text(im,(W/2,ty+220),'האחרונה',font(B+'suez.ttf',210),GOLD,direction='rtl')
    im=rule(im,ty+370)
    im=text(im,(W/2,ty+440),'צרפת, 1918. חייל שנשלח להילחם בצבא של מישהו אחר.',font(B+'frank-400.ttf',44),CREAM,direction='rtl')
    im=text(im,(W/2,ty+500),'אחות שלא סומכת על אף מדים.',font(B+'frank-400.ttf',44),CREAM,direction='rtl')
    im=text(im,(W/2,H-190),'אמבר',font(B+'frank-700.ttf',110),CREAM,direction='rtl')
    im.convert('RGB').save(D+f'cover-he-{i}.jpg',quality=94)
print('done')
