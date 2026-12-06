# 튀는 가구(스탠드 책상·기획 테이블)를 줄이고 빈 바닥을 메운 배경 + 줄인 가구 PNG
# 2026-12-06 한 번 적용함(스탠드 책상·기획 테이블 0.8배, 접수 데스크 0.75배·가운데). 지금 office-new.png에 다시 돌리지 말 것: 적용 전 그림(git 이전 판) 기준.
import json, sys, os, importlib.util
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'; OUT=sys.argv[1]; K=float(sys.argv[2]) if len(sys.argv)>2 else .8
os.makedirs(OUT+'/furniture',exist_ok=True)
bg=Image.open(D+'office-new.png').convert('RGB'); p=bg.load()
src=bg.copy(); sp=src.load()
furn=json.load(open(D+'furniture/furniture.json'))
def research_wood(x,y):
    ph=28; row=y//ph; off=(row*97)%160; plank=(x+off)//160
    base=(112,72,46); v=((plank*37+row*53)%7-3)*4
    c=[base[0]+v,base[1]+v*0.7,base[2]+v*0.5]
    if y%ph in (0,1) or (x+off)%160 in (0,1): c=[c[0]*0.62,c[1]*0.6,c[2]*0.6]
    return c
# 나무 밝기 맞추기: 책상 아래 보이는 나무와 비교
ref=[sp[x,y] for x in range(40,90) for y in range(284,294)]
mr=sum(sum(c) for c in ref)/len(ref)/3; mt=sum(sum(research_wood(x,y)) for x in range(40,90) for y in range(284,294))/500/3; kw=mr/mt
def kref(y0,y1):
    r=[sp[x,y] for x in range(34,90) for y in range(y0,y1)]; m=sum(sum(c) for c in r)/len(r)/3
    tt=sum(sum(research_wood(x,y)) for x in range(34,90) for y in range(y0,y1))/len(r)/3; return m/tt
kw_top=kref(166,178); kw_bot=kref(284,294)
def fill_box(b, rug_from, rug_x0):
    x0,y0,x1,y1=b
    for y in range(y0,y1):
        for x in range(x0,x1):
            if x>=rug_x0 and rug_x0>0 and x<rug_x0+10 and y<182:
                c=research_wood(x,y); p[x,y]=tuple(max(0,min(255,int(v*kw_top))) for v in c)
            elif x>=rug_x0 and rug_x0>0 and x<rug_x0+10 and y<283:  # 카펫 왼쪽 테두리: 책상 아래 보이는 테두리를 세로로 복사
                p[x,y]=sp[x,286+(y-286)%30]
            elif x>=rug_x0:  # 카펫: 같은 줄 안쪽의 평균색(가로 테두리는 유지, 세로 줄무늬 없음)
                a,w=rug_from; row=[sp[xx,y] for xx in range(a,a+w)]
                m=tuple(sorted(c[i] for c in row)[len(row)//2] for i in range(3))
                n=((x*13+y*7)%5-2); p[x,y]=tuple(max(0,min(255,m[i]+n)) for i in range(3))
            else:
                c=research_wood(x,y); k=kw_top+(kw_bot-kw_top)*max(0,min(1,(y-178)/(284-178)))
                p[x,y]=tuple(max(0,min(255,int(v*k))) for v in c)
def cut_lamp(x,y,w,h):
    # 저장된 오림이 앞판·다리가 빠져 있어서 원래 배경에서 다시 오린다
    im=src.crop((x,y,x+w,y+h)).convert('RGBA'); q=im.load()
    solid=[(31,200,170,246),(31,246,42,281),(158,246,170,281)]
    loose=[(31,180,80,246),(106,180,153,218)]
    for yy in range(h):
        for xx in range(w):
            X,Y=x+xx,y+yy; r,g,b=sp[X,Y][:3]
            if any(a<=X<c and bb<=Y<d for a,bb,c,d in solid): continue
            keep=False
            if any(a<=X<c and bb<=Y<d for a,bb,c,d in loose):
                if X<96:
                    wd=[v*kw for v in research_wood(X,Y)]; keep=abs(r-wd[0])+abs(g-wd[1])+abs(b-wd[2])>70
                else: keep=not (g>r-8)
            if not keep: q[xx,yy]=(0,0,0,0)
    return im
RECEPTION_CX=612; RECEPTION_BASE=594
new=[]
for f in furn:
    if f['id']=='reception':
        x,y,w,h=[round(f[k]*4) for k in ('x','y','w','h')]
        for yy in range(y-14,y+h+3):     # 복도 마루: 왼쪽 두 판(42.5px)을 반복(위로 삐져나온 화분 잎까지)
            for xx in range(x-2 if yy>=y-2 else 680,740):
                p[xx,yy]=sp[495+int(round((xx-495)%42.5))%43 if False else 495+int(((xx-495)%42.5)),yy]
        im=Image.open(D+"furniture/reception.png").convert('RGBA'); im=im.crop((0,0,w-6,h)); w=w-6; KR=.75  # 오른쪽 벽 조각 빼기
        q=im.load()
        for yy in range(im.height):   # 오림에 딸려 온 복도 마루(크림색) 빼기
            for xx in range(im.width):
                r,g,b,a=q[xx,yy]
                if a and r>195 and g>170 and r-b>35: q[xx,yy]=(0,0,0,0)
        nw,nh=round(w*KR),round(h*KR); s=im.resize((nw,nh),Image.LANCZOS)
        s.putalpha(s.getchannel('A').point(lambda v:255 if v>=110 else 0))
        cx=RECEPTION_CX; nx=round(cx-nw/2); nbase=RECEPTION_BASE; ny=nbase-nh
        s.save(OUT+"/furniture/reception.png"); g=dict(f); g.update(x=nx/4,y=ny/4,w=nw/4,h=nh/4,base=nbase/4); new.append(g)
        bg.paste(s,(nx,ny),s); continue
    if f['id'] not in ('research-lamp-desk','planning-table'): new.append(f); continue
    x,y,w,h=[round(f[k]*4) for k in ('x','y','w','h')]; base=f['base']*4
    if f['id']=='research-lamp-desk': fill_box((x-2,y-2,x+w+2,y+h+2),(173,14),92)
    else: fill_box((x-3,y-3,x+w+3,y+h+10),(436,30),0)
    if f['id']=='research-lamp-desk': im=cut_lamp(x,y,w,h)
    else: im=Image.open(D+f"furniture/{f['id']}.png").convert('RGBA')
    nw,nh=round(w*K),round(h*K); s=im.resize((nw,nh),Image.LANCZOS)
    a=s.getchannel('A').point(lambda v:255 if v>=110 else 0); s.putalpha(a)
    cx=x+w/2; nx=round(cx-nw/2); ny=round(base-(base-y-h)*K-nh)  # 바닥선 기준으로 줄임
    s.save(OUT+f"/furniture/{f['id']}.png")
    g=dict(f); g.update(x=nx/4,y=ny/4,w=nw/4,h=nh/4); new.append(g)
    bg.paste(s,(nx,ny),s)
bg.save(OUT+'/office-new.png'); json.dump(new,open(OUT+'/furniture/furniture.json','w'),ensure_ascii=False,indent=1)
for f in furn:
    if f['id'] not in ('research-lamp-desk','planning-table','reception'):
        Image.open(D+f"furniture/{f['id']}.png").save(OUT+f"/furniture/{f['id']}.png")
