'use strict';
const $=s=>document.querySelector(s), el=(tag,val,cls)=>{const e=document.createElement(tag);if(val!==undefined)e.textContent=val;if(cls)e.className=cls;return e;};
const metrics={views:'Views',engaged:'Engaged views',stayed:'Stayed to watch',avg:'Average percentage viewed',subs:'Subscribers gained',rate:'Subs per 1,000 engaged views'};
const numberKeys=['views','engaged','stayed','avg','subs'];
const fmt=(v,k)=>v==null?'—':Number(v).toLocaleString('en-MY',{maximumFractionDigits:1})+(['stayed','avg'].includes(k)?'%':'');
const rate=r=>r?.engaged>0&&r.subs!=null?1000*r.subs/r.engaged:null;
const url=id=>'https://www.youtube.com/watch?v='+encodeURIComponent(id);
const dateMY=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let state, submit;
const W=()=>Number($('#window').value);
const snap=(v,h=W())=>state.logs.find(l=>l.id===v.id&&l.hours===h);
function button(name,fun){const b=el('button',name);b.type='button';b.addEventListener('click',fun);return b;}
function link(label,addr){const a=el('a',label);a.href=addr;a.target='_blank';a.rel='noopener';return a;}
function box(label,value,note){const d=el('div',undefined,'card');d.append(el('small',label),el('strong',value),el('small',note));return d;}
function sum(arr,k){const vals=arr.filter(r=>r[k]!=null);return [vals.length?vals.reduce((a,r)=>a+r[k],0):null,vals.length];}
function render(){
 const vs=state.videos, pub=vs.filter(v=>v.status==='published'), logs=pub.map(v=>snap(v)).filter(Boolean);
 const [ev,evn]=sum(logs,'engaged'),[sg,sgn]=sum(logs,'subs');
 const paired=logs.filter(r=>r.engaged!=null&&r.subs!=null);
 const [pe]=sum(paired,'engaged'),[ps]=sum(paired,'subs');
 $('#cards').replaceChildren(box('PUBLISHED SHORTS',pub.length,vs.length-pub.length+' planned'),box('ENGAGED VIEWS',fmt(ev),evn+' of '+pub.length+' Shorts logged'),box('SUBSCRIBERS GAINED',fmt(sg),sgn+' of '+pub.length+' Shorts logged'),box('SUBS / 1,000 ENGAGED',fmt(pe>0?1000*ps/pe:null),paired.length+' Shorts with both metrics'));
 const k=$('#metric').value, a=pub.map(v=>[v.title,k==='rate'?rate(snap(v)):snap(v)?.[k]]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);
 const chart=$('#chart');chart.replaceChildren();
 if(!a.length)chart.append(el('p','No '+metrics[k].toLowerCase()+' logged for this window yet. Add a snapshot from YouTube Studio.','empty'));
 const max=Math.max(1,...a.map(x=>x[1]));
 for(const [title,val] of a){const row=el('div',undefined,'bar'),m=el('meter');m.max=max;m.value=val;m.setAttribute('aria-label',title+' '+metrics[k]);row.append(el('span',title),m,el('strong',fmt(val,k)));chart.append(row);}
 const table=$('#rows');table.replaceChildren();
 for(const v of vs.slice().sort((a,b)=>a.date.localeCompare(b.date))){
   const tr=el('tr'), head=el('td'), status=el('td'), act=el('td'), r=snap(v);
   head.append(v.yt?link(v.title,url(v.yt)):el('strong',v.title),el('small',v.hook||''));
   status.append(el('span',v.status==='published'?'Published':'Planned',v.status==='published'?'badge live':'badge'),el('small',v.date));
   const src=el('td');if(r){src.append(el('small','Studio · captured '+r.asOf));if(r.notes)src.append(el('small',r.notes));}else src.textContent='—';
   act.append(button('Edit',()=>editVideo(v)));if(v.status==='published')act.append(button(r?'Edit log':'Log',()=>editLog(v.id)));
   tr.append(head,status,...numberKeys.map(k=>el('td',fmt(r?.[k],k))),el('td',fmt(rate(r))),src,act);table.append(tr);
 }
 $('#record').disabled=!pub.length;$('#export').disabled=false;
}
function readForm(name,type,value,opts={}){
 const label=el('label',name,opts.wide?'wide':undefined), input=el(type==='select'?'select':'input');
 input.name=opts.key; if(type==='select'){for(const [v,t] of opts.options){const o=el('option',t);o.value=v;input.append(o);}}else input.type=type;
 input.value=value??'';for(const k of ['required','min','max','step','maxLength','placeholder'])if(k in opts)input[k]=opts[k];
 label.append(input);$('#fields').append(label);return input;
}
function open(title,build,handler){
 $('#formTitle').textContent=title;$('#fields').replaceChildren();$('#formError').textContent='';build();submit=handler;$('#dialog').showModal();
}
function editVideo(v){
 open(v?'Edit Short':'Add Short',()=>{
   readForm('Short title','text',v?.title,{key:'title',required:true,maxLength:180,wide:true});
   readForm('Status','select',v?.status||'planned',{key:'status',options:[['planned','Planned'],['published','Published']]});
   readForm('Publish / target date (MYT)','date',v?.date||dateMY(),{key:'date',required:true});
   readForm('YouTube video ID (optional)','text',v?.yt,{key:'yt',maxLength:11,placeholder:'e.g. Pp9KFUJMMM0'});
   readForm('Hook or experiment','text',v?.hook,{key:'hook',maxLength:160,wide:true});
 },f=>{
   const changed={id:v?.id||crypto.randomUUID(),title:f.get('title'),date:f.get('date'),status:f.get('status'),hook:f.get('hook').trim(),yt:f.get('yt').trim()};
   return {...state,videos:v?state.videos.map(x=>x.id===v.id?changed:x):[...state.videos,changed]};
 });
}
function editLog(initial){
 const h=W();
 open('Log YouTube Studio metrics',()=>{
   const opts=state.videos.filter(v=>v.status==='published').map(v=>[v.id,v.title]);
   const sel=readForm('Short','select',initial||opts[0][0],{key:'id',wide:true,options:opts});
   const w=readForm('Post-publish window','select',h,{key:'hours',options:[[24,'First 24 hours'],[168,'First 7 days'],[672,'First 28 days']]});
   const d=readForm('Date captured (MYT)','date',dateMY(),{key:'asOf',required:true});
   const inputs={};
   for(const key of numberKeys)inputs[key]=readForm(metrics[key],'number',null,{key,min:0,max:key==='stayed'?100:key==='avg'?1e5:1e12,step:['stayed','avg'].includes(key)?'any':1,placeholder:'Unknown'});
   const notes=readForm('Notes (optional)','text','',{key:'notes',maxLength:280,wide:true,placeholder:'Context, delays or export details'});
   function populate(){const r=snap({id:sel.value},Number(w.value));for(const k of numberKeys)inputs[k].value=r?.[k]??'';d.value=r?.asOf||dateMY();notes.value=r?.notes||'';}
   sel.onchange=w.onchange=populate;populate();
 },f=>{
   const row={id:f.get('id'),hours:Number(f.get('hours')),asOf:f.get('asOf'),notes:f.get('notes').trim()};
   for(const key of numberKeys)row[key]=f.get(key)===''?null:Number(f.get(key));
   return {...state,logs:[...state.logs.filter(x=>x.id!==row.id||x.hours!==row.hours),row]};
 });

}
$('#close').onclick=()=>$('#dialog').close();
$('#add').onclick=()=>editVideo();
$('#record').onclick=()=>editLog();
$('#window').onchange=$('#metric').onchange=render;
$('#form').addEventListener('submit',async e=>{
 e.preventDefault();const b=$('#save');b.disabled=true;$('#formError').textContent='';
 try{
   const form=new FormData(e.target), selected=form.get('hours');
   const r=await fetch('/api/state',{method:'PUT',headers:{'Content-Type':'application/json','X-Dashboard-Write':'local'},body:JSON.stringify(submit(form))});
   const d=await r.json();if(!r.ok)throw Error(d.error||'Could not save.');
   state=d;if(selected)$('#window').value=selected;$('#dialog').close();render();$('#feedback').textContent='Saved on this PC.';
 }catch(e){$('#formError').textContent=e.message;}finally{b.disabled=false;}
});
$('#export').onclick=()=>{
 const ref=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
 const a=el('a');a.href=ref;a.download='Dom-Daily-Dose-'+dateMY()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(ref),1000);
};
fetch('/api/state').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{state=d;$('#add').disabled=false;render();}).catch(()=>{$('#feedback').textContent='Could not load local data. Restart the dashboard from the desktop shortcut.';});
for(const s of ['#add','#record','#export'])$(s).disabled=true;

let syncState, redrawTimer;
function showSync(data){
 syncState=data;
 $('#connectYt').disabled=!data.configured||data.busy;
 $('#connectYt').textContent=data.connected?'Reconnect YouTube':'Connect YouTube';
 $('#syncYt').disabled=!data.connected||data.busy;
 $('#syncStatus').textContent=data.error||(data.busy?'Syncing YouTube reports…':data.updated?'Last successful sync: '+new Date(data.updated).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur'})+' MYT':data.connected?'Connected. Waiting for the first report.':data.configured?'Ready. Connect YouTube to authorize read-only access.':'Not connected. Follow the one-time Google setup below.');
 const panel=$('#syncedReports');panel.replaceChildren();
 for(const report of data.reports){
  const title=state?.videos.find(v=>v.id===report.id)?.title||report.yt;
  const rows=report.rows;
  const box=el('details',undefined,'syncReport'), total=k=>sum(rows,k)[0];
  box.append(el('summary',title+(rows.length?' · '+fmt(total('engaged'))+' engaged views across reported days':' · No daily data yet')));
  if(rows.length){
   const sc=el('div',undefined,'scroll'),table=el('table'),head=el('thead'),body=el('tbody'),tr=el('tr');
   for(const name of ['Date (PT)','Views','Engaged views','Average viewed','Subscribers gained','Subs / 1k engaged'])tr.append(el('th',name));
   head.append(tr);table.append(head,body);sc.append(table);box.append(sc);
   for(const r of rows.slice().reverse()){
    const line=el('tr');for(const val of [r.date,fmt(r.views),fmt(r.engaged),fmt(r.avg,'avg'),fmt(r.subs),fmt(rate(r))])line.append(el('td',val));body.append(line);
   }
  }else box.append(el('p','YouTube has not reported data for this Short in the last 28 days.','muted'));
  panel.append(box);
 }
 if(data.busy||data.connected&&!data.updated&&!data.error){clearTimeout(redrawTimer);redrawTimer=setTimeout(refreshSync,3000);}
}
async function refreshSync(){
 try{const r=await fetch('/api/youtube');if(!r.ok)throw Error();const d=await r.json();showSync(d);}
 catch{$('#syncStatus').textContent='Could not read the YouTube connection status.';}
}
async function syncAction(name,b){
 b.disabled=true;
 try{
  const r=await fetch('/api/youtube/'+name,{method:'POST',headers:{'X-Dashboard-Write':'local'}});
  const d=await r.json();if(!r.ok)throw Error(d.error||'Could not connect or sync.');
  if(name==='connect'){location.assign(d.url);return;}
  showSync(d);
 }catch(e){b.disabled=false;$('#syncStatus').textContent=e.message;}
}
$('#connectYt').onclick=e=>syncAction('connect',e.currentTarget);
$('#syncYt').onclick=e=>syncAction('sync',e.currentTarget);
refreshSync();document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshSync();});
