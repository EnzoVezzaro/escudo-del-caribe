// Original HD-2D campaign encounter contracts. Public history is fixed; enemies and hazards are fictional.
const level = (id, district, mechanic, challenge, boss, objective, score, minigame) =>
  Object.freeze({id,district,mechanic,challenge,boss,objective,score,minigame});
const b=(id,name,pattern,phases)=>({id,name,pattern,phases});
export const LEVELS=Object.freeze([
 level('m1','La ciudad del Ozama','escort','Guide families between safe points while dodging fictional Rumor wisps.',b('sentinel','Vigía de la Niebla','lunge',2),'Abrir el corredor civil',3,'escort'),
 level('m2','Archivo del barrio','archive','Find and carry three scattered records, then match seals at the archive.',b('censor','Custodio de las Páginas','shield',2),'Proteger los registros',3,'match'),
 level('m3','Plaza de las garantías','relay','Deliver linked documents across distinct routes; switch to negotiation at a locked gate.',b('echo','Eco de la Plaza','orbit',2),'Entregar las actas',3,'relay'),
 level('m4','Mercado y barrio','supply','Collect and distribute limited supplies under a changing route timer.',b('scarcity','Sombra del Desabasto','pulse',3),'Sostener la comunidad',4,'supply'),
 level('m5','Cabildo y centro cívico','route','Open parallel paths by solving environmental locks with different family skills.',b('labyrinth','Guardián del Laberinto','split',3),'Completar el acuerdo documental',3,'switch'),
 level('i1996','Ciudad en transición','explore','Discover and compare two public-memory markers; no combat boss.',null,'Documentar la transición',2,'explore'),
 level('i1998','Barrio tras el temporal','rescue','Repair crossings and escort neighbors to shelter; no combat boss.',null,'Reconstrucción y solidaridad',3,'rescue'),
 level('m6','Distrito comercial','trade','Choose resource allocations and safeguard deliveries through market paths.',b('debt','Espejismo de la Deuda','shield-pulse',3),'Mantener el fondo familiar',4,'trade'),
 level('m7','Jimaní solidario','rescue','Carry relief to stations, repair a crossing and coordinate companions.',b('fracture','La Brecha','split-lunge',3),'Coordinar la ayuda',4,'rescue'),
 level('m8','Costa y comunicaciones','repair','Navigate flooded routes, restore relays in order and react to environmental pulses.',b('storm','Núcleo del Vendaval','orbit-pulse',3),'Restablecer las comunicaciones',4,'repair'),
 level('m9','Red comunitaria','delivery','Deliver supplies to separated stations, avoid hazards, coordinate family responsibilities.',b('isolation','El Silencio','pulse-shield',2),'Conectar a la comunidad',4,'delivery'),
 level('m10','El río compartido','bridge','Route water symbols and cross environmental puzzles using contrasting abilities.',b('river','Remolino del Umbral','orbit-split',3),'Abrir el camino común',3,'bridge'),
 level('sea','Mar Caribe · interludio ficticio','navigation','Steer a civilian rescue craft through environmental obstacles and document testimony.',null,'Rescatar, orientar y documentar',4,'navigation'),
 level('m11','Memoria del Caribe','finale','Combine skills learned, rescue fictional civilians and assemble the historical archive.',b('memory','La Sombra del Olvido','sequence',3),'Completar el legado',5,'finale')
]);
export function levelById(id){return LEVELS.find(x=>x.id===id)||null;}
export const ARCHETYPES=Object.freeze({
 lunge:{windup:.8,recovery:1.0,active:.28,range:3.8},
 shield:{windup:.65,recovery:1.4,active:.35,range:2.4},
 orbit:{windup:.7,recovery:.7,active:.6,range:3.2},
 pulse:{windup:1.0,recovery:.9,active:.3,range:4.2},
 split:{windup:.9,recovery:1.15,active:.48,range:3.4}
});
export function bossPattern(pattern,phase=0,index=0){
 const sequence=pattern==='sequence'?['lunge','shield','orbit','pulse','split']:pattern.split('-');
 return sequence[(phase+index)%sequence.length]||'lunge';
}
export function createBossState(levelId){
 const l=levelById(levelId);if(!l?.boss)return null;
 return {id:l.boss.id,pattern:l.boss.pattern,phases:l.boss.phases,hp:12*l.boss.phases,maxHp:12*l.boss.phases,phase:0,index:0,stage:'windup',elapsed:0,hit:false};
}
export function bossStep(state,dt,{inRange=false,evading=false}={}){
 if(!state||state.hp<=0)return {state,hit:false,telegraph:null};
 if(!Number.isFinite(dt)||dt<0||dt>.25)throw new RangeError('bounded nonnegative dt required');
 const pattern=bossPattern(state.pattern,state.phase,state.index),a=ARCHETYPES[pattern];
 const s={...state,elapsed:state.elapsed+dt};let hit=false;
 const duration=s.stage==='windup'?a.windup:s.stage==='active'?a.active:a.recovery;
 if(s.elapsed>=duration){s.elapsed-=duration;if(s.stage==='windup'){s.stage='active';s.hit=false;}else if(s.stage==='active'){s.stage='recovery';}else{s.stage='windup';s.index++;s.hit=false;}}
 if(s.stage==='active'&&inRange&&!s.hit){hit=!evading;s.hit=true;}
 return {state:s,hit,telegraph:s.stage==='windup'?pattern:null,range:a.range};
}
export function bossDamage(state,amount){
 if(!state||!Number.isFinite(amount)||amount<=0)return state;
 const pattern=bossPattern(state.pattern,state.phase,state.index);
 // Shield phases demand timing rather than button-spamming. Vulnerable during recovery.
 if(pattern==='shield'&&state.stage!=='recovery')return state;
 const hp=Math.max(0,state.hp-amount),phase=Math.min(state.phases-1,Math.floor((state.maxHp-hp)/12));
 return {...state,hp,phase};
}
export function startChallenge(levelId){
 const l=levelById(levelId);if(!l)throw new Error('unknown level');return {levelId,mode:l.minigame,goal:l.score,done:[],failed:0,complete:false};
}
export function challengeAction(state,action,{id,role,valid=true}={}){
 if(!state||state.complete||!valid||typeof id!=='string'||!id)return state;
 if(action!==state.mode)return {...state,failed:state.failed+1};
 if(state.done.includes(id))return state;
 if(state.mode==='switch'&&!role)return {...state,failed:state.failed+1};
 const done=[...state.done,id];return {...state,done,complete:done.length>=state.goal};
}

// Los once diseños siguen disponibles como catálogo. Solo estos episodios
// admiten una manifestación simbólica. Nunca se combate contra figuras reales.
export const symbolicEpisodes=new Set(['m1','m4','m11']);
export function encounterFor(id){
 const level=levelById(id);
 if(!level)throw Error('Etapa desconocida');
 return symbolicEpisodes.has(id)?level.boss:null;
}
export const archive={
 m1:{
  context:'En abril de 1965 estalló una guerra civil en la República Dominicana tras la crisis iniciada con el golpe contra Juan Bosch en 1963. Estados Unidos intervino militarmente.',
  source:'U.S. Army Center of Military History · Dominican Republic, 1965',
  fiction:'La familia y sus vecinos buscan refugio. El Vigía representa el miedo de perderse durante el trayecto.'
 },
 m2:{
  context:'Joaquín Balaguer ganó las elecciones de junio de 1966 e inició un período de doce años en el poder.',
  source:'Cronología del proyecto · 1966, Lo que debe quedar escrito',
  fiction:'El encargado del archivo barrial, don Félix, teme extraviar los originales. Acepta guardar copias si los tres sellos coinciden con el libro de entrada.'
 }
};
