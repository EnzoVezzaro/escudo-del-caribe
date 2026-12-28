// Búsqueda sobre la misma geometría de colisión que el movimiento manual.
export function routeTo(start, goal, clear, reach = 1.25) {
  const step = 0.25;
  const queue = [{x:start.x,z:start.z}], seen = new Set();
  const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(let i=0;i<queue.length && i<26000;i++){
    let best=i;
    for(let j=i+1;j<queue.length;j++)if(queue[j].cost<queue[best].cost)best=j;
    const node=queue[best];queue[best]=queue[i];queue[i]=node;
    if(Math.hypot(node.x-goal.x,node.z-goal.z)<reach){
      const path=[];
      for(let n=node;n.prev;n=n.prev) path.push({x:n.x,z:n.z});
      return path.reverse();
    }
    for(const [dx,dz] of dirs){
      const x=node.x+step*dx,z=node.z+step*dz;
      const key=Math.round(x*4)*1024+Math.round(z*4);
      if(seen.has(key)||!clear(x,z)||!clear((node.x+x)/2,(node.z+z)/2)) continue;
      seen.add(key);
      const steps=(node.steps||0)+1;
      queue.push({x,z,prev:node,steps,cost:steps*.15+Math.hypot(x-goal.x,z-goal.z)});
    }
  }
  return null;
}
