'use strict';
let pauseFrom='play',book=null,route=0;
function gameState(){
 const battle=()=>g.area==='boss'?'BOSS':g.map.town?'VILLAGE':'FOREST';
 return mode==='play'?battle():({titleScreen:'TITLE',lodge:'HUB',home:'HUB',closet:'HUB',after:'STORY',choose:'LEVEL_UP',pause:'PAUSED',won:'VICTORY',lost:'DEFEAT',result:'RESULT'})[mode]
}
function region(){
 return g.story?(g.area==='road'?'숲 · 북쪽 길':g.battleStart?'소시 마을 · 파수꾼':g.arrived?'소시 마을 · 광장':'첫 임무의 숲'):g.siege?'소시 마을 · 자유 도전':'첫 임무의 숲 · 자유 도전'
}
const stories={
 intro:[
 ['하제 마을','마법제가 되자고 약속한 두 소년. 수여식에서 빈손이던 아스타에게도 첫 대결 중 검이 깃든 마도서가 찾아왔다.',[0,1]],
 ['마법기사단 입단 시험','실전 대결을 마친 164번 유노는 금색의 여명을 택했다. 165번 아스타는 야미의 제안을 받아들였다.',[1,0,3]],
 ['검은 폭우 아지트','입단 의식을 마치고 로브를 받은 아스타가 또 다른 신입 노엘을 만났다. 마그나를 따라 첫 사냥에 나서자.',[12,0,2]]
 ],
 return:chapters[3].pages.map(([h,s])=>[h,s,[12,0,2]])
};
function pages(which){
 if(which!=='intro'&&which!=='return')return;
 book={which,row:0,x:130,y:109,face:1,flip:false,time:0,stride:0};show('after');readPage()
}
function readPage(){
 walkKeys.clear();$('walkHint').hidden=book.which!=='intro'||book.row!==0;
 $('walkHint').textContent='WASD · 방향키 이동　 E 대화';
 const pages=stories[book.which],entry=pages[book.row];
 $('chapter').textContent=entry[0]+'　 '+(book.row+1)+' / '+pages.length;
 $('storyline').textContent=entry[1];
 $('next').textContent=(book.row<pages.length-1?'다음':book.which==='intro'?'출동':book.which==='return'?'결과':'거점으로')+'　Enter'
}
function advance(skip=false){
 if(mode!=='after')return;
 if(!skip&&++book.row<stories[book.which].length){readPage();return}
 if(book.which==='intro')start('story');
 else reportRun()
}
$('next').onclick=()=>advance();$('skip').onclick=()=>advance(true);

$('enterHub').onclick=()=>show('home');
function closeRun(won){
 if(g.end!==undefined)return;
 fieldStudy?.record(won?'clear':'death',{reason:g.fatal,kills:g.kills,damage:g.loss});
 g.end=g.time;g.won=won;g.wrapTime=0;g.buffer=0;g.assist=g.nextCut=null;
 saveRun(won);
 show(won?'won':'lost');
 $('starArt').hidden=true;
 if(won&&g.story)showAward();
 else{
  $('endText').textContent=won?g.siege?'소시 마을 방어 성공':'90초 생존':g.safe===0?'주민 보호 실패':'쓰러졌습니다';
  $('unlock').textContent=won?summary():region()+'　·　'+g.fatal
 }
 $('toReport').textContent=won&&g.story?'귀환 이야기　Enter':'결과 보기　Enter';
 if(won)tone('awaken')
}
function showAward(){
 const pending=!!g.receipt;
 $('endText').textContent=g.first?'기사단의 별을 받았습니다':'소시 마을을 지켰습니다';
 $('unlock').textContent=pending?'첫 임무 완료　·　기록 저장 대기':g.first?'첫 임무 완료　·　자유 도전 해금':'첫 임무 완료　·　별 보유 중';
 $('starArt').hidden=!g.first;
 if(g.first)starFrame(0);
 if(mode==='result'){
  $('awardLine').textContent=pending?'기록 저장 대기':(g.first?'★ 최초 보상　별 1개':'★ 보유한 별 1개')+'　·　데모 완료';
  $('advice').textContent=pending?'저장 중입니다.':'아지트에서 다른 단원으로 자유 도전에 나서 보세요.'
 }
}
function endingTick(dt,now){
 if(document.hidden)return;
 g.wrapTime+=dt;
 if(g.won){
  if(g.story||g.siege){g.peaceTime=g.wrapTime;render(now)}
  if(g.first)starFrame(g.wrapTime-g.starStart)
 }else{if(!g.p.hp&&g.wrapTime<.86)render(now);if(g.wrapTime>=1.15)reportRun()}
}
function toReport(skip=false){
 if(mode!=='lost'&&mode!=='won')return;
 if(g.story&&g.won&&!skip)pages('return');else reportRun()
}
$('toReport').onclick=()=>toReport();
const routes=Array.from($('routes').children);
function focusRoute(i){
 route=(i+3)%3;
 routes.forEach((el,n)=>el.classList.toggle('selected',n===route))
}
function retry(i){
 if(mode!=='result')return;
 if(i===2){show('home');return}
 draft.fireOnly=g.fireOnly;
 $('seed').value=i===0?g.seed:(g.seed+1+Math.floor(Math.random()*99999998))%1000000000;
 fieldStudy?.record('retry',{sameSeed:i===0});
 start(undefined,i===0?g.rules:RULESET)
}
routes.forEach((el,i)=>{el.onclick=()=>retry(i);el.onpointermove=()=>focusRoute(i)});
function menuKey(e){
 const k=e.code;
 if(mode==='titleScreen'){if(k==='Enter'||k==='Space')show('home');return true}
 if(mode==='after'){if(k==='Enter')advance();if(k==='Escape')advance(true);return true}
 if(mode==='won'||mode==='lost'){
  if(k==='Enter'||k==='Escape'||k==='Space')toReport(k==='Escape');return true
 }
 if(mode==='result'){
  if(!$('copyBox').hidden){if(k==='Escape'||k==='Enter')$('closeCopy').click();return true}
  if(k==='Tab')return true;
  if(k.startsWith('Arrow'))document.activeElement?.blur();
  if((k==='Enter'||k==='Space')&&document.activeElement.matches('#result button')){
   document.activeElement.click();return true
  }
  if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(k))focusRoute(route-1);
  if(['ArrowRight','ArrowDown','KeyD','KeyS','Tab'].includes(k)){e.preventDefault();focusRoute(route+1)}
  if(k==='Enter'||k==='Space')retry(route);
  if(k==='Escape')retry(2);
  return true
 }
 if(k==='Escape'&&['play','pause','choose'].includes(mode)){pause();return true}
 if(mode==='home'&&k==='Escape'){show('titleScreen');return true}
 if((k==='Enter'||k==='Space')&&['pause','home'].includes(mode)){
  const el=document.activeElement;
  if(el.matches('button,input[type=checkbox]'))el.click();
  else if(mode==='home'&&k==='Enter')$('play').click();
  else if(mode==='pause'&&k==='Enter')pause();
  return true
 }
 return false
}
// Six destructible ice sources. The next one appears as soon as the current one breaks.
function startDefence(){
 setArea('defend');g.broken=0;unlockWater();makePillar();
 announce('노엘의 물 방어　·　K로 주민 보호',2)
}
function makePillar(){
 const [x,y]=g.map.pattern.sites[g.broken];
 const e={pillar:true,x,y,hp:1450,max:1450,r:10,t:2,phase:2,state:'rest',turn:0,timer:1.8,flash:0,tilt:0,stunTicks:0,exposed:0,burn:0};
 if(g.siege)e.hp=e.max=235;sight('얼음 기둥');g.enemies=[e];g.crystal=e
}
function defenceTick(dt){
 const e=g.crystal;
 if(e.hp<=0){
  if(g.siege)g.p.xp+=g.p.need;g.targets=[];g.splinters=[];g.broken++;g.p.hp=Math.min(g.p.max,g.p.hp+10);
  g.cool.water=Math.max(0,g.cool.water-3);tone('smash');burst(e,16,'#b4e2ff');charge(12);
  if(g.broken===6){
   g.crystal=null;g.ice=[];faceMage();announce('서리의 파수꾼',1)
  }else makePillar();
  return
 }
 e.tilt*=.9;e.stunTicks=Math.max(0,e.stunTicks-1);e.flash-=dt;e.burn-=dt;e.exposed-=dt;
 g.dome=Math.max(0,g.dome-dt);g.combo=Math.max(0,g.combo-dt);
 for(const k of ['ice','splinters'])g[k]=g[k].filter(o=>(o.life-=dt)>0);
 e.timer-=dt;
 if(e.state==='cast'&&!e.cued&&e.timer<.23){tone('ready');e.cued=true}
 if(e.timer>0)return;
 if(e.state==='cast'){discharge(e);e.timer=2.25}
 else{telegraph(e);e.timer=e.span=1.6}
}
function icePillar(c,e,t){
 const x=e.x,y=e.y,glow=e.state==='cast'?'#ff9f66':e.exposed>0?'#ffdb6b':'#99e5ff';
 oval(c,x,y,14,4,'#182442');oval(c,x,y-2,12,3,'#5493ba');
 for(let j=-1;j<=1;j++)shard(c,x+j*7,y,16-j*2,'#3962bf');
 for(let i=-13;i<=13;i++){
  const w=Math.round(8*(1-Math.abs(i)/14)),v=y-19+i+Math.sin(t*4);
  box(c,x-w-1,v,w*2+3,1,'#292551');box(c,x-w,v,w*2+1,1,e.flash>0?'#ffffff':'#4077c1');
  box(c,x-w,v,w,1,glow);box(c,x-w,v,1,1,'#f1fffd')
 }
 box(c,x-12,y-40,25,4,'#241e3a');box(c,x-11,y-39,23*e.hp/e.max,2,glow)
}
startRenderer();
