'use strict';
const $=id=>document.getElementById(id), ctx=$('screen').getContext('2d');
const W=768,H=544,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),TAU=Math.PI*2;
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
function rng(seed){
 let n=seed>>>0;
 const draw=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 draw.state=()=>n;draw.restore=value=>{n=value>>>0};return draw
}
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const a=c.getContext('2d');a.imageSmoothingEnabled=false;return a
}
function box(c,x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function oval(c,x,y,w,h,k){
 for(let j=-h;j<=h;j++){
  const r=Math.floor(w*Math.sqrt(1-j*j/(h+.45)**2));
  box(c,x-r,y+j,2*r+1,1,k)
 }
}
function line(c,x,y,u,v,k,w=1){
 let n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;
 for(let i=0;i<=n;i++)box(c,x+(u-x)*i/n,y+(v-y)*i/n,w,w,k)
}
function tree(r){
 const c=surface(76,89);
 // Roots, twisting bark and overlapping tiers of broad leaves.
 for(let i=0;i<6;i++){
  let x=22+i*6+r()*4;
  line(c,34,60,x,79+r()*5,'#282b2b',4);line(c,35,59,x,79,'#704835',2)
 }
 for(let j=0;j<39;j++){
  let x=31+Math.sin(j*.14)*3, w=15+Math.max(0,j-29);
  box(c,x-(w-15)/2,40+j,w,1,'#302829');
  box(c,x+1,40+j,10,1,'#674231');box(c,x+2,40+j,4,1,'#96603a');
  if(j%11<8)box(c,x+4,40+j,1,1,'#b87c47');
  box(c,x+7+Math.sin(j*.3),40+j,2,1,'#472f2c')
 }
 line(c,36,63,17,43,'#432e29',5);line(c,36,62,17,43,'#905934',2);
 const pal=r()<.5?['#112f31','#174439','#215842','#337843','#559641','#89b649','#b9d558']:['#113138','#144139','#1c5945','#2b7248','#438e47','#699e48','#aaca57'];
 for(const [x,y,w,z] of [[37,40,26,0],[19,41,16,0],[54,42,16,0],[39,49,16,0],[51,26,18,1],[24,27,19,1],[36,31,16,1],[33,16,16,2]]){
  oval(c,x,y,w,12,pal[z]);
  for(let i=0;i<72;i++){
   const a=r()*TAU,d=Math.sqrt(r()),dx=Math.cos(a)*w*.92*d,dy=Math.sin(a)*11*d;
   const k=clamp(z+Math.round(1.1-dx/18-dy/8+r()*.9),0,5);
   oval(c,x+dx,y+dy,3+Math.floor(r()*4),2+Math.floor(r()*3),pal[k]);
   if(i%2===0){box(c,x+dx-2,y+dy-2,3,2,pal[k+1]);box(c,x+dx+2,y+dy-3,2,1,pal[k+1])}
  }
 }
 return c.canvas
}
function obstacle(c,o){
 const {x,y,t}=o;
 if(t==='tree'){c.drawImage(o.sprite,x-38,y-82);return}
 if(t==='stump'){
  for(let j=0;j<10;j++){
   oval(c,x,y-j,9,4,'#452e29');box(c,x-7,y-j,12,1,'#895437');box(c,x-6,y-j,2,1,'#b57945');box(c,x+2,y-j,1,1,'#56362b')
  }
  oval(c,x,y-11,9,4,'#613729');oval(c,x-1,y-12,7,3,'#edba68');oval(c,x-1,y-12,4,2,'#bb7947');oval(c,x-1,y-12,3,1,'#f1bd76');return
 }
 if(t==='wall'){
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
   let a=x-16+i*10+j*2,b=y-j*6;
   box(c,a,b-7,11,8,'#383e38');box(c,a+1,b-6,8,5,'#78765f');box(c,a+1,b-7,9,2,'#c4ac79');
   box(c,a+1,b-7,4+i,2,'#8ba645');box(c,a+1,b-6,2,3,'#597339')
  }return
 }
 oval(c,x,y-5,12,7,'#39443d');oval(c,x-1,y-7,10,6,'#747b69');oval(c,x-3,y-10,7,4,'#afb28a');line(c,x-9,y-10,x-4,y-14,'#dbce99',2);
 box(c,x+4,y-9,3,7,'#525f53');oval(c,x+9,y-2,4,3,'#647367');oval(c,x+8,y-4,3,1,'#afb28a')
}
function valley(c,r){
 // A haze-softened northern edge, inaccessible above the ridge.
 for(let j=0;j<75;j++)box(c,0,j,W,1,['#84bfba','#a9d4bd','#d6e4b9','#f1e7b1'][Math.floor(j/20)]);
 for(let i=0;i<44;i++)oval(c,r()*W,9+r()*23,8+r()*24,1,'#fff4cc99');
 for(let j=0;j<3;j++)for(let i=0;i<W;i++){
  let h=23+8*j+Math.sin(i*.044+j)*6+Math.sin(i*.1)*2+r()*2;
  box(c,i,h,1,73-h,['#93b7a7','#72a396','#52867c'][j])
 }
 for(let i=0;i<52;i++){
  let x=Math.floor(r()*W),y=44+Math.floor(r()*15);
  if(i===51){x=429;y=31;box(c,x-4,y,9,27,'#eee0ae');box(c,x+1,y,4,27,'#aa9574')}
  box(c,x-6,y,13,9,'#e0d09b');box(c,x+2,y,5,9,'#b09870');box(c,x-3,y+3,2,4,'#615858');
  let h=i===51?17:6;
  for(let j=0;j<h;j++)box(c,x-8+j*8/h,y-j,17-j*16/h,1,'#9d5743')
 }
 for(let i=0;i<270;i++)oval(c,r()*W,64+r()*12,5,3+r()*6|0,'#2c6255');
 for(let j=0;j<18;j++)box(c,0,37+j*2,W,2,'rgba(230,242,207,'+(0.14+j*.022)+')')
}
function terrain(seed,world=rng(seed^streamTags.worldRng)){
 const r=rng(seed),c=surface(W,H),trees=Array.from({length:6},()=>tree(r)),obs=[],grass=[];
 const curve=y=>W/2+Math.sin(y*.024)*38+Math.cos(y*.054)*7;
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
  const lane=Math.min(Math.abs(x-curve(y))*.74,Math.abs(y-270-23*Math.sin(x*.022)),Math.abs(y-440+40*Math.cos(x*.018))*1.4);
  let n=Math.sin(x*.055+y*.03)+Math.sin(y*.089-x*.049)+Math.cos(x*.113)+Math.sin(y*.15)+r()*.85;
  let f=lane+n*2+r()*4;
  let k=f<15?(n<0?'#c29859':'#cfaa68'):f<19?'#b99452':f<23?'#a6a24b':['#457b41','#548a42','#639441','#73a245','#81ab48'][clamp(Math.floor(2+n*.7),0,4)];
  box(c,x,y,2,2,k);
  if(r()<.12)box(c,x,y,1+3*r(),1,r()<.5?'#ffed991f':'#4034271b');
  if(f>20&&r()<.035){
   for(let j=0;j<3;j++)box(c,x+j*2,y-r()*2,1,1+r()*3,r()<.5?'#386a39':'#a9c94f');
   if(r()<.06){box(c,x+1,y-2,2,2,r()<.6?'#fff8c2':'#ffd146');box(c,x-2,y,1,1,'#ffefcf')}
   if(r()<.36)grass.push({x,y})
  }
  if(f<15&&r()<.019){box(c,x,y,3,2,'#9c7448');box(c,x,y,2,1,'#f6d485')}
 }
 for(let j=0;j<52;j++){
  let y=78+j*9,x=curve(y)+(j%2?5:-4);
  box(c,x,y,2,3,'#88603f');box(c,x+3,y-1,2,3,'#92633e');box(c,x+1,y+4,1,1,'#966746')
 }
 valley(c,r);
 function put(x,y,t){
  x=Math.round(x);y=Math.round(y);
  const o={x,y,t,r:{tree:9,wall:16,rock:10,stump:8}[t],sprite:trees[r()*6|0]};
  obs.push(o);oval(c,x+4,y+1,o.r+4,4,'#20393160');
  if(t==='tree')oval(c,x+10,y+2,28,10,'#18392d40')
 }
 for(let i=0;i<200;i++){
  let x=world()*W,y=world()*(H-85)+81;
  if(y<285&&Math.abs(x-384)<29||Math.hypot(x-384,y-272)<73||Math.abs(x-curve(y))<29||obs.some(o=>dist({x,y},o)<40))continue;
  const t=world();put(x,y,t<.46?'tree':t<.65?'rock':t<.85?'stump':'wall')
 }
 for(let x=0;x<W+24;x+=24)put(x,H+22+world()*16,'tree');
 for(let y=83;y<H;y+=25){put(2,y,'tree');put(W-3,y,'tree')}
 dressTrail(c,obs,seed);
 return {base:c.canvas,obs,grass}
}
