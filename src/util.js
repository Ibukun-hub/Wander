import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export function rng(seed=1){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
export const lerp=(a,b,t)=>a+(b-a)*t;
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
export function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return lerp(lerp(hash(xi,yi),hash(xi+1,yi),u),lerp(hash(xi,yi+1),hash(xi+1,yi+1),u),v);}
export function fbm(x,y,o=4){let a=0,w=.5;for(let i=0;i<o;i++){a+=w*noise(x,y);x*=2.03;y*=2.03;w*=.5;}return a;}
export function distSeg(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az;const t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1));return Math.hypot(px-ax-dx*t,pz-az-dz*t);}
export function distPath(x,z,pts){let d=1e9;for(let i=0;i<pts.length-1;i++)d=Math.min(d,distSeg(x,z,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]));return d;}

// Collects geometry per material and merges it, so whole villages cost a few draw calls.
export class Bag{
  constructor(){this.m=new Map();}
  add(geo,mat,pos,rot,scale){
    let g=geo.index?geo.toNonIndexed():geo.clone();
    const mx=new THREE.Matrix4();
    mx.compose(pos||V(),new THREE.Quaternion().setFromEuler(rot||new THREE.Euler()),scale||V(1,1,1));
    g.applyMatrix4(mx);
    for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k);
    if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    if(!this.m.has(mat)) this.m.set(mat,[]);
    this.m.get(mat).push(g);
  }
  build(parent,{cast=true,receive=true}={}){
    const group=new THREE.Group();
    for(const [mat,list] of this.m){
      const mesh=new THREE.Mesh(mergeGeometries(list,false),mat);
      mesh.castShadow=cast;mesh.receiveShadow=receive;group.add(mesh);list.forEach(g=>g.dispose());
    }
    this.m.clear();parent&&parent.add(group);return group;
  }
}
// box with world-scaled UVs so textures keep a constant size
export function box(w,h,d,tile=2){
  const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*dims[f][0]/tile,uv.getY(k)*dims[f][1]/tile);}
  return g;
}
