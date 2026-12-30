'use strict';
function waterCounter(){
 g.kit.counter=g.time+2.5;note('반격 · 피해 +45%');pulse(g.p,34,'#9de9ff')
}
function beginDrill(){
 const c=surface(W,H);floorboards(c,95,W,H,rng(42));
 for(const x of [304,464])rug(c,x-70,226,140,93);
 for(let x=80;x<650;x+=63){timber(c,x,182,62,14);stackBooks(c,x+11,184,3);plant(c,x+42,191)}
 g.map={base:c.canvas,obs:[],grass:[]};
 g.area='training';g.gauge=100;g.testLevel=1;arrange(1)
}
function arrange(n){
 const p=g.p;
 // A queued dodge belongs to the previous drill setup. Keep the cooldown.
 g.buffer=0;g.evade=null;
 Object.assign(p,{x:346,y:272,dx:1,dy:0,dash:0,attack:null,cast:0,attacks:0});
 for(const s of Object.values(g.skills))s.wait=.32;
 for(const key of ['bolts','storms','echoes','marks','labels','waves','trails','rings','dust'])g[key]=[];
 if(g.kit)for(const key of ['shots','lines','zones','links','hexes'])g.kit[key]=[];
 g.ult=g.fire=null;g.test=n;g.practiceLog=[];g.latest='공격 준비';
 g.enemies=(n===2?[375,399,423]:[378]).map(x=>({x,y:272,dummy:true,guarding:n===3,t:0,hp:100,max:100,r:6,dx:-1,dy:0,kx:0,ky:0,
  state:'rest',stunTicks:0,flash:0,block:0,burn:0,tilt:0}))
}
function practiceKey(k){
 if(['Digit1','Digit2','Digit3'].includes(k)){arrange(+k.at(-1));return true}
 if(k==='KeyT'){show('home');openLedger('practice',chosen);return true}
 if(k==='KeyL'){
  const s=g.skills[g.primary],awake=profile.combinations.includes(s.title);
  g.testLevel=g.testLevel%(awake?4:3)+1;
  g.lv[g.primary]=Math.min(3,g.testLevel);g.lv[s.passive]=+(g.testLevel===4);
  s.awake=false;g.kit.awake=false;g.awakenings=[];g.notice=0;
  arrange(g.test);syncSkills();return true
 }
 if(k==='KeyF'&&g.primary==='blade'){
  const p=g.p,s=g.skills.blade;
  if(!p.attack){
   const a=Math.atan2(p.dy,p.dx);p.attacks++;s.wait=s.period;
   p.attack={age:0,hold:0,target:{hp:0},reach:s.range,span:s.span,power:s.power,a,heavy:p.attacks%3===0}
  }
  return true
 }
 return false
}
function rebound(e,a){
 logContact(e,0,0,false);e.block=.14;markHit(e,a+Math.PI,'shield',14);
 burst(e,6,'#8ceaff',a+Math.PI);tone('block')
}
function logContact(e,damage,freeze,heavy){
 const kind=!damage?'방어':heavy?'강타':freeze?'명중':g.primary==='wind'?'관통':'적중';
 g.practiceLog.push([g.ticks,e.x,kind,damage,freeze]);if(g.practiceLog.length>24)g.practiceLog.shift();
 g.latest=kind+(damage&&!minimal()&&$('numbers').checked?'　'+damage:'');if(!damage)e.block=.14
}
function drillTick(dt){
 for(const e of g.enemies){
  e.flash-=dt;e.block-=dt;e.burn-=dt;e.tilt*=.88;e.stunTicks=Math.max(0,e.stunTicks-1);
  e.y=272
 }
 if(!g.ult&&!g.kit.ult)g.gauge=100
}
function drillUI(){
 $('drill').hidden=false;
 const msg='1 단일　2 일렬　3 방어　│　L '+(g.testLevel===4?'각성':'Lv.'+g.testLevel)+(chosen===0?'　F 베기':'')+'　 T 교체　·　'+g.latest;
 if($('drill').textContent!==msg)$('drill').textContent=msg;
 $('level').textContent='훈련';$('count').textContent=['','단일','일렬','방어'][g.test]
}
function paintDummy(c,e){
 const x=e.x,y=e.y,k=e.flash>0?'#fff9cf':'#c4804a';
 timber(c,x-8,y-3,17,4);timber(c,x-2,y-23,5,22);
 timber(c,x-10,y-16,21,5);
 for(const [r,color] of [[8,ink9],[7,k],[5,'#f9dc92'],[3,e.guarding?'#407295':'#b43b37']])oval(c,x,y-13,r,r,color);
 if(e.guarding){
  for(let j=0;j<13;j++){
   const w=Math.min(5,13-j);box(c,x-8-w,y-19+j,w*2,1,e.block>0?'#fffaba':'#497ba8')
  }
  box(c,x-10,y-18,2,10,pale)
 }
}
