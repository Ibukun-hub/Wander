import * as THREE from 'three';
import {V,box,Bag,rng,lerp} from './util.js';
import {mats,col} from './world.js';
import * as T from './textures.js';
const E=(x=0,y=0,z=0)=>new THREE.Euler(x,y,z);

// Hip-and-gable style roof: concave slopes with eaves that lift at the corners.
export function hipRoof(bag,mat,{x,y,z,w,d,h,ridge=0,lift=.45,ry=0,thick=.14}){
  const M=mats(),W=w/2,D=d/2,R=ridge/2;const N=14,K=8;
  const faces=[[[-W,D],[W,D],[-R,0],[R,0]],[[W,-D],[-W,-D],[R,0],[-R,0]],[[W,D],[W,-D],[R,0],[R,0]],[[-W,-D],[-W,D],[-R,0],[-R,0]]];
  const pos=[],uv=[],idx=[];let base=0;const edge=[];
  for(const [a,b,ta,tb] of faces){const len=Math.hypot(b[0]-a[0],b[1]-a[1]);const slope=Math.hypot(h,Math.max(W,D));
    for(let j=0;j<=K;j++){const t=j/K;for(let i=0;i<=N;i++){const s=i/N;
      const px=lerp(lerp(a[0],b[0],s),lerp(ta[0],tb[0],s),t),pz=lerp(lerp(a[1],b[1],s),lerp(ta[1],tb[1],s),t);
      const py=h*Math.pow(t,1.55)+lift*Math.pow(Math.abs(s*2-1),3.2)*Math.pow(1-t,2);
      pos.push(px,py,pz);uv.push(s*len/1.6,t*slope/1.6);if(j===0)edge.push([px,py,pz]);}}
    for(let j=0;j<K;j++)for(let i=0;i<N;i++){const p=base+j*(N+1)+i;idx.push(p,p+1,p+N+2,p,p+N+2,p+N+1);}
    base+=(N+1)*(K+1);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const o=V(x,y,z),rot=E(0,ry,0),q=new THREE.Quaternion().setFromEuler(rot);
  bag.add(g,mat,o,rot);
  const world=(p)=>V(...p).applyQuaternion(q).add(o);
  // eave boards and corner ridges
  const beam=(p0,p1,t,m)=>{const a=world(p0),b=world(p1),dir=b.clone().sub(a),L=dir.length();const bg=box(t,t,L+t*.3);
    const qq=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),dir.normalize());bag.add(bg,m,a.add(b).multiplyScalar(.5),new THREE.Euler().setFromQuaternion(qq));};
  for(let f=0;f<4;f++)for(let i=0;i<N;i++){const p=edge[f*(N+1)+i],n=edge[f*(N+1)+i+1];beam([p[0],p[1]-thick*.5,p[2]],[n[0],n[1]-thick*.5,n[2]],thick,M.dwood);}
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){let prev=null;for(let j=0;j<=6;j++){const t=j/6;const p=[lerp(sx*W,sx*R,t),h*Math.pow(t,1.55)+lift*Math.pow(1-t,2)+thick*.4,lerp(sz*D,0,t)];if(prev)beam(prev,p,thick*1.25,M.iron);prev=p;}}
  if(ridge>0)beam([-R-.15,h+thick,0],[R+.15,h+thick,0],thick*2,M.iron);
}

export function pagoda(bag,{x,y,z,s=1,tiers=5}){
  const M=mats();bag.add(box(7*s,1*s,7*s),M.blocks,V(x,y+.5*s,z));
  let yy=y+1*s;
  for(let i=0;i<tiers;i++){const w=(4.2-i*.38)*s;const hh=(i===0?2.7:1.5)*s;
    bag.add(box(w,hh,w),M.plaster,V(x,yy+hh/2,z));
    for(const dx of [-1,-.34,.34,1])for(const f of [-1,1]){bag.add(box(.2*s,hh,.2*s),M.dwood,V(x+dx*w/2,yy+hh/2,z+f*w/2));bag.add(box(.2*s,hh,.2*s),M.dwood,V(x+f*w/2,yy+hh/2,z+dx*w/2));}
    for(const f of [-1,1]){bag.add(box(w*.3,hh*.7,.08),M.dwood,V(x,yy+hh*.36,z+f*(w/2+.04)));bag.add(box(.08,hh*.7,w*.3),M.dwood,V(x+f*(w/2+.04),yy+hh*.36,z));}
    bag.add(box(w*1.12,.14*s,w*1.12),M.dwood,V(x,yy+hh,z));
    bag.add(box(w*1.3,.2*s,w*1.3),M.dwood,V(x,yy+hh+.14*s,z));
    yy+=hh+.22*s;
    const top=i===tiers-1;
    hipRoof(bag,M.tiles,{x,y:yy,z,w:w+3*s-i*.12*s,d:w+3*s-i*.12*s,h:(top?1.9:.85)*s,lift:.55*s,thick:.14*s});
    yy+=.72*s;
  }
  yy+=1.1*s;
  bag.add(new THREE.CylinderGeometry(.07*s,.1*s,4*s,8),M.bronze,V(x,yy+1.8*s,z));
  for(let i=0;i<8;i++)bag.add(new THREE.TorusGeometry((.42-i*.025)*s,.06*s,6,18),M.bronze,V(x,yy+(.7+i*.3)*s,z),E(Math.PI/2));
  bag.add(new THREE.SphereGeometry(.2*s,10,8),M.gold,V(x,yy+3.9*s,z));
}

export function goldenPavilion(bag,{x,y,z,s=1,ry=0}){
  const M=mats();const g=new Bag();const k=[];
  g.add(box(13*s,.5*s,9.5*s),M.blocks,V(0,.1*s,0));
  const floor=(y0,w,d,h,wallMat,bays)=>{
    g.add(box(w,h,d),wallMat,V(0,y0+h/2,0));
    for(let i=0;i<=bays;i++){const px=-w/2+w*i/bays;for(const f of [-1,1])g.add(box(.2*s,h+.1,.2*s),wallMat===M.gold?M.gold:M.dwood,V(px,y0+h/2,f*d/2));}
    for(let i=1;i<bays;i++){const pz=-d/2+d*i/bays;for(const f of [-1,1])g.add(box(.2*s,h+.1,.2*s),wallMat===M.gold?M.gold:M.dwood,V(f*w/2,y0+h/2,pz));}
    const rw=w+1.5*s,rd=d+1.5*s;const rm=wallMat===M.gold?M.gold:M.dwood;
    g.add(box(rw,.18*s,rd),rm,V(0,y0,0));
    for(let i=0;i<=18;i++){const px=-rw/2+rw*i/18;for(const f of [-1,1])g.add(box(.07*s,.7*s,.07*s),rm,V(px,y0+.42*s,f*rd/2));}
    for(const f of [-1,1]){g.add(box(rw,.09*s,.11*s),rm,V(0,y0+.78*s,f*rd/2));g.add(box(.11*s,.09*s,rd),rm,V(f*rw/2,y0+.78*s,0));
      for(let i=0;i<=12;i++)g.add(box(.07*s,.7*s,.07*s),rm,V(f*rw/2,y0+.42*s,-rd/2+rd*i/12));}
  };
  floor(.35*s,10*s,7*s,2.6*s,M.plaster,6);
  for(let i=0;i<6;i++){const px=-10*s/2+10*s/6*(i+.5);g.add(box(1.2*s,1.9*s,.06),M.lattice,V(px,1.4*s,3.53*s));}
  hipRoof(g,M.shingle,{x:0,y:2.95*s,z:0,w:13*s,d:10*s,h:.8*s,ridge:3*s,lift:.45*s});
  floor(3.65*s,9.4*s,6.4*s,2.4*s,M.gold,6);
  hipRoof(g,M.shingle,{x:0,y:6.05*s,z:0,w:12.4*s,d:9.4*s,h:1*s,ridge:2*s,lift:.55*s});
  floor(6.85*s,5.2*s,4.6*s,2.3*s,M.gold,3);
  hipRoof(g,M.shingle,{x:0,y:9.15*s,z:0,w:8.4*s,d:7.8*s,h:2.1*s,lift:.65*s});
  // phoenix
  const p=V(0,11.5*s,0);g.add(new THREE.CylinderGeometry(.05*s,.1*s,.7*s,6),M.gold,p.clone().add(V(0,-.1*s,0)));
  g.add(new THREE.SphereGeometry(.25*s,10,8),M.gold,p.clone().add(V(0,.45*s,0)),E(),V(.8,.8,1.5));
  for(const f of [-1,1])g.add(box(.7*s,.05*s,.3*s),M.gold,p.clone().add(V(f*.42*s,.62*s,0)),E(0,0,f*.6));
  g.add(box(.08*s,.5*s,.08*s),M.gold,p.clone().add(V(0,.75*s,.32*s)),E(.5));
  g.add(box(.3*s,.05*s,.7*s),M.gold,p.clone().add(V(0,.68*s,-.55*s)),E(.7));
  // fishing deck over the water
  g.add(box(2.6*s,.2*s,3*s),M.wood,V(-7.2*s,.5*s,1*s));hipRoof(g,M.shingle,{x:-7.4*s,y:2.9*s,z:1*s,w:3.4*s,d:3.8*s,h:.9*s,lift:.3*s});
  for(const dx of [-8.2,-6.4])for(const dz of [-.2,2.2])g.add(box(.16*s,2.5*s,.16*s),M.dwood,V(dx*s,1.7*s,dz*s));
  const built=g.build(bag);built.position.set(x,y,z);built.rotation.y=ry;return built;
}

export function torii(bag,{x,y,z,ry=0,w=3.4,h=3.8,pillar=.2}){
  const M=mats(),o=V(x,y,z),rot=E(0,ry,0),q=new THREE.Quaternion().setFromEuler(rot);
  const put=(g,m,p,r)=>{const e=r?new THREE.Euler().setFromQuaternion(q.clone().multiply(new THREE.Quaternion().setFromEuler(r))):rot;bag.add(g,m,p.applyQuaternion(q).add(o),e);};
  for(const f of [-1,1]){put(new THREE.CylinderGeometry(pillar*.9,pillar,h,12),M.verm,V(f*w/2,h/2,0),E(0,0,f*.025));
    put(new THREE.CylinderGeometry(pillar*1.35,pillar*1.4,h*.13,12),M.black,V(f*(w/2+.01),h*.065,0));}
  put(box(w*1.18,pillar*.9,pillar*1.1),M.verm,V(0,h*.8,0));
  put(box(w*1.3,pillar*1.1,pillar*1.7),M.verm,V(0,h*.985,0));
  const L=w*1.55,seg=10;for(let i=0;i<seg;i++){const t=(i+.5)/seg*2-1,t0=i/seg*2-1,t1=(i+1)/seg*2-1;const f=(u)=>Math.pow(Math.abs(u),2.6)*h*.075;
    put(box(L/seg*1.04,pillar*1.15,pillar*2.2),M.black,V(t*L/2,h*1.045+f(t),0),E(0,0,Math.atan2(f(t1)-f(t0),L/seg)));}
  put(box(pillar*1.6,h*.14,pillar*.8),M.verm,V(0,h*.89,0));
}

export function stoneLantern(bag,{x,y,z,s=1}){
  const M=mats();const c=(a,b,h,n,yy,m=M.stone)=>bag.add(new THREE.CylinderGeometry(a*s,b*s,h*s,n),m,V(x,y+yy*s,z));
  c(.42,.55,.22,6,.11);c(.16,.2,.9,8,.65);c(.45,.28,.2,6,1.2);c(.24,.24,.42,6,1.5,M.lamp);
  for(let i=0;i<6;i++){const a=i/6*6.283;bag.add(box(.07*s,.44*s,.07*s),M.stone,V(x+Math.cos(a)*.25*s,y+1.5*s,z+Math.sin(a)*.25*s));}
  c(.1,.72,.38,6,1.9);c(.08,.13,.22,8,2.18);
}
export function paperLantern(bag,{x,y,z,s=1,red=false}){
  const M=mats();bag.add(new THREE.SphereGeometry(.26*s,12,10),red?M.redlamp:M.lamp,V(x,y,z),E(),V(1,1.35,1));
  for(const f of [-1,1])bag.add(new THREE.CylinderGeometry(.14*s,.14*s,.07*s,10),M.black,V(x,y+f*.36*s,z));
}

const norenCache={};
// townhouse, front facing +x (side=1) or -x (side=-1)
export function machiya(bag,group,{x,y,z,side,w=6,d=5,h=4.6,seed=1}){
  const M=mats(),r=rng(seed),f=side;
  bag.add(box(d,h,w),r()<.5?M.plaster:M.dwood,V(x,y+h/2,z));
  const fx=x+f*d/2;
  bag.add(box(.12,2.3,w*.92),M.lattice,V(fx+f*.04,y+1.35,z));
  bag.add(box(.1,1,w*.7),M.lattice,V(fx+f*.03,y+3.7,z));
  for(const k of [-.5,-.18,.18,.5])bag.add(box(.22,h,.2),M.dwood,V(fx+f*.07,y+h/2,z+k*w));
  bag.add(box(.3,.22,w+.1),M.dwood,V(fx+f*.1,y+2.62,z));
  // low eave over the shopfront, then the main roof
  bag.add(box(1.5,.12,w+.5),M.tiles,V(fx+f*.62,y+2.82,z),E(0,0,-f*.3));
  bag.add(box(.14,.14,w+.5),M.iron,V(fx+f*1.33,y+2.58,z));
  const run=d/2+.8,rise=1.7,a=Math.atan2(rise,run),L=Math.hypot(run,rise);
  for(const k of [-1,1]){const g=box(L,.2,w+.6,1.6);bag.add(g,M.tiles,V(x+k*run/2,y+h+rise/2-.1,z),E(0,0,-k*a));}
  bag.add(box(.4,.3,w+.7),M.iron,V(x,y+h+rise-.05,z));
  for(const k of [-1,1]){const s=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,rise*.78)]);
    bag.add(new THREE.ShapeGeometry(s),M.plaster,V(x,y+h,z+k*w/2),E(0,k<0?Math.PI:0,0));}
  for(const k of [-1,1]){const ez=z+k*(w/2+.05);
    for(const q of [-.48,0,.48])bag.add(box(.18,h,.1),M.dwood,V(x+q*d,y+h/2,ez));
    for(const yy of [.12,2.55,h-.05])bag.add(box(d,.16,.12),M.dwood,V(x,y+yy,ez));
    bag.add(box(d*.34,1.1,.08),M.lattice,V(x+d*.24*f,y+1.5,ez));}
  if(r()<.7){const marks=['茶','和','酒','餅','香'];const i=(r()*5)|0;const bg=['#27374f','#8d3524','#3d4b36'][i%3];
    const key=i;norenCache[key]||(norenCache[key]=new THREE.MeshStandardMaterial({map:T.noren(key,bg,marks[i]),side:THREE.DoubleSide,roughness:1,alphaTest:.5}));
    const m=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.05),norenCache[key]);m.position.set(fx+f*.2,y+2,z+(r()-.5)*w*.3);m.rotation.y=f*Math.PI/2;m.castShadow=true;group.add(m);}
  paperLantern(bag,{x:fx+f*.9,y:y+2.2,z:z+w*.34,s:.85,red:r()<.4});
}
