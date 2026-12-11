// Local preview of dist-web with the same headers as vercel.json:  npm run preview
import http from 'http';import fs from 'fs';import path from 'path';import zlib from 'zlib';
const root=path.resolve('dist-web'),rules=JSON.parse(fs.readFileSync('vercel.json','utf8')).headers;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'};
http.createServer((req,res)=>{
  let url;try{url=decodeURIComponent(req.url.split('?')[0]);}catch{res.writeHead(400).end();return;}
  const file=path.join(root,url==='/'?'index.html':url);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404,{'content-type':'text/plain'}).end('Not found');return;}
  for(const r of rules)if(new RegExp('^'+r.source+'$').test(url))for(const h of r.headers)res.setHeader(h.key,h.value);
  res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');
  res.setHeader('content-encoding','gzip');res.end(zlib.gzipSync(fs.readFileSync(file)));
}).listen(4173,()=>console.log('http://localhost:4173'));
