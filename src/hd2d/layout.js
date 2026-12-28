// Geometry for the new HD-2D districts; independent of art and presentation.
// Coordinates in world units, x/z. Named sites and footprints, not painted backgrounds.
// Every m1 asset below is a reviewed semantic role of the M1 kit (semantic/m1.json);
// the six early pilot PNGs are retired from this district until m1 is visually accepted.
import { LEVELS } from './campaign.js';
const b=(asset,x,z,w,d,h=4,kind='prop')=>({asset,x,z,w,d,h,kind});
const s=(id,x,z,role=null)=>({id,x,z,role});
export const PILOT_LAYOUT={
 id:'m1', bounds:{minX:-28,maxX:28,minZ:-24,maxZ:24}, spawn:{x:-5,z:.6},
 /** Plaza de la fuente, calle del mercado, corredor con arco y esquina del puerto. */
 roof:'levels/m1/013.png',
 ground:{base:'levels/m1/044.png',tile:3.4,zones:[
  {asset:'levels/m1/042.png',x:0,z:0,r:7.2},
  {asset:'levels/m1/042.png',x:-2,z:8.5,w:4.2,d:7.5},
  {asset:'levels/m1/045.png',x:23,z:15.5,w:15,d:13,tile:3.8}
 ]},
 footprints:[
 // Perímetro: iglesia con campanario, filas coloniales, casas, tiendas, arco y muro del puerto.
 b('levels/m1/012.png',-20.5,-3,9.8,5.5,5.5,'building'),
 b('levels/m1/014.png',-21,9,5.6,5.5,5.5,'building'),
 b('levels/m1/015.png',-12,16,9,5,5.2,'building'),
 b('levels/m1/012.png',-6,-16.5,9.8,5.5,5.5,'building'),
 b('levels/m1/014.png',3.5,-17,5.6,5.5,5.5,'building'),
 b('levels/m1/015.png',13,-16,9,5,5.2,'building'),
 b('levels/m1/002.png',22.5,-15,6,7,6.5,'building'),
 b('levels/m1/012.png',21,3,9.8,5.5,5.5,'building'),
 b('levels/m1/011.png',-2,11,6.2,2.6,4.1,'building'),
 b('levels/m1/048.png',25,12,4.6,1.4,5.6,'building'),
 b('levels/m1/014.png',24.5,20,5.6,5.5,5.5,'building'),
 b('levels/m1/001.png',26,-18,1.2,1.2,7.4),
 // Closer colonial street edge frames the plaza instead of an empty forecourt.
 b('levels/m1/014.png',-15,-10,5.8,5.5,5.5,'building'),
 b('levels/m1/015.png',-13,-1,5.4,4.5,5.2,'building'),
 b('levels/m1/014.png',5,13.5,5.6,4.6,5.2,'building'),
 // Plaza: fuente central, flores de estación, bancos y farolas dobles.
 b('levels/m1/023.png',0,0,3.2,3.2,2.9),
 b('levels/m1/059.png',-2.4,2.4,.9,.9,1.25),b('levels/m1/059.png',2.4,2.4,.9,.9,1.25),
 b('levels/m1/060.png',2.4,-2.4,.9,.9,1.1),b('levels/m1/061.png',-2.4,-2.4,.9,.9,1.1),
 b('levels/m1/033.png',-6.5,3.5,2.1,.7,1.15),b('levels/m1/033.png',6.5,-3.5,2.1,.7,1.15),
 b('levels/m1/019.png',-5.5,-5.5,.5,.5,3.4),b('levels/m1/019.png',5.5,-5.5,.5,.5,3.4),
 b('levels/m1/019.png',-5.5,5.5,.5,.5,3.4),b('levels/m1/019.png',5.5,5.5,.5,.5,3.4),
 // Calle del mercado junto a la tienda norte.
 b('levels/m1/018.png',10.5,-9.5,3.4,2.2,2.7),b('levels/m1/018.png',16.5,-5.5,3.4,2.2,2.7),
 b('levels/m1/024.png',7,-10.5,1.7,1,1.6),b('levels/m1/035.png',14,-11.5,1.4,.9,1),
 b('levels/m1/026.png',9,-7.5,.8,.8,.9),b('levels/m1/025.png',13,-12.5,1,.5,.6),
 b('levels/m1/027.png',17.5,-9,1,1,1.3),b('levels/m1/028.png',18.6,-7.8,.9,.8,1),
 b('levels/m1/040.png',17.8,-2.5,2,1.3,1.7),
 // A compact market cluster on-screen, with physical footprints and free walking lanes.
 b('levels/m1/018.png',-10,-6,3.4,2.2,2.7),
 b('levels/m1/024.png',-7.5,-7.2,1.6,1,1.35),
 b('levels/m1/027.png',-10,-8,.9,.8,1),
 b('levels/m1/035.png',-8.4,-5.5,1.1,.65,.8),
 b('levels/m1/054.png',-10,4.1,1.2,1.2,4.4),
 b('levels/m1/056.png',3.6,4.9,1.3,1.3,3.3),
 b('levels/m1/059.png',4.2,1.8,.8,.8,1),
 b('levels/m1/060.png',-4.9,2.9,.8,.8,1),
 b('levels/m1/022.png',-13.8,-6,3.3,1.6,1.8),
 // Refugio del oeste: banco de piedra, maceta y jardineras.
 b('levels/m1/038.png',-9.5,.5,1.9,.9,.9),b('levels/m1/034.png',-6.2,1.4,.6,.6,1.3),
 b('levels/m1/057.png',-5.8,-3,1,.8,1.5),
 // Corredor: arco al norte del sitio, coche de época y farolas de ruta.
 b('levels/m1/022.png',-9,13.5,4,1.8,2.1),
 b('levels/m1/020.png',-12,-6,.5,.5,3.4),b('levels/m1/020.png',-2,-12,.5,.5,3.4),
 b('levels/m1/020.png',8,2,.5,.5,3.4),b('levels/m1/020.png',16,10,.5,.5,3.4),
 // Puerto del sureste: muro, bolardos, bote y muelle.
 b('levels/m1/031.png',17,14.5,1.8,1,1),b('levels/m1/031.png',23.5,14.5,1.8,1,1),
 b('levels/m1/036.png',25,9.5,3,1.2,1.6),b('levels/m1/049.png',26,21,4,3,2.8),
 // Vegetación de la plaza y las calles.
 b('levels/m1/054.png',-13,7.5,2.2,1.4,3.6),b('levels/m1/054.png',24,6.5,2.2,1.4,3.4),
 b('levels/m1/058.png',-16,4,1.2,1.2,2.6),b('levels/m1/058.png',14,11,1.2,1.2,2.4),
 b('levels/m1/056.png',6,8,1.6,1.6,3),b('levels/m1/056.png',-17,-8,1.6,1.6,3)
 ],
 // Capas visuales sin colisión: balcones floridos delante de fachadas.
 deco:[
  {asset:'levels/m1/003.png',x:-20.5,z:-.15,y:3.3,h:3},
  {asset:'levels/m1/003.png',x:13,z:-13.4,y:3.1,h:2.9}
 ],
 sites:[s('refugio',-7.6,-.8),s('corredor',-2,7),s('plaza',13,-6)],
 boss:{x:13,z:-1}, exit:{x:20,z:17}
};
export function canStand(map,x,z,r=.4){
 const q=map.bounds;
 if(![x,z,r].every(Number.isFinite)||r<0||x-r<q.minX||x+r>q.maxX||z-r<q.minZ||z+r>q.maxZ)return false;
 return !map.footprints.some(f=>{
   const dx=Math.max(Math.abs(x-f.x)-f.w/2,0), dz=Math.max(Math.abs(z-f.z)-f.d/2,0);
   return dx*dx+dz*dz<=r*r;
 });
}
export function moveOnMap(map,pos,dx,dz,r=.4){
 // Substeps prevent tunneling through thin prop footprints at low FPS.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.2));let {x,z}=pos;
 for(let i=0;i<n;i++){
   const a=x+dx/n,b=z+dz/n;if(canStand(map,a,z,r))x=a;if(canStand(map,x,b,r))z=b;
 }
 return {x,z};
}
export function reachable(map,from,to,step=.5){
 const k=(x,z)=>x+','+z, q=map.bounds;
 const snap=p=>({x:Math.round(p.x/step),z:Math.round(p.z/step)});
 const a=snap(from),b=snap(to),list=[a],seen=new Set([k(a.x,a.z)]);
 if(!canStand(map,a.x*step,a.z*step)||!canStand(map,b.x*step,b.z*step))return false;
 for(let i=0;i<list.length;i++){
  const p=list[i];if(p.x===b.x&&p.z===b.z)return true;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,z=p.z+dz,id=k(x,z);
    if(seen.has(id)||x*step<q.minX||x*step>q.maxX||z*step<q.minZ||z*step>q.maxZ||!canStand(map,x*step,z*step))continue;
    seen.add(id);list.push({x,z});
  }
 }
 return false;
}
export function verifyLayout(map){
 const contract=LEVELS.find(x=>x.id===map.id), errors=[];
 if(!contract)errors.push('Unknown campaign ID');
 if(contract&&map.sites.length!==contract.score)errors.push('Wrong count of challenge sites');
 if(!canStand(map,map.spawn.x,map.spawn.z))errors.push('Spawn obstructed');
 for(const p of [...map.sites,map.exit,...(map.boss?[map.boss]:[])]){
   if(!reachable(map,map.spawn,p))errors.push('Unreachable '+(p.id||p.x+','+p.z));
 }
 return errors;
}

// El archivo se recorre desde el patio de recepción hasta los depósitos del norte.
export const ARCHIVE_LAYOUT={
 id:'m2',bounds:{minX:-19,maxX:19,minZ:-16,maxZ:16},spawn:{x:0,z:13},
 // El barrio de 1966 conserva el arte piloto hasta que su propio kit pase revisión.
 roof:'terracotta-roof',
 footprints:[
  b('colonial-facade',-12,-12,10,6,5,'building'),b('colonial-facade',10,-12,12,6,5,'building'),
  b('levels/m2/005.png',-9,0,4,8,4),b('levels/m2/004.png',8,3,4,9,4),
  b('levels/m2/019.png',0,6,7,1.6,2),b('levels/m2/020.png',1,-5,6,2,2),
  b('bougainvillea-planter',-5,11,2,1,1.5),b('caribbean-palm',14,10,1.5,1.5,5)
 ],
 sites:[s('legajo',-14,-6),s('libro',-13,8),s('acta',14,-4)],
 exit:{x:0,z:-11},boss:null
};
export function district(id){
 if(id==='m1')return PILOT_LAYOUT;
 if(id==='m2')return ARCHIVE_LAYOUT;
 if(streets.has(id))return streets.get(id);
 throw Error('Distrito no habilitado: '+id);
}

// Planos de colisión para desarrollo. No se anuncian como distritos terminados.
// Cada bloque expresa centro y huella en metros. El arte se seleccionará por kit.
function plan(id,spawn,exit,blocks,stops){
 const point=([x,z])=>({x,z});
 return {id,kit:'levels/'+id+'/',bounds:{minX:-22,maxX:22,minZ:-18,maxZ:18},
  spawn:point(spawn),exit:point(exit),boss:null,
  footprints:blocks.map(([x,z,w,d])=>({x,z,w,d})),
  sites:stops.map(([task,x,z,role])=>s(task,x,z,role))};
}
export const drafts=[
 plan('m3',[-18,14],[18,-12],[[-9,0,4,20],[4,3,13,4],[13,-8,4,12]],
  [['recibir-acta',-16,-9],['negociar-acceso',1,-5,'negociacion'],['entregar-copia',16,8]]),
 plan('m4',[0,15],[-17,14],[[-11,0,3,19],[-4,0,3,19],[4,0,3,19],[11,0,3,19]],
  [['recoger-raciones',16,9],['reparto-norte',8,-13],['reponer-cesta',0,-4],['entrega-patio',-16,-8]]),
 plan('m5',[-19,0],[19,0],[[0,0,22,6],[0,-12,6,5],[0,12,6,5]],
  [['pedir-llave',-14,7,'negociacion'],['cotejar-copia',8,-10,'archivo'],['abrir-paso',14,7]]),
 plan('i1996',[-16,12],[16,12],[[0,-5,9,16],[-13,4,10,3],[13,4,10,3]],
  [['leer-placa-oeste',-13,-10],['comparar-placa-este',13,-10]]),
 plan('i1998',[-17,-14],[17,14],[[0,-10,6,16],[0,12,6,12],[11,-1,8,5]],
  [['buscar-tablas',-15,8],['reparar-puente',0,2,'tecnica'],['acompañar',16,5]]),
 plan('m6',[-18,0],[17,-12],[[-8,-8,9,9],[9,7,11,8],[1,-4,3,10]],
  [['revisar-cuentas',-16,10,'archivo'],['reservar-fondo',-3,8],['negociar-plazo',10,-9],['entregar-recibo',18,8]]),
 plan('m7',[18,12],[-18,-12],[[0,8,28,4],[-5,-6,4,15],[8,-9,7,6]],
  [['cargar-ayuda',0,14],['reparar-cruce',-17,7],['coordinar-equipo',2,0],['reunir-familias',-14,-6]]),
 plan('m8',[-18,14],[17,-14],[[-10,6,15,6],[9,-6,16,6],[-10,-11,4,9],[12,11,10,3]],
  [['aislar-cable',-3,13],['orientar-antena',14,3],['probar-radio',-15,-5],['retransmitir',0,-13]]),
 plan('m9',[0,0],[0,-14],[[-10,0,6,8],[10,0,6,8],[0,9,6,4],[0,-9,6,4]],
  [['preparar-envío',-7,10],['entregar-oeste',-17,0],['recoger-lista',7,-10],['entregar-este',17,0]]),
 plan('m10',[-18,10],[18,-10],[[0,0,8,15],[0,-16,8,4],[0,16,8,4]],
  [['leer-caudal',-12,-5],['ajustar-compuerta',0,-11,'tecnica'],['acordar-turnos',14,9,'negociacion']]),
 plan('sea',[-19,14],[19,-14],[[-13,-5,4,4],[-4,7,5,6],[5,-7,6,5],[13,6,4,8]],
  [['orientar-rumbo',-16,1],['evitar-bajío',-7,-12],['recoger-náufragos',5,6],['registrar-testimonio',17,4]]),
 plan('m11',[0,15],[0,-15],[[-9,2,5,16],[9,2,5,16],[0,-7,12,3],[0,6,4,3]],
  [['abrir-refugio',-16,10],['guiar-vecinos',-16,-10],['reunir-testimonios',0,0],['proteger-legajos',16,10],['ordenar-archivo',16,-10]])
];

// Keep the surveyed collision polygons, splitting long walls into facade bays.
const kits={
 m3:[2,3,4,7,8],m4:[1,4,5,7,10],m5:[1,2,4,5,6],m6:[2,3,4,9,10],
 m7:[3,4,5,10,11],m8:[1,2,3,4,9],m9:[3,5,6,7,11],
 m10:[2,4,9,10,5],m11:[4,5,6,7,8]
};
const streets=new Map();
for(const plan of drafts){
 const ids=kits[plan.id];
 if(!ids)continue;
 const art=i=>plan.kit+String(ids[i]).padStart(3,'0')+'.png';
 const footprints=plan.footprints.flatMap(({x,z,w,d},i)=>{
  const nx=Math.ceil(w/7),nz=Math.ceil(d/7);
  return Array.from({length:nx*nz},(_,j)=>b(art((i+j)%4),
   x-w/2+(j%nx+.5)*w/nx,z-d/2+(Math.floor(j/nx)+.5)*d/nz,w/nx,d/nz,3.6+(i+j)%3,'building'));
 });
 const deco=[];
 for(let i=-21;i<=21;i+=7){
  for(const z of [-22,22])footprints.push(b('colonial-facade',i,z,7,6,5+Math.abs(i)%3,'building'));
  for(const x of [-26,26])footprints.push(b(art(Math.abs(i)%4),x,i,6,7,5,'building'));
  for(const x of [-22,22])deco.push({asset:'caribbean-palm',x,z:i,h:5.8});
 }
 for(const site of plan.sites)deco.push({asset:art(4),x:site.x-.95,z:site.z-.6,h:1.3});
 streets.set(plan.id,{...plan,footprints,deco,roof:'terracotta-roof',
  ground:{base:'levels/m1/044.png',tile:3.4,zones:plan.sites.map(p=>({...p,r:2,asset:'levels/m1/042.png'}))},
  boss:['m4','m11'].includes(plan.id)?{...plan.sites.at(-1)}:null});
}
