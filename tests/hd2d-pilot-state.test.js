import test from 'node:test';import assert from 'node:assert/strict';import {createPilot,switchPilot,pilotInteract,pilotTick} from '../src/hd2d/pilot-state.js';import {PILOT_LAYOUT} from '../src/hd2d/layout.js';
test('all 4 families can start, move, switch and preserve economy',()=>{
 for(const id of ['marin','montalvo','duverge','lora']){
 const st=createPilot(id),cash=st.campaign.cash, orig=st.pos.x;pilotTick(st,.1,{x:1});assert.ok(st.pos.x>orig);assert.equal(switchPilot(st,1),true);assert.equal(st.campaign.cash,cash);}
});
test('three contextual goals require actual proximity, no duplicate rewards, then boss unlock',()=>{
 const st=createPilot('marin');assert.equal(pilotInteract(st),false);
 for(const s of PILOT_LAYOUT.sites){st.pos={x:s.x,z:s.z};assert.equal(pilotInteract(st),true);assert.equal(pilotInteract(st),false);}
 assert.equal(st.challenge.complete,true);assert.ok(st.campaign.unbanked>0);
 st.pos={...PILOT_LAYOUT.exit};assert.equal(pilotInteract(st),false);
 st.boss.hp=0;assert.equal(pilotInteract(st),true);assert.equal(st.complete,true);assert.equal(st.campaign.unbanked,0);
});
test('defeat preserves banked assets and resets encounter',()=>{
 const st=createPilot('marin'),cash=st.campaign.cash;st.pos={...PILOT_LAYOUT.sites[0]};pilotInteract(st);st.hp=0;pilotTick(st,0);assert.equal(st.campaign.cash,cash);assert.equal(st.campaign.unbanked,0);assert.equal(st.campaign.defeats,1);assert.deepEqual(st.pos,PILOT_LAYOUT.spawn);
});
