import {district,moveOnMap,canStand} from './layout.js';
import {encounterFor,startChallenge,challengeAction,createBossState,bossStep,bossDamage,levelById,ARCHETYPES,bossPattern} from './campaign.js';
import * as P from '../progression.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const sequence={m1:[0,1,2],m2:[1,0,2]};
export const checkpointKey=family=>'escudo:district:v1:'+family;

export function createPilot(familyId,campaign=P.createGame(familyId)){
 const id=P.getCurrent(campaign).id;
 if(familyId!==campaign.familyId)throw Error('Distrito no habilitado');
 const map=district(id);
 const stats=P.memberStats(campaign,P.activeMember(campaign));
 return {campaign,pos:{...map.spawn},hp:stats.hp,maxHp:stats.hp,challenge:startChallenge(id),
  boss:encounterFor(id)?createBossState(id):null,seal:0,matched:0,cooldown:0,evade:0,dodgeCd:0,hurt:0,strike:0,interact:0,
  combo:0,chain:0,complete:false,notice:'',trail:[],companion:{...map.spawn},moving:false};
}
export function switchPilot(st,slot){
 if(st.complete||!Number.isInteger(slot)||slot===st.campaign.activeSlot)return false;
 const member=P.switchMember(st.campaign,slot);
 if(!member)return false;
 st.maxHp=P.memberStats(st.campaign,member).hp;
 st.hp=Math.min(st.hp,st.maxHp);
 st.notice='';
 return true;
}
const seals=['Libro','Legajo','Acta'];
const register=[2,0,1];
export function changeSeal(st){
 if(st.challenge.levelId!=='m2'||!st.challenge.complete||st.matched>=3||distance(st.pos,district('m2').exit)>=1.8)return false;
 st.seal=(st.seal+1)%3;
 st.notice='';
 return true;
}
export function objective(st){
 const map=district(st.challenge.levelId);
 const {levelId,done,complete}=st.challenge;
 if(st.complete)return {label:levelId==='m11'?'Ver el epílogo':'Continuar al próximo capítulo'};
 if(!complete){
  const point=map.sites[sequence[levelId]?.[done.length]??done.length];
  const label=levelId==='m1'?['Recoge a los vecinos','Acompaña al grupo al corredor','Llega al refugio de la plaza'][done.length]:
    levelId==='m2'?['Recoge el primer registro','Recupera el legajo del barrio','Reúne las actas de la plaza'][done.length]:point.id.replaceAll('-',' ');
  return {point,label};
 }
 if(st.boss?.hp>0)return {point:map.boss,label:levelById(levelId).boss.name+' · '+Math.ceil(st.boss.hp)+' PV'};
 if(levelId==='m2'&&st.matched<3){
  const close=distance(st.pos,map.exit)<1.8;
  return {point:map.exit,label:close?
   'Don Félix · '+(st.matched+1)+'/3 · Pide '+seals[register[st.matched]]+' · Sello '+seals[st.seal]+' (Q cambiar)':
   'Lleva las copias al encargado del archivo'};
 }
 const entry=P.getCurrent(st.campaign);
 return {point:map.exit,label:P.canOpenGate(entry,P.activeMember(st.campaign))?
  (levelId==='m2'?'Deposita las copias firmadas':'Abre el paso y consolida el botín'):'Cambia a alguien con '+entry.gateSkill};
}
export function danger(st){
 const map=district(st.challenge.levelId);
 const b=st.boss,pattern=bossPattern(b.pattern,b.phase,b.index);
 const range=ARCHETYPES[pattern].range+.45*b.phase;
 const dx=st.pos.x-map.boss.x,dz=st.pos.z-map.boss.z;
 const aim=b.aim??0;
 const inRange=pattern==='lunge'?
   Math.abs(dx*Math.sin(aim)-dz*Math.cos(aim))<1.1 &&
   dx*Math.cos(aim)+dz*Math.sin(aim)>=0 && dx*Math.cos(aim)+dz*Math.sin(aim)<=range:
   Math.hypot(dx,dz)<=range;
 return {range,pattern,aim,inRange};
}
function escort(st){
 if(st.challenge.levelId!=='m1'||!st.challenge.done.length||st.challenge.complete)return;
 const last=st.trail.at(-1)??st.companion;
 if(distance(last,st.pos)>.12)st.trail.push({...st.pos});
 if(st.trail.length>7)st.companion=st.trail.shift();
}
export function pilotTick(st,dt,input={}){
 if(!Number.isFinite(dt)||dt<0||dt>.25)throw Error('Invalid timestep');
 if(st.complete)return st;
 for(const key of ['cooldown','evade','dodgeCd','hurt','strike','chain','interact'])st[key]=Math.max(0,st[key]-dt);
 const stats=P.memberStats(st.campaign,P.activeMember(st.campaign));
 const ix=Number(input.x)||0,iz=Number(input.z)||0,len=Math.max(1,Math.hypot(ix,iz));
 if(input.dodge&&!st.dodgeCd){st.evade=.29;st.dodgeCd=.8;}
 const speed=stats.speed*(st.evade?2.1:input.run?1.35:1);
 const map=district(st.challenge.levelId);
 const pos=moveOnMap(map,st.pos,ix/len*speed*dt,iz/len*speed*dt);
 st.moving=distance(st.pos,pos)>.001;
 st.pos=pos;
 escort(st);
 const attack=st.challenge.complete&&st.boss?.hp>0&&input.attack&&!st.cooldown&&!st.evade;
 if(attack){
  st.combo=st.chain?st.combo%3+1:1;st.chain=.76;st.strike=.26;st.cooldown=.32*stats.cooldown;
 }
 const gap=map.boss?distance(st.pos,map.boss):Infinity;
 if(st.challenge.complete&&st.boss?.hp>0&&gap<12){
  if(st.boss.aim==null)st.boss.aim=Math.atan2(st.pos.z-map.boss.z,st.pos.x-map.boss.x);
  const zone=danger(st);
  const result=bossStep(st.boss,dt,{inRange:zone.inRange,evading:st.evade>0});
  if(result.state.index!==st.boss.index)delete result.state.aim;
  st.boss=result.state;
  if(result.hit){st.hp--;st.hurt=.22;}
  if(st.hp>0&&attack&&gap<3.1){
   st.boss=bossDamage(st.boss,stats.atk*(st.combo===3?2:1));
   if(!st.boss.hp)P.addLoot(st.campaign,12);
  }
 }
 if(st.hp<=0){
  const {lost}=P.applyDefeat(st.campaign);
  st.campaign.flags.relic=false;
  Object.assign(st,createPilot(st.campaign.familyId,st.campaign));
  st.notice='Reagrupados · '+lost+' de botín perdido';
 }
 return st;
}
export function pilotInteract(st){
 if(st.complete)return false;
 const {point}=objective(st);
 if(distance(st.pos,point)>=1.8)return false;
 const c=st.campaign;
 if(!st.challenge.complete){
  st.challenge=challengeAction(st.challenge,st.challenge.mode,{id:point.id,role:P.activeMember(c).id});
  if(st.challenge.done.length===1)st.companion={...st.pos};
  P.addLoot(c,2);
  st.interact=.32;st.notice='';
  if(st.challenge.complete)c.flags.relic=true;
  return true;
 }
 if(st.challenge.levelId==='m2'&&st.matched<3){
  if(st.seal!==register[st.matched]){
   st.notice='Don Félix · Revisa el sello antes de guardar la copia.';
   return false;
  }
  st.matched++;st.interact=.32;
  st.notice=st.matched===3?'Las tres copias están cotejadas.':'Copia cotejada.';
  return true;
 }
 if(st.boss?.hp||!P.openGate(c,P.activeMember(c)))return false;
 const result=P.completeEntry(c,P.activeMember(c));
 if(!result.ok)return false;
 st.complete=true;
 st.notice='Consolidados '+result.banked+' solarios';
 return true;
}
export function advancePilot(st){
 if(!st.complete||st.challenge.levelId==='m11')return false;
 do{P.advanceEntry(st.campaign);}while(P.getCurrent(st.campaign).kind==='interlude');
 Object.assign(st,createPilot(st.campaign.familyId,st.campaign));
 return true;
}
export function restorePilot(raw){
 try{
  const data=JSON.parse(raw),c=P.deserialize(JSON.stringify(data.campaign));
  if(!c)return null;
  // Save from the retired 1966 combat prototype: keep the household and earned funds.
  if(P.getCurrent(c).id==='m2'&&data.boss?.id==='censor'){
   const migrated=createPilot(c.familyId,c);
   migrated.challenge=data.challenge;
   migrated.complete=c.completed.includes('m2');
   migrated.matched=migrated.complete?3:0;
   migrated.notice='Archivo de 1966 · partida adaptada al nuevo barrio.';
   return migrated;
  }
  if(!canStand(district(P.getCurrent(c).id),data.pos.x,data.pos.z))return null;
  const initial=createPilot(c.familyId,c);
  if(data.challenge.levelId!==initial.challenge.levelId||data.boss?.id!==initial.boss?.id||
     !Number.isFinite(data.hp)||data.hp<=0||data.hp>initial.maxHp||
     (data.boss&&(!Number.isFinite(data.boss.hp)||data.boss.hp<0))||!Array.isArray(data.trail))return null;
  const q=data.challenge,sites=district(q.levelId).sites;
  if(!Array.isArray(q.done)||q.goal!==initial.challenge.goal||q.mode!==initial.challenge.mode||
    q.done.some((id,i)=>id!==sites[sequence[q.levelId]?.[i]??i]?.id)||
    q.complete!==(q.done.length===q.goal)||data.complete!==c.completed.includes(q.levelId)||
    !Number.isInteger(data.matched)||data.matched<0||data.matched>3)return null;
  return {...initial,...data,campaign:c};
 }catch{return null;}
}
