import re, zipfile, glob, os, uuid, datetime, sys
S='/tmp/claude-0/s/982989681100/scratchpad/'
lang=sys.argv[1] if len(sys.argv)>1 else 'he'
cfg={
 'he':dict(title='אל תזמיני אותו פנימה',author='אמבר',dir='rtl',parts=S+'v2/[0-9][0-9].html',
   cover='/home/user/my-plania/books/dont-invite-him-in/store/covers/5-real-he.jpg',
   epi='יש דברים שאתה עושה פעם אחת,<br/>ואחר כך אתה חי בתוכם כל החיים.',
   copy='<p>אל תזמיני אותו פנימה</p><p>© 2026 אמבר. כל הזכויות שמורות.</p><p>אין להעתיק, לשכפל, להפיץ או לשדר חלק כלשהו מספר זה, בכל אמצעי, ללא אישור בכתב מבעלת הזכויות.</p><p>זוהי יצירה בדיונית. הדמויות והאירועים הם פרי דמיונה של המחברת. כל דמיון לאנשים אמיתיים, חיים או מתים, מקרי בהחלט. המקומות אמיתיים; מה שקרה בהם — לא.</p>',
   toc='תוכן העניינים',copyt='זכויות יוצרים',cov='כריכה',titlep='שער',
   font=('Frank','/home/user/my-plania/books/dont-invite-him-in/frank-400.ttf','/home/user/my-plania/books/dont-invite-him-in/frank-700.ttf'),
   out='/home/user/my-plania/books/dont-invite-him-in/store/Al-Tazmini-Oto-Pnima-HE.epub'),
 'en':dict(title='Don’t Invite Him In',author='Ember',dir='ltr',parts=S+'en/[0-9][0-9].html',
   cover='/home/user/my-plania/books/dont-invite-him-in/store/covers/5-real-en.jpg',
   epi='There are things you do once,<br/>and then you live inside them for the rest of your life.',
   copy='<p>Don’t Invite Him In</p><p>© 2026 Ember. All rights reserved.</p><p>No part of this book may be reproduced, distributed, or transmitted in any form or by any means without prior written permission of the copyright holder.</p><p>This is a work of fiction. Names, characters, and incidents are products of the author’s imagination. Any resemblance to actual persons, living or dead, is entirely coincidental. The places are real; what happened in them is not.</p>',
   toc='Contents',copyt='Copyright',cov='Cover',titlep='Title Page',
   font=('Corm',S+'cover/CormorantGaramond[wght].ttf',None),
   out='/home/user/my-plania/books/dont-invite-him-in/store/Dont-Invite-Him-In.epub'),
}[lang]
L=lang; D=cfg['dir']
css=f'''@font-face{{font-family:"BookFont";src:url(../fonts/f400.ttf);font-weight:normal}}
{'@font-face{font-family:"BookFont";src:url(../fonts/f700.ttf);font-weight:bold}' if cfg['font'][2] else ''}
body{{font-family:"BookFont",serif;line-height:1.6;margin:0 4%;font-variant-ligatures:none;font-feature-settings:"liga" 0,"clig" 0,"dlig" 0}}
p{{margin:0;text-indent:1.4em;text-align:justify}}
p.first{{text-indent:0}}
.num{{text-align:center;font-size:.8em;letter-spacing:.3em;color:#8a7a5e;margin-top:3em}}
h1,h2{{text-align:center;font-weight:bold;font-size:1.6em;margin:.4em 0 .2em}}
.when{{text-align:center;font-size:.85em;color:#777;font-style:italic;margin-bottom:2.5em}}
.brk{{text-align:center;margin:1.2em 0;color:#8a7a5e;letter-spacing:.5em}}
.note{{text-indent:0;text-align:center;font-style:italic;margin:1em 1.5em}}
.fin{{text-align:center;font-size:1.3em;letter-spacing:.3em;margin-top:2.5em}}
.center p{{text-indent:0;text-align:center}}
.tp{{text-align:center;margin-top:30%}}
.tp h1{{font-size:2.2em}}
.tp .au{{margin-top:2em;font-size:1.3em;letter-spacing:.2em}}
.epi{{text-align:center;margin-top:35%;font-style:italic}}
.epi p{{text-indent:0;text-align:center}}
.copy{{margin-top:40%;font-size:.8em}}
.copy p{{text-indent:0;text-align:center;margin-bottom:.8em}}
img.cover{{display:block;max-width:100%;max-height:100%;margin:0 auto}}
nav ol{{list-style:none;padding:0}} nav li{{margin:.4em 0}}
'''
def page(title,body,cls=''):
    return f'''<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="{L}" lang="{L}" dir="{D}">
<head><meta charset="utf-8"/><title>{title}</title><link rel="stylesheet" type="text/css" href="../css/book.css"/></head>
<body{' class="'+cls+'"' if cls else ''}>
{body}
</body></html>'''
files={}; spine=[]; toc=[]
files['OEBPS/text/cover.xhtml']=page(cfg['cov'],f'<div style="text-align:center"><img class="cover" src="../images/cover.jpg" alt="{cfg["title"]}"/></div>'); spine.append(('cover','text/cover.xhtml'))
files['OEBPS/text/title.xhtml']=page(cfg['titlep'],f'<div class="tp"><h1>{cfg["title"]}</h1><div class="au">{cfg["author"]}</div></div>'); spine.append(('title','text/title.xhtml'))
files['OEBPS/text/copyright.xhtml']=page(cfg['copyt'],f'<div class="copy">{cfg["copy"]}</div>'); spine.append(('copyright','text/copyright.xhtml'))
files['OEBPS/text/epigraph.xhtml']=page(cfg['title'],'<div class="epi"><p>'+cfg['epi']+'</p></div>'); spine.append(('epigraph','text/epigraph.xhtml'))
n=0
for f in sorted(glob.glob(cfg['parts'])):
    src=open(f).read()
    for sec in re.findall(r'<section class="chapter">(.*?)</section>',src,re.S):
        n+=1
        sec=sec.replace('<br>','<br/>')
        sec=re.sub(r'<h2>(.*?)</h2>',r'<h2>\1</h2>',sec)
        num=re.search(r'<div class="num">(.*?)</div>',sec).group(1)
        h=re.search(r'<h2>(.*?)</h2>',sec).group(1)
        name=f'text/ch{n:02d}.xhtml'
        files['OEBPS/'+name]=page(h,f'<section epub:type="chapter">{sec}</section>')
        spine.append((f'ch{n:02d}',name)); toc.append((f'{num} · {h}',name))
nav='<nav epub:type="toc" id="toc"><h1>'+cfg['toc']+'</h1><ol>'+''.join(f'<li><a href="{h}">{t}</a></li>' for t,h in [(cfg['titlep'],'text/title.xhtml')]+toc)+'</ol></nav>'
nav=nav.replace('href="text/','href="')
files['OEBPS/text/nav.xhtml']=page(cfg['toc'],nav)
files['OEBPS/css/book.css']=css
uid='urn:uuid:'+str(uuid.uuid5(uuid.NAMESPACE_URL,'ember/'+cfg['title']))
mod=datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
man=['<item id="nav" href="text/nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>','<item id="css" href="css/book.css" media-type="text/css"/>',
     '<item id="coverimg" href="images/cover.jpg" media-type="image/jpeg" properties="cover-image"/>','<item id="f400" href="fonts/f400.ttf" media-type="font/ttf"/>']
if cfg['font'][2]: man.append('<item id="f700" href="fonts/f700.ttf" media-type="font/ttf"/>')
for i,h in spine: man.append(f'<item id="{i}" href="{h}" media-type="application/xhtml+xml"/>')
opf=f'''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="{L}" dir="{D}">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">{uid}</dc:identifier>
<dc:title>{cfg['title']}</dc:title>
<dc:creator>{cfg['author']}</dc:creator>
<dc:language>{L}</dc:language>
<dc:publisher>{cfg['author']}</dc:publisher>
<dc:date>2026</dc:date>
<dc:rights>© 2026 {cfg['author']}</dc:rights>
<meta property="dcterms:modified">{mod}</meta>
<meta name="cover" content="coverimg"/>
</metadata>
<manifest>
{chr(10).join(man)}
</manifest>
<spine page-progression-direction="{D}">
{chr(10).join(f'<itemref idref="{i}"/>' for i,h in spine)}
</spine>
<guide><reference type="cover" title="Cover" href="text/cover.xhtml"/></guide>
</package>'''
files['OEBPS/content.opf']=opf
files['META-INF/container.xml']='<?xml version="1.0"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
os.makedirs(os.path.dirname(cfg['out']),exist_ok=True)
with zipfile.ZipFile(cfg['out'],'w') as z:
    z.writestr(zipfile.ZipInfo('mimetype'),'application/epub+zip',compress_type=zipfile.ZIP_STORED)
    for k,v in files.items(): z.writestr(k,v,compress_type=zipfile.ZIP_DEFLATED)
    z.write(cfg['cover'],'OEBPS/images/cover.jpg',compress_type=zipfile.ZIP_DEFLATED)
    z.write(cfg['font'][1],'OEBPS/fonts/f400.ttf',compress_type=zipfile.ZIP_DEFLATED)
    if cfg['font'][2]: z.write(cfg['font'][2],'OEBPS/fonts/f700.ttf',compress_type=zipfile.ZIP_DEFLATED)
print(cfg['out'],n,'chapters',os.path.getsize(cfg['out']))
