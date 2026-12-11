import * as esbuild from 'esbuild';import fs from 'fs';
const entry=`import * as THREE from 'three';import {makeTraveller} from './src/traveller.js';
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1200,600);document.body.appendChild(r.domElement);document.body.style.margin=0;
const s=new THREE.Scene();s.background=new THREE.Color(0x9fb0bd);s.add(new THREE.HemisphereLight(0xdde8ff,0x5a5040,1.5));const d=new THREE.DirectionalLight(0xffe0bb,2.4);d.position.set(2,4,3);s.add(d);
const c=new THREE.OrthographicCamera(-2.4,2.4,2.25,-.15,.1,50);c.position.set(0,0,10);
[0,.7,Math.PI/2,Math.PI].forEach((a,i)=>{const t=makeTraveller();t.position.x=-1.8+i*1.2;t.rotation.y=a;if(i===1){for(let k=0;k<40;k++)t.userData.animate(k*.016,.016,true);}s.add(t);});r.render(s,c);document.title='ok';`;
const o=await esbuild.build({stdin:{contents:entry,resolveDir:'.'},bundle:true,write:false,format:'iife'});
fs.writeFileSync('/tmp/tview.html','<body><script>'+o.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+'</script>');
