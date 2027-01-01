'use strict';
const step=1/120,held=new Set();
let mode='titleScreen',g,audio,voices=0,keysound={},focusIndex=0,acc=0,last=0;
$('seed').value='28';
function tone(id){
 if(cues12[id])return playCue(id);
 if(!$('sound').checked||!audio||voices>=10||voices>=7&&!['hit','smash','block','boom'].includes(id))return;
 const t=audio.currentTime;
 if((keysound[id]??-1)>t-.04)return;
 keysound[id]=t;
 const [a,b,d,v,type]={
  wind:[1020,290,.085,.034,'sine'],boom:[98,29,.34,.24,'triangle'],water:[330,680,.24,.065,'sine'],
  awaken:[490,1470,.52,.08,'triangle'],ready:[880,1240,.17,.06,'sine'],hit:[460,65,.084,.105,'triangle'],smash:[152,34,.21,.17,'triangle'],
  air:[760,130,.11,.021,'sine'],block:[1120,665,.13,.045,'square'],
  hurt:[210,48,.17,.062,'sawtooth'],dash:[280,1150,.09,.035,'triangle'],
  gem:[860,1550,.075,.039,'sine'],level:[515,1030,.35,.06,'triangle'],
  cue:[128,72,.21,.05,'sawtooth']
 }[id];
 const o=audio.createOscillator(),m=audio.createGain();o.type=type;
 o.frequency.setValueAtTime(a*[.92,1,1.08][(g?.fx||ambientRoll)()*3|0],t);
 o.frequency.exponentialRampToValueAtTime(b,t+d);
 m.gain.setValueAtTime(Math.max(.0001,v*volume()),t);m.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(m).connect(audio.destination);voices++;
 o.onended=()=>{voices--;o.disconnect();m.disconnect()};o.start(t);o.stop(t+d)
}
function show(s,{resume=false}={}){
 // Keep directions within a run. A restart from the pause menu is a new run.
 if(resume||s==='pause'||(mode==='play'&&s==='choose')||(mode==='choose'&&s==='play')){
  for(const key of held)if(!isWalk(key))held.delete(key)
 }else held.clear();
 if(s!=='after')walkKeys.clear();
 if(s==='home'){s='lodge';returnHome()}
 $('lodge').hidden=s!=='lodge';
 $('ledger').hidden=true;ledgerState=null;
 if(s!=='play')$('drill').hidden=true;
 if(s==='lodge')hubInfo();
 if(s==='play')$('restart').textContent=g.training?'표적 초기화':'같은 시드 재도전';
 if(s==='play')last=performance.now();
 if(g&&s!=='play')g.buffer=0;
 document.activeElement?.blur();
 mode=s;acc=0;mixScene();
 for(const e of ['titleScreen','home','choose','pause','result','closet','after'])$(e).hidden=e!==s;
 $('ending').hidden=s!=='won'&&s!=='lost';
 $('hud').hidden=s!=='play';
}
function enableAudio(){
 if(!$('sound').checked||!window.AudioContext)return;
 const mute=()=>{audio=null;$('sound').checked=false};
 try{
  if(!audio){audio=new AudioContext({latencyHint:'interactive'});soundBank(audio)}
  audio.resume().catch(mute)
 }catch{mute()}
}
$('sound').onchange=()=>{enableAudio();mixScene()};
function start(zone=pathMode==='story'?'story':g?.zone||'forest',rules=RULESET){
 if(!['pause','after','result','lodge'].includes(mode))return;
 if(!['forest','story','soshi','practice'].includes(zone)||((zone==='story')!==(pathMode==='story')))return;
 if(pathMode!=='story'&&(!canUse(chosen)||zone!=='practice'&&!available(zone)))return;
 enableAudio();
 if(pathMode==='story')applyHero(0);
 const seed=Number($('seed').value.replace(/\D/g,'')||871);
 $('seed').value=seed;
 const streams=generators(seed);
 const p={x:384,y:272,r:5,hp:100,max:100,dx:1,dy:0,speed:64,power:15,period:.65,range:39,echo:0,cool:1.2,magnet:36,cd:0,dash:0,inv:0,hurt:0,wait:0,hits:0,attacks:0,walk:0,moving:false,level:1,xp:0,need:4};
 g={rules,marks:[],scars:[],seed,p,streams,map:zone==='practice'||zone==='soshi'?{}:buildForest(seed,zone==='story',streams),
  offer:streams.rewardRng,spawn:streams.enemyRng,fx:streams.visualRng,particles:streams.visualRng,scenery:streams.visualRng,
  plan:zone==='forest'?schedule90(streams.enemyRng,rules):[],cursor:0,pack:seed^streamTags.enemyRng,streak:0,comboBest:0,killTick:-Infinity,fatal:'',rushHits:0,time:0,ticks:0,next:0,elite:61,num:0,kills:0,camera:null,tiers:Array(8).fill(0),enemies:[],dust:[],drops:[],labels:[],echoes:[],trails:[],rings:[],choices:[],safety:0};
 Object.assign(g,{zone,fireOnly:zone==='forest'&&(draft.fireOnly||!knowsWater()),siege:zone==='soshi',training:zone==='practice',selection:[],dodges:0});
 initArts();if(g.story){g.elite=90;initMission()}
 if(g.training)beginDrill();
 else{
  if(g.siege){initMission();g.hunted=true;enterTown();g.waterOpen=true;g.support='water';g.p.y=312;startDefence()}
  beginLog()
 }
 beginGuide();fieldStudy?.begin();show('play')
}
function pause(){
 if(!g||!['play','choose','pause'].includes(mode))return;
 $('pauseKit').textContent=g.kit?kitDetails(g.kit.id):'';
 if(mode!=='pause'){pauseFrom=mode;$('build').textContent=summary()||'WASD · 방향키 이동　 Space 회피';show('pause')}
 else show(pauseFrom,{resume:true})
}
function finish(){
 if(g.end!==undefined)return;
 closeRun(!g.story&&!g.siege&&g.p.hp>0)
}
$('play').onclick=()=>{if(mode==='home'){if(pathMode==='story')pages('intro');else start()}};
$('roll').onclick=()=>{$('seed').value=Math.floor(Math.random()*999999)+1};
$('restart').onclick=()=>{if(mode==='pause'){$('seed').value=g.seed;fieldStudy?.record('retry',{sameSeed:true});start(undefined,g.rules)}};
$('stop').onclick=$('resume').onclick=pause;
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>show('home'));
function axis(a,b){return +(held.has(a)||held.has(b))}
function input(){
 let x=axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft'),y=axis('KeyS','ArrowDown')-axis('KeyW','ArrowUp'),d=Math.hypot(x,y)||1;return [x/d,y/d]
}
window.addEventListener('keydown',e=>{
 const k=e.code;
 if(k==='Tab'&&mode==='closet')e.preventDefault();
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(mode==='result'&&!$('copyBox').hidden&&k!=='Escape'&&k!=='Enter')return;
 // Let the browser move the caret and edit seeds and challenge codes.
 if(ledgerState&&e.target.tagName==='INPUT'&&!['Tab','Enter','Escape'].includes(k))return;
 if(k==='Space'||k.startsWith('Arrow')||k==='Enter')e.preventDefault();
 if(e.repeat||held.has(k))return;
 if(e.target.id==='volume'&&mode==='pause'&&k.startsWith('Arrow')){
  $('volume').value=+$('volume').value+(['ArrowRight','ArrowUp'].includes(k)?5:-5);$('volume').dispatchEvent(new Event('change'));return
 }
 if(mode==='pause'&&pauseFrom==='play'&&isWalk(k)){held.add(k);return}
 if(mode==='after'&&book.which==='intro'&&k==='KeyE'){
  if(!book.row&&!book.spoke){
   book.spoke=true;showPagePortrait(1);$('storyline').textContent='유노　“누가 먼저 마법제가 되는지, 여기서 한 약속은 잊지 마.”';
   $('walkHint').textContent='E 다음';return
  }
  advance();return
 }
 if(mode==='after'&&book.which==='intro'&&book.row===0&&isWalk(k)){walkKeys.add(k);return}
 if(ledgerState||mode==='lodge'){lodgeKey(e);return}
 if(mode==='choose'&&k==='KeyB'){openLedger('skills');return}
 if(mode==='result'&&$('copyBox').hidden&&!g.story&&k==='KeyC'){swapHero();return}
 if(mode==='play'&&e.target===$('stop')&&(k==='Enter'||k==='Space')){e.target.click();return}
 if(mode==='play'&&g.training&&practiceKey(k))return;
 if(menuKey(e))return;
 if(mode==='play'&&g.notice>0&&k==='Enter'){g.notice=0;return}
 if(mode==='home'&&k==='KeyC'&&document.activeElement!==$('seed')){openCloset();return}
 if(mode==='closet'){closetKey(k);return}
 if(mode==='choose'){
  const focused=document.activeElement;
  if((k==='Enter'||k==='Space')&&focused?.matches('#choose button')){
   focused.click();return
  }
  if(k==='Enter')pick(focusIndex);
  if(['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(k))select(focusIndex-1);
  if(['ArrowDown','ArrowRight','KeyS','KeyD'].includes(k))select(focusIndex+1);
  if(k.startsWith('Digit'))pick(+k.slice(-1)-1);
  return
 }
 if(k==='Escape'){pause();return}
 if(mode!=='play')return;
 held.add(k);
 if(g.kit&&(k==='KeyE'||k==='KeyR'))useSkill(k==='KeyE'?0:1);
 if(k==='KeyK')support();
 if(k==='KeyJ')ultimate();
 if(k==='KeyQ')swapSupport();
 if(k==='Space'){fieldStudy?.record('dodgeInput',{cooldown:g.p.cd},true);if(g.p.cd<=0)dodgeNow();else if(g.p.cd<=.1+1e-8)g.buffer=g.ticks+12}
});
function dodgeNow(){
  beginEvade();g.dodges++;const p=g.p,[x,y]=input();if(x||y){p.dx=x;p.dy=y}
  if(g.kit)onDodge();
  p.dash=.18;p.cd=p.cool;p.inv=Math.max(p.inv,.12);
  ghost();burst(p,10,'#e9c685');tone('dash');g.buffer=0
}
window.addEventListener('keyup',e=>{held.delete(e.code);walkKeys.delete(e.code)});
function blurGame(){walkKeys.clear();held.clear();if(g)g.buffer=0;if(mode==='play')pause()}
window.addEventListener('blur',blurGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame()});
function ghost(){if(minimal())return;g.trails.push({...g.p,ttl:.15})}
function burst(o,n,k,angle){
 if(minimal()||!$('particles').checked)return;
 for(let i=0;i<n&&g.dust.length<72;i++){
  const a=angle===undefined?g.particles()*TAU:angle+g.particles()*1.9-.95,v=25+g.particles()*66;
  g.dust.push({x:o.x,y:o.y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-17,ttl:.08+g.particles()*.17,k})
 }
}
function clear(x,y,r){
 if(g.map.town)return inSquare(x,y,r);
 if(g.training)return x>249&&x<519&&y>220&&y<323;
 return passable(g.map,x,y,r)
}
function move(o,x,y){
 if(o.dummy)return;
 if(clear(o.x+x,o.y,o.r))o.x+=x;
 if(clear(o.x,o.y+y,o.r))o.y+=y
}
function spawn(t,angle){
 const r=g.spawn,p=g.p,elite=t===2,rad=elite?11:6;
 const phase=angle??r()*TAU,walk=g.scenery()*5;
 for(let i=0;i<40;i++){
  const a=phase+i*2.4,d=105+(i*31%57),x=p.x+d*Math.cos(a),y=p.y+d*Math.sin(a);
  if(!g.map.access[rad](x,y)||g.enemies.some(o=>Math.hypot(o.x-x,o.y-y)<18))continue;
  sight(["멧돼지","돌진 멧돼지","정예 멧돼지"][t]);let hp=g.story&&g.time>=90?[30,48,195][t]:[24,42,160][t];
  g.enemies.push({x,y,t,r:rad,hp,max:hp,walk,cd:.45,dx:0,dy:1,state:'hunt',timer:0,stunTicks:0,flash:0,kx:0,ky:0,block:0});break
 }
}
function wave(){
 if(!g.story){
  while(g.cursor<g.plan.length&&g.plan[g.cursor].tick<=g.ticks){
   const item=g.plan[g.cursor++];
   if(g.enemies.length<66||item.type===2)spawn(item.type,item.angle)
  }
  return
 }
 if(g.time>=g.next){
  g.num++;
  if(g.enemies.length<66){
   if(g.rules==='01')spawn(packType(g.num,g.time,g.pack,true));
   else{
    const item=openingPack(g,g.num,g.time,g.pack,g.spawn(),true);
    spawn(item.type,item.angle)
   }
  }
  g.next+=g.rules!=='01'&&g.time<19?4.7:(g.time<18?2.8:g.time<45?1.7:g.time<90?1.28:g.time<145?.95:.81)+(g.kills>147?.32:0)
 }
 if(g.time>=g.elite){spawn(2);g.elite+=18}
}
function hunt(e,dt){
 e.flash-=dt;e.block-=dt;
 e.burn=Math.max(0,(e.burn||0)-dt);e.slow=Math.max(0,(e.slow||0)-dt);
 e.tilt=(e.tilt||0)*.90;
 if(e.stunTicks>0){e.stunTicks--;return}
 if(e.hp<=0)return;
 if(g.kit){
  if(e.stop>g.time)return;
  if(e.lock>g.time&&e.state!=='rest')return;
  if(g.kit.id===7&&g.kit.ult>0&&e.t!==2)dt*=.45
 }
 const p=g.p,d=dist(p,e)||.001;
 e.timer-=dt;e.cd-=dt;
 move(e,e.kx*dt,e.ky*dt);e.kx*=.90;e.ky*=.90;
 if(e.state==='warn'){
  if(g.ticks%9===0)burst(e,2,'#eed49d',Math.atan2(-e.dy,-e.dx));
  if(e.timer<=0){e.state='charge';e.timer=.46}
 }else if(e.state==='charge'){
  const speed=e.t===2?240:208;
  const x=e.x,y=e.y;move(e,e.dx*speed*dt,e.dy*speed*dt);
  e.walk+=dt*22;
  if(e.timer<=0||(x===e.x&&y===e.y)){e.state='rest';e.timer=.97}
 }else if(e.state==='rest'){
  if(e.timer<=0){e.state='hunt';e.cd=1.45}
 }else{
  e.dx=(p.x-e.x)/d;e.dy=(p.y-e.y)/d;
  if(e.t&&!(e.sealed>g.time)&&d<(e.t===2?102:86)&&e.cd<=0){
   if(g.kit)launchHex(e);
   e.state='warn';e.timer=e.t===2?1.04:.76;tone('cue')
  }else{
   let x=e.dx,y=e.dy;
   for(const o of g.enemies){
    if(e===o||o.hp<=0)continue;
    const l=dist(e,o),min=e.r+o.r+1;
    if(l<min){const f=(min-l)*.16/Math.max(.1,l);x+=(e.x-o.x)*f;y+=(e.y-o.y)*f}
   }
   const v=(27+Math.min(g.story?10:19,g.time*.20)+e.t*3)*dt*(e.burn>0?.38:e.slow>0?.62:1)/Math.max(1,Math.hypot(x,y));
   let ox=e.x,oy=e.y;
   move(e,x*v,y*v);
   if(ox===e.x&&oy===e.y)move(e,-y*v,x*v);
   e.walk+=dt*10
  }
 }
 checkEvade(e);
 if(e.state!=='rest'&&e.state!=='warn'&&dist(p,e)<p.r+e.r&&p.inv<=0){
  takeHit((g.story?[3,5,8]:[6,10,18])[e.t],e.state==='charge'?'멧돼지 돌진':e.t===2?'정예 멧돼지':'멧돼지 접촉');
  e.kx=-e.dx*78;e.ky=-e.dy*78
 }
}
// Remove distant stragglers. If surrounded, spread one sector along a walkable exit.
function escapeLane(){
 const p=g.p;
 let best=null,rank=Infinity;
 for(let i=0;i<12;i++){
  const x=Math.cos(i*TAU/12),y=Math.sin(i*TAU/12);
  if(![7,14,21,28].every(d=>clear(p.x+x*d,p.y+y*d,p.r)))continue;
  const lane=g.enemies.filter(e=>dist(e,p)<37&&(e.x-p.x)*x+(e.y-p.y)*y>dist(e,p)*.69);
  if(!lane.length)return;
  if(lane.length<rank){best=lane;rank=lane.length}
 }
 if(best)for(const e of best){
  const a=Math.atan2(e.y-p.y,e.x-p.x);e.kx=Math.cos(a)*162;e.ky=Math.sin(a)*162
 }
}
function tick(){
 const dt=step,p=g.p,oldX=p.x,oldY=p.y;
 g.time=++g.ticks*dt;
 if(g.marks.length)g.marks=g.marks.filter(h=>g.ticks-h.start<h.life);
 
 if(!g.training&&(!g.story&&!g.siege||g.area==='forest'))wave();
 for(const k of ['hurt','cd','inv'])p[k]=p[k]-dt<1e-8?0:p[k]-dt;
 if(g.buffer){
  if(g.ticks>g.buffer)g.buffer=0;
  else if(!p.cd)dodgeNow()
 }
 const [x,y]=input();p.moving=!!(x||y);
 if(p.dash>0){
  const v=201*Math.min(dt,p.dash);move(p,p.dx*v,p.dy*v);
  p.dash-=dt;if(g.ticks%4===0)ghost()
 }else if(p.moving){
  const ox=p.x,oy=p.y;
  p.dx=x;p.dy=y;const v=p.speed*dt*(g.kit?mobility():1)*(g.ice?.some(o=>dist(p,o)<o.r)?.56:1);move(p,x*v,y*v);const delta=Math.hypot(p.x-ox,p.y-oy);
  p.moving=delta>.0001;p.walk+=delta
 }
 if(!p.moving)p.walk=0;
 if(p.x!==oldX||p.y!==oldY){
  fieldStudy?.record('move');learned('walk');leaveTrail(p)
 }
 artsTick(dt);
 if(g.story||g.siege)missionTick(dt);
 if(g.end!==undefined)return;
 if(g.training)drillTick(dt);
 else if(!g.map.town){
 for(const e of g.enemies)hunt(e,dt);
 g.enemies=g.enemies.filter(e=>(e.hp>0||e.stunTicks>0)&&dist(e,p)<263);
 if(g.ticks%15===0)escapeLane();
 }
 for(const o of g.drops){
  const d=dist(o,p);
  if(d<p.magnet)o.pull=true;
  if(!o.pull)continue;
  if(d<6){fieldStudy?.record('experience');learned('gem');g.collected=g.time;o.gone=true;p.xp+=o.value;tone('gem');burst(o,3,'#68fff5')}
  else{o.x+=(p.x-o.x)*dt*198/d;o.y+=(p.y-o.y)*dt*198/d}
 }
 g.drops=g.drops.filter(o=>!o.gone);

 for(const k of ['labels','dust','trails','rings']){
  for(const o of g[k]){
   o.ttl-=dt;
   if(k==='dust'){o.x+=dt*o.vx;o.y+=dt*o.vy;o.vy+=208*dt}
   if(k==='labels')o.y-=dt*25
  }
  g[k]=g[k].filter(o=>o.ttl>0)
 }
 guideTick();
 if(g.sweep)sweepCrystals();
 if(!p.hp||g.safe===0||(!g.story&&!g.siege&&!g.training&&g.ticks>=10800))finish();
 else if(p.xp>=p.need)choose()
}
