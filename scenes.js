'use strict';
// Distant skyline is baked once. The flags, dust and party remain animated.
function ridgeScene(){
 const c=surface(320,180),r=rng(106);
 const sky=['#0a102b','#0d1737','#142048','#182957','#213568','#303f78','#3b4b89','#4b5893','#5e629c','#7568a0','#986fa0','#b97d9f','#ce879a','#e49a96','#fbb19c'];
 for(let y=0;y<180;y++)box(c,0,y,320,1,sky[Math.min(14,y/7|0)]);
 nocturne.glow(c,228,56,94,'#449bec8a');
 for(let i=0;i<240;i++){
  const x=r()*320,y=r()*80;
  if(i%22===0)nocturne.star(c,x,y,1,'#c8f0ff');
  else box(c,x,y,1,1,i%4?'#b7d4ff80':'#ffeac5')
 }
 nocturne.seal(c,227,57,46,46,'#8ce7f483','#ffdf9dd4');
 nocturne.glow(c,227,57,54,'#91eeffff');
 oval(c,227,57,33,33,'#c6fcff6b');oval(c,227,57,31,31,'#adf0ff');
 oval(c,226,56,30,30,'#fff8de');
 for(let i=0;i<58;i++){
  const a=r()*TAU,d=r()*24;
  oval(c,227+Math.cos(a)*d,57+Math.sin(a)*d,1+r()*4|0,1+r()*2|0,'#92cbda32')
 }
 for(let i=0;i<52;i++){
  const x=r()*320,y=38+r()*59;
  if(y<69&&x>170&&x<249)continue;
  for(let j=0;j<4;j++)box(c,x+13*r(),y+j,8+r()*35,1,j===0?'#ffcaa25e':'#a9a2dd5c')
 }
 for(let n=0;n<3;n++)for(let x=0;x<320;x++){
  const y=94+n*12+10*Math.sin(x*.03+n)+6*Math.cos(x*.08+n*4)+r()*2;
  box(c,x,y,1,180-y,['#67558b','#45457a','#263659'][n]);
  if(n>0&&x%4===0){
   const h=3+Math.floor(r()*9);
   for(let j=0;j<h;j++)box(c,x-j*.23,y-h+j,j*.46+1,1,n===1?'#45457a':'#263659')
  }
 }
 function tower(x,y,w,h,far=false){
  const dark=far?'#3d4169':'#131833',mid=far?'#626493':'#383658',edge=far?'#a5a3c9':'#8ba4d5';
  box(c,x-w,y,w*2+1,h,dark);box(c,x-w+1,y,w-1,h,mid);box(c,x-w,y,1,h,edge);
  for(let i=0;i<h-6;i+=10){
   for(let j=-w+2;j<w;j+=3){
    box(c,x+j,y+i+3,1,4,r()>.3?'#ffb85d':'#151938');
    if(r()>.6)box(c,x+j,y+i+3,1,2,'#fff5ae')
   }
   box(c,x-w,y+i+9,2*w,1,mid)
  }
  box(c,x-w-2,y-3,2*w+5,4,dark);box(c,x-w-2,y-2,2*w+3,1,'#b78267');
  for(let j=0;j<w*3+4;j++){
   const a=Math.floor((w+2)*Math.pow(1-j/(w*3+4),1.42));
   box(c,x-a,y-j-4,a*2+1,1,dark);box(c,x-a,y-j-4,a,1,mid);
   box(c,x-a,y-j-4,1,1,edge)
  }
  box(c,x,y-w*3-14,1,8,dark);box(c,x-1,y-w*3-12,3,1,'#ffcf83')
 }
 for(const a of [[195,95,3,31],[203,84,4,44],[212,98,3,24],[231,90,3,38],[238,77,4,51],[310,84,4,55]])tower(...a,true);
 for(let x=171;x<276;x+=14){
  box(c,x,99,14,3,'#353059');box(c,x,102,3,18,'#353059');
  for(let i=0;i<5;i++){box(c,x+2,102+i,5-i,1,'#353059');box(c,x+9+i,102+i,5-i,1,'#353059')}
  box(c,x+1,96,1,3,'#ffdf83')
 }
 tower(259,72,6,58);tower(294,81,5,53);tower(273,59,7,65);
 box(c,250,86,48,44,'#201b3e');
 for(let x=251;x<297;x+=6)box(c,x,83,3,5,'#201b3e');
 tower(284,75,6,58);tower(248,93,4,42);tower(269,90,9,44);
 nocturne.glow(c,269,100,14,'#f180368a');
 nocturne.ring(c,269,100,5,5,'#ffcd66');nocturne.star(c,269,100,3,'#fff8c7');
 for(let i=0;i<55;i++){
  const x=152+r()*174,y=109+r()*20;
  box(c,x,y,10,15,'#212040');box(c,x+2,y+2,1,2,'#ffb152');box(c,x+6,y+2,1,2,'#fff19b');
  for(let j=0;j<6;j++)box(c,x+j-1,y-j,12-j*2,1,'#452750')
 }
 for(let x=0;x<320;x+=3){
  const h=4+r()*10+Math.max(0,162-x)*.3+Math.max(0,x-292)*1.4;
  for(let j=0;j<h;j++){
   const w=j*.19*(j%6<2?.68:1);
   box(c,x-w,145-h+j,2*w+1,2,'#121932')
  }
 }
 for(let x=0;x<320;x++){
  const y=141+Math.cos(x*.04)*4+r()*2;
  box(c,x,y,1,46,'#090e23');box(c,x,y,1,1,'#7376a8');
  if(r()<.68)line(c,x,y,x+2,y-1-r()*4,'#222542')
 }
 for(let i=0;i<420;i++){
  const x=r()*320,y=144+r()*36;
  box(c,x,y,1+r()*4,1,i%5?'#191d36':'#343153')
 }
 nocturne.glow(c,210,145,53,'#5168bd57',.26);
 for(const x of [146,299]){
  box(c,x-1,112,3,38,'#131225');box(c,x-3,115,7,12,'#100e27');
  box(c,x-2,116,5,8,'#ffb34b');box(c,x-1,117,3,6,'#fff7b9');
  for(let j=0;j<6;j++)box(c,x-5+j,115-j,11-2*j,1,'#17132c');
  nocturne.glow(c,x,120,23,'#ff8c357d')
 }
 return c.canvas
}
const backdrop=ridgeScene();
// Cut lettering on the same pixel grid as the landscape.
function engraveTitle(){
 const c=$('wordmark').getContext('2d'),stamp=surface(155,30);
 const ink='#fff9dc';
 function stroke(x,y,u,v,w=1){line(stamp,x,y,u,v,ink,w)}
 function bar(x,y,w,h){box(stamp,x,y,w,h,ink)}
 function foot(x,y){
  bar(x-1,y,5,1);bar(x,y+1,3,1);bar(x+1,y+2,1,1)
 }
 function stem(x,top=6){
  bar(x,top,3,22-top);bar(x-1,top,2,2);bar(x+1,top-1,2,2);bar(x+2,top-2,2,1);foot(x,21)
 }
 // N and its hooked terminals.
 stroke(1,8,5,4);bar(4,5,6,3);bar(5,6,2,17);stroke(7,5,18,21,3);
 bar(19,5,2,18);stroke(16,6,20,4);stroke(20,4,24,4);stroke(20,7,24,4);
 foot(5,22);stroke(1,24,5,21);stroke(20,21,24,26);bar(20,22,3,2);
 // u l l
 bar(26,11,3,11);foot(26,10);bar(25,11,1,2);bar(27,10,1,1);
 stroke(26,20,29,22,2);stroke(29,22,34,19,2);
 bar(34,11,3,11);bar(35,10,2,1);foot(34,21);
 stem(41);stem(48,4);
 // Ampersand in gold.
 stroke(60,12,66,20,2);stroke(66,20,71,23,2);stroke(60,12,60,9,2);
 stroke(60,9,63,7,2);bar(63,7,3,1);stroke(65,7,67,9);stroke(67,9,66,12);
 stroke(66,12,58,18);bar(58,18,3,4);stroke(59,21,62,23,2);
 stroke(62,23,67,21);stroke(67,21,71,15);bar(68,15,6,1);
 // Z, with a broken cross stroke.
 bar(77,5,19,3);stroke(77,5,75,10);stroke(78,6,76,10);
 stroke(94,5,78,21,3);bar(77,21,18,3);stroke(94,22,98,18,2);
 bar(81,13,12,1);bar(84,12,5,1);stroke(80,22,76,26);
 // e n i t h
 bar(100,13,3,9);stroke(100,13,105,10);stroke(104,10,109,14,2);
 stroke(109,14,102,18);stroke(100,20,105,22,2);stroke(105,23,110,20);
 bar(113,12,3,10);bar(112,11,3,2);bar(113,10,1,1);foot(113,21);
 stroke(115,14,120,10);stroke(120,10,122,12,2);bar(121,12,3,10);foot(121,21);
 bar(128,11,3,11);foot(128,21);bar(127,12,1,1);foot(128,6);bar(129,5,1,1);
 stem(135,9);bar(133,12,7,1);
 stem(142,5);stroke(144,14,148,10);stroke(148,10,150,12,2);bar(149,12,3,11);stroke(149,22,147,26,2);
 stamp.globalCompositeOperation='source-atop';
 const enamel=stamp.createLinearGradient(0,4,0,25);
 for(const [a,k] of [[0,'#ffdc86'],[.23,'#fff5cb'],[.48,'#fffdf1'],[.49,'#ffedc9'],[1,'#cf9661']])enamel.addColorStop(a,k);
 stamp.fillStyle=enamel;stamp.fillRect(0,0,160,30);box(stamp,56,0,18,30,'#ffb343');
 c.drawImage(stamp.canvas,2,3);c.globalCompositeOperation='source-in';box(c,0,0,160,30,'#692a45');
 c.globalCompositeOperation='source-over';c.drawImage(stamp.canvas,2,1)
}
engraveTitle();
function paintScene(t){
 const c=ctx;
 if(mode==='after'&&book.which==='intro'){drawIntro(c,book);return}
 c.drawImage(backdrop,0,0);
 for(let j=0;j<14;j++)box(c,273+j,25+Math.sin(t*4-j*.4),1,6-j*.32,'#db4f36');
 for(let i=0;i<7;i++){
  const x=(i*97+t*(3+i%4))%322,y=156-(i*61+t*6)%114;
  box(c,x,y,1+i%2,1,i%3?'#ffd270a3':'#fff4bb')
 }
 for(let i=0;i<4;i++){
  const x=187+i*9+Math.sin(t*.52+i)*2,y=52+i%3*5;
  line(c,x-2,y+Math.sin(t*4+i),x,y+1,'#18203a');line(c,x,y+1,x+2,y,'#18203a')
 }
 if(mode==='after'){
  const ids=stories[book.which][book.row][2];
  if(book.which==='return')c.drawImage(g.map.base,-224,-186);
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
