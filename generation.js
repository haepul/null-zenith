'use strict';
// Version 01. A stream has a fixed purpose. Drawing cannot consume simulation draws.
const ambientRoll=rng(109);
const streamTags={worldRng:0x7821,enemyRng:303,rewardRng:901,combatRng:0x9e53,visualRng:1763};
function generators(seed){
 const pool={};
 for(const [name,tag] of Object.entries(streamTags))pool[name]=rng(seed^tag);
 return {...pool,snapshot:()=>Object.fromEntries(Object.entries(pool).map(([k,v])=>[k,v.state()])),
  restore(data){
   for(const name in pool)if(!Number.isInteger(data[name])||data[name]<0||data[name]>4294967295)throw Error('난수 상태 오류');
   for(const name in pool)pool[name].restore(data[name])
  }}
}
const pillarSites=[[453,253],[400,312],[460,278],[393,244],[447,316],[406,259]];
function villagePlan(seed){
 const roll=rng(seed^streamTags.enemyRng^0xa316),sites=pillarSites.slice();
 for(let i=sites.length-1;i>0;i--){
  const j=Math.floor(roll()*(i+1));[sites[i],sites[j]]=[sites[j],sites[i]]
 }
 return {sites,flanks:Array.from({length:8},()=>Math.floor(roll()*5)-2)}
}
function packType(num,time,roll,story){
 if(time<30)return 0;
 // One rush in each pack of four. Reinforcements arrive in the last 30 seconds.
 const index=Math.floor((num-1)/4);
 const shift=(Math.imul(index+1,roll)>>>16)%4;
 return +(num%4===shift||!story&&time>=60&&num%7===0)
}
// Rules 01 remain playable from saved codes. Version 02 changes only the forest approach.
function openingPack(state,num,time,pack,angle,story){
 if(time<10)angle=(Math.cos(angle)<0?Math.PI:0)+.32*Math.sin(angle);
 if(time>=30&&time<45){
  const slot=(state.groupCount??0)%3;
  if(!slot)state.axis=angle;
  state.groupCount=(state.groupCount??0)+1;
  angle=state.axis+slot*.075
 }
 const first=time>=45&&!state.rushed;
 if(first){state.rushed=true;angle=Math.cos(angle)<0?Math.PI:0}
 const type=time<45?0:first?1:time<50?0:packType(num,time,pack,story);
 return {type,angle}
}
function schedule90(random,rules){
 const opening={},plan=[],pack=random()*4294967296>>>0;
 let at=0,num=0,elite=61;
 for(let tick=1;tick<=10800;tick++){
  const time=tick*step;
  if(time>=at){
   num++;
   const angle=random()*TAU;
   plan.push(rules==='01'?{tick,type:packType(num,time,pack,false),angle}:{tick,...openingPack(opening,num,time,pack,angle,false)});
   at+=rules!=='01'&&time<19?4.7:time<15?3.45:time<30?1.36:time<60?.88:.56
  }
  if(time>=elite){plan.push({tick,type:2,angle:random()*TAU});elite+=18}
 }
 return plan
}
function passable(map,x,y,r,inside=false){
 if(map.town){
  if(inside&&y>336||x<241||x>526||y<232||y>381||y>337&&Math.abs(x-384)>29)return false;
  return !map.solids.some(([a,b,w,h])=>Math.abs(x-a)<w+r&&Math.abs(y-b)<h+r)
 }
 return x>=17&&x<=W-17&&y>=79&&y<=H-15&&!map.obs.some(o=>Math.abs(o.x-x)<o.r+r&&Math.abs(o.y-y)<(o.t==='wall'?5:o.r*.69)+r)
}
// Rasterise the same collision rectangles, expanded for the actor's feet.
// Four-neighbour fill keeps diagonal corners from opening false passages.
function reachable(map,r,inside=false){
 const cols=W/4,rows=H/4,grid=new Uint8Array(cols*rows),q=new Int32Array(grid.length);
 const parts=map.town?map.solids:map.obs.map(o=>[o.x,o.y,o.r,o.t==='wall'?5:o.r*.69]);
 for(const [x,y,w,h] of parts){
  const l=Math.max(0,Math.floor((x-w-r)/4)+1),u=Math.min(cols,Math.ceil((x+w+r)/4));
  for(let j=Math.max(0,Math.floor((y-h-r)/4)+1);j<Math.min(rows,Math.ceil((y+h+r)/4));j++)
   grid.fill(1,j*cols+l,j*cols+u)
 }
 const index=(x,y)=>Math.round(y/4)*cols+Math.round(x/4);
 const start=index(384,map.town?(inside?312:372):272);
 let head=0,end=0;
 function visit(i){
  if(grid[i]!==0)return;
  const x=i%cols*4,y=Math.floor(i/cols)*4;
  if(map.town?(x<241||x>526||y<232||y>(inside?336:381)||y>337&&Math.abs(x-384)>29):
   (x<17||x>W-17||y<79||y>H-15))return;
  grid[i]=2;q[end++]=i
 }
 visit(start);
 while(head<end){const i=q[head++];visit(i-1);visit(i+1);visit(i-cols);visit(i+cols)}
 return (x,y)=>grid[index(x,y)]===2&&passable(map,x,y,r,inside)
}
function checkRoutes(map){
 const connected=reachable(map,5);
 if(!map.town)return connected(384,272)&&connected(384,80);
 const inner=reachable(map,5,true);
 return connected(384,373)&&connected(384,312)&&
  [[342,277],[425,259],...pillarSites].every(([x,y])=>inner(x,y))&&
  map.solids.every(([x,y,w,h])=>Math.hypot(Math.max(0,Math.abs(x-342)-w),Math.max(0,Math.abs(y-277)-h))>23)
}
function buildForest(seed,story,stream){
 const map=terrain(seed,stream.worldRng);
 if(story)openRoad(map,seed);
 if(!checkRoutes(map))map.obs=map.obs.filter(o=>o.y>285||Math.abs(o.x-384)>30);
 if(!checkRoutes(map))throw Error('숲길 연결 실패');
 map.access={6:reachable(map,6),11:reachable(map,11)};
 return map
}
function buildVillage(seed){
 const map=makeVillage(seed),random=rng(seed^streamTags.worldRng^0x7388);
 const c=map.base.getContext('2d');
 for(const [x,y] of [[269,270],[316,317],[362,241],[504,280],[451,328]]){
  if(random()<.3)continue;
  const a=x+Math.floor(random()*9)-4,b=y+Math.floor(random()*5)-2;
  map.solids.push([a,b,6,4]);
  if(!checkRoutes(map)){map.solids.pop();continue}
  barrel(c,a,b)
 }
 if(!checkRoutes(map))throw Error('마을길 연결 실패');
 map.pattern=villagePlan(seed);
 return map
}
