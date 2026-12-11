import {THREE,V,E,M,B,C,S,L,arch,prism,pyramid,strut,massif,dots,rng,lerp,mats,instances,conifers,rocks,scatter,ridge,mist,drift,country,lookout,box} from './kit.js';
import * as T from '../textures.js';
const snow=()=>M(0xeef3f8,{rough:.85}),dark=()=>M(0x8a5f45,{tex:'wood'}),tar=()=>M(0xc08a5c,{tex:'wood'}),stone=()=>M(0xc9c6bd,{tex:'blocks'}),white=()=>M(0xf1efe8),slate=()=>M(0x3a4048),
  glass=()=>M(0x26374f,{rough:.2,metal:.4}),lit=()=>M(0xffc56e,{glow:.9}),foam=()=>M(0xf4fbff,{glow:.42}),verdigris=()=>M(0x5f9c8a,{rough:.55});

// a tall gable-fronted house (Bergen wharf, Stockholm square)
function gabled(k,x,z,w,h,rise,wall,roof,{d=4,rows=3,cols=3,win}={}){
  B(k,wall,x,h/2,z,w,h,d);prism(k,wall,x,h,z,w,rise,d);
  const a=Math.atan2(rise,w/2),len=Math.hypot(w/2,rise)+.2;
  for(const s of [-1,1]){B(k,roof,x+s*w/4,h+rise/2+.08,z,len,.16,d+.3,0,0,-s*a);B(k,white(),x+s*w/4,h+rise/2+.02,z+d/2+.17,len,.14,.08,0,0,-s*a);}
  const fh=h/rows;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const px=x-w/2+w*(c+.5)/cols,py=r*fh+fh*.55,ww=w/cols*.52;
    if(r===0&&c===(cols>>1)){B(k,dark(),px,fh*.42,z+d/2+.03,ww*1.3,fh*.84,.08);continue;}
    B(k,white(),px,py,z+d/2+.03,ww+.12,fh*.52+.12,.05);B(k,win&&(r+c)%3===0?lit():glass(),px,py,z+d/2+.07,ww,fh*.52,.04);}
  B(k,white(),x,h+rise*.3,z+d/2+.05,w*.14,rise*.28,.05);
}
function fall(k,x,top,z,w,bottom=0,seed=1){const r=rng(seed);const n=Math.max(2,Math.round(w*2.2));
  for(let i=0;i<n;i++){const px=x-w/2+w*i/n+r()*.2,t=top-r()*.25;B(k,foam(),px,(t+bottom)/2,z+r()*.18,w/n*(.5+r()*.7),t-bottom,.07,0,.015);}
  for(let i=0;i<7;i++)S(k,foam(),x+(r()-.5)*w*1.3,bottom+.2+r()*.5,z+.4+r(),.3+r()*.5,.6);}
function stave(k,s=1){const w=dark(),r=M(0x7d5740,{tex:'wood',side:true});
  const tier=(y,wd,h,rise,dp)=>{B(k,tar(),0,(y+h/2)*s,0,wd*s,h*s,dp*s);const a=Math.atan2(rise,wd/2),len=Math.hypot(wd/2+.5,rise*(1+1/wd));
    prism(k,w,0,(y+h)*s,0,wd*s,rise*s,dp*s);
    for(const q of [-1,1])B(k,r,q*(wd/4+.2)*s,(y+h+rise/2-.05)*s,0,len*s,.16*s,(dp+.7)*s,0,0,-q*a);
    for(const q of [-1,1]){const z=q*(dp/2+.35);strut(k,w,[0,(y+h+rise)*s,z*s],[0,(y+h+rise+.7)*s,(z+q*.55)*s],.11*s);}};
  B(k,stone(),0,.25*s,0,9*s,.5*s,10*s);
  tier(.5,7.6,1.5,2.1,8.6);tier(2.9,4.8,1.7,2.3,6);tier(6,2.8,1.4,2.2,3.4);
  B(k,tar(),0,9.4*s,0,1.3*s,1.8*s,1.3*s);pyramid(k,w,0,10.3*s,0,1.9*s,3.2*s,1.9*s);C(k,M(0xc9a054,{metal:.7,rough:.4}),0,14*s,0,.04*s,.04*s,1.2*s,6);
  for(let i=-3;i<=3;i++)B(k,w,i*1.15*s,1.1*s,4.7*s,.18*s,1.3*s,.18*s);B(k,r,0,1.95*s,4.8*s,8*s,.14*s,1.2*s,0,.35);
  B(k,w,0,1.3*s,4.36*s,1.2*s,1.9*s,.1*s);arch(k,w,0,2.2*s,4.4*s,.6*s,{th:.2*s,d:.2*s});}
function skogafoss(k,group,s=1){
  massif(group,{x:-9*s,z:-5*s,r:7*s,h:17*s,top:.8,rock:'#3d3f38',green:'#5f7a35',greenAt:.4,rough:.22,seed:3,sz:.7});
  massif(group,{x:9*s,z:-5*s,r:7*s,h:16*s,top:.8,rock:'#3a3c37',green:'#6c8338',greenAt:.38,rough:.22,seed:4,sz:.7});
  B(k,M(0x2c302c,{tex:'stone'}),0,7*s,-6*s,9*s,15*s,4*s);B(k,M(0x66803a),0,14.7*s,-6*s,9.6*s,.8*s,4.6*s);
  fall(k,0,14.6*s,-3.85*s,6*s,0,9);}
function basalt(k,seed=5,s=1){const r=rng(seed),m=M(0x80858a,{flat:true}),m2=M(0x9a9ea0,{flat:true});
  for(let i=0;i<19;i++)for(let j=0;j<4;j++){const x=(i-9)*.78+(j%2)*.39,z=-j*.68;const h=Math.max(.5,(1.2+j*2.3+Math.sin(i*.42+.4)*2.4+r()*1.1-Math.max(0,i-13)*.8))*s;
    C(k,(i+j)%3?m:m2,x*s,h/2,z*s,.44*s,.44*s,h,6);}}
function cathedral(k,s=1){const w=white(),d=verdigris(),gold=M(0xd8b25a,{metal:.7,rough:.35});
  for(let i=0;i<7;i++)B(k,stone(),0,(i*.34+.17)*s,(7.4-i*.55)*s,(17-i*.3)*s,.34*s,2*s);
  B(k,w,0,5.2*s,0,13*s,6*s,8*s);
  for(let i=0;i<6;i++){C(k,w,(-4+i*1.6)*s,5*s,4.9*s,.3*s,.36*s,5.2*s,14);B(k,w,(-4+i*1.6)*s,7.75*s,4.9*s,.85*s,.3*s,.85*s);}
  B(k,w,0,8.2*s,4.5*s,9.6*s,.6*s,1.8*s);prism(k,w,0,8.5*s,4.5*s,9.6*s,1.9*s,1.8*s);
  for(const x of [-5.4,5.4])for(const y of [3.8,6.4])B(k,glass(),x*s,y*s,4.03*s,1*s,1.5*s,.08);
  C(k,w,0,10*s,0,3.4*s,3.6*s,3.6*s,28);for(let i=0;i<14;i++){const a=i/14*6.283;C(k,w,Math.cos(a)*3.5*s,10.1*s,Math.sin(a)*3.5*s,.18*s,.18*s,3*s,8);B(k,glass(),Math.sin(a)*3.45*s,10.1*s,Math.cos(a)*3.45*s,.5*s,1.8*s,.1*s,a);}
  C(k,w,0,12*s,0,3.8*s,3.8*s,.4*s,28);S(k,d,0,12.2*s,0,3.2*s,1.15,1,1,true);C(k,w,0,16.2*s,0,.5*s,.6*s,1*s,10);S(k,d,0,16.7*s,0,.55*s,1,1,1,true);C(k,gold,0,17.8*s,0,.05*s,.05*s,1.2*s,6);
  for(const [x,z] of [[-5,2.6],[5,2.6],[-5,-2.6],[5,-2.6]]){C(k,w,x*s,9.3*s,z*s,1*s,1.1*s,2.2*s,16);S(k,d,x*s,10.4*s,z*s,1.05*s,1.1,1,1,true);C(k,gold,x*s,12*s,z*s,.04*s,.04*s,.9*s,6);}}
function cityHall(k,s=1){const br=M(0x9c4a36,{tex:'blocks'}),roof=verdigris(),gold=M(0xe0b448,{metal:.75,rough:.3,glow:.15});
  B(k,br,2*s,3.4*s,0,14*s,6.8*s,6*s);prism(k,roof,2*s,6.8*s,0,6*s,2*s,14*s,Math.PI/2);
  for(let i=0;i<9;i++){const x=(-3.4+i*1.35)*s;B(k,glass(),x,3.8*s,3.04*s,.55*s,2.2*s,.06);arch(k,br,x,1.6*s,3*s,.45*s,{th:.28*s,d:.5*s,n:7});B(k,slate(),x,.8*s,3.02*s,.9*s,1.6*s,.08);}
  B(k,br,-7*s,8*s,0,4*s,16*s,4*s);for(const y of [5,9,12.5])for(const x of [-8,-6])B(k,glass(),x*s,y*s,2.04*s,.5*s,1.4*s,.06);
  B(k,stone(),-7*s,16.2*s,0,4.5*s,.4*s,4.5*s);C(k,br,-7*s,17.4*s,0,1.5*s,1.7*s,2*s,8);
  for(let i=0;i<8;i++){const a=i/8*6.283;C(k,roof,(-7+Math.cos(a)*1.4)*s,19*s,Math.sin(a)*1.4*s,.12*s,.12*s,1.4*s,6);}
  S(k,roof,-7*s,19.7*s,0,1.6*s,.8,1,1,true);C(k,gold,-7*s,21.8*s,0,.06*s,.06*s,1.6*s,6);
  for(const [x,y,z] of [[-7,23,0],[-7.55,22.3,.1],[-6.45,22.3,.1]]){C(k,gold,x*s,y*s,z*s,.34*s,.28*s,.28*s,10);for(let i=0;i<5;i++){const a=i/5*6.283;pyramid(k,gold,(x+Math.cos(a)*.28)*s,(y+.12)*s,(z+Math.sin(a)*.28)*s,.14*s,.3*s,.14*s);}}}
function olavinlinna(k,s=1){const w=M(0xb7b0a2,{tex:'blocks'}),r=M(0x4d4038,{tex:'wood'});
  massif(k.group,{x:0,z:0,r:12*s,h:2.6*s,base:-1.8,top:.8,rock:'#767a7c',cap:'#eef3f8',capAt:.8,seed:8,sz:.65});
  B(k,w,0,3.4*s,0,13*s,5*s,5*s);B(k,r,0,6.1*s,0,13.4*s,.5*s,5.4*s);
  for(let i=0;i<14;i++)B(k,w,(-6+i*.92)*s,6.6*s,2.5*s,.5*s,.7*s,.4*s);
  for(const [x,z,h,rad] of [[-6.5,0,11,2.3],[0,-2,13.5,2.5],[6.5,.4,10,2.1]]){C(k,w,x*s,(h/2+.5)*s,z*s,rad*s,(rad+.2)*s,h*s,20);C(k,r,x*s,(h+2)*s,z*s,.05,(rad+.35)*s,3*s,20);
    for(const y of [.45,.7,.86])B(k,lit(),x*s,h*y*s,(z+rad+.1)*s,.3*s,.6*s,.1);}}
function kota(k,x,z,s=1){for(let i=0;i<12;i++){const a=i/12*6.283;strut(k,dark(),[x+Math.cos(a)*2.4*s,0,z+Math.sin(a)*2.4*s],[x-Math.cos(a)*.35*s,4.2*s,z-Math.sin(a)*.35*s],.22*s);}
  C(k,tar(),x,1.7*s,z,.5*s,2.15*s,3.4*s,12);B(k,lit(),x,1*s,z+1.75*s,.9*s,1.7*s,.2*s,0,-.45);}
function aurora(scene,seed=1){
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{t:{value:0}},
    vertexShader:`uniform float t;varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*.035+t*.25)*18.+sin(p.x*.09-t*.4)*5.;p.y+=sin(p.x*.02+t*.18)*9.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float t;varying vec2 u;void main(){float band=.55+.45*sin(u.x*70.+sin(u.x*23.+t*.7)*3.);float a=smoothstep(0.,.12,u.y)*pow(max(1.-u.y,0.),1.7)*smoothstep(0.,.18,u.x)*(1.-smoothstep(.82,1.,u.x))*(.45+.55*band);
      vec3 c=mix(vec3(.15,1.,.55),vec3(.45,.25,.9),smoothstep(.2,.85,u.y));gl_FragColor=vec4(c,a*.85);
      #include <colorspace_fragment>
    }`});
  for(const [y,z,w,h] of [[55,-230,520,80],[88,-250,420,60],[40,-280,640,55]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,160,1),mat);m.position.set((rng(seed+y)()-.5)*80,y,z);m.frustumCulled=false;
    m.onBeforeRender=()=>{mat.uniforms.t.value=performance.now()/1000;};scene.add(m);}
}
function birches(scene,spots,H,hue=['#c9a43e','#e0be55','#9bab48'],seed=3){
  const r=rng(seed),trunks=[],marks=[],leaves=[];
  for(const [x,z,s=1] of spots){const y=H(x,z)-.2,h=(5+r()*3)*s;trunks.push({p:[x,y+h/2,z],s:[s,h,s]});
    for(let i=0;i<5;i++)marks.push({p:[x,y+h*(.12+r()*.7),z],s:[s*1.08,.09,s*1.08]});
    for(let i=0;i<34;i++){const t=r();leaves.push({p:[x+(r()-.5)*2.4*s*(1-t*.5),y+h*(.55+t*.55),z+(r()-.5)*2.4*s*(1-t*.5)],ry:r()*6,rx:(r()-.5),s:(.55+r()*.6)*s,c:new THREE.Color(hue[(r()*hue.length)|0])});}}
  scene.add(instances(new THREE.CylinderGeometry(.09,.17,1,8),M(0xe8e6df),trunks,{cast:true}));
  scene.add(instances(new THREE.CylinderGeometry(.14,.14,1,8),M(0x35322e),marks));
  const g=new THREE.PlaneGeometry(1.4,1.4);const n=g.attributes.normal;for(let i=0;i<4;i++)n.setXYZ(i,0,.85,.5);
  scene.add(instances(g,new THREE.MeshStandardMaterial({map:T.cluster('birch',['#ffffff','#e6e6e6','#cfcfcf'],150,'leaf'),alphaTest:.4,side:THREE.DoubleSide,roughness:1}),leaves,{cast:true,receive:false}));
}
// give builders access to their group, so massifs can sit inside a landmark
const G=(fn)=>(k,group)=>{k.group=group;fn(k,group);};

/* ═══ NORWAY: a deep fjord under moving cloud ═══ */
const norway=country({id:'norway',name:'Norway',veil:'#d9e6ea',line:'Water so deep and cliffs so steep that the sky arrives in slices.',
  env:{top:'#3d6a99',mid:'#9fbdd2',fog:'#c9d9e0',density:.0052,sunColor:'#fff0d6',sun:2.1,hemiSky:'#dcecff',hemiGround:'#48573a',hemi:1.25,cloud:.62},
  arrive:'descend',
  ground:{seed:11,a:'#3f5f38',b:'#6f8447',path:'#9c9484',rock:'#585c5a',roll:5,shape:(x,z)=>THREE.MathUtils.smoothstep(Math.abs(x),42,78)*20},
  pools:[{x:0,z:-80,rx:19,rz:46,color:'#154a52',y:-.5,rough:.5}],
  landmarks:[
   {id:'bryggen',at:[-23,-19],h:10,dist:24,name:'Bryggen, Bergen',local:'Bryggen i Bergen',lang:'no',area:'Western Norway',base:'Bergen',
    line:'Painted wooden gables lean together on the old trading wharf, with narrow plank alleys running between them.',
    do:['Wander the timber passages behind the painted fronts','Learn the Hanseatic trading story at the local museum','Ride the Fløibanen funicular for the view over the harbour'],
    info:[['Getting there','A short walk from Bergen city centre'],['Entry','The wharf is free to walk. Museums charge'],['Go','Evening, when day trips have left'],['Know','Old timber: no smoking, and stay on the walkways']],
    build:(k)=>{const cols=[0x9d3a2b,0xd9a441,0xe9e2d0,0x8c2f27,0xc9772f,0xb5452f];const r=rng(4);B(k,M(0x7a5a40,{tex:'wood'}),0,.2,2.2,19,.4,5);
      cols.forEach((c,i)=>gabled(k,-7.9+i*3.15,-.5,3,5.2+r()*1.4,2.3+r()*.5,M(c,{glow:.16}),M(i%2?0x7a2f22:0x3a3d42,{tex:'tiles'}),{d:5,win:true}));}},
   {id:'geiranger',at:[1,-57],h:25,rad:.5,dist:37,name:'Geirangerfjord and the Seven Sisters',local:'Geirangerfjorden',lang:'no',area:'Møre og Romsdal',base:'Geiranger',
    line:'A green-black arm of the sea between walls of rock, with seven thin falls pouring straight into it.',
    do:['Take the sightseeing boat past the Seven Sisters','Look down the fjord from Flydalsjuvet or Dalsnibba','Hike up to the old mountain farms above the water'],
    info:[['Getting there','By road from Ålesund. Fjord ferries run from Hellesylt in season'],['Entry','The fjord is free. Boats and some viewpoint roads charge'],['Go','May to September, when roads and boats run fully'],['Know','Some mountain roads close in winter']],
    build:G((k,g)=>{massif(g,{x:-8,z:-20,r:15,h:34,top:.42,rock:'#535a58',green:'#46662f',greenAt:.42,cap:'#eef3f8',capAt:.88,seed:21,sz:.6});
      massif(g,{x:14,z:-24,r:13,h:27,top:.4,rock:'#5c6260',green:'#4d6d33',greenAt:.4,seed:22,sz:.6});
      for(let i=0;i<7;i++){const x=-14+i*1.75;fall(k,x,13+((i*5)%4)*1.9,-9.2-Math.abs(i-3)*.35,.2+(i%3)*.14,-.4,30+i);}
      B(k,M(0xb5372c),5,.15,3,5.4,.9,1.9);B(k,white(),4.6,1,3,3.2,.9,1.5);B(k,glass(),4.6,1.05,3.77,2.9,.35,.05);C(k,M(0x23272c),5.6,1.8,3,.22,.26,.8,10);})},
   {id:'borgund',at:[26,-22],h:14,name:'Borgund Stave Church',local:'Borgund stavkyrkje',lang:'no',area:'Lærdal valley',base:'Lærdal',
    line:'Tarred timber roofs stacked like scales, with carved dragon heads, standing since around 1180.',
    do:['Step inside among the tall wooden staves','Find the dragon heads and runic carvings','Walk part of the old King’s Road nearby'],
    info:[['Getting there','By road off the E16 near Lærdal'],['Season','Usually open spring to autumn. Check dates'],['Entry','Ticketed'],['Go','Morning light on the dark timber']],
    build:(k)=>stave(k,1)}],
  scenery({scene,H,free}){
    for(const [x,z,r,h,s] of [[-52,-62,24,42,1],[48,-70,26,46,2],[-44,-118,30,54,3],[40,-128,32,50,4],[-74,-20,22,30,5],[76,-14,24,34,6]])massif(scene,{x,z,r,h,top:.3,rock:'#555d5c',green:'#44632f',greenAt:.44,cap:'#eef3f8',capAt:.76,seed:s});
    conifers(scene,scatter(190,[-62,62,-60,16],(x,z)=>free(x,z,1)&&Math.abs(x)>13,111,[.55,1.2]),H);
    rocks(scene,scatter(50,[-34,34,-44,18],free,112,[.2,1]),H,{color:0x8c918c});
    dots(scene,{n:900,area:[-28,28,-30,24],height:H,allow:free,colors:['#e8e4f2','#c779a8','#8c6fb8','#f2d65c'],size:.09});
    ridge(scene,{z:-200,h:70,color:'#5f7890',seed:51,width:760});ridge(scene,{z:-300,h:110,color:'#8aa0b6',seed:53,width:900});
    mist(scene,[[-18,6,-90,50,12,.5],[24,12,-110,60,16,.4],[0,3,-70,40,7,.35]],'#eef5f8');
  }});

/* ═══ ICELAND: black rock, moss, white water, huge grey sky ═══ */
const iceland=country({id:'iceland',name:'Iceland',veil:'#d6dde0',line:'Black sand, green moss and water that never stops falling.',
  env:{top:'#3a4757',mid:'#78899a',fog:'#b9c4c9',density:.0062,sunColor:'#ffe6c0',sun:1.7,sunDir:[-.75,.1,-.6],hemiSky:'#cfdbe8',hemiGround:'#3a3d2e',hemi:1.35,cloud:.85,cloudColor:'#d8dde2'},
  arrive:'sweep',
  ground:{seed:23,a:'#53652b',b:'#8a8a3c',path:'#6d6a66',rock:'#2f302f',roll:6,paint:(x,z,y,c,t)=>{c.lerp(t.set('#232427'),THREE.MathUtils.smoothstep(x+z*.2,6,18));}},
  pools:[{x:52,z:-52,rx:24,rz:30,color:'#2b4750',y:-.6,rough:1.6},{x:-25,z:-40,rx:6,rz:6,color:'#4a6a6c',y:-.4}],
  landmarks:[
   {id:'skogafoss',at:[-26,-50],h:16,rad:11,dist:32,name:'Skógafoss',local:'Skógafoss',lang:'is',area:'South Coast',base:'Vík',
    line:'A broad curtain of water drops from a green cliff and throws spray, often with a rainbow in it.',
    do:['Walk the flat riverbank into the spray','Climb the long staircase to the top of the falls','Follow the river path further upstream'],
    info:[['Getting there','Just off the Ring Road (Route 1)'],['Entry','The falls are free. Parking may be charged'],['Go','Early or late. Sunny spells bring rainbows'],['Know','Bring a waterproof layer']],
    build:G((k,g)=>skogafoss(k,g,1))},
   {id:'hallgrimskirkja',at:[1,-48],h:23,name:'Hallgrímskirkja',local:'Hallgrímskirkja',lang:'is',area:'Reykjavík',base:'Reykjavík',
    line:'A pale church tower rising in stepped columns, shaped after the basalt of the Icelandic landscape.',
    do:['Take the lift up the tower for the coloured rooftops','Hear the great organ inside','Walk down Skólavörðustígur to the old centre'],
    info:[['Getting there','Walk uphill from central Reykjavík'],['Entry','Church free. Tower ticketed'],['Go','A clear afternoon'],['Know','The tower may close during services']],
    build:(k)=>{const c=M(0xd5d2c9,{tex:'stone'});
      for(let i=1;i<=9;i++)for(const s of [-1,1]){const h=2.4+Math.pow(1-i/10,2)*13;B(k,c,s*(1.6+i*.62),h/2,-.1*i,.5,h,1.4);B(k,c,s*(1.6+i*.62),h,-.1*i,.5,.5,1.4,0,0,.785);}
      B(k,c,0,9,0,3,18,3);for(const s of [-1,1])B(k,c,s*1.65,8,.5,.45,16,2.4);
      B(k,c,0,19,0,2.4,2.4,2.4);pyramid(k,c,0,20.2,0,2.4,3.6,2.4);C(k,slate(),0,24.2,0,.06,.06,1,6);
      B(k,white(),0,16.4,1.53,1.2,1.2,.06);for(const x of [-.6,0,.6])B(k,slate(),x,13,1.53,.24,2.4,.06);
      B(k,dark(),0,1.6,1.54,1.4,3.2,.1);arch(k,c,0,3.2,1.6,.8,{th:.4,d:.5,point:.6});B(k,glass(),0,6.8,1.53,.9,3.6,.06);
      B(k,c,0,3,-5,8,6,7);prism(k,slate(),0,6,-5,8,2.6,7);}},
   {id:'reynisfjara',at:[25,-24],h:10,name:'Reynisfjara black sand beach',local:'Reynisfjara',lang:'is',area:'South Coast, near Vík',base:'Vík',
    line:'Basalt columns like organ pipes, black sand and the Reynisdrangar sea stacks standing offshore.',
    do:['View the basalt columns and surf from the upper beach','Look for the Reynisdrangar stacks offshore','Watch seabirds on the cliffs in summer'],
    info:[['Getting there','About 2.5 hours’ drive from Reykjavík'],['Entry','Free. Parking may be charged'],['Access','Storm erosion in 2026 cut back the beach. Follow the warning lights'],['Safety','Sneaker waves have killed visitors. Never turn your back on the sea']],
    build:G((k,g)=>{basalt(k,5,1);massif(g,{x:3,z:-9,r:8,h:13,top:.6,rock:'#2d2f30',green:'#55692c',greenAt:.38,seed:31,sz:.7});
      for(const [x,z,h,r] of [[17,-18,12,2.4],[21,-22,16,2.8],[25,-17,8,1.9]])massif(g,{x,z,r,h,top:.12,rock:'#26282a',rough:.6,seed:x});})}],
  scenery({scene,H,free}){
    rocks(scene,scatter(260,[-50,30,-60,20],free,121,[.4,1.7]),H,{color:0x7d9440});
    dots(scene,{n:2400,area:[-34,12,-36,26],height:H,allow:free,colors:['#8a9a3a','#a7a64a','#6f8a30','#c2a24a'],size:.17});
    dots(scene,{n:600,area:[10,34,-20,24],height:H,allow:free,colors:['#1c1d20','#2b2c30','#3a3b40'],size:.14});
    for(const [x,z,r,h,s] of [[-62,-80,28,30,41],[-10,-130,40,34,42],[-86,-24,22,20,43]])massif(scene,{x,z,r,h,top:.55,rock:'#3c3f3a',green:'#5c7432',greenAt:.4,cap:'#e9eef2',capAt:.9,seed:s});
    ridge(scene,{z:-220,h:56,color:'#8296a8',seed:55,width:700});
    mist(scene,[[-14,2,-18,6,10,.75],[-14,6,-18,9,12,.5],[-14,11,-18,11,8,.3],[-26,3,-43,18,8,.6],[40,2,-40,50,6,.45]],'#f3f7f8');
  }});

/* ═══ SWEDEN: gold evening on water, old squares and walls ═══ */
const sweden=country({id:'sweden',name:'Sweden',veil:'#f1ddc2',line:'Ochre facades, birch light and water on every side.',
  env:{top:'#3b5f9a',mid:'#e2b9a0',fog:'#f0cfae',density:.0042,sunColor:'#ffbc70',sun:2.8,sunDir:[-.8,.09,-.55],lightDir:[-.75,.35,.55],hemiSky:'#cfdcff',hemiGround:'#5d5434',hemi:1.15,cloud:.4},
  arrive:'low',
  ground:{seed:37,a:'#5c7236',b:'#a39a48',path:'#b3a58c',roll:3.5,paving:0xb9ab94},
  pools:[{x:2,z:-100,rx:70,rz:34,color:'#2c4a66',y:-.5}],
  landmarks:[
   {id:'gamlastan',at:[-23,-20],h:11,dist:23,name:'Stortorget, Gamla Stan',local:'Stortorget',lang:'sv',area:'Stockholm old town',base:'Stockholm',
    line:'Tall red and ochre merchants’ houses around a small square in the oldest part of the city.',
    do:['Lose yourself in the lanes of the old town','Visit the Nobel Prize Museum on the square','Take a fika at a corner café'],
    info:[['Getting there','Tunnelbana to Gamla stan station'],['Entry','The square is free'],['Go','Morning, or December for the Christmas market'],['Know','Cobbles underfoot: wear flat shoes']],
    build:(k)=>{const roof=M(0x4a4440,{tex:'tiles'});[[0xa8392b,10.5],[0xd69a3a,9],[0x4f7a5a,9.6],[0xc9662f,11],[0xe0b867,8.6]].forEach(([c,h],i)=>gabled(k,-7+i*3.5,-1,3.4,h-2.5,2.4+(i%2)*.8,M(c),roof,{d:4.5,rows:4,win:true}));
      C(k,stone(),0,.5,5,1.2,1.4,1,8);C(k,stone(),0,1.7,5,.35,.45,1.6,8);S(k,verdigris(),0,2.7,5,.4);}},
   {id:'cityhall',at:[2,-49],h:23,name:'Stockholm City Hall',local:'Stockholms stadshus',lang:'sv',area:'Kungsholmen, Stockholm',base:'Stockholm',
    line:'A red-brick palace on the water, with a tower that carries three golden crowns.',
    do:['Join a guided tour of the Blue and Golden Halls','Stroll the arcaded courtyard to the waterfront','Climb the tower in the warmer months'],
    info:[['Getting there','A few minutes’ walk from Stockholm Central'],['Entry','Interior by ticketed guided tour. Courtyard free'],['Tower','Usually open in summer only'],['Go','Late afternoon across the water']],
    build:(k)=>cityHall(k,1)},
   {id:'visby',at:[26,-22],h:11,name:'Visby city wall',local:'Visby ringmur',lang:'sv',area:'Gotland',base:'Visby',
    line:'A medieval limestone wall with its towers still standing around a town of roses and ruins.',
    do:['Walk the length of the ring wall','Find the church ruins inside the old town','Swim or cycle along the Gotland coast'],
    info:[['Getting there','Ferry from Nynäshamn or a short flight from Stockholm'],['Entry','Free to walk'],['Go','June to August. Medieval Week is in August'],['Know','Book ferries early in summer']],
    build:(k)=>{const w=M(0xd8ccb0,{tex:'blocks'}),r=M(0x9a4a30,{tex:'tiles'});
      for(const [x0,x1] of [[-12,-5.6],[-2.2,2.2],[5.6,12]]){B(k,w,(x0+x1)/2,2.7,0,x1-x0,5.4,1.2);for(let x=x0+.5;x<x1;x+=1.2)B(k,w,x,5.75,0,.7,.7,1.25);}
      for(const [x,h] of [[-4,9],[4,10.5]]){B(k,w,x,h/2,0,3.6,h,3);pyramid(k,r,x,h,0,4.2,2.8,3.6);for(const y of [.45,.7])B(k,slate(),x,h*y,1.53,.35,.9,.05);}
      arch(k,w,-4,2,1.55,1,{th:.5,d:.3});B(k,dark(),-4,1.2,1.53,1.9,2.4,.05);
      for(let i=0;i<60;i++){const x=-11+(i*37%220)/10;S(k,M(i%2?0xb8385a:0x4f7a3a),x,.4+(i%3)*.2,1+(i%4)*.2,.28);}}}],
  scenery({scene,H,free}){
    birches(scene,scatter(80,[-48,48,-46,18],(x,z)=>free(x,z,1),131,[.7,1.15]),H);
    conifers(scene,scatter(110,[-80,80,-60,0],(x,z)=>free(x,z,2)&&Math.abs(x)>36,132,[.7,1.3]),H);
    rocks(scene,scatter(30,[-30,30,-40,20],free,133,[.3,1.2]),H,{color:0xb8b0a4});
    dots(scene,{n:900,area:[-28,28,-34,24],height:H,allow:free,colors:['#f0e9d8','#f2d65c','#d9739a'],size:.09});
    // islands and a far shore of spires across the water
    for(const [x,z,r,h] of [[-46,-92,12,6],[34,-86,9,5],[-8,-118,15,7],[60,-110,14,8]]){massif(scene,{x,z,r,h,top:.5,rock:'#8a7f78',green:'#566b33',greenAt:.25,seed:r});conifers(scene,scatter(14,[x-r*.4,x+r*.4,z-r*.4,z+r*.4],null,r,[.4,.7]),()=>h-2.6,{seed:r});}
    ridge(scene,{z:-190,h:24,color:'#7a6a72',seed:57,width:700});ridge(scene,{z:-270,h:46,color:'#a98e90',seed:59,width:900});
  }});

/* ═══ FINLAND: blue winter night and the northern lights ═══ */
const finland=country({id:'finland',name:'Finland',veil:'#d3dcf0',line:'Snow, silence, warm windows and a sky that moves.',
  env:{top:'#050a24',mid:'#14305c',fog:'#40577f',density:.0058,sunColor:'#bcd0ff',sun:1.5,sunDir:[.7,.35,-.6],lightDir:[.35,.6,.55],hemiSky:'#9cc2ff',hemiGround:'#5a6f9a',hemi:1.6,cloud:.15,cloudColor:'#3a4a70',stars:1},
  arrive:'sky',
  ground:{seed:41,a:'#dfe8f4',b:'#c5d3ea',path:'#9fadc8',rock:'#8f9cb4',roll:4.5},
  pools:[{x:-30,z:-24,rx:18,rz:17,color:'#16243e',y:-.5,rough:.15}],
  landmarks:[
   {id:'olavinlinna',at:[-27,-25],h:15,rad:2,dist:33,name:'Olavinlinna Castle',local:'Olavinlinna',lang:'fi',area:'Savonlinna, Lakeland',base:'Savonlinna',
    line:'A three-towered stone castle on its own islet, guarding the water since the 1470s.',
    do:['Tour the towers and great halls','See opera in the courtyard at the summer festival','Cruise the Saimaa lake waterways'],
    info:[['Getting there','Train or short flight from Helsinki to Savonlinna'],['Entry','Ticketed'],['Festival','The opera festival runs in summer. Book early'],['Go','Summer for boats, winter for stillness']],
    build:G((k,g)=>olavinlinna(k,1))},
   {id:'helsinki',at:[1,-48],h:19,name:'Helsinki Cathedral',local:'Helsingin tuomiokirkko',lang:'fi',area:'Senate Square, Helsinki',base:'Helsinki',
    line:'A white church with green domes, high above Senate Square on a great flight of steps.',
    do:['Climb the steps for the view over the square','Walk down to the harbour market','Warm up in a public sauna by the sea'],
    info:[['Getting there','Short walk or tram from Helsinki Central'],['Entry','Check whether an entry fee applies on your date'],['Go','Blue hour, when the facade glows'],['Know','Closed to visitors during services']],
    build:(k)=>cathedral(k,1)},
   {id:'saariselka',at:[25,-23],h:9,dist:22,name:'Kaunispää fell, Saariselkä',local:'Kaunispää',lang:'fi',area:'Finnish Lapland',base:'Saariselkä',
    line:'Far above the Arctic Circle, a bare fell where dark, clear nights can fill with green light.',
    do:['Watch for the northern lights from the fell','Ski or snowshoe the marked trails','Sit by the fire in a wooden kota'],
    info:[['Getting there','Fly to Ivalo, then about 30 minutes by road'],['Aurora','Possible about September to March, never guaranteed'],['Entry','The fell is free. Activities charge'],['Cold','Can fall well below minus 20°C. Dress in layers']],
    build:(k)=>{kota(k,0,0,1.25);B(k,tar(),-7,1.5,-1,4.4,3,3.4);prism(k,snow(),-7,3,-1,5,1.9,4);for(const x of [-8.2,-5.8])B(k,lit(),x,1.6,.73,.9,.9,.06);
      for(let i=0;i<4;i++)strut(k,dark(),[3.4,0,2+i*.12],[4.4,.5,2.4-i*.2],.18);S(k,M(0xff8a2a,{glow:2}),3.9,.4,2.2,.28,1.5);}}],
  scenery({scene,H,free}){
    aurora(scene,7);
    conifers(scene,scatter(260,[-80,80,-92,16],(x,z)=>free(x,z,1)&&(Math.abs(x)>13||z<-62),141,[.5,1.3]),H,{kind:'frost',snow:true});
    rocks(scene,scatter(60,[-34,34,-44,20],free,142,[.3,1.3]),H,{color:0xe6eefa});
    for(const [x,z,r,h,s] of [[-70,-130,40,24,71],[20,-160,55,30,72],[90,-110,40,26,73]])massif(scene,{x,z,r,h,top:.3,rock:'#8fa2c4',cap:'#e8f0ff',capAt:.35,seed:s});
    for(const [x,z,i] of [[25,-18,30],[-1,-38,26]]){const l=new THREE.PointLight(0xffa24d,i,22,1.5);l.position.set(x,3,z);scene.add(l);}
    drift(scene,{count:900,area:[-30,30,-40,24,18],color:0xffffff,size:.07,fall:.8,opacity:.8});
  }});

const countries=[norway,iceland,sweden,finland];
const vignettes={
  norway:{tint:'#4a6a3c',sign:20,vignette:(k,{group})=>{k.group=group;massif(group,{x:-8,z:-8,r:9,h:22,top:.25,rock:'#555d5c',green:'#44632f',cap:'#eef3f8',capAt:.74,seed:81});fall(k,-6,12,-1.2,1.4,0,82);const g=new (k.constructor)();stave(g,.75);for(const [m,l] of g.m)for(const q of l)k.add(q,m,V(5,0,4));}},
  iceland:{tint:'#6c7a34',sign:16,vignette:(k,{group})=>{k.group=group;skogafoss(k,group,.62);const g=new (k.constructor)();basalt(g,9,.6);for(const [m,l] of g.m)for(const q of l)k.add(q,m,V(5,0,7));}},
  sweden:{tint:'#a39a48',sign:19,vignette:(k)=>{const g=new (k.constructor)();cityHall(g,.68);for(const [m,l] of g.m)for(const q of l)k.add(q,m,V(0,0,-3));[0xa8392b,0xd69a3a,0xc9662f].forEach((c,i)=>gabled(k,-3.4+i*3.4,4,3.2,4.5+i%2,2,M(c),M(0x4a4440,{tex:'tiles'}),{d:3,win:true}));}},
  finland:{tint:'#dbe6f4',sign:17,vignette:(k,{group})=>{const g=new (k.constructor)();cathedral(g,.72);for(const [m,l] of g.m)for(const q of l)k.add(q,m);S(k,snow(),-8,0,4,3,.5);S(k,snow(),8,0,3,3.5,.45);}},
};
export default {countries,lookout:lookout({id:'north',veil:'#d5e0ea',
  env:{top:'#25477e',mid:'#8fb0d4',fog:'#c4d4e4',density:.0046,sunColor:'#e8f0ff',sun:2,hemiSky:'#d0e0ff',hemiGround:'#56624e',hemi:1.35,cloud:.65},
  ground:{seed:5,a:'#5c7248',b:'#8a9470',path:'#c9c4b4'},
  countries:countries.map(c=>({id:c.id,...vignettes[c.id]})),
  scenery({scene,H,free}){
    conifers(scene,scatter(150,[-80,80,-100,16],(x,z)=>free(x,z)&&(Math.abs(x)>28||z<-70),151,[.6,1.3]),H,{kind:'frost',snow:true});
    rocks(scene,scatter(40,[-40,40,-30,22],free,152,[.4,1.4]),H,{color:0xb9c2cc});
    for(const [x,z,r,h,s] of [[-80,-150,40,56,1],[0,-190,52,72,2],[84,-150,40,52,3]])massif(scene,{x,z,r,h,top:.08,rock:'#596478',cap:'#f2f6fa',capAt:.52,seed:s+60});
    ridge(scene,{z:-290,h:100,color:'#8398b8',seed:61,width:900});
    mist(scene,[[-40,3,-70,70,10,.5],[40,3,-80,80,12,.5]],'#e8f0f8');
  }})};
