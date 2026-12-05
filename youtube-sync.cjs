'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const channel='UClawuL3_uPNYM_vW8R3XPng';
const scopes='https://www.googleapis.com/auth/yt-analytics.readonly https://www.googleapis.com/auth/youtube.readonly';
const keys=['views','engagedViews','averageViewPercentage','subscribersGained'];
const dayMs=86400000;
const day=n=>{const x=new Date();x.setTime(x.getTime()+n*dayMs);const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(x);return ['year','month','day'].map(k=>p.find(t=>t.type===k).value).join('-');};
function parseRows(report){
 const columns=(report.columnHeaders||[]).map(h=>h.name);
 if(!report.rows?.length)return [];
 if(!['day',...keys].every(k=>columns.includes(k)))throw Error('Unexpected Analytics report format.');
 return report.rows.map(r=>{
 const val=k=>{const v=r[columns.indexOf(k)];return typeof v==='number'&&Number.isFinite(v)?v:null;};
 const date=r[columns.indexOf('day')];if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Unexpected Analytics report date.');
 return {date,views:val('views'),engaged:val('engagedViews'),avg:val('averageViewPercentage'),subs:val('subscribersGained')};
 });
}
function secure(input,decrypt){
 const script=decrypt?
  "$ErrorActionPreference='Stop';$s=ConvertTo-SecureString ([Console]::In.ReadToEnd());$b=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($s);try{[Console]::Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b))}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b)}":
  "$ErrorActionPreference='Stop';$s=ConvertTo-SecureString ([Console]::In.ReadToEnd()) -AsPlainText -Force;[Console]::Write((ConvertFrom-SecureString $s))";
 return new Promise((resolve,reject)=>{
 const p=spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe'),['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,stdio:['pipe','pipe','ignore']});
 const t=setTimeout(()=>p.kill(),10000);let out='';p.stdout.on('data',x=>out+=x);p.stdin.on('error',()=>{});p.on('error',()=>{clearTimeout(t);reject(Error('Windows credential storage unavailable.'));});p.on('close',c=>{clearTimeout(t);if(c===0&&out)resolve(out.trim());else reject(Error('Windows credential storage unavailable.'));});p.stdin.end(input);
 });
}
async function json(url,opts={}){
 let res;try{res=await fetch(url,{...opts,signal:AbortSignal.timeout(15000),redirect:'error'});}catch{throw Error('Could not reach Google. Try again when the PC is online.');}
 let data;try{data=await res.json();}catch{throw Error('Google returned an unexpected response.');}
 if(!res.ok){
   if(data.error==='invalid_grant')throw Error('Google authorization expired or was revoked. Reconnect YouTube.');
   if(res.status===403)throw Error('Google refused access. Check that both YouTube APIs are enabled and consent was granted.');
   throw Error('Google request failed (HTTP '+res.status+').');
 }
 return data;
}
function create(origin,read,respond){
 const clientPath=path.join(__dirname,'youtube-client.json'), tokenPath=path.join(__dirname,'youtube-token.dpapi'), cachePath=path.join(__dirname,'youtube-sync.json');
 const callback=origin+'/oauth/youtube/callback';let pending,access,busy,lastError=null, connecting=false;
 const client=()=>{try{const c=JSON.parse(fs.readFileSync(clientPath,'utf8').replace(/^\uFEFF/,'')).installed;
   if(typeof c?.client_id!=='string'||!c.client_id.endsWith('.apps.googleusercontent.com')||typeof c.client_secret!=='string'||!c.client_secret)throw Error();
   return {client_id:c.client_id,client_secret:c.client_secret};
 }catch{throw Error('Save the Google Desktop OAuth client file as youtube-client.json.');}};
 const load=()=>{try{return JSON.parse(fs.readFileSync(cachePath,'utf8'));}catch{return null;}};
 const save=(p,s)=>{fs.writeFileSync(p+'.tmp',s);fs.renameSync(p+'.tmp',p);};
 const token=params=>json('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({...client(),...params})});
 const bearer=s=>({Authorization:'Bearer '+s});
 const status=()=>{let configured;try{client();configured=true;}catch{configured=false;}
  const c=load();return {configured,connected:fs.existsSync(tokenPath),busy:!!busy||connecting,error:lastError,updated:c?.updated||null,reports:c?.reports||[]};};
 function sync(){
  if(busy)return busy;
  busy=(async()=>{
   if(!fs.existsSync(tokenPath))throw Error('Connect YouTube before syncing.');
   if(!access||Date.now()>=access.until){
    const t=await token({grant_type:'refresh_token',refresh_token:await secure(fs.readFileSync(tokenPath,'utf8'),true)});
    access={value:t.access_token,until:Date.now()+Math.max(0,t.expires_in-90)*1000};
   }
   const list=read().videos.filter(v=>v.status==='published'&&v.yt);
   const to=day(0), from=day(-27), reports=[];
   for(const v of list){
    const u=new URL('https://youtubeanalytics.googleapis.com/v2/reports');
    u.search=new URLSearchParams({ids:'channel=='+channel,startDate:from,endDate:to,dimensions:'day',sort:'day',filters:'video=='+v.yt,metrics:keys.join(',')});
    const a=await json(u,{headers:bearer(access.value)});
    reports.push({id:v.id,yt:v.yt,rows:parseRows(a)});
   }
   save(cachePath,JSON.stringify({updated:new Date().toISOString(),reports}));
   lastError=null;
  })().catch(e=>{lastError=e.message;throw e;}).finally(()=>{busy=null;});
  return busy;
 }
 const auto=()=>{if(fs.existsSync(tokenPath)&&fs.existsSync(clientPath))void sync().catch(()=>{});};
 setTimeout(auto,1500).unref();setInterval(auto,6*60*60*1000).unref();
 return async function handle(req,res){
  const u=new URL(req.url,origin);
  if(u.pathname==='/api/youtube'&&req.method==='GET'){respond(res,200,status());return true;}
  if((u.pathname==='/api/youtube/connect'||u.pathname==='/api/youtube/sync')&&req.method==='POST'){
   if(req.headers.origin!==origin||req.headers['x-dashboard-write']!=='local'){respond(res,403,{error:'Only the local dashboard can connect or sync.'});return true;}
   try{
    if(u.pathname.endsWith('/sync')){await sync();respond(res,200,status());}
    else {
     if(connecting)throw Error('A connection is already being completed.');
     const c=client(), verifier=crypto.randomBytes(48).toString('base64url'), state=crypto.randomBytes(32).toString('base64url');
     pending={verifier,state,until:Date.now()+600000};
     const a=new URL('https://accounts.google.com/o/oauth2/v2/auth');
     a.search=new URLSearchParams({client_id:c.client_id,redirect_uri:callback,response_type:'code',scope:scopes,access_type:'offline',prompt:'consent select_account',state,code_challenge_method:'S256',code_challenge:crypto.createHash('sha256').update(verifier).digest('base64url')});
     respond(res,200,{url:a.toString()});
    }
   }catch(e){respond(res,400,{error:e.message});}return true;
  }
  if(u.pathname==='/oauth/youtube/callback'&&req.method==='GET'){
   if(!pending||pending.until<Date.now()||u.searchParams.get('state')!==pending.state){respond(res,400,'This connection expired. Return to the dashboard and reconnect.','text/plain; charset=utf-8');return true;}
   const p=pending;pending=null;connecting=true;
   try{
    const code=u.searchParams.get('code');if(!code)throw Error('Google sign-in was not completed.');
    const t=await token({grant_type:'authorization_code',code,redirect_uri:callback,code_verifier:p.verifier});
    const check=await json('https://www.googleapis.com/youtube/v3/channels?part=id&mine=true',{headers:bearer(t.access_token)});
    if(!check.items?.some(x=>x.id===channel))throw Error('The selected YouTube channel is not Dom Daily Dose. Reconnect and choose the correct channel.');
    if(!t.refresh_token)throw Error('Google did not grant background access. Reconnect and approve the read-only permissions.');
    save(tokenPath,await secure(t.refresh_token,false));
    access={value:t.access_token,until:Date.now()+Math.max(0,t.expires_in-90)*1000};lastError=null;
    void sync().catch(()=>{});res.writeHead(303,{Location:'/', 'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end();
   }catch(e){lastError=e.message;respond(res,400,e.message+'\nReturn to '+origin+' to try again.','text/plain; charset=utf-8');}
   finally{connecting=false;}return true;
  }
  return false;
 };
}
module.exports={create,parseRows};
