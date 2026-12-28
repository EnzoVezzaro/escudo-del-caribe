import {instrument,familyStage} from './interface.js';
let instruments;
import {castRoot} from './art.js';
import {archive} from './campaign.js';
import {district} from './layout.js';
import {makeDistrictScene} from './district-scene.js';
import {changeSeal,createPilot,pilotTick,pilotInteract,switchPilot,objective,advancePilot,checkpointKey,restorePilot} from './pilot-state.js';
import {FAMILIES} from '../data.js';
import {activeMember,getCurrent} from '../progression.js';

const presses=new Set();
const $=id=>document.getElementById(id),keys=new Set(),choose=$('family');
let view,st,paused=false,loading=false,zoom=1,prior=0,raf,elapsed=0,flip=false,action='',saved;
function write(id,value){
 const el=$(id);
 if(el.textContent!==value)el.textContent=value;
}
function save(){
 if(!st)return;
 try{localStorage.setItem(checkpointKey(st.campaign.familyId),JSON.stringify(st));}
 catch{write('error','No se pudo guardar la partida local.');}
}
function artwork(path,alt=''){
 const img=new Image();
 img.alt=alt;img.src='./assets/'+path;
 img.onerror=()=>write('error','Falta arte · '+path);
 return img;
}
function menu(){
 const f=FAMILIES.find(f=>f.id===choose.value);
 write('story',f.className+' · '+f.cash+' solarios · Deuda '+f.debt);
 for(const group of $('cast').children)group.setAttribute('aria-pressed',String(group.dataset.family===f.id));
 for(const row of $('identities').children)row.hidden=row.dataset.family!==f.id;
 write('surname',f.name);
 $('party').replaceChildren();
 f.generations[0].forEach((m,i)=>{
  const img=artwork(castRoot.slice('./assets/'.length)+'portraits/'+m.id+'.webp',m.name);
  const button=document.createElement('button');
  button.title=(i+1)+' · '+m.name+' · '+m.role;
  button.append(img.cloneNode());button.onclick=()=>{button.blur();selectMember(i);};
  $('party').append(button);
 });
 saved=checkpoint(f.id);
 $('begin').disabled=false;
 $('resume').hidden=saved?.campaign.familyId!==f.id;
}
for(const f of FAMILIES)choose.add(new Option(f.name,f.id));
choose.onchange=menu;
function checkpoint(id){
 try{
  const slot=restorePilot(localStorage.getItem(checkpointKey(id)));
  return slot?.campaign.familyId===id?slot:null;
 }catch{return null;}
}
// Reuse the real district renderer for intro, title and family selection.
let openingPromise=null,openingFrame=0;
function stopOpening(){if(openingFrame)cancelAnimationFrame(openingFrame);openingFrame=0;}
async function openingView(){
 if(view)return view;
 if(!openingPromise){
  openingPromise=makeDistrictScene($('district'),'pilot-and-candidates',district('m1')).then(scene=>{
   view=scene;view.preview();
   write('openingStatus','');
   const base=view.camera.position.clone();
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const t0=performance.now();
   const stage=now=>{
    if(!view||!$('selection').hidden||$('hud').hidden===false)return;
    const time=Math.min(1,(now-t0)/3200);
    view.camera.position.copy(base);
    view.camera.position.x+=1.2*(1-time);
    view.camera.position.z-=1.2*(1-time);
    view.camera.lookAt(-4,.2,1);
    view.renderer.render(view.scene,view.camera);
    if(!reduced&&time<1)openingFrame=requestAnimationFrame(stage);
    else openingFrame=0;
   };
   if(!reduced)openingFrame=requestAnimationFrame(stage);
   return view;
  }).catch(error=>{openingPromise=null;write('openingStatus','No se pudo cargar el distrito');write('error',error.message);throw error;});
 }
 return openingPromise;
}
void openingView().catch(()=>{});
const introKey='escudo:omitIntro';
try{$('omitIntro').checked=localStorage.getItem(introKey)==='1';}catch{}
$('omitIntro').onchange=()=>{
 try{localStorage.setItem(introKey,$('omitIntro').checked?'1':'0');}
 catch{$('omitIntro').checked=!$('omitIntro').checked;alert('No se pudo guardar el ajuste.');}
};
function options(open){
 if(loading)return;
 $('openingMenu').hidden=open;
 $('titleOptions').hidden=!open;
 $(open?'omitIntro':'preferences').focus();
}
$('preferences').onclick=()=>options(true);
$('closeOptions').onclick=()=>options(false);
$('title').onkeydown=e=>{if(e.key==='Escape'&&!$('titleOptions').hidden)options(false);};
function skip(){
 if($('intro').hidden)return;
 $('intro').hidden=true;$('start').hidden=false;
 $('loadFamily').hidden=!FAMILIES.some(f=>checkpoint(f.id));
 $('enter').focus();
}
const timer=setTimeout(skip,$('omitIntro').checked||matchMedia('(prefers-reduced-motion: reduce)').matches?0:3400);
$('skip').onclick=()=>{clearTimeout(timer);skip();};
$('skip').focus();
$('enter').onclick=()=>openFamilies(false);
$('loadFamily').onclick=()=>openFamilies(true);
async function openFamilies(continuing){
 if(loading)return;
 const slot=continuing&&FAMILIES.find(f=>checkpoint(f.id));
 if(continuing&&!slot){$('loadFamily').hidden=true;$('enter').focus();return;}
 if(slot)choose.value=slot.id;
 const actionId=continuing?'loadFamily':'enter';
 loading=true;write(actionId,'Abriendo la plaza…');
 try{
  if(!$('cast').children.length)familyStage(FAMILIES,id=>{if(!loading){choose.value=id;menu();}});
  view??=await openingView();
  stopOpening();view.preview();
  $('title').hidden=true;$('selection').hidden=false;
  menu();(continuing&&saved?$('resume'):$('cast').children[choose.selectedIndex]).focus();
 }catch(e){write('error',e.message);}
 finally{loading=false;write(actionId,continuing?'Continuar':'Jugar');}
};
$('back').onclick=()=>{$('selection').hidden=true;$('title').hidden=false;$('enter').focus();};
$('continue').onclick=()=>pause();
$('return').onclick=()=>location.reload();
function selectMember(slot){
 if(st&&!loading&&!paused&&switchPilot(st,slot)){
  save();void actor().catch(e=>{write('error',e.message);pause();});
 }
}

function hud(){
 const c=st.campaign,m=activeMember(c),goal=objective(st);
 let hint='';
 if(goal.point){
  const x=goal.point.x-st.pos.x,z=goal.point.z-st.pos.z;
  const angle=Math.atan2((x+z)*.49,x-z);
  const distance=Math.hypot(x,z);
  hint=distance<1.8&&!st.boss?.hp?' · E':distance<1.8&&!st.challenge.complete?' · E':
    ' · '+'→↘↓↙←↖↑↗'[(Math.round(angle*4/Math.PI)+8)%8]+' '+Math.ceil(distance);
 }
 if(st.challenge.complete&&st.boss?.hp){
  hint+=st.boss.stage==='recovery'?' · J ahora':' · Esquiva';
 }
 if(st.complete&&st.challenge.levelId==='m1')hint=' · E';
 write('status',m.name+' · '+m.role+' · Salud '+st.hp+'/'+st.maxHp+' · Botín '+c.unbanked+' · Caja '+c.cash);
 instruments?.(st,goal.point,view);
 write('objective',goal.label+hint);
 write('notice',st.notice);
}
async function actor(){
 loading=true;
 try{
  for(const [i,button] of Array.from($('party').children).entries())button.setAttribute('aria-pressed',String(st.campaign.activeSlot===i));
  const info=await view.setActor(activeMember(st.campaign).id,st.pos.x,st.pos.z);
  write('warning','Arte candidato · '+(info.animated?'Una dirección':'Personaje estático')+' · H archivo histórico');
  elapsed=0;
 }finally{loading=false;}
}
async function start(resume){
 if(loading||$('selection').hidden)return;
 if(!resume&&saved&&!confirm('¿Reemplazar el progreso de esta familia en el piloto?'))return;
 loading=true;
 const next=resume?saved:createPilot(choose.value);
 choose.disabled=$('back').disabled=true;
 try{
  write('error','');
  write('story','Abriendo '+getCurrent(next.campaign).title+'…');
  const map=district(next.challenge.levelId);
  if(view&&view.id!==map.id){view.dispose();view=null;}
  view??=await makeDistrictScene($('district'),'pilot-and-candidates',map);
  instruments=instrument(map,key=>handleKey({key,preventDefault(){}}));
  view.setZoom(zoom);
  st=next;
  await actor();
  $('start').hidden=true;
  $('hud').hidden=$('controls').hidden=false;
  paused=false;prior=0;keys.clear();presses.clear();save();
  const entry=getCurrent(st.campaign);
  write('chapter',entry.dateLabel+(entry.kind==='chapter'?' · Capítulo '+entry.chapter:''));
  write('chapterName',entry.title);
  $('arrival').animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:4600});
  raf=requestAnimationFrame(frame);
 }catch(e){view?.dispose();view=null;st=null;menu();$('start').hidden=false;$('hud').hidden=$('controls').hidden=true;write('error','No se pudo abrir el distrito · '+e.message);}
 finally{choose.disabled=$('back').disabled=false;loading=false;}
}
$('begin').onclick=()=>start(false);
$('resume').onclick=()=>start(true);
function frame(t){
 raf=requestAnimationFrame(frame);
 const dt=Math.min(.06,(t-(prior||t))/1000);prior=t;
 if(loading||paused)return;
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 const h=held('d','arrowright')-held('a','arrowleft'),v=held('s','arrowdown')-held('w','arrowup');
 const deaths=st.campaign.defeats,boss=st.boss?.hp;
 pilotTick(st,dt,{x:(h+v)/Math.SQRT2,z:(v-h)/Math.SQRT2,dodge:presses.has(' '),attack:keys.has('j')||presses.has('j'),run:keys.has('shift')});
 presses.clear();
 if(deaths!==st.campaign.defeats||boss&&!st.boss?.hp)save();
 const next=st.hurt?'hurt':st.evade?'dodge':st.strike?'attack':st.interact?'interact':st.moving?(keys.has('shift')?'run':'walk'):'idle';
 elapsed=action===next?elapsed+dt:0;action=next;
 if(h)flip=h<0;
 if(st.strike){const point=objective(st).point;if(point)flip=point.x-point.z<st.pos.x-st.pos.z;}
 view.sync(st);view.draw(st.pos.x,st.pos.z,action,elapsed,flip);hud();
}
function pause(){
 paused=!paused;$('pause').hidden=!paused;keys.clear();presses.clear();save();hud();
}
window.addEventListener('keydown',handleKey);
function handleKey(e){
 if(!st||loading||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k===' '||k.startsWith('arrow'))e.preventDefault();
 if(e.repeat)return;
 if(k==='h'||(k==='escape'&&!$('history').hidden)){
  if(!$('history').hidden){$('history').hidden=true;pause();return;}
  if(paused)return;
  pause();$('pause').hidden=true;
  const note=archive[st.challenge.levelId];
  write('context',note.context);write('source',note.source);write('fiction',note.fiction);
  $('history').hidden=false;return;
 }
 if(k==='escape'){pause();return;}
 if(paused){
  if(k==='m')location.reload();
  return;
 }
 keys.add(k);
 if(k===' '||k==='j')presses.add(k);
 if(k==='q'&&changeSeal(st))save();
 if(k==='e'){
  if(st.complete){if(advancePilot(st)){
   keys.clear();presses.clear();save();cancelAnimationFrame(raf);
   saved=st;view.dispose();view=null;void start(true);
  }}
  else if(pilotInteract(st))save();
 }else if(['1','2','3'].includes(k))selectMember(Number(k)-1);
}
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('resize',()=>{if(!st&&view)view.preview();});
window.addEventListener('blur',()=>{keys.clear();presses.clear();if(st&&!paused&&!loading)pause();});
$('district').addEventListener('wheel',e=>{
 if(!view||paused)return;
 e.preventDefault();zoom=Math.max(.65,Math.min(1.75,zoom+Math.sign(e.deltaY)*.12));view.setZoom(zoom);
},{passive:false});
window.addEventListener('pagehide',e=>{save();if(!e.persisted){cancelAnimationFrame(raf);view?.dispose();}});
window.__OHMYGAME_PLAYTEST__={snapshot:()=>st?{
 mode:paused?'pause':'play',entry:st.challenge.levelId,member:activeMember(st.campaign).id,
 family:st.campaign.familyId,action,position:st.pos,objective:objective(st),hp:st.hp,
 boss:st.boss,done:st.challenge.done,cash:st.campaign.cash,loot:st.campaign.unbanked,
 defeats:st.campaign.defeats,complete:st.complete,zoom,art:'candidate'
}:{mode:'menu',error:$('error').textContent}};
