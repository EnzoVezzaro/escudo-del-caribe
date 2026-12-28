"""Ecos del Rumor y El Censor. Dibujos originales de tinta y papel, CC0."""
import json
import math
from pathlib import Path
from PIL import Image, ImageDraw

folder=Path("public/assets/sprites")
sheets=json.loads((folder/"manifest.json").read_text())["sheets"]

def frame(kind,action,phase,n):
    im=Image.new("RGBA",(n,n))
    g=ImageDraw.Draw(im)
    boss=kind=="boss-censor"
    watcher=kind=="enemy-watcher"
    t=phase*math.tau
    ink="#130821"
    violet="#762cc4" if action!="hurt" else "#ff607d"
    light="#de6aff" if not watcher else "#84e3ff"
    bob=math.sin(t)*3
    hit=math.sin(phase*math.pi)
    if action=="die": bob+=phase*34
    if action=="slam": bob+=hit*9
    def pt(x,y):
        return (round((64+x)*n/128),round((y+bob)*n/128))
    def poly(points,c,edge=ink):
        g.polygon([pt(x,y) for x,y in points],fill=c,outline=edge)
    def paper(x,y,w,angle):
        def q(a,b):
            u=w*(a*math.cos(angle)-b*math.sin(angle))
            v=w*(a*math.sin(angle)+b*math.cos(angle))
            return (x+u,y+v)
        poly([q(-1,-.7),q(1,-.7),q(.8,.65),q(-.9,.7)],"#ffe4c2","#622853")
        for i in [-.35,0,.35]:
            g.line([pt(*q(-.65,i)),pt(*q(.57,i))],"#946071")
    for j in range(9):
        phi=j*.7+t
        x=math.cos(phi)*19
        y=86+math.sin(phi)*9
        poly([(x-10,y-18),(x+12,y-23),(x+20,y+2),(x+27,y),(x+11,y+8),(x-7,y+5),(x-15,y+17)],ink,violet)
    for s in [-1,1]:
        def half(points,c,edge=ink):
            poly([(s*x,y) for x,y in points],c,edge)
        reach=hit*12 if action in ["attack","sweep","slam"] else 0
        dy=math.sin(t+s)*4+reach-(20 if action=="summon" else 0)
        half([(0,37),(28,28),(42,38),(50,52+dy),(58,55+dy),(60,74+dy),(46,73+dy),(34,56+dy),(24,85),(0,100)],"#341356",violet)
        half([(1,50),(19,42),(36,53),(26,69),(29,81),(6,99)],ink)
        for j in range(3):
            u=40+j*7
            y=61+dy-j*2
            half([(u,y),(u+6,y-3),(u+5,y+15),(u-4,y+23),(u,y+10)],"#e8b7bb" if boss else ink,violet)
        half([(20,46),(33,41),(48,47+dy),(29,46),(25,54)],light,violet)
        if boss:
            for j in range(4):
                paper(s*(13+j*8),50-j*3+dy,10,(-.4+.12*j)*s)
        if not boss:
            u=s*math.sin(t)*8
            half([(0,78),(14,81),(18+u,99),(29+u,109),(9+u,107),(3,96)],ink,violet)
    poly([(-21,37),(-29,9),(-13,18),(0,8),(14,18),(28,10),(21,36),(17,50),(0,63),(-17,51)],ink,violet)
    for s in [-1,1]:
        poly([(s*19,26),(s*3,37),(s*6,45),(s*15,39)],light,light)
        poly([(s*15,32),(s*5,38),(s*7,41)],"#fffceb","#ffffff")
    if boss:
        paper(0,69,19,.23)
        g.ellipse([pt(-10,59),pt(10,79)],outline="#af2038",width=3)
        g.line([pt(-7,62),pt(7,76)],"#af2038",3)
        for j in range(9):
            a=t+j*.7
            paper(math.cos(a)*42,59+math.sin(a)*47,6+2*math.sin(a),a*2)
    elif watcher:
        g.ellipse([pt(-9,13),pt(9,31)],fill=light,outline=ink)
        g.ellipse([pt(-4,15),pt(4,27)],fill=ink)
    if action=="die":im.putalpha(im.getchannel("A").point(lambda v:v*(1-phase)))
    return im

for kind in ["enemy-rumor","enemy-watcher","boss-censor"]:
    d=sheets[kind]
    n=d["frameW"]
    atlas=Image.new("RGBA",(n*d["cols"],n*d["rows"]))
    for action,a in d["anims"].items():
        for i in range(a["frames"]):
            atlas.paste(frame(kind,action,i/a["frames"],n),(i*n,a["row"]*n))
    atlas.save(folder/d["file"])
