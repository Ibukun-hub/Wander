import * as THREE from 'three';
import {rng,fbm} from './util.js';
const cache={};
function tex(name,w,h,draw,{repeat=true,srgb=true}={}){
  if(cache[name])return cache[name];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h,rng(name.length*977+7));
  const t=new THREE.CanvasTexture(c);if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
  if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return cache[name]=t;
}
function grain(g,w,h,base,amp,scale=.04){
  const img=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const n=(fbm(x*scale,y*scale,4)-.47)*amp+(fbm(x*.31,y*.31,2)-.4)*amp*.6;const i=(y*w+x)*4;
    img.data[i]=base[0]+n;img.data[i+1]=base[1]+n;img.data[i+2]=base[2]+n;img.data[i+3]=255;}
  g.putImageData(img,0,0);
}
export const stone=()=>tex('stone',256,256,(g,w,h,r)=>{grain(g,w,h,[150,146,136],110,.035);
  for(let i=0;i<70;i++){g.fillStyle=`rgba(${80+r()*30},${100+r()*30},60,${r()*.14})`;g.beginPath();g.arc(r()*w,r()*h,3+r()*14,0,7);g.fill();}});
export const blocks=()=>tex('blocksss',512,512,(g,w,h,r)=>{grain(g,w,h,[146,141,130],95,.025);
  const rows=6;for(let j=0;j<rows;j++){const y=j*h/rows;let x=(j%2)*40;
    while(x<w+90){const bw=80+r()*90;g.fillStyle=`rgba(${r()<.5?20:255},${r()<.5?20:240},${r()<.5?20:210},${r()*.09})`;g.fillRect(x,y,bw,h/rows);
      g.fillStyle='rgba(30,26,22,.55)';g.fillRect(x,y,3,h/rows);g.fillStyle='rgba(255,250,235,.16)';g.fillRect(x+3,y+3,2,h/rows-3);x+=bw;}
    g.fillStyle='rgba(30,26,22,.55)';g.fillRect(0,y,w,4);g.fillStyle='rgba(255,250,235,.18)';g.fillRect(0,y+4,w,2);}
  for(let i=0;i<260;i++){g.fillStyle=`rgba(72,${92+r()*30},52,${r()*.2})`;g.beginPath();g.arc(r()*w,h-Math.pow(r(),2.4)*h,2+r()*9,0,7);g.fill();}});
export const wood=(name='wood',base=[112,80,56])=>tex(name,256,256,(g,w,h,r)=>{g.fillStyle=`rgb(${base})`;g.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){const x=r()*w;g.strokeStyle=`rgba(${r()<.55?'20,12,6':'230,200,160'},${r()*.17})`;g.lineWidth=.5+r()*1.8;
    g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+r()*10-5,h*.3,x+r()*10-5,h*.7,x,h);g.stroke();}
  for(let x=0;x<w;x+=43){g.fillStyle='rgba(12,8,4,.55)';g.fillRect(x,0,2.5,h);}});
export const tiles=()=>tex('tiles',256,256,(g,w,h,r)=>{g.fillStyle='#4a4f55';g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=32){const gr=g.createLinearGradient(x,0,x+32,0);gr.addColorStop(0,'#2a2e33');gr.addColorStop(.35,'#79818a');gr.addColorStop(.6,'#555c64');gr.addColorStop(1,'#23272b');
    g.fillStyle=gr;g.fillRect(x+3,0,26,h);}
  for(let y=0;y<h;y+=32){g.fillStyle='rgba(10,12,14,.6)';g.fillRect(0,y,w,4);g.fillStyle='rgba(220,230,235,.2)';g.fillRect(0,y+4,w,2);}
  for(let i=0;i<120;i++){g.fillStyle=`rgba(90,110,70,${r()*.18})`;g.beginPath();g.arc(r()*w,r()*h,2+r()*10,0,7);g.fill();}});
export const plaster=()=>tex('plaster',256,256,(g,w,h)=>grain(g,w,h,[218,209,190],45,.02));
export const ground=()=>tex('ground',512,512,(g,w,h,r)=>{grain(g,w,h,[205,205,200],110,.03);
  for(let i=0;i<5000;i++){const l=r()<.5?90:255;g.fillStyle=`rgba(${l},${l},${l},${r()*.22})`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*3);}},{srgb:false});
export const lattice=()=>tex('lattice',256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6b4a2c');gr.addColorStop(1,'#a9763f');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#2b1d13';for(let x=0;x<w;x+=18)g.fillRect(x,0,8,h);for(let y=0;y<h;y+=84)g.fillRect(0,y,w,9);g.fillRect(0,h-14,w,14);});
export const latticeGlow=()=>tex('latticeGlow',256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a1c05');gr.addColorStop(1,'#d58a3c');
  g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#000';for(let x=0;x<w;x+=18)g.fillRect(x,0,8,h);for(let y=0;y<h;y+=84)g.fillRect(0,y,w,9);});
export const gold=()=>tex('gold',256,256,(g,w,h,r)=>{grain(g,w,h,[222,174,72],40,.05);
  for(let x=0;x<w;x+=32){g.fillStyle='rgba(90,55,10,.35)';g.fillRect(x,0,2,h);}for(let y=0;y<h;y+=64){g.fillStyle='rgba(255,240,180,.3)';g.fillRect(0,y,w,2);}});
export const snowrock=()=>tex('rock',256,256,(g,w,h)=>grain(g,w,h,[200,200,200],150,.045),{srgb:false});
// clusters of petals / leaves / grass on transparent ground, used as foliage cards
export const cluster=(name,colors,n=170,shape='petal')=>tex('c_'+name,256,256,(g,w,h,r)=>{
  for(let i=0;i<n;i++){const a=r()*6.28,d=Math.pow(r(),.6)*112;const x=128+Math.cos(a)*d,y=128+Math.sin(a)*d*.85;
    g.save();g.translate(x,y);g.rotate(r()*6.28);g.fillStyle=colors[(r()*colors.length)|0];g.beginPath();
    if(shape==='petal'){for(let p=0;p<5;p++){g.rotate(1.2566);g.ellipse(0,6,3.6,6.2,0,0,6.3);}}else if(shape==='needle'){g.ellipse(0,0,16,2.4,0,0,6.3);}else{g.ellipse(0,0,11,5,0,0,6.3);}
    g.fill();g.restore();}
},{repeat:false});
export const tuft=()=>tex('tuft',128,128,(g,w,h,r)=>{for(let i=0;i<26;i++){const x=20+r()*88;const v=170+r()*85;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=2.2+r()*2;g.lineCap='round';
  g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+r()*22-11,80,x+r()*52-26,18+r()*60);g.stroke();}},{repeat:false});
export const soft=()=>tex('soft',128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);},{repeat:false});
export const noren=(name,bg,mark)=>tex('noren'+name,256,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#ece5d3';g.font='64px "Shippori Mincho", serif';g.textAlign='center';g.fillText(mark,128,86);
  g.clearRect(84,40,3,100);g.clearRect(170,40,3,100);},{repeat:false});
