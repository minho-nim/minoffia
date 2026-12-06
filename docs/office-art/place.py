import json, os, sys
# 사무실에 캐릭터 세워 보기: python3 place.py 8명.png 전체.png (키 92px, 가구 바닥선으로 겹침)
from PIL import Image, ImageDraw, ImageEnhance
D=os.path.dirname(os.path.abspath(__file__))+'/'
def path(n):
    for d in ('sprites','skins','spare'):
        f=f'{D}{d}/{n}-stand.png'
        if os.path.exists(f): return f
bg=Image.open(D+'office-new.png').convert('RGBA')
bg=ImageEnhance.Contrast(ImageEnhance.Color(bg).enhance(.85)).enhance(.92)
furn=json.load(open(D+'furniture/furniture.json'))
WORK=[('search',97,310),('firecrawl',296,310),('studioA',585,184),('studioB',665,184),('codex',962,208),('claude',1047,208),('ci',865,750),('mina',612,545)]
SPARE=[('oldmino',332,672),('game1',395,735),('game11',312,758),('game7',170,478),('game6',420,478),('game10',1000,478)]
def render(people,out):
    im=bg.copy(); layers=[]
    for f in furn:
        fp=D+f"furniture/{f['id']}.png"
        if os.path.exists(fp): layers.append((f['base']*4,'f',Image.open(fp).convert('RGBA'),(round(f['x']*4),round(f['y']*4))))
    for n,x,y in people:
        c=Image.open(path(n)).convert('RGBA'); k=92/c.height
        c=c.resize((round(c.width*k),92),Image.LANCZOS)
        sh=Image.new('RGBA',(60,16),(0,0,0,0)); ImageDraw.Draw(sh).ellipse((0,0,59,15),fill=(40,25,30,70))
        layers.append((y,'c',(sh,c),(x,y)))
    for base,kind,obj,pos in sorted(layers,key=lambda t:t[0]):
        if kind=='f':
            if obj.size!=(0,0): im.alpha_composite(obj.resize((round(obj.width*(1 if obj.width>200 else 1)),obj.height)) if False else obj,pos)
        else:
            sh,c=obj; x,y=pos; im.alpha_composite(sh,(x-30,y-9)); im.alpha_composite(c,(x-c.width//2,y-c.height))
    im.save(out)
render(WORK,sys.argv[1]); render(WORK+SPARE,sys.argv[2])
