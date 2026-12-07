# 터미널실 새 소품(의자·케이블 뭉치·경광등)을 직접 그리는 스크립트.
# 운영 배경(인스타 출처) 픽셀은 쓰지 않음(2026-12-07 소유자). 사용: python3 draw_items.py <결과 폴더/>
import os, sys
from PIL import Image
SC=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))+'/new-items/'
O=(32,24,30,255); T=(0,0,0,0)
def grid(rows,pal):
    h=len(rows); w=max(len(r) for r in rows)
    im=Image.new('RGBA',(w,h),T); p=im.load()
    for y,r in enumerate(rows):
        for x,ch in enumerate(r):
            if ch!='.': p[x,y]=pal[ch]
    return im.resize((w*2,h*2),Image.NEAREST)
# 1) 사무 의자(뒤에서 본 모습, 책상 쪽을 봄)
chair=grid([
"...oooooooooo...",
"..oHHHHHHHHHHo..",
".oHmmmmmmmmmmdo.",
".oHmmmmmmmmmmdo.",
".oHmmmmmmmmmmdo.",
".oHmmmmmmmmmmdo.",
".oHmmmmmmmmmmdo.",
".odddddddddddddo",
"..oooooooooooo..",
"......oddo......",
"..oooooooooooo..",
".oammmmmmmmmmao.",
".oaddddddddddao.",
"..oooooooooooo..",
"......oddo......",
"..o..oddddo..o..",
".ooooo.oo.ooooo.",
".o.....oo.....o.",
],{'o':O,'H':(118,124,140,255),'m':(70,74,88,255),'d':(48,50,62,255),'a':(92,96,110,255)})
chair.save(SC+'chair.png')
# 2) 바닥 케이블 뭉치(위에서 본 고리)
coil=grid([
"......oooooooooo......",
"....ookkkkkkkkkkoo....",
"..ookkhkkkkkkkkhkkoo..",
".okkooooooooooooookko.",
"okkoo....oooo....ookko",
"okko...oo....oo...okko",
"okko...oo....oo...okko",
"okkoo....oooo....ookko",
".okkooooooooooooookko.",
"..ookkkkkkkkkkkkkkoo..",
"....ookkkkkkkkkkookkoo",
"......oooooooooo..ookk",
"....................oo",
],{'o':(20,20,26,255),'k':(52,54,62,255),'h':(110,114,124,255)})
coil.save(SC+'coil.png')
# 3) 빨간 경광등(벽에 붙은 받침 + 둥근 등)
alarm=grid([
"...oooo...",
"..orrRRo..",
".orWrrRRo.",
".orWrrrRo.",
".orrrrrRo.",
".oRRRRRRo.",
"oggggggggo",
"oGGGGGGGGo",
".oooooooo.",
],{'o':O,'r':(214,46,44,255),'R':(150,24,28,255),'W':(255,170,160,255),'g':(150,154,164,255),'G':(104,108,118,255)})
alarm.save(SC+'alarm.png')
# 의자 크게(3배)
c1=Image.open(SC+'chair.png'); c1=c1.resize((c1.width//2*3,c1.height//2*3),Image.NEAREST); c1.save(SC+'chair.png')
# 케이블 뭉치: 겹친 고리 여러 개
from PIL import ImageDraw
W,H=56,32
co=Image.new('RGBA',(W*4,H*4),T); d=ImageDraw.Draw(co)
for i,(dx,dy) in enumerate([(0,0),(6,3),(12,1),(4,6),(10,5)]):
    box=(8+dx*4,6+dy*4,8+dx*4+150,6+dy*4+84)
    d.ellipse(box,outline=(20,20,26,255),width=22)
    d.ellipse((box[0]+5,box[1]+5,box[2]-5,box[3]-5),outline=(60,62,72,255),width=10)
    d.arc((box[0]+6,box[1]+6,box[2]-6,box[3]-6),200,260,fill=(120,124,136,255),width=4)
d.line((190,90,215,118),fill=(20,20,26,255),width=14); d.line((192,92,213,116),fill=(60,62,72,255),width=6)
co=co.resize((W,H),Image.NEAREST); co.save(SC+'coil.png')
