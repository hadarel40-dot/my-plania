# group segments into regions >=2.4s, alternate zoom 1.0/1.12 anchored on face
d=[float(l.split()[1])-float(l.split()[0]) for l in open('iv4.txt')]
reg=[];acc=0;start=0
for i,x in enumerate(d):
    acc+=x
    if acc>=2.4 or i==len(d)-1: reg.append((start,i));start=i+1;acc=0
lines=[]
for k,(a,b) in enumerate(reg):
    z=[1.0,1.12,1.0,1.06][k%4]
    for i in range(a,b+1): lines.append((i,z))
open('zoom.txt','w').write('\n'.join(f"{i} {z}" for i,z in lines))
print(len(reg),'regions')
