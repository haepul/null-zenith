'use strict';
// Each test tab starts with a blank profile. Only explicit exports leave the tab.
const observing=new URLSearchParams(location.search).get('observe')==='1';
const fieldStudy=(()=>{
 if(!observing)return null;
 const started=performance.now(),rows=[],seen=new Set();
 let hiddenAt=document.hidden?started:null,hidden=0,attempt=0,levelAt=null;
 const seconds=ms=>Math.round(ms)/1000;
 function record(eventType,detail={},repeat=false){
  if(!repeat&&seen.has(eventType))return;
  seen.add(eventType);
  const now=performance.now(),off=hidden+(hiddenAt===null?0:now-hiddenAt);
  const row={eventType,elapsedTime:seconds(now-started),combatTime:+(g?.time||0).toFixed(4),
   hiddenTime:seconds(off),activeTime:seconds(now-started-off),attempt,seed:g?.seed??null,
   characterId:g?chosen:null,stageId:g?.area||g?.zone||mode,playerLevel:g?.p.level??null,
   remainingHp:g?.p.hp??null,tick:g?.ticks||0,detail};
  rows.push(row);
  if(eventType==='levelUp')levelAt=row.activeTime;
  if(eventType==='upgrade'&&levelAt!==null)row.detail.selectionSeconds=+(row.activeTime-levelAt).toFixed(3);
  if(rows.length>5000){const i=rows.findIndex((r,n)=>n>0&&(r.eventType==='dodgeInput'||r.eventType==='dodgeStart'));rows.splice(i<0?1:i,1)}
 }
 document.addEventListener('visibilitychange',()=>{
  const now=performance.now();
  if(document.hidden){hiddenAt??=now;record('hidden',{},true)}
  else if(hiddenAt!==null){hidden+=now-hiddenAt;hiddenAt=null;record('visible',{},true)}
 });
 function begin(){
  attempt++;seen.clear();levelAt=null;record('battleStart',{version:g.rules,zone:g.zone})
 }
 function download(csv){
  record('snapshot',{kills:g?.kills||0,damage:g?.loss||0},true);
  const cols=Object.keys(rows[0]);
  const cell=v=>'"'+String(typeof v==='object'?JSON.stringify(v):v).replaceAll('"','""')+'"';
  const data=csv?'\ufeff'+[cols.join(','),...rows.map(r=>cols.map(k=>cell(r[k])).join(','))].join('\r\n'):JSON.stringify(rows,null,2);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:csv?'text/csv;charset=utf-8':'application/json'}));
  a.download='NZ-observation-'+Date.now()+(csv?'.csv':'.json');a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 record('gameStart');
 document.title='[관찰용] '+document.title;
 return {record,begin,download}
})();
window.addEventListener('keydown',e=>{
 if(!e.shiftKey||e.repeat||e.altKey||e.ctrlKey||!['F8','F9'].includes(e.code))return;
 if(observing){
  e.preventDefault();e.stopImmediatePropagation();fieldStudy.download(e.code==='F9')
 }else if(mode==='titleScreen'&&e.code==='F8'){
  e.preventDefault();e.stopImmediatePropagation();
  const url=new URL(location.href);url.searchParams.set('observe','1');location.assign(url)
 }
},true);
