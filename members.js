'use strict';
// Free challenge only. The order is identical to kits.js and the submitted sheets.
const specs=[
 ['잔향',39,.65,15],['소용돌이',98,.6,16],['해류',106,.52,16],['암흑',92,.85,34],
 ['계약',104,.56,16],['열기',40,.31,12],['화상',105,.68,18],['저장',108,.59,18],
 ['변환',110,.52,17],['뿌리',98,.72,23],['영감',108,.48,16],['전하',43,.26,12],
 ['룬',100,.57,20],['운명',85,.54,18],['통로',110,.57,19],['군단',100,.66,21],
 ['증폭',115,.67,22],['역전',86,.42,16],['표식',99,.44,13],['꽃잎',111,.56,18]
];
const colors=['#ff753a','#73d3ff','#ffe252','#71ffbe'];
const modes=['카니스','펠리스','에쿠스','갈루스'],elements=['불꽃','물','번개','바람'];
function kitDetails(i,html=false){
 const d=kits[i],labels=['자동','E','R','상시','상시','J','각성'];
 return [d.basic,...d.skills,...d.passives,d.ult,d.evolve].map((v,j)=>{
  const title=labels[j]+' · '+v.name;
  return (html?'<b>'+title+'</b>':title)+'　'+v.note
 }).join('\n')
}
function showGuide(){
 const d=kits[cursor];
 $('quick').textContent='E '+d.skills[0].name+'　R '+d.skills[1].name;
 const j=document.createElement('div');j.textContent='J '+d.ult.name;$('quick').append(j);
 $('guide').innerHTML=kitDetails(cursor,true);$('guide').scrollTop=0;
 $('guideBtn').textContent=$('guide').hidden?'기술 상세 보기　Tab':'그림 보기　Tab'
}
$('guideBtn').onclick=()=>{$('guide').hidden=!$('guide').hidden;showGuide()};
function initMember(id){
 const [focus,range,period,power]=specs[id],data=kits[id];
 const max={2:130,6:125,8:120,19:120}[id]||100;
 g.kit={id,data,max,mp:max,tint:roster[id][2],ult:0,cd:[0,0],uses:[0,0],awake:false,
  forms:0,previous:-1,stack:0,heat:0,reserve:0,sprint:0,boost:0,guard:0,weak:0,
  hits:0,lastHit:-10,injury:0,harm:[],first:true,procs:0,warded:0,rune:0,stars:[],starIndex:0,
  zones:[],shots:[],hexes:[],lines:[],links:[],spawn:0,timer:0,combo:0,companions:[],last:{x:g.p.x,y:g.p.y},
  food:[],map:0,portrait:'',banner:'',display:0,copyTime:0,refund:0,discount:false,ready:false};
 if(id<2)return;
 const method=({5:'sector',9:'area',11:'sector',13:'chain',15:'summon',19:'beam'})[id]||'projectile';
 arts.member={id:'member',name:data.basic.name,method,range,period,power,passive:'focus',title:data.evolve.name,effect:data.evolve.note};
 upgrades.member=[data.basic.name,3,['기본 공격 습득','피해 +22% · 범위 +12%','기본 피해 +44% · 범위 +24%'],id%8];
 upgrades.focus=[focus,1,'전용 공격 피해 +10%',7];
}
function note(label){g.kit.banner=label;g.kit.display=.95}
function awakenMember(){
 const h=g.kit;h.awake=true;
 if(h.id===1)zone('land',g.p,104,10);
 if(h.id===5)zone('lion',g.p,82,12);
 if(h.id===7)releaseTime();
 if(h.id===4&&h.previous<0)h.previous=3
}
function personalUI(){
 const el=$('personal'),h=g.kit;el.hidden=!h;if(!h)return;
 const state=[];
 if(h.display>0)state.push(h.banner);
 else if(h.ult>0)state.push(h.data.ult.name+' '+Math.ceil(h.ult)+'초');
 if(h.id===4)state.push(modes[h.forms]+(h.awake?(h.ult>0?' · 전체':' + '+modes[h.previous]):''));
 if(h.id===10)state.push(elements[h.forms]+' · 영감 '+h.stack);
 if(h.id===5)state.push('열기 '+Math.floor(h.heat));
 if(h.id===7)state.push('시간 '+h.reserve);
 if(h.id===11)state.push('전하 '+Math.floor(h.reserve));
 if(h.id===2)state.push('제어 '+Math.min(4,Math.floor(h.hits/5)));
 if(h.id===8)state.push(h.guard>0?'방어형':'공격형');
 if(h.id===1&&h.stars.length)state.push('별 '+h.stars.length);
 if(h.rune>0||h.ready)state.push(h.ready?'룬 완성':'룬 준비');
 if(h.weak>0)state.push('둔화');
 const parts=h.cd.map((t,i)=>[i?'R':'E',t>0?Math.ceil(t)+'초':h.mp<cost(i)?'부족':'준비']);
 const key=[h.id,...state,Math.floor(h.mp),...parts.flat()].join('/');
 if(el.dataset.kit===key)return;el.dataset.kit=key;
 el.replaceChildren();
 function tag(text,cl=''){const span=document.createElement('span');span.className=cl;span.textContent=text;el.append(span)}
 tag(state.join(' · '),'state');tag((h.id?'마나 ':'반마법 ')+Math.floor(h.mp),'mp');
 for(const [code,val] of parts)tag(code+' '+val,val==='준비'?'':'cd')
}
function mp(amount){const h=g.kit;h.mp=clamp(h.mp+amount,0,h.max)}
function heal(n){
 const h=g.kit,p=g.p;
 if(h.id===19&&p.hp<p.max/2)n*=1.25;
 if(h.id===9&&h.zones.some(z=>z.kind==='tree'||z.kind==='life'))n*=1.15;
 const add=Math.round(n),over=Math.max(0,p.hp+add-p.max);
 p.hp=Math.min(p.max,p.hp+add);
 if(h.id===19&&h.awake&&over)shield(Math.min(45,g.shield+Math.ceil(over*.5)),6);
 burst(p,4,'#91ef86')
}
function shield(n,d){g.shield=Math.max(g.shield,Math.ceil(n));g.ward=Math.max(g.ward,d);pulse(g.p,22,'#9bdcf6')}
function onDodge(){
 const h=g.kit;
 if(h.id===18)h.sprint=3;
 if(nearest(28)||g.enemies.some(e=>e.state==='charge'&&dist(e,g.p)<54)||h.hexes.some(o=>dist(o,g.p)<24)){
  if(h.id===3){h.ready=true;note('기 감지')}
  if(h.id===14)h.sprint=3
 }
}
function form(h,n){return h.forms===n||h.awake&&(h.ult>0||h.previous===n)}
function mobility(){
 const h=g.kit,i=h.id;
 let m=h.ult>0?({0:1.3,1:1.25,2:1.25,7:1.2,11:1.4}[i]||1):1;
 if(i===4&&form(h,1))m+=h.ult>0?.45:.22;
 return m*(h.weak>0?.7:1)*(h.sprint>0?(i===18?1.15:1.2):1)
}
function attackRate(){
 const h=g.kit;
 let m=h.ult>0?({0:1.3,1:1.25,7:1.3,11:1.45}[h.id]||1):1;
 if(h.id===1&&g.time-h.injury>=5)m*=1.15;
 if(h.id===11&&g.time-h.lastHit<=3)m*=1+Math.min(.25,h.combo*.025);
 return m
}
function adjustDamage(e,n){
 const h=g.kit,i=h.id,p=g.p;
 if(i===0&&p.hp<=p.max*.25)n*=1.25;
 if(i===1&&h.zones.some(z=>z.kind==='land'&&dist(z,e)<z.r))n*=1.35;
 if(i===2&&h.counter>g.time)n*=1.45;
 if(i===2)n*=1+Math.min(4,Math.floor(h.hits/5))*.05;
 if(i===3&&p.hp<p.max*.5)n*=1.15;
 if(i===5)n*=(1+.035*Math.floor(h.heat))*(1+.03*Math.min(5,around(p,42).length))*(h.ult>0?1.4:1);
 if(i===6&&e.scorch>g.time)n*=1.15;
 if(i===8&&h.guard<=0)n*=1.15;
 if(i===10)n*=(1+.05*h.stack)*(h.ult>0?1.5:1);
 if(i===11){
  h.combo=g.time-h.lastHit<3?h.combo+1:1;h.reserve=Math.min(100,h.reserve+7)
 }
 if(i===12){if(e.t===2)n*=1.15;if(h.links.includes(e)&&h.ult>0)n*=1.65}
 if(i===18&&e.marks>=3)n*=1.2;
 if(e.fragile>g.time)n*=1.2;
 h.hits++;h.lastHit=g.time;
 return n
}
function memberKill(e){
 const h=g.kit;
 if(h.id===7){h.reserve=Math.min(100,h.reserve+8);if(h.awake&&h.reserve===100)h.release=true}
 if(h.id===9&&h.zones.some(z=>z.kind==='roots'&&dist(e,z)<z.r))mp(9);
 if(h.id===0)mp(5)
}
function protect(amount){
 if(amount<=0)return 0;
 const h=g.kit,id=h.id,p=g.p;
 if(id===2&&h.ult>0)amount*=.55;
 if(id===4){if(h.boost>0)amount*=.75;if(form(h,2))amount*=h.ult>0?.55:.8}
 if(id===8&&h.guard>0)amount*=.7*.85;
 if(id===12&&h.ult>0&&h.links.some(e=>e.hp>0))amount*=.65;
 if(id===13){
  if(h.first)amount*=.75;
  if(h.ult>0&&h.warded>0&&h.refund<=0){h.warded--;h.refund=3;return 0}
  if(h.guard>0&&p.hp<=amount){
   h.guard=0;h.cd[1]=Math.max(0,h.cd[1]-(h.awake?8:0));note('루주 · 회피');return 0
  }
 }
 if(id===15&&h.companions.length)amount*=.9;
 amount=Math.round(amount);
 if(id===10&&h.ult>0&&h.warded&&p.hp<=amount){h.warded=0;amount=Math.max(0,p.hp-1)}
 h.harm.push([g.time,amount]);h.first=false;h.injury=g.time;h.hits=0;
 return amount
}
function around(o,r){return g.enemies.filter(e=>e.hp>0&&dist(e,o)<r+e.r)}
function point(o){return {x:o.x,y:o.y}}
function ray(a,b,color=g.kit.tint,ttl=.16){g.kit.lines.push({a:point(a),b:point(b),color,ttl})}
function strike(e,n,from=g.p,color=g.kit.tint,push=34){
 if(e&&e.hp>0)return impact(e,n,bearing(from,e),push,color)
}
function area(o,r,n,color=g.kit.tint){
 pulse(o,r,color);
 for(const e of around(o,r))strike(e,n,o,color,55)
}
function chain(o,count,n,color=g.kit.tint){
 let at=o;const hit=new Set();
 for(let j=0;j<count;j++){
  const e=around(at,80).filter(e=>!hit.has(e)).sort((a,b)=>dist(at,a)-dist(at,b))[0];
  if(!e)break;
  ray(at,e,color);strike(e,n,at,color);at=e;hit.add(e)
 }
}
function scorch(e){
 e.scorch=g.time+3;e.stacks=Math.min(4,(e.stacks||0)+1);e.burn=Math.max(e.burn||0,.45)
}
function zone(kind,o,r,life,more={}){
 const h=g.kit,z={kind,...point(o),r,life,tick:0,...more};
 const same=h.zones.filter(b=>h.id===9||h.id===17||b.kind===kind);
 const limit=h.id===17||h.id===9&&h.awake?3:kind==='portal'&&h.awake?3:kind==='portal'?2:1;
 if(same.length>=limit)h.zones.splice(h.zones.indexOf(same[0]),1);
 h.zones.push(z);return z
}
function aim(){
 const [x,y]=input(),p=g.p,t=nearest(150);
 return x||y?Math.atan2(y,x):t?bearing(p,t):Math.atan2(p.dy,p.dx)
}
function destination(r){
 const a=aim(),p=g.p;
 for(let n=r;n>0;n-=3){
  const x=p.x+Math.cos(a)*n,y=p.y+Math.sin(a)*n;
  if(clear(x,y,p.r))return {x,y}
 }
 return point(p)
}
function blink(o){
 const p=g.p;ghost();ray(p,o);pulse(p,12,g.kit.tint);p.x=o.x;p.y=o.y;
 p.inv=Math.max(p.inv,.16);pulse(p,14,g.kit.tint)
}
function shoot(a,n,r,extra={},o=g.p){
 const h=g.kit;
 h.shots.push({...point(o),a,n,r,speed:185,max:1,size:3,color:h.tint,seen:new Set(),...extra})
}
function releaseTime(){
 const h=g.kit;if(!h.reserve)return;
 area(g.p,105,12+h.reserve*.48);
 for(const e of around(g.p,105))e.slow=2;
 h.reserve=0;h.release=false
}
function assistPortal(){
 const h=g.kit;
 if(g.support==='fire')shoot(aim(),24*1.15,130,{max:4,color:'#ff9460'})
}
function cost(slot){
 const h=g.kit;
 if(h.id===4&&slot===1||h.id===10&&slot===0)return 0;
 return (slot?24:18)*(h.discount?.75:1)
}
function useSkill(slot){
 const h=g.kit;
 if(!h||h.cd[slot]>0)return;
 const p=g.p,id=h.id,t=nearest(145),a=aim(),to=t||destination(53),costNow=cost(slot);
 if(h.mp<costNow){note('자원 부족');return}
 const spec=h.data.skills[slot];
 mp(-costNow);if(costNow)h.discount=false;
 h.cd[slot]=spec.cd*(id===7&&h.reserve>=50?.9:1);h.uses[slot]++;
 if(id===17&&h.uses[0]+h.uses[1]===1)h.cd[slot]=0;
 p.castAngle=a;p.cast=.23;tone('water');note(spec.name);
 if(slot===0)switch(id){
  case 0:shoot(a,40,136,{size:9,max:99});break;
  case 1:zone('storm',to,42,4);break;
  case 2:shoot(a,55,160,{size:h.awake?20:12,max:99});break;
  case 3:zone('black',to,52,4);break;
  case 4:blink(destination(58));h.boost=2;break;
  case 5:shoot(a,52,106,{size:10,max:99});break;
  case 6:shoot(a,60,160,{size:11,max:99,lion:true});break;
  case 7:zone('clock',to,43,2);break;
  case 8:shoot(a,48,166,{size:6,max:99});break;
  case 9:zone('roots',to,48,8);break;
  case 10:h.previous=h.forms;h.forms=(h.forms+1)%4;h.stack=Math.min(4,h.stack+1);h.discount=true;break;
  case 11:{const start=point(p);blink(destination(54));for(const e of around(start,62))if(dist(e,p)+dist(e,start)<dist(start,p)+18)strike(e,46,start);break}
  case 12:shoot(a,42*(h.ready?1.3:1),140,{blast:32});h.ready=false;break;
  case 13:for(const e of around(to,54)){if(e.t===2)e.slow=2;else e.lock=g.time+2;ray(p,e);mp(3)}break;
  case 14:blink(destination(66));break;
  case 15:shield(38,5);zone('wool',p,40,5);break;
  case 16:zone('mirror',destination(27),17,7);break;
  case 17:zone('reflect',p,31,12);break;
  case 18:for(const e of around(p,85)){e.sealed=g.time+3;e.fragile=g.time+3;if(e.t!==2){e.state='hunt';e.cd=3}ray(p,e)}break;
  case 19:zone('flower',p,42,6);break
 }
 else switch(id){
  case 0:h.weak=0;h.hexes=[];p.inv=Math.max(.4,p.inv);pulse(p,48,h.tint);break;
  case 1:if(h.stars.length<4){const star=destination(43);h.stars.push(star);blink(star)}
   else{blink(h.stars[h.starIndex++%4])}break;
  case 2:shield(p.max*.2,6);g.wardStart=g.time;
   if(g.siege&&dist(p,sanctuary)<=62)g.dome=Math.max(g.dome,4);
   pulse(p,62,'#9bdcf6');for(const e of around(p,48))if(!e.boss&&!e.pillar){e.slow=2;const a=bearing(p,e);e.kx=Math.cos(a)*180;e.ky=Math.sin(a)*180}break;
  case 3:if(t){ray(p,t,h.tint,.31);strike(t,108)}else shoot(a,108,140);break;
  case 4:h.previous=h.forms;h.forms=(h.forms+1)%4;break;
  case 5:zone('heat',p,48,5);break;
  case 6:zone('breath',p,80,4,{a});break;
  case 7:heal(h.harm.reduce((n,v)=>n+v[1],0)*.75);h.harm=[];break;
  case 8:h.guard=4;break;
  case 9:zone('life',p,47,8);break;
  case 10:zone('painting',p,100,8,{element:h.forms});break;
  case 11:chain(p,4,40);break;
  case 12:h.rune=3;break;
  case 13:h.guard=6;break;
  case 14:zone('portal',p,15,6);zone('portal',destination(49),15,6);if(h.awake)zone('portal',destination(79),15,6);break;
  case 15:h.food.push({...point(p),life:12});break;
  case 16:h.copyTime=8;break;
  case 17:zone('snare',destination(20),35,10);break;
  case 18:shield(Math.max(8,(p.max-p.hp)*.6),7);break;
  case 19:h.map=9;break
 }
}
function memberUlt(){
 const h=g.kit,p=g.p,id=h.id;
 if(h.ult>0)return false;
 const t=nearest(160);
 if(id===12&&!t){note('연결할 적이 없습니다');return false}
 h.ult=[12,12,12,1,12,12,12,8,10,12,10,10,10,10,10,10,10,8,2,1][id];
 p.castAngle=aim();p.cast=.32;note(h.data.ult.name);tone('boom');pulse(p,55,h.tint);
 switch(id){
  case 0:if(h.awake&&h.mp>=20){mp(-20);shoot(aim(),92,136,{size:17,max:99})}break;
  case 1:if(h.awake)zone('land',p,104,10);break;
  case 3:shoot(aim(),135,181,{size:22,max:99,speed:365});if(h.awake)zone('moon',p,72,8);break;
  case 5:if(h.awake)zone('lion',p,82,12);break;
  case 6:zone('spirit',p,117,12);break;
  case 7:if(h.awake)releaseTime();break;
  case 9:zone('tree',p,86,12);break;
  case 10:h.warded=1;break;
  case 12:h.links=around(p,150).sort((a,b)=>b.t-a.t||b.hp-a.hp).slice(0,h.awake?2:1);
   for(const e of h.links){strike(e,24);mp(20)}
   break;
  case 13:h.warded=2;h.refund=0;break;
  case 17:zone('counter',p,90,8);break;
  case 18:for(const e of around(p,115)){e.fragile=g.time+5;if(e.t!==2)e.stop=g.time+2;else e.slow=4;strike(e,34)}break;
  case 19:heal(p.max*.65);for(const key of ['fire','water'])g.cool[key]=0;break
 }
 return true
}
function memberBasic(s){
 if(s.wait>0)return;
 const p=g.p,h=g.kit,id=h.id,t=nearest(s.range);
 if(!t)return;
 const a=bearing(p,t),n=s.power,range=s.range;
 fieldStudy?.record('autoAttack',{skill:s.id});learned('auto');s.wait=s.period;p.castAngle=a;p.cast=.17;p.attacks++;
 const heavy=p.attacks%3===0;
 const cast=(damage,opts={})=>shoot(a,damage,range,opts);
 switch(id){
  case 2:cast(n,{max:h.ult?5:1,size:h.ult?8:3,blast:h.ult?22:0});
   if(h.awake&&h.ult)shoot(a+.18,n*.65,range,{size:9,max:4});break;
  case 3:cast(n*(h.ready?1.3:1),{max:99,speed:137,size:9});h.ready=false;break;
  case 4:cast(n,{max:2});if(form(h,0))shoot(a,n*(h.ult?.95:.48),range,{size:4}, {x:p.x+7,y:p.y-4});break;
  case 5:case 11:
   p.attack={a,span:2.55,struck:true,heavy,reach:range,age:.125,hold:0};
   for(const e of around(p,range))if(Math.cos(bearing(p,e)-a)>.28){
    impact(e,n*(heavy?2:1),bearing(p,e),heavy?160:55,h.tint,heavy?8:4,heavy,p.attack,heavy?'smash':'cut');
    if(heavy&&e.burn>0){e.burn=0;g.chains++;area(e,25,17,'#ffab50')}
   }
   if(p.attack.contactTick!==undefined){if(heavy){charge(1);tone('smash');kick(2,.085)}else tone('hit')}else tone('air');
   if(id===11&&h.awake&&h.reserve>=100){h.reserve=0;chain(p,7,40)}
   return;
  case 6:cast(n,{ignite:true,blast:17});break;
  case 7:cast(n,{slow:true,max:3});break;
  case 8:cast(n,{curve:true,max:2});break;
  case 9:zone('branch',t,23,.34);area(t,23,n);break;
  case 10:cast(n,{element:h.forms,color:colors[h.forms],max:h.forms===3?4:1});break;
  case 12:if(h.mp>=30)mp(-4);cast(n,{blast:15});break;
  case 13:ray(p,t);chain(p,3,n);break;
  case 14:cast(n,{gate:true,max:2});break;
  case 15:for(const ally of h.companions){const target=around(ally,138)[0]||t;ray(ally,target);strike(target,n*(ally.kind==='wolf'?1.3:1),ally)}break;
  case 16:cast(n,{max:5,speed:286,mirror:true});for(const copy of h.companions)shoot(bearing(copy,t),n*.4,range,{max:2,mirror:true},copy);break;
  case 17:cast(n,{max:2,blast:15});break;
  case 18:cast(n,{max:2,mark:true});break;
  case 19:ray(p,t);strike(t,n);t.petals=g.time+2;break
 }
 tone('wind')
}
function hitElement(e,i,n){
 if(i===0)scorch(e);
 if(i===1)e.slow=1.4;
 if(i===2)chain(e,2,n*.42,'#ffec7d');
 if(i===3){e.kx*=4;e.ky*=4}
}
function shotTick(b,dt){
 const h=g.kit;
 if(b.curve){
  const e=around(b,85).find(o=>!b.seen.has(o));
  if(e)b.a+=Math.sin(bearing(b,e)-b.a)*dt*5
 }
 if(b.gate&&!b.sent){
  const gates=h.zones.filter(o=>o.kind==='portal');
  if(gates.length>=2&&dist(b,gates[0])<16){
   b.sent=true;ray(gates[0],gates[1]);Object.assign(b,point(gates[1]));
   const target=around(b,120)[0];if(target)b.a=bearing(b,target);
   if(h.awake)shoot(b.a,b.n,b.r,{max:2},gates[2]||gates[0])
  }
 }
 const d=b.speed*dt;b.x+=Math.cos(b.a)*d;b.y+=Math.sin(b.a)*d;b.r-=d;
 if(b.mirror&&!b.sent&&h.zones.some(o=>o.kind==='mirror'&&dist(o,b)<o.r)){
  b.sent=true;b.n*=1.2;const e=around(b,120).find(o=>!b.seen.has(o));if(e)b.a=bearing(b,e);
  b.r+=45;pulse(b,9,b.color)
 }
 for(const e of around(b,b.size)){
  if(b.seen.has(e))continue;
  const flaming=b.blast&&[5,6,12].includes(h.id);
  b.seen.add(e);const landed=impact(e,b.n,b.a,34,b.color,0,false,flaming?b:null,flaming?'flame':'');
  if(flaming&&landed){tone('flame');kick(1.5,.085)}
  if(b.ignite)scorch(e);
  if(b.slow)e.slow=1.3;
  if(b.blast){pulse(b,b.blast,b.color);for(const other of around(b,b.blast))if(e!==other)impact(other,b.n*.65,bearing(b,other),34,b.color,0,false,flaming?b:null,flaming?'flame':'')}
  if(h.id===4&&form(h,3))e.slow=h.ult>0?3:1.5;
  if(b.element!==undefined){
   hitElement(e,b.element,b.n);
   if(h.awake&&h.previous>=0)hitElement(e,h.previous,b.n)
  }
  if(b.mark){
   e.marks=Math.min(3,(e.marks||0)+1);
   if(e.marks===3&&h.awake){area(e,36,26);e.marks=0;shield(12,3)}
  }
  if(b.sent&&b.mirror&&h.awake&&!b.bounced){
   const other=around(b,90).find(x=>!b.seen.has(x));
   if(other){b.a=bearing(b,other);b.bounced=true;b.n*=.72;b.r+=35}
  }
  if(b.seen.size>=b.max){b.r=0;break}
 }
}
function zoneTick(z,dt){
 const h=g.kit,p=g.p;
 z.tick-=dt;z.life-=dt;
 if(['heat','breath','spirit','painting','lion','moon'].includes(z.kind))Object.assign(z,point(p));
 const foes=around(z,z.r);
 if(z.kind==='black')for(const e of foes)pull(e,z,115,dt);
 if(z.tick>0)return;
 z.tick=.5;
 switch(z.kind){
  case 'clock':for(const e of foes)if(e.t===2)e.slow=.8;else e.stop=g.time+.51;break;
  case 'roots':case 'land':case 'wool':case 'snare':
   for(const e of foes)e.slow=1.2;
   if(z.kind==='snare'&&foes.length&&h.awake)for(const f of h.zones)if(f.kind==='reflect'&&dist(f,z)<65)f.strong=true;
   break;
  case 'heat':case 'storm':case 'breath':case 'black':
   for(const e of foes)if(z.kind!=='breath'||Math.cos(bearing(z,e)-z.a)>.4){
    strike(e,z.kind==='black'?6:12,z,h.tint,5);
    if(z.kind==='breath')scorch(e)
   }
   break;
  case 'tree':case 'life':case 'flower':
   if(dist(z,p)<z.r)heal(z.kind==='tree'?4:2);
   if(z.kind==='tree')for(const e of foes)strike(e,12,z);
   break;
  case 'spirit':case 'painting':case 'lion':{
   const t=foes[0];if(!t)break;
   const o={x:p.x+18*Math.sin(g.time*3),y:p.y-20};
   shoot(bearing(o,t),21,140,{size:5,ignite:z.kind==='spirit',element:z.element,color:colors[z.element]||h.tint},o);
   if(z.kind==='spirit'&&h.awake&&t.scorch>g.time){
    for(const f of foes.filter(f=>f!==t&&f.scorch>g.time).slice(0,3)){ray(t,f);strike(f,25,t)}
   }
   break
  }
 }
 if(h.id===9&&h.awake&&h.zones.length>1)
  for(const e of foes)if(h.zones.some(b=>b!==z&&dist(e,b)<b.r))strike(e,8,z)
}
function launchHex(e){
 const h=g.kit;
 h.hexes.push({...point(e),a:bearing(e,g.p),delay:.58,ttl:2.3,n:e.t===2?13:7})
}
function hexTick(b,dt){
 const h=g.kit,p=g.p;
 b.delay-=dt;b.ttl-=dt;if(b.delay>0)return;
 b.x+=Math.cos(b.a)*dt*89;b.y+=Math.sin(b.a)*dt*89;
 const d=dist(p,b);
 if(h.id===0&&h.awake&&d<25||h.id===15&&h.ult>0&&d<48){
  b.ttl=0;mp(8);pulse(b,10,h.tint);return
 }
 for(const z of h.zones)if(dist(z,b)<z.r){
  if(z.kind==='black'){b.ttl=0;return}
  if(z.kind==='moon')b.n=3;
  if((z.kind==='reflect'||z.kind==='counter')&&(!z.reflected||g.time>z.reflected+.25)){
   z.reflected=g.time;b.ttl=0;
   const target=around(b,150)[0];
   shoot(target?bearing(b,target):b.a+Math.PI,32*1.25*(z.strong?1.6:1),150,{max:3,size:6},b);return
  }
 }
 if(d<8){
  if(p.inv<=0){takeHit(b.n);h.weak=1.5}
  b.ttl=0
 }
}
function updateSummons(h,p){
 const add=(kind,n,phase=0)=>{
  for(let i=0;i<n;i++){
   const a=phase+g.time*2.3+TAU*i/n;
   h.companions.push({kind,x:p.x+Math.cos(a)*23,y:p.y+Math.sin(a)*15})
  }
 };
 h.companions.length=0;
 if(h.id===15){
  if(h.ult<=0||h.awake)add('sheep',g.lv.member>=2?2:1);
  if(h.ult>0)add('wolf',1,1.57)
 }
 if(h.id===4&&form(h,0))add('copy',1);
 if(h.id===16)add('copy',h.ult>0?4:h.copyTime>0?2:0);
 if(h.id===13&&h.guard>0)add('cat',1);
 if(h.id===12&&h.awake&&h.ult>0)add('ally',1);
 if(h.id===8&&(h.ult>0||h.guard>0&&h.awake))add('silver',5)
}
function memberTick(dt){
 const h=g.kit,id=h.id,p=g.p;
 if(g.primary==='member'&&p.attack){
  if(p.attack.hold>0)p.attack.hold-=dt;
  else if((p.attack.age+=dt)>.28)p.attack=null
 }
 for(const k of ['ult','guard','sprint','boost','weak','display','refund','copyTime','map'])
  h[k]=h[k]-dt<1e-7?0:h[k]-dt;
 for(let j=0;j<2;j++)h.cd[j]=Math.max(0,h.cd[j]-dt-1e-12);
 mp(dt*(id===1?6:id===0?2:5));
 if(h.rune>0&&(h.rune-=dt)<=0){h.ready=true;note('룬 완성')}
 if(id===5&&nearest(70))h.heat=Math.min(10,h.heat+dt*(h.ult>0?2:1)/3);
 if(id===11){h.reserve=Math.min(100,h.reserve+dist(h.last,p)*.11);h.last=point(p)}
 if(h.release)releaseTime();
 h.harm=h.harm.filter(([t])=>g.time-t<=3);
 updateSummons(h,p);
 for(const f of h.food){
  f.life-=dt;
  if(dist(f,p)<20){mp(h.max*.25*1.2);f.life=0;tone('gem')}
 }
 h.food=h.food.filter(f=>f.life>0);
 for(const z of h.zones)zoneTick(z,dt);
 h.zones=h.zones.filter(z=>z.life>0);
 for(const b of h.shots)shotTick(b,dt);
 h.shots=h.shots.filter(b=>b.r>0);
 for(const b of h.hexes)hexTick(b,dt);
 h.hexes=h.hexes.filter(b=>b.ttl>0);
 h.lines=h.lines.filter(l=>(l.ttl-=dt)>0);
 if((h.timer-=dt)<=0){
  h.timer=.42;
  for(const e of g.enemies){
   if(e.scorch>g.time)strike(e,3*e.stacks,p,'#ff7628',0);
   else e.stacks=0;
   if(e.petals>g.time)strike(e,4,p,h.tint,0)
  }
  if(id===8&&h.companions.length)for(const e of around(p,37))strike(e,14);
  if(id===12&&h.ult>0)for(const e of h.links)strike(e,h.awake?15:10);
  if(id===14&&h.ult>0){
   const t=nearest(136);if(t){
    const o={x:t.x+40*Math.cos(g.time*6),y:t.y+40*Math.sin(g.time*6)};
    pulse(o,12,h.tint);shoot(bearing(o,t),28*1.15,130,{max:3,size:5},o)
   }
  }
 }
}
function familiar(c,o,h){
 const x=Math.round(o.x),y=Math.round(o.y)-7,k=h.tint;
 if(o.kind==='copy'||o.kind==='ally'){
  c.save();c.globalAlpha=.62;
  const sprite=o.kind==='ally'?poses[0]?.[1]:frames[1];if(sprite)c.drawImage(sprite,x-10,y-18,20,20);
  c.restore();return
 }
 if(o.kind==='silver'){line(c,x-2,y+3,x+2,y-4,'#ede3ff',2);return}
 const wool=o.kind==='sheep',tint=wool?'#fff5e1':o.kind==='cat'?'#ea4772':'#435274';
 oval(c,x,y,7,5,'#292435');oval(c,x,y-1,6,4,tint);
 if(wool)for(let j=-1;j<=1;j++)oval(c,x+j*3,y-4,2,2,'#fffbe7');
 else {box(c,x-4,y-7,3,4,tint);box(c,x+3,y-7,3,4,tint)}
 box(c,x-2,y-2,7,5,wool?'#684835':tint);box(c,x-1,y-1,1,2,k);box(c,x+3,y-1,1,2,k)
}
function paintMember(c){
 const h=g.kit,p=g.p,k=h.tint;
 if(h.ult>0){track(c,p.x,p.y-4,19,k,g.time*3,4.5,.55);track(c,p.x,p.y-3,23,k,-g.time*3,3,.57)}
 if(h.guard>0)track(c,p.x,p.y-12,21,k,0,TAU,1);
 for(const star of h.stars){
  box(c,star.x-4,star.y-1,9,2,'#ffe466');box(c,star.x-1,star.y-4,2,9,'#fffbc2')
 }
 for(const z of h.zones){
  const {x,y,r,kind}=z;
  if(['spirit','painting','lion'].includes(kind)){
   const u=x+18*Math.sin(g.time*3);
   oval(c,u,y-30,8,6,k);oval(c,u+2,y-31,5,4,'#ffe2a5');box(c,u+3,y-32,2,2,'#622a30');
   line(c,u-7,y-30,u-13,y-36,k,3);continue
  }
  if(kind==='breath'){track(c,x,y-6,r,k,z.a-1.15,2.3);continue}
  if(kind==='storm'||kind==='black')spiral(c,z,r,g.time*6);
  track(c,x,y-3,r,k,g.time*2,TAU,.91);
  track(c,x,y-3,r*.87,k+'88',-g.time,3.9,.91);
  if(kind==='tree'||kind==='life'||kind==='roots'||kind==='flower'||kind==='branch'){
   const large=kind==='tree'?2:1;
   line(c,x,y,x,y-12*large,'#573a32',3);
   for(let j=-1;j<=1;j++)oval(c,x+5*j*large,y-(18-4*Math.abs(j))*large,6*large,5*large,j===0?'#e9fa9b':k)
  }else if(kind==='mirror'||kind==='portal')track(c,x,y-10,9,'#fff0ff',0,TAU,1.6);
  else for(let j=0;j<4;j++){
   const a=j*TAU/4+g.time;box(c,x+r*.72*Math.cos(a),y+r*.72*Math.sin(a),2,2,k)
  }
 }
 if(h.id===12&&h.ult>0)for(const e of h.links)if(e.hp>0)line(c,p.x,p.y-12,e.x,e.y-7,k,2);
 if(h.id===9&&h.awake)for(let i=1;i<h.zones.length;i++)line(c,h.zones[i-1].x,h.zones[i-1].y,h.zones[i].x,h.zones[i].y,k);
 for(const o of h.companions)familiar(c,o,h);
 for(const f of h.food)oval(c,f.x,f.y,5,4,'#ffcc8a');
 for(const l of h.lines){
  line(c,l.a.x,l.a.y-10,l.b.x,l.b.y-9,l.color,2);
  line(c,l.a.x,l.a.y-10,l.b.x,l.b.y-9,'#fffdeb')
 }
 for(const b of h.shots){
  const {x,y,size,color,a}=b;
  if(size>7)track(c,x,y-7,size,color,a-1.25,2.5);
  line(c,x,y-7,x-9*Math.cos(a),y-7-9*Math.sin(a),color+'c0',3);
  oval(c,x,y-7,Math.min(6,size),Math.min(6,size),color);box(c,x-1,y-9,2,2,'#ffffea')
 }
 for(const e of g.enemies){
  if(e.stop>g.time||e.lock>g.time||e.sealed>g.time)track(c,e.x,e.y-9,11,k);
  for(let j=0;j<(e.marks||0);j++)box(c,e.x-4+j*4,e.y-24,3,3,k)
 }
 if(h.map>0)for(const o of [...g.drops,...g.enemies]){
  const x=p.x+clamp(o.x-p.x,-148,148),y=p.y+clamp(o.y-p.y,-66,55);
  box(c,x,y-6,3,3,o.hp?'#ff835e':'#fff27b')
 }
}
function paintHexes(c){
 for(const b of g.kit.hexes){
  if(b.delay>0){track(c,b.x,b.y-8,5+b.delay*11,'#fc789c');continue}
  oval(c,b.x,b.y-8,5,5,'#3d142a');oval(c,b.x,b.y-8,4,4,'#f3435c');box(c,b.x-1,b.y-10,3,3,'#fff2b9')
 }
}
