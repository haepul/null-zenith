'use strict';
const wood='#643a31',ink9='#2a202c',ochre='#cd8650',pale='#ffe5a1';
function timber(c,x,y,w,h){
 box(c,x,y,w,h,ink9);box(c,x+1,y+1,w-2,h-2,wood);box(c,x+1,y+1,w-3,1,ochre);
 box(c,x+1,y+2,1,h-4,'#99503b');box(c,x+w-3,y+2,1,h-4,'#422633')
}
function floorboards(c,y0,w,h,r){
 box(c,0,y0,w,h,'#4a2b30');
 for(let y=y0;y<h;y+=7){
  for(let x=-Math.floor(r()*49);x<w;){
   const n=34+Math.floor(r()*29);
   box(c,x,y,n-1,6,['#93523a','#97553d','#a65f42','#a45c3e','#8d503c'][r()*5|0]);
   box(c,x,y,n-2,1,'#ce81506e');box(c,x+2,y+2,1,1,'#5a3630');
   for(let j=0;j<5;j++)box(c,x+r()*(n-10),y+1+r()*4,r()*10+1,1,j%2?'#6633335c':'#ffbd743b');
   x+=n
  }
 }
}
function rug(c,x,y,w,h){
 box(c,x-1,y,w+2,h+2,'#4e2630');box(c,x,y,w,h,'#942f38');
 for(let j=0;j<w;j+=3)for(const v of [-2,h])box(c,x+j,y+v,2,2,'#dda057');
 for(const [i,k] of [[2,'#eb9e58'],[3,'#793039'],[5,'#b8563f'],[6,'#7b2937']])box(c,x+i,y+i,w-i*2,h-i*2,k);
 for(let i=7;i<w-6;i+=6)for(const v of [4,h-5])box(c,x+i,y+v,2,1,'#ffbc65');
 x+=w/2;y+=h/2;
 for(const a of [-1,1])for(const b of [-1,1]){
  line(c,x+28*a,y,x,y+15*b,'#bd5341');line(c,x+21*a,y,x,y+11*b,'#df8051');
  line(c,x+18*a,y-7,x+13*a,y,'#ffbf63',2);
  line(c,x+13*a,y,x+5*a,y+2,'#ffbf63',2);
  line(c,x+5*a,y-3,x+4*a,y+7,'#df8051',2)
 }
 box(c,x-3,y+5,8,3,'#ffbf63')
}
function stackBooks(c,x,y,n){
 for(let i=0;i<n;i++){const w=10+i%3;
 box(c,x-i%2,y-3*i,w,3,['#344d4a','#893036','#42334b'][i%3]);box(c,x+1,y-3*i+1,w-3,1,'#e4ba77')}
}
function journal(c,x,y,phase=0){
 for(const a of [-1,1])for(let i=0;i<10;i++){
  const v=y-Math.round(Math.sin(i*.3)*2)+(a===1&&phase?Math.round(i*.3):0);
  box(c,x+i*a,v,1,11,'#502130');box(c,x+i*a,v,1,9,i===0?'#a46143':a>0?'#f1ca86':'#ffe8ac');
  if(i>1&&i<9)for(let j=2;j<=6;j+=2)box(c,x+i*a,v+j,1,1,'#af7550')
 }
 box(c,x+2,y+5,2,6,'#bd3030')
}
function plant(c,x,y){
 oval(c,x+3,y+1,10,3,'#301c2880');timber(c,x-6,y-10,13,11);
 for(let i=-3;i<=3;i++){
  const a=x+i*3,b=y-22+Math.abs(i)*3;
  line(c,x,y-9,a,b,'#24423a',3);line(c,x,y-10,a,b-1,i%2?'#458556':'#739e51',2);
  box(c,a,b-2,3,2,'#b6c95b')
 }
}
function candle(c,x,y,t){
 box(c,x-2,y,5,2,ink9);box(c,x-1,y-5,3,5,'#efba71');
 nocturne.glow(c,x,y-8,15+Math.round(Math.sin(t*5)),'#ffa33285');
 oval(c,x,y-8,6,7,'#ffc4501c');oval(c,x,y-7,1,2,'#ffa735');box(c,x,y-9-Math.round(Math.sin(t*9)),1,4,'#fff8ac')
}
function makeRoom(){
 const c=surface(320,180),r=rng(901);
 box(c,0,0,320,64,'#332431');
 for(let j=0;j<8;j++)for(let x=-j%2*8;x<320;x+=16){
  box(c,x,j*8,15,7,['#6b5250','#785c52','#70514f','#805d50'][r()*4|0]);box(c,x,j*8,14,1,'#96705b')
 }
 floorboards(c,60,320,180,r);
 timber(c,0,53,320,9);box(c,0,62,320,5,'#3d202b66');
 for(let x of [1,85,128,198,237,309]){
  timber(c,x,0,10,64);timber(c,x-2,50,14,12);timber(c,x-1,19,12,6);
  box(c,x+2,26,1,23,'#9f583b');box(c,x+3,20,2,2,'#e7a258')
 }
 timber(c,0,3,320,10);timber(c,0,13,320,5);
 for(let x of [93,209]){
  timber(c,x,18,35,42);
  for(let j=0;j<3;j++){
   box(c,x+3,21+j*12,29,10,'#2b1e2b');
   for(let k=0;k<7;k++){
    const v=r()*5|0,h=10-v;
    box(c,x+4+k*4,31+j*12-h,3,h,['#962f34','#448180','#896449','#c68245','#4f4862'][v]);
    box(c,x+4+k*4,28+j*12,3,1,'#e6b36d')
   }
   box(c,x+1,31+j*12,33,1,ochre)
  }
 }
 // A lancet window with a tracery rose and panels of blue glass.
 timber(c,139,5,58,49);box(c,143,10,50,40,'#16112a');
 for(let x=146;x<191;x++){
  const height=36-Math.floor(Math.pow(Math.abs(x-168)/22,1.6)*16);
  for(let j=0;j<height;j++){
   const k=['#71c6c3','#3296aa','#366b9b','#304884','#423975'][Math.floor(j/8)];
   box(c,x,49-j,1,1,k)
  }
 }
 for(let j=0;j<7;j++){
  for(const x of [150,159,168,177,186]){
   const y=45-j*6;
   if(y<16+Math.abs(x-168)*.7)continue;
   line(c,x-4,y,x,y-6,'#25325a');line(c,x,y-6,x+4,y,'#25325a');
   box(c,x-1,y-4,2,2,j%2?'#82d9d2':'#af96dc')
  }
 }
 for(const x of [145,154,163,172,181,190]){
  const y=15+Math.abs(x-168)*.57;
  box(c,x,y,2,50-y,'#211627');box(c,x,y,1,49-y,'#bd865b')
 }
 nocturne.glow(c,168,31,36,'#509afe57');
 oval(c,168,27,12,12,'#1c1934');oval(c,168,27,10,10,'#365b96');
 nocturne.seal(c,168,27,11,11,'#cda369','#ffdf99');nocturne.star(c,168,27,4,'#fff6c0');
 nocturne.glow(c,168,27,15,'#a4fbff77');
 timber(c,138,50,60,5);
 for(let i=0;i<3;i++)line(c,6,23+i*5,22,29+i*5,'#ab683d',3);
 for(const [x,y] of [[7,24],[20,29],[9,35],[18,39]])box(c,x,y,1,1,'#372533');
 line(c,298,39,306,24,ink9,4);line(c,298,39,306,24,'#cb8549',2);
 line(c,300,21,310,26,ink9,6);line(c,300,20,310,25,'#899796',3);
 // Pinned commissions.
 timber(c,24,19,56,37);box(c,27,22,50,29,'#452430');box(c,28,23,48,27,'#80503a');
 for(const [x,y,w,h] of [[30,26,11,13],[34,39,14,9],[45,24,15,19],[62,28,12,17],[56,42,11,6]]){
  box(c,x+1,y+2,w,h,'#482530');box(c,x,y,w,h,'#e8b978');box(c,x,y,w-2,h-2,'#ffe1a3');box(c,x+w/2,y,2,2,'#a42b30');
  for(let j=4;j<h-3;j+=2)box(c,x+2,y+j,w-4-j%3,1,'#b87c54')
 }
 box(c,54,37,4,4,'#ba3334');
 // Vaulted exit with iron straps.
 for(let i=-21;i<=21;i++){
  const y=38-Math.round(Math.sqrt(441-i*i));
  box(c,271+i,y,1,62-y,ink9);
  if(Math.abs(i)<18)box(c,271+i,y+4,1,56-y,i%6?'#904733':'#5d3031')
 }
 for(const y of [38,52]){box(c,254,y,34,3,'#302835');for(let i=0;i<4;i++)box(c,256+i*9,y+1,1,1,pale)}
 box(c,270,22,2,39,ink9);box(c,275,45,3,3,pale);timber(c,248,60,47,5);
 for(let j=0;j<3;j++)line(c,265+j*3,32,271+j*3,26,pale);
 rug(c,97,83,107,49);
 for(let x of [1,309])timber(c,x,62,10,118);
 for(let y=66;y<161;y++)box(c,11,y,Math.floor((y-48)*.075),1,'#321e2b5a');
 // Directional light across worn boards.
 for(let y=53;y<155;y++)for(let i=0;i<3;i++){
  box(c,144+(y-53)*.53+i*16,y,13,1,'rgba(122,191,255,'+(.33*(155-y)/102)+')')
 }
 plant(c,15,96);plant(c,302,82);plant(c,80,166);plant(c,309,163);
 timber(c,252,140,37,9);line(c,254,145,278,133,ink9,3);line(c,255,145,278,133,'#e2ad63',1);
 line(c,259,139,264,147,wood,2);
 oval(c,287,120,16,4,'#36233588');timber(c,272,116,25,4);timber(c,282,86,5,33);
 timber(c,270,97,29,5);
 for(let j=0;j<3;j++){oval(c,284,96,10-j*3,10-j*3,['#3d2027','#ead19a','#9e3030'][j])}
 box(c,283,95,3,3,'#ffe9ae');
 box(c,0,0,320,180,'#0b082879');
 nocturne.glow(c,168,28,60,'#6ca8ff5c');
 nocturne.glow(c,164,105,107,'#ff763c38',.57);
 for(const x of [19,244,297])nocturne.glow(c,x,38,44,'#ff923e83');
 for(const x of [23,231])nocturne.glow(c,x,124,59,'#ff873867');
 return c.canvas
}
const baseRoom=makeRoom();
function roomDesk(c,x,y,t,blue){
 oval(c,x+5,y+1,29,4,'#28142580');
 for(const a of [-21,18])timber(c,x+a,y-9,6,12);
 timber(c,x-26,y-17,53,14);timber(c,x-26,y-6,53,5);box(c,x-24,y-15,49,8,'#ad6440');
 const q=blue?-1:1;stackBooks(c,x+q*16-5,y-12,blue?4:2);
 candle(c,x-q*19,y-12,t);journal(c,x,y-16);
 if(blue){box(c,x-12,y-11,3,4,'#262c48');line(c,x-10,y-11,x-14,y-22,'#edeabf',2)}
}
function roomActor(c,id,x,y,face,step,pose,flip=false){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip?-1:1,1);
 oval(c,2,0,10,3,'#2316257a');c.drawImage(figure(id,face,step,pose),-16,-31);c.restore()
}
function drawRoom(c,t,h,items){
 c.drawImage(baseRoom,0,0);
 if(!minimal())for(let i=0;i<14;i++){
  const v=(i*17+t*4)%72;
  box(c,144+i*13%49+v*.52+Math.sin(t+i)*3,53+v,1,1,i%3?'#ffe89c91':'#c9f6ff')
 }
 for(let s of [-1,1]){
  for(let j=0;j<43;j++){
   let w=6+Math.floor(Math.abs(32-j)*.25)+Math.round(Math.sin(t*2+j*.23));
   const x=s===-1?137:199-w;
   box(c,x,10+j,w,1,'#24142f');box(c,x+1,10+j,w-2,1,'#651e38');box(c,x+3,10+j,2,1,'#ac3447');
   if(j===31||j===32)box(c,x,10+j,w,1,ochre)
  }
 }
 for(let x of [19,244,297]){timber(c,x-3,46,7,4);candle(c,x,45,t+x)}
 if(profile.cleared){
  box(c,44,28,17,12,'#467353');line(c,47,33,51,36,pale,2);line(c,51,36,58,30,pale,2);
  stackBooks(c,65,59,3)
 }
 let layers=[{y:139,draw:()=>roomDesk(c,42,139,t,false)},{y:141,draw:()=>roomDesk(c,212,141,t,true)}];
 for(const o of items.filter(i=>i.id!==undefined)){
  const {id,x,y}=o,u=(t+id)%3;
  layers.push({y,draw:()=>{
   roomActor(c,id,x,y,1,-1,u<.14?'blink':u<1?'focus':'breath',id===2);
   if(id===12)blade(c,x+6,y-8,-1.3+Math.sin(t*2)*.36,16,false);
   else if(id===2&&knowsWater())track(c,x-7,y-11,10+Math.round(2*Math.sin(t*3)),'#94f4ff',t,4);
   else journal(c,x+(id===2?-6:6),y-13,u<.42)
  }})
 }
 layers.push({y:h.y,draw:()=>{
  roomActor(c,0,h.x,h.y,h.face,h.walk?Math.floor(h.walk/3)%8:-1,h.walk?'idle':t%2<.95?'breath':'ready',h.flip);
  const y=h.y-36+Math.round(Math.sin(t*4));for(let i=0;i<4;i++)box(c,h.x-3+i,y+i,7-2*i,1,i===0?'#fffcd6':'#ffbd55')
 }});
 layers.sort((a,b)=>a.y-b.y).forEach(o=>o.draw())
}
