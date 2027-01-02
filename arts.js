'use strict';
const streakTicks=Math.round(3/step);
function setPath(mode,id=mode==='wind'?1:0){
 pathMode=mode;
 for(const b of $('paths').children)b.setAttribute('aria-pressed',b.dataset.path===mode);
 applyHero(id);
 $('hint').textContent=mode==='story'?'멧돼지 160마리 사냥　›　주민 보호　›　보스전':
  '90초 생존 · Q로 마그나와 노엘 교대';
 $('controls').textContent=mode==='story'?'WASD · 방향키 이동　 Space 회피　 K 지원　 Q 동료 교대　 J 궁극기　 Esc 정지':'WASD · 방향키 이동　 Space 회피　 E · R 기술　 K 지원　 Q 교대　 J 궁극기　 Esc 정지';
 $('dress').innerHTML=(mode==='story'?'자유 도전 캐릭터':'캐릭터 선택')+' <small>C</small>'
}
for(const b of $('paths').children)b.onclick=()=>b.id==='party'?openCloset():setPath(b.dataset.path);
setPath('story');
const arts={
 blade:{name:'근접 공격',method:'sector',power:15,period:.65,range:39,passive:'echo',title:'이중 월식',effect:'제자리에서 0.22초 뒤 60% 추가타'},
 wind:{name:'바람 관통',method:'projectile',power:16,period:.60,range:98,passive:'vortex',title:'폭풍의 눈',effect:'관통 끝에 1.5초간 회오리'}
};
const upgrades={
 aid:['호흡 맞추기',3,'지원 대기시간 20% 감소',6],
 blade:['근접 공격',3,['전방 120° 베기','145°로 확대 · 밀림 증가','165°로 확대 · 강타 강화'],0],
 wind:['바람 관통',3,['두 마리까지 관통','네 마리 관통 · 속도 30% 증가','거리 +30 · 1초 둔화'],1],
 echo:['잔향',3,['약한 추가타를 남긴다','추가타 피해 +10%p','추가타 피해 +10%p'],3],
 vortex:['소용돌이',1,'바람이 적을 경로 안쪽으로 당긴다',4],
 power:['힘의 증폭',3,'공격력 20% 증가',0],
 haste:['가속',3,'공격 주기 15% 감소',1],
 range:['넓은 궤적',3,'공격 거리 25% 증가',2],
 speed:['민첩',3,'이동 속도 12% 증가',4],
 dodge:['회피 숙련',3,'회피 대기시간 20% 감소',5],
 life:['생명력',3,'최대 체력 +20 · 체력 20 회복',6],
 magnet:['흡수',3,'결정 획득 반경 50% 증가',7]
};
function initArts(){
 const primary=pathMode==='member'?'member':pathMode==='wind'?'wind':'blade';
 delete arts.member;delete upgrades.member;delete upgrades.focus;
 if(pathMode!=='story')initMember(chosen);
 Object.assign(g,{story:pathMode==='story',primary,skills:{},lv:{},awakenings:[],notice:0,signal:0,
  bolts:[],storms:[],waves:[],cool:{fire:0,water:0},support:'fire',shield:0,ward:0,uses:0,chains:0,
  gauge:0,casts:0,loss:0,ult:null,stamp:'',pulse:0});
 for(const id of Object.keys(upgrades))g.lv[id]=+(id===primary);
 for(const [id,base] of Object.entries(arts)){
  if(g.story&&id==='wind'||primary==='member'&&id!=='member')continue;
  g.skills[id]={...base,id,level:g.lv[id],max:3,awake:false,wait:0}
 }
 g.p.cast=0;syncSkills()
}
function syncSkills(){
 const p=g.p,l=g.lv;
 p.speed=(g.kit?.id===1?74:64)*1.12**l.speed;p.cool=1.2*.8**l.dodge;p.cd=Math.min(p.cd,p.cool);
 p.magnet=(g.primary==='wind'||g.primary==='member'?62:36)*1.5**l.magnet;
 for(const s of Object.values(g.skills)){
  Object.assign(s,skillStats(s.id,l));
  if(!s.awake&&s.level===s.max&&l[s.passive]){
   s.awake=true;g.notice=.76;g.stamp=s.title;
   $('notice').replaceChildren();
   const sigil=surface(26,20);
   crest(sigil,true,s.id);$('notice').append(sigil.canvas,s.title);
   if(g.kit&&s.id===g.primary)awakenMember();
   fieldStudy?.record('awakening',{name:s.title});g.awakenings.push({name:s.title,time:g.time});tone('awaken')
  }
 }
 const main=g.skills[g.primary];p.power=main.power;p.range=main.range;p.period=main.period
}
function summary(){
 return Object.entries(g.lv).filter(([,v])=>v).map(([k,v])=>g.skills[k]?.awake?arts[k].title:upgrades[k][0]+' '+v).join(' · ')
}
function eligible(k){
 if(k==='aid'&&!g.story&&!g.siege)return false;
 if(g.primary==='member'&&['blade','echo','wind','vortex'].includes(k))return false;
 return g.lv[k]<upgrades[k][1]&&!(g.story&&['wind','vortex'].includes(k))&&
  (k!=='echo'||g.lv.blade>0)&&(k!=='vortex'||g.lv.wind>0)
}
function rollOffers(){
 const pool=Object.keys(upgrades).filter(eligible),out=[];
 // Bias a single random slot toward an unfinished combination.
 const combo=Object.values(g.skills).filter(s=>s.level&&!s.awake)
  .flatMap(s=>[s.id,...(g.lv[s.passive]?[]:[s.passive])]).filter(eligible);
 if(combo.length&&g.offer()<.86){
  const k=combo[Math.floor(g.offer()*combo.length)];
  out.push(k);pool.splice(pool.indexOf(k),1)
 }
 while(pool.length&&out.length<3)out.push(pool.splice(Math.floor(g.offer()*pool.length),1)[0]);
 if(out.length===3){const n=Math.floor(g.offer()*3);[out[0],out[n]]=[out[n],out[0]]}
 return out
}
function choose(){
 const p=g.p;g.choices=rollOffers();
 if(!g.choices.length){p.need=Infinity;return}
 p.xp-=p.need;p.level++;p.need+=g.story&&p.level<5?1:2;
 if(g.story)p.hp=Math.min(p.max,p.hp+11);
 fieldStudy?.record('levelUp',{choices:g.choices.slice()});show('choose');tone('level');
 $('rank').textContent='레벨 '+(p.level-1)+' → '+p.level;
 applyHero(chosen);
 $('options').replaceChildren();
 g.choices.forEach((k,i)=>pageOption(k,i));select(0,false)
}
function select(i,moveFocus=true){
 focusIndex=(i+g.choices.length)%g.choices.length;
 const cards=$('options').children;
 Array.from(cards).forEach((b,j)=>b.classList.toggle('sel',j===focusIndex));
 if(moveFocus&&document.activeElement!==cards[focusIndex])cards[focusIndex].focus({preventScroll:true})
}
// Tab follows the browser's focus order, including the skill guide.
$('options').addEventListener('focusin',e=>{
 const i=Array.from($('options').children).indexOf(e.target);
 if(i>=0)select(i,false)
});
$('consult').addEventListener('focus',()=>$('options').querySelector('.sel')?.classList.remove('sel'));
$('consult').addEventListener('blur',()=>{if(mode==='choose')select(focusIndex,false)});
function pick(i){
 const k=g.choices[i];if(mode!=='choose'||!k||!eligible(k))return;
 fieldStudy?.record('upgrade',{key:k,level:g.lv[k]+1});
 const detail=preview(k).split('\n')[0];
 tip('choice',upgrades[k][0]+'　'+detail,2,true);
 g.selection.push([g.ticks,k]);g.lv[k]++;
 if(k==='life'){g.p.hp+=20;g.p.max+=20}
 syncSkills();discover(k);
 // Spend surplus XP before resuming simulation. A new page gets a new set of buttons.
 if(g.p.xp>=g.p.need&&Object.keys(upgrades).some(eligible)){choose();return}
 show('play');if(!g.notice)tone('gem')
}
function charge(n){
 const prev=g.gauge;g.gauge=Math.min(100,g.gauge+n);
 if(prev<100&&g.gauge===100){g.signal=.46;tone('ready')}
}
function impact(e,damage,a,k,tint,freeze=0,heavy=false,source=null,kind=''){
 if(e.hp<=0)return false;
 if(e.dummy&&e.guarding){rebound(e,a);return false}
 if(g.kit)damage=adjustDamage(e,damage);
 if(e.boss||e.pillar)damage*=bossMultiplier(e);
 damage=Math.round(damage);if(!e.dummy)e.hp-=damage;else logContact(e,damage,freeze,heavy);
 e.stunTicks=Math.max(e.stunTicks,freeze);e.flash=freeze*step+.043;
 if(kind){
  brace(e,kind,a,source);
  markSurface(e,a,kind)
 }else brace(e,'light',a);
 const force=k/(e.boss?8:e.t===2?2.2:1);
 e.kx=Math.cos(a)*force;e.ky=Math.sin(a)*force;
 if(!kind)burst(e,4,tint,a);
 if(!minimal()&&$('numbers').checked&&g.labels.length<5){
  const side=e.x<g.p.x?-1:1;
  const x=e.x+side*(e.boss||e.pillar?20:11);
  let y=e.y-(e.boss||e.pillar?31:e.t===2?35:25);
  for(const prev of g.labels)if(Math.abs(x-prev.x)<13&&Math.abs(y-prev.y)<7)y=prev.y-8;
  if((Math.abs(x-g.p.x)>15||Math.abs(y-g.p.y)>35)&&!g.enemies.some(o=>o!==e&&Math.abs(x-o.x)<14&&y<o.y+4&&y>o.y-24))
   g.labels.push({x,y,text:damage,ttl:.34,heavy,wait:g.ticks+4})
 }
 fieldStudy?.record('hit',{damage,kind:heavy?'heavy':'normal'});
 if(heavy&&freeze===8&&g.p.attack?.heavy&&g.p.attack.struck)fieldStudy?.record('heavyHit');
 if(e.hp<=0){
  tone('defeat');fieldStudy?.record('kill');
  if(g.kit)memberKill(e);
  g.streak=g.ticks-g.killTick<=streakTicks?g.streak+1:1;g.killTick=g.ticks;
  g.comboBest=Math.max(g.comboBest,g.streak);
  g.kills++;if(g.story&&e.t===2&&!g.map.town)g.p.hp=Math.min(g.p.max,g.p.hp+14);charge(e.t===2?12:2);
  if(!e.boss&&!e.pillar)g.drops.push({x:e.x,y:e.y,value:[1,2,6][e.t],pull:false})
 }
 return true
}
const bearing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
function pulse(o,r,k,duration=.24){
 g.waves.push({x:o.x,y:o.y,r,k,duration,ttl:duration})
}
function nearest(range){
 let target=null,best=Infinity;
 for(const e of g.enemies){
  const d=dist(g.p,e);
  if(e.hp>0&&d<=range+e.r-2&&d<best){target=e;best=d}
 }
 return target
}
function swing(o,s,echo=false){
 const p=g.p,skill=g.skills.blade,heavy=!echo&&s.heavy;
 let hits=0,guard=false,ignite=null;
 for(const e of g.enemies){
  const d=dist(o,e),a=bearing(o,e);
  if(e.hp<=0||d>s.reach+e.r||(d>6&&Math.cos(a-s.a)<Math.cos(s.span/2)))continue;
  if(e.guarding||e.t===2&&e.state==='warn'&&!heavy&&Math.cos(a-Math.atan2(e.dy,e.dx))<-.5){
   if(e.dummy)logContact(e,0,0,false);guard=true;e.block=.14;
   brace(e,'shield',a);
   const point=markSurface(e,a,'shield');
   if(!echo&&!s.guardPoint)s.guardPoint=point;
   continue
  }
  if(!echo&&(!s.contact||d<s.contact.d))s.contact={...contactPoint(e,a,'cut'),d};
  if(heavy&&e.burn>0){ignite=ignite||{x:e.x,y:e.y};e.burn=0}
  const factor=echo?s.ratio:heavy?(skill.level===3?2.65:2.15):1;
  impact(e,s.power*factor,a,(heavy?201:echo?38:86)*(skill.level>=2?1.23:1),
   heavy?'#ffae38':echo?'#c49af4':'#fff5cf',echo?0:heavy?8:4,heavy,s,echo?'echo':heavy?'smash':'cut');
  hits++
 }
 if(heavy&&hits){if(g.map.town)charge(3);if(g.waterOpen)g.cool.water=Math.max(0,g.cool.water-1.5);charge(1);kick(2,.095)}
 if(ignite){
  g.chains++;pulse(ignite,32,'#ff8137');burst(ignite,16,'#ffb13f');
  for(const e of g.enemies)if(dist(e,ignite)<=32)impact(e,20,bearing(ignite,e),130,'#ff7b32',0,false,ignite,'flame');
  tone('flame');kick(1.5,.08)
 }
 if(!echo){
  s.origin={x:o.x,y:o.y-7};
  s.rebound=guard&&!hits;
  if(s.rebound)lockContact(s,'shield');
  if(!hits&&!guard)s.hold=0;
  if(g.lv.echo)g.echoes.push({x:o.x,y:o.y,a:s.a,span:s.span,reach:s.reach,power:s.power,
   ratio:(skill.awake?.60:.38)+.1*(g.lv.echo-1),ttl:skill.awake?.22:.12,awake:skill.awake})
 }else{
  g.rings.push({...o,ttl:.14});
  if(hits)for(let i=-2;i<=2;i++)burst({x:o.x+Math.cos(s.a+i*.34)*s.reach,y:o.y+Math.sin(s.a+i*.34)*s.reach},3,'#9976cf',s.a)
 }
 if(!guard&&!hits&&!echo)fieldStudy?.record('miss');
 if(guard)fieldStudy?.record('defence');
 if(g.training&&!guard&&!hits)g.latest="헛치기";
 if(guard)tone('block');
 if(hits)tone(heavy?'smash':echo?'echo':'hit')
}
function bladeTick(s,dt){
 const p=g.p;
 for(const o of g.echoes){o.ttl-=dt;if(o.ttl<=0)swing(o,o,true)}
 g.echoes=g.echoes.filter(o=>o.ttl>0);
 const v=p.attack;
 if(v){
  if(v.hold>1e-7)v.hold-=dt;
  else{
   v.age+=dt;
   if(!v.swish&&v.age>=.083){v.swish=true;tone('air')}
   if(v.age<.085&&v.target.hp>0)v.a=bearing(p,v.target);
   if(!v.struck&&v.age>=.125-1e-8){v.struck=true;swing(p,v)}
   if(v.age>=.30-1e-8)p.attack=null
  }
 }
 if(s.wait>0||p.attack)return;
 const target=nearest(s.range);
 if(target){
  fieldStudy?.record('autoAttack',{skill:s.id});learned('auto');p.attacks++;s.wait=s.period;
  p.attack={age:0,hold:0,target,reach:s.range,span:s.span,power:s.power,a:bearing(p,target),heavy:p.attacks%3===0}
 }
}
function pull(e,o,v,dt){
 if(e.hp<=0||e.stunTicks||e.state==='charge')return;
 const d=dist(e,o),f=d?Math.min(d,v*dt*(e.t===2?.18:1))/d:0;
 move(e,(o.x-e.x)*f,(o.y-e.y)*f)
}
function windTick(s,dt){
 const p=g.p;
 if(s.wait<=0){
  const target=nearest(s.range);
  if(target){
   fieldStudy?.record('autoAttack',{skill:s.id});learned('auto');const a=bearing(p,target);s.wait=s.period;p.castAngle=a;p.cast=.16;p.attacks++;
   g.bolts.push({x:p.x,y:p.y,a,left:s.range,speed:s.level>=2?234:180,max:s.level>=2?4:2,
    hit:new Set(),power:s.power,level:s.level,awake:s.awake});
   tone('wind')
  }
 }
 for(const b of g.bolts){
  const d=Math.min(b.left,b.speed*dt);b.left-=d;b.x+=d*Math.cos(b.a);b.y+=d*Math.sin(b.a);
  for(const e of g.enemies){
   if(e.hp<=0||b.hit.has(e)||dist(b,e)>e.r+3)continue;
   b.hit.add(e);impact(e,b.power,b.a,28,'#bcffcf',0,false,b,'wind');
   burst(e,3,'#c0ef89',b.a);tone('cutAir');
   if(b.level===3)e.slow=1;
   if(g.lv.vortex)for(const f of g.enemies)if(f!==e&&dist(f,b)<26)pull(f,b,9,1);
   if(b.hit.size>=b.max){b.left=0;break}
  }
  if(b.left<=0&&!b.hit.size)fieldStudy?.record('miss');
  if(b.left<=0&&b.awake){
   g.storms.push({x:b.x,y:b.y,life:180,power:b.power});tone('air')
  }
 }
 g.bolts=g.bolts.filter(b=>b.left>0);
 for(const o of g.storms){
  for(const e of g.enemies)if(e.hp>0&&dist(e,o)<36){
   pull(e,o,79,dt);
   if(o.life%36===0)impact(e,o.power*.38,bearing(e,o),8,'#98e893')
  }
  o.life--
 }
 g.storms=g.storms.filter(o=>o.life>0)
}
function swapSupport(){
 if(g.waterOpen||!g.story&&!g.fireOnly&&knowsWater())g.support=g.support==='fire'?'water':'fire'
}
function support(){
 const p=g.p,key=g.support;
 if(g.kit&&g.kit.id===14&&g.cool[key]<=0)assistPortal();
 if(g.cool[key]>0||!g.waterOpen&&(g.story||g.fireOnly||!knowsWater())&&key==='water')return;
 learned('support');fieldStudy?.record('support',{key});g.uses++;startAssist(key);
 if(key==='water'){
  g.cool.water=(g.story||g.siege?13:18)*.8**g.lv.aid;if(g.story||g.siege)g.dome=3;g.shield=30;g.ward=3;g.wardStart=g.time;tone('water');return
 }
 g.cool.fire=12*.8**g.lv.aid;
 const [x,y]=input(),t=nearest(112),a=t?.boss?bearing(p,t):x||y?Math.atan2(y,x):t?bearing(p,t):Math.atan2(p.dy,p.dx);
 g.fire={x:p.x,y:p.y,a,ttl:.47};
 for(const e of g.enemies)if(e.hp>0&&dist(e,p)<=96&&Math.cos(bearing(p,e)-a)>.40){
  if(e.boss||e.pillar){e.exposed=4;charge(4);tone('block')}
  e.burn=4;burst(e,9,'#ff8a3c',a);
  if(e.state==='hunt'){e.kx=35*Math.cos(a);e.ky=35*Math.sin(a)}
 }
 tone('smash')
}
function shatter(){
 g.shield=0;g.ward=0;
 pulse(g.p,48,'#75dffa');tone('water');
 for(const e of g.enemies)if(e.hp>0&&dist(g.p,e)<48){
  const a=bearing(g.p,e);e.kx=225*Math.cos(a);e.ky=225*Math.sin(a)
 }
}
function takeHit(amount,source='마법탄'){
 const p=g.p,absorb=Math.min(amount,g.shield);
 g.shield-=absorb;p.inv=.78;
 if(absorb){lockContact({a:Math.atan2(p.dy,p.dx)},'shield');if(g.kit?.id===2)waterCounter();g.blockAt=g.time;markHit(p,Math.atan2(p.dy,p.dx),'shield',14);tone('block');burst(p,6,'#8edfff');if(g.shield===0)shatter()}
 const lost=Math.min(g.kit?protect(amount-absorb):amount-absorb,p.hp);
 if(lost){g.lastDamage=source;if(source==='멧돼지 돌진')g.rushHits++;p.hp-=lost;fieldStudy?.record('hurt',{source,lost});if(!p.hp){g.fatal=source;g.readyAtDeath=p.cd===0}g.loss+=lost;p.hits++;p.hurt=.22;burst(p,9,'#ff7763');tone('hurt')}
}
function ultimate(){
 if(g.gauge<100||g.ult)return;
 const p=g.p;
 if(g.kit){
  if(!memberUlt())return;
  startAssist('ultimate');
  if(g.primary==='member'){learned('ult');fieldStudy?.record('ultimate');g.gauge=0;g.casts++;g.signal=0;return}
 }
 if(!g.kit)startAssist('ultimate');
 g.ult={type:g.primary,x:p.x,y:p.y,age:0,ticks:0};
 learned('ult');fieldStudy?.record('ultimate');g.gauge=0;g.casts++;g.signal=0;tone('air')
}
function ultTick(o,dt){
 const blade=o.type==='blade';o.age=++o.ticks*dt;
 const end=blade?15:96,final=o.ticks===end;
 if(blade){o.x=g.p.x;o.y=g.p.y}
 if(!blade&&!final)for(const e of g.enemies)if(dist(o,e)<108)pull(e,o,155,dt);
 if(final||!blade&&o.ticks%24===0){
  const strikeSource={a:bearing(o,g.p)};
  const r=final?95:66;
  for(const e of g.enemies)if(dist(e,o)<r+e.r)
   impact(e,blade?(g.map.town?245:96):final?48:14,bearing(o,e),final?320:0,blade?'#ffd573':'#baffef',blade?8:0,final,strikeSource,final?'finish':'wind');
  pulse(o,r,blade?'#ffbf55':'#7af8d0',final?.32:.17);
  if(final){if(strikeSource.contactTick===g.ticks){tone('boom');kick(3,.115)}else tone('air');g.ult=null}
  else tone('wind')
 }
}
function artsTick(dt){
 if(g.kit)memberTick(dt);
 for(const k of ['notice','signal','ward'])g[k]=Math.max(0,g[k]-dt);
 for(const k of ['fire','water'])g.cool[k]=Math.max(0,g.cool[k]-dt-1e-12);
 g.p.cast-=dt;
 if(g.ward<1e-7&&g.shield)shatter();
 if(g.fire){g.fire.ttl-=dt;if(g.fire.ttl<=0)g.fire=null}
 for(const o of g.waves)o.ttl-=dt;
 g.waves=g.waves.filter(o=>o.ttl>0);
 for(const s of Object.values(g.skills))if(s.level){
  s.wait-=dt*(g.kit?attackRate():1);
  if(s.id==='blade')bladeTick(s,dt);else if(s.id==='wind')windTick(s,dt);else memberBasic(s)
 }
 if(g.ult)ultTick(g.ult,dt)
}
