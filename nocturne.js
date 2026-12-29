'use strict';
// One canvas pixel is one world unit. Bake the light into scenery, never into combat sprites.
const nocturne=(()=>{
 function glow(c,x,y,r,color,ratio=1){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(1,ratio);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 function ring(c,x,y,w,h,k,start=0,end=TAU){
  for(let a=start;a<=end;a+=.75/w)box(c,x+w*Math.cos(a),y+h*Math.sin(a),1,1,k)
 }
 function star(c,x,y,s,k){
  line(c,x-s,y,x+s,y,k);line(c,x,y-s-1,x,y+s+1,k);box(c,x,y,1,1,'#fffad9')
 }
 function seal(c,x,y,w,h,ink,gold){
  for(const scale of [1,.93,.72])ring(c,x,y,w*scale,h*scale,ink);
  const point=(a,d)=>[x+w*d*Math.cos(a),y+h*d*Math.sin(a)];
  for(let i=0;i<48;i++){
   const a=i*TAU/48;
   line(c,...point(a,.93),...point(a,i%3?.88:.8),ink);
   if(i%6)continue;
   for(const d of [-1,1]){
    line(c,...point(a,1.09),...point(a+d*.085,.9),gold);
    line(c,...point(a+d*.085,.9),...point(a,.73),gold);
    line(c,...point(a,.73),...point(a+d*.39,.46),ink)
   }
   box(c,...point(a,.94),1,1,gold)
  }
 }
 function pine(r){
  const c=surface(76,89);
  const pal=r()<.54?['#0b1328','#0d2034','#123345','#145052','#187060','#399879','#83c991']:
   ['#10132c','#161f3b','#183650','#1a4a60','#22637a','#368b93','#70c1b3'];
  for(let i=0;i<8;i++){
   const x=20+i*5,y=79+r()*6;
   line(c,35,63,x,y,pal[0],4);line(c,35,64,x,y,'#463144',2);line(c,36,66,x,y,'#815060')
  }
  for(let j=0;j<35;j++){
   const x=31+Math.sin(j*.14)*3,w=14+Math.max(0,j-23);
   box(c,x-(w-14)/2,44+j,w,1,'#100f25');box(c,x+2,44+j,9,1,'#342338');
   box(c,x+3,44+j,3,1,'#553249');box(c,x+4+Math.sin(j*.3),44+j,1,1,'#885363');
   box(c,x+9+Math.sin(j*.2),44+j,2,1,'#201c32')
  }
  for(const d of [-1,1]){
   line(c,36,66,35+d*20,47,pal[0],4);line(c,36,65,35+d*20,46,'#54304a',2)
  }
  // Clumps with scalloped edges, drooping tips and a cool top rim.
  for(const [x,y,w,z] of [[37,48,21,0],[17,45,15,0],[56,45,16,0],[36,40,19,1],[53,32,13,1],[23,28,17,1],[41,24,15,2],[33,14,12,2]]){
   oval(c,x,y,w,10,pal[z]);
   for(let j=0;j<58;j++){
    const a=r()*TAU,d=Math.sqrt(r()),u=x+Math.cos(a)*w*d,v=y+Math.sin(a)*10*d;
    const k=clamp(z+Math.round(.85+(x-u)*.04+(y-v)*.14+r()*.8),0,5);
    const l=2+Math.floor(r()*4);
    for(let b=0;b<l;b++)box(c,u-l+b,v+b,2*(l-b)+1,1,pal[Math.max(z,k-1)]);
    box(c,u-l,v-1,l+2,2,pal[k]);box(c,u-2,v-2,4,2,pal[k]);
    if(j%3===0){box(c,u-2,v-2,3,1,pal[k+1]);box(c,u+2,v,1,2,pal[k+1])}
   }
  }
  for(let i=0;i<13;i++){
   const u=8+r()*56,v=48+Math.sin((u-7)*.052)*6+r()*4;
   for(let j=0,n=3+r()*8;j<n;j++){
    box(c,u,v+j,1,1,pal[1]);if(j%3===1)box(c,u+(j%2?1:-1),v+j,1,2,pal[3])
   }
  }
  return c.canvas
 }
 function paving(c,r,curve,grass){
  const lane=(x,y)=>Math.min(Math.abs(x-curve(y))*.74,Math.abs(y-270-23*Math.sin(x*.022)),Math.abs(y-440+40*Math.cos(x*.018))*1.4,Math.hypot(x-384,(y-272)*1.63)*.28);
  const greens=['#12233a','#143047','#19394b','#1a4753','#205452','#286356'];
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
   const n=Math.sin(x*.055+y*.03)+Math.sin(y*.089-x*.049)+Math.cos(x*.113)+Math.sin(y*.15)+r()*.7;
   const f=lane(x,y)+n*1.45+r()*3;
   const k=f<16?(n<0?'#45415d':'#524b65'):f<19?'#373750':f<23?'#28364a':greens[clamp(Math.floor(2+n*.86),0,5)];
   box(c,x,y,2,2,k);
   if(f>20&&r()<.08){
    for(let j=0;j<3;j++)line(c,x+j*2,y,x+j*2-1,y-r()*3,r()<.5?'#122c42':'#327564');
    if(r()<.17)grass.push({x,y})
   }
  }
  for(let y=80;y<H;y+=5){
   for(let x=Math.floor(r()*9)-8;x<W;){
    const w=5+Math.floor(r()*9);
    if(lane(x+w*.5,y)<15+r()*4&&r()<.79){
     const a=x+1,b=y+Math.floor(r()*2);
     box(c,a,b,w-1,4,'#35354c');box(c,a,b,w-1,3,['#5b546e','#655c72','#514e69','#756779'][r()*4|0]);
     box(c,a+1,b-1,w-3,2,'#605c77');box(c,a+1,b-1,r()*(w-3),1,'#938297');
     if(r()<.32)box(c,a+w-3,b+2,2,1,'#444059')
    }
    x+=w
   }
  }
  for(let i=0;i<5400;i++){
   const u=r()*W,v=78+r()*(H-78),d=lane(u,v);
   if(d<17){box(c,u,v,r()*3,1,i%2?'#211e3929':'#e3ae9740');continue}
   box(c,u,v,3,1,'#11223c66');line(c,u,v-1,u+2,v-2,i%3?'#317669':'#569574');
   if(i%27===0){
    for(let j=0;j<4;j++){
     const x=u+r()*9,y=v+r()*4;
     box(c,x,y,1,3,'#51815e');box(c,x-1,y,2,1,i%2?'#9991db':'#c76b87');box(c,x,y-1,1,1,i%2?'#d9c9ff':'#ffbe9b')
    }
   }
  }
  // Inlaid stone at the crossroads. The seal is part of the road, not a hit warning.
  glow(c,384,270,96,'#72669b66',.62);
  oval(c,384,272,57,33,'#2c294773');
  seal(c,384,272,54,31,'#bdaaaf77','#d3ab81bc');
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   ring(c,384,272,34,19,'#ac9cb473',a+.06,a+.69)
  }
 }
 function verge(c,obs,seed){
  const r=rng(seed^8208);
  for(const o of obs){
   const {x,y,t}=o;
   if(t==='wall'&&y>=136){o.lit=true;glow(c,x,y,36,'#f3834177',.6)}
   if(t!=='tree')continue;
   oval(c,x+6,y+1,27,7,'#080e246b');
   for(let j=0;j<16;j++){
    const u=x+(j%2?1:-1)*(9+r()*15),v=y+r()*6,h=2+r()*5;
    line(c,u,v,u-2,v-h,'#0e1f33',2);line(c,u,v-1,u+3,v-h,'#1c574e',2);box(c,u+2,v-h,2,1,'#55a481')
   }
   if(r()<.66){
    const u=x-15;glow(c,u,y,13,'#64a7ff40');
    for(const [a,b] of [[0,0],[5,-2],[-4,1]]){
     box(c,u+a,y+b-2,1,4,'#a592cf');oval(c,u+a,y+b-3,3,1,'#514998');
     box(c,u+a-2,y+b-4,4,1,'#7299fa');box(c,u+a-1,y+b-5,2,1,'#a0f8ff')
    }
   }
  }
 }
 function standard(withLamp){
  const c=surface(62,70),x=31,y=64;
  for(let i=0;i<3;i++){
   const a=x-16+i*10,b=y-(i===0?6:0);
   for(const v of [b,b-6]){
    box(c,a,v-7,12,8,'#16182e');box(c,a+1,v-6,9,5,'#494663');box(c,a+1,v-7,10,1,'#a99ab2');
    box(c,a+1,v-6,2,4,'#716b84');box(c,a+7,v-3,2,2,'#363752')
   }
   box(c,a+2,b-13,6,2,'#366458');box(c,a+3,b-13,4,1,'#6f9961')
  }
  if(!withLamp)return c.canvas;
  // Weathered wine-red pennant on a wrought iron lantern post.
  box(c,x-2,y-43,4,41,'#14152c');box(c,x-1,y-42,1,36,'#b58761');
  box(c,x-15,y-35,29,3,'#231934');box(c,x-15,y-35,29,1,'#f4b765');
  for(const s of [-1,1]){
   line(c,x,y-24,x+10*s,y-34,'#201329');box(c,x+14*s-1,y-36,3,3,'#daa459')
  }
  for(let j=-7;j<=7;j++){
   const h=26-Math.abs(j)+((j+9)%4===0?-2:0);
   box(c,x+j,y-33,1,h,'#321930');
   box(c,x+j,y-33,1,h-2,Math.abs(j)===6?'#ce884e':j<-2?'#a83649':j>4?'#641d39':'#82223d');
   box(c,x+j,y-35+h,1,1,'#f6af61')
  }
  for(const s of [-1,1]){
   line(c,x,y-30,x+s*4,y-25,'#ffe098');line(c,x,y-19,x+s*4,y-25,'#ffbd60')
  }
  line(c,x,y-26,x,y-16,'#ffe5ab');
  box(c,x-5,y-48,11,12,'#241631');box(c,x-3,y-46,7,8,'#ff802c');
  box(c,x-2,y-45,4,6,'#fff297');box(c,x-6,y-48,13,1,'#ce8350');
  for(let j=0;j<6;j++)box(c,x-5+j,y-49-j,11-2*j,1,'#191931');
  box(c,x,y-55,1,4,'#ffdb85');glow(c,x,y-42,21,'#ff863b9e');star(c,x,y-42,2,'#fff7be');
  return c.canvas
 }
 const banner=standard(true),ruin=standard(false);
 function prop(c,o){
  const {x,y,t}=o;
  if(t==='tree')c.drawImage(o.sprite,x-38,y-82);
  else if(t==='wall'){
   c.drawImage(o.lit?banner:ruin,x-31,y-64)
  }
  else if(t==='rock'){
   oval(c,x,y-5,12,7,'#101a31');oval(c,x-1,y-7,10,6,'#424963');
   oval(c,x-3,y-10,7,4,'#75778b');line(c,x-9,y-10,x-4,y-14,'#a4b6c2',2);
   box(c,x+4,y-9,3,7,'#27324e');oval(c,x+9,y-2,4,3,'#303856');oval(c,x+8,y-4,3,1,'#676885');
   line(c,x-1,y-12,x-4,y-8,'#3b435a');line(c,x-4,y-8,x-3,y-4,'#25344f');
   box(c,x+1,y-13,5,2,'#288174');box(c,x+5,y-12,2,4,'#18605a');box(c,x+1,y-14,4,1,'#64a27e')
  }else{
   oval(c,x,y,10,4,'#100f25');box(c,x-8,y-10,17,11,'#2e2036');
   for(let j=0;j<4;j++)box(c,x-7+j*4,y-9,2,10,j<2?'#764155':'#49293e');
   oval(c,x,y-11,9,4,'#291b32');oval(c,x-1,y-12,7,3,'#cb8465');
   oval(c,x-1,y-12,4,2,'#884f53');oval(c,x-1,y-12,3,1,'#df936a')
  }
 }
 const beams=surface(400,180);
 for(let j=0;j<180;j++){
  for(const [x,w] of [[92,8],[104,34],[146,3],[254,15],[275,31],[309,6],[366,18]]){
   beams.globalAlpha=.17*(1-j/180)**2;
   box(beams,x-j*.48,j,w,1,'#aeeaff')
  }
 }
 const shade=surface(320,180),edge=shade.createRadialGradient(160,88,68,160,88,183);
 edge.addColorStop(0,'#070e2b00');edge.addColorStop(1,'#070b26ac');shade.fillStyle=edge;shade.fillRect(0,0,320,180);
 function air(c,x,y,t){
  c.drawImage(shade.canvas,0,0);
  if(minimal())return;
  c.drawImage(beams.canvas,-36+Math.round(6*Math.sin(t*.35)-x*.025),0);
  for(let i=0;i<25;i++){
   const a=i*7+t*.85,u=Math.round((i*137+960-x*.83+Math.sin(a)*5)%336)-8;
   const v=Math.round((i*37+748-y*.79+7*Math.cos(a))%190)-5;
   const f=Math.cos(i*3+t*1.45);
   if(f<-.5)continue;
   if(f>.72){box(c,u-1,v-1,3,3,'#ffe48136');if(i%4===0)star(c,u,v,1,'#ffd367cc')}
   box(c,u,v,1,1,f>.1?'#fff495':'#efa849')
  }
 }
 return {glow,star,ring,seal,pine,paving,verge,prop,air}
})();
