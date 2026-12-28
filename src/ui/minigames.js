import {mount,esc} from './dom.js';
import {routeTo} from '../routes.js';

const bins=['verificado','atribuido','no-verificado'];
// Cada estación se alcanza con el movimiento y las colisiones del distrito.
export function runMinigame(mg,{hintAllowed,world},finish){
  const sequence=mg.type==='sequence', classify=mg.type==='classify';
  const total=sequence?mg.steps.length:classify?mg.items.length:1;
  let step=0,misses=0,travel=[],message='',arrive=null;
  const root=mount('', 'field');
  const p=world.player;
  const slots=sequence?mg.steps.map((_,i)=>{
    const a=i*Math.PI*2/total+.4;
    for(let k=0;k<24;k++){
      const x=p.x+3.1*Math.cos(a+k*.24),z=p.z+3.1*Math.sin(a+k*.24);
      if(world.canStand(x,z,.45)&&path({x,z})?.length)return {x,z};
    }
    return {x:p.x,z:p.z};
  }):[];
  function path(goal){return routeTo(p,goal,(x,z)=>world.canStand(x,z,.35),.45)}
  function draw(){
    const done=step===total;
    const answers=done?[]:sequence?mg.steps.map((text,id)=>({text,id})).filter(a=>a.id>=step):
      classify?bins.map((id,i)=>({id,text:['Verificado','Atribuido','Sin verificar'][i]})):mg.options;
    if(sequence&&answers.length>1)answers.push(...answers.splice(0,1+Math.floor(Math.random()*(answers.length-1))));
    const prompt=done?'Registro completo · +'+mg.xp+' solarios':classify?mg.items[step].text:mg.context;
    root.innerHTML='<h2>'+esc(mg.title)+' · '+step+'/'+total+'</h2>'+
      '<section><strong>'+esc(prompt)+'</strong><output aria-live="polite">'+esc(message||(!done&&hintAllowed?mg.hint:''))+'</output><div>'+
      answers.map((a,i)=>'<button data-opt="'+i+'"><b>'+(i+1)+'</b> '+esc(a.text)+'</button>').join('')+
      '</div>'+(done?'<button data-continue>Continuar ▸</button>':'<button data-leave>Seguir sin bonificación</button>')+'</section>';
    const buttons=[...root.querySelectorAll('[data-opt]')];
    buttons.forEach((btn,i)=>btn.onclick=()=>{
      const a=answers[i];
      const right=sequence?a.id===step:classify?a.id===mg.items[step].answer:a.correct;
      const resolve=()=>{
        message=sequence?(right?'✓ '+a.text:mg.hint):classify?mg.items[step].why:a.why;
        if(right)step++;else {misses++;message='Revisa la pista. '+message}
        draw();
      };
      if(!sequence)return resolve();
      travel=path(slots[a.id]);
      if(!travel){message='Camino cerrado. Vuelve a la mesa.';draw();return}
      arrive=resolve;
      buttons.forEach(b=>b.disabled=true);
      btn.classList.add('selected');
      world.spawnRing(slots[a.id].x,slots[a.id].z,1.3,'#ffcc56',1.2);
    });
    root.querySelector('[data-continue],[data-leave]').onclick=()=>finish(done,1+misses);
    root.querySelector('button').focus({preventScroll:true});
  }
  draw();
  return {
    key(k){if(/^[1-9]$/.test(k))root.querySelectorAll('[data-opt]')[Number(k)-1]?.click()},
    update(dt){
      world.time+=dt;
      world.updateFxs(dt);
      const intent={x:0,y:0};
      if(arrive){
        while(travel.length&&Math.hypot(travel[0].x-p.x,travel[0].z-p.z)<.12)travel.shift();
        if(!travel.length){const end=arrive;arrive=null;end()}
        else{
          const dx=travel[0].x-p.x,dz=travel[0].z-p.z;
          const f=Math.SQRT1_2/Math.max(Math.hypot(dx,dz),world.memberStats.speed*dt);
          intent.x=(dx-dz)*f;intent.y=-(dx+dz)*f;
        }
      }
      world.updatePlayer(dt,intent);
      world.updateCamera(dt);
    }
  };
}
