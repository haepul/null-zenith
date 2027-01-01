'use strict';
let frames=[];
function resize(){
 ctx.imageSmoothingEnabled=false;
 const s=Math.min(innerWidth/320,innerHeight/180);
 $('stage').style.width=320*(s<1?s:Math.floor(s))+'px'
}
window.addEventListener('resize',resize);resize();
function icon(c,i){
 const k=['#b6382b','#257477','#ac5b22','#705191','#3a7555','#42507f','#bf3b35','#248894'][i];
 if(i===6){
  for(let j=0;j<2;j++)oval(c,5+j*6,6,4,4,k);
  for(let j=0;j<7;j++)box(c,1+j,7+j,14-2*j,1,k);
  box(c,4,4,2,2,'#ffefac')
 }else if(i===7){
  for(let j=-6;j<7;j++)box(c,8-(6-Math.abs(j))*.72,8+j,1+(6-Math.abs(j))*1.5,1,k);
  line(c,8,5,6,8,'#ffffc6')
 }else if(i===0||i===2||i===3){
  for(let j=0;j<(i===3?2:1);j++){
   line(c,3,11-j*4,13,1-j*4,k,3);line(c,1,14-j*4,6,9-j*4,'#632f25',2);line(c,2,8-j*4,7,13-j*4,'#af6528',2)
  }
  if(i===2)for(let j=0;j<12;j++)box(c,2+j,8-Math.sqrt(64-(j-7)**2),2,2,k)
 }else{
  for(let j=0;j<(i===5?3:2);j++){
   line(c,1+j*5,3,5+j*5,7,k,3);line(c,5+j*5,7,1+j*5,11,k,3)
  }
  if(i===4)box(c,0,7,4,2,k)
 }
}
const pig=[
 '         ##   ##        ',
 '      ###mo###mm#       ',
 '   ###ommhoomohm# #     ',
 ' ##hhoohhoommmmo##m#    ',
 '#ohhhooooobmmmmmboo#    ',
 '#hoooobbbohommmbbooo#   ',
 '#ooobbbbbbbooboob#W#o#  ',
 '#obbbbbbbbbbboooo#r#oo##',
 '#bbbbbbbbbbooobWboo#ppp#',
 '#bbbddd bbbbbbWWboop#p##',
 ' #bdddddbbbbbbWbbbhpppp#',
 '  #ddbbdddbbbbbbhhhh### ',
 '   ###############      '].map(s=>s.replace('d b','ddb'));
const pigFrames=new Map();
function boar(c,o,t){
 const {x,y,dx,state}=o,elite=t===2;
 const q=elite?1.65:t?1.14:1;
 const pal={'#':'#241e25',h:['#f7b368','#f69b54','#b0b9ba'][t],o:['#c17845','#c25132','#707290'][t],b:['#854337','#8a3031','#484160'][t],d:'#422637',m:['#59313a','#612133','#332c47'][t],p:'#ea8366',W:'#fff4d7',r:'#ff4026'};
 const warn=state==='warn',stepLeg=Math.sin(o.walk)>0?1:0;
 const bob=warn?1:state==='rest'?2:stepLeg;
 const key=[t,stepLeg,bob,o.flash>0,o.block>0].join('/');
 if(!pigFrames.has(key)){
 const c=surface(36,21);c.translate(16,18);
 for(let i=0;i<4;i++){
  let a=i*4-9+((stepLeg+i)%2?1:-1);
  box(c,a,-5,3,(stepLeg+i)%2?4:6,'#241c28');box(c,a,-5,2,3,pal.b)
 }
 for(let j=0;j<pig.length;j++)for(let i=0;i<pig[j].length;i++){
  const k=pal[pig[j][i]];
  if(k)box(c,i-11,j-16+bob,1,1,o.flash>0&&k!=='#241e25'&&(j<6||k===pal.h||i>17)?'#ffefbf':k)
 }
 line(c,-11,-10,-14,-12,pal.m);box(c,-14,-13,2,2,pal.h);
 if(t){line(c,-4,-15,1,-5,'#311f2d',2);line(c,-4,-15,1,-5,elite?'#ffe298':'#fc8d47')}
 if(elite){line(c,6,-6,12,-10,'#fff7cc',2);line(c,12,-10,12,-13,'#f4e2b4')}
 if(o.block>0){line(c,11,-17,15,-11,'#d5ffff',2);line(c,15,-11,11,-5,'#a6f7ff',2)}
 pigFrames.set(key,c.canvas)
 }
 c.save();c.translate(Math.round(x)+(warn?Math.round(Math.sin(g.time*48)):0),Math.round(y));c.scale(dx<0?-q:q,q);
 const img=pigFrames.get(key);
 const lean=clamp(Math.round((dx<0?-1:1)*(o.tilt||0)*10),-5,5);
 if(lean||o.block>0){
  const brace=o.block>0?2:0;
  // Keep the hooves planted while the shoulders turn away from the blow.
  for(let j=0;j<21;j++){
   const offset=Math.round((lean-brace)*clamp((17-j)/12,0,1));
   c.drawImage(img,0,j,36,1,-16+offset,j-18+brace,36,1)
  }
 }else c.drawImage(img,-16,-18);
 c.restore();
 if(o.hp<o.max||elite){
  box(c,x-10*q,y-20*q,20*q,2,'#331f2e');box(c,x-10*q,y-20*q,Math.max(0,20*q*o.hp/o.max),1,elite?'#ffab34':'#ff6950')
 }
 if(warn){box(c,x-2,y-20*q-9,5,9,'#9c272c');box(c,x-1,y-20*q-8,3,4,'#fff58c');box(c,x,y-20*q-3,1,1,'#fffbb6')}
}
function warning(c,o){
 const w=o.r+g.p.r,len=o.t===2?110:96;
 const phase=clamp(1-o.timer/(o.t===2?1.04:.76),0,1);
 c.save();c.translate(Math.round(o.x),Math.round(o.y));c.rotate(Math.atan2(o.dy,o.dx));
 box(c,0,-w,len,w*2,'#a01b335e');
 box(c,0,-w,len*phase,w*2,'#ff512633');
 for(const j of [-1,1]){
  box(c,0,j*w,len,1,'#8c2732');box(c,0,j*(w-1),len,1,'#ffba6a');
  box(c,0,j*(w-2),phase*len,1,'#fff4ad');
  for(let i=19+(g.ticks%24)/3;i<len;i+=22){
   line(c,i,0,i-5,j*4,'#762530',4);line(c,i,0,i-5,j*4,'#fff2b8',2)
  }
 }
 c.restore()
}
function blade(c,x,y,a,l,heavy){
 const co=Math.cos(a),si=Math.sin(a),k=heavy?'#ffae42':'#cde9ed';
 for(let j=0;j<l;j++){
  const w=j<6?1:j<l-3?(heavy?3:2):1;
  for(let i=-w;i<=w;i++)
   box(c,x+co*j-si*i,y+si*j+co*i,2,2,j===5?'#ffc255':j<6?'#472d29':i===-w?k:i===w?'#161e2d':'#344052')
 }
}
// The weapon stays the same size. The swept arc and its tip carry the extra reach.
function swordPose(c,s,x,y){
 const t=s.age,heavy=s.heavy;
 const m=bladeMotion(s),length=m.length,point=s.contact||s.guardPoint;
 let angle=m.angle;
 // Lock to the nearest real surface only during impact, never drag the edge after a roll.
 if(point&&s.hold>1e-7&&g.p.dash<=0){
  const u=point.x-x,v=point.y-y+8;
  if(u*u+v*v>25)angle=Math.atan2(v,u)
 }
 if(!s.struck&&m.phase==='accelerate'&&!minimal()){
  track(c,x,y-8,length-1,'#fff0bd99',angle-.42,.39);
  track(c,x,y-8,length-4,'#7b9bbb88',angle-.54,.48)
 }
 blade(c,x,y-8,angle,length,heavy);
 if(point&&s.origin&&t<.198&&g.p.dash<=0){
  const u=x+length*Math.cos(angle),v=y-8+length*Math.sin(angle);
  if(s.hold>0&&dist({x,y:y-8},point)>length-4){
   line(c,u,v,point.x,point.y,heavy?'#ffb128':'#c6e4ff',2);
   line(c,u,v,point.x,point.y,'#fff9da')
  }
  if(!minimal())track(c,s.origin.x,s.origin.y,s.reach-3,'#fff1c5aa',angle-.32,.3)
 }
}
const outlines=new WeakMap();
function outline(sprite){
 if(!outlines.has(sprite)){
  const c=surface(sprite.width,sprite.height);
  c.drawImage(sprite,0,0);c.globalCompositeOperation='source-in';
  box(c,0,0,sprite.width,sprite.height,'#fff2af');
  outlines.set(sprite,c.canvas)
 }
 return outlines.get(sprite)
}
function hero(c,p,time,crowded=false){
 const s=p.attack,motion=s&&isSwordsman()&&p.dash<=0?bladeMotion(s):null;
 const x=Math.round(p.x)+(motion?.dx||0),y=Math.round(p.y)+(motion?.dy||0);
 const sprite=actorFrame(p,time);
 const behind=s&&isSwordsman()&&Math.sin(s.a)<-.52;
 if(behind)swordPose(c,s,x,y);
 c.save();c.translate(x,y);c.scale(sprite.flip?-1:1,1);
 if(!s&&isSwordsman())blade(c,-4,-9,p.cd>0?-2.83:-2.34+Math.round(Math.sin(time*3))*.035,23,false);
 if(crowded){
  const edge=outline(sprite.image);
  for(const d of [-1,1]){
   c.drawImage(edge,-16+d,-31);c.drawImage(edge,-16,-31+d)
  }
 }
 if(p.inv>0&&p.dash<=0&&Math.floor(p.inv*20)%2)c.globalAlpha*=.79;
 c.drawImage(sprite.image,-16,-31);
 c.restore();
 if(!s)return;
 const t=s.age,heavy=s.heavy;
 if(s.origin&&t<.222)sweep(c,s);
 if(isSwordsman()){if(!behind)swordPose(c,s,x,y)}
 else{
  const angle=s.a+(t<.125?-1.61*clamp((.125-t)/.04,0,1):Math.min(1.32,(t-.125)*16));
  const length=t<.084?21:Math.max(17,s.reach*(1-Math.max(0,t-.22)*8));
  const tint=heavy?'#ffc156':roster[chosen][2];
  for(let j=0;j<6;j++){
   const r=length*(.45+j*.11),u=angle-(5-j)*.105;
   const xx=x+Math.cos(u)*r,yy=y-8+Math.sin(u)*r;
   oval(c,xx,yy,j===5?4:2,j===5?4:2,tint);
   box(c,xx-1,yy-1,2,2,'#fff')
  }
 }
}

function forest(c,map,x,y,t,p){
 c.drawImage(map.base,-x,-y);
 for(const o of map.grass){
  if(o.x<x||o.x>x+320||o.y<y||o.y>y+180||o.y<77)continue;
  const d=Math.sin(t*2.8+o.x*.035+o.y*.02);
  const press=p?clamp(1-dist(o,p)/16,0,1):0;
  line(c,o.x-x,o.y-y,o.x-x+d*2+press*3,o.y-y-4+press*3,map.moonlit?'#58a58c':'#b8ce57')
 }
 if(map.moonlit)nocturne.air(c,x,y,t);
 else if(!map.town)for(let i=0;i<5;i++){
  let a=i*104-106+Math.sin(t*.35+i)*8;
  if(i===1||i===3)for(let j=0;j<116;j++)box(c,a+j*.52,j,9+i*4,1,'#ffe79510')
 }
 c.save();c.translate(-x,-y);
 const all=map.obs.filter(o=>o.x>x-40&&o.x<x+360&&o.y>y-10&&o.y<y+270);
 const mobs=p?g.enemies:[{x:468,y:161,dx:-1,t:1,walk:t*4},{x:417,y:154,dx:1,t:0,walk:t*4}];
 if(p&&(g.story||g.siege))regionFloor(c,x,y,t);
 if(p&&g.area==='road'){
  c.globalAlpha=clamp(1-(t-g.enter),0,1);
  for(const e of g.flee)boar(c,e,e.t);
  c.globalAlpha=1
 }
 if(p){
  fieldDetails(c,x,y);drawGroundMagic(c);companion(c,t);cutUI(x,y)
 }
 if(p){
  for(const o of g.drops){
   oval(c,o.x,o.y,4,2,'#25494499');
   const b=o.y-5+Math.sin(t*6+o.x);
   if(o.swept&&!minimal()&&$('particles').checked){
    const a=bearing(p,o),u=Math.cos(a),v=Math.sin(a);
    for(const n of [5,8,11])box(c,o.x+u*n-1,b+v*n-1,2,2,n===5?'#feeca2':'#61e8ca')
   }
   if(!o.pull&&dist(p,o)<80&&Math.sin(t*6+o.x)>.2){
    line(c,o.x-2,b-8,o.x+2,b-8,'#fcffaf');line(c,o.x,b-10,o.x,b-6,'#fcffaf')
   }
   for(let j=-4;j<=4;j++)box(c,o.x-3+Math.abs(j)*.7,b+j,7-Math.abs(j)*1.45,1,'#10374b');
   for(let j=-3;j<=3;j++)box(c,o.x-2+Math.abs(j)*.65,b+j,5-Math.abs(j)*1.3,1,j<1?'#73fff6':'#09baa8');box(c,o.x-1,b-2,2,2,'#e8fff7')
  }
  for(const o of g.trails){c.globalAlpha=o.ttl*3;hero(c,o,t);c.globalAlpha=1}
 }
 const main=p||{x:453,y:129,dx:1,dy:0};
 for(const e of [...mobs,main])oval(c,e.x+2,e.y+1,e.t===2?19:10,4,'#1d21327a');
 all.push(...mobs);all.sort((a,b)=>a.y-b.y);all.push(main);
 for(const o of all){
  if(o===main){
   if(p&&g.enemies.some(e=>e.hp>0&&dist(e,p)<35)){
    track(c,p.x,p.y,9,'#172436',0,TAU,.4);
    track(c,p.x,p.y,8,'#fff0ad',0,TAU,.4)
   }
   if(p&&!p.hp)fallen(c,p,g.wrapTime||0);
   else hero(c,o,t,p&&mobs.some(e=>e.hp>0&&Math.abs(e.x-p.x)<20&&Math.abs(e.y-p.y)<29))
  }
  else if(typeof o.t==='number'){
   c.save();
   drawVictim(c,o,t);c.restore();
   if(o.burn>0)box(c,o.x-2,o.y-21,4,4,'#ff7226')
  }
  else{
   const tall=o.t==='tree',post=o.lit;
   if((tall||post)&&[main,...mobs].some(e=>Math.abs(e.x-o.x)<(tall?41:22)&&e.y<=o.y&&o.y-e.y<(tall?90:59)))c.globalAlpha=.29;
   if(map.moonlit)nocturne.prop(c,o);else obstacle(c,o);
   c.globalAlpha=1
  }
 }
 if(p){
  drawSkyMagic(c);
  for(const o of g.dust)if(Math.abs(o.x-p.x)>7||Math.abs(o.y-p.y+18)>9){
   if(o.leaf||o.shard)line(c,o.x,o.y,o.x-o.vx*.037,o.y-o.vy*.037,o.k,o.shard?2:1);
   else box(c,o.x,o.y,o.ttl>.1?2:1,2,o.k)
  }
  c.font='bold 8px monospace';c.textAlign='center';
  for(const o of g.labels){
   if(o.wait>g.ticks)continue;
   c.fillStyle='#351e28';c.fillText(o.text,Math.round(o.x)+1,Math.round(o.y)+1);
   c.fillStyle=o.heavy?'#ffdf52':'#fff';c.fillText(o.text,Math.round(o.x),Math.round(o.y))
  }
 }
 if(p){
  // Leave the hero's head readable inside overlapping rush and ice warnings.
  c.save();c.beginPath();c.rect(x,y,320,180);c.rect(Math.round(p.x)-7,Math.round(p.y)-25,15,14);c.clip('evenodd');
  if(g.story||g.siege)regionSignals(c,x,y,t);
  if(g.kit)paintHexes(c);
  for(const e of mobs)if(e.hp>0&&e.state==='warn')warning(c,e);
  contacts(c);c.restore();if(p.hp&&g.area!=='peace'){footmark(c,p);locator(c,p)}
 }
 c.restore();
}
let hudState='';
function ui(p){
 artsUI();missionUI();guideUI();
 const k=[p.hp,p.max,p.level,p.xp,g.kills,Math.floor(g.time),Math.ceil(p.cd*30),p.cool].join('/');
 if(hudState===k)return;
 hudState=k;
 $('life').textContent=p.hp+' / '+p.max;$('hp').style.transform='scaleX('+p.hp/p.max+')';
 $('level').textContent='레벨 '+p.level;$('xp').style.transform='scaleX('+Math.min(p.xp/p.need,1)+')';
 $('count').textContent='처치 '+g.kills;
 $('clock').textContent=clockText(g.time);
 drawEvade(p);
 $('evade').firstChild.style.transform='scaleX('+(1-p.cd/p.cool)+')'
}
function render(now){
 if(mode==='home'||mode==='titleScreen'||mode==='after'){paintScene(now/1000);return}
 const p=g.p,j=cameraKick();
 if(g.map.town)forest(ctx,g.map,224+j,186+(g.area==='approach'?Math.round(Math.max(0,p.y-313)*.82):0)-j,g.time+(g.peaceTime||0),p);
 else forest(ctx,g.map,clamp(Math.round(p.x)-160+j,0,W-320),clamp(Math.round(p.y)-96-j,0,H-180),g.time,p);
 if(g.area==='approach'||g.area==='road'){
  const fade=g.area==='approach'?1-(g.time-g.enter)*2.5:1-dist(g.p,gate)/29;
  if(fade>0){ctx.globalAlpha=fade*.7;box(ctx,0,0,320,180,'#e0ebef');ctx.globalAlpha=1}
 }
 if(p.hurt>.13){ctx.strokeStyle='#e74740aa';ctx.lineWidth=6;ctx.strokeRect(0,0,320,180)}
 ui(p);if(g.training)drillUI()
}
function loop(now){
 const dt=clamp((now-last)/1000,0,.25);last=now;
 if(mode==='after')walkIntro(dt);
 if(mode==='lodge')paintLodge(dt);
 if(ledgerState)animateLedger(now/1000);
 if(mode==='play'){
  acc+=dt;
  while(acc+1e-10>=step&&mode==='play'){acc-=step;tick()}
  render(now)
 }else if(['home','titleScreen','after'].includes(mode))render(now);
 else if(mode==='won'||mode==='lost')endingTick(dt,now);
 else if(mode==='closet')animateModel(now);
 requestAnimationFrame(loop)
}
// The final script starts the scene before optional portrait data is decoded.
function startRenderer(){
 ctx.imageSmoothingEnabled=false;
 requestAnimationFrame(loop)
}
