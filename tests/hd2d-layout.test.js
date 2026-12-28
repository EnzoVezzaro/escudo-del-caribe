import test from 'node:test';import assert from 'node:assert/strict';
import {PILOT_LAYOUT as map,canStand,moveOnMap,reachable,verifyLayout} from '../src/hd2d/layout.js';
test('wide pilot has walkable spawn, all three escort goals, fictional boss and exit',()=>assert.deepEqual(verifyLayout(map),[]));
test('footprints are solid, boundary is solid, and the plaza remains navigable',()=>{
 assert.equal(canStand(map,0,0),false);assert.equal(canStand(map,-29,0),false);
 assert.equal(canStand(map,-4,4),true);assert.equal(reachable(map,{x:-4,z:4},{x:4,z:-4}),true);
});
test('long movement cannot tunnel through a physical footprint',()=>{
 const pos=moveOnMap(map,{x:-5,z:0},10,0);
 assert.ok(pos.x< -1.6);assert.ok(canStand(map,pos.x,pos.z));
});
test('layout validator rejects a hidden inaccessible objective',()=>{
 assert.ok(verifyLayout({...map,sites:[...map.sites.slice(0,2),{id:'bad',x:0,z:0}]}).some(x=>x.includes('Unreachable bad')));
});
