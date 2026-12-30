'use strict';
const milestones=[
 [4,'입단 의식과 로브'],[5,'새 단원과의 만남'],[6,'첫 임무의 숲'],[7,'주민을 지키는 물의 보호막'],
 [8,'소시 마을 반격'],[9,'돌과 약속'],[10,'아지트 귀환과 첫 급료'],[11,'다음 임무'],[12,'마궁에서의 재회']
];
const futureRegions=['마궁','왕도 습격'];
const regionNames={forest:'첫 임무의 숲',soshi:'소시 마을'};
const knowsWater=()=>profile.abilities.includes('물의 보호막');
const canUse=id=>profile.collection.unlocked.includes(id)&&(id!==2||knowsWater());
const available=z=>Object.hasOwn(regionNames,z)&&profile.storyProgress.regions.includes(z);
const skillKey=k=>['member','focus'].includes(k)?k+'-'+chosen:k;
function sight(name){
 if(g.training||profile.collection.enemies.includes(name))return;
 updateProfile(p=>p.collection.enemies=unique([...p.collection.enemies,name]))
}
function discover(k){
 if(g.training)return;
 const key=skillKey(k),where=g.map.town?'소시 마을':'첫 임무의 숲',names=g.awakenings.map(x=>x.name);
 if(profile.collection.skills[key]&&names.every(n=>profile.combinations.includes(n)))return;
 updateProfile(p=>{
  p.collection.skills[key]??=where;
  for(const n of names)p.collection.origins[n]??=where;
  p.combinations=unique([...p.combinations,...names])
 })
}
function finishForest(){
 if(!g.story||available('forest'))return;
 updateProfile(p=>{p.storyProgress.regions=unique([...p.storyProgress.regions,'forest']);p.chapters=unique([...p.chapters,6])})
}
function beginLog(){
 const hero=chosen,story=g.story;
 updateProfile(p=>{
  if(story)p.storyProgress.events=unique([...p.storyProgress.events,'oath']);
  const log=p.collection.log[hero]??={plays:0,clears:0};log.plays=(log.plays||0)+1
 });
 discover(g.primary)
}
// g owns the live battle. No live actor or RNG state is stored in the profile.
function currentRun(){
 if(!g||g.end!==undefined||g.training)return null;
 return {level:g.p.level,xp:g.p.xp,hp:g.p.hp,skills:{...g.lv},awake:g.awakenings.map(a=>a.name)}
}
function scoreRun(table,key,r){
 const info=table[key]??={plays:0,clears:0,kills:0};
 info.plays=(info.plays||0)+1;info.clears=(info.clears||0)+Number(r.won);
 info.kills=Math.max(info.kills||0,r.kills);
 if(r.won)info.time=Math.min(info.time||Infinity,r.time);
 const a=info.best;
 if(!a||r.won&&!a.won||r.won===a.won&&(r.zone==='soshi'&&r.won?r.time<a.time:r.kills>a.kills||r.kills===a.kills&&r.damage<a.damage))info.best=r;
 info.last=r
}
function saveRun(won){
 if(g.training)return;
 const run=g;
 const r=decorateRun({...record(),level:g.p.level,damage:g.loss,area:region(),won,hero:chosen,mode:pathMode,
  zone:g.zone,choices:g.selection.slice(),build:summary(),dodges:g.dodges});
 run.result=r;run.improved=[];
 const story=g.story;
 g.first=false;g.receipt=story&&won?{}:null;
 updateProfile(p=>{
  run.improved=fileResult(p.challengeRecords,r);
  const log=p.collection.log[r.hero]??={plays:1,clears:0};
  if(won)log.clears=(log.clears||0)+1;
  if(!log.best||won&&!log.best.won||won===log.best.won&&r.kills>log.best.kills)log.best=r;
  if(!story){
   const c=p.challengeRecords;
   scoreRun(c.characters,r.hero,r);scoreRun(c.regions,r.zone,r);
   c.byHero??={};scoreRun(c.byHero,r.zone+'-'+r.hero,r);c.last=r;
   return
  }
  p.bestTime=Math.max(p.bestTime,r.time);p.bestKills=Math.max(p.bestKills,r.kills);
  if(won){
   p.cleared=true;p.stars=Math.max(1,p.stars);p.rewards=unique([...p.rewards,'chief-stone']);
   p.chapters=unique([...p.chapters,6,7,8,9]);p.characters=unique([...p.characters,13]);
   p.storyProgress.regions=unique([...p.storyProgress.regions,'forest','soshi']);
   const prev=p.missions.soshi;
   p.missions.soshi={...prev,clear:true,best:Math.min(prev.best||Infinity,r.time),last:r}
  }
  p.last=r
 },g.receipt)
}
let ledgerState=null,lodge={x:151,y:110,t:0,walk:0,face:0,flip:false},nearby=null;
function hubInfo(){
 $('objective').textContent=profile.cleared?'★ '+profile.stars+'　첫 임무 완료':available('forest')?'첫 임무　·　소시 마을':'첫 임무　·　숲으로';

}
function returnHome(){
 if(g||book)Object.assign(lodge,{x:151,y:110,face:0,walk:0});
 g=null;book=null;setPath('story');$('talk').hidden=true;nearby=null;$('near').hidden=true
}
function interact(){
 if(!nearby||mode!=='lodge'||ledgerState)return;
 if(nearby.text){
  $('talk').textContent=nearby.name+'　“'+nearby.text+'”';$('talk').prepend(portraitTile(nearby.id));$('talk').hidden=false;
  lodge.talkUntil=lodge.t+3.5;return
 }
 openLedger(nearby.key)
}
$('near').onclick=interact;
for(const b of $('shortcuts').querySelectorAll('button'))b.onclick=()=>openLedger(b.dataset.page);
function lodgeKey(e){
 const k=e.code;
 if(ledgerState){
  if(k==='Escape'||k==='KeyB'&&ledgerState.kind==='skills'){closeLedger();return}
  if(ledgerState.kind==='house'){
   if(k==='ArrowRight'||k==='ArrowLeft'){ledgerState.step?.(k==='ArrowRight'?1:-1);return}
   if(ledgerState.answer&&['Digit1','Digit2','Numpad1','Numpad2'].includes(k)){ledgerState.answer(Number(k.at(-1))-1);return}
  }
  if(k==='Tab'){
   e.preventDefault();
   const controls=[...$('ledger').querySelectorAll('button:enabled,input:enabled')].filter(el=>el.getClientRects().length);
   const j=controls.indexOf(document.activeElement);
   const next=j<0?(e.shiftKey?controls.length-1:0):(j+(e.shiftKey?-1:1)+controls.length)%controls.length;
   controls[next]?.focus();return
  }
  const rows=[...$('spread').querySelectorAll('.entry:not(:disabled)')].sort((a,b)=>a.offsetTop-b.offsetTop);
  const n={KeyS:1,KeyW:-1,ArrowUp:-1,ArrowDown:1,ArrowRight:1,ArrowLeft:-1}[k];
  if(n&&rows.length){
   const j=rows.findIndex(el=>el.classList.contains('active'));
   const row=rows[(j+n+rows.length)%rows.length];
   row.focus();row.click();return
  }
  if(['Enter','Space'].includes(k)){
   const b=document.activeElement;
   if(b?.matches('#ledger button:enabled:not(.entry.active)'))b.click();
   else $('ledger').querySelector('.primary:not(:disabled)')?.click()
  }
  return
 }
 if(k==='Escape'){if(!$('talk').hidden)$('talk').hidden=true;else show('titleScreen');return}
 if(k==='KeyE'){interact();return}
 if((k==='Enter'||k==='Space')&&document.activeElement?.matches('#lodge button:enabled')){
  document.activeElement.click();return
 }
 const page={KeyM:'board',KeyC:'people',KeyB:'skills',KeyT:'practice',Enter:'board'}[k];
 if(page)openLedger(page);else held.add(k)
}
function spots(){
 const done=profile.cleared;
 return [
  {x:51,y:63,name:'임무 게시판',key:'board'},
  {x:270,y:63,name:'출입구',key:'board'},
  {x:42,y:134,name:'단원 기록장',key:'people'},
  {x:212,y:136,name:'기술 도감',key:'skills'},
  {x:284,y:117,name:'훈련장',key:'practice'},
  {x:done?77:103,y:done?106:85,id:12,name:'마그나',text:done?'촌장님이 아끼던 돌이야. 잘 간직해라.':'사냥이 끝나면 소시 마을에 들른다. 촌장님께 보고해야 하거든.'},
  {x:done?181:203,y:done?107:84,id:2,name:'노엘',text:knowsWater()?(done?'그때는 물이 빗나갈까 봐 걱정할 틈도 없었어.':'주민들 곁에서 보호막을 펼칠게. 그때 반격해!'):'아직 마력 조절이 어려워. 조금만 더 연습할게.'},
  ...(done?[{x:122,y:79,id:13,name:'바네사',text:'둘 다 첫 급료는 받았어? 성하 마을에 같이 가자.'}]:[])
 ]
}
function lodgeFloor(x,y){
 return x>=15&&x<=305&&y>=65&&y<=153&&
 ![[43,139,30,13],[212,141,28,12],[285,119,14,7],[12,87,12,10],[307,75,10,16]].some(([a,b,w,v])=>Math.abs(x-a)<w&&Math.abs(y-b)<v)
}
function paintLodge(dt){
 const h=lodge;
 if(!ledgerState)h.t+=dt;
 const [x,y]=ledgerState?[0,0]:input(),t=h.t;
 const valid=lodgeFloor;
 const speed=Math.min(.06,dt)*66;
 if(x||y){
  $('talk').hidden=true;
  if(valid(h.x+x*speed,h.y))h.x+=x*speed;
  if(valid(h.x,h.y+y*speed))h.y+=y*speed;
  h.walk+=speed;h.face=x?(y<0?3:1):y<0?2:0;h.flip=x<0
 }else h.walk=0;
 if(t>h.talkUntil)$('talk').hidden=true;
 const items=spots();
 nearby=items.filter(o=>dist(h,o)<(o.id===undefined?28:21)).sort((a,b)=>dist(h,a)-dist(h,b))[0];
 $('near').hidden=!nearby||ledgerState!==null||!$('talk').hidden;
 if(nearby){
  $('near').textContent='E　'+nearby.name;
  $('near').style.left=clamp(nearby.x/3.2,10,90)+'%';
  $('near').style.top=(nearby.y-36)/1.8+'%'
 }
 drawRoom(ctx,t,h,items)
}
