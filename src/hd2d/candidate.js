import {castRoot} from './art.js';

export function candidatePath(index, mapId, semantic, path){
 if(!Object.hasOwn(index.files,path))throw Error('Fuera del índice: '+path);
 if(path.startsWith('levels/'+mapId+'/') && semantic &&
    !Object.values(semantic.roles).some(role=>role.path===path)){
  throw Error('Arte sin rol revisado: '+path);
 }
 return castRoot+path;
}
