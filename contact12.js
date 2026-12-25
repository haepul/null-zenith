'use strict';
// Gameplay stun stays on the original simulation path. Visual freezes run on
// 120 Hz combat time. A source can contact several targets in a single tick.
const contactMs={cut:33,smash:67,wind:0,flame:33,shield:17,finish:83,echo:0};
const contactTicks=kind=>Math.round((contactMs[kind]||0)/1000/step);
function identify(source){
 if(source.attackId==null)source.attackId=g.attackSerial=(g.attackSerial||0)+1;
 return source.attackId
}
function lockContact(source,kind){
 const id=identify(source);
 if(source.contactTick!==undefined)return;
 source.contactTick=g.ticks;
 const n=contactTicks(kind);
 source.hold=n*step;
 if(n&&kind!=='cut'&&kind!=='smash'&&source!==g.p.attack){
  const cast={id,kind,until:g.ticks+n,a:source.a??g.p.castAngle??Math.atan2(g.p.dy,g.p.dx)};
  if(!g.castPose||cast.until>=g.castPose.until)g.castPose=cast
 }
}
function brace(e,kind,a,source){
 if(source)lockContact(source,kind);
 const n=contactTicks(kind),size=e.boss||e.pillar?3:e.t===2?2:e.t;
 const span=[12,18,22,19][size];
 const power=(kind==='smash'?1.5:kind==='finish'?1.75:kind==='wind'?.72:kind==='echo'?.7:1);
 const force=[4.2,3.3,1.9,1.15][size]*power;
 const snap={id:source?.attackId,kind,start:g.ticks,n,span,force,a,
  x:e.x,y:e.y,walk:e.walk,dx:e.dx,dy:e.dy,size};
 if(!e.reaction||g.ticks>=e.reaction.start+e.reaction.n||force>=e.reaction.force)e.reaction=snap;
 return snap
}
function contactPoint(e,a,kind){
 const distance=Math.min(e.r||6,e.dummy?4:e.boss||e.pillar?9:6);
 return {x:e.x-Math.cos(a)*distance,y:e.y-(e.dummy?13:e.boss||e.pillar?16:8)-Math.sin(a)*distance}
}
function markSurface(e,a,kind){
 const at=contactPoint(e,a,kind);
 markHit(at,kind==='shield'?a+Math.PI:a,kind,0);
 if(!minimal()&&$('particles').checked){
  const town=g.map.town,wind=kind==='wind',metal=kind==='shield',deep=kind==='smash'||kind==='finish';
  const colors=town?['#dbfaff','#71c3eb']:wind?['#ecff94','#90cc5d']:['#e7bc74','#a8c551'];
  for(let i=0;i<(deep?8:4)&&g.dust.length<72;i++){
   const heading=a+(metal?Math.PI:0)+(g.fx()-.5)*(wind?.62:1.75),speed=(deep?62:32)+g.fx()*52;
   const vx=Math.cos(heading)*speed,vy=Math.sin(heading)*speed;
   g.dust.push({x:at.x,y:at.y,vx,vy:vy-(wind?3:29),ttl:.09+.11*g.fx(),
    k:metal?'#c5f2ff':kind==='echo'?'#c5a1fe':kind==='flame'?'#ffa844':colors[i%2],
    shard:town||metal,leaf:wind||!town&&i%2===1})
  }
 }
 return at
}
function reactionFrame(e){
 const r=e.reaction;
 if(!r)return null;
 const age=g.ticks-r.start;
 if(age>=r.n+r.span)return null;
 const f=Math.max(0,(age-r.n)/r.span);
 const damp=(1-f)**2,brace=r.size===1||r.size===2;
 const amount=r.force*damp*(brace?1+Math.sin(4*f)*.53:Math.cos(f*4.5));
 const warn=e.state==='warn'||e.state==='cast';
 const x=Math.cos(r.a)*amount*(warn?.32:1),y=Math.sin(r.a)*amount*.76;
 // A sweeping thrust rolls the shoulders in travel order without pausing the feet.
 if(r.kind==='wind')return {r,freeze:false,lean:x*1.6,dx:Math.round(x*.52),dy:Math.round(y)};
 const lift=r.kind==='smash'?3:1;
 return {r,freeze:age<r.n,lean:x,dx:Math.round(brace?x*.34:x),
  dy:Math.round(y+(r.kind==='shield'?2*damp:r.size===0&&!warn?-lift*damp:0))}
}
function drawVictim(c,e,t){
 const f=reactionFrame(e),r=f?.r;
 c.save();
 if(f)c.translate(f.dx,f.dy);
 let o=e;
 if(f){
  const warn=e.state==='warn'||e.state==='cast';
  // Freeze gait and shove independently of health, telegraphs and collision.
  o={...e,tilt:f.lean/(r.size===1?5:10),flash:warn?0:e.flash};
  if(f.freeze&&!warn){
   o.x=r.x;o.y=r.y;o.walk=r.walk;o.dx=r.dx;o.dy=r.dy
  }
 }
 if(o.dummy)paintDummy(c,o);else if(o.pillar)icePillar(c,o,t);else if(o.boss)iceMage(c,o,t);else boar(c,o,o.t);
 c.restore()
}
// Six animation phases, anchored to the original strike tick (15 after acquisition).
function bladeMotion(s){
 const t=s.age,heavy=s.heavy;
 const wind=clamp(t/.075,0,1),v=clamp((t-.075)/.05,0,1),sweep=v*v*v;
 const follow=clamp((t-.125)/.095,0,1),back=clamp((t-.22)/.08,0,1);
 const power=heavy?1.4:1,open=1.12+(heavy?.92:.55)*wind;
 const phase=!s.struck?(t<.075?'ready':'accelerate'):s.hold>1e-7?'contact':follow<.32?'impact':back===0?'follow':'reset';
 const weight=power*(s.rebound?-2*(1-back):!s.struck?-2*wind+4*sweep:(2-3*follow)*(1-back));
 const arc=s.rebound?-1.46*Math.min(1,follow*2.8)*(1-back):
  (s.contact?(heavy?1.58:1.36):1.96)*(1-(1-follow)**3);
 return {phase,angle:s.a+(!s.struck?-open*(1-sweep):arc+back*.22),
  dx:Math.round(Math.cos(s.a)*weight),dy:Math.round(Math.sin(s.a)*weight+(1-v)*wind),
  length:23+Math.round(5*sweep*(1-back))}
}
function kick(amplitude,duration){
 if(!g.camera||g.camera.until<g.time||amplitude>=g.camera.amplitude)
  g.camera={amplitude,duration,until:g.time+duration}
}
function cameraKick(){
 const k=g.camera;
 if(g.end!==undefined||!k||minimal()||!$('shake').checked||k.until<=g.time)return 0;
 const left=clamp((k.until-g.time)/k.duration,0,1);
 return Math.round(Math.cos((1-left)*Math.PI*5)*left*k.amplitude)
}
