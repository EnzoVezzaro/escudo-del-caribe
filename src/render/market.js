import * as T from 'three';
import {makeBlobShadow} from './actors.js';

const base='./assets/hd2d-art-pilot/';
async function metadata(name){
  const res=await fetch(base+name+'.json');
  if(!res.ok) throw Error('Falta '+name);
  return res.json();
}

// Dos paredes visibles desde la cámara isométrica y dos aguas con teja del PNG.
function house(group,maps,{x,z,w,d,h}){
  function panel(map,width,height,y,px,pz,angle,tilt,tint){
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),
      new T.MeshBasicMaterial({map,color:tint,alphaTest:.36,toneMapped:false,side:T.DoubleSide}));
    mesh.rotation.set(tilt,angle,0,'YXZ');
    mesh.position.set(x+px,y,z+pz);
    mesh.castShadow=true;
    group.add(mesh);
  }
  // La franja de estuco cubre las juntas tras el contorno transparente.
  const returnWall=maps.stucco;
  panel(returnWall,w,h, h/2,0,d/2-.08,0,0,0xd3ad95);
  panel(returnWall,d,h, h/2,w/2-.08,0,Math.PI/2,0,0xbfa89e);
  const facade=maps['colonial-facade'];
  panel(facade,w*1.08,h*1.12,h*.56,0,d/2,0,0,0xfff3e0);
  panel(facade,d*1.08,h*1.12,h*.56,w/2,0,Math.PI/2,0,0xd7c8c8);
  const rise=1.1, span=d/2+.24;
  for(const side of [-1,1]){
    panel(maps['terracotta-roof'],w+.46,Math.hypot(span,rise),h+.45,0,side*span/2,
      side===1?0:Math.PI,-Math.atan2(span,rise),0xe3b29b);
  }
}

export async function market(world){
  const [manifest,atlas]=await Promise.all([metadata('manifest'),metadata('protagonist-pilot')]);
  const files=[...Object.values(manifest.assets).map(a=>a.file.split('/').pop()),atlas.image];
  const loader=new T.TextureLoader();
  const maps={};
  await Promise.all(files.map(async file=>{
    const map=await loader.loadAsync(base+file);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    maps[file.slice(0,-4)]=map;
  }));
  maps.stucco=maps['colonial-facade'].clone();
  maps.stucco.offset.set(.11,.04);
  maps.stucco.repeat.set(.05,.71);
  const roof=maps['terracotta-roof'];
  roof.offset.set(.09,.24);
  roof.repeat.set(.82,.56);
  const group=new T.Group();
  world.scene.add(group);
  for(const spec of world.city.marketHouses) house(group,maps,spec);
  const props=[];
  function prop(name,x,z,width,foot=.02,anchor=.5){
    const map=maps[name];
    const sprite=new T.Sprite(new T.SpriteMaterial({map,alphaTest:.09,depthWrite:false,toneMapped:false}));
    sprite.center.set(anchor,foot);
    sprite.position.set(x,.06,z);
    sprite.scale.set(width,width*map.image.height/map.image.width,1);
    group.add(sprite);
    const shade=makeBlobShadow(world.city.tex,width*1.35,width*.77,.88);
    shade.position.set(x,.045,z);
    group.add(shade);
    sprite.name=name;
    props.push(sprite);
  }
  prop('caribbean-palm',-8,8.2,4.65,.02,.33);
  prop('bougainvillea-planter',-9.6,5.9,1.8);
  prop('market-stall',-4.25,8.55,3.12);
  prop('market-stall',-8.95,-1.4,3.85);
  prop('stone-fountain',-1.7,3.7,3.98,.19);
  prop('bougainvillea-planter',-5.6,.6,1.42);
  prop('caribbean-palm',2.8,1.25,4.65,.02,.33);
  prop('caribbean-palm',-3.2,-2.95,4.4,.02,.33);
  prop('caribbean-palm',-9.2,3.6,4.8,.02,.33);
  prop('bougainvillea-planter',-8.75,.45,1.66);
  prop('bougainvillea-planter',-5.7,-3.55,1.55);

  const map=maps['protagonist-pilot'];
  const hero=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,toneMapped:false}));
  hero.renderOrder=15;
  group.add(hero);
  let flipped=false;
  const walk=[1,2,3,2];

  const views=new Set(), poses=new Set();
  function draw(){
    const p=world.player;
    const visible=world.fxLayer.visible && world.entry?.id==='m1' && world.activeMember.slot===0;
    hero.visible=visible;
    world.hero.sprite.visible=world.fxLayer.visible&&!visible;

    for(const prop of props){
      const dx=prop.position.x-p.x,dz=prop.position.z-p.z;
      const lateral=Math.abs(dx-dz)*Math.SQRT1_2;
      const rise=(dx+dz)*.32+.45;
      const width=prop.name==='stone-fountain'?(rise>1.65?.36:1.9):
        prop.name==='caribbean-palm'?(rise>3?1.9:.46):prop.scale.x*.48;
      const fade=dx+dz>0 && lateral<width+.18 && rise<prop.scale.y*(1-prop.center.y);
      prop.material.opacity=fade?.28:1;
      if(fade && visible)views.add(prop.material.map.image.src.split('/').pop());
    }
    if(!visible)return;
    const idx=p.hurtT>0||!world.playerAlive?7:p.dodgeT>0?5:p.attackT>0||p.skillT>0?4:
      world.inDialogue||world.time<world.interactingUntil?6:p.moving?walk[Math.floor(world.time*10)%4]:0;
    const f=atlas.frames[idx];
    if(Math.abs(p.fx-p.fz)>.01) flipped=p.fx<p.fz;
    if(world.inDialogue && world.npcInfo) flipped=world.npcInfo.x-world.npcInfo.z<p.x-p.z;
    const u=f.w/map.image.width,v=f.h/map.image.height;
    map.repeat.set(flipped?-u:u,v);
    map.offset.set(f.x/map.image.width+(flipped?u:0),1-f.y/map.image.height-v);
    hero.center.set(f.pivot[0]/f.w,1-f.pivot[1]/f.h);
    hero.scale.set(1.85*f.w/f.h,1.85,1);
    hero.position.set(p.x,.06,p.z);
    hero.material.color.set(p.hurtT>0?'#ff8f82':'#ffffff');
    hero.name=f.id;
    poses.add(f.id);
  }
  return {draw,snapshot:()=>({files,poses:[...poses],pose:hero.visible?hero.name:null,occlusions:[...views],zoom:world.distance})};
}
