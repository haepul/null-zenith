'use strict';
let pauseFrom='play',book=null,route=0;
function gameState(){
 const battle=()=>g.area==='boss'?'BOSS':g.map.town?'VILLAGE':'FOREST';
 return mode==='play'?battle():({titleScreen:'TITLE',lodge:'HUB',home:'HUB',closet:'HUB',after:'STORY',choose:'LEVEL_UP',pause:'PAUSED',won:'VICTORY',lost:'DEFEAT',result:'RESULT'})[mode]
}
function region(){
 return g.story?(g.area==='road'?'숲 · 북쪽 길':g.battleStart?'소시 마을 · 얼음 마도사':g.arrived?'소시 마을 · 광장':'첫 임무의 숲'):g.siege?'소시 마을 · 자유 도전':'첫 임무의 숲 · 자유 도전'
}
const stories={
 intro:[
  ['하제 마을의 약속','같은 교회에서 자란 두 소년의 꿈은 하나였다. 마법제가 되는 것. 수여식 날, 유노는 네 잎의 마도서를 받았지만 아스타의 손에는 아무것도 없었다.',0],
  ['다섯 잎의 마도서','유노의 마도서를 노린 도적이 그를 사슬로 묶었다. 마력도 없이 달려든 아스타 앞에 다섯 잎의 마도서가 나타났다. 낡은 대검은 사슬 마법을 베어 냈다.',0],
  ['왕도 입단 시험','반년 뒤, 두 사람은 왕도의 시험장에 섰다. 유노는 바람으로 빗자루를 띄웠다. 빗자루를 꿈쩍도 못 한 아스타에게 남은 기회는 실전 대결이었다.',1],
  ['서로 다른 로브','아스타가 대검으로 상대의 방어를 깼다. 모든 단장의 선택을 받은 유노는 금색의 여명을 택했다. 아스타에게 손을 내민 사람은 검은 폭우의 단장 야미였다.',1],
  ['검은 폭우의 입단 의식','아지트에서 기다리는 건 선배 마그나의 불덩이였다. 아스타가 대검으로 불덩이를 쳐 내자 마그나는 그에게 검은 폭우의 로브를 건넸다.',2],
  ['또 한 명의 신입','노엘의 물 마법은 위력이 대단했지만 목표를 자꾸 빗나갔다. 연습 중 마력이 폭주했을 때, 아스타의 검이 노엘을 가둔 물을 갈랐다.',2],
  ['첫 임무','야미가 맡긴 첫 일은 소시 마을 근처의 멧돼지 사냥. 선배 마그나가 두 신입을 이끈다. 사냥을 마치면 의뢰인인 촌장에게 보고하러 가자.',2]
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
 const cast=book.which==='intro'?[0,0,1,3,12,2,12]:[12,0,12,2];
 showPagePortrait(cast[book.row]??entry[2]?.[0]??0);
 $('next').textContent=(book.row<pages.length-1?'다음':book.which==='intro'?'출동':book.which==='return'?'귀환':'거점으로')+'　Enter'
}
function advance(skip=false){
 if(mode!=='after')return;
 if(!skip&&++book.row<stories[book.which].length){readPage();return}
 if(book.which==='intro')start('story');
 else{show('won');showAward()}
}
$('next').onclick=()=>advance();$('skip').onclick=()=>advance(true);

$('enterHub').onclick=()=>show('home');
function closeRun(won){
 if(g.end!==undefined)return;
 fieldStudy?.record(won?'clear':'death',{reason:g.fatal,kills:g.kills,damage:g.loss});
 g.end=g.time;g.won=won;g.wrapTime=0;g.buffer=0;g.assist=g.nextCut=null;
 saveRun(won);
 $('starArt').hidden=true;
 $('toReport').textContent='결과 보기　Enter';
 // Preserve the clear on victory. Show the award only after the village epilogue.
 if(won&&g.story)pages('return');
 else{
  show(won?'won':'lost');
  $('endText').textContent=won?g.siege?'소시 마을 방어 성공':'90초 생존':g.safe===0?'주민 보호 실패':'쓰러졌습니다';
  $('unlock').textContent=won?summary():region()+'　·　'+g.fatal
 }
 if(won)tone('awaken')
}
function showAward(){
 const pending=!!g.receipt;
 $('endText').textContent=g.first?'기사단의 별을 받았습니다':'소시 마을을 지켰습니다';
 $('unlock').textContent=pending?'첫 임무 완료　·　기록 저장 대기':g.first?'검은 폭우 아지트　·　첫 급료를 받았습니다':'첫 임무 완료　·　별 보유 중';
 $('starArt').hidden=!g.first;
 if(g.first)starFrame(0);
 if(mode==='result'){
  $('awardLine').textContent=pending?'기록 저장 대기':(g.first?'★ 최초 보상　별 1개':'★ 보유한 별 1개')+'　·　데모 완료';
  $('advice').textContent=pending?'저장 중입니다.':'아지트로 돌아가 바네사에게 말을 걸어 보세요.'
 }
}
function endingTick(dt,now){
 if(document.hidden)return;
 g.wrapTime+=dt;
 if(g.won){
  if(g.story)ctx.drawImage(baseRoom,0,0);
  else if(g.siege){g.peaceTime=g.wrapTime;render(now)}
  if(g.first)starFrame(g.wrapTime-g.starStart)
 }else{if(!g.p.hp&&g.wrapTime<.86)render(now);if(g.wrapTime>=1.15)reportRun()}
}
function toReport(){
 if(mode!=='lost'&&mode!=='won')return;
 reportRun()
}
$('toReport').onclick=()=>toReport();
const routes=Array.from($('routes').children);
function focusRoute(i){
 route=i;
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
routes.forEach((el,i)=>{
 el.onclick=()=>retry(i);
 el.onfocus=()=>focusRoute(i);
 el.onpointermove=()=>el.focus({preventScroll:true});
});
function menuKey(e){
 const k=e.code;
 if(mode==='titleScreen'){if(k==='Enter'||k==='Space')show('home');return true}
 if(mode==='after'){
  if(k==='Escape')advance(true);
  else if(k==='Enter'||k==='Space'){
   const b=document.activeElement;
   if(b?.matches('#after button:enabled'))b.click();else advance()
  }
  return true
 }
 if(mode==='won'||mode==='lost'){
  if(k==='Enter'||k==='Escape'||k==='Space')toReport();return true
 }
 if(mode==='result'){
  if(!$('copyBox').hidden){if(k==='Escape'||k==='Enter')$('closeCopy').click();return true}
  if(k==='Tab')return true;
  if((k==='Enter'||k==='Space')&&document.activeElement.matches('#result button')){
   document.activeElement.click();return true
  }
  const direction={ArrowLeft:-1,ArrowUp:-1,KeyA:-1,KeyW:-1,ArrowRight:1,ArrowDown:1,KeyD:1,KeyS:1}[k];
  if(direction)routes[(route+direction+routes.length)%routes.length].focus({preventScroll:true});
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
 announce(g.story?'노엘이 펼친 해룡의 둥지　·　K로 주민 보호':'노엘의 물 방어　·　K로 주민 보호',2)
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
   g.crystal=null;g.ice=[];faceMage();announce(g.story?'마그나의 불꽃으로 방어를 무너뜨려라':'서리의 파수꾼',2)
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
