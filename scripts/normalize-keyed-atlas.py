#!/usr/bin/env python3
"""Cut original chroma-key sheets (never references); preserve interior artwork."""
import argparse, hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import label
def cut(cell):
    rgb=np.asarray(cell.convert('RGB'),dtype=np.float32)
    key=np.array([255,0,255],dtype=np.float32)
    distance=np.linalg.norm(rgb-key,axis=2)
    # The generated sheet uses saturated magenta; unlike neutral checkerboard
    # removal this does not strip ivory windows, water highlights or stone.
    a=np.clip((distance-42)/65,0,1)
    mixed=(a>0)&(a<1)
    rgb[mixed]=np.clip((rgb[mixed]-key*(1-a[mixed,None]))/a[mixed,None],0,255)
    mask=a>.07
    components,n=label(mask)
    sizes=np.bincount(components.ravel());sizes[0]=0
    # Keep intentional separated drops, leaves and fence detail, remove tiny noise.
    keep=sizes>=8
    a[~keep[components]]=0
    arr=np.dstack([rgb,np.rint(a*255)]).astype('uint8')
    out=Image.fromarray(arr,'RGBA')
    box=out.getchannel('A').getbbox()
    if not box:return None
    trim=out.crop(box); padded=Image.new('RGBA',(trim.width+12,trim.height+12));padded.paste(trim,(6,6))
    return padded,box
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path);parser.add_argument('output',type=Path)
    parser.add_argument('--cols',type=int,required=True);parser.add_argument('--rows',type=int,required=True)
    parser.add_argument('--names',nargs='+',required=True)
    args=parser.parse_args()
    if len(args.names)!=args.cols*args.rows:raise ValueError('grid/name mismatch')
    im=Image.open(args.source);w,h=im.size;args.output.mkdir(parents=True,exist_ok=True)
    entries={}
    for i,name in enumerate(args.names):
        x,y=i%args.cols,i//args.cols
        box=(round(w*x/args.cols),round(h*y/args.rows),round(w*(x+1)/args.cols),round(h*(y+1)/args.rows))
        result=cut(im.crop(box))
        if result is None: raise ValueError(f'empty keyed item {name}')
        sprite,trim=result;p=args.output/(name+'.png');sprite.save(p,optimize=True)
        entries[name]={'path':p.name,'sourceCell':box,'trim':trim,'size':sprite.size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
    (args.output/'manifest.json').write_text(json.dumps({'sourceSha256':hashlib.sha256(args.source.read_bytes()).hexdigest(),'sourceSize':im.size,'provider':'Google Flow; original generated keyed art; references used only to inform art direction','items':entries},indent=2)+'\n')
if __name__=='__main__':main()
