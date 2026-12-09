# Cover-style scene reels: strong quotes over painted scenes -> book -> Coming soon to Emberbookd
import sys
exec(open('/home/user/my-plania/content/ember-reels/make.py').read().split('\nwhich=')[0])
OUT='/home/user/my-plania/content/ember-reels/'
BG='/home/user/my-plania/content/ember-reels/backgrounds/'
PEACH=(255,178,130)
_cache={}
def bgimg(n):
    if n not in _cache: _cache[n]=Image.open(BG+n+'.jpg').convert('RGB')
    return _cache[n]
GRAD=Image.new('RGBA',(W,H),(0,0,0,0))
_g=ImageDraw.Draw(GRAD)
for y in range(H):
    d=abs(y-900)/900; a=int(185*max(0,1-d*1.15)); _g.line([(0,y),(W,y)],fill=(15,9,5,a))
def kb(n,t,dur,dirn=1):
    p=t/dur; z=1.0+0.09*p
    src=bgimg(n); w,h=int(W*z),int(H*z); im=src.resize((w,h),Image.BILINEAR)
    ox=int((w-W)*(0.5+0.4*dirn*(p-0.5))); oy=int((h-H)*0.5)
    return im.crop((ox,oy,ox+W,oy+H)).convert('RGBA')
def scene(n,lines,dur,dirn=1,first=False,size=92,who=None):
    def f(t):
        img=kb(n,t,dur,dirn); img.alpha_composite(GRAD)
        dd=ImageDraw.Draw(img); s=size
        while max(dd.textlength(l,font=font(s,italic=True)) for l in lines)>820: s-=2
        lh=int(s*1.22); y=900-lh*len(lines)//2
        for i,l in enumerate(lines):
            a=1.0 if (first and i==0) else ease((t-0.15-i*0.45)/0.3)
            text_block(img,l,font(s,italic=True),y,CREAM,a,maxw=2000); y+=lh
        if who: text_block(img,who,font(44,True),y+30,PEACH,ease((t-0.6)/0.3),track=2)
        return img
    return dur,f
def coverscene(n,src,l1,l2,dur=2.8):
    def f(t):
        img=kb(n,t,dur); img=img.filter(ImageFilter.GaussianBlur(10)); img=ImageEnhance.Brightness(img.convert('RGB')).enhance(0.55).convert('RGBA')
        e=ease(t/0.5); c=card(src,int(860+40*t/dur)); c.putalpha(c.getchannel('A').point(lambda p:int(p*e)))
        img.alpha_composite(c,(CX-c.width//2,250+int((1-e)*60)))
        y=text_block(img,l1,font(60,True),1210,CREAM,ease((t-0.5)/0.4))
        text_block(img,l2,font(54,italic=True),y+8,PEACH,ease((t-0.8)/0.4))
        return img
    return dur,f
def endscene(src,dur=3.0):
    def f(t):
        img=Image.new('RGBA',(W,H),CREAM+(255,))
        c=card(src,640); img.alpha_composite(c,(CX-c.width//2,830))
        ember_mark(img,400,ease(t/0.4))
        text_block(img,'COMING SOON TO',font(46,True),470,TERRA,ease(t/0.4),shadow=False,track=8)
        text_block(img,'Emberbookd',font(112,True),540,DARK,ease((t-0.2)/0.4),shadow=False)
        text_block(img,'Chapter one free.',font(58,italic=True),720,TXT,ease((t-0.6)/0.4),shadow=False)
        return img
    return dur,f
def seq(parts):
    def f(t):
        s=0
        for d,fn in parts:
            if t<s+d: return fn(t-s)
            s+=d
        return parts[-1][1](parts[-1][0]-0.001)
    return f,sum(d for d,_ in parts)
REELS={
 '5':('reel5-dihi-everyone-you-love',[
    scene('bridge',['Everyone who gets close','to you dies.'],2.8,first=True),
    scene('porch',['Everyone you love.'],2.2,-1),
    scene('diner-int',['She won’t be next.'],2.4),
    coverscene('bridge',DI,'A small town. A long fog.','Four minutes nobody talks about.'),
    endscene(DI)]),
 '6':('reel6-dihi-too-much',[
    scene('diner-int',['He said it happened','because I’m too much.'],2.8,first=True),
    scene('diner-ext',['A man who tells a woman','she’s too much','means he’s too little.'],3.4,-1),
    scene('porch',['And he knows it.','And he’s afraid','she’ll find out.'],3.2),
    coverscene('diner-ext',DI,'A small town. A long fog.','Four minutes nobody talks about.'),
    endscene(DI)]),
 '7':('reel7-flowers-song-about-you',[
    scene('mic',['I’ll never be able','to sing it.'],2.6,first=True),
    scene('mic',['Not on television.','Not anywhere.'],2.4,-1),
    scene('boy',['It’s a song against the war.'],2.4),
    scene('girl',['It’s a song about you.'],2.6,-1),
    coverscene('boy',FB,'Hollywood, 1960s.','A love they were never allowed.'),
    endscene(FB)]),
 '8':('reel8-flowers-who',[
    scene('girl',['I can’t do it anymore, Eli.'],2.4,first=True),
    scene('boy',['“Who,” he said quietly.'],2.0,-1),
    scene('girl',['“Nobody.”'],1.6),
    scene('boy',['“Vivi. Who.”'],1.8,-1),
    scene('girl',['“Me.”'],2.2,-1),
    coverscene('arch',FB,'Hollywood, 1960s.','A love they were never allowed.'),
    endscene(FB)]),
}
for k in (sys.argv[1:] or REELS):
    name,parts=REELS[k]; fn,d=seq(parts); render(name,d,fn)
