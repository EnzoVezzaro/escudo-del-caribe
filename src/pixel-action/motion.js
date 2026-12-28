/** Renderer-independent side-scroller movement. Coordinates are world pixels;
 * y increases downward. Simulation tick = 1/60 s, never render delta.
 * This is a physics/feel foundation, not a playable scene or artwork.
 */
export const STEP = 1/60;
export const TUNE = Object.freeze({
  width:18,height:38,speed:155,accel:1550,airAccel:950,gravity:1250,
  jump:385,fallCap:580,dashSpeed:440,dashTicks:9,dashCooldown:40,
  coyoteTicks:6,bufferTicks:7
});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const approach=(n,target,delta)=>n<target?Math.min(target,n+delta):Math.max(target,n-delta);
const overlaps=(a,b)=>a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;
export function makeActor({x=0,y=0}={}){
  if(!Number.isFinite(x)||!Number.isFinite(y))throw new TypeError('Non-finite spawn');
  return {x,y,w:TUNE.width,h:TUNE.height,vx:0,vy:0,grounded:false,facing:1,
    coyote:0,jumpBuffer:0,dash:0,dashCooldown:0,heldJump:false,heldDash:false};
}
export function validateRoom(solids){
  if(!Array.isArray(solids)||solids.some(r=>!r||![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.w<=0||r.h<=0))
    throw new TypeError('Invalid solid geometry');
  return solids.map(r=>Object.freeze({x:r.x,y:r.y,w:r.w,h:r.h}));
}
// Swept axis check: don't tunnel through a thin wall or floor, even on dash.
function moveX(p,dx,solids){
  let target=p.x+dx;
  for(const b of solids){
    if(p.y+p.h<=b.y||p.y>=b.y+b.h)continue;
    if(dx>0&&p.x+p.w<=b.x&&target+p.w>=b.x)target=Math.min(target,b.x-p.w);
    if(dx<0&&p.x>=b.x+b.w&&target<=b.x+b.w)target=Math.max(target,b.x+b.w);
  }
  if(target!==p.x+dx){p.vx=0;p.dash=0;}
  p.x=target;
}
function moveY(p,dy,solids){
  let target=p.y+dy;
  p.grounded=false;
  for(const b of solids){
    if(p.x+p.w<=b.x||p.x>=b.x+b.w)continue;
    if(dy>=0&&p.y+p.h<=b.y&&target+p.h>=b.y){
      target=Math.min(target,b.y-p.h);p.grounded=true;
    }
    if(dy<0&&p.y>=b.y+b.h&&target<=b.y+b.h)target=Math.max(target,b.y+b.h);
  }
  if(target!==p.y+dy||p.grounded)p.vy=0;
  p.y=target;
}
/** Input values are sampled each simulation tick; one-shot commands use rising edges. */
export function tickMotion(actor, input, solids){
  const p={...actor};
  const dir=Number(Boolean(input.right))-Number(Boolean(input.left));
  const jump=Boolean(input.jump),dash=Boolean(input.dash);
  p.jumpBuffer=jump&&!p.heldJump?TUNE.bufferTicks:Math.max(0,p.jumpBuffer-1);
  p.coyote=p.grounded?TUNE.coyoteTicks:Math.max(0,p.coyote-1);
  p.dashCooldown=Math.max(0,p.dashCooldown-1);
  if(dir)p.facing=dir;
  if(dash&&!p.heldDash&&p.dashCooldown===0){
    p.dash=TUNE.dashTicks;p.dashCooldown=TUNE.dashCooldown;p.vy=0;
  }
  p.heldJump=jump;p.heldDash=dash;
  if(p.dash>0){
    p.vx=p.facing*TUNE.dashSpeed;p.vy=0;p.dash--;
  }else{
    p.vx=approach(p.vx,dir*TUNE.speed,(p.grounded?TUNE.accel:TUNE.airAccel)*STEP);
    if(p.jumpBuffer&&p.coyote){p.vy=-TUNE.jump;p.jumpBuffer=0;p.coyote=0;p.grounded=false;}
    p.vy=clamp(p.vy+TUNE.gravity*STEP,-TUNE.jump,TUNE.fallCap);
  }
  moveX(p,p.vx*STEP,solids);
  moveY(p,p.vy*STEP,solids);
  // Spawn validity is a level-authoring gate, not an implicit teleport.
  if(solids.some(b=>overlaps(p,b)))throw new Error('Actor intersects solid: inspect room spawn/geometry');
  return p;
}
/** Limit catch-up after an inactive tab or stall. Report dropped simulation time;
 * the renderer/benchmark must not present it as sustained real-time performance.
 */
export function fixedClock(accumulator, frameSeconds, step, maxSteps=5){
  if(!Number.isFinite(accumulator)||accumulator<0||accumulator>=STEP||
    !Number.isFinite(frameSeconds)||frameSeconds<0||!Number.isInteger(maxSteps)||maxSteps<1)
    throw new RangeError('Invalid fixed clock input');
  let remaining=accumulator+frameSeconds;
  const n=Math.min(maxSteps,Math.floor((remaining+1e-10)/STEP));
  for(let i=0;i<n;i++)step();
  remaining=Math.max(0,remaining-n*STEP);
  const dropped=Math.max(0,Math.floor((remaining+1e-10)/STEP))*STEP;
  remaining=Math.max(0,remaining-dropped);
  return {accumulator:remaining,alpha:remaining/STEP,steps:n,dropped};
}
