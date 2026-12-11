// Journal pictures are rendered from the country the visitor is standing in.
import {COUNTRIES} from './atlas.js';
export function pictures(engine,key){
  const C=COUNTRIES[key],out={};
  for(const [id,p] of Object.entries(C.places))
    out[id]=[engine.snapshot(key,p.close.cam,p.close.look,p.close.fov||50),engine.snapshot(key,p.cam,p.look,p.farFov||52)];
  return out;
}
export const thumb=(src)=>new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=256;c.height=160;c.getContext('2d').drawImage(i,0,0,256,160);res(c.toDataURL('image/jpeg',.72));};i.onerror=()=>res(null);i.src=src;});
