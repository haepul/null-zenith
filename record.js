'use strict';
// A whole profile is committed with one setItem. The old record stays readable.
const profileKey='null-zenith.profile.v4',settings=['particles','sound','cinema','shake','numbers','minimal'];
const unique=xs=>[...new Set(xs)];
const clockText=seconds=>[Math.floor(seconds/60),Math.floor(seconds%60)].map(n=>String(n).padStart(2,'0')).join(':');
function volume(){return Number($('volume').value)/100}
function migrate(old={}){
 checkRecord(old);
 const clear=!!(old.cleared||old.missions?.soshi?.clear),last=old.last||{},c=old.collection||{};
 const p={...old,version:4,cleared:clear,stars:Math.max(old.stars||0,+clear),
  chapters:unique([1,2,3,4,5,...old.chapters||[],...(clear?[6,7,8,9]:[])]),
  characters:unique([0,2,12,...old.characters||[],...(clear?[13]:[])]),
  abilities:unique(['화염 지원',...old.abilities||[],...(clear?['물의 보호막']:[])]),
  combinations:unique([...(old.combinations||[]),...last.awake||[],...c.awakenings||[]]),
  rewards:unique([...old.rewards||[],...(clear?['chief-stone']:[])]),kikka:!!old.kikka,
  bestTime:Math.max(old.bestTime||0,last.time||0),bestKills:Math.max(old.bestKills||0,last.kills||0),
  missions:{...old.missions,soshi:{...old.missions?.soshi,clear}},
  settings:{particles:true,volume:72,sound:true,cinema:true,shake:true,numbers:true,minimal:false,...old.settings},
  collection:{...c,skills:{...c.skills},enemies:unique(c.enemies||[]),log:{...c.log},origins:{...c.origins}},
  challengeRecords:{characters:{},regions:{},recent:[],bests:{},...old.challengeRecords},
  storyProgress:{events:[],regions:[],...old.storyProgress}};
 if(clear||p.abilities.includes('물의 보호막'))p.storyProgress.regions=unique([...p.storyProgress.regions,'forest']);
 if(clear)p.storyProgress.regions=unique([...p.storyProgress.regions,'soshi']);
 if(!(old.version>=3)){
  if(clear||last.mode==='story')p.storyProgress.events.push('oath');
  for(const key of p.combinations){
   const id=key==='이중 월식'?'blade':key==='폭풍의 눈'?'wind':null;
   if(id){p.collection.skills[id]='이전 기록';p.collection.skills[arts[id].passive]='이전 기록'}
  }
 }
 refreshLog(p);return p
}
function checkRecord(p){
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const fail=()=>{throw Error('저장 형식 확인 필요')};
 if(!object(p)||p.version!==undefined&&![1,2,3,4].includes(p.version))fail();
 for(const v of [p.settings,p.last,p.missions,p.missions?.soshi,p.collection,p.storyProgress,p.challengeRecords,
 p.collection?.skills,p.collection?.log,p.collection?.origins,p.challengeRecords?.bests,p.challengeRecords?.byHero,p.challengeRecords?.last,p.challengeRecords?.regions,p.challengeRecords?.characters])
  if(v!==undefined&&!object(v))fail();
 const records=p.challengeRecords;
 const validRow=r=>object(r)&&typeof r.code==='string'&&Number.isInteger(r.hero)&&!!roster[r.hero]&&
  ['forest','soshi','story'].includes(r.zone)&&typeof r.won==='boolean'&&typeof r.difficulty==='string';
 if(records?.recent!==undefined&&(!Array.isArray(records.recent)||!records.recent.every(r=>validRow(r)&&Array.isArray(r.awake)&&Number.isFinite(r.time))))fail();
 for(const row of Object.values(records?.bests||{}))if(!validRow(row)||!object(row.stats)||!Object.values(row.stats).every(Number.isFinite))fail();
 for(const v of [p.chapters,p.characters,p.collection?.unlocked])
  if(v!==undefined&&(!Array.isArray(v)||!v.every(Number.isInteger)))fail();
 for(const v of [p.abilities,p.combinations,p.rewards,p.last?.awake,p.storyProgress?.regions,p.storyProgress?.events,p.collection?.enemies,p.collection?.awakenings])
  if(v!==undefined&&(!Array.isArray(v)||!v.every(x=>typeof x==='string')))fail();
 if(!Object.values(p.collection?.skills||{}).every(s=>typeof s==='string'))fail();
 if(!Object.values(p.collection?.origins||{}).every(s=>typeof s==='string'))fail();
 for(const n of [p.stars,p.bestTime,p.bestKills,p.last?.time,p.last?.kills,p.settings?.volume,p.missions?.soshi?.best])
  if(n!==undefined&&!Number.isFinite(n))fail();
 for(const v of [p.cleared,p.missions?.soshi?.clear,...settings.map(k=>p.settings?.[k])])
  if(v!==undefined&&typeof v!=='boolean')fail();
 for(const dict of [p.collection?.log,p.challengeRecords?.byHero,p.challengeRecords?.regions,p.challengeRecords?.characters]){
  for(const r of Object.values(dict||{})){
   if(!object(r))fail();
   for(const n of [r.plays,r.clears,r.kills,r.time])if(n!==undefined&&!Number.isFinite(n))fail();
   if(r.best!==undefined&&!object(r.best))fail()
  }
 }
}
function refreshLog(p){
 const s=p.storyProgress,c=p.collection;
 s.current=p.chapters.includes(10)?'kikka':p.cleared?'return':s.regions.includes('forest')?'soshi':'lodge';
 s.chapters=p.chapters;s.abilities=p.abilities;
 if(p.cleared)s.events=unique([...s.events,'oath','star']);
 c.unlocked=unique([...p.characters,...c.unlocked||[],...(s.events.includes('oath')?[1]:[])]);
 c.awakenings=p.combinations;
}
let testProfile;
function loadProfile(){
 if(observing)return migrate(testProfile?JSON.parse(testProfile):{});
 const raw=localStorage.getItem(profileKey)??localStorage.getItem('null-zenith.profile.v3')??localStorage.getItem('null-zenith.profile.v2')??localStorage.getItem(saveKey);
 return migrate(raw===null?{}:JSON.parse(raw))
}
let profile=migrate(),dirty=[],writing=false;
try{profile=loadProfile()}catch{$('retrySave').hidden=false}
for(const k of settings)$(k).checked=profile.settings[k]!==false;
$('volume').value=profile.settings.volume;
function updateProfile(update,receipt=null){
 // Mission rewards are published only after the locked write succeeds.
 if(!receipt){update(profile);refreshLog(profile)}
 dirty.push({update,receipt});persist()
}
async function persist(){
 if(writing)return;
 writing=true;
 const commit=()=>{
  const fresh=loadProfile();
  const settled=[];
  for(const {update,receipt} of dirty){
   if(receipt)settled.push([receipt,!fresh.cleared]);
   update(fresh)
  }
  refreshLog(fresh);checkRecord(fresh);
  if(observing)testProfile=JSON.stringify(fresh);else localStorage.setItem(profileKey,JSON.stringify(fresh));
  profile=fresh;dirty=[];$('retrySave').hidden=true;
  for(const [receipt,first] of settled){
   if(g?.receipt!==receipt)continue;
   g.first=first;g.receipt=null;g.starStart=g.wrapTime;
   if(mode==='won'||mode==='result')showAward();if(mode==='result')paintCard(g.result,g.improved)
  }
 };
 try{
  if(!observing&&navigator.locks)await navigator.locks.request(profileKey,commit);
  else commit()
 }catch{$('retrySave').hidden=false}
 finally{
  writing=false;
  if(mode==='lodge')hubInfo();
  if(dirty.length&&$('retrySave').hidden)persist()
 }
}
$('retrySave').onclick=persist;
window.addEventListener('storage',event=>{
 if(observing||event.key!==profileKey||dirty.length||writing)return;
 try{profile=loadProfile();if(mode==='lodge')hubInfo()}catch{$('retrySave').hidden=false}
});
for(const k of [...settings,'volume'])$(k).addEventListener('change',()=>{
 const v=k==='volume'?+$('volume').value:$(k).checked;
 updateProfile(data=>data.settings[k]=v)
});
