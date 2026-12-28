import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('intro and title use real scene, not reference or cover art as a background',()=>{
 const html=source('index.html'),css=source('src/hd2d/screen.css'),pilot=source('src/hd2d/pilot.js');
 assert.doesNotMatch(html,/cover\.jpg|production-reference|--cover/);
 assert.doesNotMatch(css,/cover\.jpg|production-reference|var\(--cover\)/);
 assert.match(html,/<canvas id="district"/);
 assert.match(html,/class="title-logo" src="\.\/assets\/branding\/logo\.png"/);
 assert.match(pilot,/openingPromise=makeDistrictScene\(/);
 assert.match(pilot,/view\.renderer\.render\(view\.scene,view\.camera\)/);
 assert.match(pilot,/view\?\?=await openingView\(\)/);
});
