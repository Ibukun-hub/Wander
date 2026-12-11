import {THREE,V,Bag,M,B,C,S,L,arch,prism,pyramid,strut,house,massif,dots,rng,lerp,rocks,scatter,ridge,mist,drift,trees,conifers,palms,hipRoof,paperLantern,country} from './kit.js';
const tile=(c)=>M(c,{tex:'tiles',side:true,rough:.55}),red=()=>M(0xc0392b,{glow:.14}),white=()=>M(0xf2eee4,{glow:.14}),gold=()=>M(0xe8bc4c,{metal:.7,rough:.35,glow:.3}),leaf=(c)=>M(c,{flat:true,rough:1}),wood=()=>M(0x7a5236,{tex:'wood'});
const into=(k,fn,x,y,z)=>{const g=new Bag();fn(g);for(const [m,l] of g.m)for(const q of l)k.add(q,m,V(x,y,z));};
function boat(k,x,z,s=1,roof){const h=wood();S(k,h,x,.1,z,.55*s,.5,4.4,1);strut(k,h,[x+2*s,.2,z],[x+3*s,1.2*s,z],.16*s);strut(k,h,[x-2*s,.2,z],[x-2.8*s,.9*s,z],.14*s);
  if(roof){for(const dx of [-.8,.8])C(k,h,x+dx*s,.9*s,z,.05,.05,1.2*s,6);hipRoof(k,roof,{x,y:1.45*s,z,w:2.4*s,d:1.2*s,h:.4*s,ridge:1.2*s,lift:.15});}}

/* ── China ── */
function wall(k,group,s=1){const o={rock:'#7c8274',green:'#4c6b3e',greenAt:.1,rough:.3};
  const hills=[[-12,-6,9,7],[-2,-9,10,11],[10,-8,9,8]];hills.forEach(([x,z,r,h],i)=>massif(group,{x:x*s,z:z*s,r:r*s,h:h*s,top:.32,seed:401+i,...o}));
  const w=M(0xd2c6aa,{tex:'blocks',glow:.1}),w2=M(0xbfb296,{tex:'blocks'});
  const pts=[[-17,.6,3],[-13,4.6,-3],[-9,4.2,-5],[-2,9,-8],[4,6.4,-8],[10,6.4,-7],[14,4,-4],[17,1,0]].map(p=>V(p[0]*s,p[1]*s,p[2]*s));
  const curve=new THREE.CatmullRomCurve3(pts);const n=56;
  for(let i=0;i<n;i++){const a=curve.getPoint(i/n),b=curve.getPoint((i+1)/n),d=b.clone().sub(a),len=d.length(),m=a.clone().add(b).multiplyScalar(.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),d.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);
    k.add(new THREE.BoxGeometry(len*1.15,1.7*s,1.3*s),w,m.clone().add(V(0,.2*s,0)),e);
    for(const f of [-.55,.55])k.add(new THREE.BoxGeometry(len*.55,.45*s,.18*s),w2,m.clone().add(V(0,1.25*s,f*s)),e);}
  for(const t of [.08,.43,.72,.95]){const p=curve.getPoint(t);B(k,w,p.x,p.y+1.1*s,p.z,2.8*s,3*s,2.8*s);for(const q of [-1,0,1])B(k,M(0x3b332a),p.x+q*.8*s,p.y+1.5*s,p.z+1.42*s,.36*s,.8*s,.05);
    hipRoof(k,tile(0x4a5560),{x:p.x,y:p.y+2.6*s,z:p.z,w:3.6*s,d:3.6*s,h:1.2*s,ridge:1.2*s,lift:.4});}}
function heaven(k,s=1){const marble=white(),blue=tile(0x24559a);
  for(let i=0;i<3;i++){const r=(10-i*1.6)*s,y=i*1.1*s;C(k,marble,0,y+.45*s,0,r,r+.2*s,.9*s,36);for(let j=0;j<36;j++){const a=j/36*6.283;if(Math.abs(Math.sin(a))>.98&&Math.cos(a)<.2&&Math.sin(a)>0)continue;C(k,marble,Math.cos(a)*(r-.2*s),y+1.2*s,Math.sin(a)*(r-.2*s),.09*s,.09*s,.7*s,6);}}
  for(let i=0;i<9;i++)B(k,marble,0,(.2+i*.36)*s,(11-i*.52)*s,3.2*s,.36*s,.6*s);
  const drum=(y,r,h)=>{C(k,red(),0,y+h/2,0,r*s,r*s,h,24);for(let i=0;i<12;i++){const a=i/12*6.283;C(k,gold(),Math.sin(a)*r*s,y+h/2,Math.cos(a)*r*s,.12*s,.12*s,h,8);}C(k,M(0x1f6b52,{glow:.15}),0,y+h-.25*s,0,(r+.12)*s,(r+.12)*s,.5*s,32);};
  const roof=(y,r,h)=>{L(k,blue,0,y,0,[[r,0],[r*.82,h*.18],[r*.55,h*.52],[r*.34,h*.8],[r*.28,h]],36,s);C(k,gold(),0,y+.05,0,r*s,r*s,.14*s,36);};
  drum(3.3*s,4.4,3*s);roof(6.3*s,6.4,2.2);drum(8.3*s,3.4,1.6*s);roof(9.8*s,5,2);drum(11.7*s,2.4,1.5*s);
  L(k,blue,0,13.1*s,0,[[3.8,0],[2.8,.7],[1.7,1.8],[.7,3],[.2,3.6]],36,s);S(k,gold(),0,17.2*s,0,.55*s,1.5);}
function liriver(k,group,s=1){const o={rock:'#7d8a80',green:'#46704a',greenAt:-.1,rough:.5,top:.34,seg:40};
  [[-9,-6,3.6,17],[-4.5,-10,3,22],[1,-8,2.6,13],[6,-11,3.8,19],[10.5,-5,2.8,12],[-12.5,0,2.4,9],[13,1,2,8]].forEach(([x,z,r,h],i)=>massif(group,{x:x*s,z:z*s,r:r*s,h:h*s,seed:411+i,...o}));
  const raft=M(0xb99a58,{tex:'wood'});for(let i=0;i<5;i++)C(k,raft,-2*s,.05,(3+i*.3)*s,.15*s,.15*s,5.4*s,8,Math.PI/2);
  C(k,M(0x2b3b46),-2.4*s,1*s,3.6*s,.18*s,.3*s,1.4*s,8);S(k,M(0xd9a07a),-2.4*s,1.9*s,3.6*s,.2*s);pyramid(k,M(0xd8bd6a),-2.4*s,1.98*s,3.6*s,.95*s,.4*s,.95*s,10);strut(k,wood(),[-3.8*s,.1,3.1*s],[-.6*s,2.4*s,3.9*s],.08*s);
  boat(k,4.5*s,6*s,.7*s,tile(0x8a3a2c));}

/* ── Thailand ── */
function prang(k,x,z,s){const w=white(),a=M(0xd8c39a,{glow:.12}),acc=M(0x5a8f8a,{glow:.15});
  let y=0;for(const [wd,h] of [[6,1.2],[5,1.2],[4.2,1.3]]){B(k,w,x,y+h*s/2,z,wd*s,h*s,wd*s);B(k,acc,x,y+h*s,z,(wd+.25)*s,.18*s,(wd+.25)*s);y+=h*s;}
  for(let i=0;i<12;i++){const t=i/12,wd=(3.1*(1-t*t*.68))*s,h=.82*s;C(k,i%2?w:a,x,y+h/2,z,wd*.5,wd*.58,h,12);C(k,acc,x,y+h,z,wd*.58,wd*.58,.1*s,12);
    if(i%3===1)for(let j=0;j<4;j++){const q=j*1.5708;pyramid(k,w,x+Math.sin(q)*wd*.56,y,z+Math.cos(q)*wd*.56,.5*s,.9*s,.5*s);}y+=h;}
  S(k,a,x,y+.3*s,z,.55*s,1.9);C(k,gold(),x,y+1.9*s,z,.04*s,.06*s,1.8*s,6);for(const d of [1.6,2.1])B(k,gold(),x,y+d*s,z,.6*s,.06*s,.06*s);}
function watarun(k,s=1){prang(k,0,0,s*1.15);for(const [x,z] of [[-6.4,3.8],[6.4,3.8],[-6.4,-5],[6.4,-5]])prang(k,x*s,z*s,s*.48);
  B(k,M(0xd9cdb4,{glow:.1}),0,.35*s,6.6*s,17*s,.7*s,1.4*s);for(let i=0;i<9;i++)B(k,white(),(-8+i*2)*s,1*s,7.1*s,.35*s,.8*s,.35*s);}
function suthep(k,group,s=1){massif(group,{x:0,z:-6*s,r:13*s,h:6*s,top:.62,rock:'#5e6248',green:'#37653a',greenAt:-.2,rough:.25,seed:421});
  const y=4*s,z=-5*s;B(k,white(),0,y+.4*s,z,9*s,.8*s,8*s);B(k,gold(),0,y+1.4*s,z,6*s,1.2*s,6*s);B(k,gold(),0,y+2.4*s,z,4.8*s,.9*s,4.8*s);
  L(k,gold(),0,y+2.8*s,z,[[2.5,0],[2.2,.5],[1.8,1.8],[1.15,3],[1.35,3.3],[.8,3.7],[.5,5],[.3,6.4],[.06,8]],16,s);
  for(const [x,dz] of [[-4,3.4],[4,3.4],[-4,-3.4],[4,-3.4]]){C(k,white(),x*s,y+2.4*s,z+dz*s,.06*s,.08*s,3.4*s,8);for(let i=0;i<3;i++)C(k,gold(),x*s,y+(3+i*.6)*s,z+dz*s,.05,(.75-i*.18)*s,.3*s,12);}
  for(let i=0;i<17;i++){const t=i/16,sy=lerp(0,y+.2*s,t),sz=lerp(10*s,0,t);B(k,M(0xe6dcc6,{glow:.08}),0,sy,sz,3*s,.34*s,.68*s);
    for(const q of [-1,1])S(k,i%2?M(0x2f8a5a,{glow:.2}):gold(),q*1.8*s,sy+.4*s,sz,.36*s,1,1,1.3);}
  for(const q of [-1,1]){strut(k,M(0x2f8a5a,{glow:.2}),[q*1.8*s,.4*s,10*s],[q*1.8*s,1.9*s,10.8*s],.46*s);for(let j=-2;j<=2;j++)S(k,gold(),q*1.8*s+j*.26*s,(2.2-Math.abs(j)*.12)*s,10.9*s,.2*s,1.8,1,1);}}
function phangnga(k,group,s=1){const o={rock:'#a4a08e',green:'#2f6b42',greenAt:0,rough:.5,seg:48};
  massif(group,{x:0,z:-2*s,r:1.7*s,h:13*s,top:1.9,seed:431,...o,greenAt:.05});massif(group,{x:0,z:-2*s,r:3.4*s,h:4*s,top:.45,seed:432,...o,greenAt:.8});
  massif(group,{x:-9*s,z:-7*s,r:4.6*s,h:14*s,top:.4,seed:433,...o});massif(group,{x:9.5*s,z:-6*s,r:5*s,h:11*s,top:.5,seed:434,...o});massif(group,{x:5*s,z:-13*s,r:3*s,h:17*s,top:.3,seed:435,...o});
  const cols=[0xe8483f,0xf2c230,0x36a56a,0xd9559a];[[-6,5],[3.4,7],[7,2]].forEach(([x,z],i)=>{boat(k,x*s,z*s,.75*s,M(0x2a6fb0,{side:true}));for(let j=0;j<3;j++)B(k,M(cols[(i+j)%4],{side:true,glow:.2}),(x+2.2*.75)*s+j*.12,(.9+j*.14)*s,z*s,.06,.1,.5-j*.1);});}

/* ── Indonesia ── */
function stupa(k,x,y,z,s,m){C(k,m,x,y+.12*s,z,.75*s,.8*s,.24*s,12);L(k,m,x,y+.24*s,z,[[.66,0],[.68,.35],[.55,.8],[.3,1.05],[.12,1.1]],12,s);B(k,m,x,y+1.44*s,z,.34*s,.24*s,.34*s);C(k,m,x,y+1.9*s,z,.02,.13*s,.7*s,8);}
function borobudur(k,s=1){const a=M(0x9a968a,{tex:'blocks',glow:.12}),b=M(0x817d72,{tex:'blocks',glow:.1});let y=0;
  for(let i=0;i<5;i++){const w=(18-i*2.3)*s;B(k,a,0,y+.6*s,0,w,1.2*s,w);B(k,b,0,y+1.25*s,0,w+.3*s,.2*s,w+.3*s);
    for(let j=0;j<=Math.floor(w/(1.5*s));j++){const x=-w/2+.5*s+j*1.5*s;if(Math.abs(x)<1.3*s)continue;pyramid(k,b,x,y+1.3*s,w/2-.35*s,.6*s,.9*s,.6*s);for(const q of [-1,1])pyramid(k,b,q*(w/2-.35*s),y+1.3*s,x,.6*s,.9*s,.6*s);}y+=1.3*s;}
  [[4.1,14],[2.9,10],[1.75,6]].forEach(([r,n],i)=>{C(k,a,0,y+.3*s,0,(r+.75)*s,(r+.85)*s,.6*s,32);y+=.6*s;for(let j=0;j<n;j++){const q=(j+.5)/n*6.283;stupa(k,Math.sin(q)*r*s,y,Math.cos(q)*r*s,.7*s,b);}});
  stupa(k,0,y,0,2.2*s,a);
  for(let i=0;i<18;i++)B(k,M(0xaca89a,{glow:.1}),0,(.18+i*.36)*s,(11.4-i*.3)*s,2.2*s,.36*s,.4*s);
  arch(k,a,0,1.6*s,9.1*s,1.1*s,{th:.6*s,d:.5*s,point:.5});}
function meru(k,x,y,z,n,s){B(k,M(0x8a8478,{tex:'blocks'}),x,y+.5*s,z,1.6*s,1*s,1.6*s);B(k,wood(),x,y+1.4*s,z,.8*s,.8*s,.8*s);
  const th=M(0x4a3a2c,{tex:'wood',side:true});for(let i=0;i<n;i++){const w=(2.8-i*(1.7/n))*s;hipRoof(k,th,{x,y:y+(1.8+i*.72)*s,z,w,d:w,h:.55*s,lift:.12});}}
function tanahlot(k,group,s=1){massif(group,{x:0,z:0,r:7.4*s,h:6.4*s,top:.64,rock:'#4a443c',green:'#3d6a38',greenAt:.45,rough:.4,seed:441});
  massif(group,{x:-8*s,z:2*s,r:2.4*s,h:3.4*s,top:.5,rock:'#3e3a34',rough:.5,seed:442});massif(group,{x:8.4*s,z:-3*s,r:3*s,h:4.4*s,top:.4,rock:'#423e38',rough:.5,seed:443});
  meru(k,-1.2*s,4.2*s,-.4*s,7,1.25*s);meru(k,2.6*s,4*s,-1.2*s,5,1.05*s);meru(k,-3.6*s,3.9*s,.8*s,3,s);meru(k,1.2*s,3.9*s,2*s,3,.85*s);
  const st=M(0x8f897c,{tex:'blocks'});for(let i=0;i<9;i++)B(k,st,4*s,(.5+i*.42)*s,(7.4-i*.55)*s,1.6*s,.35*s,.6*s);
  const foam=M(0xf4fbff,{glow:.35});for(let i=0;i<46;i++){const a=i/46*6.283;S(k,foam,Math.cos(a)*(7.4+Math.sin(i*3)*.5)*s,-.25,Math.sin(a)*(7+Math.cos(i*5)*.5)*s,.55*s,.4,1.4,1);}}
function bromo(k,group,s=1){const o={rough:.22,seg:64};
  massif(group,{x:-5*s,z:-3*s,r:8.6*s,h:9*s,top:.34,rock:'#8a7c6c',seed:451,...o});
  massif(group,{x:7*s,z:-6*s,r:8*s,h:11.5*s,top:.16,rock:'#4f5a44',green:'#44683c',greenAt:-.1,seed:452,...o,rough:.34});
  massif(group,{x:15*s,z:-20*s,r:12*s,h:21*s,top:.07,rock:'#5a5660',seed:453,...o});
  S(k,M(0x2e2420),-5*s,6.9*s,-3*s,2.6*s,.12);S(k,M(0xff8040,{glow:1.4}),-5*s,6.95*s,-3*s,.9*s,.16);
  const smoke=M(0xe8e2da,{glow:.3});const r=rng(454);for(let i=0;i<24;i++){const t=i/24;S(k,smoke,(-5+t*t*8+(r()-.5)*2*t)*s,(7.4+t*9)*s,(-3+(r()-.5)*2*t)*s,(.45+t*1.5)*s,.75);}
  for(let i=0;i<14;i++)B(k,M(0xd8d0c0),(-5+Math.sin(i*.5)*.4)*s,(.4+i*.45)*s,(5.6-i*.4)*s,1*s,.24*s,.5*s);}
const G=(fn)=>(k,group)=>fn(k,group);

/* ═══ CHINA: jade hills in ink-wash mist ═══ */
const china=country({id:'china',name:'China',veil:'#dfe6df',line:'A wall along the ridges, a blue-roofed hall and rivers between green peaks.',
  env:{top:'#52749a',mid:'#c2d0c8',fog:'#d4ded4',density:.0058,sunColor:'#ffe8c4',sun:2.1,sunDir:[-.6,.2,-.7],hemiSky:'#e4f0ec',hemiGround:'#4c5c40',hemi:1.35,cloud:.65},
  arrive:'high',
  ground:{seed:121,a:'#4c6e42',b:'#778a4e',path:'#b8b0a0',roll:4,paving:0xb4ada0},
  pools:[{x:29,z:-23,rx:13,rz:11,color:'#3d7068',y:-.45,rough:.4}],
  landmarks:[
   {id:'greatwall',at:[-27,-27],h:14,rad:12,dist:34,name:'Great Wall at Mutianyu',local:'慕田峪长城',lang:'zh',area:'North of Beijing',base:'Beijing',
    line:'Grey stone and watchtowers running along forested ridges as far as the haze allows.',
    do:['Walk between the watchtowers along the ridge','Ride the cable car up','Toboggan down where it is operating'],
    info:[['Getting there','About 1.5 to 2 hours by road from central Beijing'],['Entry','Ticketed. Lifts charge extra'],['Go','Spring or autumn, on a weekday'],['Know','Steep steps. Wear good shoes']],
    build:G((k,g)=>wall(k,g,1))},
   {id:'templeofheaven',at:[0,-53],h:19,rad:12,dist:34,camY:6,name:'Temple of Heaven',local:'天坛',lang:'zh',area:'Beijing',base:'Beijing',
    line:'A round hall with three blue roofs on white marble terraces, where emperors prayed for good harvests.',
    do:['See the Hall of Prayer for Good Harvests','Test the Echo Wall','Watch the morning dancing and tai chi in the park'],
    info:[['Getting there','Subway to Tiantan Dongmen'],['Entry','Park and inner halls ticketed'],['Booking','Bring your passport'],['Go','Early morning, when the park is lively']],
    build:(k)=>heaven(k,1)},
   {id:'liriver',at:[28,-24],h:16,rad:12,dist:29,name:'Li River, Guilin to Yangshuo',local:'漓江',lang:'zh',area:'Guangxi',base:'Guilin',
    line:'Sheer limestone peaks line a slow green river where bamboo rafts drift.',
    do:['Cruise from Guilin to Yangshuo','Cycle the countryside around Yangshuo','Raft a quieter stretch of the river'],
    info:[['Getting there','Fly or take high-speed rail to Guilin'],['Entry','Cruises are ticketed'],['Go','April to October'],['Know','River levels can change sailings']],
    build:G((k,g)=>liriver(k,g,1))}],
  scenery({scene,H,free}){
    conifers(scene,scatter(80,[-66,66,-70,14],(x,z)=>free(x,z,2)&&Math.abs(x)>14,461,[.5,1.1]),H);
    trees(scene,scatter(26,[-30,30,-40,12],(x,z)=>free(x,z,2)&&Math.abs(x)>7,462,[.6,.95]),'green',H);
    rocks(scene,scatter(40,[-34,34,-44,18],free,463,[.3,1.3]),H,{color:0x8c948a});
    const k=new Bag();for(let z=-4;z>-36;z-=8)for(const x of [-4.2,4.2]){C(k,M(0x7a2f26),x,H(x,z)+1.6,z,.09,.11,3.4,8);paperLantern(k,{x,y:H(x,z)+3,z,s:1,red:true});}k.build(scene);
    for(const [x,z,r,h,s] of [[-60,-110,13,46,464],[-30,-140,15,58,465],[18,-128,11,40,466],[48,-120,14,62,467],[76,-80,12,36,468],[-82,-60,13,34,469]])massif(scene,{x,z,r,h,top:.28,rock:'#7a8c86',green:'#4a6e50',greenAt:.05,rough:.5,seed:s});
    ridge(scene,{z:-240,h:60,color:'#90a8a8',seed:470,width:900});
    mist(scene,[[-30,6,-76,60,14,.6],[34,10,-92,70,16,.55],[0,3,-70,60,8,.4],[-50,18,-130,80,20,.45]],'#f2f6f0');
  }});

/* ═══ THAILAND: tropical dusk, gold and warm water ═══ */
const thailand=country({id:'thailand',name:'Thailand',veil:'#f6d3c0',line:'Gold on a green mountain, a temple by the river and islands in a jade bay.',
  env:{top:'#3b4f9c',mid:'#f0a58c',fog:'#efbfa6',density:.0042,sunColor:'#ffa662',sun:2.5,sunDir:[-.6,.12,-.7],lightDir:[-.4,.5,.7],hemiSky:'#e0d8ff',hemiGround:'#4f6038',hemi:1.35,cloud:.5},
  arrive:'sweepR',
  ground:{seed:127,a:'#3f7040',b:'#72923e',path:'#d8bb90',roll:3,paving:0xc9a880},
  pools:[{x:29,z:-24,rx:14,rz:13,color:'#1f8a80',y:-.4,rough:.5},{x:-44,z:-6,rx:15,rz:18,color:'#6a6a58',y:-.5,rough:.6}],
  landmarks:[
   {id:'watarun',at:[-24,-23],h:19,rad:10,dist:31,name:'Wat Arun',local:'วัดอรุณ',lang:'th',area:'Bangkok',base:'Bangkok',
    line:'A porcelain-studded tower on the bank of the Chao Phraya, at its best in the evening light.',
    do:['Cross the river by ferry from Tha Tien','Look closely at the porcelain mosaics','Watch it light up from the opposite bank'],
    info:[['Getting there','Cross-river ferry from Tha Tien pier'],['Entry','Ticketed for foreign visitors'],['Dress','Shoulders and knees covered'],['Go','Late afternoon']],
    build:(k)=>watarun(k,1)},
   {id:'doisuthep',at:[0,-52],h:15,rad:13,dist:33,camY:6,name:'Wat Phra That Doi Suthep',local:'วัดพระธาตุดอยสุเทพ',lang:'th',area:'Chiang Mai',base:'Chiang Mai',
    line:'A golden chedi on a forested mountain above Chiang Mai, reached by a stairway guarded by serpents.',
    do:['Climb the naga stairway','Walk around the golden chedi','Look out over Chiang Mai from the terrace'],
    info:[['Getting there','About 30 to 40 minutes uphill from the old city'],['Entry','Fee for foreign visitors'],['Dress','Cover up and remove shoes in the temple'],['Go','Early morning']],
    build:G((k,g)=>suthep(k,g,1))},
   {id:'phangnga',at:[28,-24],h:13,rad:12,dist:28,name:'Phang Nga Bay',local:'อ่าวพังงา',lang:'th',area:'Andaman coast',base:'Phuket',
    line:'Limestone islands standing in still water, including the leaning needle of Ko Tapu.',
    do:['Take a longtail or boat tour of the islands','Paddle into sea caves by canoe','Visit the stilted village of Ko Panyi'],
    info:[['Getting there','Boat tours from Phuket, Krabi or Phang Nga'],['Entry','National park fee, sometimes included in tours'],['Go','November to April, the drier season'],['Care','Use reef-safe sunscreen and take litter back']],
    build:G((k,g)=>phangnga(k,g,1))}],
  scenery({scene,H,free}){
    palms(scene,scatter(60,[-56,56,-60,18],(x,z)=>free(x,z,2)&&Math.abs(x)>9,471,[.8,1.25]),H,472);
    trees(scene,scatter(34,[-70,70,-84,4],(x,z)=>free(x,z,3)&&Math.abs(x)>15,473,[.7,1.1]),'green',H);
    dots(scene,{n:1100,area:[-30,30,-34,24],height:H,allow:free,colors:['#f26a8d','#ffd23f','#ffffff','#e84a5f'],size:.12,seed:474});
    const k=new Bag();for(let z=-2;z>-32;z-=7)for(const x of [-4,4]){const y=H(x,z);C(k,wood(),x,y+1.2,z,.07,.09,2.6,8);for(let i=0;i<3;i++)C(k,gold(),x,y+2.4+i*.35,z,.04,.42-i*.1,.2,10);}boat(k,-42,-4,1.3,tile(0xb0452c));boat(k,-46,8,1);k.build(scene);
    for(const [x,z,r,h,s] of [[-76,-100,24,30,475],[-20,-140,34,36,476],[44,-120,10,30,477],[62,-90,8,24,478],[80,-120,14,40,479]])massif(scene,{x,z,r,h,top:.42,rock:'#6a6a70',green:'#35603e',greenAt:-.1,rough:.4,seed:s});
    ridge(scene,{z:-250,h:36,color:'#9a6c94',seed:480,width:900});
    drift(scene,{count:140,area:[-22,22,-28,18,7],color:0xffe08a,size:.06,fall:.03,wind:.25});
  }});

/* ═══ INDONESIA: volcanic dawn, terraces and surf ═══ */
const indonesia=country({id:'indonesia',name:'Indonesia',veil:'#e8d3cf',line:'Stone mandalas, sea temples and smoking volcanoes across thousands of islands.',
  env:{top:'#3a4a7c',mid:'#d9a2a0',fog:'#d8b8b6',density:.0048,sunColor:'#ffb088',sun:2.3,sunDir:[-.65,.1,-.65],lightDir:[-.45,.5,.65],hemiSky:'#e4dcff',hemiGround:'#3f5434',hemi:1.45,cloud:.45},
  arrive:'low',
  ground:{seed:131,a:'#2f6238',b:'#5f8c3a',path:'#a89a84',rock:'#4a443c',roll:5},
  pools:[{x:30,z:-23,rx:15,rz:13,color:'#1f6f7c',y:-.4,rough:1.6},{x:-34,z:8,rx:12,rz:9,color:'#6f8a6a',y:-.35,rough:.3}],
  landmarks:[
   {id:'borobudur',at:[-25,-24],h:14,rad:13,dist:32,camY:7,name:'Borobudur',local:'Candi Borobudur',lang:'id',area:'Central Java',base:'Yogyakarta',
    line:'A ninth-century Buddhist monument of stacked terraces, crowned by rings of bell-shaped stupas.',
    do:['Climb the terraces with an official guide','Follow the carved stories around the galleries','Visit nearby Mendut and Pawon temples'],
    info:[['Getting there','About 1 to 1.5 hours from Yogyakarta'],['Entry','Ticketed. Climbing the structure is limited'],['Booking','Reserve ahead if you want to climb'],['Go','Morning, May to September']],
    build:(k)=>borobudur(k,1)},
   {id:'bromo',at:[0,-56],h:16,rad:13,dist:40,camY:6,name:'Mount Bromo',local:'Gunung Bromo',lang:'id',area:'East Java',base:'Surabaya',
    line:'A smoking crater rising from a sea of volcanic sand, with Mount Semeru far behind.',
    do:['Watch sunrise from a viewpoint on the caldera rim','Cross the sand sea by jeep','Climb the steps to the crater edge'],
    info:[['Getting there','Road from Surabaya or Malang to the highland villages'],['Entry','National park fee'],['Safety','Active volcano. Check closures before you go'],['Cold','Dawn is chilly. Bring a jacket and a mask']],
    build:G((k,g)=>bromo(k,g,1))},
   {id:'tanahlot',at:[29,-24],h:12,rad:10,dist:26,name:'Tanah Lot',local:'Pura Tanah Lot',lang:'id',area:'Bali',base:'Denpasar',
    line:'A sea temple on a dark rock, cut off by the tide and outlined against the evening sky.',
    do:['Watch the sunset from the shore','Walk to the base of the rock at low tide','See the cliff temples along the coast path'],
    info:[['Getting there','About an hour by road from Seminyak or Denpasar'],['Entry','Ticketed'],['Know','Only worshippers may enter the temple itself'],['Tide','Check tide times before walking out']],
    build:G((k,g)=>tanahlot(k,g,1))}],
  scenery({scene,H,free}){
    palms(scene,scatter(64,[-56,56,-62,18],(x,z)=>free(x,z,2)&&Math.abs(x)>9,481,[.9,1.35]),H,482);
    trees(scene,scatter(40,[-72,72,-90,2],(x,z)=>free(x,z,3)&&Math.abs(x)>16,483,[.7,1.15]),'green',H);
    // young rice in rows beside the path
    const k=new Bag(),a=leaf(0x9cc24a),b=leaf(0x83ae3c),bank=M(0x6a5438);
    for(let j=0;j<14;j++){const z=14-j*1.5;for(const side of [-1,1]){for(let i=0;i<10;i++){const x=side*(8+i*.9);if(free(x,z))pyramid(k,(i+j)%2?a:b,x,H(x,z)-.05,z,.45,.6,.45);}if(j%5===0&&free(side*12,z-.7))B(k,bank,side*12,H(side*12,z-.7)+.1,z-.7,9,.3,.4);}}k.build(scene);
    for(const [x,z,r,h,s] of [[-70,-130,46,40,484],[6,-170,54,48,485],[78,-130,36,34,486]])massif(scene,{x,z,r,h,top:.1,rock:'#5a5266',green:'#3a5c42',greenAt:.15,seed:s});
    ridge(scene,{z:-260,h:30,color:'#8a7090',seed:487,width:900});
    mist(scene,[[-30,4,-66,56,10,.55],[20,3,-78,70,9,.5],[0,2,-96,100,10,.45]],'#f6e4e0');
  }});

export default {countries:[china,thailand,indonesia]};
