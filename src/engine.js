import * as THREE from 'three';
import gsap from 'gsap';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {V,clamp,lerp} from './util.js';
import {U} from './world.js';
import {entrance,crossroads,AT,DIRS} from './scenes.js';
import {REGIONS,COUNTRIES} from './atlas.js';

const HOME={
  entrance:{pos:[1.5,2.7,14.6],look:[0,4.4,0],fov:50},
  crossroads:{pos:[0,5.4,11],look:[0,2,-9],fov:55},
};
const KEEP=3; // built places held in memory besides the doorway and the crossroads
const OFFSET=V(-0,0,14); // doorway (0,0,0) opens onto this point of the crossroads
const next=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));

export class Engine{
  constructor(canvas,{veil,reduced,mobile}){
    this.canvas=canvas;this.veil=veil;this.reduced=reduced;this.mobile=mobile;
    const r=this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    r.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.35:1.6));
    r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.02;
    r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
    this.camera=new THREE.PerspectiveCamera(50,1,.3,1600);this.vcam=this.camera.clone();
    this.pos=V();this.look=V();this.baseFov=50;
    this.markers=new Map();this.mouse={x:0,y:0,sx:0,sy:0};this.drag={yaw:0,pitch:0};
    this.gsap=gsap;this.inset={x:0,y:0};this.walking=false;this.orbit={yaw:0};this.dir=null;this.worlds={};this.world=null;
    U.wind.value=reduced?0:1;
  }
  async load(progress){
    const list=[['entrance',entrance,'Raising the old doorway'],['crossroads',crossroads,'Laying the four roads']];
    await document.fonts?.ready;
    for(let i=0;i<list.length;i++){const [k,fn,label]=list[i];progress(i/(list.length+1),label);await next();this.worlds[k]=fn();}
    progress(.8,'Waiting for the mist to settle');await next();
    this.portalRT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:this.mobile?0:2});
    this.worlds.entrance.portal.material.uniforms.map.value=this.portalRT.texture;
    this.composer=new EffectComposer(this.renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:this.mobile?0:4}));
    this.pass=new RenderPass(this.worlds.entrance.scene,this.camera);this.composer.addPass(this.pass);
    this.bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.28,.55,.92);if(!this.mobile)this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.bind();this.resize();
    for(const k in this.worlds){const w=this.worlds[k];this.renderer.compile(w.scene,this.camera);}
    this.set('entrance');
    this.clock=new THREE.Clock();this.t=0;
    this.renderer.setAnimationLoop(()=>this.frame());
    progress(1,'');
  }
  bind(){
    this.onResize=()=>this.resize();window.addEventListener('resize',this.onResize);
    window.addEventListener('pointermove',e=>{this.mouse.x=e.clientX/innerWidth*2-1;this.mouse.y=e.clientY/innerHeight*2-1;
      if(this.down&&e.pointerType){const dx=e.clientX-this.down.x,dy=e.clientY-this.down.y;
        this.drag.yaw=clamp(this.down.yaw+dx*.0028,-.8,.8);this.drag.pitch=clamp(this.down.pitch+dy*.0015,-.2,.3);}});
    this.canvas.addEventListener('pointerdown',e=>{this.down={x:e.clientX,y:e.clientY,yaw:this.drag.yaw,pitch:this.drag.pitch};});
    window.addEventListener('pointerup',()=>this.down=null);
    window.addEventListener('pointercancel',()=>this.down=null);
    // phones can take the graphics context back; say so rather than freezing silently
    this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.onContext?.(true);});
    this.canvas.addEventListener('webglcontextrestored',()=>this.onContext?.(false));
  }
  resize(){
    const w=window.innerWidth,h=window.innerHeight;this.w=w;this.h=h;
    this.renderer.setSize(w,h,false);this.composer?.setSize(w,h);this.composer?.setPixelRatio(this.renderer.getPixelRatio());
    const dpr=this.renderer.getPixelRatio();this.portalRT?.setSize(w*dpr|0,h*dpr|0);
    this.worlds.entrance?.portal.material.uniforms.res.value.set(w*dpr|0,h*dpr|0);
  }
  // keep the horizontal field of view generous on tall screens
  fov(base){const a=this.w/this.h;if(a>=1.35)return base;const hf=2*Math.atan(Math.tan(base*Math.PI/360)*1.35);
    return Math.min(base+30,2*Math.atan(Math.tan(hf/2)/Math.max(a,.62))*180/Math.PI);}
  // build a region or country the first time it is needed, and let go of the oldest
  ensure(key){
    let w=this.worlds[key];
    if(!w){const def=COUNTRIES[key]||REGIONS[key].lookout;w=this.worlds[key]=def.build();w.name=key;
      this.recent=(this.recent||[]);
      this.renderer.compile(w.scene,this.camera);
      if(COUNTRIES[key])this.onWorld?.(key);}
    if(COUNTRIES[key]||REGIONS[key]){this.recent=[key,...(this.recent||[]).filter(k=>k!==key)];
      while(this.recent.length>KEEP){const old=this.recent.pop();if(this.worlds[old]!==this.world)this.dispose(old);else{this.recent.unshift(old);break;}}}
    return w;
  }
  dispose(key){
    const w=this.worlds[key];if(!w)return;
    w.scene.traverse(o=>{o.geometry?.dispose();o.shadow?.map?.dispose();if(o.userData.rt)o.userData.rt.dispose();if(o.isInstancedMesh)o.dispose();});
    delete this.worlds[key];
  }
  home(name){return COUNTRIES[name]?.home||REGIONS[name]?.lookout.home||HOME[name];}
  set(name,{keepCamera}={}){
    this.world=this.worlds[name];if(this.pass)this.pass.scene=this.world.scene;
    gsap.killTweensOf([this.pos,this.look,this.drag,this.orbit]);
    this.drag.yaw=this.drag.pitch=0;this.orbit.yaw=0;this.dir=null;this.inset.x=this.inset.y=0;this.walking=false;this.mouse.sx=this.mouse.sy=0;
    if(!keepCamera){const h=this.home(name);this.pos.set(...h.pos);this.look.set(...h.look);this.baseFov=h.fov||55;}
    this.onScene?.(name);
  }
  tween(target,vars){return new Promise(res=>{gsap.to(target,{...vars,duration:this.reduced?.01:vars.duration,onComplete:res});});}
  move(pos,look,duration=2,ease='power2.inOut'){
    gsap.killTweensOf([this.pos,this.look]);
    return Promise.all([this.tween(this.pos,{x:pos[0],y:pos[1],z:pos[2],duration,ease}),this.tween(this.look,{x:look[0],y:look[1],z:look[2],duration,ease})]);
  }
  veilTo(o,color,d=.9){const el=this.veil;if(color)el.style.background=color;return new Promise(res=>gsap.to(el,{opacity:o,duration:this.reduced?.25:d,ease:'sine.inOut',onComplete:res}));}
  // walk the traveller along ground points
  stroll(pts,speed=4.2,{face=true}={}){
    const w=this.world,t=w.traveller;
    const list=[t.position.clone(),...pts.map(([x,z])=>V(x,0,z))].filter((p,i,a)=>i===0||Math.hypot(p.x-a[i-1].x,p.z-a[i-1].z)>.4);
    if(list.length<2)return Promise.resolve();
    const curve=new THREE.CatmullRomCurve3(list,false,'centripetal');const len=curve.getLength();const s={u:0};
    gsap.killTweensOf(this.strollState||{});this.strollState=s;
    this.walking=true;
    return this.tween(s,{u:1,duration:Math.min(7,len/speed),ease:'sine.inOut',onUpdate:()=>{
      const p=curve.getPointAt(s.u),d=curve.getTangentAt(s.u);t.position.set(p.x,w.height(p.x,p.z)+.06,p.z);if(face)t.rotation.y=Math.atan2(-d.x,-d.z);}})
    .then(()=>{const p=curve.getPointAt(1);t.position.set(p.x,w.height(p.x,p.z)+.06,p.z);this.walking=false;});
  }

  /* ── scene 1 → 2 : one unbroken shot ── */
  async openDoor(){
    const w=this.world;
    this.move([.7,2.7,11.2],[0,3.8,0],2.6);
    await this.stroll([[0,3.6]],1.7);
    gsap.to(w.spill,{intensity:42,duration:this.reduced?.01:3});gsap.to(w.pool.material,{opacity:.32,duration:this.reduced?.01:3});
    await Promise.all(w.doors.map((d,i)=>this.tween(d.rotation,{y:(i?1:-1)*1.5,duration:3,ease:'power2.inOut'})));
    if(this.reduced){await this.veilTo(1,'#d9dccf');this.arriveCross();await this.veilTo(0);return;}
    const walk=this.stroll([[0,1],[0,-5]],2.3);
    await this.move([0,3.1,0.15],[0,2.9,-10],4,'power1.in');
    // the camera is now on the threshold: swap worlds with an identical view
    gsap.killTweensOf(this.strollState);
    const p=this.camera.position.clone().add(OFFSET),l=this.look.clone().add(OFFSET),tp=w.traveller.position.clone().add(OFFSET);
    this.set('crossroads',{keepCamera:true});
    this.pos.copy(p);this.look.copy(l);this.mouse.x=this.mouse.y=0;
    const c=this.world.traveller;c.position.set(tp.x,.06,tp.z);c.rotation.y=0;
    this.busyWalk=true;
    await Promise.all([this.stroll([[0,0]],3),this.move(HOME.crossroads.pos,HOME.crossroads.look,3.4,'power1.out'),this.tween(this,{baseFov:HOME.crossroads.fov,duration:3})]);
  }
  arriveCross(){this.set('crossroads');this.atmosphere(null,0);this.world.traveller.position.set(0,.06,0);this.world.traveller.rotation.y=0;}

  /* ── crossroads ── */
  atmosphere(dir,d=1.8){
    const w=this.worlds.crossroads,a=AT[dir||'centre'],u=w.sky.userData.u,dur=this.reduced?.01:d;
    const c=(t,h)=>{const n=new THREE.Color(h);gsap.to(t,{r:n.r,g:n.g,b:n.b,duration:dur,overwrite:true});};
    c(u.top.value,a.top);c(u.mid.value,a.mid);c(u.hor.value,a.fog);c(u.sunC.value,a.sunColor);c(w.scene.fog.color,a.fog);c(w.sun.color,a.sunColor);c(w.hemi.color,a.hemiSky);c(w.hemi.groundColor,a.hemiGround);
    gsap.to(w.scene.fog,{density:a.density,duration:dur});gsap.to(w.sun,{intensity:a.sun,duration:dur});gsap.to(w.hemi,{intensity:a.hemi,duration:dur});gsap.to(u.cloud,{value:a.cloud,duration:dur});
  }
  face(dir){
    if(this.world?.name!=='crossroads'||this.walking)return;
    this.dir=dir;this.atmosphere(dir);
    let yaw=dir?DIRS[dir].yaw:0;const cur=this.orbit.yaw;while(yaw-cur>Math.PI)yaw-=Math.PI*2;while(yaw-cur<-Math.PI)yaw+=Math.PI*2;
    this.drag.yaw=this.drag.pitch=0;
    const t=this.world.traveller;
    const apply=()=>{const y=this.orbit.yaw,s=Math.sin(y),c=Math.cos(y);const rot=(x,z)=>[x*c+z*s,-x*s+z*c];
      const [px,pz]=rot(0,dir?10:11),[lx,lz]=rot(0,-9);this.pos.set(px,dir?4.8:5.4,pz);this.look.set(lx,2,lz);t.rotation.y=y;};
    gsap.killTweensOf([this.pos,this.look,this.orbit]);
    return this.tween(this.orbit,{yaw,duration:1.7,ease:'power2.inOut',onUpdate:apply,overwrite:true}).then(apply);
  }
  // the same follow shot for every road
  async goRegion(dir){
    await this.face(dir);const [a,b]=DIRS[dir].v;const along=(d,side)=>[a*d-b*side,b*d+a*side];
    this.stroll([along(7,0),along(14,1),along(23,0)],4.6);
    const [px,pz]=along(13,.6),[lx,lz]=along(30,0);
    this.move([px,4.4,pz],[lx,3.4,lz],4.6,'sine.inOut');
    await new Promise(r=>setTimeout(r,this.reduced?0:2900));
    const R=REGIONS[dir].lookout;this.veil.dataset.label='';
    await this.veilTo(1,R.veil,1.3);
    await next();this.ensure(dir);this.set(dir);const home=R.home;
    this.pos.set(home.pos[0],home.pos[1]+4,home.pos[2]+12);
    const w=this.world,t=w.traveller,[sx,sz]=R.spawn,[ex,ez]=R.enter;t.position.set(sx,w.height(sx,sz)+.06,sz);t.rotation.y=0;
    this.move(home.pos,home.look,3.4,'power2.out');this.stroll([R.enter],2.4);
    await this.veilTo(0,null,1.6);
  }
  async viewRegion(){const R=REGIONS[this.world.name]?.lookout;if(R)await this.move(R.home.pos,R.home.look,2);}
  /* walk toward a country seen from the lookout, then arrive inside it */
  async enterCountry(id){
    const C=COUNTRIES[id],R=REGIONS[C.region].lookout,v=R.views[id];this.veil.dataset.label=C.name;
    if(this.world.name===C.region&&v){
      this.stroll(v.walk,5);
      this.move(v.pos,v.look,3.4,'power2.in');
      await new Promise(r=>setTimeout(r,this.reduced?0:2200));
    }
    await this.veilTo(1,C.veil,1.2);
    await next();this.arrive(id);
    await this.veilTo(0,null,1.6);
    await this.arriving;
  }
  // each country has its own way in: a camera path and a first walk
  arrive(id){
    const C=COUNTRIES[id];this.ensure(id);this.set(id);
    const w=this.world,t=w.traveller,[sx,sz]=C.spawn;t.position.set(sx,w.height(sx,sz)+.06,sz);t.rotation.y=0;
    const h=C.home,keys=C.arrival.keys,each=C.arrival.duration/keys.length;
    this.pos.set(...keys[0].pos);this.look.set(...keys[0].look);
    const path=[...keys.slice(1),{pos:h.pos,look:h.look}];const mine=this.token=(this.token||0)+1;
    this.stroll(C.arrival.walk,C.arrival.speed||2.2);
    this.arriving=(async()=>{for(let i=0;i<path.length;i++){if(this.token!==mine||this.world.name!==id)return;
      await this.move(path[i].pos,path[i].look,each,path.length===1?'power2.out':i===0?'sine.in':i===path.length-1?'sine.out':'none');}})();
  }
  sheet(open){
    const wide=this.w>=900;gsap.to(this.inset,{x:open&&wide?210:0,y:open&&!wide?this.h*.29:0,duration:this.reduced?.01:1.1,ease:'power2.inOut',overwrite:true});
  }
  async visit(id){
    const C=COUNTRIES[this.world.name];if(!C)return;this.sheet(!!id);
    const w=this.world,t=w.traveller;this.drag.yaw=this.drag.pitch=0;
    const hub=C.hub||C.arrival.walk[C.arrival.walk.length-1];
    if(!id){this.move(C.home.pos,C.home.look,2.2);await this.stroll(C.hub?[C.hub,...C.arrival.walk]:C.arrival.walk,7);t.rotation.y=0;return;}
    const s=C.places[id];
    this.move(s.cam,s.look,3);
    // from far away, set off from the crossing of the lanes
    if(Math.hypot(t.position.x-s.walk[0][0],t.position.z-s.walk[0][1])>14)t.position.set(s.walk[0][0],w.height(...s.walk[0])+.06,s.walk[0][1]);
    await this.stroll(s.walk,6);
    t.rotation.y=Math.atan2(-(s.look[0]-t.position.x),-(s.look[2]-t.position.z));
  }
  /* ── moving back ── */
  async travel(name,color){
    this.veil.dataset.label=COUNTRIES[name]?.name||'';
    await this.veilTo(1,color||COUNTRIES[name]?.veil||REGIONS[name]?.lookout.veil||'#d9dccf',.8);
    await next();
    if(name==='crossroads')this.arriveCross();
    else if(COUNTRIES[name])this.arrive(name);
    else if(REGIONS[name]){this.ensure(name);this.set(name);const R=REGIONS[name].lookout,t=this.world.traveller,[x,z]=R.enter;t.position.set(x,this.world.height(x,z)+.06,z);t.rotation.y=0;}
    else if(name==='entrance'){const w=this.worlds.entrance;w.doors.forEach(d=>d.rotation.y=0);w.spill.intensity=0;w.pool.material.opacity=0;w.traveller.position.set(.25,.06,6.4);w.traveller.rotation.y=0;this.set('entrance');this.atmosphere(null,0);}
    await this.veilTo(0,null,1.1);
    if(COUNTRIES[name])await this.arriving;
  }

  // pictures for the journal, rendered from the world itself
  snapshot(world,cam,look,fov=42,W=720,H=450){
    const w=this.worlds[world],r=this.renderer;const c=new THREE.PerspectiveCamera(fov,W/H,.3,1600);
    c.position.set(...cam);c.lookAt(...look);c.updateMatrixWorld();
    const vis=w.traveller.visible;w.traveller.visible=false;
    w.waters.forEach(m=>m.userData.reflect(r,w.scene,c));
    const dpr=r.getPixelRatio(),W0=Math.min(W,this.w),H0=Math.round(W0*H/W);const fit=H0>this.h?this.h/H0:1;
    const vw=Math.floor(W0*fit),vh=Math.floor(H0*fit);
    r.setRenderTarget(null);r.setViewport(0,0,vw,vh);r.setScissor(0,0,vw,vh);r.setScissorTest(true);r.render(w.scene,c);
    const out=document.createElement('canvas');out.width=W;out.height=H;
    out.getContext('2d').drawImage(this.canvas,0,this.canvas.height-Math.floor(vh*dpr),Math.floor(vw*dpr),Math.floor(vh*dpr),0,0,W,H);
    r.setScissorTest(false);r.setViewport(0,0,this.w,this.h);w.traveller.visible=vis;
    return out.toDataURL('image/jpeg',.84);
  }

  frame(){
    const dt=Math.min(.05,this.clock.getDelta());this.t+=this.reduced?0:dt;U.time.value=this.t;
    const w=this.world,cam=this.camera,m=this.mouse;
    const k=this.reduced?0:Math.min(1,dt*3);m.sx+=(m.x-m.sx)*k;m.sy+=(m.y-m.sy)*k;
    const a=this.w/this.h;cam.aspect=a;cam.fov=this.fov(this.baseFov);
    // slide the view so the subject stays clear of an open discovery sheet
    if(Math.abs(this.inset.x)>.5||Math.abs(this.inset.y)>.5)cam.setViewOffset(this.w,this.h,this.inset.x,this.inset.y,this.w,this.h);else cam.view=null;
    cam.updateProjectionMatrix();
    cam.position.copy(this.pos);
    const d=this.look.clone().sub(this.pos);
    d.applyAxisAngle(V(0,1,0),this.drag.yaw-m.sx*(this.reduced?0:.035));
    const right=V().crossVectors(d,V(0,1,0)).normalize();d.applyAxisAngle(right,this.drag.pitch-m.sy*(this.reduced?0:.022));
    cam.position.addScaledVector(right,m.sx*(this.reduced?0:.35));
    cam.lookAt(this.pos.clone().add(d));cam.updateMatrixWorld();
    w.traveller.userData.animate(this.t,dt,this.walking&&!this.reduced);
    w.sky.position.copy(cam.position);
    // shadows follow the traveller
    {const t=w.traveller.position,fz=w.name==='crossroads'?0:COUNTRIES[w.name]?.followZ;if(fz!==undefined){w.sun.target.position.set(t.x*.6,0,t.z*.6+fz);w.sun.position.copy(w.sun.target.position).addScaledVector(w.sun.userData.dir,130);}}
    if(w.name==='entrance'){
      const c=this.worlds.crossroads,v=this.vcam;v.copy(cam);v.position.add(OFFSET);v.updateMatrixWorld();
      const t=c.traveller,e=w.traveller;t.visible=e.position.z<0;e.visible=!t.visible;
      if(t.visible){t.position.copy(e.position).add(OFFSET);t.position.y=.06;t.rotation.y=e.rotation.y;t.userData.animate(this.t,dt,this.walking);}
      c.sky.position.copy(v.position);
      this.renderer.setRenderTarget(this.portalRT);this.renderer.render(c.scene,v);this.renderer.setRenderTarget(null);
      t.visible=true;
    }
    w.waters.forEach(x=>x.userData.reflect(this.renderer,w.scene,cam));
    this.composer.render(dt);
    this.place();
  }
  place(){
    const W=this.w,H=this.h,v=V(),items=[];
    for(const [id,el] of this.markers){
      const a=this.world.anchors[id];if(!a){continue;}
      v.copy(a).applyMatrix4(this.camera.matrixWorldInverse);const behind=v.z>0;v.applyMatrix4(this.camera.projectionMatrix);
      let x=(v.x+1)/2*W,y=(1-v.y)/2*H;
      if(behind){x=W-x;y=H;}
      const span=el.querySelector('span'),sw=span.offsetWidth;
      const mx=Math.max(Math.min(78,W*.2),sw/2+8),off=behind||x<mx||x>W-mx;
      const px=clamp(x,mx,W-mx),py=behind?H-(this.mobile?170:88):clamp(y,96,H-(this.mobile?190:150));
      items.push({el,x:px,y:py,off,w:sw,h:span.offsetHeight+22});
    }
    // lift labels that would sit on top of one another
    items.sort((a,b)=>b.y-a.y);const done=[];
    for(const it of items){let moved=true;while(moved){moved=false;for(const o of done)if(Math.abs(it.x-o.x)<(it.w+o.w)/2+6&&it.y>o.y-o.h&&it.y-it.h<o.y){it.y=o.y-o.h-1;moved=true;}}
      done.push(it);it.el.style.transform=`translate(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px)`;it.el.classList.toggle('pinned',it.off);}
  }
}
