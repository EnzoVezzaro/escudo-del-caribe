// Explicit roster of delivered animation manifests. Unlisted actors use the cast atlas.
export const individualMotion=new Set(['valentina','efrain','camila','aurora','anibal','beatriz','lora1934','lora1938','lora1943']);
export const castRoot='./assets/season1-candidates-28/';
export function validateMotion(id,meta){
 const names=['idle','walk','run','dodge','attack','hurt','interact'];
 const {width,height}=meta.atlas;
 if(meta.character!==id||meta.image!==id+'.png'||!names.every(name=>{
  const clip=meta.clips.find(c=>c.action===name);
  return clip?.fps>0&&clip.frames.length&&clip.frames.every(f=>f.x>=0&&f.y>=0&&f.w===160&&f.h===160&&f.x+f.w<=width&&f.y+f.h<=height);
 }))throw Error('Atlas incompatible · '+id);
 return meta;
}
