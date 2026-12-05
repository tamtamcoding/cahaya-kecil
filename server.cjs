'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const port=8765, ip='127.0.0.1', host=ip+':'+port;
const origin='http://'+host, data=path.join(__dirname,'data.json'), seed=path.join(__dirname,'seed.json');
const phases=['planned','published']; const windows=[24,168,672];
const fields={views:[0,1e12,1],engaged:[0,1e12,1],stayed:[0,100,0],avg:[0,1e5,0],subs:[0,1e12,1]};
const str=(x,n)=>typeof x==='string'&&x.length<=n;
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
function clean(d) {
 if(!d||!Array.isArray(d.videos)||!Array.isArray(d.logs)||d.videos.length>300||d.logs.length>900)throw Error('Invalid dashboard data.');
 const ids=new Set(), keys=new Set();
 const videos=d.videos.map(v=>{
   if(!v||!str(v.id,70)||!/^[\w-]+$/.test(v.id)||ids.has(v.id)||!str(v.title,180)||!v.title.trim()||!date(v.date)||!phases.includes(v.status)||!str(v.hook,160)||!str(v.yt,11)||(v.yt&&!/^[\w-]{11}$/.test(v.yt)))throw Error('Check the Short title, date and video ID.');
   ids.add(v.id);return {id:v.id,title:v.title.trim(),date:v.date,status:v.status,hook:v.hook,yt:v.yt};
 });
 const logs=d.logs.map(l=>{
   if(!l||!ids.has(l.id)||!windows.includes(l.hours)||!date(l.asOf)||!str(l.notes,280))throw Error('Check the snapshot date and Short.');
   const v=videos.find(x=>x.id===l.id), key=l.id+':'+l.hours;
   if(v.status!=='published'||l.asOf<v.date||keys.has(key))throw Error('Snapshots need a published Short and a unique window.');
   keys.add(key);
   const row={id:l.id,hours:l.hours,asOf:l.asOf,notes:l.notes};
   for (const [k,[min,max,integer]] of Object.entries(fields)){
     const n=l[k]; if(n!==null&&(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n))))throw Error('Check '+k+' in the snapshot.');
     row[k]=n;
   }
   if(!Object.keys(fields).some(k=>row[k]!==null))throw Error('Enter at least one metric.');
   return row;
 });
 return {videos,logs};
}
const read=()=>JSON.parse(fs.readFileSync(fs.existsSync(data)?data:seed,'utf8'));
function respond(res,code,body,type='application/json; charset=utf-8'){
 res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"});
 res.end(type.startsWith('application/json')?JSON.stringify(body):body);
}
const routes={'/':['index.html','text/html'],'/dashboard.js':['dashboard.js','text/javascript'],'/style.css':['style.css','text/css']};
const yt=require('./youtube-sync.cjs').create(origin,read,respond);
http.createServer(async(req,res)=>{
 try {
   if(req.headers.host!==host) return respond(res,403,{error:'Open the dashboard at '+origin});
   if(await yt(req,res))return;
   if(req.method==='GET'&&Object.hasOwn(routes,req.url)){
     const [file,type]=routes[req.url];return respond(res,200,fs.readFileSync(path.join(__dirname,file)),type+'; charset=utf-8');
   }
   if(req.url==='/api/state'&&req.method==='GET')return respond(res,200,read());
   if(req.url!=='/api/state'||req.method!=='PUT')return respond(res,404,{error:'Not found'});
   if(req.headers.origin!==origin||req.headers['x-dashboard-write']!=='local'||
      !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return respond(res,403,{error:'Only the local dashboard can write.'});
   let chunks=[],total=0;
   for await(const chunk of req){total+=chunk.length;if(total>500000){respond(res,413,{error:'Import is too large.'});return;}chunks.push(chunk);}
   let d;try{d=clean(JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch(e){return respond(res,400,{error:e.message});}
   const tmp=data+'.tmp';fs.writeFileSync(tmp,JSON.stringify(d,null,2)+'\n');fs.renameSync(tmp,data);
   return respond(res,200,d);
 }catch(e){console.error(e.message);if(!res.headersSent)respond(res,500,{error:'Could not access local dashboard data.'});}
}).listen(port,ip,()=>console.log('Dom Daily Dose: '+origin));
