'use strict';
// Cut-ins use the same simulation clock as the fight. They don't advance
// during a grimoire choice or pause, or feed any input back to the battle.
const assistance={
 fire:{id:12,name:'마그나',skill:'화염 지원',color:'#ff7739',light:'#ffe283',ink:'#5b1e30'},
 water:{id:2,name:'노엘',skill:'물의 보호막',color:'#469fff',light:'#b9faff',ink:'#142e62'}
};
const panel=$('cutin'),illustration=$('cutArt').getContext('2d');
function cutCorner(x,y){
 const candidates=[{x:0,y:32},{x:226,y:32},{x:0,y:82},{x:226,y:82}];
 const hazards=[g.p,...g.targets||[],...g.enemies];
 if(g.area==='boss')hazards.push(sanctuary);
 for(const a of candidates){
  a.cost=0;
  for(const e of hazards){
   const u=e.x-x,v=e.y-y;
   const dx=Math.max(0,a.x-u,u-a.x-94),dy=Math.max(0,a.y-v,v-a.y-60);
   const margin=e===g.p?44:e.boss||e===sanctuary?42:(e.r||5)+16;
   a.cost+=Math.max(0,margin-Math.hypot(dx,dy))*(e===g.p?20:e.boss||e.kind?6:1)
  }
 }
 return candidates.sort((a,b)=>a.cost-b.cost)[0]
}
function startAssist(key){
 if(minimal()||!$('cinema').checked)return;
 const ultimate=key==='ultimate',p=g.p;
 const spec=ultimate?{id:chosen,name:roster[chosen][0].split(' ')[0],
  skill:g.kit?g.kit.data.ult.name:'반마법 폭발',color:roster[chosen][2],light:'#ffe9ae',ink:'#372142'}:assistance[key];
 const a={...spec,key,start:g.time,x:p.x,y:p.y,slot:null};
 if(ultimate&&g.assist&&g.time-g.assist.start<.68){g.nextCut=a;return}
 if(!ultimate&&g.assist?.key==='ultimate'&&g.time-g.assist.start<.68)g.nextCut=g.assist;
 if(!ultimate)placeCompanion(a);
 setCut(a)
}
function setCut(spec){
 g.assist=spec;spec.start=g.time;
 panel.style.setProperty('--tone',spec.color);
 panel.style.setProperty('--pale',spec.light);
 $('cutName').textContent=spec.name;
 $('cutMove').textContent=spec.skill;panel.classList.toggle('long',spec.skill.length>7);
}
function placeCompanion(a){
 const p=g.p,fire=a.key==='fire';
 const origin=!fire&&g.map.town?sanctuary:p;
 const candidates=[];
 for(const sign of fire?[-1,1]:[1,-1])for(const dy of [-7,13,-20]){
  const x=origin.x+sign*(origin===p?27:34),y=origin.y+dy;
  if(!clear(x,y,4))continue;
  const risk=[p,...g.enemies,...(g.targets||[])].reduce((n,e)=>
   n+Math.max(0,(e===p?32:24)-dist({x,y},e))*(e===p?3:1),0);
  candidates.push({x,y,sign,risk})
 }
 const pick=candidates.sort((u,v)=>u.risk-v.risk)[0];
 if(pick){a.x=pick.x;a.y=pick.y;a.side=pick.sign}
}
function companion(c,t){
 const a=g.assist;if(minimal()||!a||!$('cinema').checked)return;
 const age=t-a.start;if(age>=.89||chosen===a.id||!a.side)return;
 const fire=a.key==='fire',side=a.side;
 const x=a.x+side*Math.round(8*Math.max(0,1-age/.17)**2),y=a.y;
 const power=clamp(Math.min(age/.09,(.89-age)/.24),0,1);
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(-side,1);
 c.globalAlpha=.88*power;
 oval(c,0,0,11,3,a.ink+'aa');track(c,0,0,12,a.light,age*5,5.4,.32);
 c.drawImage(figure(a.id,1,-1,age<.12?'focus':age<.30?'cast':!fire&&age<.64?'guard':age<.67?'cast':'idle'),-16,-31);
 for(let i=0;i<9;i++){
  const u=Math.sin(i*13+age*7)*11,v=-(i*7+age*36)%30;
  box(c,u,v,2,fire?3:1,i%2?a.color:a.light)
 }
 c.restore()
}
function cutImage(a,age){
 const c=illustration,pic=pictures.team;
 c.clearRect(0,0,360,180);
 c.save();c.beginPath();
 c.moveTo(0,8);c.lineTo(356,0);c.lineTo(316,54);c.lineTo(339,49);
 c.lineTo(288,114);c.lineTo(307,111);c.lineTo(256,169);c.lineTo(0,175);c.closePath();
 c.fillStyle=a.ink;c.fill();c.clip();
 if(portraitAtlas.naturalWidth){
  const shift=Math.round(8*Math.min(1,age*2));
  box(c,0,0,360,180,'#101025');
  paintPortrait(c,a.id,10+shift,-34,238);
  for(let j=0;j<4;j++){
   const edge=274+15*j;
   line(c,edge+44,0,edge-40,180,j%2?a.color:a.ink,j%2?2:10)
  }
 }else if(pic?.naturalWidth){
  const u=Math.round(a.id%5*354.8)+11,v=Math.round(Math.floor(a.id/5)*221.75)+10;
  const drift=Math.round(Math.min(age,1.5)*9);
  c.imageSmoothingEnabled=false;
  c.drawImage(pic,u,v,330,159,-9+drift,-1,356,172)
 }else{
  c.imageSmoothingEnabled=false;c.drawImage(figure(a.id,1,-1,'cast'),67,0,170,170)
 }
 for(let i=0;i<19;i++){
  const u=(age*300+i*53)%457-80,v=(i*137)%164;
  if(u>0&&u<244&&v<134)continue;
  c.fillStyle=i%3?a.color:a.light;
  c.fillRect(u,v,10+(i*13)%58,1+i%3)
 }
 c.restore();
 // Two stepped ink strokes retain a crisp edge on the cropped illustration.
 line(c,0,7,353,0,a.color,3);line(c,0,10,349,3,a.light,1);
 for(const [x,y,u,v] of [[355,1,315,55],[315,55,337,49],[337,49,287,114],[287,114,305,111],[305,111,257,168]]){
  line(c,x,y,u,v,a.ink,5);line(c,x,y,u,v,a.color,3);line(c,x,y,u,v,a.light)
 }
 for(let i=0;i<9;i++){
  const v=(i*107-age*78+210)%149,u=351-v*.53+Math.sin(i+age*9)*11;
  box(c,u,v,3+i%4,4,i%2?a.light:a.color)
 }
}
function cutUI(x,y){
 if(g.nextCut&&g.assist&&g.time-g.assist.start>.86){
  setCut(g.nextCut);g.nextCut=null
 }
 const a=g.assist,t=a?g.time-a.start:0;
 if(minimal()||!a||!$('cinema').checked||t>=1.52||g.area==='peace'){
  panel.hidden=true;g.assist=g.nextCut=null;return
 }
 if(!a.slot)a.slot=cutCorner(x,y);
 const left=a.slot.x===0;
 const enter=clamp(t/.16,0,1),exit=clamp((t-1.31)/.21,0,1);
 const offset=(1-enter)**3+exit*exit;
 panel.hidden=false;panel.classList.toggle('east',!left);
 panel.style.top=a.slot.y/3.2+'cqw';
 panel.style.transform='translateX('+Math.round((left?-1:1)*105*offset)+'%)';
 panel.style.opacity=String(Math.min(1,enter*2,1-exit));
 cutImage(a,t)
}
$('cinema').onchange=()=>{if(!$('cinema').checked&&g){g.assist=g.nextCut=null;panel.hidden=true}};
// Keep one live 32px preview on the character page for all 20 members.
const model=$('model').getContext('2d');
let previousModel='';
function animateModel(t){
 const n=Math.floor(t/77),step=n%64,face=[0,1,2,3][step>>4];
 const key=cursor+'/'+step;if(previousModel===key)return;previousModel=key;
 model.clearRect(0,0,40,36);model.imageSmoothingEnabled=false;
 oval(model,20,32,12,3,'#070e1f9e');
 model.drawImage(figure(cursor,face,step%8,'idle'),4,1)
}
