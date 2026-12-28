import test from 'node:test';
import assert from 'node:assert/strict';
import {makeActor,tickMotion,validateRoom,fixedClock,STEP,TUNE} from '../src/pixel-action/motion.js';
const floor=validateRoom([{x:-500,y:100,w:1000,h:30}]);
const tick=(p,input={},solids=floor,n=1)=>{for(let i=0;i<n;i++)p=tickMotion(p,input,solids);return p;};
const grounded=(x=0)=>tick(makeActor({x,y:62}));
test('ground and horizontal acceleration are deterministic',()=>{
 const a=tick(grounded(),{right:true},floor,60),b=tick(grounded(),{right:true},floor,60);
 assert.deepEqual(a,b); assert.equal(a.y,62);assert.equal(a.grounded,true);assert.equal(a.vx,TUNE.speed);
});
test('jump lands; held jump cannot repeatedly jump',()=>{
 let p=tick(grounded(),{jump:true}); assert.ok(p.vy<0);
 p=tick(p,{jump:true},floor,100);assert.equal(p.grounded,true);assert.equal(p.vy,0);assert.equal(p.y,62);
});
test('jump just after leaving a ledge is buffered by coyote ticks',()=>{
 const ledge=validateRoom([{x:0,y:100,w:40,h:20}]);
 let p=tick(makeActor({x:25,y:62}),{},ledge);
 for(let i=0;i<25&&p.grounded;i++)p=tick(p,{right:true},ledge);
 assert.equal(p.grounded,false);assert.ok(p.coyote>0);
 p=tick(p,{jump:true},ledge);assert.ok(p.vy<0);
});
test('jump input just before landing fires on the next grounded tick',()=>{
 let p=makeActor({x:0,y:58});p.vy=200;p=tick(p,{jump:true});
 assert.ok(p.jumpBuffer);p=tick(p,{});assert.ok(p.grounded);
 p=tick(p,{});assert.ok(p.vy<0);
});
test('dash cannot tunnel through a thin wall',()=>{
 const walls=validateRoom([...floor,{x:30,y:-100,w:1,h:200}]);
 const p=tick(grounded(),{right:true,dash:true},walls,10);
 assert.ok(p.x+p.w<=30);assert.equal(p.dash,0);
});
test('dash cannot retrigger from held input after cooldown',()=>{
 let p=tick(grounded(),{dash:true});assert.equal(p.dash,TUNE.dashTicks-1);
 p=tick(p,{dash:true},floor,45);assert.equal(p.dash,0);assert.equal(p.dashCooldown,0);
 p=tick(p,{});p=tick(p,{dash:true});assert.equal(p.dash,TUNE.dashTicks-1);
});
test('collision catches high downward fall on thin floor',()=>{
 const thin=validateRoom([{x:-500,y:100,w:1000,h:1}]);const p=makeActor({x:0,y:56});p.vy=580;
 const after=tick(p,{},thin);assert.equal(after.y,62);assert.equal(after.grounded,true);
});
test('ceiling stops upward velocity without clipping',()=>{
 const walls=validateRoom([...floor,{x:-100,y:0,w:200,h:8}]);
 let p=tick(grounded(),{jump:true},walls,15);assert.ok(p.y>=8);
});
test('fixed clock produces same ticks across 60 and 120Hz render cadences',()=>{
 function run(n){let acc=0,p=grounded();for(let i=0;i<n;i++){const r=fixedClock(acc,1/n,()=>p=tick(p,{right:true}));acc=r.accumulator;assert.equal(r.dropped,0);}return p;}
 assert.deepEqual(run(60),run(120));
});
test('large stall drops time visibly and limits catch-up',()=>{
 let n=0;const clock=fixedClock(0,1,()=>n++);assert.equal(n,5);assert.ok(clock.dropped>.9);assert.ok(clock.alpha<1);
});
test('invalid geometry or spawn is rejected',()=>{
 assert.throws(()=>validateRoom([{x:0,y:0,w:-1,h:2}]));assert.throws(()=>makeActor({x:NaN}));
 assert.throws(()=>tick(makeActor({x:0,y:70})),/intersects solid/);
});
