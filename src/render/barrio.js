import * as T from 'three';
import {box,cyl,roof} from './kit.js';
import {rng} from './textures.js';

export function barrio(root,m,rects,house){
  const random=rng(1965);
  const walls=['#fff0c4','#db7061','#ffd985','#7fbfc4','#e4926a','#fff2d2'];
  const road=m.cobble.clone();
  road.map=m.cobble.map.clone();
  road.map.repeat.set(10,7);
  const street=new T.Mesh(new T.PlaneGeometry(40,28),road);
  street.rotation.x=-Math.PI/2;street.position.set(-4.5,-.01,29.9);
  street.receiveShadow=true;root.add(street);
  for(const [x,z,w,d,h,name] of [
    [-13,19,6,6,5,'FONDA'],[-5,21,6,5,5.6,'POSADA'],[6,17,6,5,4,'CORREOS'],
    [6,26,7,5,5.5,'ADUANA'],[-13,29,6,5,4,'TALLER'],[-4,33,7,5,5,'CENTRO VECINAL'],
    [8,35,6,4,4,'PESCADERÍA'],[-19,24,4,5,4,'MERCADO']
  ])house({x,z,w,d,h,color:walls[Math.floor(random()*walls.length)],sign:name,signY:2.65,iron:true,balcony:true,awning:true,shutters:'#286861',faces:[{face:'+z',main:true},{face:'+x'}]});
  // Fachada abierta del taller familiar.
  for(let i=0;i<3;i++){
    box(root,-13,0.65+i*.55,31.85,5,.1,.6,m.woodDark);
    for(let j=0;j<14;j++)cyl(root,-15.1+j*.32,.75+i*.55,31.9,.07,.105,.18+random()*.25,j%3?m.brass:m.red,8);
  }
  for(let i=0;i<26;i++){
    const z=16+i;
    box(root,15.5,-.35,z,.65,1,1,m.stoneDark);
    box(root,15.5,.65,z,.8,.1,1,m.stone);
    if(i%3===0){
      box(root,15.5,.75,z,.34,.62,.34,m.stone);
      box(root,15.5,1.37,z,.45,.1,.45,m.stoneDark);
    }
  }
  // Siluetas de manzanas alejadas, sin interiores.
  for(let i=0;i<80;i++){
    const x=i<40?13-(i%10)*5:-19-Math.floor((i-40)/10)*5;
    const z=i<40?-15-Math.floor(i/10)*5: -9+(i%10)*5.3;
    const h=3+random()*5;
    box(root,x,-.6,z,4.9,h+.6,4.9,m.plaster(walls[i%6]));
    roof(root,x,h,z,2.55,2.55,1.1,m.roof);
    for(let j=-1;j<=1;j++){
      box(root,x+j*1.36,h-1.9,z+2.46,.7,1.3,.08,m.windowDark);
      box(root,x+2.46,h-1.9,z+j*1.36,.08,1.3,.7,m.windowDark);
    }
  }
  // Suelo del patio y herramientas de la carpintería.
  box(root,-6,.01,27,5,.035,3,m.woodLight);
  for(let i=0;i<4;i++){
    box(root,-8+i,0,28,.9,.62,.68,m.wood);
    box(root,-8+i,.62,28,.98,.05,.74,m.woodLight);
  }
  rects.push({minX:-8.5,maxX:-4.5,minZ:27.65,maxZ:28.35});
}
