import {candidatePath} from "./candidate.js";
import {loadArchitecture,buildColonialBuilding,architectureGround} from "./architecture.js";
import {individualMotion,validateMotion,castRoot as BASE} from './art.js';
import {danger,objective} from './pilot-state.js';
// District renderer. Environment art comes from the reviewed semantic kit of each
// chapter (semantic/<id>.json); paths without a reviewed role are rejected before
// loading. Simulation and collision stay in layout/campaign, untouched.
import * as T from 'three';
import {PILOT_LAYOUT} from './layout.js';
const ART='./assets/hd2d-art-pilot/';
// Metres covered by one painted paving / roof-tile crop; tuning constants, not rules.
const PAVING_TILE=3.4,ROOF_TILE=2.6;

export async function makeDistrictScene(canvas,selection,map=PILOT_LAYOUT){
 if(selection!=='pilot-and-candidates')throw Error('Selecciona el arte de prueba');
 async function json(path){
  const res=await fetch(path);
  if(!res.ok)throw Error(path+' · '+res.status);
  return res.json();
 }
 const [index,pilot,cast,atlas,bosses,semantic]=await Promise.all([
  json(BASE+'index.json'),json(ART+'manifest.json'),json(BASE+'cast/manifest.json'),
  json(BASE+'motion/marin-shared.json'),json(BASE+'boss/manifest.json'),
  map.id==='m1'?json(BASE+'semantic/m1.json'):null
 ]);
 const candidate=path=>candidatePath(index,map.id,semantic,path);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene();scene.background=new T.Color(0x9c9e94);
 scene.fog=new T.Fog(0x9c9e94,46,115);
 const camera=new T.OrthographicCamera(-20,20,12,-12,.1,180);
 const ambient=new T.HemisphereLight(0xffefd9,0x746d91,map.id==='m1'?1.12:1.35);scene.add(ambient);
 const sun=new T.DirectionalLight(0xffd6a0,map.id==='m1'?2.4:2.5);sun.position.set(26,20,13);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:95});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0004;scene.add(sun);
 const loader=new T.TextureLoader();
 async function texture(url){const t=await loader.loadAsync(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
 const architecture=map.id==='m1'?await loadArchitecture(texture):null;
 const keys=[...new Set([...map.footprints.map(f=>f.asset),...(map.deco||[]).map(d=>d.asset),map.roof])];
 const tuples=await Promise.all(keys.map(async name=>[name,await texture(name.startsWith('levels/')?candidate(name):ART+pilot.assets[name].file.split('/').pop())]));
 const obstacles=[],roofClones=[],groundTextures=[];
 const textures=new Map(tuples),material=new Map();
 const roofBase=textures.get(map.roof);
 if(map.roof==='terracotta-roof'){roofBase.offset.set(.09,.24);roofBase.repeat.set(.82,.56);}
 for(const [name,t] of textures)material.set(name,new T.MeshStandardMaterial({map:t,alphaTest:.4,side:T.DoubleSide,roughness:.9,metalness:0}));
 function plane(w,h,m,x,y,z,ry=0,rx=0){const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0,'YXZ');mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;}
 // Suelo: cada capítulo usa su propio pavimento revisado por zonas; m2 mantiene
 // suelo neutro hasta que su kit pase revisión (nunca textura de otro capítulo).
 async function paving(asset,tile,w,d){
  const t=await texture(candidate(asset));
  // Repetir sólo la cara interior del adoquín, sin bordes ni esquinas transparentes.
  if(/^levels\/m1\/04[245]\.png$/.test(asset)){
   const image=t.image,crop=document.createElement("canvas");
   crop.width=Math.floor(image.width*.44);crop.height=Math.floor(image.height*.34);
   const ctx=crop.getContext("2d");
   ctx.fillStyle=asset.endsWith("045.png")?"#665447":"#bc956c";
   ctx.fillRect(0,0,crop.width,crop.height);
   ctx.drawImage(image,-Math.round(image.width*.28),-Math.round(image.height*.29));
   t.image=crop;t.needsUpdate=true;
  }
  t.wrapS=t.wrapT=T.MirroredRepeatWrapping;
  const aspect=t.image.width/t.image.height;
  t.repeat.set(w/tile,d/(tile/aspect));
  groundTextures.push(t);
  return new T.MeshStandardMaterial({map:t,roughness:1,color:map.id==='m1'?0xd1c8c0:0xffffff});
 }
 const groundPack=architecture?architectureGround(architecture,120,110,4.8):null;
 const groundMat=groundPack?.mat??(map.ground?await paving(map.ground.base,map.ground.tile??PAVING_TILE,120,110)
  :new T.MeshStandardMaterial({color:0xcfa87a,roughness:1}));
 const ground=new T.Mesh(groundPack?.geo??new T.PlaneGeometry(120,110),groundMat);
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 if(map.ground)for(const zone of map.ground.zones){
  if(architecture&&zone.asset!=='levels/m1/045.png')continue;
  const w=zone.r?zone.r*2:zone.w,d=zone.r?zone.r*2:zone.d;
  const mesh=new T.Mesh(zone.r?new T.CircleGeometry(zone.r,48):new T.PlaneGeometry(w,d),
   await paving(zone.asset,zone.tile??PAVING_TILE,w,d));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(zone.x,zone.y??.05,zone.z);
  mesh.receiveShadow=true;scene.add(mesh);
 }
 for(const f of map.footprints){
  const m=material.get(f.asset).clone();
  m.alphaTest=.09;m.transparent=true;obstacles.push({f,m});
  if(f.kind==='building'&&architecture&&!/^(?:levels\/m1\/(?:002|011)\.png)$/.test(f.asset)){
   const building=buildColonialBuilding(scene,f,architecture);
   for(const mat of building.materials){mat.transparent=true;obstacles.push({f,m:mat});}
  }else if(f.kind==='building'&&map.id==='m1'){
   // These are painted perspective silhouettes, not UV textures. Repeating one
   // façade on four sides and repeating a complete roof prop caused broken roofs.
   // Keep collision footprints and real depth, but use the original complete
   // isometric artwork at the design camera angle, anchored at the street edge.
   const aspect=m.map.image.width/m.map.image.height;
   const displayHeight=Math.min(f.h*1.25,Math.max(f.h,f.w/aspect));
   const displayWidth=displayHeight*aspect;
   m.alphaTest=.25;
   m.transparent=false;
   const streetX=f.x+f.w*.17,streetZ=f.z+f.d*.17;
   const facade=plane(displayWidth,displayHeight,m,streetX,displayHeight*.49,streetZ,Math.PI/4);
   facade.castShadow=true;
  }else if(f.kind==='building'){
   for(const side of [-1,1]){
    plane(f.w,f.h,m,f.x,f.h/2,f.z+side*f.d/2,side===1?0:Math.PI);
    plane(f.d,f.h,m,f.x+side*f.w/2,f.h/2,f.z,side*Math.PI/2);
   }
   const roof=material.get(map.roof).clone();
   roof.alphaTest=map.roof==='terracotta-roof'?.09:0;roof.transparent=true;obstacles.push({f,m:roof});
   const rise=1.15,span=f.d/2+.15;
   if(map.roof!=='terracotta-roof'){
    // Tejas del kit: cada tejado repite la pieza pintada a escala real.
    const t=roofBase.clone();t.needsUpdate=true;
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.repeat.set((f.w+.35)/ROOF_TILE,Math.hypot(span,rise)/(ROOF_TILE/(roofBase.image.width/roofBase.image.height)));
    roof.map=t;roof.needsUpdate=true;roofClones.push(t);
   }
   for(const side of [-1,1])
    plane(f.w+.35,Math.hypot(span,rise),roof,f.x,f.h+rise/2,f.z+side*span/2,side===1?0:Math.PI,-Math.atan2(span,rise));
  }else{
   const sprite=plane(f.h*m.map.image.width/m.map.image.height,f.h,m,f.x,f.h/2,f.z,Math.PI/4);
   // Keep the artwork upright; occlusion comes from camera depth, not overlay.
   sprite.receiveShadow=true;
  }
 }
 // Capas sin colisión (balcones) que añaden profundidad delante de las fachadas.
 for(const d of map.deco||[]){
  const m=material.get(d.asset).clone();
  m.alphaTest=.3;m.transparent=false;
  plane(d.h*m.map.image.width/m.map.image.height,d.h,m,d.x,d.y??d.h/2,d.z,d.ry??(map.id==='m1'?Math.PI/4:0));
 }
 // Vecinos sin papeles históricos ni comportamiento de combate.
 const crowd=map.id==='m1'?[[2,-7,-2.5],[5,10,-7.8],[4,-2,6.2],[3,-6.2,4.6],[6,18.5,16],[2,4.8,.5],[3,-12,-3]]:
 map.sites.map((p,i)=>[2+i,p.x+.8,p.z-.4]);
 const locals=await Promise.all(crowd.map(async ([n,x,z],i)=>{
  const t=await texture(candidate('npc/npcs-'+n+'.png'));
  const mesh=plane(2,2,new T.MeshBasicMaterial({map:t,alphaTest:.36,side:T.DoubleSide}),x,.875,z,Math.PI/4);
  if(i%2){t.repeat.x=-1;t.offset.x=1;}
  return mesh;
 }));
 const lanterns=map.footprints.filter(f=>f.asset==='levels/m1/019.png'||f.asset==='levels/m1/020.png').map(f=>{
  const light=new T.PointLight(0xffa342,0,8,1.6);
  light.position.set(f.x,2.8,f.z);scene.add(light);return light;
 });
 const slash=new T.Mesh(new T.RingGeometry(2.08,2.23,44,1,-1.35,2.7),
  new T.MeshBasicMaterial({color:0xffb636,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 slash.rotation.order='YXZ';slash.rotation.x=-Math.PI/2;slash.visible=false;scene.add(slash);
 let dusk=0;
 const warm=new T.Color(0xffefd9),cool=new T.Color(0x7186cf);
 const siteMarkers=map.sites.map(site=>{
  const mesh=new T.Mesh(new T.RingGeometry(.7,.85,32),new T.MeshBasicMaterial({color:0xf4db91,side:T.DoubleSide,transparent:true,opacity:.85}));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(site.x,.06,site.z);scene.add(mesh);return {id:site.id,mesh};
 });
 const [bossTexture,neighbor,shared,standing]=await Promise.all([
  map.boss?texture(candidate('boss/'+bosses.atlas)):null,texture(candidate(map.boss?'npc/npcs-1.png':'npc/npcs-3.png')),
  texture(candidate('motion/'+atlas.atlas)),texture(candidate('cast/'+cast.atlas))
 ]);
 const civilian=plane(2.1,2.1,new T.MeshBasicMaterial({map:neighbor,alphaTest:.35,side:T.DoubleSide}),0,.92,0,Math.PI/4);
 civilian.visible=false;
 const lane=plane(2.2,1,new T.MeshBasicMaterial({color:0xff733e,transparent:true,opacity:.45,side:T.DoubleSide}),0,.08,0,0,-Math.PI/2);
 lane.castShadow=false;lane.visible=false;
 const bossArt=map.boss?plane(3.6,3.6,new T.MeshStandardMaterial({map:bossTexture,alphaTest:.4,side:T.DoubleSide}),map.boss.x,1.66,map.boss.z,Math.PI/4):new T.Group();
 bossArt.visible=false;
 const exitMarker=new T.Mesh(new T.RingGeometry(.85,1,32),new T.MeshBasicMaterial({color:0x8edcb1,side:T.DoubleSide}));
 exitMarker.rotation.x=-Math.PI/2;exitMarker.position.set(map.exit.x,.06,map.exit.z);exitMarker.visible=false;scene.add(exitMarker);
 const telegraph=new T.Mesh(new T.RingGeometry(2.9,3.1,48),new T.MeshBasicMaterial({color:0xff8569,side:T.DoubleSide,transparent:true,opacity:.7}));
 telegraph.rotation.x=-Math.PI/2;if(map.boss)telegraph.position.set(map.boss.x,.07,map.boss.z);telegraph.visible=false;scene.add(telegraph);
 const actorGeometry=new T.PlaneGeometry(2.3,2.3);
 const actorMaterials=new Map();
 let hero=null,zoom=1,half=7.4,aspect=1,closed=false;
 const motion=new Map();let currentId=null;
 const target=new T.Vector3();
 function cameraAt(x,z){target.set(x,.2,z);camera.position.set(x+30,21,z+30);camera.lookAt(target);}
 function resize(){const w=Math.max(1,canvas.clientWidth||960),h=Math.max(1,canvas.clientHeight||640);aspect=w/h;renderer.setSize(w,h,false);camera.left=-half*zoom*aspect;camera.right=half*zoom*aspect;camera.top=half*zoom;camera.bottom=-half*zoom;camera.updateProjectionMatrix();}
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();cameraAt(map.spawn.x,map.spawn.z);
 async function setActor(id,x,z){
  if(!/^[a-z0-9-]+$/i.test(id))throw Error('Invalid cast identifier');
  let m=actorMaterials.get(id);
  if(!m){
    const member=cast.frames[id];
    if(!member)throw Error('Falta ficha de '+id);
    const clips=Object.entries(atlas.clips).filter(([key])=>key.startsWith(id+'/')).map(([,clip])=>clip);
    let map;
    if(individualMotion.has(id)){
      const meta=validateMotion(id,await json(BASE+'motion/'+id+'.json'));
      map=await texture(BASE+'motion/'+meta.image);
      motion.set(id,meta);
    }else map=(clips.length?shared:standing).clone();
    if(clips.length)motion.set(id,{clips,atlas:{width:atlas.size[0],height:atlas.size[1]}});
    else if(!motion.has(id)){
      const [x,y,w,h]=member.rect;
      map.repeat.set(w/cast.size[0],h/cast.size[1]);
      map.offset.set(x/cast.size[0],1-(y+h)/cast.size[1]);
    }
    map.magFilter=T.NearestFilter;map.needsUpdate=true;
    m=new T.MeshBasicMaterial({map,alphaTest:.28,side:T.DoubleSide});
    actorMaterials.set(id,m);
  }
  if(closed)return;
  if(!hero){hero=new T.Mesh(actorGeometry,m);hero.castShadow=true;hero.rotation.y=Math.PI/4;scene.add(hero);}else hero.material=m;
  hero.position.set(x,2.3*70/160,z);currentId=id;return {animated:motion.has(id)};
 }
 function draw(x,z,action="idle",time=0,flip=false){if(closed)return;if(hero){
    hero.position.set(x,2.3*70/160,z);
    const meta=motion.get(currentId);
    if(meta){const clip=meta.clips.find(c=>c.action===action)||meta.clips.find(c=>c.action==='idle');
      if(clip?.frames?.length){const frame=clip.frames[clip.loop?Math.floor(time*clip.fps)%clip.frames.length:Math.min(clip.frames.length-1,Math.floor(time*clip.fps))],t=hero.material.map;
        t.repeat.set((flip?-1:1)*frame.w/meta.atlas.width,frame.h/meta.atlas.height);
        t.offset.set((frame.x+(flip?frame.w:0))/meta.atlas.width,1-(frame.y+frame.h)/meta.atlas.height);
      }
    }
  }cameraAt(x,z);renderer.render(scene,camera);}
 function sync(state){
  const goal=objective(state);
  for(const site of siteMarkers)site.mesh.visible=goal.point?.id===site.id;
  const combat=state.challenge.complete&&state.boss?.hp>0;
  dusk+=((combat?1:0)-dusk)*.045;
  ambient.color.lerpColors(warm,cool,dusk);
  sun.intensity=(map.id==='m1'?2.4:2.5)-dusk*(map.id==='m1'?2.03:2.13);
  for(const lamp of lanterns)lamp.intensity=1+22*dusk;
  slash.visible=combat&&state.strike>0;
  if(slash.visible){
   slash.position.set(state.pos.x,.62,state.pos.z);
   slash.rotation.y=Math.atan2(state.pos.z-map.boss.z,map.boss.x-state.pos.x)+.8-6*state.strike;
   slash.material.opacity=state.strike/.26;
  }
  const escort=state.challenge.levelId==='m1';
  civilian.visible=!escort||!state.challenge.complete;
  const person=!escort?{x:map.exit.x-1,z:map.exit.z}:state.challenge.done.length?state.companion:map.sites[0];
  civilian.position.set(person.x,.92,person.z);
  for(const {f,m} of obstacles){
    const dx=f.x-state.pos.x,dz=f.z-state.pos.z;
    const front=(dx+dz)*.707;
    const across=Math.abs(dx-dz)*.707;
    m.opacity=front>0&&front*.56<f.h+1&&across<(f.w+f.d)*.39+.5?.24:1;
  }
  exitMarker.visible=state.challenge.complete&&!state.boss?.hp&&!state.complete;
  if(!state.boss)return;
  bossArt.visible=state.challenge.complete&&state.boss.hp>0;
  const b=state.boss,zone=danger(state);
  const row=bosses.entries[state.challenge.levelId];
  const [x,y,w,h]=row.frames[b.stage==='windup'?1:b.stage==='active'?2:0].rect;
  bossTexture.repeat.set(w/bosses.size[0],h/bosses.size[1]);
  bossTexture.offset.set(x/bosses.size[0],1-(y+h)/bosses.size[1]);
  const warning=bossArt.visible&&b.stage!=='recovery';
  telegraph.visible=warning&&zone.pattern!=='lunge';
  telegraph.scale.setScalar(zone.range/3);
  lane.visible=warning&&zone.pattern==='lunge'&&b.aim!=null;
  lane.scale.y=zone.range;
  lane.rotation.y=-zone.aim-Math.PI/2;
  lane.position.set(map.boss.x+Math.cos(zone.aim)*zone.range/2,.08,map.boss.z+Math.sin(zone.aim)*zone.range/2);
  lane.material.opacity=b.stage==='active'?.85:.38;
  bossArt.material.color.setHex(b.stage==='recovery'?0xbfeeff:0xffffff);
  exitMarker.visible=state.challenge.complete&&state.boss.hp<=0&&!state.complete;
 }
 function preview(){
  cameraAt(-4,1);
  civilian.visible=true;
  civilian.position.set(map.sites[0].x,.92,map.sites[0].z);
  siteMarkers.forEach(site=>site.mesh.visible=false);
  renderer.render(scene,camera);
 }
 const projected=new T.Vector3();
 function project(point){
  projected.set(point.x,point===map.boss?3.6:2.2,point.z).project(camera);
  return {x:(1+projected.x)*50,y:(1-projected.y)*50};
 }
 function setZoom(v){zoom=T.MathUtils.clamp(v,.65,1.75);resize();}
 function dispose(){closed=true;ro.disconnect();for(const local of locals)local.material.map.dispose();scene.traverse(o=>{if(o.geometry&&o.geometry!==actorGeometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose();});actorGeometry.dispose();for(const t of [neighbor,shared,standing,bossTexture,...groundTextures,...roofClones])t?.dispose();for(const m of actorMaterials.values()){m.map.dispose();m.dispose();}for(const t of textures.values())t.dispose();if(architecture)for(const t of Object.values(architecture.maps))t.dispose();renderer.dispose();}
 return {id:map.id,preview,project,scene,camera,renderer,setActor,draw,sync,setZoom,dispose};
}
