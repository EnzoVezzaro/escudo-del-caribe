// Real geometry and original planar materials; a reference image is NEVER loaded.
import * as T from 'three';
const ROOT='./assets/architecture-1965/';
const material=(map,opts={})=>new T.MeshStandardMaterial({map,roughness:.86,...opts});
export async function loadArchitecture(texture){
 const keys=['ivory-facade','market-facade','roof-tiles','cobblestone','plaster','awning','stone-base'];
 const entries=await Promise.all(keys.map(async key=>[key,await texture(ROOT+key+'.webp')]));
 const maps=Object.fromEntries(entries);
 for(const key of ['roof-tiles','cobblestone','stone-base','plaster']){
  maps[key].wrapS=maps[key].wrapT=T.MirroredRepeatWrapping;
 }
 return {maps,materials:{
  ivory:material(maps['ivory-facade']),
  market:material(maps['market-facade']),
  side:material(maps.plaster,{color:0xd9cfc3}),
  roof:material(maps['roof-tiles'],{roughness:.9}),
  awning:material(maps.awning,{side:T.DoubleSide}),
  stone:material(maps['stone-base']),
 }};
}
function mesh(scene,geometry,mat,x,y,z){
 const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;
}
function uvRepeat(geometry,u,v){
 const uv=geometry.getAttribute('uv');
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);
 uv.needsUpdate=true;return geometry;
}
function triangularGable(scene,f,mat,rise,side){
 const g=new T.BufferGeometry();
 // Ends are perpendicular to the actual ridge, with no floating roof.
 const x=f.x+side*f.w/2;
 const vertices=new Float32Array([x,f.h,f.z-f.d/2,x,f.h+rise,f.z,x,f.h,f.z+f.d/2]);
 g.setAttribute('position',new T.BufferAttribute(vertices,3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,.5,1,1,0]),2));
 g.computeVertexNormals();
 const m=mat.clone();m.side=T.DoubleSide;
 return mesh(scene,g,m,0,0,0);
}
export function buildColonialBuilding(scene,f,pack){
 const {materials:m}=pack;
 const shop=/015\.png$/.test(f.asset);
 const isChurch=/002\.png$/.test(f.asset);
 const isArch=/011\.png$/.test(f.asset);
 if(isChurch||isArch)return null; // Dedicated original landmark art, handled by renderer.
 const frontage=shop?m.market:m.ivory;
 const bodyMaterials=[frontage,m.side,m.stone,m.stone,frontage,m.side];
 const own=bodyMaterials.map(x=>x.clone());
 const body=mesh(scene,new T.BoxGeometry(f.w,f.h,f.d),own,f.x,f.h/2,f.z);
 const rise=Math.min(1.55,f.d*.29),span=f.d/2+.18,slope=Math.hypot(span,rise),angle=Math.atan2(rise,span);
 const roofMaterials=[];
 for(const side of [-1,1]){
  const mat=m.roof.clone();roofMaterials.push(mat);
  const roof=mesh(scene,uvRepeat(new T.PlaneGeometry(f.w+.36,slope),Math.max(1,f.w/3),Math.max(1,slope/2.4)),mat,
   f.x,f.h+rise/2,f.z+side*span/2);
  roof.rotation.x=-Math.PI/2+side*angle;
  triangularGable(scene,f,m.side,rise,side);
 }
 // Physical balcony slab / storefront awning projects beyond the wall. The
 // façade artwork supplies the detailed carving, ironwork and shutters.
 if(shop){
  const awning=mesh(scene,new T.PlaneGeometry(f.w*.63,1.2),m.awning.clone(),f.x,f.h*.39,f.z+f.d/2+.5);
  awning.rotation.x=-Math.PI/2+.22;
 }else{
  mesh(scene,new T.BoxGeometry(f.w*.74,.16,.64),m.stone.clone(),f.x,f.h*.43,f.z+f.d/2+.24);
 }
 return {body,materials:[...own,...roofMaterials]};
}
export function architectureGround(pack,width,depth,tile=4.4){
 const mat=material(pack.maps.cobblestone,{color:0xeee8df,roughness:.88});
 const geo=uvRepeat(new T.PlaneGeometry(width,depth),width/tile,depth/tile);
 return {mat,geo};
}
