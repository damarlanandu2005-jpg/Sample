import http from 'node:http';import fs from 'node:fs';import {chromium} from 'playwright';
const R=new URL('..',import.meta.url).pathname.replace(/\/$/,''),types={js:'text/javascript',html:'text/html',json:'application/json'};
const srv=http.createServer((q,r)=>{const f=R+decodeURIComponent(q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[f.split('.').pop()]||'application/octet-stream'});r.end(d)})}).listen(8130);
const br=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=8192']});
const view=+(process.env.VIEW||0),p=await br.newPage({viewport:{width:1080,height:1920}});p.setDefaultTimeout(0);p.on('console',m=>console.log(m.text().slice(0,160)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8130/tools/still.html');await p.waitForFunction('window.ready');const t=Date.now();
const out=await p.evaluate(v=>window.render(v),view);fs.mkdirSync(R+'/stills',{recursive:true});fs.writeFileSync(`${R}/stills/view${view}.png`,Buffer.from(out.png,'base64'));delete out.png;console.log(JSON.stringify(out),(Date.now()-t)/1000,'s');
await br.close();srv.close();
// pictures use the latest built map
