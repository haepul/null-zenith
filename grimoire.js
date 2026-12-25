'use strict';
// Preview and application share the skill stat formula.
function skillStats(id,l){
 const base=arts[id],level=l[id];
 const member=id==='member';
 return {
  level,power:base.power*1.2**l.power*(member?1+(level-1)*.22+.1*l.focus:1),
  period:base.period*.85**l.haste,
  range:(base.range+(id==='wind'&&level===3?30:0))*1.25**l.range*(member?1+(level-1)*.12:1),
  span:[0,120,145,165][level]*Math.PI/180
 }
}
function preview(k){
 const p=g.p,l=g.lv,n={...l,[k]:l[k]+1},v=l[k];
 const stat=(s,field)=>skillStats(g.primary,s)[field];
 const fmt=x=>Number(x.toFixed(2));
 const diff=(a,b,unit='')=>fmt(a)+unit+' → '+fmt(b)+unit;
 const line=(name,field,unit='')=>name+' '+diff(stat(l,field),stat(n,field),unit);
 switch(k){
 case 'blade':return ['전방 120° 베기','베기 120° → 145°\n밀어내기 +23%','베기 145° → 165°\n강타 2.15배 → 2.65배'][v];
 case 'wind':return ['2마리 관통 · 속도 180','2 → 4마리 관통\n속도 180 → 234','사거리 '+diff(g.skills.wind.range,skillStats(k,n).range)+'\n1초간 둔화'][v];
 case 'echo':{
  const ratio=a=>a.echo?(a.blade===3?60:38)+(a.echo-1)*10:0;
  return '추가타 피해 '+diff(ratio(l),ratio(n),'%')+'\n'+(n.blade===3?'0.22초':'0.12초')+' 뒤 같은 자리를 벤다'
 }
 case 'vortex':return '관통 경로로 적을 당긴다'+(l.wind===3?'\n회오리 지속 1.5초':'');
 case 'aid':return '화염 대기 '+diff(12*.8**v,12*.8**(v+1),'초')+(g.waterOpen?'\n물 '+diff(13*.8**v,13*.8**(v+1),'초'):'');
 case 'power':case 'focus':return line('기본 공격력','power');
 case 'member':return line('공격력','power')+'\n'+line('사거리','range');
 case 'range':return line('사거리','range');
 case 'haste':return line('공격 주기','period','초');
 case 'life':return '최대 체력 '+diff(p.max,p.max+20)+'\n체력 20 회복';
 case 'speed':return '이동 속도 '+diff(p.speed,p.speed*1.12);
 case 'dodge':return '회피 대기 '+diff(p.cool,p.cool*.8,'초');
 case 'magnet':return '결정 획득 반경 '+diff(p.magnet,p.magnet*1.5)
 }
}
function engraving(c,k){
 const ink='#422b39',red='#aa3d37',light='#ffefbd',sea='#216160',blue='#40628a';
 const L=(x,y,u,v,color,w=1)=>line(c,x,y,u,v,color,w);
 const B=(x,y,w,h,color)=>box(c,x,y,w,h,color);
 const blade=(x,y,color)=>{
  L(x,y,x+8,y-8,ink,3);L(x+1,y,x+8,y-7,color,2);L(x+3,y-3,x+9,y-9,light);
  L(x-1,y-3,x+3,y+1,ink,2);L(x-2,y+2,x,y,ink,2);L(x,y-3,x+3,y,'#d4883b')
 };
 if(['blade','echo','power','member'].includes(k)){
  if(k==='echo')blade(5,12,'#83547b');
  blade(2,10,k==='member'?sea:red);
  if(k==='power'){B(10,9,2,6,red);B(8,11,6,2,red)}
 }else if(k==='life'||k==='aid'){
  icon(c,6);if(k==='aid'){B(7,4,2,6,light);B(5,6,6,2,light)}
 }else if(k==='speed'){
  for(let i=0;i<3;i++){
   L(1+i,3+i*3,9+i,5+i*3,ink,2);
   L(1+i,3+i*3,9+i,5+i*3,blue)
  }
  L(11,3,7,12,ink,3);L(10,4,7,11,blue,2);L(7,11,13,12,ink,2)
 }else if(k==='dodge'){
  for(const x of [1,7]){
   L(x,2,x+5,7,ink,3);L(x+5,7,x,12,ink,3);L(x,2,x+5,7,sea,2);L(x+5,7,x,12,sea,2)
  }
 }else if(k==='haste'){
  track(c,8,8,7,ink);track(c,8,8,6,blue);B(7,0,3,2,ink);
  L(7,4,7,8,red,2);L(7,8,11,8,red,2)
 }else if(k==='wind'||k==='vortex'||k==='range'){
  for(let j=0;j<3;j++){
   track(c,8,8,7-j,ink,j*2.09,1.76);track(c,8,8,6-j,sea,j*2.09,1.76)
  }
  if(k==='range')L(3,12,11,4,red,2);else oval(c,8,8,2,2,sea)
 }else icon(c,7)
}
function pageOption(k,i){
 const v=g.lv[k],s=Object.values(g.skills).find(o=>o.id===k||o.passive===k);
 const awake=s&&!s.awake&&s.level+Number(k===s.id)===3&&(g.lv[s.passive]||k===s.passive);
 const b=document.createElement('button');
 const label=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;b.append(e);return e};
 const c=surface(16,16);
 label('kbd',i+1);engraving(c,k);b.append(c.canvas);
 label('strong',upgrades[k][0]);label('span',v?'Lv.'+v+' → Lv.'+(v+1):'새 기술 · Lv.1');
 label('small',preview(k));
 if(s&&!s.awake){
  label('em',(awake?'◆ '+s.title+' 각성\n':'')+s.name+' Lv.3 + '+upgrades[s.passive][0]);
  if(awake)b.classList.add('awake')
 }
 b.onclick=e=>{if(e.detail<2&&b.isConnected)pick(i)};b.onpointermove=e=>{if(e.movementX||e.movementY)select(i)};
 $('options').append(b)
}

