import * as THREE from 'three';
import {mats} from './world.js';
import * as T from './textures.js';
const m=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
// A figure seen mostly from behind: waxed field jacket, canvas pack with leather flap and bedroll,
// laced boots, belt compass, strapped journal, vermilion scarf. Faces -z. Same body and rig as before.
export function makeTraveller(){
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const coat=m(0x4d5340,.78),dark=m(0x24262a),leather=m(0x80532f,.62),scarf=m(0xb9432b),skin=m(0xb98462),canvas=m(0xa08c66,.95),hat=m(0x4a3628,.85);
  const trim=m(0x3a3f31,.85),brass=new THREE.MeshStandardMaterial({color:0xc29a55,metalness:.75,roughness:.35}),trouser=m(0x57503f),paper=m(0xe4d9bd),sole=m(0x1c1612,.95),boot=m(0x5a371f,.6);
  const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  const mesh=(geo,mat,x=0,y=0,z=0,p=body)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
  const lathe=(pts,seg=22)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg);
  const torso=mesh(lathe([[.265,.86],[.25,.93],[.225,1.06],[.25,1.3],[.27,1.43],[.2,1.52],[.09,1.56],[0,1.56]]),coat);torso.scale.z=.7;
  coat.side=THREE.DoubleSide;
  // collar, shoulder yoke, back seam, hem and flapped pockets
  const collar=mesh(lathe([[.105,0],[.15,.07],[.165,.06],[.13,-.02]]),trim,0,1.53,.005);collar.scale.z=.85;
  const yoke=mesh(new THREE.TorusGeometry(.245,.012,6,32),trim,0,1.4,0);yoke.rotation.x=Math.PI/2;yoke.scale.y=.72;
  const hem=mesh(new THREE.TorusGeometry(.262,.014,6,32),trim,0,.875,0);hem.rotation.x=Math.PI/2;hem.scale.y=.7;
  mesh(B(.012,.17,.012),trim,0,.95,.178);
  for(const x of [-.17,.17]){const p=mesh(B(.11,.12,.045),coat,x,.97,.15);p.rotation.y=x>0?.55:-.55;const f=mesh(B(.12,.035,.055),trim,x,1.035,.153);f.rotation.y=p.rotation.y;}
  // belt buckle and compass on the left hip
  mesh(B(.06,.05,.02),brass,0,1.05,-.165);
  const comp=new THREE.Group();comp.position.set(-.235,.99,.075);comp.rotation.y=-1.2;body.add(comp);
  mesh(B(.012,.1,.012),leather,0,.04,.008,comp);
  mesh(new THREE.CylinderGeometry(.045,.045,.022,20),brass,0,-.02,.012,comp).rotation.x=Math.PI/2;
  mesh(new THREE.CircleGeometry(.032,18),paper,0,-.02,.025,comp);
  mesh(B(.006,.045,.003),scarf,0,-.02,.028,comp).rotation.z=.6;
  // leather travel journal, strapped on the right hip
  const book=new THREE.Group();book.position.set(.24,.93,.08);book.rotation.y=1.18;body.add(book);
  mesh(B(.115,.155,.045),leather,0,0,.012,book);mesh(B(.104,.142,.034),paper,.01,0,.012,book);mesh(B(.116,.157,.012),leather,0,0,.036,book);
  mesh(B(.024,.162,.052),dark,.022,0,.014,book);
  // crossbody strap for the journal
  const strap=mesh(B(.032,.66,.012),leather,.04,1.22,-.178);strap.rotation.z=.62;
  mesh(new THREE.TorusGeometry(.225,.025,8,24),leather,0,1.05,0).rotation.x=Math.PI/2;
  mesh(new THREE.SphereGeometry(.125,20,16),skin,0,1.68,0);
  const hair=mesh(new THREE.SphereGeometry(.138,20,16),dark,0,1.69,.018);hair.scale.set(1,1,1);
  mesh(new THREE.CylinderGeometry(.27,.29,.025,28),hat,0,1.765,0).rotation.x=.06;
  mesh(lathe([[.16,0],[.135,.09],[.09,.14],[0,.15]]),hat,0,1.77,0);
  mesh(new THREE.CylinderGeometry(.152,.163,.034,28,1,true),leather,0,1.79,0);
  mesh(new THREE.TorusGeometry(.115,.055,10,20),scarf,0,1.55,0).rotation.x=Math.PI/2;
  const tail=mesh(new THREE.BoxGeometry(.14,.5,.025,1,6,1),scarf,.12,1.32,.26);tail.rotation.z=.12;
  const pack=mesh(new THREE.CapsuleGeometry(.19,.2,6,14),canvas,0,1.24,.26);pack.scale.set(1.05,1,.72);
  mesh(B(.27,.17,.07),canvas,0,1.11,.395);mesh(B(.28,.022,.075),leather,0,1.19,.397);
  const flap=mesh(new THREE.CapsuleGeometry(.07,.2,4,12),leather,0,1.4,.34);flap.rotation.z=Math.PI/2;flap.scale.set(.85,1,.95);
  mesh(B(.3,.1,.03),leather,0,1.36,.405);
  for(const x of [-.085,.085]){mesh(B(.028,.2,.014),dark,x,1.3,.425);mesh(B(.045,.035,.012),brass,x,1.25,.436);}
  for(const x of [-.215,.215]){mesh(B(.07,.17,.12),canvas,x,1.12,.27);mesh(B(.078,.045,.13),leather,x,1.215,.27);}
  const bottle=mesh(new THREE.CylinderGeometry(.04,.04,.17,12),brass,.255,1.27,.27);bottle.rotation.z=-.08;
  mesh(new THREE.CylinderGeometry(.02,.02,.04,10),dark,.263,1.37,.27);
  const map=mesh(new THREE.CylinderGeometry(.032,.032,.46,12),paper,-.235,1.31,.3);map.rotation.z=.14;
  for(const y of [-.23,.23]){const c=mesh(new THREE.CylinderGeometry(.038,.038,.035,12),leather,-.235-Math.sin(.14)*y,1.31+Math.cos(.14)*y,.3);c.rotation.z=.14;}
  const roll=mesh(new THREE.CylinderGeometry(.09,.09,.52,14),m(0x5d6b78),0,1.53,.27);roll.rotation.z=Math.PI/2;
  for(const x of [-.13,.13]){mesh(new THREE.TorusGeometry(.095,.014,6,16),leather,x,1.53,.27).rotation.y=Math.PI/2;mesh(new THREE.BoxGeometry(.04,.42,.015),leather,x,1.27,.405);}
  const limb=(x,y,len,rad,mat,end,endMat)=>{const p=new THREE.Group();p.position.set(x,y,0);body.add(p);
    mesh(new THREE.CapsuleGeometry(rad,len-rad*2,4,10),mat,0,-len/2,0,p);
    const e=mesh(end,endMat,0,-len-.02,end.parameters.height?-.04:0,p);return p;};
  const legs=[-.11,.11].map(x=>limb(x,.9,.8,.082,trouser,B(.15,.14,.27),boot));
  for(const p of legs){
    mesh(new THREE.CylinderGeometry(.092,.086,.17,16),boot,0,-.69,0,p);
    mesh(new THREE.TorusGeometry(.091,.016,8,18),leather,0,-.605,0,p).rotation.x=Math.PI/2;
    mesh(B(.165,.035,.3),sole,0,-.89,-.045,p);mesh(B(.155,.06,.07),boot,0,-.845,-.17,p);
    for(const y of [-.66,-.71,-.76])mesh(B(.09,.014,.012),sole,0,y,-.092,p);
    mesh(B(.1,.11,.04),trouser,0,-.3,-.07,p);}
  const arms=[-.31,.31].map(x=>limb(x,1.42,.64,.062,coat,new THREE.SphereGeometry(.055,10,8),skin));
  arms[0].rotation.z=-.08;arms[1].rotation.z=.08;
  for(const p of arms){mesh(new THREE.CylinderGeometry(.072,.07,.07,14),trim,0,-.56,0,p);
    mesh(new THREE.TorusGeometry(.068,.012,6,16),trim,0,-.13,0,p).rotation.x=Math.PI/2;}
  mesh(new THREE.CylinderGeometry(.062,.062,.025,14),leather,0,-.6,0,arms[0]);mesh(new THREE.CylinderGeometry(.026,.026,.02,12),brass,-.058,-.6,0,arms[0]).rotation.z=Math.PI/2;
  // soft contact shadow
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3),new THREE.MeshBasicMaterial({map:T.soft(),color:0x000000,transparent:true,opacity:.45,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;blob.position.y=.03;g.add(blob);
  let phase=0,amt=0;
  g.userData.animate=(t,dt,walking)=>{
    amt+=((walking?1:0)-amt)*Math.min(1,dt*6);phase+=dt*7.2*amt;
    const s=Math.sin(phase);
    legs[0].rotation.x=s*.55*amt;legs[1].rotation.x=-s*.55*amt;
    arms[0].rotation.x=-s*.4*amt;arms[1].rotation.x=s*.4*amt;
    body.position.y=Math.abs(Math.cos(phase))*.045*amt+Math.sin(t*1.6)*.006*(1-amt);
    tail.rotation.x=.12+Math.sin(t*2.3)*.1+amt*.45;
  };
  return g;
}
