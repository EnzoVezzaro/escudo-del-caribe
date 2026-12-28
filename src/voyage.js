import * as THREE from 'three';
import {mount} from './ui/dom.js';
import {box} from './render/kit.js';
import {PixelActor} from './render/actors.js';

export const seaSource='https://caribbean.un.org/en/304421-us-strikes-caribbean-and-pacific-breach-international-law-says-un-rights-chief';
const jobs=[
  [22,4,'Recoge el botiquín de la boya'],
  [26,-1,'Rescata a la tripulante'],
  [24,-7,'Entrega los suministros'],
  [18,3,'Regresa al muelle con el testimonio'],
];

export function voyage(world,finish,cancel) {
  const {city,scene,camera}=world;
  const root=new THREE.Group();
  const boat=city.props.boats[0].g.clone();
  root.add(boat);
  scene.add(root);
  const cabin=new THREE.Group();
  boat.add(cabin);
  const paint=city.mats.flat('#ffedcc'),blue=city.mats.flat('#15465b');
  box(cabin,0,0.48,0,1.3,0.68,0.95,paint);
  box(cabin,0,0.84,0,1.32,0.28,0.98,blue);
  box(cabin,0,1.15,0,1.55,0.1,1.13,paint);
  box(cabin,0,1.24,0,0.18,0.17,0.18,city.mats.flat('#df4928'));
  for(const x of [-.55,0,.55]) box(cabin,x,.84,0,.06,.3,1,paint);
  const red=city.mats.flat('#dc3b24');
  for(const side of [-1,1]){
    for(const x of [-1.45,-.82,.91,1.24]){
      box(cabin,x,.4,side*.54,.035,.36,.035,paint);
    }
    box(cabin,-.1,.75,side*.54,2.75,.04,.04,paint);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.058,8,28),red);
    ring.position.set(.24,.68,side*.6);cabin.add(ring);
    for(const x of [.02,.46])box(cabin,x,.62,side*.6,.13,.12,.13,paint);
  }
  box(cabin,-.35,1.3,0,.035,.82,.035,blue);
  box(cabin,-.35,1.88,0,.63,.035,.035,paint);
  boat.scale.set(1.42,1.16,1.42);
  const buoy=new THREE.Mesh(new THREE.TorusGeometry(.84,.09,8,28),new THREE.MeshBasicMaterial({color:0xffbc4c}));
  buoy.rotation.x=Math.PI/2;
  root.add(buoy);
  const person=new PixelActor(root,world.manifest,'npc-maria',{size:1.7});
  person.setPosition(26,-.32,-1);
  const old=city.theme;
  city.setTheme('morning');
  const hidden=[world.hero.sprite,world.fxLayer,...world.enemies.map(e=>e.anim.sprite),city.props.boats[0].g].filter(o=>o.visible);
  hidden.forEach(o=>o.visible=false);
  let x=18,z=3,index=0,auto=false,paused=false,started=false;
  const keys=new Set(), abort=new AbortController();
  const options={signal:abort.signal};
  function exit(done){
    abort.abort();
    root.removeFromParent();
    cabin.traverse(o=>o.geometry?.dispose());
    buoy.geometry.dispose();buoy.material.dispose();person.dispose();
    hidden.forEach(o=>o.visible=true);
    city.setTheme(old);
    world.updateCamera(0,true);
    (done?finish:cancel)();
  }
  const intro=mount(`<section class="card"><div class="card-eyebrow">Interludio · 31 de octubre de 2025</div>
  <h2>Guardia en el canal</h2>
  <p>La ONU informó de ataques estadounidenses contra embarcaciones en el Caribe. La presunta vinculación de las lanchas con el narcotráfico es una alegación. Volker Türk, alto comisionado de la ONU, cuestionó la legalidad de los ataques y pidió que cesaran.</p>
  <p><a href="${seaSource}" target="_blank" rel="noopener" style="color:#ffdb91">Crónica de Naciones Unidas</a></p>
  <p><b>Ficción jugable.</b> Una avería deja a una pescadora a la deriva. Pilota la lancha con las flechas o WASD, o toca el rumbo para navegar. Pulsa E junto a cada señal.</p>
  <div class="card-actions"><button class="btn" data-back>Volver</button><button class="btn primary" data-sail>Zarpar</button></div></section>`);
  intro.querySelector('[data-back]').onclick=()=>exit(false);
  intro.querySelector('[data-sail]').onclick=()=>{
    started=true;
    const panel=mount('<button class="btn" data-stop>Pausa</button><button class="btn primary" data-course></button><button class="btn" data-port>Volver</button>','sea-panel');
    const course=panel.querySelector('[data-course]');
    const pause=panel.querySelector('[data-stop]');
    panel.querySelector('[data-port]').onclick=()=>exit(false);
    pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Seguir':'Pausa';keys.clear()};
    course.onclick=act;
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape') pause.click();
      if(paused)return;
      if(!e.repeat&&e.key.toLowerCase()==='e')act();
      if(e.key.startsWith('Arrow'))e.preventDefault();
      keys.add(e.key.toLowerCase());
    },options);
    window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()),options);
    window.addEventListener('blur',()=>keys.clear(),options);
  };
  function act(){
    if(!started||paused)return;
    const [tx,tz]=jobs[index];
    if(Math.hypot(tx-x,tz-z)>1.2){auto=!auto;return}
    auto=false;
    if(++index<jobs.length)return;
    started=false;
    const panel=mount(`<section class="card"><div class="card-eyebrow">Bitácora ficticia · investigación</div><h2>¿Qué queda en el registro?</h2>
    <p>La radio perdió la señal a las 18. La pescadora cree haber visto otra lancha entre la bruma. No hay segunda fuente.</p>
    <button class="btn" data-rumor>Confirmar dos embarcaciones</button>
    <button class="btn primary" data-record>Registrar la hora y atribuir el avistamiento a la testigo</button><p role="status"></p></section>`);
    panel.querySelector('[data-rumor]').onclick=()=>panel.querySelector('[role=status]').textContent='El registro de radio solo confirma la hora. Conserva la duda de la testigo.';
    panel.querySelector('[data-record]').onclick=()=>exit(true);
  }
  function update(dt){
    if(paused||!started)return;
    const [tx,tz,label]=jobs[index];
    const axis=(a,b)=>Number(keys.has(a)||keys.has(b));
    const u=axis('d','arrowright')-axis('a','arrowleft'),v=axis('s','arrowdown')-axis('w','arrowup');
    if(u||v)auto=false;
    const dx=auto?tx-x:u+v,dz=auto?tz-z:v-u;
    const scale=dt*4.2/Math.max(1,Math.hypot(dx,dz));
    x=THREE.MathUtils.clamp(x+dx*scale,17,31);
    z=THREE.MathUtils.clamp(z+dz*scale,-10,10);
    if(dx||dz)boat.rotation.y=Math.atan2(-dz,dx);
    world.time+=dt;city.update(dt,world.time);
    boat.position.set(x,.16+.08*Math.sin(world.time*3),z);
    boat.rotation.x=.08*Math.sin(world.time*2);
    buoy.position.set(tx,.24,tz);
    if(index>=2)person.setPosition(x-1.52*Math.cos(boat.rotation.y),.69,z+1.52*Math.sin(boat.rotation.y));
    person.update(dt);
    camera.position.set(x+11,6.8,z+9);camera.lookAt(x,0,z);camera.updateMatrixWorld();
    city.focus(camera,null);
    const distance=Math.hypot(tx-x,tz-z);
    if(distance<=1.2)auto=false;
    const arrow='→↘↓↙←↖↑↗'[(8+Math.round(Math.atan2(tx-x+tz-z,tx-x-tz+z)*4/Math.PI))%8];
    const button=document.querySelector('[data-course]');
    const text=label+' · '+(distance<=1.2?'E · Actuar':arrow+' '+Math.ceil(distance)+' m '+(auto?'· Detener':'· Navegar'));
    if(button.textContent!==text)button.textContent=text;
  }
  return {update,position:()=>({x,z,index})};
}
