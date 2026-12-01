"""새 사무실 배치안 v2. 일의 흐름: 접수(복도 가운데) → 기획(위 가운데) → 개발(위 오른쪽) → 검사·배포(아래 오른쪽). 조사(위 왼쪽)는 기획 옆, 휴게(아래 왼쪽)."""
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/opentype/unifont/unifont.otf',16)
k=4; HALL_Y=113
ROOMS={
 'research':('리서치실',(8,6,84,84),(176,132,96)),
 'planning':('기획실',(96,6,100,84),(226,190,112)),
 'dev':('개발실',(200,6,92,84),(88,108,150)),
 'lounge':('휴게실',(8,129,109,86),(146,180,136)),
 'terminal':('터미널실',(190,129,102,86),(146,150,158)),
}
DOORS={'research':((50,86),(50,HALL_Y)),'planning':((146,86),(146,HALL_Y)),'dev':((246,86),(246,HALL_Y)),'lounge':((113,166),(126,166)),'terminal':((194,166),(172,166))}
SEATS={  # (발 위치, 모니터)
 'research':[((30,72),(22,54)),((70,72),(62,54))],
 'planning':[((112,64),(122,50)),((180,64),(170,50)),((134,80),(136,62)),((158,80),(158,62))],
 'dev':[((212,50),(206,24)),((233,50),(227,24)),((254,50),(248,24)),((275,50),(269,24))],
 'terminal':[((214,210),(206,190)),((276,210),(268,190))],
}
GLOW={'dev':[(206,26,16,6),(227,26,16,6),(248,26,16,6),(269,26,16,6)],'terminal':[(205,191,20,7),(266,191,20,7)]}
RACKS=[(226,135),(244,135),(262,135)]; RACK_W,RACK_H=14,30
LOUNGE=[(40,205),(54,205),(68,205),(80,186),(96,180),(30,176),(112,186),(102,206)]  # 새 그림(소파 아래쪽)에 맞춤
IDLE={'research':(50,80),'planning':(186,82),'dev':(246,74),'lounge':(90,152),'terminal':(246,176)}
RECEPTION=(150,140); MEMO=(122,143,52,34); EXIT=(150,222)
RESIDENT={'search':('research',0),'firecrawl':('research',1),'claude':('planning',0),'studioA':('planning',2),'studioB':('planning',3),'codex':('dev',0),'ci':('terminal',0)}
def draw(marks=False, chars=None):
    im=Image.new('RGBA',(1200,896),(214,204,186,255)); d=ImageDraw.Draw(im)
    R=lambda x0,y0,x1,y1,fill,ol=(70,60,55),w=3: d.rectangle((x0*k,y0*k,x1*k,y1*k),fill=fill,outline=ol,width=w)
    O=lambda x0,y0,x1,y1,fill: d.ellipse((x0*k,y0*k,x1*k,y1*k),fill=fill,outline=(70,60,55),width=3)
    R(0,0,300,224,(214,204,186),(60,50,45),8)
    # 복도 깔개
    R(14,104,286,122,(196,176,150),None,0); R(134,122,166,214,(196,176,150),None,0)
    for key,(lab,(x,y,w,h),c) in ROOMS.items():
        R(x-2,y-2,x+w+2,y+h+2,(120,100,85),(60,50,45),4); R(x,y,x+w,y+h,c,None,0); R(x,y,x+w,y+10,tuple(int(v*.8) for v in c),None,0)
    hall=(196,176,150)
    for key,(ins,out) in DOORS.items():
        x,y=ins
        if key in ('lounge','terminal'): R(min(x,out[0])-1,y-8,max(x,out[0])+1,y+8,hall,None,0)
        else: R(x-8,y,x+8,y+8,hall,None,0)
    R(140,215,160,224,(150,120,90),None,0)
    wood=(150,105,70); dark=(50,50,58); white=(240,240,235); plant=(80,140,80); cushion=(170,200,150)
    # 리서치실: 뒷벽·왼벽 책장, 지구본, 책상 2개(자리 위쪽), 독서 의자
    R(12,8,88,18,wood); R(10,20,18,48,wood); O(74,24,86,36,(120,170,210))
    for (s,m) in SEATS['research']: mx,my=m; R(mx-4,my-2,mx+20,my+10,wood); R(mx+2,my,mx+12,my+5,dark)
    O(40,30,60,44,(170,120,90))
    # 기획실: 긴 회의 테이블, 화이트보드 3, 발표 화면, 메모 게시판
    R(100,8,130,17,white); R(134,8,164,17,(60,70,90)); R(168,8,192,17,white); R(188,24,194,52,(200,170,120))
    R(104,36,190,84,(206,160,80),None,0); R(118,42,174,60,wood)
    for (s,m) in SEATS['planning']: O(s[0]-4,s[1]-8,s[0]+4,s[1]-1,(210,110,60))
    O(98,72,106,80,plant)
    # 개발실: 뒷벽 따라 책상 4개 한 줄(모니터 2대씩), 아래 휴식 소파·화분
    for (s,m) in SEATS['dev']:
        mx,my=m; R(mx-2,my+4,mx+18,my+16,wood); R(mx,my,mx+7,my+6,dark); R(mx+9,my,mx+16,my+6,dark); O(s[0]-4,s[1]-9,s[0]+4,s[1]-2,(40,40,48))
    R(204,68,232,80,(110,120,165)); O(272,70,286,84,plant); R(254,72,268,84,(170,150,110))
    # 휴게실: ㄱ자 소파, 커피 카운터, 러그·탁자, 안락의자, 화분, 창
    R(14,138,64,146,cushion); R(10,138,18,170,cushion); R(24,166,62,190,(170,120,90),None,0); R(32,172,54,184,wood)
    R(74,170,84,182,cushion); R(88,132,112,142,(160,120,90)); R(90,128,98,134,dark); R(30,131,58,135,(180,215,235))
    O(10,204,18,212,plant); O(104,204,112,212,plant); R(80,196,112,212,(206,160,80),None,0)
    # 터미널실: 뒷벽 가운데 랙 3개, 양옆 캐비닛, 아래 책상 2개, 경고등
    for x,y in RACKS:
        R(x-RACK_W/2,y,x+RACK_W/2,y+RACK_H,(35,35,42)); [R(x-4,yy,x+4,yy+1,(90,220,120),None,0) for yy in range(y+4,y+RACK_H-2,5)]
    for (s,m) in SEATS['terminal']: mx,my=m; R(mx-4,my-2,mx+24,my+12,(200,200,205)); R(mx,my,mx+20,my+7,dark)
    R(198,138,212,162,(120,120,128)); R(276,138,288,162,(120,120,128)); O(196,131,202,137,(230,80,70))
    # 접수 카운터(미니엉 뒤), 복도 화분
    R(138,126,162,133,wood); O(10,104,18,112,plant); O(282,104,290,112,plant)
    if chars:
        for cid,(room,i) in RESIDENT.items():
            (sx,sy),_=SEATS[room][i]; put(im,chars[cid],sx,sy)
        put(im,chars['mina'],*RECEPTION)
    if marks:
        for key,ss in SEATS.items():
            for (s,m) in ss: d.ellipse((s[0]*k-8,s[1]*k-8,s[0]*k+8,s[1]*k+8),fill=(255,220,0),outline=(0,0,0),width=2)
        for key,gs in GLOW.items():
            for x,y,w,h in gs: d.rectangle((x*k,y*k,(x+w)*k,(y+h)*k),outline=(0,230,255),width=3)
        for x,y in RACKS: d.rectangle(((x-7)*k,y*k,(x+7)*k,(y+RACK_H)*k),outline=(255,60,200),width=3)
        for key,(a,b) in DOORS.items():
            for p in (a,b): d.rectangle((p[0]*k-7,p[1]*k-7,p[0]*k+7,p[1]*k+7),fill=(80,220,120),outline=(0,0,0),width=2)
        for x,y in LOUNGE: d.ellipse((x*k-7,y*k-7,x*k+7,y*k+7),fill=(255,160,200),outline=(0,0,0),width=2)
        x,y,w,h=MEMO; d.rectangle((x*k,y*k,(x+w)*k,(y+h)*k),outline=(200,80,255),width=3)
        d.ellipse((RECEPTION[0]*k-8,RECEPTION[1]*k-8,RECEPTION[0]*k+8,RECEPTION[1]*k+8),fill=(255,90,40),outline=(0,0,0),width=2)
    if marks or chars:
        for key,(lab,(x,y,w,h),c) in ROOMS.items(): d.text((x*k+8,y*k+6),lab,font=F,fill=(255,255,255),stroke_width=3,stroke_fill=(0,0,0))
    return im
def put(im,spr,x,y):
    h=21*k; s=spr.resize((round(spr.width*h/spr.height),h),Image.LANCZOS); im.alpha_composite(s,(int(x*k-s.width/2),int(y*k-h)))
if __name__=='__main__':
    D='/home/user/minoffia/docs/office-art/sprites/'
    chars={n:Image.open(D+f'{n}-stand.png').convert('RGBA') for n in ['mina','claude','codex','studioA','studioB','search','firecrawl','ci']}
    draw().convert('RGB').save('newlayout.png'); draw(True).convert('RGB').save('newlayout-marks.png')
    p=draw(chars=chars).convert('RGB'); p.save('newlayout-chars.png')
    p.resize((360,269),Image.LANCZOS).resize((720,538),Image.NEAREST).save('newlayout-phone.png')
