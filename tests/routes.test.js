import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {World} from '../src/world.js';
import {buildCity} from '../src/render/city.js';
import {encargos,ARENAS,TIMELINE,NPCS,GATE_SPOTS,MEMORIAL_SPOT} from '../src/data.js';
import {routeTo} from '../src/routes.js';

// Se omite la pintura de texturas. La geometría, puertas y colisiones son las del juego.
const ctx=new Proxy({}, {get:(_,key)=>key==='measureText'?()=>({width:32}):()=>({addColorStop(){}})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const city=buildCity(new THREE.Scene(),{shadowMap:{}});
delete globalThis.document;
for(const entry of TIMELINE) test('Ruta transitable · '+entry.id,()=>{
  const w=Object.assign(Object.create(World.prototype),{entry,city,gateParts:[],flags:{gateOpen:false},fxLayer:new THREE.Group()});
  const npc=NPCS[entry.npc];
  if(entry.kind==='chapter')w.spawnGate(entry);
  let start=w.spawnNear(npc.x,npc.z);
  const travel=(point,reach)=>{
    const path=routeTo(start,point,(x,z)=>w.canStand(x,z,.35),reach);
    assert.ok(path,JSON.stringify({start,point}));
    start=path.at(-1)||start;
  };
  travel(npc,1.8);
  if(entry.marks){
    for(const mark of entry.marks)travel(mark,1.42);
    travel(npc,1.8);
  }else{
    const arena=ARENAS[entry.arena];
    travel(w.findOpenSpot(arena.x,arena.z,1.5,3.2,.42,0),1.42);
    travel(GATE_SPOTS[entry.gate],1.42);
    w.flags.gateOpen=true;
    travel(MEMORIAL_SPOT,1.42);
  }
});

for(const [name,task] of Object.entries(encargos))test('Encargo del sur · '+name,()=>{
  const w=Object.assign(Object.create(World.prototype),{city});
  assert.ok(routeTo(MEMORIAL_SPOT,task,(x,z)=>w.canStand(x,z,.35),1.4));
});
