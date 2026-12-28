const samples = new Map();
export function sample(phase,ms){
  if(ms<=0||document.hidden) return;
  if(!samples.has(phase)) samples.set(phase,[]);
  const values=samples.get(phase);
  if(values.length>=1800) values.shift();
  values.push(ms);
}
export function report(renderer){
  const stats={};
  for(const [phase,values] of samples){
    const a=values.slice().sort((x,y)=>x-y);
    const p=q=>+a[Math.ceil(a.length*q)-1].toFixed(1);
    stats[phase]={n:a.length,fps:+(1000*a.length/a.reduce((x,y)=>x+y,0)).toFixed(1),p50:p(.5),p95:p(.95),p99:p(.99)};
  }
  return {stats,heapMB:performance.memory?.usedJSHeapSize/1048576||null,...renderer.info.memory,calls:renderer.info.render.calls};
}
