import * as THREE from 'three';
import {V,rng,fbm,noise,clamp,smooth,distPath,Bag,box,lerp} from './util.js';
import * as T from './textures.js';

export const U={time:{value:0},wind:{value:1}};
const std=(o)=>new THREE.MeshStandardMaterial({roughness:.92,metalness:0,...o});
let M;
export function mats(){
  if(M)return M;
  return M={
    stone:std({map:T.stone()}), blocks:std({color:0xbcc4c6,map:T.blocks(),bumpMap:T.blocks(),bumpScale:3}),
    wood:std({map:T.wood()}), dwood:std({map:T.wood('dwood',[66,46,34])}), plaster:std({map:T.plaster()}),
    tiles:std({map:T.tiles(),bumpMap:T.tiles(),bumpScale:2.5,roughness:.65,side:THREE.DoubleSide}),
    shingle:std({map:T.wood('shingle',[74,58,46]),side:THREE.DoubleSide}),
    verm:std({color:0xc4432a,roughness:.6}), black:std({color:0x1d1b1a,roughness:.7}),
    lattice:std({map:T.lattice(),emissive:0xffffff,emissiveMap:T.latticeGlow(),emissiveIntensity:.55}),
    gold:std({map:T.gold(),color:0xffe3a0,metalness:.72,roughness:.34,emissive:0x4a2f05,emissiveIntensity:.5}),
    white:std({color:0xe6e1d4}), bronze:std({color:0x4f6a5c,metalness:.6,roughness:.5}), iron:std({color:0x2c2a28,metalness:.8,roughness:.45}),
    lamp:std({color:0xe8d6b4,emissive:0xff9c47,emissiveIntensity:1.5}),
    redlamp:std({color:0xb53522,emissive:0xff5322,emissiveIntensity:.9}),
  };
}

/* ───────── sky ───────── */
export function makeSky(env){
  const u={top:{value:new THREE.Color(env.top)},mid:{value:new THREE.Color(env.mid)},hor:{value:new THREE.Color(env.fog)},
    sunC:{value:new THREE.Color(env.sunColor)},sunD:{value:V(...env.sunDir).normalize()},cloud:{value:env.cloud??.5},cloudC:{value:new THREE.Color(env.cloudColor||'#ffffff')},time:U.time,stars:{value:env.stars||0}};
  const mat=new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`uniform vec3 top,mid,hor,sunC,sunD,cloudC;uniform float cloud,time,stars;varying vec3 vD;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n(p);p=p*2.07+11.3;w*=.5;}return a;}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
      vec3 c=mix(hor,mid,smoothstep(0.,.17,y));c=mix(c,top,smoothstep(.14,.62,y));
      float s=max(dot(d,sunD),0.);
      c+=sunC*(pow(s,8.)*.2+pow(s,90.)*.45+smoothstep(.9993,.9997,s)*2.2);
      if(stars>0.){vec2 sp=d.xz/(d.y+.35)*190.;float st=step(.9965,h(floor(sp)))*smoothstep(.35,.05,length(fract(sp)-.5));c+=st*stars*smoothstep(.12,.4,y);}
      if(d.y>0.){vec2 q=d.xz/(d.y+.12)*1.25+vec2(time*.006,0.);float f=fb(q+fb(q*2.1)*.55);
        float m=smoothstep(.66-cloud*.28,.95-cloud*.18,f)*smoothstep(.015,.14,y);
        vec3 cc=mix(cloudC*.72+mid*.18,cloudC+sunC*pow(s,3.)*.55,smoothstep(.45,.85,fb(q*1.7+4.)));
        c=mix(c,cc,m*.88);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const m=new THREE.Mesh(new THREE.SphereGeometry(900,32,18),mat);m.renderOrder=-10;m.frustumCulled=false;
  m.userData.u=u;return m;
}

export function baseScene(env){
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(new THREE.Color(env.fog),env.density);
  const sky=makeSky(env);scene.add(sky);
  const hemi=new THREE.HemisphereLight(env.hemiSky,env.hemiGround,env.hemi);scene.add(hemi);
  const sun=new THREE.DirectionalLight(env.sunColor,env.sun);
  sun.userData.dir=V(...(env.lightDir||env.sunDir)).normalize();
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
  const s=sun.shadow.camera;const R=env.shadowSize||55;s.left=-R;s.right=R;s.top=R;s.bottom=-R;s.near=1;s.far=300;
  const c=V(...(env.shadowAt||[0,0,-20]));sun.target.position.copy(c);sun.position.copy(c).addScaledVector(sun.userData.dir,130);
  scene.add(sun,sun.target);
  return {scene,sky,hemi,sun};
}

/* ───────── terrain ───────── */
export function terrain({size=360,seg=220,height,color,center=[0,0],tile=7}){
  const g=new THREE.PlaneGeometry(size,size,seg,seg);g.rotateX(-Math.PI/2);g.translate(center[0],0,center[1]);
  const p=g.attributes.position,col=new Float32Array(p.count*3),uv=g.attributes.uv,c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=height(x,z);p.setY(i,y);
    const slope=Math.hypot(height(x+.6,z)-y,height(x,z+.6)-y)/.6;color(x,z,y,slope,c);
    col.set([c.r,c.g,c.b],i*3);uv.setXY(i,x/tile,z/tile);}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,std({vertexColors:true,map:T.ground(),roughness:1}));m.receiveShadow=true;return m;
}
const C=(h)=>new THREE.Color(h);
export const col=C;

/* ───────── vegetation ───────── */
function windy(mat,amp){
  mat.onBeforeCompile=(s)=>{s.uniforms.uTime=U.time;s.uniforms.uWind=U.wind;
    s.vertexShader='uniform float uTime,uWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
    float ph=instanceMatrix[3].x*.37+instanceMatrix[3].z*.23;
    transformed.x+=sin(uTime*1.4+ph)*${amp.toFixed(3)}*uWind*uv.y;
    transformed.z+=cos(uTime*1.1+ph*1.7)*${(amp*.6).toFixed(3)}*uWind*uv.y;
    #endif`);};
  const base=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{base(s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));};mat.customProgramCacheKey=()=>'wind'+amp;return mat;
}
// cards with upward normals read as soft volumes under the sun
function crossGeo(n=2,lift=.5){
  const parts=[];const bag=new Bag();const k={};
  for(let i=0;i<n;i++){const g=new THREE.PlaneGeometry(1,1);g.translate(0,lift,0);bag.add(g,k,V(),new THREE.Euler(0,i*Math.PI/n,0));}
  const mesh=bag.build().children[0];const g=mesh.geometry;const nm=g.attributes.normal;for(let i=0;i<nm.count;i++)nm.setXYZ(i,0,1,0);return g;
}
export function instances(geo,mat,list,{cast=false,receive=true}={}){
  const m=new THREE.InstancedMesh(geo,mat,list.length);const o=new THREE.Object3D();
  list.forEach((it,i)=>{o.position.set(...it.p);o.rotation.set(it.rx||0,it.ry||0,it.rz||0);const s=it.s??1;o.scale.set(...(Array.isArray(s)?s:[s,s,s]));o.updateMatrix();m.setMatrixAt(i,o.matrix);
    if(it.c)m.setColorAt(i,it.c);});
  m.castShadow=cast;m.receiveShadow=receive;m.computeBoundingSphere();return m;
}
export function grass(scene,{count,area,height,color,allow,size=[.5,.45],seed=3}){
  const r=rng(seed),list=[];const c=new THREE.Color();let tries=0;
  while(list.length<count&&tries++<count*4){const x=lerp(area[0],area[1],r()),z=lerp(area[2],area[3],r());
    if(allow&&!allow(x,z))continue;color(x,z,c,r);const s=.6+r()*.8;
    list.push({p:[x,height(x,z)-.04,z],ry:r()*3.14,s:[size[0]*s,size[1]*s*(.7+r()*.6),size[0]*s],c:c.clone()});}
  const mat=windy(new THREE.MeshStandardMaterial({map:T.tuft(),alphaTest:.45,side:THREE.DoubleSide,roughness:1}),.12);
  const m=instances(crossGeo(2),mat,list);scene.add(m);return m;
}
const foliageMat={};
function leafMat(name,colors,shape){
  return foliageMat[name]||(foliageMat[name]=windy(new THREE.MeshStandardMaterial({map:T.cluster(name,colors,shape==='needle'?120:170,shape),alphaTest:.4,side:THREE.DoubleSide,roughness:1,emissive:0xffffff,emissiveMap:T.cluster(name,colors,170,shape),emissiveIntensity:name==='sakura'?.16:.04}),.07));
}
export const LEAVES={
  sakura:['#f6c9d3','#fbe0e4','#eaa9bb','#fdf0ee','#e394aa'], maple:['#c4492b','#d9702f','#a8321f','#e0933a'],
  green:['#5f7f45','#7e9a55','#436337','#93ab61'], pine:['#2f4a3a','#3c5c46','#243a30','#4a6a4c'], frost:['#c3d3d6','#9fb8bc','#e7eff0'],
  gum:['#8e9b4a','#a7a955','#6f7f3a'], olive:['#77805a','#5d6a48','#97997a'],
};
// trees: gnarled trunk + limbs, then leaf clusters around each limb tip
export function trees(scene,spots,kind='sakura',height,{seed=11,flat=false,cards=70}={}){
  const r=rng(seed),M_=mats(),bag=new Bag(),leaves=[];const up=V(0,1,0);
  const limb=(a,b,r0,r1)=>{const d=b.clone().sub(a),L=d.length();const g=new THREE.CylinderGeometry(r1,r0,L,6,1);g.translate(0,L/2,0);
    const q=new THREE.Quaternion().setFromUnitVectors(up,d.normalize());bag.add(g,M_.dwood,a,new THREE.Euler().setFromQuaternion(q));};
  for(const [x,z,sc=1] of spots){
    const base=V(x,height(x,z)-.2,z);const mid=base.clone().add(V((r()-.5)*1.1,2.1*sc,(r()-.5)*1.1));limb(base,mid,.32*sc,.2*sc);
    const tips=[];const n=5;
    for(let i=0;i<n;i++){const a=i/n*6.28+r();const rad=(1.2+r()*1.5)*sc*(flat?1.5:1);
      const tip=mid.clone().add(V(Math.cos(a)*rad,(flat?1.5+r()*.5:.7+r()*2.1)*sc,Math.sin(a)*rad));
      const elbow=mid.clone().lerp(tip,.55).add(V(0,.35*sc,0));limb(mid,elbow,.17*sc,.1*sc);limb(elbow,tip,.1*sc,.04*sc);tips.push(tip,elbow.clone().add(V(0,.4,0)));}
    tips.push(mid.clone().add(V(0,(flat?1.8:2.6)*sc,0)));
    for(const t of tips)for(let i=0;i<cards/7;i++){
      const o=V((r()-.5)*2.4,(r()-.5)*(flat?.5:1.5),(r()-.5)*2.4).multiplyScalar(sc);
      const s=(.8+r()*.8)*sc;const sh=.82+r()*.22;
      leaves.push({p:t.clone().add(o).toArray(),rx:(r()-.5)*1.6,ry:r()*6.28,rz:(r()-.5)*1.2,s,c:new THREE.Color(sh,sh,sh)});}
  }
  bag.build(scene);
  const g=new THREE.PlaneGeometry(1.25,1.25);const nm=g.attributes.normal;for(let i=0;i<4;i++)nm.setXYZ(i,0,.85,.5);
  scene.add(instances(g,leafMat(kind,LEAVES[kind]),leaves,{cast:true,receive:false}));
}
export function conifers(scene,spots,height,{kind='pine',seed=5,snow=false}={}){
  const r=rng(seed),cards=[],trunks=[],cores=[];
  for(const [x,z,s=1] of spots){const y=height(x,z)-.2,H=(6+r()*4)*s;
    trunks.push({p:[x,y+H*.45,z],s:[s,H*.9,s]});cores.push({p:[x,y+H*.62,z],s:[H*.15,H*.75,H*.15],ry:r()*6});
    const tiers=8;for(let t=0;t<tiers;t++){const f=t/tiers;const rad=(1-f)*H*.24+.35;const yy=y+H*.22+f*H*.78;const k=Math.max(3,Math.round(7*(1-f))+2);
      for(let i=0;i<k;i++){const a=i/k*6.28+t+r()*.5;const sh=.75+r()*.3;
        cards.push({p:[x+Math.cos(a)*rad*.55,yy+(r()-.5)*.3,z+Math.sin(a)*rad*.55],ry:-a,rz:-.35,rx:(r()-.5)*.4,s:[rad*1.35,rad*.7,rad*1.35],c:new THREE.Color(sh,sh,sh)});}}
  }
  scene.add(instances(new THREE.CylinderGeometry(.08,.22,1,6),mats().dwood,trunks,{cast:true}));
  scene.add(instances(new THREE.ConeGeometry(1,1,8),std({color:snow?0x738a8c:0x23372d}),cores,{cast:true}));
  const g=new THREE.PlaneGeometry(1.2,1.2);g.rotateX(-1.2);const nm=g.attributes.normal;for(let i=0;i<4;i++)nm.setXYZ(i,0,1,0);
  scene.add(instances(g,leafMat(kind,LEAVES[kind],'needle'),cards,{cast:true,receive:false}));
}
export function rocks(scene,spots,height,{color=0x8d897f,seed=9}={}){
  const r=rng(seed);const g=new THREE.IcosahedronGeometry(1,3);const p=g.attributes.position;const v=V();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=.7+fbm(v.x*1.7+v.z,v.y*1.7+v.z*.6,4)*.65;v.multiplyScalar(k);p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();
  const list=spots.map(([x,z,s=1,sy=.65])=>({p:[x,height(x,z)+s*sy*.15,z],ry:r()*6,s:[s,s*sy,s*(.7+r()*.5)]}));
  scene.add(instances(g,std({color,map:T.stone()}),list,{cast:true}));
}
export function scatter(n,area,allow,seed=1,sc=[.8,1.3]){const r=rng(seed),out=[];let t=0;
  while(out.length<n&&t++<n*20){const x=lerp(area[0],area[1],r()),z=lerp(area[2],area[3],r());if(allow&&!allow(x,z))continue;out.push([x,z,lerp(sc[0],sc[1],r())]);}return out;}

/* ───────── distant ranges ───────── */
export function ridge(scene,{z,x=0,width=500,h=50,color,seed=1,base=-4,rough=1,fogged=true,rotY=0}){
  const g=new THREE.PlaneGeometry(width,1,220,12);const p=g.attributes.position;const cols=new Float32Array(p.count*3);const c=new THREE.Color(color);
  for(let i=0;i<p.count;i++){const px=p.getX(i),t=p.getY(i)+.5;
    const peak=h*(.28+Math.pow(fbm(px*.009*rough+seed*9,seed,6),1.8)*2.1)*(1-smooth(width*.38,width*.5,Math.abs(px)));
    p.setY(i,base+t*peak);p.setZ(i,(1-t)*h*.7+fbm(px*.045,t*7+seed,5)*h*.16);
    const k=.82+fbm(px*.06+seed,t*9,4)*.38;cols.set([c.r*k,c.g*k,c.b*k],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(cols,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,fog:fogged,side:THREE.DoubleSide}));
  m.position.set(x,0,z);m.rotation.y=rotY;scene.add(m);return m;
}
export function cone(scene,{x,z,h,r,rock,snow=0xf2f4f6,line=.62,base=-4,crater=.09}){
  const g=new THREE.CylinderGeometry(r*crater,r,h,140,60,true);const p=g.attributes.position,cols=new Float32Array(p.count*3);
  const a=new THREE.Color(rock),b=new THREE.Color(snow),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const vx=p.getX(i),vz=p.getZ(i),t=p.getY(i)/h+.5;const ang=Math.atan2(vz,vx);
    const flare=1+Math.pow(1-t,2.6)*1.15;const gully=1+(fbm(ang*9,t*2.5,4)-.45)*.13+(noise(ang*34,t*3)-.5)*.035;
    p.setXYZ(i,vx*flare*gully,p.getY(i)+(t>.97?(noise(ang*7,1)-.5)*h*.03:0),vz*flare*gully);
    const sn=smooth(-.015,.015,t-line-(noise(ang*16,2)-.5)*.2-(noise(ang*47,5)-.5)*.1);
    c.copy(a).multiplyScalar(.8+fbm(ang*14,t*18,3)*.45).lerp(b,snow===null?0:sn);cols.set([c.r,c.g,c.b],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(cols,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.position.set(x,base+h/2,z);scene.add(m);return m;
}

/* ───────── water ───────── */
export function water(scene,{geo,y,x=0,z=0,color,sky,res=512,rough=1}){
  const rt=new THREE.WebGLRenderTarget(res,res);const mirror=new THREE.PerspectiveCamera();const tm=new THREE.Matrix4();
  const mat=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{col:{value:new THREE.Color(color)},rough:{value:rough}}]),
    vertexShader:`uniform mat4 tm;varying vec4 vU;varying vec3 vW;
    #include <fog_pars_vertex>
    void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=tm*w;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
    fragmentShader:`uniform sampler2D tex;uniform vec3 col;uniform float time,rough;varying vec4 vU;varying vec3 vW;
    #include <fog_pars_fragment>
    void main(){vec2 p=vW.xz;float t=time;
      vec2 d=vec2(sin(p.y*1.7+t*1.2+sin(p.x*.6))+sin(p.y*4.1-t*1.7+p.x*1.3)*.5, sin(p.x*1.4-t+sin(p.y*.8)))*.0035*rough;
      vec3 r=texture2DProj(tex,vU+vec4(d*vU.w,0.,0.)).rgb;
      vec3 v=normalize(cameraPosition-vW);float f=pow(1.-max(v.y,0.),3.);
      gl_FragColor=vec4(mix(col,r,.28+.62*f),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`});
  mat.uniforms.tex={value:rt.texture};mat.uniforms.tm={value:tm};mat.uniforms.time=U.time;
  const mesh=new THREE.Mesh(geo,mat);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);scene.add(mesh);mesh.userData.rt=rt;
  mesh.userData.reflect=(renderer,scene_,cam)=>{
    if(cam.position.y<y)return;
    mirror.fov=cam.fov;mirror.aspect=cam.aspect;mirror.near=cam.near;mirror.far=cam.far;
    mirror.position.copy(cam.position);mirror.position.y=2*y-cam.position.y;
    const dir=V(0,0,-1).applyQuaternion(cam.quaternion);dir.y*=-1;const up=V(0,1,0).applyQuaternion(cam.quaternion);up.y*=-1;
    mirror.view=cam.view?{...cam.view}:null;mirror.up.copy(up);mirror.lookAt(mirror.position.clone().add(dir));mirror.updateProjectionMatrix();mirror.updateMatrixWorld();
    tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    mesh.visible=false;const clip=renderer.clippingPlanes;renderer.clippingPlanes=[new THREE.Plane(V(0,1,0),-y+.02)];
    const prev=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene_,mirror);
    renderer.setRenderTarget(prev);renderer.clippingPlanes=clip;mesh.visible=true;
  };
  return mesh;
}

/* drifting petals / snow */
export function drift(scene,{count,area,color,size=.09,fall=.5,seed=4,opacity=1}){
  const r=rng(seed),pos=new Float32Array(count*3);
  for(let i=0;i<count;i++)pos.set([lerp(area[0],area[1],r()),r()*area[4],lerp(area[2],area[3],r())],i*3);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:U.time,col:{value:new THREE.Color(color)},wind:U.wind},
    vertexShader:`uniform float time,wind;void main(){vec3 p=position;float t=time*wind;p.y=mod(p.y-t*${fall.toFixed(2)},${area[4].toFixed(1)});p.x+=sin(t*.5+position.z)*1.2;p.z+=cos(t*.4+position.x)*.8;
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=${size.toFixed(3)}*700./-mv.z;}`,
    fragmentShader:`uniform vec3 col;void main(){vec2 q=gl_PointCoord-.5;q.y*=1.7;if(length(q)>.5)discard;gl_FragColor=vec4(col,${opacity.toFixed(2)});
      #include <colorspace_fragment>
    }`});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;scene.add(pts);return pts;
}
export function mist(scene,list,color='#ffffff'){
  for(const [x,y,z,w,h,o] of list){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T.soft(),color,opacity:o,transparent:true,depthWrite:false}));
    s.position.set(x,y,z);s.scale.set(w,h,1);scene.add(s);}
}
