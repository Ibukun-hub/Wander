import {Bag as Bagc,THREE,V,M,B,C,S,L,arch,prism,pyramid,strut,house,massif,dots,sea,rng,lerp,rocks,scatter,ridge,mist,drift,palms,country,lookout} from './kit.js';
const white=()=>M(0xf4f1ea),dk=()=>M(0x4a352a),leaf=(c)=>M(c,{flat:true,rough:1}),foam=()=>M(0xf4fbff,{glow:.4}),snow=()=>M(0xf3f7fb,{rough:.8,glow:.12});
const into=(k,fn,x,y,z)=>{const g=new (k.constructor)();fn(g);for(const [m,l] of g.m)for(const q of l)k.add(q,m,V(x,y,z));};

/* ── plants and animals ── */
function acacia(k,x,y,z,s=1){const t=M(0x6b4f38);strut(k,t,[x,y,z],[x+.4*s,y+2.4*s,z],.34*s);
  strut(k,t,[x+.4*s,y+2.4*s,z],[x-1.2*s,y+4.2*s,z+.2],.2*s);strut(k,t,[x+.4*s,y+2.4*s,z],[x+2*s,y+4.4*s,z-.3],.2*s);
  const a=leaf(0x5d7030),b=leaf(0x72843a);
  for(const [dx,dy,dz,r] of [[-1.4,4.5,.2,1.8],[.4,4.9,0,2.3],[2.1,4.6,-.3,1.7],[.6,4.6,1.1,1.4],[-.2,4.6,-1.2,1.5]])S(k,dx>0?a:b,x+dx*s,y+dy*s,z+dz*s,r*s,.26);}
function acacias(scene,spots,H){const k=new Bagc();for(const [x,z,s=1] of spots)acacia(k,x,H(x,z)-.2,z,s);k.build(scene);}
function quad(k,{x,z,y=0,s=1,body,leg=1.1,len=2,fat=.75,neck=0,head=.45,face=1}){
  const f=face;S(k,body,x,y+(leg+fat*.7)*s,z,fat*s,1,len/(fat*2),1);
  for(const dx of [-.55,.55])for(const dz of [-.3,.3])C(k,body,x+dx*len*.65*s,y+leg*s*.55,z+dz*s,.1*s*fat*1.6,.08*s*fat*1.6,leg*s*1.1,8);
  const hx=x+f*(len*.52+neck*.38)*s,hy=y+(leg+fat+neck*.92)*s;
  if(neck)strut(k,body,[x+f*len*.35*s,y+(leg+fat)*s,z],[hx,hy,z],.34*s*fat);
  S(k,body,hx+f*.12*s,hy,z,head*s,.8,1.25,1);}
function elephant(k,x,z,s=1,face=1){const m=M(0x80776e,{flat:false});quad(k,{x,z,s,body:m,leg:1.5,len:2.9,fat:1.25,head:.85,face});
  const hx=x+face*1.75*s;strut(k,m,[hx+face*.4*s,2.7*s,z],[hx+face*.9*s,1.2*s,z],.34*s);strut(k,m,[hx+face*.9*s,1.2*s,z],[hx+face*1.2*s,.7*s,z],.22*s);
  for(const q of [-1,1]){S(k,m,hx-face*.15*s,2.8*s,z+q*.75*s,.75*s,1.1,.9,.16);strut(k,white(),[hx+face*.4*s,2.2*s,z+q*.3*s],[hx+face*1.2*s,1.7*s,z+q*.4*s],.1*s);}}
function giraffe(k,x,z,s=1,face=1){const m=M(0xc99750),d=M(0x7a4a24);quad(k,{x,z,s,body:m,leg:2.4,len:2,fat:.8,neck:2.9,head:.36,face});
  const r=rng((x*13+z)|0||7);for(let i=0;i<22;i++)S(k,d,x+(r()-.5)*2*s,(2.6+r()*1)*s,z+(r()>.5?.7:-.7)*s*(.9+r()*.12),.17*s,1,1,.3);
  for(const q of [-1,1])C(k,d,x+face*2.1*s,6.55*s,z+q*.14*s,.05*s,.05*s,.4*s,6);}
function herd(k,x,z,n,spread,seed,s=.45){const r=rng(seed),m=M(0x4b4038);for(let i=0;i<n;i++)quad(k,{x:x+(r()-.5)*spread,z:z+(r()-.5)*spread*.35,s:s*(.8+r()*.4),body:m,face:1,neck:.35,head:.42});}
function penguin(k,x,z,s=1,face=0){const bk=M(0x23272d),wh=white(),y=0;S(k,bk,x,y+.55*s,z,.34*s,1.55);S(k,wh,x+face*.1*s,y+.5*s,z+.13*s,.27*s,1.5);S(k,bk,x,y+1.18*s,z,.21*s);S(k,wh,x,y+1.14*s,z+.12*s,.13*s,.7);
  pyramid(k,dk(),x,y+1.13*s,z+.24*s,.1*s,.18*s,.1*s);for(const q of [-1,1]){S(k,bk,x+q*.34*s,y+.6*s,z,.1*s,3,1,1.6);S(k,M(0xd98a78),x+q*.15*s,y+.06,z+.14*s,.11*s,.5,1,1.6);}}
function dhow(k,x,z,s=1){const hull=M(0x7a4b30),sail=M(0xf0e6cf,{side:true,glow:.1});S(k,hull,x,.2,z,.9*s,.6,3,1);C(k,dk(),x,2.6*s,z,.08*s,.1*s,5*s,8);
  const sh=new THREE.Shape([new THREE.Vector2(-2,0),new THREE.Vector2(2.3,.5),new THREE.Vector2(1.7,4.6)]);k.add(new THREE.ShapeGeometry(sh),sail,V(x,.9*s,z+.14),new THREE.Euler(),V(s,s,s));strut(k,dk(),[x-2*s,.9*s,z+.16],[x+1.7*s,5.5*s,z+.16],.1*s);}

/* ── landmarks ── */
function table(k,group,s=1){const o={rock:'#8d8173',green:'#5b6b3a',greenAt:.4,rough:.16,sz:.55};
  massif(group,{x:0,z:-4*s,r:13*s,h:15*s,top:.74,seed:12,...o});massif(group,{x:-14*s,z:-4*s,r:4.6*s,h:14*s,top:.16,seed:13,...o});massif(group,{x:13.5*s,z:-3*s,r:6*s,h:11*s,top:.3,seed:14,...o});
  strut(k,dk(),[8*s,1*s,3*s],[3.4*s,13.4*s,-.6*s],.05);B(k,M(0xb5372c),5.7*s,7.2*s,1.2*s,.9*s,1*s,.7*s);
}
function bokaap(k,s=1){const cols=[0xd9508a,0x2f9e9a,0xeab13a,0x7bb847,0x4f77c9,0xe9703a];
  B(k,M(0xb9aa96),0,.15,2,20*s,.3,5);
  cols.forEach((c,i)=>{const x=(-8.25+i*3.3)*s,h=(3.4+(i%3)*.5)*s,m=M(c,{glow:.1});house(k,{x,z:-.8*s,w:3.15*s,d:4*s,h,rise:0,kind:'flat',wall:m,roof:white(),cols:2});
    if(i%2){prism(k,white(),x,h+.2,1.8*s,1.9*s,.65*s,.25);}B(k,white(),x,.45,1.7*s,2.6*s,.5,.9);for(const q of [-1,1])C(k,white(),x+q*1.2*s,1.5,2.05*s,.06,.06,1.7,8);B(k,m,x,2.45,1.75*s,2.9*s,.14,.9,0,.12);});}
function penguins(k,group){const g=(x,z,r,h)=>massif(group,{x,z,r,h,top:.4,rock:'#a79a8a',rough:.34,seed:(x*7+z)|0});
  g(-7,-2,3.4,5);g(6,-4,4.4,6.4);g(9,2,2.2,3);g(-9,3,1.8,2.4);B(k,M(0xe9d7ac),0,.05,1,15,.1,9);
  const r=rng(9);for(let i=0;i<17;i++)penguin(k,-5+r()*10,-1+r()*6,1.15+r()*.55,r()-.5);}
function mara(k,group){acacia(k,-5,0,-5,1.5);acacia(k,9,0,-9,1.1);elephant(k,-4,0,1.15,1);elephant(k,-8.2,-1.5,.8,1);elephant(k,-1,3,.5,1);
  giraffe(k,6,-2,1.15,-1);giraffe(k,9.5,1,.9,-1);herd(k,3,-14,26,20,5,.5);}
function fort(k,s=1){const w=M(0xd8b58a,{tex:'plaster'}),w2=M(0xb98a64,{tex:'blocks'});
  B(k,w,0,3.2*s,0,13*s,6.4*s,6*s);for(const q of [-1,1]){B(k,w2,q*8*s,3.9*s,1*s,4.4*s,7.8*s,5.6*s,q*.6);B(k,w2,q*8*s,8*s,1*s,4.8*s,.5*s,6*s,q*.6);}
  for(let i=0;i<11;i++)B(k,w,(-5.5+i*1.1)*s,6.8*s,2.9*s,.62*s,.8*s,.4*s);
  B(k,dk(),0,1.8*s,3.02*s,2.4*s,3.6*s,.08);arch(k,w2,0,3.5*s,3.1*s,1.2*s,{th:.55*s,d:.4*s,point:.35});
  for(const x of [-4.4,-2.8,2.8,4.4])B(k,dk(),x*s,3.9*s,3.02*s,.45*s,1*s,.06);
  for(const x of [-4,4])strut(k,dk(),[x*s,.5,4.6*s],[(x+2)*s,.9,4.4*s],.34*s);
  B(k,M(0x7a4b30),0,8.3*s,-.5,3*s,1.6*s,2*s);pyramid(k,M(0x8a4a30),0,9.1*s,-.5,3.8*s,1.4*s,2.8*s);}
function kenyaMt(k,group,s=1){const o={rock:'#5c5652',rough:.5,sz:.65};
  massif(group,{x:0,z:-8*s,r:17*s,h:13*s,top:.22,green:'#3f5c30',greenAt:.2,cap:'#eef4fa',capAt:.93,seed:44,...o});
  massif(group,{x:-1*s,z:-8*s,r:6.5*s,h:23*s,top:.07,cap:'#eef4fa',capAt:.8,seed:45,...o});massif(group,{x:3.6*s,z:-7*s,r:4.6*s,h:20*s,top:.05,cap:'#eef4fa',capAt:.84,seed:46,...o});
  const r=rng(3),g=leaf(0x4f7a52);for(let i=0;i<14;i++){const x=(-11+r()*22)*s,z=(3+r()*4)*s,h=(1+r()*1.4)*s;C(k,M(0x7a6248),x,h/2,z,.17*s,.26*s,h,8);for(let j=0;j<7;j++){const a=j/7*6.283;S(k,g,x+Math.cos(a)*.34*s,h+.15,z+Math.sin(a)*.34*s,.26*s,2,1,1);}S(k,g,x,h+.4*s,z,.3*s,1.5);}}
function kili(k,group,s=1){const o={rough:.12,sz:.6};
  massif(group,{x:0,z:-10*s,r:19*s,h:18*s,top:.34,rock:'#5f5148',green:'#3d5a2e',greenAt:.12,cap:'#f4f8fc',capAt:.82,seed:61,...o});
  massif(group,{x:15*s,z:-8*s,r:7*s,h:12*s,top:.08,rock:'#54463f',rough:.4,seed:62});
  for(let i=0;i<11;i++)S(k,snow(),(-5.4+i*1.08)*s,(15.9+Math.sin(i*1.7)*.18)*s,(-6+Math.cos(i*2)*.4)*s,.9*s,.3);
  acacia(k,-10*s,0,5*s,1.25*s);acacia(k,8*s,0,6*s,.9*s);elephant(k,-2*s,6*s,.8*s,-1);elephant(k,1.8*s,5*s,.55*s,-1);
}
function stonetown(k,group,s=1){const w=M(0xf4f1ea,{glow:.28}),w2=M(0xe6d6b8,{glow:.25}),wood=M(0x6b3f2a,{tex:'wood'}),rf=M(0xb5603a,{tex:'tiles'});
  B(k,M(0xe9d7ac),0,.1,4,22*s,.2,7);
  [[-8,6.4,w],[-3.2,8,w2],[2,5.6,w],[7,7.2,w2]].forEach(([x,h,m],i)=>{house(k,{x:x*s,z:-1.5*s,w:4.7*s,d:5*s,h:h*s,rise:i%2?1.3*s:0,kind:i%2?'hip':'flat',wall:m,roof:i%2?rf:white(),floors:3,cols:3,shutter:wood});
    if(i%2===0){B(k,wood,x*s,h*.36*s,1.35*s,4.2*s,.18,1.1*s);for(let j=0;j<8;j++)B(k,wood,(x-1.9+j*.55)*s,h*.36*s+.55,1.85*s,.09,1,.09);B(k,wood,x*s,h*.36*s+1.1,1.85*s,4.2*s,.1,.1);}
    arch(k,wood,x*s,1.7*s,1.04*s,.5*s,{th:.3*s,d:.2});});
  into(k,g=>{dhow(g,-4*s,0,.9*s);dhow(g,6*s,1.5,.6*s);},0,0,9*s);}
function serengeti(k,group){const o={rock:'#8d7864',rough:.3,seg:40};
  massif(group,{x:-1,z:-2,r:4.2,h:6.4,top:.5,seed:71,...o});massif(group,{x:4,z:-1,r:2.6,h:4.4,top:.4,seed:72,...o});massif(group,{x:-5.6,z:0,r:2,h:3,top:.45,seed:73,...o});
  acacia(k,7.5,0,-5,1.3);const lion=M(0xe0b062,{glow:.12}),mane=M(0x8a4a22);
  quad(k,{x:-1.4,z:-.8,y:4.2,s:.9,body:lion,leg:.5,len:2,fat:.55,head:.5,face:1});S(k,mane,-.25,5.7,-.8,.72,1,.75,1);S(k,lion,.02,5.68,-.75,.42,.9,1.2,1);
  giraffe(k,-9,1,.85,1);herd(k,2,7,16,17,9,.5);herd(k,-10,-10,20,14,11,.5);}
function koutoubia(k,s=1){const st=M(0xd89a6e,{glow:.2}),tr=M(0x3f8f86),dkm=M(0x4a2d22),gold=M(0xe0b448,{metal:.75,rough:.3,glow:.2});
  B(k,st,0,8*s,0,5*s,16*s,5*s);
  for(const y of [5,9.4]){for(const x of [-1.2,1.2]){B(k,dkm,x*s,y*s,2.53*s,.8*s,1.8*s,.06);arch(k,st,x*s,(y+.9)*s,2.55*s,.42*s,{th:.28*s,d:.18,point:.5});}}
  B(k,dkm,0,12.8*s,2.53*s,1.3*s,1.8*s,.06);arch(k,st,0,13.7*s,2.55*s,.68*s,{th:.34*s,d:.18,point:.5});
  B(k,tr,0,15.2*s,0,5.15*s,.9*s,5.15*s);for(let i=0;i<7;i++)for(const q of [-1,1]){pyramid(k,st,(-2.1+i*.7)*s,16*s,q*2.3*s,.5*s,.6*s,.4*s);pyramid(k,st,q*2.3*s,16*s,(-2.1+i*.7)*s,.4*s,.6*s,.5*s);}
  B(k,st,0,17.6*s,0,2.4*s,3.2*s,2.4*s);S(k,st,0,19.2*s,0,1.15*s,1,1,1,true);C(k,gold,0,21.2*s,0,.05*s,.05*s,2.2*s,6);
  for(const [y,r] of [[20.6,.42],[21.3,.3],[21.85,.2]])S(k,gold,0,y*s,0,r*s);
  const hall=M(0xc88c66,{glow:.18}),green=M(0x4d7a5a,{tex:'tiles'});
  B(k,hall,9*s,2.4*s,-1*s,13*s,4.8*s,4.4*s);for(let i=0;i<5;i++){prism(k,green,(4+i*2.5)*s,4.8*s,-1*s,2.5*s,1.2*s,4.6*s);arch(k,st,(4+i*2.5)*s,1.9*s,1.25*s,.75*s,{th:.28*s,d:.2,point:.6});B(k,dkm,(4+i*2.5)*s,1*s,1.22*s,1.4*s,2*s,.05);}}
function chefchaouen(k,s=1){const blues=[0x5b8fd6,0x86b4e8,0x3f6fb8,0xbfd8f2,0x6ea0de],pots=[0xc05a34,0x2f7d5a,0xd9a441];
  const h=(x,y,z,w,hh,i)=>house(k,{x:x*s,y:y*s,z:z*s,w:w*s,d:3.4*s,h:hh*s,rise:0,kind:'flat',wall:M(blues[i%5],{glow:.12}),roof:white(),cols:2,trim:M(0xeaf2fc),glass:M(0x1d3a66)});
  h(-6.6,0,-1,4.2,5.4,0);h(6.4,0,-1.5,4.6,6.2,2);h(-2.6,0,-5,4,6.6,1);h(2.4,0,-5.4,4.4,5.2,4);h(-7,5.4,-3.4,3.8,3.4,3);h(7,6.2,-4,4,3,1);h(0,5.2,-8,4.4,4.6,0);
  for(let i=0;i<9;i++){const y=(i*.34+.17)*s;B(k,M(i%2?0x9cc0ec:0x739fdc,{glow:.1}),0,y,(3.4-i*.8)*s,4.4*s,.34*s,.82*s);}
  arch(k,M(0xbfd8f2,{glow:.1}),0,5.4*s,-2.6*s,2.2*s,{th:.5*s,d:.6*s});
  for(let i=0;i<22;i++){const x=(i%2?-1:1)*(2.5+(i%3)*.5),y=(i%5)*.5+.3,z=2.6-(i%7)*.7;C(k,M(pots[i%3]),x*s,y*s,z*s,.24*s,.16*s,.36*s,10);S(k,leaf(i%4?0x4f8a4a:0xd04a6a),x*s,(y+.34)*s,z*s,.27*s);}}
function ait(k,s=1){const m=M(0xc07a4e,{tex:'plaster'}),m2=M(0xa8623c,{tex:'plaster'}),slit=M(0x4a2a1c);
  const tower=(x,y,z,w,h)=>{B(k,m,x*s,(y+h/2)*s,z*s,w*s,h*s,w*s);B(k,m2,x*s,(y+h)*s,z*s,(w+.3)*s,.5*s,(w+.3)*s);
    for(const a of [-1,1])for(const b of [-1,1])pyramid(k,m2,(x+a*w*.4)*s,(y+h+.25)*s,(z+b*w*.4)*s,.6*s,.9*s,.6*s);
    for(const dx of [-.22,.22])for(const f of [.45,.68])B(k,slit,(x+dx*w)*s,(y+h*f)*s,(z+w/2+.03)*s,.28*s,.8*s,.06);
    for(let i=0;i<5;i++)pyramid(k,slit,(x-w*.32+i*w*.16)*s,(y+h*.84)*s,(z+w/2+.02)*s,.3*s,.4*s,.04);};
  [[-9,0,1,3.4,7],[-5,0,3,3,4.6],[-4,1,-3,3.6,9],[.5,2,-6,4,11],[5,1,-3,3.4,9.4],[8.8,0,1,3.2,6.4],[2,0,2,5,4.4],[-1.4,0,1,2.8,3.4],[-7,2,-5,3,7],[7,2,-7,3,7.6]].forEach(([x,y,z,w,h])=>tower(x,y,z,w,h));
  for(let x=-10.5;x<=10.5;x+=1)B(k,m,x*s,1.1*s,5*s,1.02*s,2.2*s,.7*s);arch(k,m2,0,1.6*s,5.4*s,1*s,{th:.45*s,d:.3,point:.4});B(k,slit,0,.9*s,5.38*s,1.9*s,1.8*s,.05);}
const G=(fn)=>(k,group)=>fn(k,group);

/* shared savanna scenery */
const grassTufts=(scene,H,free,seed,colors,n=2600)=>dots(scene,{n,area:[-34,34,-38,24],height:H,allow:free,colors,size:.15,seed});
const farHills=(scene,list)=>{for(const [x,z,r,h,seed,rock,green,top=.5] of list)massif(scene,{x,z,r,h,top,rock,green,greenAt:.3,seed});};

/* ═══ SOUTH AFRICA: bright ocean light at the tip of the continent ═══ */
const southafrica=country({id:'southafrica',name:'South Africa',veil:'#d3ecf6',line:'A flat-topped mountain, painted streets and two oceans nearby.',
  env:{top:'#1f6fc4',mid:'#9fd0ef',fog:'#d3e6ee',density:.0036,sunColor:'#fff3d8',sun:2.6,hemiSky:'#d6ecff',hemiGround:'#7a6b4a',hemi:1.2,cloud:.35},
  arrive:'sweepR',
  ground:{seed:63,a:'#6d7a3e',b:'#b3a45e',path:'#d8c7a0',roll:4,paint:(x,z,y,c,t)=>{c.lerp(t.set('#e7d3a2'),THREE.MathUtils.smoothstep(x,22,34)*THREE.MathUtils.smoothstep(z,-60,-30));}},
  pools:[{x:56,z:-34,rx:24,rz:52,color:'#1b7f99',y:-.5,rough:1.7},{x:0,z:-130,rx:130,rz:34,color:'#1a6a90',y:-.6,rough:1.5}],
  landmarks:[
   {id:'bokaap',at:[-23,-19],h:7,dist:22,name:'Bo-Kaap',local:'Bo-Kaap',area:'Cape Town',base:'Cape Town',
    line:'Steep streets of brightly painted houses below Signal Hill, home to the Cape Malay community.',
    do:['Walk the cobbled streets with a local guide','Visit the Bo-Kaap Museum','Taste Cape Malay cooking'],
    info:[['Getting there','A short walk or drive from the city centre'],['Entry','Streets are free. The museum charges'],['Go','Morning light on the facades'],['Know','People live here. Ask before photographing them']],
    build:(k)=>bokaap(k,1)},
   {id:'tablemountain',at:[1,-56],h:19,rad:2,dist:42,name:'Table Mountain',local:'Table Mountain',area:'Cape Town',base:'Cape Town',
    line:'A sandstone wall with a level summit, often wearing a cloud like a tablecloth.',
    do:['Ride the rotating cableway to the top','Walk the summit paths to the viewpoints','Hike Platteklip Gorge with proper preparation'],
    info:[['Getting there','Drive or bus to the lower cableway station'],['Entry','Cableway ticketed'],['Weather','The cableway closes in strong wind. Check on the day'],['Go','A clear, calm morning']],
    build:G((k,g)=>table(k,g,1))},
   {id:'boulders',at:[24,-21],h:6,dist:18,camY:3.2,closeY:2.4,closeK:.62,name:'Boulders Beach penguins',local:'Boulders Beach',area:'Simon’s Town, Cape Peninsula',base:'Cape Town',
    line:'A colony of African penguins living among rounded granite boulders and calm, clear water.',
    do:['Watch the penguins from the boardwalks','Swim at the neighbouring cove','Continue down the peninsula to Cape Point'],
    info:[['Getting there','About an hour’s drive from central Cape Town'],['Entry','Conservation fee payable'],['Care','The species is endangered. Never touch or feed them'],['Go','Early, before the crowds']],
    build:G((k,g)=>penguins(k,g))}],
  scenery({scene,H,free}){
    rocks(scene,scatter(80,[-30,40,-44,18],free,161,[.3,1.5]),H,{color:0xc4b6a2});
    grassTufts(scene,H,free,162,['#8a9440','#b9a350','#6d7c34'],2000);
    dots(scene,{n:700,area:[-30,24,-34,22],height:H,allow:free,colors:['#e8639a','#f2b13a','#f4f0e2','#9a6fc4'],size:.12,seed:163});
    palms(scene,[[-36,-4,1],[-33,10,.9],[34,6,1],[31,-40,1.1],[-40,-30,1]],H,164);
    mist(scene,[[-4,19.6,-55,20,4.5,.75],[6,19.2,-54,18,3.6,.6],[0,20.6,-62,34,5,.5]],'#ffffff');
    farHills(scene,[[-58,-58,22,24,165,'#8a7f70','#5b6b3a',.3],[-80,-10,26,18,166,'#8a7f70','#5b6b3a',.4]]);
    ridge(scene,{z:-240,h:30,color:'#7f9fb4',seed:167,width:800});
  }});

/* ═══ KENYA: gold grass, flat-topped acacias, a wide sky ═══ */
const kenya=country({id:'kenya',name:'Kenya',veil:'#f6dcb4',line:'Gold grass to the horizon, and something moving in it.',
  env:{top:'#4a78b4',mid:'#f0c9a0',fog:'#f2cf9e',density:.0045,sunColor:'#ffc473',sun:2.9,sunDir:[-.65,.12,-.65],lightDir:[-.6,.45,.6],hemiSky:'#e6e2ff',hemiGround:'#8a6a34',hemi:1.15,cloud:.35},
  arrive:'low',
  ground:{seed:71,a:'#b2923f',b:'#d3b256',path:'#b9824f',roll:2.6},
  pools:[{x:-46,z:6,rx:9,rz:7,color:'#4a6a62',y:-.4}],
  landmarks:[
   {id:'mara',at:[-24,-21],h:8,dist:23,name:'Maasai Mara',local:'Maasai Mara',area:'Narok County',base:'Nairobi',
    line:'Open plains where elephants, giraffes and big cats move between lone acacia trees.',
    do:['Go on guided game drives at dawn and dusk','Float over the plains in a hot-air balloon','Visit a Maasai community with a responsible guide'],
    info:[['Getting there','Road or a short flight from Nairobi'],['Entry','Daily park or conservancy fees'],['Migration','Wildebeest are usually here about July to October'],['Care','Stay in the vehicle and keep your distance']],
    build:G((k,g)=>mara(k,g))},
   {id:'mountkenya',at:[1,-58],h:22,rad:2,dist:44,name:'Mount Kenya',local:'Kirinyaga',area:'Central Kenya',base:'Nanyuki',
    line:'Jagged rock peaks and small glaciers rising from forest on the equator.',
    do:['Trek to Point Lenana with a guide','Walk the moorland among giant groundsels','Stay at the forest edge and watch for wildlife'],
    info:[['Getting there','About half a day by road from Nairobi'],['Entry','National park fees'],['Altitude','Allow days to acclimatise'],['Go','The drier months, often January to February and July to October']],
    build:G((k,g)=>kenyaMt(k,g,1))},
   {id:'fortjesus',at:[25,-22],h:10,name:'Fort Jesus',local:'Fort Jesus',area:'Mombasa Old Town',base:'Mombasa',
    line:'A coral-stone fort built by the Portuguese in the 1590s to guard Mombasa’s old harbour.',
    do:['Explore the ramparts and museum','Walk the lanes of Old Town afterwards','Eat Swahili food near the waterfront'],
    info:[['Getting there','In central Mombasa. Fly or take the train from Nairobi'],['Entry','Ticketed'],['Go','Late afternoon, when it is cooler'],['Know','Dress modestly in the Old Town']],
    build:(k)=>fort(k,1)}],
  scenery({scene,H,free}){
    acacias(scene,scatter(34,[-70,70,-90,14],(x,z)=>free(x,z,5)&&Math.abs(x)>11,171,[.8,1.3]),H);
    grassTufts(scene,H,free,172,['#c8a548','#dcc06a','#a8893a','#b99a4a'],3800);
    rocks(scene,scatter(30,[-34,34,-40,18],free,173,[.2,.9]),H,{color:0xa8886a});
    const k=new Bagc();giraffe(k,-46,-46,1,1);giraffe(k,-41,-50,.8,1);herd(k,34,-62,40,34,174,.7);elephant(k,44,-24,1,-1);k.build(scene);
    ridge(scene,{z:-190,h:20,color:'#a8788a',seed:175,width:700});ridge(scene,{z:-280,h:40,color:'#c99aa0',seed:176,width:900});
  }});

/* ═══ TANZANIA: warm haze, a snow summit, an island shore ═══ */
const tanzania=country({id:'tanzania',name:'Tanzania',veil:'#f3dfc4',line:'A snow summit above the plain, and spice air off the coast.',
  env:{top:'#2b5894',mid:'#e3b9a8',fog:'#e9c8b0',density:.0036,sunColor:'#ffbf8a',sun:2.5,sunDir:[.75,.14,-.6],lightDir:[.55,.45,.65],hemiSky:'#dfe2ff',hemiGround:'#76603a',hemi:1.3,cloud:.5},
  arrive:'high',
  ground:{seed:83,a:'#8f8a3c',b:'#bd9c50',path:'#b0714a',roll:3,paint:(x,z,y,c,t)=>{c.lerp(t.set('#e8d2a4'),THREE.MathUtils.smoothstep(x,14,24)*THREE.MathUtils.smoothstep(z,-46,-30));}},
  pools:[{x:48,z:-12,rx:22,rz:30,color:'#1f8e96',y:-.5,rough:1}],
  landmarks:[
   {id:'serengeti',at:[-24,-21],h:8,dist:23,name:'Serengeti',local:'Serengeti',area:'Northern Tanzania',base:'Arusha',
    line:'Granite outcrops stand like islands in the grass, where lions rest and herds pass.',
    do:['Take game drives with a licensed guide','Look for lions on the kopjes','Follow the herds with the season'],
    info:[['Getting there','Road or light aircraft from Arusha'],['Entry','Daily national park fees'],['Season','The migration moves around the ecosystem all year'],['Care','Keep to tracks and stay in the vehicle']],
    build:G((k,g)=>serengeti(k,g))},
   {id:'kilimanjaro',at:[0,-62],h:19,rad:2,dist:47,camY:5,closeY:6,name:'Mount Kilimanjaro',local:'Kilimanjaro',lang:'sw',area:'Kilimanjaro Region',base:'Moshi',
    line:'Africa’s highest mountain, a lone volcano with ice and snow near its summit.',
    do:['Trek one of the guided routes over several days','Walk the lower forest and waterfalls on a day trip','See the peak from Moshi on a clear morning'],
    info:[['Getting there','Fly to Kilimanjaro International Airport'],['Climbing','A licensed guide is required'],['Height','About 5,895 m. Altitude sickness is a real risk'],['Go','The drier months, often January to March and June to October']],
    build:G((k,g)=>kili(k,g,1))},
   {id:'stonetown',at:[25,-22],h:9,name:'Stone Town, Zanzibar',local:'Mji Mkongwe',lang:'sw',area:'Zanzibar',base:'Zanzibar City',
    line:'Coral-stone houses, carved doors and wooden balconies facing a sea of sailing dhows.',
    do:['Get lost in the lanes and find the carved doors','Eat at the evening food market in Forodhani Gardens','Sail on a dhow at sunset'],
    info:[['Getting there','Fly, or take the ferry from Dar es Salaam'],['Entry','The old town is free to walk'],['Know','Dress modestly away from the beach'],['Rules','Check current visitor entry and insurance rules']],
    build:G((k,g)=>stonetown(k,g,1))}],
  scenery({scene,H,free}){
    acacias(scene,scatter(26,[-72,20,-80,14],(x,z)=>free(x,z,5)&&Math.abs(x)>11,181,[.8,1.3]),H);
    palms(scene,[[33,4,1.1],[30,12,.9],[36,-6,1],[31,-36,1.2],[22,-40,1],[40,-42,1]],H,182);
    grassTufts(scene,H,(x,z)=>free(x,z)&&x<14,183,['#bda04c','#9a8c3a','#cfb465'],3000);
    rocks(scene,scatter(30,[-34,20,-40,18],free,184,[.2,1]),H,{color:0xa89078});
    mist(scene,[[-7,8,-50,22,3,.55],[8,6.5,-50,18,2.6,.5],[0,5,-47,30,3,.35]],'#fff4ea');
    const k=new Bagc();dhow(k,44,-18,1.2);dhow(k,52,2,.9);herd(k,-44,-58,36,32,185,.7);k.build(scene);
    ridge(scene,{z:-230,h:22,color:'#9a7488',seed:186,width:760});
  }});

/* ═══ MOROCCO: terracotta, blue lanes and desert-edge light ═══ */
const morocco=country({id:'morocco',name:'Morocco',veil:'#f1cdae',line:'Rose-red walls, a blue town in the hills and the scent of mint.',
  env:{top:'#35619f',mid:'#e6ae8e',fog:'#e8b894',density:.0043,sunColor:'#ffb878',sun:2.6,sunDir:[-.75,.15,-.55],lightDir:[-.5,.5,.65],hemiSky:'#dfe4ff',hemiGround:'#8a5a3a',hemi:1.25,cloud:.25},
  arrive:'crane',
  ground:{seed:97,a:'#b9754a',b:'#cd9058',path:'#e0b98c',rock:'#8a4a34',roll:4.5,paving:0xd9ab80},
  pools:[{x:36,z:-6,rx:7,rz:10,color:'#3a7a78',y:-.4}],
  landmarks:[
   {id:'koutoubia',at:[-25,-23],h:21,dist:34,name:'Koutoubia Mosque',local:'الكتبية',lang:'ar',area:'Marrakech',base:'Marrakech',
    line:'A 12th-century minaret in warm stone that still sets the height of the old city.',
    do:['See the minaret from the surrounding gardens','Walk on to Jemaa el-Fnaa square at dusk','Browse the souks of the medina'],
    info:[['Getting there','Beside Jemaa el-Fnaa in central Marrakech'],['Entry','Non-Muslims may not enter the mosque. Gardens are open'],['Go','Sunset, when the stone glows'],['Know','Dress modestly']],
    build:(k)=>into(k,g=>koutoubia(g,1),-3,0,0)},
   {id:'chefchaouen',at:[1,-45],h:11,dist:25,name:'Chefchaouen',local:'شفشاون',lang:'ar',area:'Rif Mountains',base:'Chefchaouen',
    line:'A hill town washed in shades of blue, with stepped lanes and flower pots on the walls.',
    do:['Wander the blue lanes of the medina','Hike up to the Spanish Mosque viewpoint','Visit the kasbah on the main square'],
    info:[['Getting there','By road from Tangier or Fez'],['Entry','The town is free to walk'],['Go','Early morning, before day visitors'],['Know','Ask before photographing people']],
    build:(k)=>chefchaouen(k,1)},
   {id:'aitbenhaddou',at:[26,-22],h:13,dist:27,name:'Aït Benhaddou',local:'ⴰⵢⵜ ⴱⵏⵃⴷⴷⵓ',lang:'ber',area:'Near Ouarzazate',base:'Ouarzazate',
    line:'A fortified earthen village of towers and granaries stacked on a slope by the old caravan route.',
    do:['Climb through the lanes to the granary at the top','Cross the riverbed for the full view','Continue to the studios and kasbahs of Ouarzazate'],
    info:[['Getting there','Over the High Atlas by road from Marrakech'],['Entry','Free to walk. Some houses ask a small fee'],['Go','Late afternoon'],['Know','Steep, uneven steps and strong sun']],
    build:(k)=>ait(k,1)}],
  scenery({scene,H,free}){
    palms(scene,scatter(34,[-46,46,-48,18],(x,z)=>free(x,z,3)&&Math.abs(x)>10,191,[.7,1.15]),H,192);
    rocks(scene,scatter(90,[-36,36,-48,20],free,193,[.3,1.4]),H,{color:0xb06a48});
    dots(scene,{n:700,area:[-30,30,-34,22],height:H,allow:free,colors:['#7a8040','#9a9048','#c8603a'],size:.16,seed:194});
    for(const [x,z,r,h,s] of [[-60,-100,34,26,1],[6,-126,44,34,2],[70,-96,34,28,3],[-90,-40,28,20,4],[92,-36,28,22,5]])massif(scene,{x,z,r,h,top:.2,rock:'#a8603f',green:'#7a7a40',greenAt:.5,cap:'#f4ece6',capAt:h>25?.84:1.2,seed:s+190});
    ridge(scene,{z:-230,h:70,color:'#b8879a',seed:196,width:800});
    drift(scene,{count:120,area:[-22,22,-28,18,9],color:0xffe3c0,size:.05,fall:.08,wind:.6});
  }});

const countries=[southafrica,kenya,tanzania,morocco];
const vignettes={
  southafrica:{tint:'#8a8a48',sign:17,vignette:(k,{group})=>{table(k,group,.62);into(k,g=>bokaap(g,.48),0,0,4);}},
  kenya:{tint:'#c8a348',sign:14,vignette:(k,{group})=>{acacia(k,-6,0,-3,1.7);acacia(k,7,0,-6,1.2);elephant(k,-1,2,1.2,1);giraffe(k,5,0,1.1,-1);}},
  tanzania:{tint:'#a89444',sign:17,vignette:(k,{group})=>{kili(k,group,.6);}},
  morocco:{tint:'#c07a4c',sign:19,vignette:(k)=>{into(k,g=>koutoubia(g,.78),-4,0,-2);into(k,g=>ait(g,.45),4,0,3);}},
};
export default {countries,lookout:lookout({id:'south',veil:'#f2d9b6',
  env:{top:'#3f6db0',mid:'#e8c4a0',fog:'#efd0aa',density:.0041,sunColor:'#ffc884',sun:2.7,hemiSky:'#e2e4ff',hemiGround:'#7a6034',hemi:1.2,cloud:.4},
  ground:{seed:9,a:'#a38c3e',b:'#c4a652',path:'#d2ac7c',roll:4},
  countries:countries.map(c=>({id:c.id,...vignettes[c.id]})),
  scenery({scene,H,free}){
    acacias(scene,scatter(40,[-90,90,-110,10],(x,z)=>free(x,z)&&(Math.abs(x)>32||z<-74),197,[.9,1.5]),H);
    dots(scene,{n:2600,area:[-40,40,-40,24],height:H,allow:free,colors:['#c8a548','#dcc06a','#9a8a38'],size:.16,seed:198});
    rocks(scene,scatter(40,[-40,40,-30,22],free,199,[.3,1.2]),H,{color:0xb0926c});
    sea(scene,-1.6,-118,'#2a7f9c');
    ridge(scene,{z:-290,h:44,color:'#a98a9a',seed:200,width:900});
  }})};
