'use strict';
const walkKeys=new Set(),isWalk=k=>k.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD'].includes(k);
function walkIntro(dt){
 book.time+=dt;
 if(book.which!=='intro'||book.row)return;
 const held=(k,a)=>+(walkKeys.has(k)||walkKeys.has(a));
 const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),y=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
 const step=dt*54/(Math.hypot(x,y)||1);
 const u=clamp(book.x+x*step,50,266),v=clamp(book.y+y*step,91,127);
 if(x||y){book.flip=x<0;book.face=x?y<0?3:1:y<0?2:0}
 const free=(a,b)=>Math.abs(a-191)>13||Math.abs(b-107)>7;
 const nextX=free(u,book.y)?u:book.x,nextY=free(nextX,v)?v:book.y;
 const d=Math.hypot(nextX-book.x,nextY-book.y);
 book.stride=d?book.stride+d:0;book.x=nextX;book.y=nextY
}
function dressTrail(c,obs,seed){
 const r=rng(seed^8208);
 for(const o of obs){
  if(o.t!=='tree')continue;
  const {x,y}=o;
  const h=3+Math.abs(Math.floor(x+y))%6;
  for(let i=0;i<3;i++){
   const u=x+9+i*4,v=y+2-i%2*3;
   oval(c,u,v,5,h,'#30592f');oval(c,u-1,v-2,4,h-1,'#54853e');
   box(c,u-3,v-h-1,4,2,'#92ac48')
  }
  if(h%2===1){
   line(c,x-31,y+4,x-20,y+10,'#50392c',2);line(c,x-30,y+3,x-25,y+6,'#c29657');
   line(c,x-25,y+7,x-31,y+8,'#50392c')
  }
  for(let i=0;i<4;i++){
   const dir=i%2?1:-1,u=x+dir*(12+r()*10),v=y+2+r()*6;
   line(c,x,y-4,u,v,'#49382c',3);line(c,x,y-5,u,v,'#90623c',2);
   line(c,u,v,u+dir*7,v+r()*4,'#624630');box(c,u-3,v,4,1,'#bb9552')
  }
  if(r()<.42){
   const u=x-11,y0=y+4;
   for(const [a,b] of [[0,0],[5,-2],[-4,1]]){
    box(c,u+a,y0+b-3,2,4,'#ecd392');oval(c,u+a,y0+b-4,3,2,'#813635');
    box(c,u+a-2,y0+b-5,4,1,'#e5733e');box(c,u+a-1,y0+b-6,2,1,'#fff1aa')
   }
  }
  for(let i=0;i<6;i++){
   const u=x-19+r()*35,v=y+2+r()*6;
   line(c,u,v,u-2,v-3,'#2d6036');box(c,u-2,v-3,3,1,'#9db74c')
  }
 }
 for(let i=0;i<290;i++){
  const x=r()*W,y=270+Math.sin(x*.022)*23+(r()>.5?1:-1)*(14+r()*11);
  line(c,x,y,x+4,y-1,'#5f7137');box(c,x+2,y-2,5,1,'#bfbe65')
 }
 for(let i=0;i<100;i++){
  const x=r()*W,y=90+r()*(H-95);
  for(let j=0;j<4;j++)box(c,x+r()*8,y+r()*4,2,1,j%2?'#dfad56':'#697038')
 }
}
function villageDetails(c,seed){
 const r=rng(seed^2211);
 for(const [x,y] of [[320,244],[453,327],[279,310]]){
  oval(c,x+2,y+1,10,3,'#30334466');
  line(c,x-8,y-8,x+7,y+1,'#443438',3);line(c,x-8,y-8,x+7,y+1,'#c58f58');
  for(let i=0;i<4;i++)line(c,x-10+i,y-6-i,x-13+i,y-8-i,'#b5b3ae');
  oval(c,x+4,y-5,4,3,'#563333');oval(c,x+4,y-6,3,2,'#b26546');
  box(c,x+2,y-8,3,2,'#e6ac68');
  for(let i=0;i<7;i++)box(c,x+r()*12,y-2+r()*5,1,1,'#e9bd72');
  if(x===320){
   box(c,x-11,y-7,22,13,'#5d4239');box(c,x-10,y-6,20,10,'#ac7042');
   for(let j=0;j<4;j++)box(c,x-9+j*5,y-5,1,9,'#704331');
   box(c,x-12,y-7,24,3,'#e2b06d');line(c,x-10,y+3,x+9,y-5,'#df9857',2)
  }
 }
 for(let i=0;i<16;i++){
  const x=260+r()*233,y=230+r()*108;
  line(c,x,y,x+3,y+2,'#695d60');line(c,x+3,y+2,x+6+r()*3,y+1,'#6b6162');
  box(c,x+1,y+2,2,1,'#b5a396')
 }
}
function drawScars(c,t){
 for(const o of g.scars){
  const age=t-o.t;if(age>10)continue;
  c.save();c.globalAlpha=Math.min(.72,(10-age)/4);
  for(let i=0;i<5;i++){
   const a=i*1.257+o.x*.7,d=6+(o.y+i*23)%8,x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d*.7;
   line(c,o.x,o.y,x,y,'#4d495b');line(c,x,y,x+Math.sin(a)*4,y+2,'#57505d');
   if(age<2.8)box(c,x,y-1,2,1,'#b5edff')
  }
  c.restore()
 }
}
const settingsArt=new Map();
function fence(c,x,y,w){
 for(const j of [4,10]){
  line(c,x,y-j,x+w,y-j-2,'#47352b',4);line(c,x,y-j,x+w,y-j-2,'#a16c46',2);
  line(c,x,y-j,x+w,y-j-2,'#d2a663')
 }
 for(let i=1;i<w;i+=16){
  box(c,x+i-1,y-14,5,18,'#4b3832');box(c,x+i,y-14,3,16,'#8e5838');box(c,x+i,y-14,1,15,'#d8995b');
  box(c,x+i-1,y-15,5,2,'#e6bd74')
 }
 line(c,x+17,y-1,x+32,y-12,'#624638',4);line(c,x+17,y-1,x+32,y-12,'#e5be84',2);
 box(c,x+19,y-2,1,1,'#443134');box(c,x+32,y-11,1,1,'#443134')
}
function landscape(row){
 const c=surface(320,180),r=rng(351+row);
 if(row===2){
  box(c,0,0,320,180,'#39242a');
  for(let y=0;y<180;y+=7)for(let x=-r()*44;x<320;x+=47){
   box(c,x,y,46,6,y<71?'#6f4233':r()<.5?'#80503a':'#754937');
   box(c,x,y,44,1,'#a56c484f');box(c,x+2,y+2,1,1,'#422c27');
   box(c,x+r()*22,y+4,13,1,'#4c2b2b57')
  }
  for(const x of [13,86,186,289]){
   box(c,x,0,11,76,'#31222a');box(c,x+2,0,5,74,'#543131');box(c,x+1,0,2,74,'#986443')
  }
  for(const x of [43,239]){
   box(c,x-4,16,37,39,'#392331');box(c,x-1,17,31,35,'#eca453');box(c,x,18,28,25,'#ffdf96');
   box(c,x+12,16,4,38,'#553335');box(c,x,33,29,3,'#553335');box(c,x-5,53,40,4,'#ba7950');
   for(let j=0;j<66;j++)box(c,x+.48*j,57+j,26,1,'#ffd87a1f')
  }
  box(c,109,21,60,38,'#37252a');box(c,111,23,56,34,'#935234');
  for(const x of [114,131,137,151]){box(c,x,26+x%5,12,14,'#cf955a');box(c,x+2,29+x%5,6,1,'#774434')}
  for(const x of [25]){
   for(const h of [0,1]){const a=x-10+h*47;
    box(c,a,64+h*5,15,26-h*4,'#37252a');box(c,a+2,66+h*5,11,11,'#a5643b')}
   box(c,x-5,78,6,21,'#33202b');box(c,x+27,78,6,21,'#33202b');
   box(c,x-12,69,55,13,'#372534');box(c,x-11,69,53,10,'#ab6540');
   box(c,x+4,66,14,10,'#663446');box(c,x+5,67,12,6,'#f3d490');
   box(c,x+22,65,6,8,'#ffdfaf');box(c,x+22,64,6,2,'#613636')
  }
  // Low reading bench, a high-backed chair and a shelf of mismatched notebooks.
  box(c,227,68,57,18,'#35232b');box(c,229,70,53,11,'#885133');
  for(let i=0;i<6;i++){
   const h=6+(i*7%5),x=232+i*4;
   box(c,x,80-h,3,h,['#543043','#42585a','#c28549'][i%3]);box(c,x,81-h,3,1,'#ecbc75')
  }
  for(const x of [232,275])box(c,x,85,4,7,'#35232b');
  box(c,267,62,10,7,'#e3c787');box(c,268,64,7,1,'#a76d43');
  box(c,256,58,6,11,'#42302d');oval(c,259,57,4,2,'#fff9ae');
  for(let i=0;i<3;i++)box(c,256+i*2,60,1,6,'#de9746');
  for(const x of [238,260])box(c,x,95,3,14,'#36212a');
  box(c,238,83,25,18,'#40252d');box(c,240,85,21,9,'#85433d');box(c,236,94,29,6,'#ac7144');
  box(c,244,91,10,7,'#20404b');box(c,245,92,9,1,'#ffa46c');
  for(const x of [9,284,308])barrel(c,x,100+x%19);
  box(c,91,91,135,43,'#522031');box(c,94,93,129,39,'#963a39');box(c,96,96,125,33,'#6a2730')
  for(let i=0;i<16;i++){
   const x=99+i*8;
   box(c,x,130,3,1,'#d38b50');box(c,x+1,129,1,3,'#f2b576')
  }
 }else{
  c.drawImage(backdrop,0,-57);
  box(c,0,0,320,65,'#ffcb8040');
  for(let x=-8;x<336;x+=9)oval(c,x,58,10,6+r()*10|0,'#24483f');
  for(let y=59;y<180;y++)for(let x=0;x<320;x+=2){
   const edge=Math.abs(y-109-Math.sin(x*.032)*4)-19-r()*7;
   const path=row||edge<0||Math.abs(x-166+(y-103)*.32)<18;
   box(c,x,y,2,1,path?(r()<.16?'#bf9059':'#c99960'):r()<.34?'#72933e':'#62863c')
  }
  if(!row){
   for(const [x,y] of [[74,71],[240,71]]){
    cottage(c,r,x,y,53,29,x===74?1:0);
    for(let j=0;j<4;j++)box(c,x-28,y-29+j,56,1,j?'#864837':'#d98e4b')
   }
   fence(c,0,83,115);fence(c,199,85,121);
   for(const [x,y] of [[239,76],[246,76],[253,76],[242,70],[249,70],[245,64]]){
    line(c,x,y,x+8,y-2,'#4c312e',6);line(c,x,y-2,x+8,y-4,'#996237');
    oval(c,x,y,4,4,'#4b2d26');oval(c,x,y,3,3,'#dd9c4f');box(c,x-1,y-1,2,2,'#99562d')
   }
   barrel(c,109,78);barrel(c,119,80);
   for(let i=0;i<43;i++){
    const x=i<24?r()*131:204+r()*110,y=82+r()*7;
    line(c,x,y,x+1,y-4,'#396039');box(c,x,y-5,2,2,i%2?'#ffd463':'#ffeac3')
   }
   for(let i=0;i<48;i++){
    const x=65+r()*190,y=87+r()*38;
    box(c,x,y,4,1,'#ac804b');box(c,x+1,y+1,2,1,'#e6b679')
   }
  }else{
   for(let x=0;x<320;x+=18)obstacle(c,{x,y:68,t:'wall'});
   for(const x of [41,108,212,277]){
    box(c,x-2,8,4,58,'#442735');box(c,x,8,1,54,'#cf9554');
    box(c,x-10,14,21,27,'#69263d');box(c,x-9,14,17,25,'#a73945');
    for(let j=0;j<8;j++)box(c,x-9+j,40+j,17-2*j,1,'#8a3342');
    for(let j=-5;j<6;j++)box(c,x-5+Math.abs(j),27+j,11-2*Math.abs(j),1,'#f8bd66')
   }
   for(const [x,y] of [[83,103],[260,89],[186,131]]){
    oval(c,x,y,18,6,'#845448');oval(c,x,y,11,4,'#503437');
    for(let j=0;j<11;j++)line(c,x,y,x+r()*48-24,y+r()*17-9,'#694539')
   }
   for(let j=0;j<39;j++){
    const x=r()*320,y=70+r()*61;
    for(let i=0;i<4;i++)box(c,x+i*(j%2?5:-6),y+i*3+i%2*2,3,2,'#956738')
   }
  }
  for(const x of [-6,315])c.drawImage(tree(r),x-38,9)
 }
 for(let j=0;j<40;j++)box(c,0,140+j,320,1,'#131b32ac');
 return c.canvas
}
function drawIntro(c,b){
 const {row,time:t}=b;
 if(!settingsArt.has(row))settingsArt.set(row,landscape(row));
 c.drawImage(settingsArt.get(row),0,0);
 if(row===0){
  for(const x of [102,151]){box(c,x,48,3,26,'#52312a');box(c,x,48,1,24,'#c18852')}
  line(c,102,50,126,53,'#4a2c2a');line(c,126,53,152,50,'#4a2c2a');
  for(const [x,y,k] of [[108,51,'#f8e5bc'],[121,53,'#c55d43'],[135,52,'#89b8ab']]){
   for(let i=0;i<10;i++){
    const u=x+Math.round(i*.28*Math.sin(i*.29+t*3+x));
    box(c,u,y+i,10,1,'#623b3a');box(c,u,y+i,8,1,k);box(c,u+2,y+i,1,1,'#fff6cc77')
   }
  }
 }else if(row===1){
  for(const x of [57,66,79,89,128,139,147,166,187,196,233,245,256]){
   const y=47+x%3+Math.round(Math.sin(t*(2+x%4)+x));
   box(c,x-4,y+4,9,5,'#372938');box(c,x-3,y+5,7,4,['#9f4941','#5c818d','#845539'][x%3]);
   box(c,x-3,y-2,7,7,'#3b2830');box(c,x-2,y,5,4,'#d59260');box(c,x+(x<160?1:-2),y+1,1,1,'#30202c');
   if(Math.sin(x+t*2)>.47)line(c,x+4,y+5,x+5,y,'#e8aa72',2)
  }
 }
 if(!row){
  for(let j=0;j<100;j++){
   const x=(j*127)%318,y=78+Math.sin(j*23)*4+(j%2?56:0);
   line(c,x,y,x+Math.sin(t*3+x*.2)*2,y-3-j%3,j%3?'#aec853':'#34622c')
  }
 }
 const actors=row===0?[[1,191,107,true],[0,b.x,b.y,b.flip]]:row===1?[[1,125,106],[0,184,106,true],[3,224,91,true]]:[[12,117,105],[0,156,115],[2,194,106,true]];
 for(const [id,x,y,flip] of actors.sort((a,b)=>a[2]-b[2])){
  const hero=!id&&!row;
  oval(c,x+2,y+1,10,3,'#25233674');
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(flip?-1:1,1);
  c.drawImage(figure(id,hero?b.face:1,hero&&b.stride?Math.floor(b.stride/3)%8:-1,Math.sin(t*(id===1?4:3)+id)>0?'breath':'idle'),-16,-31);
  if(row===1&&(id===1||id===0)){
   box(c,-9,2,19,11,'#503332');box(c,-8,3,17,9,'#ffe0a3');
   if(flip)c.scale(-1,1);
   const digits={1:[2,6,2,2,7],6:[7,4,7,5,7],4:[5,5,7,1,1],5:[7,4,7,1,7]};
   [...String(165-id)].forEach((v,n)=>digits[v].forEach((row,j)=>{
    for(let i=0;i<3;i++)if(row&(4>>i))box(c,-5+n*4+i,5+j,1,1,'#392238')
   }))
  }
  c.restore()
 }
}

