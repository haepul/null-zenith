'use strict';
// Distant skyline is baked once. The flags, dust and party remain animated.
function ridgeScene(){
 const c=surface(320,180),r=rng(106),sky=['#273252','#344369','#4b5778','#69668a','#97748c','#bb8186','#dc9080','#efa975','#ffc67e','#ffdb90'];
 for(let y=0;y<180;y++)box(c,0,y,320,1,sky[Math.min(9,y/10|0)]);
 oval(c,238,72,38,38,'#ffcd8060');oval(c,238,72,33,33,'#ffe490');oval(c,238,72,30,30,'#fff2b1');
 for(let i=0;i<46;i++){
  const x=r()*320,y=12+r()*80;
  for(let j=0;j<5;j++)box(c,x+10*r(),y+j,8+r()*38,1,y>44?'#ffe6ad49':'#ffb27a27')
 }
 for(let i=0;i<48;i++)box(c,r()*320,r()*58,i%6?1:2,1,'#ffe3b26a');
 for(let n=0;n<4;n++)for(let x=0;x<320;x++){
  const y=82+n*13+14*Math.sin(x*.028+n)+8*Math.cos(x*.06+n*4)+r()*3;
  box(c,x,y,1,180-y,['#ab6e79','#785375','#534769','#313553'][n]);
  if(n>1&&x%4===0){
   const h=3+Math.floor(r()*10);
   for(let j=0;j<h;j++)box(c,x-j*.23,y-h+j,j*.46+1,2,n===2?'#534769':'#313553')
  }
 }
 function tower(x,y,w,h){
  box(c,x-w,y,w*2,h,'#372c49');box(c,x-w+1,y,w-1,h,'#945060');
  box(c,x-w,y,2,h,'#f9a568');
  for(let i=0;i<h-3;i+=8)for(let j=-w+3;j<w-1;j+=4)box(c,x+j,y+i+3,1,3,r()>.45?'#ffd475':'#302942');
  box(c,x-w-1,y-2,w*2+2,3,'#412d49');
  for(let j=0;j<w*2+5;j++){
   const a=Math.floor((w+2)*(1-j/(w*2+5)));
   box(c,x-a,y-j-3,a*2+1,1,'#282944');box(c,x-a,y-j-3,a,1,'#734058')
  }
  box(c,x,y-w*2-11,1,7,'#372a47')
 }
 tower(262,67,7,53);tower(294,81,5,53);tower(273,50,6,62);
 box(c,251,85,50,42,'#473351');
 for(let x=252;x<294;x+=6)box(c,x,81,3,5,'#473351');
 tower(285,71,6,58);tower(251,89,5,42);tower(271,85,8,45);
 for(let i=0;i<32;i++){
  const x=155+r()*174,y=106+r()*25;
  box(c,x,y,10,15,'#302a46');box(c,x+2,y+2,2,2,'#ffb152');
  for(let j=0;j<6;j++)box(c,x+j-1,y-j,12-j*2,1,'#513247')
 }
 for(let i=0;i<55;i++){
  let x=147+r()*180,y=131+r()*17;oval(c,x,y,11,5,'#222c46')
 }
 for(let x=0;x<320;x++){
  const y=141+Math.cos(x*.04)*4+r()*2;
  box(c,x,y,1,46,'#101b2e');box(c,x,y,1,1,'#d88951');
  if(r()<.42)line(c,x,y,x+2,y-1-r()*4,'#302a37')
 }
 for(const a of [0,80,139,311]){
  const x=a+9;
  for(let i=0;i<44;i++){
   const h=i*.47;box(c,x-h,96+i,2*h+1,1,'#141f34')
  }
 }
 return c.canvas
}
const backdrop=ridgeScene();
function paintScene(t){
 const c=ctx;
 if(mode==='after'&&book.which==='intro'){drawIntro(c,book);return}
 c.drawImage(backdrop,0,0);
 for(let j=0;j<14;j++)box(c,273+j,28+Math.sin(t*4-j*.4),1,6-j*.32,'#db4f36');
 for(let i=0;i<7;i++){
  const x=(i*97+t*(3+i%4))%322,y=156-(i*61+t*6)%114;
  box(c,x,y,1+i%2,1,i%3?'#ffd270a3':'#fff4bb')
 }
 for(let i=0;i<4;i++){
  const x=187+i*9+Math.sin(t*.52+i)*2,y=52+i%3*5;
  line(c,x-2,y+Math.sin(t*4+i),x,y+1,'#542f43');line(c,x,y+1,x+2,y,'#542f43')
 }
 if(mode==='after'){
  const ids=stories[book.which][book.row][2];
  if(book.which==='kikka'){
   for(const x of [0,94,239]){
    for(let j=0;j<11;j++){
     const a=x+j*8;
     box(c,a,67,8,41,'#81473b');box(c,a,70,2,38,'#b37151');
     box(c,a,60,8,13,j%2?'#f5c678':'#b64037');
     oval(c,a+3,73,4,3,j%2?'#edbe73':'#922f37');
     oval(c,a+4,95,3,2,j%3?'#de5636':'#d2ab57')
    }
    box(c,x,97,88,5,'#eb9654');box(c,x,102,88,22,'#663737')
   }
  }
  box(c,0,0,320,180,'#0e182b52');
  ids.forEach((id,i)=>{
   const x=160+(i-(ids.length-1)/2)*43;
   oval(c,x,115,16,4,'#17192bcc');
   c.save();c.translate(x,115);c.scale(i>=ids.length/2?-1:1,1);
   c.drawImage(figure(id,1,-1,Math.sin(t*3+i)>0?'breath':'idle'),-16,-31);c.restore()
  })
 }else if(mode==='titleScreen'){
  for(const [id,x,y] of [[12,177,143],[2,233,138],[0,205,140]]){
   oval(c,x,y,14,3,'#0f1b2e');
   c.save();c.translate(x,y);c.scale(1,1);
   if(id===0)blade(c,-5,-7,-2.34,26,false);
   c.drawImage(figure(id,2,-1,Math.sin(t*3+id)>0?'breath':'idle'),-16,-31);c.restore()
  }
 }
}
function starFrame(t){
 const c=$('starArt').getContext('2d'),p=clamp(t/.88,0,1);
 c.clearRect(0,0,112,82);
 for(let i=0;i<52;i++){
  const a=i*2.4+t*.34,r=14+(1-p)*(27+i%20)+i%12;
  box(c,56+Math.cos(a)*r,41+Math.sin(a)*r,i%2+1,1,i%3?'#ffc560':'#ffffbf')
 }
 for(let i=0;i<5;i++){
  const a=i*TAU/5-Math.PI/2;
  for(let j=0;j<18*p;j++){
   const x=56+Math.cos(a)*j,y=41+Math.sin(a)*j;
   for(const k of [-1,1]){
    const w=(18*p-j)*.5*k;
    line(c,x,y,x-Math.sin(a)*w,y+Math.cos(a)*w,k===1?'#ffb236':'#fff29f',2)
   }
  }
 }
 if(p===1){line(c,49,41,64,41,'#fffbd6');line(c,56,34,56,48,'#fffbd6')}
}
