import {castRoot} from './art.js';
const el=id=>document.getElementById(id);
const icon=name=>'./assets/pixy-icons/selected/'+name+'.png';

export function familyStage(families,onSelect){
 for(const family of families){
  const group=document.createElement('button'),row=document.createElement('span'),label=document.createElement('b');
  group.dataset.family=family.id;
  group.setAttribute('aria-label',family.name+' · '+family.className);
  const identities=document.createElement('span');
  identities.className='identities';
  identities.hidden=true;
  identities.dataset.family=family.id;
  el('identities').append(identities);
  const badges=document.createElement('span');
  badges.className='badges';
  for(const member of family.generations[0]){
   const portrait=new Image();
   portrait.src=castRoot+'cast/'+member.id+'.png';
   portrait.alt=member.name;portrait.title=member.name+' · '+member.role;
   row.append(portrait);
   const face=new Image(),person=document.createElement('span');
   face.src=castRoot+'portraits/'+member.id+'.webp';
   face.alt=member.role;
   person.title=portrait.title+' · '+member.tags.join(', ');
   person.append(face,member.name);
   identities.append(person);
   const badge=new Image();
   const symbol={fuerza:'anchor',cuidado:'heart',tecnica:'compass',archivo:'ledger',negociacion:'coin'};
   badge.src=icon(symbol[member.tags[0]]??'lantern');
   badge.alt=member.tags[0];badge.title=portrait.title;badges.append(badge);
  }
  label.textContent=family.name;
  group.append(row,label,badges);
  group.onclick=()=>onSelect(family.id);
  el('cast').append(group);
 }
}
function place(node,x,z,scale){
 node.style.left=50+(x-z)*scale+'%';
 node.style.top=50+(x+z)*scale+'%';
}
export function instrument(map,trigger){
 const streets=document.createElement('div');
 streets.id='streets';
 const scale=46/Math.hypot(map.bounds.maxX,map.bounds.maxZ)/Math.SQRT2;
 for(const f of map.footprints){
  const lot=document.createElement('i');
  place(lot,f.x,f.z,scale);
  lot.style.width=f.w*scale*Math.SQRT2+'%';lot.style.height=f.d*scale*Math.SQRT2+'%';
  streets.append(lot);
 }
 el('streets')?.remove();el('map').prepend(streets);
 const actions=el('actions');
 actions.replaceChildren();
 const commands=map.boss?[['j','anchor','Atacar'],[' ','compass','Esquivar'],['e','crate','Interactuar']]:
  [map.id==='m2'?['q','ledger','Cambiar sello']:['i','ledger','Inventario'],['e','crate','Interactuar'],['h','lantern','Archivo histórico']];
 for(const [key,name,title] of commands){
  const btn=document.createElement('button'),img=new Image(),label=document.createElement('kbd');
  img.src=icon(name);img.alt=title;btn.title=title;
  label.textContent=key===' '?'␣':key.toUpperCase();
  btn.append(img,label);actions.append(btn);
  btn.onclick=()=>{btn.blur();trigger(key);};
 }
 let hp=-1;
 return (st,point,view)=>{
  if(hp!==st.hp){
   hp=st.hp;el('hearts').replaceChildren();
   for(let i=0;i<st.maxHp;i++){
    const heart=new Image();heart.src=icon('heart');heart.alt='';
    if(i>=hp)heart.style.opacity=.26;
    el('hearts').append(heart);
   }
   el('hearts').setAttribute('aria-label','Salud '+hp+' de '+st.maxHp);
  }
  el('energy').value=1-st.dodgeCd/.8;
  place(el('player'),st.pos.x,st.pos.z,scale);
  el('destination').hidden=!point;
  el('pin').hidden=true;
  if(!point)return;
  place(el('destination'),point.x,point.z,scale);
  const pos=view.project(point);
  if(pos.x>4&&pos.x<96&&pos.y>9&&pos.y<91){
   const pin=el('pin');
   pin.hidden=false;pin.style.left=pos.x+'%';pin.style.top=pos.y+'%';
   pin.textContent=point===map.boss?'!':Math.hypot(st.pos.x-point.x,st.pos.z-point.z)<1.8?'E':'!';
  }
 };
}
