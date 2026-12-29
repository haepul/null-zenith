'use strict';
function openRoad(map,seed){
 const c=map.base.getContext('2d'),r=rng(seed+7);
 map.obs=map.obs.filter(o=>o.y>280||Math.abs(o.x-384)>44);
 for(let y=75;y<271;y+=4){
  const width=25+Math.sin(y/17)*3;
  for(let x=384-width+r()*4;x<384+width;x+=8){
   if(y>178&&r()<(y-178)/92)continue;
   box(c,x,y,7,3,r()>.5?'#555570':'#676680');box(c,x+1,y,5,1,'#8987a3')
  }
 }
 for(const x of [345,423]){
  map.obs.push({x,y:115,t:'wall',r:16,lit:true});
 }
}
function shard(c,x,y,h,tint){
 for(let i=0;i<h;i++){
  const w=1+Math.floor(Math.min(i*.54,(h-i)*.25));
  box(c,x-w,y-i,2*w,1,tint);box(c,x-w,y-i,w,1,'#99eaff');box(c,x-w,y-i,1,1,'#ecffff')
 }
}
function iceMage(c,e,t){
 const x=e.x,y=e.y,cast=e.state==='cast',s=e.phase,white=e.flash>0;
 const ink=white?'#c0f7ff':'#161d35',mid=white?'#ffffff':['','#314677','#493d7b','#683854'][s];
 const light=white?'#ffffff':'#a7d9ff',trim=e.exposed>0||g.combo>0?'#ffc568':'#50d8ff';
 for(let i=0;i<s*3;i++){
  const a=i*TAU/(s*3)+t*.68;
  shard(c,x+17*Math.cos(a),y-12+10*Math.sin(a),3+s,'#597bbb')
 }
 const v=y+Math.round(1.4*Math.sin(t*3))-(cast?3:0);
 for(let i=0;i<22;i++){
  const w=6+Math.floor(i*.34);
  box(c,x-w,v-23+i,w*2,1,ink);box(c,x-w+2,v-23+i,w+2,1,mid);
  box(c,x-w+2,v-23+i,2,1,'#718abe');
  if(i>4)box(c,x-2+i*.25,v-23+i,2,1,light)
 }
 for(const q of [-1,1]){
  const a=x+q*(11+s),b=v-(cast?26:12+s*2);
  line(c,x+q*5,v-20,a,b,ink,5);line(c,x+q*5,v-20,a,b,mid,3);
  oval(c,a+1,b,3,3,ink);oval(c,a+1,b,2,2,light);
  if(cast)shard(c,a+1,b,9,'#417ab7');
  shard(c,x+q*7,v-16,10+s*2,'#537cbc')
 }
 oval(c,x,v-26,8,8,ink);oval(c,x-1,v-27,6,6,mid);
 box(c,x-6,v-27,12,6,ink);box(c,x-4,v-25,8,1,trim);box(c,x-1,v-24,2,4,trim);
 for(const q of [-1,1]){
  line(c,x+q*4,v-29,x+q*10,v-35,ink,3);
  line(c,x+q*4,v-30,x+q*11,v-36,light,2);
  line(c,x+q*10,v-35,x+q*(10+s),v-37-s,light,2)
 }
 shard(c,x,v-27,9,'#298fba');oval(c,x,v-17,3,3,ink);oval(c,x,v-17,2,2,trim)
}
function regionSignals(c,x,y,t){
 if(g.area==='road'){
  const dx=gate.x-g.p.x,dy=gate.y-g.p.y;
  const a=Math.atan2(dy,dx),u=clamp(g.p.x+Math.cos(a)*45,x+25,x+295),v=clamp(g.p.y+Math.sin(a)*45,y+39,y+143);
  for(let i=0;i<2;i++){
   const n=5*i+Math.sin(t*5)*2;
   for(const q of [-1,1]){
    const k=a+Math.PI+q*.82;
    line(c,u+n*Math.cos(a),v+n*Math.sin(a),u+n*Math.cos(a)+6*Math.cos(k),v+n*Math.sin(a)+6*Math.sin(k),'#302c28',3);
    line(c,u+n*Math.cos(a),v+n*Math.sin(a),u+n*Math.cos(a)+6*Math.cos(k),v+n*Math.sin(a)+6*Math.sin(k),'#ffeb81',2)
   }
  }
 }
 if(!['boss','defend'].includes(g.area))return;
 const e=g.boss||g.crystal;
 if(g.targets.some(o=>o.threat)){
  track(c,sanctuary.x,sanctuary.y,sanctuary.r+1,g.dome?'#bcffff':'#ff8439')
 }
 if(g.area==='boss')for(let i=-2;i<=2;i++)shard(c,384+i*12,350,11+3*(i%2),'#4f7196');
 for(const o of g.splinters){
  c.globalAlpha=Math.min(1,o.life*4);
  for(let i=0;i<6;i++){
   const a=TAU*i/6;
   shard(c,o.x+o.r*.7*Math.cos(a),o.y+o.r*.7*Math.sin(a),Math.ceil(o.life*35),'#528cdd')
  }
  c.globalAlpha=1
 }
 for(const o of g.targets){
  const {x:u,y:v,r}=o,home=o.threat,progress=1-e.timer/e.span;
  const tint=home&&g.dome?'#74efff':'#ffb155';
  const approach=bearing(o,e);
  for(let i=0;i<2;i++){
   const a=approach,dx=Math.cos(a),dy=Math.sin(a),l=r+5+i*5;
   for(const q of [-1,1]){
    const xx=u+l*dx,yy=v+l*dy;
    line(c,xx-1,yy-1,xx+3*dx+q*3*dy-1,yy+3*dy-q*3*dx-1,'#352037',3);
    line(c,xx,yy,xx+3*dx+q*3*dy,yy+3*dy-q*3*dx,tint)
   }
  }
  oval(c,u,v,r,r,home&&g.dome?'#318eff30':'#da332824');
  track(c,u,v,r+1,'#601d33');track(c,u,v,r,home&&g.dome?'#49c5ff':'#ff5433');track(c,u,v,r-1,tint);
  track(c,u,v,r-3,'#fffbdc',-Math.PI/2,TAU*progress);
  for(let i=0;i<6;i++){
   const a=TAU*i/6,b=Math.cos(a),d=Math.sin(a),l=r*(1-.46*progress);
   line(c,u+b*r,v+d*r,u+b*l-d*2,v+d*l+b*2,'#76293c');
   line(c,u+b*l-d*2,v+d*l+b*2,u+b*(l-3),v+d*(l-3),tint);
   shard(c,u+b*(r+3),v+d*(r+3)-2+Math.sin(t*8+i)*2,5,'#406aa4')
  }
  if(home){
   const a=bearing(sanctuary,e);
   for(let i=0;i<3;i++){
    const n=28+i*8+(t*16%6),xx=sanctuary.x+n*Math.cos(a),yy=sanctuary.y+n*Math.sin(a);
    for(const q of [-1,1])line(c,xx,yy,xx+Math.cos(a+q*.7)*5,yy+Math.sin(a+q*.7)*5,tint,2)
   }
  }
 }
}
function cottage(c,r,x,y,w,h,style){
 const left=x-(w>>1),top=y-h,dark='#302b37',wood='#614339',pale='#e5eef2';
 oval(c,x+4,y,w*.61,6,'#1c24326c');
 box(c,left-1,top,w+2,h,dark);box(c,left+1,top,w-2,h-4,'#b89572');
 for(let i=0;i<46;i++)box(c,left+2+r()*(w-7),top+3+r()*(h-8),r()*5,1,'#70524869');
 for(let i=0;i<w;i+=7){box(c,left+i,y-4,6,3,'#77737a');box(c,left+i,y-4,6,1,'#b3a099')}
 for(const a of [left+1,x-1,left+w-4]){
  box(c,a,top,3,h-3,dark);box(c,a,top,1,h-4,wood)
 }
 line(c,left+4,top+11,left+13,top+2,wood,2);
 line(c,left+w-4,top+12,left+w-16,top,wood,2);
 const door=x+(style%2?-1:1)*(w>>2);
 box(c,door-7,y-21,14,21,dark);box(c,door-5,y-19,10,18,wood);
 for(let i=-4;i<5;i+=3)box(c,door+i,y-18,1,17,'#83533d');
 box(c,door+2,y-9,2,2,'#ffcc66');box(c,door-8,y-2,16,2,'#96817b');
 const wx=2*x-door,wy=y-18-(style%3)*2;
 box(c,wx-8,wy-1,16,14,dark);box(c,wx-6,wy+1,12,10,style===2?'#4c6571':'#ec9553');
 if(style!==2)box(c,wx-6,wy+4,12,6,'#ffdb81');
 box(c,wx-1,wy,2,12,wood);box(c,wx-7,wy+5,14,1,wood);
 box(c,wx-9,wy+12,18,2,wood);box(c,wx-8,wy+11,10,1,pale);
 const ht=style%2?22:17;
 box(c,x+9,top-ht-9,8,20,dark);box(c,x+10,top-ht-8,5,18,'#915446');
 box(c,x+7,top-ht-10,12,4,wood);box(c,x+7,top-ht-11,11,2,pale);
 for(let j=0;j<ht;j++){
  const a=Math.round((ht-j)*(style%2?.78:.33)),l=left-5+a,b=top-ht+j+2;
  box(c,l-1,b,w+12-2*a,2,dark);box(c,l,b,w+10-a*2,1,
   (style%2?['#884747','#ad5d4c','#804141','#623b43']:['#626785','#787d90','#525570','#44445b'])[j%4]);
  for(let k=l+((j>>2)%2)*3;k<left+w+4-a;k+=7)box(c,k,b,1,1,'#34294377');
  if(j<3)box(c,l,b,w+10-a*2,1,j===0?pale:'#a8c5d5');
  else for(let k=0;k<w/11;k++)box(c,l+r()*(w-2*a),b,1+r()*5,1,'#b6ccdb88')
 }
 box(c,left-5,top+2,w+10,3,dark);
 for(let i=0;i<w+8;i++){
  const n=r();box(c,left-4+i,top,1,n>.9?5:2,'#b9d4e1');
  if(n>.3)box(c,left-4+i,top-1,1,2,pale)
 }
}
function barrel(c,x,y){
 oval(c,x+2,y,7,2,'#2e2a3877');box(c,x-5,y-9,11,10,'#412f36');
 box(c,x-4,y-9,8,9,'#935e3f');box(c,x-3,y-9,2,9,'#bf8b58');
 for(const j of [3,7])box(c,x-5,y-j,11,1,'#464252');
 oval(c,x,y-10,5,2,'#d19963');oval(c,x,y-10,3,1,'#664232')
}
function makeVillage(seed){
 const c=surface(W,H),r=rng(seed^984),dark='#312d3d',wood='#704732';
 box(c,0,0,W,H,'#9abcc8');
 for(let i=0;i<22;i++)oval(c,209+i*19,210,46,17+r()*18|0,i%2?'#7697a5':'#82a1ac');
 for(let i=0;i<54;i++){
  const x=195+i*7,y=182+r()*22;
  for(let j=0;j<29;j++)box(c,x-j*.31,y+j,1+j*.64,1,'#3e6066')
 }
 for(let y=219;y<444;y+=2)for(let x=180;x<590;x+=2){
  const d=Math.hypot((x-384)*.59,y-279)+Math.sin(y*.2+x*.1)*3;
  const path=d<72||Math.abs(x-384)<34+5*Math.sin(y*.1);
  box(c,x,y,2,2,path?'#484864':r()<.45?'#23505a':'#265364')
 }
 for(let y=219;y<445;y+=5)for(let x=175;x<588;){
  const w=5+Math.floor(r()*8),d=Math.hypot((x-384)*.59,y-279);
  if(d<70+r()*7||Math.abs(x-384)<30+r()*8){
   const tint=['#606484','#77768f','#6c6888','#706e8c','#535d7b'][r()*5|0];
   const j=Math.round(Math.sin(x*.056+y*.055)+Math.sin(x*.021)*1.6);
   box(c,x,y+j,w-1,4,tint);box(c,x+1,y+j,w-3,1,'#ead5ae4a');
   if((x*y)%11<2)box(c,x,y+j,1,1,'#776f6b');
   if(r()<.17)box(c,x+2,y+2,2,1,'#665961')
  }else if(r()<.67)line(c,x,y,x+2,y-3,'#599390');
  x+=w
 }
 for(let i=0;i<930;i++)box(c,213+r()*345,221+r()*180,1+r()*3,1,r()>.5?'#ffffff18':'#22203723');
 for(const x of [242,271,302,332,362,393,424,454,485,516])obstacle(c,{t:'wall',x,y:226});
 for(const x of [260,294,325,437,468,501])obstacle(c,{t:'wall',x,y:350});
 const trees=Array.from({length:3},()=>tree(r));
 for(let i=0;i<22;i++){
  const x=i%2?186+r()*34:476+r()*35;
  c.drawImage(trees[i%3],x,185+i*7)
 }
 for(let i=0;i<1100;i++){
  const a=r()*TAU,d=1+r()*.45,x=384+104*Math.cos(a)*d,y=277+49*Math.sin(a)*d;
  if(Math.abs(x-384)<35)continue;
  box(c,x,y,2+r()*3,1,r()<.7?'#47354447':'#718554');
  if(r()<.25)line(c,x,y,x+1,y-2,'#d5c28f')
 }
 for(const row of [[263,250,61,28,1],[323,232,45,23,0],[464,231,59,27,3],[515,255,55,32,2],[252,344,56,26,0],[517,341,65,25,1]])cottage(c,r,...row);
 // Well and winch.
 const x=294,y=284;
 oval(c,x+3,y,16,5,'#25314066');
 for(let j=0;j<9;j++){
  oval(c,x,y-j,12,4,j%4?'#777580':'#474557');
  for(let k=-9;k<=10;k+=7)box(c,x+k+(j>4?0:2),y-j+2,1,1,dark)
 }
 oval(c,x,y-9,13,5,'#bfbdad');oval(c,x,y-9,10,3,'#29354b');
 for(const a of [x-10,x+9]){box(c,a,y-29,3,22,dark);box(c,a,y-29,1,22,'#a37350')}
 box(c,x-12,y-24,25,2,wood);box(c,x,y-24,1,14,'#d7a56c');
 for(let j=0;j<9;j++)box(c,x-8-j,y-36+j,17+j*2,1,j%3?'#7d4851':dark);
 box(c,x-16,y-28,33,2,'#d1e3ed');
 // Broken cart with a detached wheel.
 oval(c,479,306,20,5,'#37303d6a');
 for(let i=0;i<4;i++)line(c,467,286+i*4,492,295+i*4,dark,4);
 for(let i=0;i<4;i++)line(c,467,286+i*4,492,295+i*4,'#af7549',3);
 line(c,484,297,500,287,wood,2);
 for(const [a,b] of [[473,303],[497,311]]){
  for(let j=0;j<6;j++)line(c,a,b,a+7*Math.cos(j*TAU/6),b+7*Math.sin(j*TAU/6),wood);
  track(c,a,b,8,dark);track(c,a,b,7,'#c09059');oval(c,a,b,2,2,dark)
 }
 for(const [a,b] of [[301,253],[312,250],[488,259],[506,265],[285,347],[432,350],[444,350]])barrel(c,a,b);
 for(let i=0;i<21;i++)oval(c,489+r()*18,314+r()*12,2,1,i%2?'#83393a':'#ec9849');
 for(const a of [307,461]){
  oval(c,a+1,254,5,2,'#29273a4a');box(c,a,227,3,28,dark);box(c,a-3,231,9,10,dark);box(c,a-2,232,7,7,'#fba549');box(c,a,233,3,6,'#fff4aa')
 }
 villageDetails(c,seed);
 // Frosted square, with warm light from the houses and gate lanterns.
 box(c,180,175,420,272,'#10103948');
 for(const [u,v] of [[278,236],[311,219],[478,216],[238,331],[533,328]]){
  nocturne.glow(c,u,v,25,'#ff973761')
 }
 for(const u of [307,461])nocturne.glow(c,u,235,20,'#ffad477c');
 nocturne.glow(c,384,272,90,'#9ccaff2e',.63);
 return {town:true,base:c.canvas,obs:[],grass:[],
  solids:[[260,236,37,14],[310,248,8,5],[511,244,25,15],[294,281,12,6],[483,300,17,10],[252,334,28,14],[518,334,32,18]]}
}
function inSquare(x,y,r){
 return passable(g.map,x,y,r,['defend','boss'].includes(g.area))
}
function mist(c,x,y,t,f){
 if(f<=0)return;
 c.save();c.globalAlpha=f;
 box(c,x,y,320,180,'#95b4d62a');
 for(let i=0;i<18;i++){
  const u=x-85+((t*(i%2?9:16)+i*121)%490),v=y+(i*47)%184+Math.sin(t+i)*3;
  oval(c,u,v,49+i%5*11,4+i%7,'#d9edff1a');oval(c,u+25,v-3,51,2,'#e6f0fc12')
 }
 c.restore()
}
function regionFloor(c,x,y,t){
 if(!g.map.town){
  if(g.area==='road'){
   const amount=clamp((310-g.p.y)/207,.2,1)*Math.min(1,t-g.enter);
   c.globalAlpha=amount;box(c,x,y,320,180,'#5d719945');c.globalAlpha=1;
   mist(c,x,y,t,amount);
   if(g.story){
    const age=g.mistCut===undefined?-1:t-g.mistCut;
    const opening=clamp(age/.42,0,1);
    for(const side of [-1,1]){
     for(let i=0;i<6;i++){
      const u=gate.x+side*(19+opening*46+i%2*6),v=gate.y+15+i*4;
      oval(c,u,v,30,5,'#ccdfff52')
     }
    }
    if(age>=0&&age<.23&&!minimal()){
     const u=gate.x-23,v=gate.y+41,n=Math.min(1,age*10);
     line(c,u,v,u+46*n,v-38*n,'#210f2d',3);
     line(c,u,v,u+46*n,v-38*n,'#ff4461',2);
     line(c,u,v,u+46*n,v-38*n,'#fff7bd')
    }
   }
  }
  return
 }
 for(const a of [307,461])for(let i=0;i<17;i++){
  const offset=Math.sin(t*4-i*.42)*1.6+i*.13;
  box(c,a+i,227+offset,1,8-i%4,'#813848');box(c,a+i,227+offset,1,2,'#edb66e')
 }
 drawScars(c,t);
 const peace=g.area==='peace',f=peace?clamp(1-(t-g.end)/2.8,0,1):1;
 mist(c,x,y,t,f);
 if(peace)box(c,x,y,320,180,'#fff2a41a');
 for(const o of g.ice){
  oval(c,o.x,o.y,o.r,11,'#8fd4fdbb');
  for(let j=0;j<6;j++)line(c,o.x-12+j*4,o.y+7-j%3*4,o.x-6+j*4,o.y-j%3*4,'#c4ffff')
 }
 const s=sanctuary,shield=g.dome>0,risk=g.targets.some(o=>o.threat),color=shield?'#d1ffff':risk?'#ffad61':'#9affd1';
 if(!peace){
  oval(c,s.x,s.y,s.r,s.r,shield?'#1d94ff91':'#15594d60');
  track(c,s.x,s.y,s.r+1,'#182739');track(c,s.x,s.y,s.r,color);track(c,s.x,s.y,s.r-3,color);
  for(let i=0;i<8;i++){
   const a=i*TAU/8;oval(c,s.x+22*Math.cos(a),s.y+22*Math.sin(a),2,1,color)
  }
 }
 for(let i=0;i<5;i++){
  const spread=peace?Math.min(38,(t-g.end)*10):risk&&!shield?-3:0;
  const u=s.x+[0,9,-10,-6,6][i]+spread*[0,1,-.55,-.55,.85][i]-(risk&&!shield?5:0);
  const v=s.y+[-6,0,0,8,9][i]+spread*[-.8,-.5,.23,1,.7][i];
  const k=['#814456','#875735','#465a6c','#396259','#b36636'][i];
  const j=v+(risk&&!shield?2:0)+Math.round(Math.sin(t*(peace?10:3)+i)*.6);
  oval(c,u,v,5,2,'#31304099');
  box(c,u-5,j-14,11,8,'#201e3099');box(c,u-3,j-16,7,2,'#fff4c5');
  box(c,u-3,j-8,7,9,'#312335');box(c,u-2,j-7,5,6,k);
  box(c,u-4,j-14,9,8,'#332736');box(c,u-3,j-13,7,6,'#ffc988');box(c,u-4,j-14,9,3,k);
  box(c,u-3,j-15,6,2,i%2?'#dfac6e':'#58404a');
  for(const q of [-1,1]){
   box(c,u+q*2,j-10,1,2,'#473144');
   line(c,u+q*3,j-6,u+q*4,j-(shield?9:4),'#f1b581')
  }
 }
 if(shield){
  const ripple=3*Math.max(0,1-(t-(g.deflected??-1))*4)*Math.cos(t*70);
  for(let i=0;i<3;i++)track(c,s.x,s.y,Math.round(26+i+ripple),i===1?'#cffaff':'#55bffa',Math.PI,Math.PI,1.32);
  for(let i=0;i<8;i++)box(c,s.x+Math.sin(i*34+t)*22,s.y+12-(i*17+t*23)%34,2,2,'#e0ffff')
 }
}
