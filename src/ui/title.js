import {FAMILIES,TAG_INFO} from '../data.js';
import {mount,esc} from './dom.js';
let first=true;
export function renderTitle({saved,onStart,onContinue,onArchive,onSea,select}){
  let index=Math.max(0,FAMILIES.findIndex(f=>f.id===saved?.familyId));
  const root=mount(`<img class="seal" src="./assets/branding/logo.png" alt="Escudo del Caribe">
    <h1>Elige tu familia</h1>
    <nav class="lineup">${FAMILIES.map(f=>`<button data-family="${f.id}"><b>${esc(f.name)}</b><span>${f.generations[0].map(m=>`<i title="${esc(m.role)}">${TAG_INFO[m.tags[0]].icon}</i>`).join('')}</span></button>`).join('')}</nav>
    <div class="house"><strong></strong><small></small><button id="play">Jugar</button></div>
    <footer><button id="btn-title-archive">Archivo</button>${saved?'<button id="btn-continue">Continuar · '+saved.year+'</button>':''}<button id="sea-training">Rescate marítimo</button></footer>
    ${first?'<button id="skip"><img src="./assets/branding/logo.png" alt="Escudo del Caribe"><span>Saltar ▸</span></button>':''}`,'casting');
  const splash=root.querySelector('#skip');
  if(splash){
    first=false;splash.focus();
    splash.onclick=()=>splash.remove();
    setTimeout(()=>splash.remove(),2200);
  }
  const buttons=Array.from(root.querySelectorAll('[data-family]'));
  function choose(i){
    index=i; select(i);
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
    const f=FAMILIES[i];
    root.querySelector('.house strong').textContent=f.name;
    root.querySelector('.house small').textContent=f.className+' · '+f.cash+' solarios · '+f.debt+' de deuda';
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  root.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      choose((index+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length);
      buttons[index].focus();
    }
  };
  choose(index);
  root.querySelector('#play').onclick=()=>onStart(FAMILIES[index].id);
  root.querySelector('#btn-title-archive').onclick=onArchive;
  root.querySelector('#sea-training').onclick=onSea;
  if(saved)root.querySelector('#btn-continue').onclick=()=>onContinue(saved);
}
