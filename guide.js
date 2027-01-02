'use strict';
function beginGuide(){
 g.guidance={shown:new Set(),key:'',text:'',until:0,steps:[],stride:0};
 g.collected=-5;g.evadeAt=-5;g.sweep=null
}
function learned(key){
 if(g.training||profile.tips?.[key])return;
 const h=g.guidance;
 if(key==='walk'&&h.key==='walk')h.until=Math.min(h.until,g.time+.8);
 updateProfile(p=>{p.tips={...p.tips,[key]:true}})
}
function tip(key,text,seconds,force=false){
 const h=g.guidance;
 if(g.training||!force&&(profile.tips?.[key]||h.shown.has(key)))return;
 h.key=key;h.text=text;h.shown.add(key);h.until=g.time+seconds
}
function guideTick(){
 const p=g.p,h=g.guidance;
 // A dash outlasts its invulnerability. Resolve after all hazards for this tick.
 if(g.evade){
  if(!canEvade())g.evade=null;
  else if(g.evade.pending&&p.dash<=0)confirmEvade()
 }
 if(p.hurt>0&&g.evadeAt>=0){
  if(h.key==='clear')h.until=0;
  g.evadeAt=-5
 }
 if(g.training)return;
 if(g.ticks===10800&&!g.map.town)fieldStudy?.record('forest90',{kills:g.kills,damage:g.loss,dodges:g.dodges});
 if(g.map.town||g.area==='road')return;
 if(g.enemies.some(o=>o.hp>0&&o.state==='warn')){
  fieldStudy?.record('chargeWarning');
  if(!p.cd&&!g.notice&&!g.assist)tip('dodge','Space　돌진 경로에서 옆으로 회피',2.3);
  return
 }
 if(g.gauge===100&&!g.ult)tip('ult','J　궁극기 사용',2.5);
 if(h.until>g.time)return;
 if(g.time<1&&!p.moving)tip('walk','WASD / 방향키　이동',2.2);
 else if(!p.attacks&&nearest(p.range+52))tip('auto','가까운 적을 자동으로 공격합니다',2.35);
 else if(g.drops.length)tip('gem','◆　결정에 다가가 경험치 획득',2.3);
 else if(g.time>=10&&nearest(90)&&g.support==='fire'&&!g.cool.fire)tip('support','K　마그나의 화염 지원',2.3)
}
// The current chain expires in simulation time, including the last valid hit tick.
const streakMedals=[
 {goal:3,name:'동메달',colors:['#87442c','#e68c50','#ffcb92']},
 {goal:5,name:'은메달',colors:['#506383','#a9c8e3','#f4ffff']},
 {goal:10,name:'금메달',colors:['#a85a20','#ffbf32','#fff295']}
];
function streakMedal(n){return streakMedals.findLast(m=>n>=m.goal)}
function medalIcon(m){
 if(m.icon)return m.icon;
 const c=surface(11,13),colors=['#251c33','#af3542','#ff6761',...m.colors];
 const pattern=[
  '01110 01110',' 021101120 ','  0211120  ','   00000   ',
  '  0555440  ',' 054444430 ',' 054454430 ',' 054555430 ',
  ' 044454430 ',' 034444330 ','  0333330  ','   00000   '
 ];
 pattern.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!==' ')box(c,x,y,1,1,colors[v])}));
 m.icon=c.canvas;return m.icon
}
function streakUI(){
 const panel=$('streak'),left=streakTicks-(g.ticks-g.killTick);
 if(g.training||g.map.town||g.area==='road'||left<0||!g.streak){
  if(!panel.hidden)panel.hidden=true;
  return
 }
 if(panel.hidden)panel.hidden=false;
 if(panel.dataset.count!==String(g.streak)){
  const medal=streakMedal(g.streak),next=streakMedals.find(m=>m.goal>g.streak);
  panel.dataset.count=g.streak;
  $('chainCount').textContent=g.streak+'연속';
  $('chainGoal').textContent=next?next.name+'까지 '+(next.goal-g.streak):medal.name;
  const icon=$('chainIcon');
  icon.hidden=!medal;
  if(medal){
   const c=icon.getContext('2d');c.clearRect(0,0,11,13);c.drawImage(medalIcon(medal),0,0);
   icon.setAttribute('aria-label',medal.name)
  }
 }
 const time=(Math.ceil(left*step*10)/10).toFixed(1)+'초';
 if($('chainTime').textContent!==time)$('chainTime').textContent=time;
 panel.classList.toggle('urgent',left<=streakTicks/3);
 $('chainBar').style.transform='scaleX('+left/streakTicks+')'
}
function guideUI(){
 streakUI();
 const p=g.p,h=g.guidance,box=$('oneHint'),xp=$('crystals');
 const shown=!g.training&&!g.map.town&&g.area!=='road'&&g.time<h.until&&!g.notice&&!g.assist;
 box.hidden=!shown;
 if(shown&&box.textContent!==h.text)box.textContent=h.text;
 box.classList.toggle('danger',h.key==='dodge');
 xp.hidden=g.training||!!g.kit||g.map.town;
 if(!xp.hidden){
  const extra=g.sweep?'　흡수 '+Math.ceil((g.sweep.until-g.ticks)*step)+'초 · '+g.sweep.left+'개':'';
  const label='◆  경험치  '+p.xp+' / '+(isFinite(p.need)?p.need:'완성')+extra;
  if(xp.textContent!==label)xp.textContent=label
 }
 $('xp').classList.toggle('picked',g.time-g.collected<.28)
}
function beginEvade(){
 const p=g.p;
 fieldStudy?.record('dodgeStart',{duringHitstop:p.attack?.hold>0},true);
 // Only count an avoided hazard that actually crosses the old footprint.
 g.evade=p.inv>0?null:{x:p.x,y:p.y,t:g.ticks,hits:p.hits,
  threats:g.enemies.filter(e=>e.state==='warn'||e.state==='charge'),
  ice:g.targets?.slice()||[]}
}
function confirmEvade(){
 g.evadeAt=g.time;g.evade=null;
 fieldStudy?.record('dodgeSuccess');learned('dodge');
 if(g.rules==='03'&&!g.training&&!g.map.town&&(!g.story||g.area==='forest')){
  g.sweep={until:g.ticks+Math.round(4/step),left:2};
  tip('clear','회피 성공　·　4초간 결정 최대 2개 추가 흡수',1.45,true)
 }else tip('clear','회피 성공',.72,true)
}
// Pull existing drops only. Normal pickups never spend the two bonus slots.
function sweepCrystals(){
 const s=g.sweep,p=g.p;
 if(g.ticks>=s.until||g.map.town||g.area==='road'){g.sweep=null;return}
 while(s.left){
  let nearest=null,limit=p.magnet+36;
  for(const o of g.drops){
   if(o.pull)continue;
   const d=dist(o,p);
   if(d>=p.magnet&&d<limit){nearest=o;limit=d}
  }
  if(!nearest)return;
  nearest.pull=nearest.swept=true;s.left--
 }
 g.sweep=null
}
function canEvade(){
 const v=g.evade;
 return v&&v.hits===g.p.hits&&g.ticks-v.t<=110
}
function checkEvade(e){
 if(!canEvade()||e.hp<=0||e.state==='warn'||e.state==='rest')return;
 const p=g.p,r=p.r+e.r;
 if(dist(p,e)<r&&g.ticks-g.evade.t<=14&&p.inv>0||
   e.state==='charge'&&g.evade.threats.includes(e)&&dist(g.evade,e)<r&&dist(p,e)>=r)g.evade.pending=true
}
function checkIceEvade(hit){
 if(!canEvade())return;
 if(hit?g.p.inv>0&&g.ticks-g.evade.t<=14:g.targets.some(o=>g.evade.ice.includes(o)&&dist(g.evade,o)<o.r+2))g.evade.pending=true
}
function leaveTrail(p){
 if(!p.moving||g.map.town||g.training||minimal())return;
 const h=g.guidance;
 if(p.walk<h.stride)h.stride=0;
 if(p.walk<h.stride+7)return;
 h.stride=p.walk;h.steps.push([p.x,p.y,g.time]);
 if(h.steps.length>8)h.steps.shift()
}
function fieldDetails(c,x,y){
 const p=g.p,t=g.time;
 if(g.training||g.map.town)return;
 if(!minimal()){
  for(const [u,v,at] of g.guidance.steps){
   const age=t-at;if(age>.65)continue;
   c.globalAlpha=.46*(1-age/.65);oval(c,u,v,4,1,'#49482a');c.globalAlpha=1
  }
  for(let j=0;j<7;j++){
   const a=(t*.46+j*7)%5,b=x+(j*137+20*a)%320,d=y+(j*31+a*13)%180;
   box(c,b,d,3,1,'#8a632c');box(c,b+Math.sin(t*4+j),d-1,2,1,'#edc564')
  }
 }
 const s=p.attack;
 if(s&&!s.struck&&s.reach){
  const a=s.a-s.span/2;
  for(let j=0;j<13;j++)track(c,p.x,p.y-7,s.reach,'#fff5c0bb',a+j*s.span/13,s.span/25)
 }else if(!p.attacks&&t<9&&!profile.tips?.auto){
  const e=nearest(p.range+68);
  if(e){
   const a=bearing(p,e);
   for(let j=-8;j<=8;j++)track(c,p.x,p.y-7,p.range,'#fff5c0cb',a+j*.12,.058)
  }
 }
}
function locator(c,p){
 const x=Math.round(p.x),y=Math.round(p.y);
 if(g.enemies.some(e=>e.hp>0&&dist(e,p)<34)){
  for(let j=0;j<3;j++){
   line(c,x-4,y-36+j,x,y-33+j,'#172738',2);line(c,x+4,y-36+j,x,y-33+j,'#172738',2)
  }
  line(c,x-3,y-35,x,y-33,'#92ffdf',2);line(c,x+3,y-35,x,y-33,'#92ffdf',2)
 }
 const f=(g.time-g.evadeAt)/.45;
 if(f>=0&&f<1){
  for(const q of [-1,1])for(let j=0;j<2;j++){
   const u=x+q*(10+f*9+j*4);
   line(c,u,y-16,u+q*3,y-12,j?'#167f85':'#ccfffa',2);
   line(c,u+q*3,y-12,u,y-8,j?'#167f85':'#ccfffa',2)
  }
 }
}
