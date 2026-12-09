import sys
src=open('/home/user/my-plania/content/ember-reels/make.py').read().split('\nwhich=')[0]
exec(src)
OUT="/home/user/my-plania/content/ember-reels/"
PEACH=(255,178,130)
def qcard(t,bg,quote,who,qsize=90):
    img=cover_bg(bg,1.10+0.04*t,dark=0.66,blur=14,oy=0.6); img.alpha_composite(VIG)
    a=ease(t/0.35)
    text_block(img,'“',font(200,True),430,TERRA,a,shadow=False)
    dd=ImageDraw.Draw(img)
    while max(dd.textlength(l,font=font(qsize,italic=True)) for l in quote.split('\n'))>800: qsize-=2
    y=text_block(img,quote,font(qsize,italic=True),620,CREAM,a,spacing=1.2)
    text_block(img,'— '+who,font(46,True),y+50,PEACH,ease((t-0.4)/0.35),track=2)
    return img
def coverreveal(t,src,line1,line2,genre):
    img=Image.new('RGBA',(W,H),DARK+(255,))
    e=ease(t/0.6); h=int(820+40*t/2.6)
    c=card(src,h); c.putalpha(c.getchannel('A').point(lambda p:int(p*e)))
    img.alpha_composite(c,(CX-c.width//2,300+int((1-e)*60)))
    y=text_block(img,line1,font(58,True),1200,CREAM,ease((t-0.5)/0.4))
    text_block(img,line2,font(52,italic=True),y+10,PEACH,ease((t-0.8)/0.4))
    return img
def endcard(t,src,title):
    img=Image.new('RGBA',(W,H),CREAM+(255,))
    c=card(src,640); img.alpha_composite(c,(CX-c.width//2,830))
    ember_mark(img,400,ease(t/0.4))
    text_block(img,'COMING SOON TO',font(46,True),470,TERRA,ease(t/0.4),shadow=False,track=8)
    text_block(img,'Emberbookd',font(112,True),540,DARK,ease((t-0.2)/0.4),shadow=False)
    text_block(img,'Chapter one free.',font(58,italic=True),720,TXT,ease((t-0.6)/0.4),shadow=False)
    return img
def seq(parts):
    def f(t):
        s=0
        for d,fn in parts:
            if t<s+d: return fn(t-s)
            s+=d
        return parts[-1][1](parts[-1][0]-0.001)
    return f,sum(d for d,_ in parts)
DIq=[('Water. No ice.\nThat’s all they serve me here.','JUDE MARLOWE'),
     ('I always behave, Marcus.\nThat’s what scares everybody.','JUDE MARLOWE'),
     ('There are things you do once,\nand then you live inside them\nfor the rest of your life.','DON’T INVITE HIM IN')]
FBq=[('Ask me when it happens.','VIVIAN LYNN'),
     ('I’m not your enemy, Vivian.\nI’m the only one in this town\nwho’s been on your side.','TEDDY VANCE'),
     ('So you’ll never have to\nask anyone.','FLOWERS IN THE BARREL')]
r3,d3=seq([(2.6,lambda t:qcard(t,DI,*DIq[0])),(2.8,lambda t:qcard(t,DI,*DIq[1])),(3.4,lambda t:qcard(t,DI,*DIq[2],qsize=80)),
          (2.6,lambda t:coverreveal(t,DI,'A small town. A long fog.','Four minutes nobody talks about.','')),(2.8,lambda t:endcard(t,DI,''))])
r4,d4=seq([(2.4,lambda t:qcard(t,FB,*FBq[0])),(3.4,lambda t:qcard(t,FB,*FBq[1],qsize=80)),(2.8,lambda t:qcard(t,FB,*FBq[2])),
          (2.6,lambda t:coverreveal(t,FB,'Hollywood, 1960s.','A love they were never allowed.','')),(2.8,lambda t:endcard(t,FB,''))])
w=sys.argv[1:] or ['3','4']
if '3' in w: render('reel3-dont-invite-him-in-quotes',d3,r3)
if '4' in w: render('reel4-flowers-quotes',d4,r4)
