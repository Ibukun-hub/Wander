import {THREE,V,Bag,M,B,C,S,L,arch,prism,pyramid,strut,house,massif,dots,rng,lerp,rocks,scatter,ridge,mist,drift,trees,conifers,country,lookout} from './kit.js';
const into=(k,fn,x,y,z)=>{const g=new Bag();fn(g);for(const [m,l] of g.m)for(const q of l)k.add(q,m,V(x,y,z));};
const white=()=>M(0xf2eee4,{glow:.12}),slit=()=>M(0x2a2f3a),leaf=(c)=>M(c,{flat:true,rough:1}),lit=()=>M(0xffd28a,{glow:.8});
const cypress=(k,x,z,h=5)=>{S(k,leaf(0x2f4a2c),x,h*.5,z,h*.1,5);C(k,M(0x5a4030),x,.2,z,.1,.14,.5,8);};
const cyps=(scene,spots,H)=>{const k=new Bag();for(const [x,z,s=1] of spots)into(k,g=>cypress(g,0,0,5*s),x,H(x,z)-.2,z);k.build(scene);};
// a glazed bay: pointed or round arched opening, flat against a wall
function win(k,wall,x,y,z,w,h,{point=.5,glass=slit()}={}){B(k,glass,x,y+h/2,z,w,h,.06);arch(k,wall,x,y+h,z+.05,w/2,{th:w*.22,d:.16,n:7,point});S(k,glass,x,y+h,z,w/2,1+point,1,.08,true);}

/* ── France ── */
function eiffel(k,s=1){const m=M(0x8a6a4a,{metal:.35,rough:.55,glow:.08});
  const W=y=>y<7?lerp(6.4,3.1,y/7):y<14?lerp(3.1,1.7,(y-7)/7):lerp(1.7,.28,Math.pow((y-14)/16,.65));
  const ys=[0,2.4,4.8,7,9.2,11.6,14,16.5,19,21.5,24,26.5,30];
  for(let i=0;i<ys.length-1;i++){const a=ys[i],b=ys[i+1],wa=W(a),wb=W(b),th=a<7?.55:a<14?.36:.2;
    for(const sx of [-1,1])for(const sz of [-1,1])strut(k,m,[sx*wa*s,a*s,sz*wa*s],[sx*wb*s,b*s,sz*wb*s],th*s);
    for(const f of [-1,1]){strut(k,m,[-wa*s,a*s,f*wa*s],[wb*s,b*s,f*wb*s],.1*s);strut(k,m,[wa*s,a*s,f*wa*s],[-wb*s,b*s,f*wb*s],.1*s);
      strut(k,m,[f*wa*s,a*s,-wa*s],[f*wb*s,b*s,wb*s],.1*s);strut(k,m,[f*wa*s,a*s,wa*s],[f*wb*s,b*s,-wb*s],.1*s);}}
  for(const [y,t] of [[7,.7],[14,.55],[24.5,.4]]){const w=W(y)+.55;B(k,m,0,y*s,0,w*2*s,t*s,w*2*s);}
  for(const f of [-1,1]){arch(k,m,0,1.4*s,f*5.2*s,3.6*s,{th:.4*s,d:.3*s,n:15});}
  C(k,m,0,31.4*s,0,.06*s,.12*s,2.8*s,8);S(k,lit(),0,30.2*s,0,.3*s);}
function michel(k,group,s=1){massif(group,{x:0,z:-3*s,r:11*s,h:8*s,top:.42,rock:'#8d8576',green:'#5f7040',greenAt:.4,rough:.25,seed:201});
  const w=M(0xe2d6ba,{glow:.14}),rf=M(0x6a7886,{tex:'tiles'});
  for(let i=0;i<22;i++){const a=i/22*6.283,x=Math.cos(a)*10.4*s,z=-3*s+Math.sin(a)*10.4*s;B(k,w,x,.8*s,z,3.1*s,2*s,.7*s,-a+1.5708);if(i%4===0){C(k,w,x,1.3*s,z,1*s,1.1*s,3*s,12);C(k,rf,x,3.4*s,z,.05,1.25*s,1.3*s,12);}}
  const r=rng(202);for(let i=0;i<20;i++){const a=.2+i/20*2.7,rad=(6.5+(i%2)*1.1)*s,x=Math.cos(a)*rad,z=-3*s+Math.sin(a)*rad*.9;
    house(k,{x,y:(3+(i%2)*.4+r())*s,z,w:2*s,d:2*s,h:(2.2+r())*s,rise:1.1*s,ry:Math.atan2(x,z+3*s),wall:w,roof:rf,cols:2,door:false});}
  B(k,w,0,9.8*s,-3*s,7.6*s,4.4*s,5.6*s);B(k,w,-.4*s,13.6*s,-3.2*s,6.4*s,3.4*s,3.4*s);prism(k,rf,-.4*s,15.3*s,-3.2*s,3.8*s,1.9*s,6.8*s,Math.PI/2);
  for(let i=0;i<6;i++){win(k,w,(-3+i*1.2)*s,9*s,-.17*s,.5*s,1.6*s);B(k,w,(-3.5+i*1.4)*s,9.4*s,0,.35*s,5*s,.5*s);}
  B(k,w,2.4*s,16.4*s,-3.2*s,2*s,4*s,2*s);pyramid(k,rf,2.4*s,18.4*s,-3.2*s,2.3*s,5.4*s,2.3*s);C(k,M(0xe6bd55,{metal:.7,glow:.35}),2.4*s,24.8*s,-3.2*s,.05*s,.05*s,2*s,6);S(k,M(0xe6bd55,{metal:.7,glow:.35}),2.4*s,25.9*s,-3.2*s,.24*s,1.6);}
function gordes(k,group,s=1){const o={rock:'#a8957a',green:'#6a7440',greenAt:.4,rough:.2,sz:.7};massif(group,{x:0,z:-4*s,r:11*s,h:6.5*s,top:.55,seed:203,...o});
  const w=M(0xe6caa0,{glow:.12}),w2=M(0xd4b48a,{glow:.12}),rf=M(0xb5603a,{tex:'tiles'}),r=rng(204);
  [[-6,2.2,2],[-2.5,2,2.8],[1.6,2.1,2.2],[5.4,2.3,1.6],[-4.4,4.4,-2],[-.6,4.6,-1],[3.4,4.4,-1.6],[-2,4.6,-5],[2,4.6,-5.6]].forEach(([x,y,z],i)=>house(k,{x:x*s,y:y*s,z:z*s,w:(3+r())*s,d:3*s,h:(2.6+r()*1.4)*s,rise:1*s,wall:i%2?w:w2,roof:rf,cols:2,shutter:M(0x8aa0b8)}));
  B(k,w,.4*s,9.6*s,-4*s,3*s,6*s,3*s);pyramid(k,rf,.4*s,12.6*s,-4*s,3.4*s,2*s,3.4*s);
  // lavender in rows at the foot of the village
  const lv=leaf(0x8668c2),lv2=leaf(0x9c80d6);for(let i=-8;i<=8;i++)for(let j=0;j<9;j++)S(k,(i+j)%3?lv:lv2,(i*1.15+j*.02*i)*s,.3*s,(4.6+j*.62)*s,.42*s,.85);}

/* ── Italy ── */
function colosseum(k,s=1){const w=M(0xe6c99c,{glow:.2}),dk=M(0x7a5c46),N=30,rx=11,rz=8;
  for(let i=0;i<N;i++){const a=i/N*6.283,x=Math.cos(a)*rx,z=Math.sin(a)*rz,ry=Math.atan2(x/(rx*rx),z/(rz*rz));
    const broken=Math.sin(a)>.35&&Math.cos(a)>-.35,tiers=broken?2:4;
    into(k,g=>{for(let t=0;t<tiers;t++){const y=t*2.6*s;if(t<3){for(const q of [-1,1])B(g,w,q*.82*s,y+1.1*s,0,.55*s,2.2*s,.9*s);arch(g,w,0,y+1.4*s,0,.55*s,{th:.4*s,d:.9*s,n:7});B(g,dk,0,y+.9*s,-.55*s,1.1*s,1.8*s,.1);B(g,w,0,y+2.4*s,0,2.2*s,.4*s,1.05*s);}
      else{B(g,w,0,y+1*s,0,2.2*s,2*s,.8*s);B(g,dk,0,y+1.1*s,.42*s,.5*s,.7*s,.05);}}
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0));for(const l of g.m.values())for(const geo of l)geo.applyQuaternion(q);},x*s,0,z*s);}}
function duomo(k,s=1){const w=white(),gr=M(0x4d7561),pk=M(0xd69a8c),tile=M(0xb5563a,{tex:'tiles'});
  B(k,w,3*s,3.6*s,0,13*s,7.2*s,6*s);prism(k,tile,3*s,7.2*s,0,6*s,2.2*s,13*s,Math.PI/2);
  for(let i=0;i<6;i++){const x=(-2+i*2)*s;win(k,gr,x,2*s,3.04*s,.7*s,2.2*s);B(k,pk,x+1*s,3.6*s,3.03*s,.18*s,7*s,.06);}
  for(const y of [1,5.8,7])B(k,gr,3*s,y*s,3.03*s,13.1*s,.22*s,.06);
  C(k,w,-3*s,6*s,-1*s,4.6*s,4.8*s,12*s,8);for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;S(k,slit(),(-3+Math.sin(a)*4.4)*s,10.4*s,(-1+Math.cos(a)*4.4)*s,.8*s);}
  L(k,tile,-3*s,12*s,-1*s,[[4.7,0],[4.55,1.6],[3.9,3.6],[2.7,5.2],[1,6.4],[.7,6.6]],8,s);
  for(let i=0;i<8;i++){const a=i/8*6.283,p=(r,y)=>[(-3+Math.sin(a)*r)*s,(12+y)*s,(-1+Math.cos(a)*r)*s];const pts=[[4.75,0],[4.6,1.6],[3.95,3.6],[2.75,5.2],[1,6.45]];for(let j=0;j<4;j++)strut(k,w,p(...pts[j]),p(...pts[j+1]),.24*s);}
  C(k,w,-3*s,19.3*s,-1*s,.8*s,.9*s,1.6*s,8);C(k,w,-3*s,20.7*s,-1*s,.05*s,.9*s,1.4*s,8);S(k,M(0xe6bd55,{metal:.7,glow:.35}),-3*s,21.7*s,-1*s,.36*s);
  const tx=11.6;B(k,w,tx*s,9*s,1*s,3*s,18*s,3*s);for(const y of [3.4,7.2,11,14.8,17.9])B(k,y%2>1?pk:gr,tx*s,y*s,1*s,3.2*s,.35*s,3.2*s);for(const y of [8.2,12,15.4])for(const q of [-.55,.55])win(k,gr,(tx+q)*s,y*s,2.53*s,.55*s,1.6*s);}
function venice(k,group,s=1){const cols=[0xd9825a,0xe9c07a,0xc8584a,0xf0dcb8,0xd89a6a],r=rng(211);
  [-8.4,-4.2,0,4.2,8.4].forEach((x,i)=>{const h=(6+r()*2.4)*s,m=M(cols[i],{glow:.1});B(k,m,x*s,h/2,-3*s,4.05*s,h,3*s);prism(k,M(0xa8503a,{tex:'tiles'}),x*s,h,-3*s,3.2*s,1*s,4.2*s,Math.PI/2);
    B(k,white(),x*s,.35*s,-1.45*s,4.1*s,.7*s,.1);for(let f=0;f<3;f++)for(const q of [-1.1,0,1.1]){if(f===0&&q)continue;win(k,white(),(x+q)*s,(1+f*1.9)*s,-1.46*s,.55*s,.9*s,{point:.7,glass:(i+f)%4===0&&!q?lit():slit()});}});
  // bridge, gondolas and mooring poles on the canal
  const st=white();for(let i=0;i<9;i++){const t=(i-4)/4;B(k,st,t*5*s,(2.3-t*t*1.6)*s,4*s,1.32*s,.5*s,1.8*s,0,0,-t*.5);B(k,st,t*5*s,(3.4-t*t*1.6)*s,4.85*s,1.32*s,.14*s,.14*s,0,0,-t*.5);C(k,st,t*5*s,(2.9-t*t*1.6)*s,4.85*s,.07,.07,1,8);}
  for(const q of [-1,1])B(k,st,q*6*s,.45*s,4*s,2*s,1.2*s,1.9*s);
  const bk=M(0x17181d,{rough:.35});for(const [x,z] of [[-8,8],[6,10]]){S(k,bk,x*s,.1,z*s,.55*s,.55,4.6,1);strut(k,bk,[(x+2.1)*s,.3,z*s],[(x+3)*s,1.5,z*s],.16);strut(k,bk,[(x-2.1)*s,.3,z*s],[(x-2.8)*s,1.1,z*s],.14);B(k,M(0x9a2a2a),(x-.4)*s,.5,z*s,1.1,.2,.55);}
  for(const x of [-10,-3,2.5,10]){C(k,M(0x8a5a3a),x*s,1.1*s,1*s,.12,.12,3*s,10);C(k,M(0xc0392b),x*s,2.2*s,1*s,.14,.14,.4*s,10);}}

/* ── Spain ── */
function sagrada(k,s=1){const m=M(0xc9a276,{tex:'stone',glow:.08}),d=M(0x7a5a40);
  const spire=(x,z,h,rad)=>{L(k,m,x*s,0,z*s,[[rad,0],[rad*.92,h*.4],[rad*.7,h*.7],[rad*.36,h*.92],[.08,h]],14,s);
    for(let y=h*.34;y<h*.86;y+=1)B(k,d,x*s,y*s,(z+rad*(y<h*.7?.82:.55))*s,rad*.55*s,.4*s,.1*s);
    S(k,M(0xd8452f,{glow:.35}),x*s,(h+.2)*s,z*s,.34*s);pyramid(k,M(0xf0c850,{glow:.4}),x*s,(h+.45)*s,z*s,.4*s,.7*s,.4*s);};
  for(const [x,h] of [[-5.4,19],[-2.5,23],[2.5,23],[5.4,19]])spire(x,1.4,h,1.25);
  spire(0,-2.6,28,2.2);for(const [x,h] of [[-4.2,18],[4.2,18]])spire(x,-3.6,h,1.1);
  B(k,m,0,5*s,-1*s,14*s,10*s,5*s);
  for(const [x,w,h] of [[-4.4,1.6,3.6],[0,2.4,5.4],[4.4,1.6,3.6]]){B(k,d,x*s,h*.5*s,1.54*s,w*1.4*s,h*s,.1);arch(k,m,x*s,h*s,2*s,w*.72*s,{th:.55*s,d:1.2*s,point:1.1});S(k,d,x*s,h*s,1.5*s,w*.72*s,2.1,1,.1,true);
    prism(k,m,x*s,(h+w*1.7)*s,1.7*s,w*2.2*s,2*s,.8*s);for(const q of [-1,1])C(k,m,(x+q*w)*s,h*.5*s,2.2*s,.2*s,.34*s,h*s,8);}
  const r=rng(221);for(let i=0;i<60;i++)S(k,m,(-6.6+r()*13.2)*s,(6.5+r()*3.6)*s,1.55*s,(.12+r()*.22)*s,1.6);
  C(k,M(0xe0a52f),9.5*s,9*s,-5*s,.1,.14,18*s,8);strut(k,M(0xe0a52f),[3*s,18*s,-5*s],[12*s,18*s,-5*s],.18);}
function alhambra(k,group,s=1){massif(group,{x:0,z:-4*s,r:13*s,h:6*s,top:.74,rock:'#8a6a4c',green:'#4f6034',greenAt:.2,rough:.2,sz:.55,seed:231});
  const w=M(0xd48a60,{glow:.18}),rf=M(0xa8583a,{tex:'tiles'});
  const tower=(x,y,z,wd,h)=>{B(k,w,x*s,(y+h/2)*s,z*s,wd*s,h*s,wd*s);pyramid(k,rf,x*s,(y+h)*s,z*s,(wd+.5)*s,1.1*s,(wd+.5)*s);for(const q of [-.2,.2]){win(k,w,(x+q*wd)*s,(y+h*.66)*s,(z+wd/2+.03)*s,.5*s,.8*s);}};
  tower(-8,3.6,-3,3.4,7);tower(-4,4,-5,4.2,9);tower(7.6,3.6,-3.4,3,6);
  B(k,w,1.6*s,6.4*s,-4*s,9*s,5*s,4*s);prism(k,rf,1.6*s,8.9*s,-4*s,4.4*s,1.5*s,9.4*s,Math.PI/2);
  for(let i=0;i<7;i++)win(k,w,(-2+i*1.2)*s,6.6*s,-1.97*s,.55*s,1*s);
  for(let x=-9.5;x<=9.5;x+=.9){B(k,w,x*s,4.2*s,.4*s,.9*s,1.6*s,.6*s);B(k,w,x*s,5.2*s,.4*s,.5*s,.45*s,.6*s);}
  for(let i=0;i<26;i++)cypress(k,(-12+i*.97)*s,(3+(i%3)*1.3)*s,(1.8+(i*7%5)*.4)*s);}
function plaza(k,s=1){const br=M(0xd28258,{glow:.18}),w=white(),az=M(0x2f66a8,{glow:.12}),rf=M(0xa8503a,{tex:'tiles'}),N=13,R=15;
  for(let i=0;i<N;i++){const a=(i-(N-1)/2)*.115,x=Math.sin(a)*R,z=R-Math.cos(a)*R-5;
    into(k,g=>{B(g,br,0,3*s,-1.2*s,1.85*s,6*s,2*s);prism(g,rf,0,6*s,-1.2*s,2.2*s,.8*s,1.85*s,Math.PI/2);
      for(const q of [-1,1])C(g,w,q*.7*s,1.3*s,.1*s,.1*s,.12*s,2.6*s,10);arch(g,w,0,2.6*s,.1*s,.65*s,{th:.2*s,d:.3*s});
      win(g,w,0,3.6*s,-.17*s,.7*s,1.2*s,{point:0});B(g,az,0,.45*s,.25*s,1.5*s,.9*s,.4*s);
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-a,0));for(const l of g.m.values())for(const geo of l)geo.applyQuaternion(q);},x*s,0,z*s);}
  for(const q of [-1,1]){const a=q*.77,x=Math.sin(a)*R,z=R-Math.cos(a)*R-5;B(k,br,x*s,7*s,z*s,2.6*s,14*s,2.6*s,-a);B(k,w,x*s,14.2*s,z*s,3*s,.4*s,3*s,-a);C(k,br,x*s,15.4*s,z*s,.8*s,1*s,2*s,8);S(k,az,x*s,16.4*s,z*s,.9*s,1.2,1,1,true);C(k,w,x*s,18*s,z*s,.06,.06,1.4*s,6);}
  const st=white();for(let i=0;i<7;i++){const t=(i-3)/3;B(k,st,t*3*s,(1.1-t*t*.8)*s,4.4*s,1.1*s,.3*s,1.4*s,0,0,-t*.4);B(k,az,t*3*s,(1.8-t*t*.8)*s,5*s,1.1*s,.12*s,.12*s,0,0,-t*.4);}}

/* ── United Kingdom ── */
function bigben(k,s=1){const m=M(0xd1b47c,{tex:'blocks',glow:.08}),rf=M(0x3c4a52,{tex:'tiles'}),gold=M(0xe6bd55,{metal:.7,glow:.4}),face=M(0xfff6dc,{glow:.75}),dk=M(0x23262d);
  const x=-4;B(k,m,x*s,9*s,0,4*s,18*s,4*s);for(let i=0;i<5;i++)for(const q of [-1.6,-.55,.55,1.6])B(k,m,(x+q)*s,9*s,2.05*s,.16*s,18*s,.14*s);
  for(const y of [4,8,12,16])B(k,m,x*s,y*s,0,4.3*s,.28*s,4.3*s);
  B(k,m,x*s,20.2*s,0,4.7*s,4.4*s,4.7*s);C(k,gold,x*s,20.2*s,2.4*s,1.75*s,1.75*s,.1,32,0,Math.PI/2);C(k,face,x*s,20.2*s,2.46*s,1.5*s,1.5*s,.1,32,0,Math.PI/2);
  strut(k,dk,[x*s,20.2*s,2.55*s],[(x+.55)*s,21*s,2.55*s],.12*s);strut(k,dk,[x*s,20.2*s,2.55*s],[(x-.95)*s,20.6*s,2.55*s],.09*s);
  B(k,gold,x*s,22.6*s,0,4.9*s,.3*s,4.9*s);B(k,m,x*s,23.8*s,0,3.8*s,2.2*s,3.8*s);for(const q of [-1,0,1])win(k,m,(x+q*1.1)*s,22.9*s,1.93*s,.6*s,1.3*s);
  pyramid(k,rf,x*s,24.9*s,0,4.3*s,4.4*s,4.3*s);pyramid(k,gold,x*s,28.6*s,0,1.1*s,2.6*s,1.1*s);C(k,gold,x*s,31.6*s,0,.04*s,.04*s,1.4*s,6);
  for(const a of [-1,1])for(const b of [-1,1])pyramid(k,gold,(x+a*2.2)*s,22.6*s,b*2.2*s,.5*s,1.8*s,.5*s);
  B(k,m,5.5*s,3*s,-1*s,15*s,6*s,4*s);prism(k,rf,5.5*s,6*s,-1*s,4*s,1.6*s,15*s,Math.PI/2);
  for(let i=0;i<10;i++){const px=(-1.2+i*1.45)*s;win(k,m,px,1.4*s,1.03*s,.7*s,1.4*s,{glass:i%3?slit():lit()});win(k,m,px,3.8*s,1.03*s,.7*s,1.1*s);B(k,m,px+.72*s,3.6*s,1.1*s,.22*s,7.2*s,.22*s);pyramid(k,m,px+.72*s,7.2*s,1.1*s,.4*s,1.1*s,.4*s);}}
function castle(k,group,s=1){massif(group,{x:0,z:-5*s,r:13*s,h:9*s,top:.62,rock:'#55504c',green:'#4f6a34',greenAt:.38,rough:.4,sz:.7,seed:241});
  const w=M(0x9b948a,{tex:'blocks'}),rf=M(0x44505c,{tex:'tiles'});
  const wall=(x,y,z,wd,h,d)=>{B(k,w,x*s,(y+h/2)*s,z*s,wd*s,h*s,d*s);for(let i=0;i<wd;i+=1.1)B(k,w,(x-wd/2+.4+i)*s,(y+h+.3)*s,(z+d/2-.15)*s,.6*s,.6*s,.3*s);};
  wall(0,6.4,0,15,2.6,1);wall(-3,6.4,-6,8,6,5);wall(4.4,6.4,-5,6,4.4,4);wall(1.6,6.4,-9,4,7.4,4);
  prism(k,rf,-3*s,12.4*s,-6*s,5*s,2.2*s,8*s,Math.PI/2);
  for(const x of [-8,-1,8]){C(k,w,x*s,8.2*s,.3*s,1.5*s,1.6*s,4*s,16);for(let i=0;i<8;i++){const a=i/8*6.283;B(k,w,(x+Math.cos(a)*1.3)*s,10.5*s,(.3+Math.sin(a)*1.3)*s,.5*s,.6*s,.4*s,-a);}}
  for(let i=0;i<7;i++)win(k,w,(-6+i*1)*s,9*s,-3.46*s,.45*s,.9*s,{glass:i%2?lit():slit(),point:0});
  C(k,M(0x555a60),-3*s,15.6*s,-6*s,.04,.06,3*s,6);B(k,M(0x2455a4,{side:true,glow:.2}),-2.2*s,16.5*s,-6*s,1.5*s,.9*s,.04);}
function henge(k,s=1){const st=M(0xc2beb2,{flat:true,glow:.14}),st2=M(0xaaa79e,{flat:true,glow:.14}),r=rng(251),N=18,R=7.4;
  for(let i=0;i<N;i++){const a=i/N*6.283,x=Math.cos(a)*R,z=Math.sin(a)*R,ry=-a+1.5708;if(Math.sin(a)>.8)continue;const h=3.8+r()*.4;
    B(k,i%3?st:st2,x*s,h/2*s,z*s,1.2*s,h*s,.8*s,ry+(r()-.5)*.2,0,(r()-.5)*.05);if(i%6!==2&&i<N-2){const b=a+3.1416/N;B(k,st,Math.cos(b)*R*s,4.2*s,Math.sin(b)*R*s,2.7*s,.6*s,.9*s,-b+1.5708);}}
  for(const [x,z] of [[-2.8,-.6],[0,-3],[2.8,-.6]]){const ry=Math.atan2(-x,-z)+3.1416;for(const q of [-1,1])B(k,st2,(x+q*.75*Math.cos(ry))*s,2.7*s,(z-q*.75*Math.sin(ry))*s,1.05*s,5.4*s,1*s,ry);B(k,st,x*s,5.8*s,z*s,3*s,.8*s,1.2*s,ry);}
  for(let i=0;i<7;i++)B(k,st,(-5+r()*10)*s,.3*s,(2+r()*6)*s,(.8+r()*1.4)*s,(.3+r()*.5)*s,(.6+r())*s,r()*3,(r()-.5)*.3);}
const G=(fn)=>(k,group)=>fn(k,group);

/* ═══ FRANCE: clear gold afternoon, iron lace and lavender ═══ */
const france=country({id:'france',name:'France',veil:'#ece0ee',line:'Iron lace over Paris, a mount in the tide and lavender in the south.',
  env:{top:'#41649f',mid:'#cbbcd8',fog:'#e4d6e0',density:.0036,sunColor:'#ffd6a4',sun:2.6,sunDir:[-.7,.16,-.6],hemiSky:'#e0e4ff',hemiGround:'#58643c',hemi:1.3,cloud:.45},
  arrive:'crane',
  ground:{seed:103,a:'#5f7a3c',b:'#8c9448',path:'#d3c4a4',roll:3,paving:0xd2c3a6},
  pools:[{x:-42,z:-26,rx:16,rz:30,color:'#3f6a80',y:-.5,rough:.7}],
  landmarks:[
   {id:'montsaintmichel',at:[-27,-30],h:21,rad:12,dist:40,name:'Mont Saint-Michel',local:'Le Mont-Saint-Michel',lang:'fr',area:'Normandy',base:'Rennes',
    line:'An abbey stacked on a rock in a wide bay, ringed by walls and some of Europe’s strongest tides.',
    do:['Climb the village street to the abbey','Walk the ramparts to watch the tide','Cross the bay only with a licensed guide'],
    info:[['Getting there','Train to Rennes or Pontorson, then bus'],['Entry','Village free. Abbey ticketed'],['Go','Early or after day visitors leave'],['Safety','The tide comes in fast. Never walk the bay alone']],
    build:G((k,g)=>michel(k,g,1))},
   {id:'eiffel',at:[1,-56],h:33,rad:6,dist:48,camY:8,closeY:9,closeK:.72,fov:56,name:'Eiffel Tower',local:'Tour Eiffel',lang:'fr',area:'Paris',base:'Paris',
    line:'Wrought iron rising in one long curve above the Champ de Mars, built for the 1889 World’s Fair.',
    do:['Go up by lift, or take the stairs to the second floor','Picnic on the Champ de Mars','See it sparkle on the hour after dark'],
    info:[['Getting there','Metro to Bir-Hakeim or Trocadéro'],['Entry','Ticketed. Book ahead'],['Go','Dusk, to see day and night'],['Know','Watch your belongings in the crowds']],
    build:(k)=>eiffel(k,1)},
   {id:'gordes',at:[26,-23],h:14,rad:11,dist:27,name:'Gordes and the Provence lavender',local:'Gordes',lang:'fr',area:'Provence',base:'Avignon',
    line:'A pale stone village stepped up its hill, with the lavender of Provence in rows nearby.',
    do:['Wander the cobbled lanes up to the castle','Visit Sénanque Abbey and its lavender','Browse a Provençal market'],
    info:[['Getting there','Best by car from Avignon'],['Lavender','Usually late June to July'],['Entry','The village is free to walk'],['Go','Morning, for light and parking']],
    build:G((k,g)=>gordes(k,g,1))}],
  scenery({scene,H,free}){
    trees(scene,scatter(50,[-66,66,-64,14],(x,z)=>free(x,z,3)&&Math.abs(x)>14,261,[.8,1.2]),'green',H);
    cyps(scene,[[-9,-30,1.4],[-9,-38,1.5],[11,-34,1.3],[11,-43,1.5],[-9,-22,1.1],[11,-26,1.2]],H);
    dots(scene,{n:1200,area:[-30,30,-34,24],height:H,allow:free,colors:['#9a7ad0','#e9e2f4','#e2566a','#f2d24c'],size:.11,seed:262});
    ridge(scene,{z:-200,h:30,color:'#8a82a8',seed:263,width:760});ridge(scene,{z:-280,h:52,color:'#b0a4c0',seed:264,width:900});
    mist(scene,[[-27,2,-18,22,5,.45],[-34,2,-40,30,7,.4]],'#f2eef8');
  }});

/* ═══ ITALY: honey light, stone, domes and water ═══ */
const italy=country({id:'italy',name:'Italy',veil:'#f6e0bc',line:'Two thousand years of stone, one dome and a city on water.',
  env:{top:'#3f6cae',mid:'#e9c8a0',fog:'#f0d6ae',density:.0038,sunColor:'#ffc67a',sun:2.8,sunDir:[.7,.14,-.65],lightDir:[.45,.5,.65],hemiSky:'#dfe6ff',hemiGround:'#76643a',hemi:1.2,cloud:.35},
  arrive:'sweep',
  ground:{seed:107,a:'#7a8040',b:'#a89c52',path:'#c9b48e',roll:3.4,paving:0xc7ac84},
  pools:[{x:26,z:-15,rx:15,rz:9,color:'#2f7a72',y:-.45,rough:.5}],
  landmarks:[
   {id:'colosseum',at:[-25,-23],h:11,rad:12,dist:31,camY:6,name:'Colosseum',local:'Colosseo',lang:'it',area:'Rome',base:'Rome',
    line:'The great amphitheatre of ancient Rome, its tiers of arches still curving above the city.',
    do:['Walk the tiers and arena level with the right ticket','Cross to the Roman Forum and Palatine Hill','See the arches lit after dark'],
    info:[['Getting there','Metro B to Colosseo'],['Entry','Ticketed, usually with the Forum. Book ahead'],['Go','Opening time or late afternoon'],['Know','Bring photo ID that matches your booking']],
    build:(k)=>colosseum(k,1)},
   {id:'duomo',at:[0,-53],h:22,rad:13,dist:36,name:'Florence Cathedral',local:'Santa Maria del Fiore',lang:'it',area:'Florence',base:'Florence',
    line:'Brunelleschi’s red-tiled dome and Giotto’s marble bell tower above the roofs of Florence.',
    do:['Climb the dome for the view','Climb Giotto’s bell tower','Cross the Ponte Vecchio at sunset'],
    info:[['Getting there','Ten minutes’ walk from Santa Maria Novella station'],['Entry','Cathedral free. Dome and tower ticketed'],['Booking','The dome climb needs a time slot'],['Dress','Cover shoulders and knees']],
    build:(k)=>into(k,g=>duomo(g,1),-3,0,0)},
   {id:'venice',at:[26,-26],h:10,rad:11,dist:25,camY:4.4,name:'Venice canals',local:'Venezia',lang:'it',area:'Veneto',base:'Venice',
    line:'Painted palaces rising straight from the water, joined by little arched bridges.',
    do:['Ride the vaporetto down the Grand Canal','Get lost between the bridges on foot','See St Mark’s Square early in the morning'],
    info:[['Getting there','Train to Venezia Santa Lucia'],['Entry','A day-visitor fee applies on some dates'],['Go','Spring or autumn'],['Know','No swimming in the canals. Check high-water forecasts']],
    build:G((k,g)=>venice(k,g,1))}],
  scenery({scene,H,free}){
    cyps(scene,scatter(70,[-60,60,-70,16],(x,z)=>free(x,z,2)&&Math.abs(x)>9,271,[.8,1.5]),H);
    trees(scene,scatter(26,[-66,66,-70,6],(x,z)=>free(x,z,4)&&Math.abs(x)>18,272,[.6,.9]),'olive',H);
    dots(scene,{n:900,area:[-30,30,-34,24],height:H,allow:free,colors:['#c84a3a','#e8b44a','#8a9a48'],size:.12,seed:273});
    for(const [x,z,r,h,s] of [[-60,-110,34,18,274],[20,-130,40,20,275],[76,-96,30,22,276]])massif(scene,{x,z,r,h,top:.15,rock:'#9a8660',green:'#68743c',greenAt:.15,seed:s});
    ridge(scene,{z:-250,h:40,color:'#a89ab0',seed:277,width:900});
  }});

/* ═══ SPAIN: saturated evening, warm stone and tile ═══ */
const spain=country({id:'spain',name:'Spain',veil:'#f6cfa8',line:'Spires like sandcastles, a red palace and tiled bridges.',
  env:{top:'#27488a',mid:'#e8986e',fog:'#eab48c',density:.0038,sunColor:'#ff9e58',sun:2.7,sunDir:[-.55,.11,-.75],lightDir:[-.45,.45,.7],hemiSky:'#d8d8ff',hemiGround:'#84522e',hemi:1.35,cloud:.45},
  arrive:'high',
  ground:{seed:109,a:'#8a7a3c',b:'#bc9a52',path:'#d8ac7c',roll:3.6,paving:0xcc9468},
  pools:[{x:25,z:-14,rx:11,rz:6,color:'#2c6c80',y:-.4,rough:.4}],
  landmarks:[
   {id:'alhambra',at:[-26,-25],h:15,rad:12,dist:31,name:'Alhambra',local:'La Alhambra',lang:'es',area:'Granada, Andalusia',base:'Granada',
    line:'A palace-fortress of red walls and carved halls on a hill, with the Sierra Nevada behind.',
    do:['Visit the Nasrid Palaces at your booked time','Walk the Generalife gardens','Watch the sunset from the Albaicín'],
    info:[['Getting there','Bus or uphill walk from central Granada'],['Entry','Ticketed. The palaces sell out early'],['Know','Bring the ID used for booking'],['Go','Spring or autumn']],
    build:G((k,g)=>alhambra(k,g,1))},
   {id:'sagrada',at:[0,-54],h:28,rad:10,dist:40,camY:6,name:'Sagrada Família',local:'La Sagrada Família',lang:'ca',area:'Barcelona',base:'Barcelona',
    line:'Gaudí’s basilica of clustered spires, begun in 1882 and still being completed.',
    do:['Step inside for the coloured light','Compare the two carved façades','Walk on to Gaudí’s houses on Passeig de Gràcia'],
    info:[['Getting there','Metro to Sagrada Família'],['Entry','Ticketed. Book online ahead'],['Go','Late afternoon for the western windows'],['Dress','It is a church: dress respectfully']],
    build:(k)=>sagrada(k,1)},
   {id:'plazaespana',at:[25,-27],h:15,rad:11,dist:29,name:'Plaza de España, Seville',local:'Plaza de España',lang:'es',area:'Seville, Andalusia',base:'Seville',
    line:'A sweeping half-circle of brick arches, tiled benches and little bridges, built for 1929.',
    do:['Find each province’s tiled bench','Row a boat along the small canal','Cool off in María Luisa Park'],
    info:[['Getting there','Walk from Seville’s old centre'],['Entry','Free. Boats charge'],['Go','Morning or golden hour'],['Heat','Summer afternoons are very hot']],
    build:(k)=>plaza(k,1)}],
  scenery({scene,H,free}){
    trees(scene,scatter(60,[-70,70,-80,14],(x,z)=>free(x,z,3)&&Math.abs(x)>12,281,[.55,.85]),'olive',H);
    cyps(scene,scatter(24,[-46,46,-48,10],(x,z)=>free(x,z,3)&&Math.abs(x)>10,282,[.8,1.2]),H);
    dots(scene,{n:1400,area:[-32,32,-36,24],height:H,allow:free,colors:['#c85a34','#d8a040','#8a8a44','#e07a50'],size:.13,seed:283});
    massif(scene,{x:-66,z:-120,r:52,h:42,top:.12,rock:'#7a5a6a',cap:'#fbeaf0',capAt:.68,seed:284});massif(scene,{x:4,z:-150,r:40,h:26,top:.15,rock:'#80586a',seed:285});
    ridge(scene,{z:-240,h:36,color:'#a8687a',seed:286,width:900});
    drift(scene,{count:110,area:[-22,22,-28,18,9],color:0xffd7a8,size:.05,fall:.1,wind:.4});
  }});

/* ═══ UNITED KINGDOM: soft grey silver, green hills ═══ */
const uk=country({id:'uk',name:'United Kingdom',veil:'#dde3e6',line:'A great clock, a castle on its rock and old stones on the plain.',
  env:{top:'#52667f',mid:'#a8b6c2',fog:'#c6ced2',density:.0055,sunColor:'#f4ead4',sun:1.8,sunDir:[-.5,.24,-.7],hemiSky:'#e2e9f2',hemiGround:'#4a5a34',hemi:1.45,cloud:.8,cloudColor:'#e6eaee'},
  arrive:'descend',
  ground:{seed:113,a:'#4a6e34',b:'#6f8c40',path:'#b2aa9a',rock:'#6a6a62',roll:5},
  pools:[{x:-8,z:-108,rx:70,rz:20,color:'#4a6470',y:-.6,rough:.9}],
  landmarks:[
   {id:'stonehenge',at:[-25,-22],h:7,rad:10,dist:23,name:'Stonehenge',local:'Stonehenge',area:'Wiltshire, England',base:'Salisbury',
    line:'A ring of huge standing stones on Salisbury Plain, raised some 4,500 years ago.',
    do:['Walk the path around the stone circle','Visit the exhibition and reconstructed houses','Pair it with Salisbury Cathedral'],
    info:[['Getting there','Tour bus from Salisbury, or drive'],['Entry','Ticketed. Book ahead'],['Access','Visitors normally view from a path, not among the stones'],['Know','Exposed and windy']],
    build:(k)=>henge(k,1)},
   {id:'bigben',at:[1,-53],h:32,rad:12,dist:46,camY:8,closeY:10,closeK:.72,fov:56,name:'Big Ben and Westminster',local:'Elizabeth Tower',area:'London, England',base:'London',
    line:'The gilded clock tower beside the Houses of Parliament. Big Ben is the great bell inside.',
    do:['Hear the hour strike from Westminster Bridge','Visit Westminster Abbey next door','Walk the South Bank along the Thames'],
    info:[['Getting there','Underground to Westminster'],['Entry','Free to see. Tower tours must be booked'],['Go','Evening, when the faces are lit'],['Know','Check tour eligibility and age limits']],
    build:(k)=>bigben(k,1)},
   {id:'edinburgh',at:[26,-26],h:17,rad:11,dist:32,name:'Edinburgh Castle',local:'Edinburgh Castle',area:'Edinburgh, Scotland',base:'Edinburgh',
    line:'A fortress on a dark volcanic rock, watching over the old and new towns.',
    do:['See the Honours of Scotland','Hear the One o’Clock Gun, most days','Walk down the Royal Mile'],
    info:[['Getting there','Uphill walk from Waverley station'],['Entry','Ticketed. Book ahead'],['Go','Early, especially in August'],['Weather','Windy on the rock. Bring a layer']],
    build:G((k,g)=>castle(k,g,1))}],
  scenery({scene,H,free}){
    trees(scene,scatter(80,[-70,70,-84,14],(x,z)=>free(x,z,3)&&Math.abs(x)>14,291,[.7,1.15]),'green',H);
    dots(scene,{n:1000,area:[-30,30,-34,24],height:H,allow:free,colors:['#f2efe2','#f2d24c','#9a6aa8'],size:.09,seed:292});
    const k=new Bag(),r=rng(293),wool=M(0xece8de,{flat:true}),face=M(0x2c2a28);
    for(const [x,z] of scatter(22,[-44,44,-46,12],(x,z)=>free(x,z,2)&&Math.abs(x)>8,294)){const y=H(x,z),d=r()>.5?1:-1;S(k,wool,x,y+.62,z,.48,.9,1.4,1);S(k,face,x+d*.68,y+.82,z,.2);for(const a of [-.35,.35])for(const b of [-.18,.18])C(k,face,x+a,y+.18,z+b,.05,.05,.4,6);}
    k.build(scene);
    for(const [x,z,rr,h,s] of [[-70,-80,34,20,295],[66,-84,36,24,296],[-30,-150,46,28,297]])massif(scene,{x,z,r:rr,h,top:.2,rock:'#5c6458',green:'#4c6c38',greenAt:.05,seed:s});
    ridge(scene,{z:-240,h:34,color:'#8494a0',seed:298,width:900});
    mist(scene,[[-20,3,-70,60,8,.55],[24,4,-80,60,10,.5],[0,2,-96,90,9,.6],[-40,2,-12,24,5,.35]],'#eef2f4');
  }});

const countries=[france,italy,spain,uk];
const vignettes={
  france:{tint:'#8a7ab0',sign:19,vignette:(k,{group})=>{eiffel(k,.58);const lv=leaf(0x8668c2);for(let i=-5;i<=5;i++)for(let j=0;j<5;j++)S(k,lv,i*1.3,.3,6+j*.8,.45,.8);}},
  italy:{tint:'#b09858',sign:17,vignette:(k)=>{into(k,g=>colosseum(g,.55),-3,0,2);into(k,g=>duomo(g,.55),3,0,-6);}},
  spain:{tint:'#c08a50',sign:20,vignette:(k)=>{into(k,g=>sagrada(g,.62),0,0,-2);cypress(k,-7,3,6);cypress(k,8,2,7);}},
  uk:{tint:'#5c7c3c',sign:21,vignette:(k)=>{into(k,g=>bigben(g,.6),-1,0,-3);into(k,g=>henge(g,.55),2,0,6);}},
};
export default {countries,lookout:lookout({id:'west',veil:'#efc9a8',
  env:{top:'#334c88',mid:'#e4a488',fog:'#e8bca0',density:.0041,sunColor:'#ffb070',sun:2.6,hemiSky:'#dcdcff',hemiGround:'#5e5a34',hemi:1.3,cloud:.5},
  ground:{seed:13,a:'#6a7c3c',b:'#969046',path:'#d6bc98',roll:6},
  countries:countries.map(c=>({id:c.id,...vignettes[c.id]})),
  scenery({scene,H,free}){
    cyps(scene,scatter(50,[-90,90,-100,10],(x,z)=>free(x,z)&&(Math.abs(x)>30||z<-70),299,[1,1.8]),H);
    trees(scene,scatter(50,[-90,90,-110,12],(x,z)=>free(x,z)&&(Math.abs(x)>30||z<-72),300,[.8,1.2]),'green',H);
    rocks(scene,scatter(36,[-40,40,-30,22],free,301,[.3,1.2]),H,{color:0xa89c8c});
    dots(scene,{n:1800,area:[-40,40,-40,24],height:H,allow:free,colors:['#9a7ad0','#e2566a','#f2d24c','#8a9a48'],size:.13,seed:302});
    for(const [x,z,r,h,s] of [[-70,-140,46,40,303],[10,-170,56,34,304],[80,-135,40,44,305]])massif(scene,{x,z,r,h,top:.12,rock:'#8a5a6a',cap:'#f6e6ea',capAt:.76,seed:s});
    ridge(scene,{z:-290,h:50,color:'#b08098',seed:306,width:900});
  }})};
