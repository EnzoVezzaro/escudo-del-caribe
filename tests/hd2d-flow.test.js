import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {routeTo} from '../src/routes.js';
import {FAMILIES} from '../src/data.js';
import {activeMember,activeMembers,canOpenGate,getCurrent} from '../src/progression.js';
import {district,canStand,verifyLayout} from '../src/hd2d/layout.js';
import {changeSeal,pilotTick,pilotInteract,createPilot,switchPilot,objective,restorePilot,advancePilot} from '../src/hd2d/pilot-state.js';

function walk(st){
 const path=routeTo(st.pos,objective(st).point,(x,z)=>canStand(district(st.challenge.levelId),x,z,.58),1.1);
 assert.ok(path);
 for(const point of path){
  for(let i=0;i<12;i++){
   const x=point.x-st.pos.x,z=point.z-st.pos.z;
   const length=Math.hypot(x,z);
   if(length<.09)break;
   pilotTick(st,1/60,{x:x/length,z:z/length});
   assert.ok(canStand(district(st.challenge.levelId),st.pos.x,st.pos.z));
  }
 }
}
for(const f of FAMILIES)test('Ruta sin teletransporte · '+f.name,()=>{
 let st=createPilot(f.id);
 for(const id of ['m1','m2']){
  assert.equal(getCurrent(st.campaign).id,id);
  for(let i=0;i<3;i++){
   walk(st);assert.ok(pilotInteract(st),JSON.stringify([id,i,st.pos,objective(st)]));assert.equal(pilotInteract(st),false);
   st=restorePilot(JSON.stringify(st));assert.ok(st);
  }
  walk(st);
  if(id==='m2'){
   assert.equal(st.boss,null);
   const hp=st.hp;
   pilotTick(st,.1,{attack:true});assert.equal(st.strike,0);assert.equal(st.hp,hp);
   assert.equal(pilotInteract(st),false);
   for(const n of [2,1,1]){
    for(let j=0;j<n;j++)assert.ok(changeSeal(st));
    assert.ok(pilotInteract(st));
    st=restorePilot(JSON.stringify(st));
   }
   assert.equal(st.matched,3);
  }else{
  for(let i=0;i<2400&&st.boss.hp;i++){

   pilotTick(st,1/60,{attack:true,dodge:st.boss.stage==='windup'&&st.boss.elapsed>.76});
  }
  assert.equal(st.boss.hp,0,JSON.stringify([id,st.pos,st.campaign.defeats]));
  walk(st);
  }
  const party=activeMembers(st.campaign),allows=m=>canOpenGate(getCurrent(st.campaign),m);
  switchPilot(st,party.findIndex(m=>!allows(m)));
  assert.equal(pilotInteract(st),false);
  switchPilot(st,party.findIndex(allows));
  assert.ok(allows(activeMember(st.campaign)));
  const total=st.campaign.cash+st.campaign.unbanked;
  assert.ok(pilotInteract(st));assert.equal(st.campaign.cash,total);
  assert.equal(pilotInteract(st),false);
  assert.equal(st.campaign.defeats,0);
  assert.ok(advancePilot(st));
 }
 assert.deepEqual(st.campaign.completed,['m1','m2']);
});
test('La derrota por embestidas conserva caja y reinicia el tramo',()=>{
 const st=createPilot('marin'),cash=st.campaign.cash;
 for(let i=0;i<3;i++){walk(st);pilotInteract(st);}
 walk(st);assert.ok(st.campaign.unbanked);
 for(let i=0;i<1800&&!st.campaign.defeats;i++)pilotTick(st,1/60);
 assert.equal(st.campaign.defeats,1);
 assert.equal(st.campaign.cash,cash);assert.equal(st.campaign.unbanked,0);
 assert.deepEqual(st.pos,district('m1').spawn);
 walk(st);assert.ok(pilotInteract(st));
});
test('El selector usa únicamente archivos indexados y clips disponibles',()=>{
 const base='public/assets/season1-candidates-28/';
 const read=p=>JSON.parse(readFileSync(base+p));
 const index=read('index.json'),atlas=read('motion/marin-shared.json'),cast=read('cast/manifest.json'),boss=read('boss/manifest.json');
 for(const path of ['motion/'+atlas.atlas,'cast/'+cast.atlas,'boss/'+boss.atlas,'levels/m3/037.png','npc/npcs-1.png']){
  assert.ok(index.files[path]&&existsSync(base+path),path);
 }
 for(const f of FAMILIES)for(const m of f.generations[0]){
  assert.ok(cast.frames[m.id]);
  if(f.id==='marin')for(const action of ['idle','walk','run','interact','attack','hurt','dodge'])
   assert.ok(atlas.clips[m.id+'/'+action+'-down-right'].frames.length);
 }
});
test('Una esquiva que intercepta el golpe no recibe el mismo ataque dos veces',()=>{
 const st=createPilot('marin');
 for(let i=0;i<3;i++){walk(st);pilotInteract(st);}
 walk(st);
 while(st.boss.stage!=='windup'||st.boss.elapsed<.66)pilotTick(st,1/60);
 const hp=st.hp;
 pilotTick(st,1/60,{dodge:true});
 for(let i=0;i<30;i++)pilotTick(st,1/60);
 assert.equal(st.boss.stage,'recovery');
 assert.equal(st.hp,hp);
});
test('Guardado roto y posición imposible quedan fuera de Continuar',()=>{
 assert.equal(restorePilot('{'),null);
 const st=createPilot('marin');
 st.pos={x:0,z:0};
 assert.equal(restorePilot(JSON.stringify(st)),null);
});
import {drafts} from '../src/hd2d/layout.js';
import {LEVELS,encounterFor,archive} from '../src/hd2d/campaign.js';
import {individualMotion,validateMotion} from '../src/hd2d/art.js';
test('14 geometrías distintas y sitios accesibles según el contrato de campaña',()=>{
 const maps=[district('m1'),district('m2'),...drafts];
 assert.deepEqual(maps.map(m=>m.id),LEVELS.map(l=>l.id));
 assert.equal(new Set(maps.map(m=>JSON.stringify(m.footprints))).size,14);
 for(const m of maps){
  assert.deepEqual(verifyLayout(m),[],m.id);
  if(m.kit)assert.ok(existsSync('public/assets/season1-candidates-28/'+m.kit+'manifest.json'));
 }
});
test('Archivo y rescate civil no activan criaturas',()=>{
 for(const level of LEVELS)if(!['m1','m4','m11'].includes(level.id))assert.equal(encounterFor(level.id),null);
 assert.ok(archive.m2.fiction.includes('Félix'));
 assert.ok(!archive.m2.context.includes('Félix'));
});
test('Entregas de movimiento y arte del archivo existen en disco',()=>{
 const root='public/assets/season1-candidates-28/';
 for(const id of individualMotion){
  const m=validateMotion(id,JSON.parse(readFileSync(root+'motion/'+id+'.json')));
  const png=readFileSync(root+'motion/'+m.image);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[m.atlas.width,m.atlas.height]);
 }
 const {files}=JSON.parse(readFileSync(root+'index.json'));
 for(const f of district('m2').footprints)if(f.asset.startsWith('levels/'))assert.ok(files[f.asset]);
});
test('La partida de 1966 anterior conserva el patrimonio sin reactivar el combate',()=>{
 const old=createPilot('marin');
 old.campaign.index=1;old.campaign.year=1966;old.campaign.completed=['m1'];
 old.campaign.unbanked=4;old.boss.id='censor';
 old.challenge={levelId:'m2',mode:'match',goal:3,done:['libro','legajo'],complete:false,failed:0};
 const loaded=restorePilot(JSON.stringify(old));
 assert.equal(loaded.boss,null);assert.equal(loaded.campaign.unbanked,4);
 assert.equal(loaded.campaign.cash,old.campaign.cash);
 assert.deepEqual(loaded.pos,district('m2').spawn);
 assert.equal(objective(loaded).point.id,'acta');
});
