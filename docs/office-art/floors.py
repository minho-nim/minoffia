from PIL import Image, ImageFilter
from collections import deque
import random, math
im=Image.open('office-mix3.png').convert('RGB'); W,H=im.size
sm=im.filter(ImageFilter.GaussianBlur(1.2)); sp=sm.load(); ip=im.load()
ROOMS={  # 방 안쪽 범위, 바닥 씨앗, 허용 차이
 'research':((28,22,372,364),[(200,352),(365,300),(368,200)],34),
 'planning':((381,22,787,364),[(400,200),(770,300),(420,340),(760,180)],34),
 'dev':((797,22,1168,364),[(850,200),(1100,250),(960,330),(860,330)],30),
 'lounge':((28,514,470,864),[(400,690),(330,700),(200,655),(450,840),(130,650)],26),
 'terminal':((758,514,1171,864),[(950,700),(1150,700),(880,860),(1050,690)],46),
}
def fill(room):
    (x0,y0,x1,y1),seeds,T=ROOMS[room]
    ref=[sp[s] for s in seeds]; mean=tuple(sum(c[i] for c in ref)/len(ref) for i in range(3))
    seen=set(); q=deque(seeds)
    for s in seeds: seen.add(s)
    while q:
        x,y=q.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny=x+dx,y+dy
            if x0<=nx<x1 and y0<=ny<y1 and (nx,ny) not in seen:
                p=sp[nx,ny]
                if sum(abs(p[i]-mean[i]) for i in range(3))<T*1.6 and sum(abs(p[i]-sp[x,y][i]) for i in range(3))<T:
                    seen.add((nx,ny)); q.append((nx,ny))
    return seen,mean
random.seed(3)
def tex(room,x,y):
    if room=='research':   # 짙은 원목 판자(가로)
        ph=28; row=y//ph; off=(row*97)%160; plank=(x+off)//160
        base=(112,72,46); v=((plank*37+row*53)%7-3)*4
        c=[base[0]+v,base[1]+v*0.7,base[2]+v*0.5]
        if y%ph in (0,1) or (x+off)%160 in (0,1): c=[c[0]*0.62,c[1]*0.6,c[2]*0.6]
        if (x*7+y*3)%23==0: c=[c[0]*0.9,c[1]*0.9,c[2]*0.9]
        return c
    if room=='planning':   # 따뜻한 노란 마루
        ph=24; row=y//ph; off=(row*71)%140; plank=(x+off)//140
        base=(226,184,108); v=((plank*31+row*17)%5-2)*5
        c=[base[0]+v,base[1]+v,base[2]+v*0.6]
        if y%ph==0 or (x+off)%140==0: c=[c[0]*0.8,c[1]*0.78,c[2]*0.75]
        return c
    if room=='dev':        # 파란 체크 카펫 타일
        t=36; a=((x//t)+(y//t))%2
        c=[46,62,104] if a else [58,78,128]
        if x%t==0 or y%t==0: c=[c[0]*0.82,c[1]*0.82,c[2]*0.85]
        if (x*13+y*7)%11==0: c=[c[0]*1.06,c[1]*1.06,c[2]*1.06]
        return c
    if room=='terminal':   # 회색 금속 판 + 리벳
        t=56; lx,ly=x%t,y%t
        c=[126,132,140]
        if lx<2 or ly<2: c=[92,98,106]
        elif lx in (6,7) and ly in (6,7) or lx in (t-7,t-6) and ly in (6,7) or lx in (6,7) and ly in (t-7,t-6) or lx in (t-7,t-6) and ly in (t-7,t-6): c=[168,172,178]
        elif (lx+ly)%9==0: c=[132,138,146]
        return c
    if room=='lounge':     # 연두 타일
        t=44; lx,ly=x%t,y%t
        c=[150,184,134] if ((x//t)+(y//t))%2 else [158,192,142]
        if lx==0 or ly==0: c=[124,156,112]
        return c
out=im.copy(); op=out.load()
for room in ROOMS:
    pts,mean=fill(room); ml=sum(mean)/3
    print(room,len(pts))
    for (x,y) in pts:
        t=tex(room,x,y); l=sum(ip[x,y])/3
        k=max(0.6,min(1.45,l/ml))  # 원래 그늘·빛 유지
        op[x,y]=tuple(max(0,min(255,int(t[i]*k))) for i in range(3))
out.save('office-floors.png')
