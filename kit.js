// Shared stage for countries: each one brings its own light, land, plants and landmarks.
import * as THREE from 'three';
import {V,rng,fbm,noise,clamp,smooth,lerp,distPath,Bag,box} from '../util.js';
import {mats,terrain,grass,trees,conifers,rocks,scatter,ridge,cone,water,drift,mist,instances,col} from '../world.js';
import {base,paving,palms} from '../scenes.js';
import {hipRoof,pagoda,torii,stoneLantern,paperLantern} from '../arch.js';
import * as T from '../textures.js';
export {THREE,V,rng,fbm,noise,clamp,smooth,lerp,Bag,box,mats,grass,trees,conifers,rocks,scatter,ridge,cone,water,drift,mist,instances,col,palms,hipRoof,pagoda,paperLantern,stoneLantern};
export const E=(x=0,y=0,z=0)=>new THREE.Euler(x,y,z);

/* materials are cached by look, so merging stays cheap */
const cache={};
export function M(color,{tex,rough=.9,metal=0,glow=0,side,flat}={}){
  const k=[color,tex,rough,metal,glow,side,flat].join();
  return cache[k]||(cache[k]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,map:tex?T[tex]():null,emissive:glow?color:0,emissiveIntensity:glow,side:side?THREE.DoubleSide:THREE.FrontSide,flatShading:!!flat}));
}
/* ── shapes (all local: y up from the ground, +z faces the visitor) ── */
export const B=(k,m,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>k.add(box(w,h,d),m,V(x,y,z),E(rx,ry,rz));
export const C=(k,m,x,y,z,rt,rb,h,n=16,rz=0,rx=0)=>k.add(new THREE.CylinderGeometry(rt,rb,h,n),m,V(x,y,z),E(rx,0,rz));
export const S=(k,m,x,y,z,r,sy=1,sx=1,sz=1,half=false)=>k.add(new THREE.SphereGeometry(r,24,16,0,6.2832,0,half?1.5708:3.1416),m,V(x,y,z),E(),V(sx,sy,sz));
export const L=(k,m,x,y,z,pts,n=32,s=1)=>k.add(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a*s,b*s)),n),m,V(x,y,z));
export function strut(k,m,a,b,t){const A=V(...a),Bv=V(...b),d=Bv.clone().sub(A),len=d.length();
  k.add(box(t,len,t),m,A.add(Bv).multiplyScalar(.5),new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));}
// a ring of voussoirs; w = opening half width, springing at y
export function arch(k,m,x,y,z,w,{th=.5,d=1,n=11,point=0,ry=0}={}){
  const c=Math.cos(ry),s=Math.sin(ry);
  for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,r=w+th/2;const lx=Math.cos(a)*r,ly=Math.sin(a)*r*(1+point*Math.sin(a));
    k.add(box(Math.PI*(w+th)/n*(1.12+point*.5),th,d),m,V(x+lx*c,y+ly,z-lx*s),E(0,ry,a-Math.PI/2));}
}
export function prism(k,m,x,y,z,w,h,d,ry=0){ // triangular gable roof, ridge along z
  const s=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(0,h)]);
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);k.add(g,m,V(x,y,z),E(0,ry,0));}
export function pyramid(k,m,x,y,z,w,h,d,n=4){const g=new THREE.ConeGeometry(Math.SQRT1_2,1,n,1);g.rotateY(Math.PI/n);k.add(g,m,V(x,y+h/2,z),E(),V(w,h,d));}
// a house with roof, door and lit windows. roof:'gable'|'flat'|'hip'
export function house(k,{x=0,y=0,z=0,w=4,d=4,h=3,rise=1.6,ry=0,wall,roof,trim,glass,kind='gable',floors=1,cols=3,door=true,shutter}){
  const g=new Bag(),G=glass||M(0x2b3b52,{rough:.25,metal:.3}),Tm=trim||M(0xe9e4d8);
  B(g,wall,0,h/2,0,w,h,d);
  const fh=h/floors;
  for(let f=0;f<floors;f++)for(let i=0;i<cols;i++){const px=-w/2+w*(i+.5)/cols,py=f*fh+fh*.55;
    if(door&&f===0&&i===(cols>>1)){B(g,M(0x4a2f22),px,fh*.36,d/2+.03,Math.min(.8,w/cols*.7),fh*.72,.08);continue;}
    for(const face of [1,-1]){B(g,Tm,px,py,face*(d/2+.02),Math.min(.8,w/cols*.6)+.14,fh*.46+.14,.05);B(g,G,px,py,face*(d/2+.06),Math.min(.8,w/cols*.6),fh*.46,.04);}
    if(shutter)for(const sx of [-1,1])B(g,shutter,px+sx*(Math.min(.8,w/cols*.6)/2+.17),py,d/2+.08,.22,fh*.48,.06);}
  for(let f=0;f<floors;f++)for(const sx of [-1,1]){B(g,Tm,sx*(w/2+.02),f*fh+fh*.55,0,.05,fh*.5,.9);B(g,G,sx*(w/2+.06),f*fh+fh*.55,0,.04,fh*.42,.76);}
  if(kind==='gable'){prism(g,wall,0,h,0,d,rise,w,Math.PI/2);const run=d/2+.3,a=Math.atan2(rise,d/2),len=Math.hypot(run,run*rise/(d/2));
    for(const s of [-1,1])B(g,roof,0,h+rise-Math.sin(a)*len/2+.09,s*Math.cos(a)*len/2,w+.45,.18,len,0,s*a);}
  else if(kind==='hip')pyramid(g,roof,0,h,0,w+.6,rise,d+.6);
  else{B(g,roof||wall,0,h+.2,d/2-.1,w,.4,.2);B(g,roof||wall,0,h+.2,-d/2+.1,w,.4,.2);for(const s of [-1,1])B(g,roof||wall,s*(w/2-.1),h+.2,0,.2,.4,d);}
  const o=V(x,y,z),q=new THREE.Quaternion().setFromEuler(E(0,ry,0));
  for(const [mat,list] of g.m)for(const geo of list){k.add(geo,mat,o,E(0,ry,0));}
}
// displaced massif: peaks, mesas (flat), karsts, sea stacks. Vertex coloured by height and slope.
export function massif(scene,{x,z,r,h,base:y0=-2,top=.25,rock='#6b665e',cap,capAt=.7,green,greenAt=.45,rough=.45,seed=1,seg=56,sx=1,sz=1,ry=0}){
  const g=new THREE.CylinderGeometry(r*top,r,h,seg,36,false);const p=g.attributes.position,cs=new Float32Array(p.count*3),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),t=vy/h+.5,a=Math.atan2(vz,vx),rad=Math.hypot(vx,vz);
    const k=1+(fbm(Math.cos(a)*3+seed*7+Math.sin(a)*2,t*4+Math.sin(a)*3,5)-.48)*rough*2;
    p.setXYZ(i,vx*k*sx,vy+(rad>.01&&t>.98?(fbm(vx*.2+seed,vz*.2,4)-.5)*h*rough*.35:0),vz*k*sz);
    const n=fbm(a*9+seed,t*16,3);c.set(rock).multiplyScalar(.74+n*.55);
    if(green&&noise(a*13+seed,t*9)*.5+fbm(a*4,t*5,3)>greenAt+.45)c.lerp(col(green),.85);
    if(cap&&t>capAt+(noise(a*17,seed)-.5)*.2+(noise(a*45,3)-.5)*.08)c.set(cap).multiplyScalar(.94+n*.12);
    cs.set([c.r,c.g,c.b],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(cs,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.position.set(x,y0+h/2,z);m.rotation.y=ry;m.castShadow=Math.abs(x)<80&&z>-80;scene.add(m);return m;
}
// merged cards for flowers, scrub, snow clumps
export function dots(scene,{n,area,height,colors,size=.18,allow,seed=5,lift=0}){
  const r=rng(seed),list=[];let t=0;while(list.length<n&&t++<n*4){const x=lerp(area[0],area[1],r()),z=lerp(area[2],area[3],r());if(allow&&!allow(x,z))continue;
    const s=size*(.6+r()*.9);list.push({p:[x,height(x,z)+s*.4+lift,z],ry:r()*6,s:[s,s*.8,s],c:new THREE.Color(colors[(r()*colors.length)|0])});}
  scene.add(instances(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:1,flatShading:true}),list));
}
export const sea=(scene,y,z,color,{x=0,w=600,d=260,rough=1}={})=>{const m=water(scene,{geo:new THREE.PlaneGeometry(w,d),y,x,z:z-d/2,color,res:512,rough});return m;};

/* ── a country ── */
const SLOTS=[[-24,-20],[0,-50],[26,-22]];
export function country(def){
  const hub=[0,2],home=def.home||{pos:[0,8.5,23],look:[0,6,-24],fov:55};
  const places={},marks=def.landmarks.map((l,i)=>{
    const at=l.at||SLOTS[i],h=l.h,dist=l.dist||Math.max(17,h*1.55);
    const ux=at[0]-hub[0],uz=at[1]-hub[1],len=Math.hypot(ux,uz)||1,u=[ux/len,uz/len],side=[-u[1],u[0]];
    const pt=(d,s=0)=>[at[0]-u[0]*d+side[0]*s,at[1]-u[1]*d+side[1]*s];
    const near=Math.max(dist*.6,l.rad?l.rad*.9:0);const stand=pt(Math.min(near,dist-5),i===1?2.2:(i?-2.2:2.2));
    const camY=l.camY??Math.max(3.6,h*.28),[cx,cz]=pt(dist),lookY=Math.min(h*.46,camY+dist*.13);
    const c=pt(dist*(l.closeK||.66),dist*.14*(i===0?-1:1));
    places[`${def.id}-${l.id}`]={name:l.name,local:l.local,lang:l.lang,area:l.area,base:l.base,line:l.line,do:l.do,
      info:l.info,walk:[hub,stand],cam:[cx,camY,cz],look:[at[0],lookY,at[1]],anchor:[at[0],h+2.5,at[1]],
      close:{cam:[c[0],l.closeY??Math.max(2.6,h*.34),c[1]],look:[at[0],h*.44,at[1]],fov:l.fov||50}};
    return {...l,at,u,ry:Math.atan2(hub[0]-at[0],hub[1]-at[1]),key:`${def.id}-${l.id}`,rad:l.rad??9};
  });
  const paths=marks.map(m=>[hub,[hub[0]+(m.at[0]-hub[0])*.5,hub[1]+(m.at[1]-hub[1])*.5],places[m.key].walk[1]]);paths.push([[0,34],hub]);
  const dist=(x,z)=>Math.min(...paths.map(p=>distPath(x,z,p)));
  function build(){
    const env={shadowSize:62,shadowAt:[0,0,-22],sunDir:[-.6,.25,-.7],lightDir:[-.4,.55,.65],cloud:.45,...def.env};
    const sc=base(def.id,env),scene=sc.scene,g=def.ground;
    const level=(m)=>m.y??0;
    const wet=(x,z)=>{let w=0;for(const p of def.pools||[])w=Math.max(w,1-smooth(.88,1.12,Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)+(noise(x*.25,z*.25)-.5)*.2));return w;};
    const raw=(x,z)=>{let h=(fbm(x*.035+g.seed,z*.035,4)-.46)*(g.roll??5)*smooth(3,11,dist(x,z));if(g.shape)h+=g.shape(x,z);return h;};
    const H=(x,z)=>{let h=raw(x,z);
      for(const m of marks){const d=Math.hypot(x-m.at[0],z-m.at[1]);h=lerp(h,level(m),1-smooth(m.rad,m.rad*1.6,d));}
      h*=smooth(1,5,dist(x,z))*.9+.1;
      const w=wet(x,z);if(w>0)h=lerp(h,-2.2,w);
      if(g.shore!==undefined)h-=smooth(-g.shore-6,-g.shore+4,-z)*4;
      return h;};
    sc.height=H;
    const a=col(g.a),b=col(g.b),pc=col(g.path),rc=col(g.rock||'#6f6a60'),tmp=col();
    scene.add(terrain({size:330,seg:260,center:[0,-60],height:H,color:(x,z,y,slope,c)=>{
      c.copy(a).lerp(b,smooth(.36,.66,fbm(x*.07+3,z*.07,4)));c.lerp(rc,smooth(.55,1.2,slope));
      if(g.paint)g.paint(x,z,y,c,tmp);
      if(!g.noPath)c.lerp(pc,1-smooth(1.2,2.4,dist(x,z)+(noise(x*1.3,z*1.3)-.5)*.9));
      c.multiplyScalar(.89+noise(x*.55,z*.55)*.22);}}));
    if(g.paving)for(const p of paths)paving(scene,p,H,{w:2.4,color:g.paving});
    for(const m of marks){const k=new Bag(),group=new THREE.Group();group.position.set(m.at[0],level(m),m.at[1]);group.rotation.y=m.ry;
      m.build(k,group);k.build(group);scene.add(group);}
    // open ground for scenery: away from paths, landmarks and water
    const free=(x,z,pad=0)=>dist(x,z)>3.4+pad&&marks.every(m=>Math.hypot(x-m.at[0],z-m.at[1])>m.rad+2+pad&&distPath(x,z,[m.at,places[m.key].cam.filter((_,i)=>i!==1)])>5)&&wet(x,z)<.1&&(g.shore===undefined||z>g.shore+3);
    const w=[];for(const p of def.pools||[])w.push(water(scene,{geo:new THREE.CircleGeometry(1,48),y:p.y??-.45,x:p.x,z:p.z,color:p.color,res:512,rough:p.rough??.6}));
    (def.pools||[]).forEach((p,i)=>w[i].scale.set(p.rx*1.25,p.rz*1.25,1));
    sc.waters.push(...w);
    def.scenery({scene,H,free,r:rng(g.seed*31+7),S:sc});
    for(const m of marks)sc.anchors[m.key]=V(...places[m.key].anchor);
    sc.traveller.position.set(0,H(0,9)+.06,9);
    return sc;
  }
  // every country has its own way in
  const hp=home.pos,hl=home.look;
  const A={
    descend:[{pos:[0,46,52],look:[0,2,-40]}],
    sweep:[{pos:[-30,9,14],look:[10,6,-30]},{pos:[-14,8,22],look:[2,6,-28]}],
    sweepR:[{pos:[30,10,14],look:[-10,5,-30]},{pos:[14,8,22],look:[-2,6,-28]}],
    low:[{pos:[0,1.5,32],look:[0,3,-20]},{pos:[0,2.2,22],look:[0,4,-24]}],
    crane:[{pos:[3,2,16],look:[0,1,4]},{pos:[2,5,20],look:[0,5,-20]}],
    sky:[{pos:[0,9,26],look:[0,48,-30]}],
    high:[{pos:[-18,26,36],look:[4,2,-34]}],
  };
  return {id:def.id,name:def.name,line:def.line,veil:def.veil,build,places,followZ:-16,hub,home,spawn:[0,17],
    arrival:{keys:A[def.arrive]||A.descend,duration:def.arrive==='crane'?5.4:5,walk:[[0,8]],speed:2}};
}

/* ── a region lookout: four lands seen from one ridge ── */
const AT=[[-48,-52],[-17,-44],[18,-46],[50,-54]];
export function lookout({id,env,veil,ground,countries,scenery}){
  const views={};countries.forEach((c,i)=>{const [x,z]=AT[i];views[c.id]={pos:[x*.55,15,z+44],look:[x,7,z],walk:[[-1,12],[i<2?-8:8,3]]};});
  function build(){
    const sc=base(id,{shadowSize:75,shadowAt:[0,0,-40],sunDir:[-.35,.18,-.9],lightDir:[-.55,.55,.5],cloud:.5,...env}),scene=sc.scene;
    const roads=AT.map(([x,z])=>[[0,26],[-1,12],[x*.5,-10],[x*.8,z+10]]);
    const dist=(x,z)=>Math.min(...roads.map(p=>distPath(x,z,p)));
    const H=(x,z)=>(fbm(x*.035+ground.seed,z*.035,4)-.46)*(ground.roll??7)*smooth(2,10,dist(x,z))*(1-smooth(8,16,18-Math.min(...AT.map(p=>Math.hypot(x-p[0],z-p[1])))))+smooth(4,30,z)*13+smooth(75,125,Math.abs(x))*15;
    sc.height=H;
    const g=col(ground.a),g2=col(ground.b),p=col(ground.path),tints=countries.map(c=>col(c.tint));
    scene.add(terrain({size:320,seg:240,center:[0,-60],height:H,color:(x,z,y,s,c)=>{
      c.copy(g).lerp(g2,smooth(.36,.66,fbm(x*.07,z*.07,4)));
      AT.forEach(([ax,az],i)=>c.lerp(tints[i],1-smooth(13,24,Math.hypot(x-ax,z-az)+(noise(x*.15,z*.15)-.5)*9)));
      c.lerp(p,1-smooth(1.1,2.3,dist(x,z)));c.multiplyScalar(.89+noise(x*.55,z*.55)*.22);}}));
    countries.forEach((cn,i)=>{const [x,z]=AT[i],y=H(x,z),k=new Bag(),group=new THREE.Group();group.position.set(x,y,z);group.rotation.y=Math.atan2(-x,36-z)*.7;
      cn.vignette(k,{group,scene,x,y,z,H});k.build(group);scene.add(group);sc.anchors[cn.id]=V(x,y+(cn.sign||15),z);});
    scenery({scene,H,free:(x,z)=>dist(x,z)>3.4&&AT.every(([ax,az])=>Math.hypot(x-ax,z-az)>14),S:sc});
    sc.traveller.position.set(0,H(0,22),22);
    return sc;
  }
  return {build,veil,home:{pos:[2.2,19.5,36],look:[0,8,-34],fov:55},spawn:[0,29],enter:[0,22],views,line:'Choose where to set foot.'};
}
