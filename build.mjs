// node build.mjs          -> dist/index.html   one self-contained file
// node build.mjs --web    -> dist-web/         split, cacheable files for hosting (what Vercel builds)
// --debug exposes the engine on window for tests; --only=north builds one region (others stubbed)
import * as esbuild from 'esbuild';import fs from 'fs';import crypto from 'crypto';
const flag=(n)=>process.argv.includes('--'+n);
const only=(process.argv.find(a=>a.startsWith('--only='))||'').slice(7);
const web=flag('web'),debug=web?flag('debug'):true;
const stub={name:'stub',setup(b){if(!only)return;b.onLoad({filter:/src\/regions\/(north|south|west|east)\.js$/},a=>a.path.endsWith(`/${only}.js`)?null:{contents:a.path.endsWith('east.js')?'export default {countries:[]}':'export default {lookout:null,countries:[]}',loader:'js'});}};
const r=await esbuild.build({entryPoints:['src/main.jsx'],bundle:true,minify:true,write:false,format:'iife',jsx:'automatic',legalComments:'eof',
  define:{'process.env.NODE_ENV':'"production"',__DEBUG__:String(debug)},logLevel:'warning',plugins:[stub]});
const js=r.outputFiles[0].text;
const FONTS=[['Shippori Mincho','shippori-mincho',[400,600]],['Instrument Sans','instrument-sans',[400,500]]];
const out=web?'dist-web':'dist';
if(web)fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(web?`${out}/assets`:out,{recursive:true});
const emit=(name,ext,data)=>{const file=`${name}.${crypto.createHash('sha256').update(data).digest('hex').slice(0,10)}.${ext}`;fs.writeFileSync(`${out}/assets/${file}`,data);return file;};
let css='';
for(const [family,dir,weights] of FONTS)for(const w of weights){
  const data=fs.readFileSync(`node_modules/@fontsource/${dir}/files/${dir}-latin-${w}-normal.woff2`);
  const url=web?emit(`${dir}-${w}`,'woff2',data):'data:font/woff2;base64,'+data.toString('base64');
  css+=`@font-face{font-family:"${family}";font-weight:${w};font-display:swap;src:url(${url}) format("woff2")}`;
}
css+=fs.readFileSync('src/styles.css','utf8');

const ABOUT='WANDER is an interactive 3D travel exploration game: open an old doorway, take one of four roads and explore sixteen countries and their real landmarks. Save discoveries to My Journey and draft a trip enquiry.';
// shown while the script downloads, so a slow connection never sees a blank page
const BOOT='<div class="loading" role="status"><p class="mark">WANDER</p><p>There is more to the world than you know.</p><div class="bar"><i style="transform:scaleX(0)"></i></div><small>Opening the map</small></div><noscript><div class="loading"><p class="mark">WANDER</p><p>Please turn on JavaScript to explore this world.</p></div></noscript>';
const head=(extra)=>`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>WANDER</title>${extra}</head><body>`;

if(web){
  const app=emit('app','js',js),style=emit('app','css',css);
  fs.writeFileSync(`${out}/index.html`,head(`<meta name="description" content="${ABOUT}"><meta name="theme-color" content="#1c2433"><meta property="og:title" content="WANDER"><meta property="og:description" content="There is more to the world than you know."><meta property="og:type" content="website"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/${style}"><script src="/assets/${app}" defer></script>`)+`<div id="root">${BOOT.replace(' style="transform:scaleX(0)"','')}</div></body></html>`);
  fs.copyFileSync('public/favicon.svg',`${out}/favicon.svg`);fs.copyFileSync('public/robots.txt',`${out}/robots.txt`);
  console.log(`${out}/  app ${(js.length/1024|0)} KB, css ${(css.length/1024|0)} KB`);
}else{
  const html=head(`<meta name="claude:search" content="${ABOUT}"><style>${css}</style>`)+`<div id="root">${BOOT}</div><script>${js.replace(/<\/script/g,'<\\/script')}</script></body></html>`;
  const file=`${out}/${only||'index'}.html`;fs.writeFileSync(file,html);console.log(file,(html.length/1024|0)+' KB');
}
