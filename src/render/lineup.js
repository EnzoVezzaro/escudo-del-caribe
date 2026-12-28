import * as T from 'three';
import {PixelActor,roster} from './actors.js';
import {FAMILIES} from '../data.js';
import {cyl} from './kit.js';

// Escenario en primer plano con perspectiva ortográfica, encima de la ciudad viva.
export function lineup(world){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  const sun=new T.DirectionalLight(0xffe0aa,2.6);
  sun.position.set(-5,8,3);
  scene.add(new T.HemisphereLight(0xfff2d8,0xa45240,2),sun);
  const groups=FAMILIES.map((family,i)=>{
    const stage=new T.Group();
    scene.add(stage);
    const {stone,stoneDark,brass}=world.city.mats;
    cyl(stage,0,-.28,0,1.87,1.94,.15,stoneDark,48);
    cyl(stage,0,-.13,0,1.78,1.85,.13,stone,48);
    const ring=new T.Mesh(new T.TorusGeometry(1.79,.047,8,64),new T.MeshBasicMaterial({color:'#ffda63'}));
    ring.rotation.x=Math.PI/2;
    stage.add(ring);
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10;
      cyl(stage,Math.cos(a)*1.83,-.21,Math.sin(a)*1.83,.028,.028,.19,brass,6);
    }
    const people=family.generations[0].map((m,j)=>{
      const a=new PixelActor(stage,world.manifest,'hero-down',{size:2.18});
      a.identity=roster.indexOf(m);a._applyFrame();a.setFlip(j===2);
      a.setPosition((j-1)*1.02,.025,j===1?.28:0);
      return a;
    });
    return {stage,ring,people};
  });
  return function draw(active,time){
    const {renderer}=world;
    const aspect=world.canvas.clientWidth/world.canvas.clientHeight;
    const cols=aspect<1.15?2:groups.length;
    const height=18/aspect;
    camera.left=-9;camera.right=9;camera.top=height/2;camera.bottom=-height/2;
    camera.position.set(0,6,20);camera.lookAt(0,0,0);camera.updateProjectionMatrix();
    groups.forEach(({stage,people,ring},i)=>{
      const selected=i===active;
      ring.visible=selected;
      stage.position.set(((i%cols+.5)/cols-.5)*17.4,((cols===2?.16-.28*Math.floor(i/cols):-.048)*height),0);
      stage.scale.setScalar(Math.min(4/cols, height*.104)*(selected?1.05:.92));
      people.forEach((p,j)=>{
        p.setColor(selected?'#ffffff':'#d1bdad');
        p.sprite.position.y=.035+.026*Math.sin(time*.004+j+i);
      });
    });
    renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true;
  };
}
