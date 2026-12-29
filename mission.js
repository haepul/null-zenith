'use strict';
// Story facts, progression gates and the playable encounter are separate.
const chapters=[
 {no:6,volume:1,party:['아스타','노엘','마그나'],unlock:'fire',event:'멧돼지 사냥을 마친 세 사람은 촌장에게 보고하러 간다. 마을 입구를 막은 마법의 안개는 아스타의 검으로 갈라낸다.'},
 {no:7,volume:1,party:['아스타','노엘','마그나'],unlock:'water',event:'광장에서는 히스 그라이스 일행이 얼음 마법으로 주민들을 위협한다. 아이가 도움을 청하는 순간, 물을 제어하지 못하던 노엘이 방어 마법 해룡의 둥지를 펼친다.'},
 {no:8,volume:2,party:['아스타','노엘','마그나'],event:'노엘이 주민들을 감싸는 동안 마그나의 마력은 바닥을 보인다. 남은 불꽃과 아스타의 검을 잇는 반격이 얼음 마도사의 허를 찌른다.'},
 {no:9,volume:2,party:['아스타','노엘','마그나'],event:'마을을 지킨 아스타는 촌장이 남긴 돌을 받는다. 닉도 마을을 지킬 마법기사가 되기로 마음먹는다.',pages:[
 ['얼음이 녹은 자리','마그나가 얼음 술사와 일행을 묶었지만 한 명은 물 마법으로 달아났다. 아스타의 옷자락에서 튀어나온 검은 새는 돌 하나를 물고 돌아왔다.'],
 ['촌장의 유품','촌장이 아끼던 돌이었다. 마을 사람들은 자신들을 지켜 준 아스타에게 그 돌을 맡겼다.'],
 ['남은 의문','심문을 시작하기도 전에 붙잡힌 이들은 얼음 속에서 목숨을 잃었다. 도망친 마법사가 실패를 보고하자, 수수께끼의 인물은 주인의 부활을 예고했다.'],
 ['닉의 약속','노엘이 뒤따라간 곳에는 촌장의 손자 닉과 아스타가 있었다. 닉은 언젠가 마법기사가 되어 마을을 지키겠다는 꿈을 품었다.']
 ]}
];
const sanctuary={x:342,y:277,r:23},gate={x:384,y:80},saveKey='null-zenith.soshi.v1';
const HUNT=160;
function initMission(){
 Object.assign(g,{area:'forest',chapter:6,safe:100,dome:0,waterOpen:false,ice:[],targets:[],splinters:[],
  phases:[],blocked:0,page:-1,announcement:'',until:0,combo:0,trailStart:0});

}
function announce(s,d=1.6){g.announcement=s;g.until=g.time+d}
function setArea(name){g.buffer=0;g.evade=null;g.area=name;g.enter=g.time;mixScene()}
function enterTown(){
 g.assist=g.nextCut=null;g.arrived=true;g.flee=[];g.map=buildVillage(g.seed);
 Object.assign(g.p,{x:384,y:373,attack:null,dash:0});
 for(const k of ['drops','dust','echoes','labels','trails','waves'])g[k]=[];
 g.fire=null;g.ult=null;g.camera=null;
 setArea('approach');announce('소시 마을　·　광장으로',2);tone('water')
}
function faceMage(){
 const e={boss:true,x:425,y:259,r:10,t:2,hp:14900,max:14900,phase:1,state:'rest',timer:1.25,
  kx:0,ky:0,tilt:0,flash:0,burn:0,stunTicks:0,exposed:0,turn:0};
 if(g.siege)e.hp=e.max=3300;
 sight(g.story?'얼음 마도사':'서리의 파수꾼');g.chapter=8;g.boss=e;g.enemies=[e];g.phases.push({phase:1,time:g.time});setArea('boss');
 g.battleStart=g.time;g.preHits=g.p.hits;g.preUses=g.uses;g.preCasts=g.casts;
}
function missionTick(dt){
 if(g.area==='road'&&g.story&&g.mistCut===undefined&&dist(g.p,gate)<=52){
  g.mistCut=g.time;announce('반마법으로 안개를 갈랐다',1);tone('air')
 }
 if(g.area==='road'&&g.flee.length){
  for(const e of g.flee){e.x+=Math.cos(e.a)*dt*85;e.y+=Math.sin(e.a)*dt*85;e.walk+=dt*15}
  if(g.time-g.enter>1)g.flee=[]
 }
 if(g.area==='forest'&&g.kills>=HUNT){
  finishForest();g.hunted=true;setArea('road');
  g.flee=g.enemies.filter(e=>e.hp>0).map(e=>({...e,a:bearing(g.p,e)}));g.enemies=[];g.p.attack=null;g.echoes=[];
  announce('사냥 완료　·　북쪽 소시 마을의 촌장에게 보고',2.2);tone('ready');
  for(const d of g.drops)d.pull=true
 }else if(g.area==='road'&&Math.abs(g.p.x-gate.x)<21&&g.p.y<90&&g.time-g.enter>1&&!g.drops.length)enterTown();
 else if(g.area==='approach'&&g.p.y<=313)startDefence();
 else if(g.area==='defend')defenceTick(dt);
 else if(g.area==='boss')bossTick(g.boss,dt)
}
function bossMultiplier(e){
 // Fire opens the guard. A successful water interception extends the counter window.
 if(e.exposed>0||g.combo>0)return 1.55;
 return e.state==='cast'?.68:e.state==='rest'?1.14:1
}
function unlockWater(){
 if(g.waterOpen)return;
 g.chapter=7;g.waterOpen=chapters[1].unlock==='water';g.support='water';
 if(g.story&&g.waterOpen&&!profile.abilities.includes('물의 보호막'))
  updateProfile(data=>{data.abilities=unique([...data.abilities,'물의 보호막']);data.chapters=unique([...data.chapters,7]);data.storyProgress.events=unique([...data.storyProgress.events,'water'])});
 charge(16);announce('아이의 외침에 깨어난 물의 보호막',1.25)
}
function phaseCheck(e){
 const next=e.hp<=e.max*.35?3:e.hp<=e.max*.70?2:1;
 if(next<=e.phase)return;
 for(let n=e.phase+1;n<=next;n++){
  g.phases.push({phase:n,time:g.time});
  if(n===2){
   unlockWater()
  }else{g.chapter=8;announce('마지막 반격',1.1)}
 }
 e.phase=next;e.state='rest';e.timer=1.36;e.turn=0;
 g.targets=[];tone('awaken');mixScene()
}
function telegraph(e){
 const n=e.turn++,tier=e.phase,p=g.p;
 e.state='cast';e.span=e.timer=tier===1?.9:tier===2?1.25:1.06;e.cued=false;
 const home=tier>1&&n%3===0;
 const target=(x,y,r,kind)=>{
  const o={x,y,r,kind};
  o.threat=dist(o,sanctuary)<r+sanctuary.r;
  if(o.threat)unlockWater();
  g.targets.push(o)
 };
 if(home)target(sanctuary.x,sanctuary.y,sanctuary.r,'home');
 if(!home||tier===3)target(p.x,p.y,tier===3?22:18,'aim');
 if(tier>1&&!home){
  const a=Math.atan2(p.y-e.y,p.x-e.x)+Math.PI/2+g.map.pattern.flanks[(n+tier)%8]*.16;
  for(const side of [-1,1])target(p.x+side*44*Math.cos(a),p.y+side*44*Math.sin(a),15,'frost')
 }
 if(tier===3&&home)target(e.x,e.y,16,'frost');
 tone('cue')
}
function discharge(e){
 // Snapshot circles hit once. Debris is visual only. Frost only affects walk speed.
 let hit=false,homeHit=false;
 for(const o of g.targets){
  g.scars.push({x:o.x,y:o.y,t:g.time});
  if(g.scars.length>10)g.scars.shift();
  if(o.threat&&!homeHit){
   homeHit=true;
   if(g.dome>0){if(g.kit?.id===2)waterCounter();
    g.deflected=g.time;markHit({x:sanctuary.x+21,y:sanctuary.y},0,'shield',4);g.blocked++;g.combo=3;charge(8);tone('block');pulse(sanctuary,37,'#9bfffd');burst(sanctuary,14,'#91ffff')
   }else{g.safe=Math.max(0,g.safe-(e.pillar?6:e.phase===2?6:8));if(!g.safe)g.fatal='주민 구역에 떨어진 얼음';burst(sanctuary,16,'#ff9148');tone('hurt')}
  }
  if(dist(o,g.p)<o.r+2)hit=true;
  if(o.kind==='frost')g.ice.push({...o,life:3.2});
  g.splinters.push({...o,life:.42});
 }
 if(g.targets.some(o=>o.threat)&&g.dome>0)fieldStudy?.record('defence');
 checkIceEvade(hit);
 if(hit&&g.p.inv<=0)takeHit(e.pillar?7:e.phase===3?12:9,e.pillar?'얼음 기둥':g.story?'얼음 마법':'파수꾼의 얼음 마법');
 g.targets=[];e.state='rest';e.timer=[0,1.45,1.27,1.52][e.phase];
 tone('smash')
}
function bossTick(e,dt){
 if(e.hp<=0){
  // A dead boss cannot resolve a queued attack.
  if(!g.p.hp||!g.safe){finish();return}
  phaseCheck(e);secureVillage();return
 }
 phaseCheck(e);
 for(const k of ['ice','splinters']){
  for(const o of g[k])o.life-=dt;
  g[k]=g[k].filter(o=>o.life>0)
 }
 g.dome=Math.max(0,g.dome-dt);g.combo=Math.max(0,g.combo-dt);
 e.exposed-=dt;e.burn-=dt;e.flash-=dt;
 if(e.stunTicks>0)e.stunTicks--;
 else{
  e.tilt*=.89;
  e.x=clamp(e.x+e.kx*dt,394,465);e.y=clamp(e.y+e.ky*dt,245,300);e.kx*=.89;e.ky*=.89;
  if(e.state==='rest'&&e.timer<.79){
   const dest=[[451,285],[402,255],[451,250],[405,288]][(e.turn+e.phase)%4];
   const a=Math.atan2(dest[1]-e.y,dest[0]-e.x);
   if(Math.hypot(dest[0]-e.x,dest[1]-e.y)>1){e.x+=Math.cos(a)*dt*47;e.y+=Math.sin(a)*dt*47}
  }
 }
 e.timer-=dt;
 if(e.state==='cast'&&!e.cued&&e.timer<.24){tone('ready');e.cued=true}
 if(e.timer<=0){if(e.state==='cast')discharge(e);else telegraph(e)}
}
function record(){
 return {time:g.end??g.time,kills:g.kills,hp:g.p.hp,safe:g.map.town?g.safe:null,
  awake:g.awakenings.map(a=>a.name),casts:g.casts,seed:g.seed,uses:g.uses,hits:g.p.hits,
  bossTime:g.battleStart?(g.end??g.time)-g.battleStart:null}
}
function secureVillage(){
 if(g.end!==undefined)return;
 if(!g.hunted||!g.arrived||!g.p.hp||!g.safe){finish();return}
 g.chapter=9;g.boss.hp=0;
 for(const k of ['marks','targets','ice','enemies','splinters','echoes','waves','rings','dust','labels','trails','bolts','storms','drops'])g[k]=[];
 Object.assign(g,{ult:null,fire:null,shield:0,ward:0,dome:0,signal:0,shake:0,until:0,notice:0});
 Object.assign(g.p,{moving:false,attack:null,dash:0,hurt:0,inv:0});
 held.clear();setArea('peace');closeRun(true)
}
function missionUI(){
 $('track').hidden=(!g.story&&!g.siege)||g.area==='peace';
 $('hud').classList.toggle('peace',g.area==='peace');
 const e=g.boss||g.crystal,battle=g.area==='boss';
 $('clock').hidden=battle;
 if(!g.story&&!g.siege)return;
 const label=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text};
 $('foe').hidden=!battle;
 if(battle){
  label('foeName',(g.story?'얼음 마도사　':'서리의 파수꾼　')+e.phase+'단계　'+Math.ceil(e.hp/e.max*100)+'%');
  $('bossBar').firstChild.style.transform='scaleX('+e.hp/e.max+')'
 }
 label('task',g.area==='forest'?'멧돼지 사냥　'+g.kills+' / '+HUNT:g.area==='road'?'소시 마을로　↑':'주민 보호　'+g.safe+' / 100');
 $('banner').classList.toggle('low',!!g.map.town&&g.p.y<248);
 $('banner').hidden=g.until<=g.time||g.notice>0;label('banner',g.announcement);
 const danger=g.targets.some(o=>o.threat);
 let msg='';
 if(g.area==='road')msg=(g.mistCut===undefined?'마법의 안개를 뚫고 북쪽으로':'열린 길로 이동')+'　·　'+Math.round(dist(g.p,gate)/16)+'칸';
 if(g.area==='approach')msg='아이가 도움을 청합니다　·　광장으로 이동';
 
 if(battle||g.area==='defend'){
  if(g.dome>0)msg=(g.story?'해룡의 둥지　':'물의 보호막　')+g.dome.toFixed(1)+'초';
  else if(danger)msg='주민 위험　·　'+(g.cool.water>0?'강타 적중 시 보호막 대기 −1.5초':(g.support==='fire'?'Q 교대 → ':'')+'K 물의 보호막');
  else if(g.combo>0||e.exposed>0)msg='방어 약화　·　반격 피해 +55%';
  else if(g.area==='defend')msg='얼음 기둥 파괴　'+g.broken+' / 6';
  else if(e.state==='rest')msg=g.support==='fire'&&!g.cool.fire?'K 화염으로 방어 약화':'반격 기회';
 }
 $('intel').hidden=!msg;label('intel',msg)
}
// One bounded noise loop and a quiet, changing ostinato. Both fade on pause.
let score;
function mixScene(){
 if(!audio)return;
 if(!score){
  const bus=audio.createGain(),air=audio.createGain(),filter=audio.createBiquadFilter();
  const noise=audio.createBufferSource(),buf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=ambientRoll()*2-1;
  bus.gain.value=0;bus.connect(audio.destination);noise.buffer=buf;noise.loop=true;
  noise.connect(filter).connect(air).connect(bus);noise.start();
  score={bus,air,filter,i:0};
  setInterval(()=>{
   if(!(g?.story||g?.siege)||mode!=='play'||g.end||!$('sound').checked)return;
   const phase=g.boss?.phase||0,i=score.i++;
   if(!phase&&i%2)return;
   const o=audio.createOscillator(),m=audio.createGain(),t=audio.currentTime;
   o.type=phase?'triangle':'sine';
   const motif=g.map.town?[0,7,3,0,10,7,2,-5]:[0,4,7,12,9,7,4,2];
   o.frequency.value=(phase?[0,110,98,82][phase]:g.area==='road'||g.map.town?147:196)*2**(motif[(phase?i:i/2)%8]/12);
   m.gain.setValueAtTime(.0001,t);m.gain.exponentialRampToValueAtTime(.054,t+.04);
   m.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(m).connect(bus);o.start();o.stop(t+1.15)
  },350)
 }
 const t=audio.currentTime,woods=g?.area==='forest';
 score.bus.gain.setTargetAtTime((g?.story||g?.siege)&&mode==='play'&&!g.end&&$('sound').checked?volume():0,t,g?.end?.45:.075);
 score.filter.frequency.setTargetAtTime(woods?1250:450,t,.65);
 score.air.gain.setTargetAtTime(woods?.049:.12,t,.65)
}
