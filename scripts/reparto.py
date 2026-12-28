"""Arte original CC0 de Escudo del Caribe. Atlas por identidad, sin servicios externos."""
import math,json,subprocess
from PIL import Image, ImageDraw
from pathlib import Path
cast=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {FAMILIES} from "./src/data.js";console.log(JSON.stringify(FAMILIES.flatMap(f=>f.generations.flat())))']))
out=Path('public/assets')
ink='#211322'
palette=['#f3dfb3','#d33631','#4695ad','#238574','#dc9046','#634572','#f8efde','#294775','#932545']
def paint(i,direction,pose):
    im=Image.new('RGBA',(56,56))
    g=ImageDraw.Draw(im)
    walk=1<=pose<=6
    arm=pose>=7
    stride=round(6*math.sin(pose*math.pi/3)) if walk else 0
    x=28+(2 if arm else 0)
    y=14+(pose%2 if walk else 0)+(3 if arm else 0)
    face=direction!=2
    side=direction==1
    look=cast[i].get('look','short')
    skirt=i in [1,3,5,7,8,9,11,13,15,17,18,20,22,24,26,28,31,33,35]
    skin=['#9d482b','#bf6237','#dd8650','#eaa469'][i%4]
    shirt=palette[(i+i//3)%len(palette)]
    if i in (0,2,10,19,27,28):shirt='#fff1cf'
    pants=palette[(i+6)%9] if skirt else '#294061'
    if i==27:pants='#f3dab3'
    if i==29:shirt='#19203a'
    hair=['#261722','#3a201e','#1a1219','#50271a'][i%4]
    def oval(a,b,w,h,c,edge=ink):
        g.ellipse((x+a-w,y+b-h,x+a+w,y+b+h),c,edge)
    def line(points,c,w=1):
        g.line([(x+a,y+b) for a,b in points],c,w,joint='curve')
    def poly(points,c):
        g.polygon([(x+a,y+b) for a,b in points],c,ink)
    for s in [-1,1]:
        foot=s*(4+stride) if side else s*(4+abs(stride)//2)
        end=47-y-(3 if s*stride<0 else 0)
        path=[(s*3,18),(s*4+stride//2,24),(foot,end)]
        line(path,ink,8);line(path,pants,5)
        line([(s*3,19),(foot-1,end-1)],'#715966' if skirt else '#54729a',2)
        oval(foot+1,end,4,2,'#5c3020')
        line([(foot+1,end-1),(foot+3,end-1)],'#d48951')
    if skirt:
        poly([(-5,15),(5,15),(11,28),(2,30),(-10,28)],pants)
        line([(-8,27),(0,28),(9,27)],'#ffc65b')
        line([(-4,18),(-6,26)],'#ffcd98',1)
    poly([(-7,7),(0,5),(7,7),(6,19),(-6,19)],shirt)
    line([(-5,10),(-5,17),(-2,17)],'#945241',2)
    line([(-5,18),(6,18)],'#602731',2)
    line([(0,17),(2,17)],'#ffca56')
    line([(-4,7),(0,12),(4,7)],ink)
    for s in [-1,1]:
        hand=s*8-stride
        if arm: hand=11+s*4
        a=[(s*6,9),(s*9,13),(hand,17 if not arm else 11)]
        line(a,ink,6);line(a,skin,4);line(a[:2],shirt,5)
        oval(hand,a[-1][1],2,2,skin)
    if skirt:oval(-5,1,6,9,hair)
    oval(0,-1,9,9,hair)
    if face:
        off=3 if side else 0
        oval(off,1,7,7,skin)
        oval(off-6,2,2,2,skin,'#632a24')
        line([(off-3,6),(off+2,6)],'#80322a')
        for a in ([5] if side else [-2,4]):
            oval(a+off,1,1,2,ink)
            line([(a+off,0),(a+off,0.5)],'white')
            line([(a+off-2,-2),(a+off+1,-1)],ink)
            if look=='glasses' or i in (18,29):g.rectangle((x+a+off-2,y-1,x+a+off+2,y+3),outline=ink)
        line([(off+1,3),(off+2,3)],'#ffbc74')
    for a,b in [(-7,-5),(-4,-8),(1,-8),(6,-7),(-7,-1),(-3,-5)]:
        oval(a,b,3,3,hair,hair);line([(a-2,b-1),(a,b-2)],'#774336')
    if look in ['hat','cap'] or i in (10,27):
        oval(0,-8,8,5,'#f2c777')
        line([(-8,-7),(8,-7)],'#702b20',3)
        oval(0,-5,12,2,'#ffdd86')
    if look in ['bandana','scarf'] or i in [1,9]:
        line([(-9,-2),(-6,-9),(1,-11),(7,-8)],'#ce1927',4)
        line([(-7,-7),(0,-12),(6,-10)],'#ff7760')
    if i in (19,27,29):
        line([(-5,9),(0,16),(5,9)],'#a07551',2)
        line([(0,10),(0,15)],'#ad1d26',3)
    if face and i in (0,10,27):
        line([(off-3,4),(off,3),(off+3,4)],'#dbccc5' if i==10 else ink,2)
    if pose==10:im=im.rotate(-65,resample=Image.Resampling.NEAREST)
    return im
atlas=Image.new('RGBA',(56*11*3,56*len(cast)))
for i,m in enumerate(cast):
    for d in range(3):
        for p in range(11):atlas.paste(paint(i,d,p),(56*(11*d+p),56*i))
    icon=Image.new('RGBA',(48,48),'#4b3031')
    art=paint(i,0,0).crop((16,0,40,24)).resize((48,48),Image.Resampling.NEAREST)
    icon.alpha_composite(art)
    icon.save(out/'portraits'/(m['id']+'.png'))
atlas.save(out/'sprites/reparto.png')
