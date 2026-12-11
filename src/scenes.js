import * as THREE from 'three';
import {V,rng,fbm,noise,clamp,smooth,lerp,distPath,Bag,box} from './util.js';
import {mats,baseScene,terrain,grass,trees,conifers,rocks,scatter,ridge,cone,water,drift,mist,instances,col} from './world.js';
import {hipRoof,pagoda,goldenPavilion,torii,stoneLantern,paperLantern,machiya} from './arch.js';
import {makeTraveller} from './traveller.js';
import * as T from './textures.js';
const E=(x=0,y=0,z=0)=>new THREE.Euler(x,y,z);
const std=(o)=>new THREE.MeshStandardMaterial({roughness:.9,...o});
const mix=(c,hex,t)=>c.lerp(col(hex),clamp(t));
// shared ground painter: grass, worn path, bare rock on slopes
export function paint({grassA='#5d7040',grassB='#8f8f50',path='#a89678',rock='#706a5e',dist}){
  const a=col(grassA),b=col(grassB),p=col(path),r=col(rock);
  return(x,z,y,slope,c)=>{c.copy(a).lerp(b,smooth(.35,.68,fbm(x*.07,z*.07,4)));
    c.lerp(r,smooth(.55,1.2,slope));
    if(dist){const d=dist(x,z)+(noise(x*1.3,z*1.3)-.5)*.9;c.lerp(p,1-smooth(1.1,2.2,d));}
    c.multiplyScalar(.88+noise(x*.55,z*.55)*.24);};
}
export function paving(scene,pts,height,{w=2.4,seed=2,color=0x9a9488}={}){
  const r=rng(seed),list=[];const curve=new THREE.CatmullRomCurve3(pts.map(([x,z])=>V(x,0,z)));const n=Math.floor(curve.getLength()/.62);
  for(let i=0;i<n;i++){const u=i/n;const p=curve.getPointAt(u),t=curve.getTangentAt(u),s=V(-t.z,0,t.x);
    let o=-w/2;while(o<w/2-.2){const sw=Math.min(.5+r()*.7,w/2-o);const c=o+sw/2;const x=p.x+s.x*c,z=p.z+s.z*c;const sh=.78+r()*.35;
      list.push({p:[x,height(x,z)+.005+r()*.012,z],ry:Math.atan2(t.x,t.z)+(r()-.5)*.08,s:[sw*.93,.09,.55+r()*.06],c:new THREE.Color(sh,sh,sh)});o+=sw;}}
  scene.add(instances(new THREE.BoxGeometry(1,1,1),std({map:T.stone(),color}),list));
}
export const base=(name,env,extra)=>{const b=baseScene(env);const t=makeTraveller();b.scene.add(t);return{name,env,...b,traveller:t,waters:[],anchors:{},updates:[],...extra};};

/* ═════════ 1. THE DOOR ═════════ */
export function entrance(){
  const env={top:'#16244a',mid:'#4d6590',fog:'#8f9bb0',density:.0085,sunColor:'#d9c2c4',sunDir:[-.75,.07,-.65],lightDir:[-.55,.5,.65],sun:1.9,hemiSky:'#9db4e0',hemiGround:'#3d342c',hemi:1.15,cloud:.55,cloudColor:'#b7a9b8',stars:.5,shadowAt:[0,0,0],shadowSize:30};
  const S=base('entrance',env),M=mats(),sc=S.scene,r=rng(8);
  const path=[[0,40],[1.5,24],[-.6,13],[0,3],[0,-1]];
  const H=(x,z)=>{const d=distPath(x,z,path);const far=smooth(4,16,Math.hypot(x,z*.7));
    return (fbm(x*.045+3,z*.045,4)-.45)*9*far*smooth(1.5,7,d)+smooth(14,55,Math.abs(x))*(8+fbm(x*.08,z*.08)*10)+(z<-5?-smooth(5,40,-z)*5:0);};
  S.height=H;
  sc.add(terrain({size:260,height:H,color:paint({grassA:'#3f5036',grassB:'#6d6b43',path:'#84775f',dist:(x,z)=>distPath(x,z,path)})}));
  paving(sc,path.slice(0,4).concat([[0,0]]),H,{w:2.8});

  // the doorway: stacked, uneven ashlar piers and a true arch
  const g=new Bag();const W=2.6,SPRING=5.4;
  for(const f of [-1,1]){let y=-.2,i=0;while(y<SPRING){const h=Math.min(.55+r()*.25,SPRING-y);const wd=2.5+(i%2)*.18+r()*.1;
      g.add(box(wd,h-.03,2.3+r()*.15,1.6),M.blocks,V(f*(W+wd/2),y+h/2,0),E(0,(r()-.5)*.012,0));y+=h;i++;}
    g.add(box(3.4,.9,3.2,1.6),M.blocks,V(f*(W+1.35),.25,0));g.add(box(3,.32,2.8),M.blocks,V(f*(W+1.25),SPRING+.1,0));
    // engaged column and lantern
    g.add(new THREE.CylinderGeometry(.3,.36,4.4,12),M.stone,V(f*(W+.55),2.9,1.35));
    g.add(box(.95,.35,.9),M.blocks,V(f*(W+.55),5.2,1.35));g.add(box(.9,.5,.85),M.blocks,V(f*(W+.55),.6,1.35));}
  const n=13;for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,rad=W+.72;const key=i===(n-1)/2;
    g.add(box(Math.PI*(W+1.45)/n-.04,key?1.75:1.4,key?2.7:2.35,1.6),M.blocks,V(Math.cos(a)*rad,SPRING+.2+Math.sin(a)*rad,0),E(0,0,a-Math.PI/2));}
  // spandrels, cornice, weathered crown
  for(const f of [-1,1])for(let j=0;j<5;j++){const y=SPRING+.55+j*.68;const dy=y-SPRING-.2;const inner=dy<W+1.35?Math.sqrt((W+1.35)**2-dy**2):.2;const outer=W+2.5;
    if(outer-inner>.25)g.add(box(outer-inner,.65,2,1.6),M.blocks,V(f*(inner+outer)/2,y+.1,-.03));}
  g.add(box(11,.4,2.9,1.6),M.blocks,V(0,SPRING+4.1,0));g.add(box(10.2,.7,2.3,1.6),M.blocks,V(0,SPRING+4.6,0));
  g.add(box(11.2,.28,3,1.6),M.blocks,V(0,SPRING+5.05,0));
  for(let i=0;i<9;i++){const x=-4.8+i*1.2;if(r()<.72)g.add(box(.8,.4+r()*.8,1.8,1.6),M.blocks,V(x,SPRING+5.4+r()*.2,0),E(0,r()*.1,(r()-.5)*.1));}
  for(let s=0;s<3;s++)g.add(box(9-s*.9,.16,1.2),M.blocks,V(0,-.02-s*.02,2.2-s*.4+ (s*.05)));
  // broken walls running off into the hills
  for(const f of [-1,1]){let x=W+2.6;for(let i=0;i<9;i++){const wl=1.4+r();const h=Math.max(.8,4.6-i*.48-r()*.8);const z=-.3-i*.18;g.add(box(wl,h,1.1,1.6),M.blocks,V(f*(x+wl/2),H(f*(x+wl/2),z)+h/2-.4,z),E(0,f*.08,0));x+=wl*.96;}}
  for(const f of [-1,1]){paperLantern(g,{x:f*(W+.55),y:3.9,z:1.95,s:1.1});g.add(box(.08,.08,.7),M.iron,V(f*(W+.55),4.4,1.65));}
  g.build(sc);

  // door leaves, hinged at the jambs
  const doors=[-1,1].map(f=>{const hinge=new THREE.Group();hinge.position.set(f*W,0,-.25);
    const shape=new THREE.Shape();const x0=0,x1=-f*(W-.015);shape.moveTo(x0,0);shape.lineTo(x1,0);shape.lineTo(x1,SPRING+.2+W-.02);
    shape.absarc(0,SPRING+.2,W-.015,f>0?Math.PI:0,f>0?Math.PI:0,true);
    const sh=new THREE.Shape();sh.moveTo(0,0);for(let i=0;i<=20;i++){const a=i/20*Math.PI/2;sh.lineTo(-f*(W-.015)+f*(W-.015)*Math.sin(a)+0,0);}
    const leaf=new THREE.Shape();leaf.moveTo(0,0);leaf.lineTo(-f*(W-.012),0);
    for(let i=0;i<=24;i++){const a=i/24*Math.PI/2;const px=-f*(W-.012)*Math.cos(a)+0;const py=SPRING+.2+(W)*Math.sin(Math.PI/2*(1-i/24));leaf.lineTo(0,0);break;}
    const L=new THREE.Shape();const full=W-.012;L.moveTo(0,0);L.lineTo(-f*full,0);
    // quarter arch: highest at the meeting stile, springing at the hinge
    for(let i=0;i<=24;i++){const d=full*(1-i/24);const px=-f*d;const h=SPRING+.2+Math.sqrt(Math.max(0,W*W-(W-d)**2));L.lineTo(px,h);}
    L.lineTo(0,0);
    const geo=new THREE.ExtrudeGeometry(L,{depth:.26,bevelEnabled:false});const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.2,uv.getY(i)/2.2);
    const m=new THREE.Mesh(geo,mats().wood);m.position.z=-.13;m.castShadow=m.receiveShadow=true;hinge.add(m);
    const b=new Bag();
    for(const y of [.75,2.6,4.5,6.1]){b.add(box(full*(y>6?.7:.93),.2,.06),M.iron,V(-f*full*(y>6?.62:.5),y,.15));
      for(let i=0;i<8;i++){const x=full*(.1+i*.115);if(y>6&&x<full*.3)continue;b.add(new THREE.SphereGeometry(.07,8,6),M.iron,V(-f*x,y,.2));}}
    b.add(box(.14,SPRING+W-.1,.07),M.dwood,V(-f*(full-.08),(SPRING+W)/2,.15));
    b.add(new THREE.CylinderGeometry(.2,.2,.07,16),M.bronze,V(-f*(full-.55),3.4,.17),E(Math.PI/2));
    b.add(new THREE.TorusGeometry(.26,.045,8,24),M.bronze,V(-f*(full-.55),3.17,.24));
    b.build(hinge);sc.add(hinge);return hinge;});
  S.doors=doors;

  // the world beyond, drawn into the opening
  const hole=new THREE.Shape();hole.moveTo(-W,0);hole.lineTo(W,0);hole.lineTo(W,SPRING+.2);hole.absarc(0,SPRING+.2,W,0,Math.PI,false);hole.lineTo(-W,0);
  S.portal=new THREE.Mesh(new THREE.ShapeGeometry(hole,32),new THREE.ShaderMaterial({uniforms:{map:{value:null},res:{value:new THREE.Vector2(1,1)}},
    fragmentShader:`uniform sampler2D map;uniform vec2 res;void main(){gl_FragColor=texture2D(map,gl_FragCoord.xy/res);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}));
  S.portal.position.z=-.5;sc.add(S.portal);

  const spill=new THREE.PointLight(0xffd9a0,0,34,1.4);spill.position.set(0,3.5,.8);sc.add(spill);S.spill=spill;
  // light pooling on the steps once the door is open
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(9,14),new THREE.MeshBasicMaterial({map:T.soft(),color:0xffc987,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
  pool.rotation.x=-Math.PI/2;pool.position.set(0,.12,3.5);sc.add(pool);S.pool=pool;
  for(const f of [-1,1]){const l=new THREE.PointLight(0xff9a4a,8,12,1.6);l.position.set(f*(W+.55),3.9,2.4);sc.add(l);}

  const clear=(x,z)=>distPath(x,z,path)>2.6&&!(Math.abs(z)<2.5&&Math.abs(x)<9);
  grass(sc,{count:9000,area:[-26,26,-10,24],height:H,allow:(x,z)=>clear(x,z)||(distPath(x,z,path)>1.7&&z>3),color:(x,z,c,r)=>c.set(r()<.5?'#69794a':'#8d8757')});
  rocks(sc,scatter(60,[-22,22,-8,22],clear,4,[.2,.9]),H,{color:0x77746c});
  rocks(sc,[[-9,4,2.2,.9],[10,2,2.6,.8],[-13,10,1.4],[12,13,1.1],[-6,17,.8]],H,{color:0x6c6a66});
  conifers(sc,scatter(150,[-75,75,-65,16],(x,z)=>Math.abs(x)>11+Math.max(0,z)*.5||z<-16,21,[.7,1.7]),H);
  ridge(sc,{z:-130,h:46,color:'#323c55',seed:2,width:520});ridge(sc,{z:-210,h:80,color:'#46547a',seed:5,width:700});ridge(sc,{z:-300,h:120,color:'#68779b',seed:9,width:900});
  mist(sc,[[-26,2,-22,50,9,.4],[24,1,-30,60,11,.45],[-10,0,-60,90,14,.5],[40,5,-95,120,22,.4],[-60,4,-80,100,20,.4]],'#aab6cc');
  drift(sc,{count:90,area:[-14,14,-6,18,9],color:0xffc27a,size:.035,fall:-.12,opacity:.7});
  S.traveller.position.set(.25,0,6.4);
  return S;
}

/* ═════════ 2. FOUR ROADS ═════════ */
export const AT={
  centre:{top:'#3f6fae',mid:'#93b8da',fog:'#d9dccf',density:.0056,sunColor:'#ffe2b8',hemiSky:'#cfe0ff',hemiGround:'#6b5a42',hemi:1.2,sun:2.5,cloud:.5},
  north:{top:'#16335f',mid:'#6f93bd',fog:'#c3d3e2',density:.0082,sunColor:'#cfe0ff',hemiSky:'#c3d8ff',hemiGround:'#7d8896',hemi:1.35,sun:1.6,cloud:.75},
  east:{top:'#5577b0',mid:'#c4bcd6',fog:'#f0d6cf',density:.0062,sunColor:'#ffd0b0',hemiSky:'#ffe3e6',hemiGround:'#5d6845',hemi:1.25,sun:2.4,cloud:.45},
  south:{top:'#2b6f9e',mid:'#9fcbc8',fog:'#f3d9a6',density:.0048,sunColor:'#ffd27a',hemiSky:'#fff0cc',hemiGround:'#8a6a38',hemi:1.2,sun:3,cloud:.3},
  west:{top:'#4d4a82',mid:'#d58f7a',fog:'#efb083',density:.0058,sunColor:'#ff9a5c',hemiSky:'#ffc9a8',hemiGround:'#7a4030',hemi:1.1,sun:2.7,cloud:.4},
};
export const DIRS={north:{v:[0,-1],yaw:0},east:{v:[1,0],yaw:-Math.PI/2},south:{v:[0,1],yaw:Math.PI},west:{v:[-1,0],yaw:Math.PI/2}};
export function crossroads(){
  const env={...AT.centre,sunDir:[.62,.3,-.72],lightDir:[.5,.62,-.2],shadowSize:60,shadowAt:[0,0,0]};
  const S=base('crossroads',env),M=mats(),sc=S.scene;
  const paths=Object.values(DIRS).map(({v:[a,b]})=>[[0,0],[a*14+b*1.2,b*14+a*1.2],[a*30-b*2,b*30-a*2],[a*55+b*2,b*55+a*2],[a*90,b*90]]);
  const dist=(x,z)=>Math.min(...paths.map(p=>distPath(x,z,p)));
  const weights=(x,z)=>{const n=noise(x*.06,z*.06)*10-5;const w={north:smooth(-5,18,-(z+n)-Math.abs(x)*.55),south:smooth(-5,18,(z+n)-Math.abs(x)*.55),east:smooth(-5,18,(x+n)-Math.abs(z)*.55),west:smooth(-5,18,-(x+n)-Math.abs(z)*.55)};return w;};
  const H=(x,z)=>{const r=Math.hypot(x,z),d=dist(x,z),w=weights(x,z);
    let h=(fbm(x*.05,z*.05,4)-.46)*(4+w.north*7+w.east*5+w.west*1+w.south*1);h*=smooth(14,34,r)*smooth(2,9,d);
    h+=w.south*-smooth(48,80,r)*5;return h;};
  S.height=H;
  const tint={north:['#e8eef4','#c5d3e2','#9aa3ad'],east:['#6d8a45','#93a456','#b5a284'],south:['#c9a24e','#a8a04a','#d8b87c'],west:['#b05a35','#c9804a','#d6a273']};
  const a=col('#71844a'),b=col('#a19a55'),pth=col('#c0ab85'),tmp=col(),tp=col();
  sc.add(terrain({size:300,seg:260,height:H,color:(x,z,y,slope,c)=>{
    const n=smooth(.35,.68,fbm(x*.07,z*.07,4));c.copy(a).lerp(b,n);tp.copy(pth);const w=weights(x,z);
    for(const k in w){if(w[k]<=0)continue;tmp.set(tint[k][0]).lerp(col(tint[k][1]),n);c.lerp(tmp,w[k]);tp.lerp(col(tint[k][2]),w[k]);}
    c.lerp(col('#76695a'),smooth(.6,1.3,slope)*(1-w.north*.5));
    const d=dist(x,z)+(noise(x*1.3,z*1.3)-.5)*.9;c.lerp(tp,1-smooth(1.2,2.4,Math.min(d,Math.hypot(x,z)-2.4)));
    c.multiplyScalar(.9+noise(x*.55,z*.55)*.2);}}));
  for(const p of paths)paving(sc,p.slice(0,3),H,{w:2.2,color:0xa9a190});
  // stone compass floor
  const g=new Bag();
  g.add(new THREE.CylinderGeometry(3.6,3.8,.12,48),M.blocks,V(0,-.02,0));
  for(let i=0;i<32;i++){const t=i/32*6.283;g.add(box(.68,.14,.5),M.stone,V(Math.cos(t)*3.85,.02,Math.sin(t)*3.85),E(0,-t+Math.PI/2,0));}
  // waymarker
  const px=2.7,pz=-2.7;g.add(new THREE.CylinderGeometry(.55,.7,.35,8),M.stone,V(px,.18,pz));g.add(new THREE.CylinderGeometry(.1,.14,3,8),M.dwood,V(px,1.7,pz));
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([a,b],i)=>{g.add(box(Math.abs(a)?1.2:.1,.26,Math.abs(b)?1.2:.1),M.wood,V(px+a*.62,3.05-i*.32,pz+b*.62));});
  g.add(new THREE.ConeGeometry(.2,.35,4),M.bronze,V(px,3.35,pz));
  stoneLantern(g,{x:-3.4,y:0,z:-3.4});
  g.build(sc);
  const off=(x,z)=>dist(x,z)>3.2&&Math.hypot(x,z)>5;
  const sector=(k)=>(x,z)=>off(x,z)&&weights(x,z)[k]>.65;
  grass(sc,{count:16000,area:[-42,42,-42,42],height:H,allow:(x,z)=>dist(x,z)>2.2&&Math.hypot(x,z)>4.4&&weights(x,z).north<.4,color:(x,z,c,r)=>{const w=weights(x,z);c.set(r()<.5?'#7d9150':'#a8a45c');
    if(w.south>.3)c.set(r()<.5?'#d9b45c':'#c29a45');if(w.west>.3)c.set(r()<.5?'#b57a45':'#8f7a45');if(w.east>.3)c.set(r()<.5?'#7f9c4c':'#9db460');}});
  // NORTH: snow forest and white peaks
  conifers(sc,scatter(170,[-48,48,-90,-12],sector('north'),31,[.6,1.5]),H,{kind:'frost',snow:true});
  rocks(sc,scatter(30,[-30,30,-55,-12],sector('north'),32,[.5,1.8]),H,{color:0xb9c2cc});
  for(const [x,z,h,r] of [[-55,-215,85,70],[20,-250,115,90],[88,-205,70,60]])cone(sc,{x,z,h,r,rock:'#5b6678',line:.56,crater:.01});
  // EAST: blossom, torii road, blue layered ranges
  trees(sc,scatter(34,[10,52,-30,30],(x,z)=>sector('east')(x,z)&&Math.abs(z)>5,41,[.8,1.3]),'sakura',H);
  const e=new Bag();torii(e,{x:19,y:H(19,.6),z:.6,ry:Math.PI/2,w:5,h:5.2,pillar:.28});pagoda(e,{x:60,y:H(60,-17)-1,z:-17,s:1.1});
  for(const x of [9,13])for(const f of [-1,1])stoneLantern(e,{x,y:0,z:f*2.8,s:.8});e.build(sc);
  for(const [x,h,c,s] of [[110,24,'#58698c',3],[165,42,'#7d8aac',7],[235,62,'#a3a9c4',11]])ridge(sc,{z:0,x,h,color:c,seed:s,width:420,rotY:-Math.PI/2});
  // SOUTH: golden plain, flat crowned trees, the sea
  trees(sc,scatter(14,[-42,42,14,58],sector('south'),51,[.9,1.35]),'gum',H,{flat:true,cards:56});
  rocks(sc,scatter(40,[-32,32,14,50],sector('south'),52,[.3,1.1]),H,{color:0xb39468});
  const sea=water(sc,{geo:new THREE.PlaneGeometry(600,260),y:-2.2,z:205,color:'#1f6f7a',res:384});S.waters.push(sea);
  ridge(sc,{z:300,h:34,color:'#6c8c92',seed:17,rotY:Math.PI,width:600});
  // WEST: red mesas and cypress
  const mesa=std({vertexColors:true,roughness:1,flatShading:true});const r=rng(61);
  for(const [x,z,rad,h] of [[-62,-14,9,17],[-75,18,12,24],[-48,28,5,10],[-105,-30,18,30],[-120,36,22,26],[-50,-34,4,8],[-150,0,26,36]]){
    const geo=new THREE.CylinderGeometry(rad*.72,rad*1.15,h,44,28);const p=geo.attributes.position,cs=new Float32Array(p.count*3),c=col();
    for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),an=Math.atan2(vz,vx);const k=1+(fbm(an*4+x,vy*.18,3)-.45)*.5+(Math.floor((vy+h)/2.6)%2)*.045;
      p.setXYZ(i,vx*k,vy,vz*k);c.set(['#a9482c','#c56b3d','#8e3a28','#d38a55'][Math.floor((vy+h/2)/(h/7)+noise(an*3,1)*.7)%4]);cs.set([c.r,c.g,c.b],i*3);}
    geo.setAttribute('color',new THREE.BufferAttribute(cs,3));geo.computeVertexNormals();const m=new THREE.Mesh(geo,mesa);m.position.set(x,h/2-1.5,z);m.castShadow=m.receiveShadow=true;sc.add(m);}
  trees(sc,scatter(10,[-40,-12,-24,24],(x,z)=>sector('west')(x,z)&&Math.abs(z)>5,62,[.6,.9]),'olive',H);
  rocks(sc,scatter(60,[-48,-8,-30,30],sector('west'),63,[.3,1.5]),H,{color:0xb26a45});
  ridge(sc,{z:0,x:-210,h:40,color:'#9a5a55',seed:19,width:460,rotY:Math.PI/2});
  const petals=drift(sc,{count:420,area:[4,44,-24,24,10],color:0xffd3dc,size:.09,fall:.55});
  drift(sc,{count:900,area:[-26,26,-60,-8,16],color:0xffffff,size:.07,fall:1.1,opacity:.85});
  S.anchors={north:V(0,3.6,-17),east:V(17,4.2,0),south:V(0,3.2,17),west:V(-17,3.6,0)};
  S.traveller.position.set(0,.06,0);
  return S;
}

/* ═════════ shared east-Asian props ═════════ */
export function palms(scene,spots,height,seed=71){
  const r=rng(seed),M=mats(),bag=new Bag(),fr=[];
  for(const [x,z,s=1] of spots){let p=V(x,height(x,z)-.3,z);const lean=V(r()-.5,0,r()-.5).multiplyScalar(.5);
    for(let i=0;i<6;i++){const n=p.clone().add(V(lean.x*i*.25*s,1.1*s,lean.z*i*.25*s));const d=n.clone().sub(p);
      bag.add(new THREE.CylinderGeometry((.17-i*.012)*s,(.2-i*.012)*s,d.length()*1.02,7),M.wood,p.clone().add(n).multiplyScalar(.5),new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));p=n;}
    for(let i=0;i<9;i++)fr.push({p:p.toArray(),ry:i/9*6.283+r(),s:s*(.9+r()*.35),c:new THREE.Color().setScalar(.8+r()*.3)});}
  bag.build(scene);
  const g=new THREE.PlaneGeometry(3.8,1.1,12,1);g.translate(1.9,0,0);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const t=x/3.8;const w=Math.sin(Math.min(1,t*1.05)*Math.PI)*(Math.round(x/3.8*12)%2?1:.62);
    p.setXYZ(i,x,Math.sin(t*2.5)*1.1-t*t*1.6-Math.abs(y)*.5,y*w);}
  g.computeVertexNormals();scene.add(instances(g,std({color:0x557a35,side:THREE.DoubleSide,emissive:0x16240a}),fr,{cast:true}));
}

/* ═════════ 3. THE EAST ═════════ */
export const LANDS={china:{x:-48,z:-52},japan:{x:-17,z:-40},thailand:{x:18,z:-42},indonesia:{x:50,z:-50}};
export function east(){
  const env={top:'#4a6ca8',mid:'#b9bfd8',fog:'#eed3c2',density:.0043,sunColor:'#ffd3a0',sunDir:[-.35,.16,-.9],lightDir:[-.6,.55,.45],sun:2.5,hemiSky:'#dfe8ff',hemiGround:'#58603f',hemi:1.2,cloud:.5,shadowSize:75,shadowAt:[0,0,-40]};
  const S=base('east',env),M=mats(),sc=S.scene;
  const river=[[-90,-18],[-45,-24],[-12,-16],[6,-30],[2,-55],[14,-80],[4,-130]];
  const roads=[[[0,26],[-1,12],[-9,-2],[-14,-22],[-17,-34]],[[-1,12],[-24,-6],[-42,-32],[-46,-44]],[[-1,12],[12,-4],[18,-22],[18,-34]],[[12,-4],[34,-16],[46,-38]]];
  const dist=(x,z)=>Math.min(...roads.map(p=>distPath(x,z,p)));
  const H=(x,z)=>{let h=(fbm(x*.035+9,z*.035,4)-.46)*8*smooth(2,10,dist(x,z));
    h+=smooth(4,30,z)*13;               // the lookout shoulder
    h-=(1-smooth(2.5,6,distPath(x,z,river)))*2.6;
    h+=smooth(70,120,Math.abs(x))*16;return h;};
  S.height=H;
  sc.add(terrain({size:320,seg:260,center:[0,-60],height:H,color:paint({grassA:'#55713c',grassB:'#9a9d55',path:'#c2ad86',dist})}));
  S.waters.push(water(sc,{geo:new THREE.PlaneGeometry(220,130),y:-1.35,z:-72,color:'#33605e',res:512}));
  // JAPAN
  const g=new Bag();
  pagoda(g,{x:-22,y:H(-22,-46),z:-46,s:.95});torii(g,{x:-14,y:H(-14,-30),z:-30,w:4.4,h:4.8,pillar:.26});
  for(let i=0;i<4;i++){const x=-12-i*3.4,z=-42-(i%2)*4;g.add(box(2.8,1.9,2.4),M.plaster,V(x,H(x,z)+.9,z));hipRoof(g,M.tiles,{x,y:H(x,z)+1.85,z,w:4,d:3.6,h:1.2,ridge:1.2,lift:.35});}
  // CHINA: gate hall and a wall on the ridge
  const hall=(x,z,w,y=H(x,z))=>{g.add(box(w+1.4,.9,5),M.blocks,V(x,y+.3,z));g.add(box(w,2.4,3.4),M.verm,V(x,y+1.9,z));
    for(let i=0;i<=4;i++)g.add(new THREE.CylinderGeometry(.14,.14,2.5,8),M.verm,V(x-w/2+w*i/4,y+1.95,z+2));
    hipRoof(g,M.shingle,{x,y:y+3.1,z,w:w+2.6,d:6,h:1,ridge:w*.7,lift:.9});g.add(box(w*.72,1.1,2.6),M.verm,V(x,y+4.4,z));hipRoof(g,jade,{x,y:y+4.9,z,w:w+1,d:4.8,h:1.7,ridge:w*.6,lift:.8});};
  const jade=std({color:0x2f7b66,map:T.tiles(),side:THREE.DoubleSide,roughness:.5});
  hall(-44,-46,7);
  for(let i=0;i<26;i++){const t=i/25;const x=-80+t*46,z=-72+Math.sin(t*5)*7,y=Math.max(H(x,z),0)+Math.sin(t*3.4)*5;
    const nx=-80+(i+1)/25*46,nz=-72+Math.sin((i+1)/25*5)*7;const a=Math.atan2(-(nz-z),nx-x);
    g.add(box(2.4,8,1.8),M.blocks,V(x,y-2,z),E(0,a,0));for(const f of [-.55,.55])g.add(box(.7,.7,1.9),M.blocks,V(x+f*Math.cos(a),y+2.3,z-f*Math.sin(a)),E(0,a,0));
    if(i%8===4){g.add(box(3.4,4,3.4),M.blocks,V(x,y+3,z),E(0,a,0));hipRoof(g,M.tiles,{x,y:y+5,z,w:4.4,d:4.4,h:1.3,lift:.5,ry:a});}}
  // THAILAND: golden chedi, prangs and a steep tiered hall
  const ty=H(20,-48);
  g.add(box(12,1.2,12),M.white,V(20,ty+.4,-48));g.add(box(9,.8,9),M.white,V(20,ty+1.3,-48));
  const bell=new THREE.LatheGeometry([[3.4,0],[3.5,.5],[3,.7],[3.1,1.1],[2.7,1.3],[2.8,1.8],[2.5,2.3],[2,3.9],[1.5,4.7],[.9,5.1],[1,5.5],[.8,5.7],[.7,6],[.55,6.4],[.62,6.6],[.45,6.9],[.4,7.5],[.28,8.6],[.14,10.2],[0,11.4]].map(p=>new THREE.Vector2(...p)),40);
  g.add(bell,M.gold,V(20,ty+1.6,-48));
  for(const [dx,dz] of [[-4.6,4.6],[4.6,4.6],[-4.6,-4.6],[4.6,-4.6]])g.add(bell,M.gold,V(20+dx,ty+1,-48+dz),E(),V(.3,.36,.3));
  const orange=std({color:0xc8642b,map:T.tiles(),side:THREE.DoubleSide,roughness:.55});
  const wat=(x,z)=>{const y=H(x,z);g.add(box(6,3,8),M.white,V(x,y+1.4,z));
    [[8,3,2.9,2.6],[6.6,4.1,2.6,2.4],[5.2,5.2,2.3,2.1]].forEach(([d,yy,w,h],k)=>{const hw=w+1.2;
      for(const f of [-1,1])g.add(box(Math.hypot(hw,h),.16,d+k*.1),orange,V(x+f*hw/2,y+yy+h/2,z),E(0,0,-f*Math.atan2(h,hw)));
      for(const e of [-1,1]){const sh=new THREE.Shape([new THREE.Vector2(-hw,0),new THREE.Vector2(hw,0),new THREE.Vector2(0,h)]);g.add(new THREE.ShapeGeometry(sh),M.gold,V(x,y+yy,z+e*d/2),E(0,e<0?Math.PI:0,0));
        g.add(new THREE.ConeGeometry(.12,1.8,6),M.gold,V(x,y+yy+h+.7,z+e*d/2),E(e*.35));}});};
  wat(29,-38);
  // INDONESIA: split gate, meru towers, terraces
  const gy=H(42,-34);
  for(const f of [-1,1])for(let i=0;i<9;i++){const w=2.6-i*.27;g.add(box(w,.85,1.7-i*.12),M.stone,V(42+f*(1.5+w/2),gy+.4+i*.8,-34));
    g.add(box(w+.35,.16,2-i*.12),M.blocks,V(42+f*(1.5+(w+.35)/2),gy+.85+i*.8,-34));}
  const thatch=std({color:0x3c332b,map:T.wood('shingle',[74,58,46]),side:THREE.DoubleSide});
  const meru=(x,z,n)=>{const y=H(x,z);g.add(box(3,1.6,3),M.blocks,V(x,y+.6,z));g.add(box(1.4,1.6,1.4),M.dwood,V(x,y+2,z));
    for(let i=0;i<n;i++){const w=4.2-i*(2.4/n);hipRoof(g,thatch,{x,y:y+2.7+i*1.05,z,w,d:w,h:.9,lift:.15});g.add(box(.7,.5,.7),M.dwood,V(x,y+3.65+i*1.05,z));}};
  meru(52,-46,7);meru(58,-40,5);meru(47,-52,3);
  g.build(sc);
  const rice=std({color:0x93b04a,roughness:1}),bank=std({color:0x6c5a3a,roughness:1});
  const terr=new Bag();for(let i=0;i<6;i++){const rr=14-i*2;const y=H(58,-20)-1+i*.8;
    terr.add(new THREE.CylinderGeometry(rr,rr+.5,.8,36),i%2?rice:rice,V(60,y,-22),E(0,i,0),V(1,1,.7));terr.add(new THREE.TorusGeometry(rr,.16,5,48),bank,V(60,y+.4,-22),E(Math.PI/2),V(1,.7,1));}
  terr.build(sc);
  cone(sc,{x:96,z:-150,h:56,r:50,rock:'#4a4a5a',snow:0x6a5a55,line:.86,crater:.14});
  mist(sc,[[96,54,-150,22,16,.5],[102,64,-150,34,22,.35],[112,74,-150,46,26,.25]],'#fff4ea');
  cone(sc,{x:-50,z:-270,h:88,r:62,rock:'#5e6c93',line:.63});
  // karst towers
  const karst=std({vertexColors:true,roughness:1});const r=rng(81);const caps=[];
  for(const [x,z,h,rad] of [[-62,-52,24,5],[-71,-40,17,4],[-55,-66,31,5.5],[-76,-64,38,7],[-38,-78,22,4],[-90,-50,28,8],[-64,-92,42,8],[-34,-100,30,5],[-92,-88,48,10],[-47,-110,36,6]]){
    const geo=new THREE.CylinderGeometry(rad*.45,rad,h,22,24);const p=geo.attributes.position,cs=new Float32Array(p.count*3),c=col();
    for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),t=vy/h+.5,an=Math.atan2(vz,vx);
      const k=(.7+fbm(an*3+x,vy*.22,4)*.75)*(t>.9?Math.sqrt(Math.max(.05,(1-t)*10)):1);p.setXYZ(i,vx*k,vy,vz*k);
      c.set('#8b8a82').multiplyScalar(.75+fbm(an*9,vy*.15,3)*.5);mix(c,'#44633f',smooth(.46,.58,fbm(an*4+z,vy*.3,4))+smooth(.82,.95,t));cs.set([c.r,c.g,c.b],i*3);}
    geo.setAttribute('color',new THREE.BufferAttribute(cs,3));geo.computeVertexNormals();const m=new THREE.Mesh(geo,karst);m.position.set(x,h/2-2,z);m.castShadow=true;sc.add(m);caps.push([x,z,h-3]);}
  for(const [x,z,y] of caps)conifers(sc,[[x+.8,z,.4],[x-.9,z+.6,.32],[x,z-.8,.28]],()=>y,{seed:x+200});
  const gate=new Bag();hall(-62,-52,2.4,21);jade.userData={};g.build(sc);
  const clear=(x,z)=>dist(x,z)>3.4&&distPath(x,z,river)>6&&!(Math.abs(x-20)<9&&Math.abs(z+48)<9)&&!(Math.abs(x-29)<6&&Math.abs(z+38)<7)&&Math.hypot(x-60,z+22)>15;
  const near=(cx,cz,R)=>(x,z)=>clear(x,z)&&Math.hypot(x-cx,z-cz)<R&&Math.hypot(x-cx,z-cz)>6;
  trees(sc,scatter(22,[-30,-4,-52,-18],near(-17,-40,20),91,[.8,1.2]),'sakura',H);
  trees(sc,scatter(18,[-62,-30,-40,-8],near(-45,-30,20),92,[.7,1.1]),'maple',H);
  palms(sc,scatter(30,[6,42,-62,-14],(x,z)=>clear(x,z)&&Math.abs(x-20)+Math.abs(z+48)>13,93,[.8,1.15]),H);
  palms(sc,scatter(24,[40,76,-66,-6],(x,z)=>clear(x,z)&&Math.abs(x-48)>7,94,[.9,1.3]),H,95);
  trees(sc,scatter(70,[-80,80,-110,-4],(x,z)=>clear(x,z)&&(Math.abs(x)>34||z<-66)&&Math.hypot(x-49,z+40)>14,96,[.7,1.1]),'green',H,{cards:56});
  conifers(sc,scatter(80,[-90,90,-8,30],(x,z)=>Math.abs(x)>24,97,[.6,1.1]),H);
  grass(sc,{count:11000,area:[-34,34,-8,36],height:H,allow:(x,z)=>dist(x,z)>1.8&&distPath(x,z,river)>5,color:(x,z,c,r)=>c.set(r()<.5?'#7c9448':'#aaa95a'),size:[.6,.55]});
  const lk=new Bag();stoneLantern(lk,{x:-3.4,y:H(-3.4,20),z:20});stoneLantern(lk,{x:3.2,y:H(3.2,21),z:21});lk.build(sc);
  rocks(sc,[[-12,22,2.4,.8],[13,20,2,.7],[-8,28,1.1],[9,28,1.4],[18,14,1.2]],H);
  for(const [z,h,c,s] of [[-185,34,'#6f82a0',23],[-255,60,'#8d97b6',29],[-340,95,'#b0aec6',37]])ridge(sc,{z,h,color:c,seed:s,width:900});
  mist(sc,[[-60,3,-62,60,10,.55],[-20,1,-80,80,12,.5],[40,2,-90,90,14,.45],[0,6,-150,200,30,.45],[75,8,-100,80,20,.4]],'#fbe9dd');
  drift(sc,{count:260,area:[-40,6,-50,26,24],color:0xffd3dc,size:.1,fall:.6});
  S.anchors={china:V(-47,13,-48),japan:V(-19,15,-43),thailand:V(20,15.5,-48),indonesia:V(44,11,-34)};
  S.traveller.position.set(0,H(0,22),22);
  return S;
}

/* ═════════ 4. JAPAN ═════════ */
export const SPOTS={
  inari:{walk:[[0,2],[-3.4,-1.4]],cam:[0,3.2,1.8],look:[-12,2.6,-10.4],anchor:[-10.6,5.6,-8.6]},
  higashiyama:{walk:[[0,2],[0,-8],[.2,-19]],cam:[1.4,3.1,-10],look:[-.4,9.5,-48],anchor:[0,17,-47]},
  kinkaku:{walk:[[0,2],[5,-8],[13,-11.5]],cam:[13.6,5.2,-5.5],look:[30,4.4,-27],anchor:[30,13.8,-27]},
  fuji:{walk:[[0,-8],[1,-30],[9,-52],[12,-71]],cam:[10,4.6,-62],look:[30,20,-300],anchor:[72,66,-262]},
};
export function japan(){
  const env={top:'#4670ad',mid:'#a9c0dc',fog:'#ecdcd2',density:.0036,sunColor:'#ffd7a8',sunDir:[-.72,.2,-.66],lightDir:[-.35,.52,.7],sun:2.5,hemiSky:'#dbe6ff',hemiGround:'#5f5a41',hemi:1.2,cloud:.42,shadowSize:58,shadowAt:[0,0,-26]};
  const S=base('japan',env),M=mats(),sc=S.scene;
  const street=[[0,40],[0,16],[0,2],[0,-20],[0,-40]];
  const inari=[[0,2],[-5,-3],[-10,-8],[-15,-14],[-18,-22],[-24,-28],[-33,-31],[-40,-40],[-44,-52]];
  const toKin=[[0,2],[5,-8],[12.5,-11],[15,-13]], toFuji=[[0,-30],[1,-34],[9,-52],[12,-72]];
  const dist=(x,z)=>Math.min(distPath(x,z,street),distPath(x,z,inari),distPath(x,z,toKin),distPath(x,z,toFuji));
  const pond=(x,z)=>Math.hypot((x-30)/17,(z+27)/16)+(noise(x*.2,z*.2)-.5)*.22;
  const H=(x,z)=>{let h=(fbm(x*.04,z*.04,4)-.46)*5*smooth(3,11,dist(x,z))*smooth(9,20,Math.abs(x));
    h+=smooth(12,36,-x+(-z)*.12)*11*smooth(-86,-60,z);                 // Inari hill
    h+=smooth(46,80,x)*10*smooth(-86,-60,z);
    h-=(1-smooth(.86,1.12,pond(x,z)))*2.2;
    h-=smooth(74,84,-z)*3.5;return h;};
  S.height=H;
  sc.add(terrain({size:340,seg:300,center:[0,-60],height:H,color:(()=>{const f=paint({grassA:'#4f6a38',grassB:'#8a9150',path:'#9d907a',dist});
    return(x,z,y,s,c)=>{f(x,z,y,s,c);mix(c,'#8f887a',(1-smooth(1.12,1.3,pond(x,z))));mix(c,'#b4aa97',(1-smooth(5.5,7,Math.abs(x)))*smooth(-36,-30,z)*(1-smooth(14,18,z)));}})()}));
  S.waters.push(water(sc,{geo:new THREE.CircleGeometry(21,64),y:-.42,x:30,z:-27,color:'#27463d',res:640,rough:.45}));
  S.waters.push(water(sc,{geo:new THREE.PlaneGeometry(520,260),y:-1.5,z:-205,color:'#3d5f80',res:640}));
  paving(sc,[[0,26],[0,8],[0,-14],[0,-38]],H,{w:4.2,color:0xa8a092});
  paving(sc,[[0,2],[-5,-3],[-9.5,-7.5],[-15,-14],[-18,-22]],H,{w:2});paving(sc,[[1,1],[5,-8],[12.5,-11]],H,{w:2});
  paving(sc,[[0,-36],[1,-40],[9,-54],[12,-73]],H,{w:2.2});
  // the street
  const g=new Bag(),extra=new THREE.Group();sc.add(extra);
  [[5,5.4],[-1.4,6.2],[-8.2,5.8],[-14.6,6.4],[-21.6,5.6],[-28,6]].forEach(([z,w],i)=>{
    for(const side of [1,-1]){if(i===1||(i===2&&side===1))continue;const x=-side*(7.4+(i%2)*.35);
      machiya(g,extra,{x,y:H(x,z)-.05,z,side,w:w-.3,h:3.9+((i*7+side+3)%3)*.45,seed:i*13+side*5+20});}});
  for(let z=4;z>-34;z-=6.4)for(const x of [-3.1,3.1]){stoneLantern(g,{x,y:H(x,z),z,s:.8});}
  for(const z of [-5,-17.5]){g.add(new THREE.CylinderGeometry(.02,.02,9.4,5),M.black,V(0,5.5,z),E(0,0,Math.PI/2));
    for(let x=-3.9;x<=4;x+=1.3){paperLantern(g,{x,y:4.9+Math.abs(x)*.03,z,s:.9,red:true});}
    for(const f of [-1,1])g.add(box(.18,5.7,.18),M.dwood,V(f*4.7,2.8,z));}
  pagoda(g,{x:0,y:H(0,-49),z:-49,s:1.2});
  for(let x=-14;x<=14;x+=1.8){if(Math.abs(x)<2.2)continue;g.add(box(1.8,1.5,.35),M.plaster,V(x,H(x,-40)+.7,-40));g.add(box(2,.22,.8),M.tiles,V(x,H(x,-40)+1.55,-40));}
  // Inari: vermilion gates climbing the hill
  const curve=new THREE.CatmullRomCurve3(inari.slice(1).map(([x,z])=>V(x,0,z)));const n=Math.floor(curve.getLength()/1.08);
  for(let i=1;i<n;i++){const u=i/n,p=curve.getPointAt(u),t=curve.getTangentAt(u);
    torii(g,{x:p.x,y:H(p.x,p.z),z:p.z,ry:Math.atan2(t.x,t.z),w:2.7,h:3.4+(i<3?.5:0),pillar:i<3?.22:.15});}
  // fox guardians
  for(const [x,z] of [[-5.6,-7.4],[-9.2,-3.6]]){const y=H(x,z);g.add(box(.9,1,.9),M.blocks,V(x,y+.5,z));g.add(new THREE.CapsuleGeometry(.22,.4,6,10),M.stone,V(x,y+1.4,z),E(-.35,.8,0));
    g.add(new THREE.SphereGeometry(.2,12,10),M.stone,V(x+.12,y+1.95,z+.12));for(const f of [-.1,.1])g.add(new THREE.ConeGeometry(.07,.24,6),M.stone,V(x+.12+f,y+2.18,z+.1-f));
    g.add(new THREE.CapsuleGeometry(.09,.7,4,8),M.stone,V(x-.28,y+1.6,z-.2),E(.5,0,.4));g.add(box(.42,.12,.14),M.redlamp,V(x+.1,y+1.76,z+.2),E(0,.8,0));}
  // arched bridge and lanterns at the pond
  for(let i=0;i<=16;i++){const t=i/16,x=14+t*10,z=-13-t*1.4,y=.2+Math.sin(t*Math.PI)*1.1;g.add(box(.72,.16,2),M.wood,V(x,y,z),E(0,.14,Math.cos(t*Math.PI)*.3));
    for(const f of [-1,1]){g.add(box(.1,.8,.1),M.verm,V(x,y+.45,z+f));g.add(box(.68,.1,.12),M.verm,V(x,y+.85,z+f),E(0,.14,Math.cos(t*Math.PI)*.32));}}
  stoneLantern(g,{x:13,y:H(13,-18),z:-18,s:1.1});stoneLantern(g,{x:11.5,y:H(11.5,-33),z:-33});
  // lakeshore pier
  for(let i=0;i<10;i++)g.add(box(2.4,.14,.8),M.wood,V(12,H(12,-72)+.12-i*.02,-72-i*.86));
  for(const x of [10.9,13.1])for(let i=0;i<5;i++)g.add(box(.18,2,.18),M.dwood,V(x,-.9,-73-i*1.9));
  g.build(sc);
  goldenPavilion(sc,{x:30,y:-.4,z:-27,s:.92,ry:-.62});
  rocks(sc,[[19,-21,1.2],[40,-17,1.6],[22,-39,1.4],[43,-35,2],[30,-41.5,1.1],[16,-29,.9],[35,-14,.8],[-14,-3,1.1],[-12,-17,1.5],[6,-78,1.3],[18,-76,1.8]],H,{color:0x83807a});
  conifers(sc,[[39,-27,.7],[41,-30,.55],[24,-41,.65],[44,-21,.8],[36,-43,.9],[20,-43,.7]],H);
  // trees
  const free=(x,z)=>dist(x,z)>3.2&&pond(x,z)>1.2&&!(Math.abs(x)<11.5&&z>-33&&z<9)&&!(Math.abs(x)<7&&z<-40&&z>-58);
  trees(sc,[[-8.5,-35,1.2],[8,-36,1.15],[10.5,-24,1.05],[-11,10,1.2],[11,10,1.1],[13,-41,1.2],[-10,-64,1],[-5,-66,1.15],[20,-67,.9],[-12,-48,1.1],[11,-50,.95],[46,-12,1]],'sakura',H,{cards:84});
  trees(sc,scatter(26,[-46,-11,-46,6],free,101,[.7,1.15]),'maple',H,{cards:56});
  trees(sc,scatter(40,[-70,68,-70,14],(x,z)=>free(x,z)&&(Math.abs(x)>24)&&Math.hypot(x-12,z+10)>14,102,[.8,1.3]),'green',H,{cards:56});
  conifers(sc,scatter(170,[-95,90,-76,2],(x,z)=>free(x,z)&&(x<-34||x>52),103,[.8,1.6]),H);
  grass(sc,{count:13000,area:[-34,40,-68,20],height:H,allow:(x,z)=>dist(x,z)>2.1&&pond(x,z)>1.18&&!(Math.abs(x)<9.6&&z>-34),color:(x,z,c,r)=>c.set(r()<.5?'#789046':'#a2a456'),size:[.5,.4]});
  // far shore and Fuji
  ridge(sc,{z:-232,h:20,color:'#46606a',seed:41,width:700,base:-2});
  cone(sc,{x:40,z:-330,h:132,r:96,rock:'#546593',snow:0xfbf6f4,line:.6,crater:.1,base:-6});
  ridge(sc,{z:-300,x:-230,h:55,color:'#7684aa',seed:43,width:380});ridge(sc,{z:-310,x:270,h:60,color:'#7d8ab0',seed:47,width:380});
  mist(sc,[[40,10,-222,260,22,.55],[-90,6,-170,140,16,.4],[120,8,-190,160,20,.4],[-40,14,-62,36,9,.25]],'#fbeee8');
  drift(sc,{count:700,area:[-20,24,-56,18,12],color:0xffd9e1,size:.08,fall:.55});
  for(const [x,y,z,i] of [[-3,4.4,-5,20],[3,4.4,-17,20],[-5,3,4,10]]){const l=new THREE.PointLight(0xff8a45,i,13,1.6);l.position.set(x,y,z);sc.add(l);}
  for(const [k,v] of Object.entries(SPOTS))S.anchors[k]=V(...v.anchor);
  S.traveller.position.set(0,H(0,9)+.06,9);
  return S;
}
