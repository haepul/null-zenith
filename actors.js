'use strict';
// Native 32px figures. Rows follow the supplied 5 x 4 roster.
// hair shadow, base, highlight, iris, tunic, cloak, piping, boots, hair cut, mantle length
const costumes=[
 '786676 c5b6a5 fff0d0 3d9145 475280 292638 efb454 734737 star 3',
 '15162a 292a3c 494957 488895 285745 e9dbae e2a54b 554533 wild 8',
 '8382b5 c9c8ea fff4ff 953c91 eae7ff 343047 f2bf58 a8add6 tails 3',
 '1c1928 35303a 63535a 6f4129 e6dddf 312e40 e3a451 54404c crown 5',
 '171329 332b49 544868 527ca2 292637 201c32 a175d4 524568 pony 9',
 '922f35 e0592e ff9a48 337293 6f2834 a72932 f2b758 6a3835 flame 7',
 '762339 b84127 fa7931 82406b 3d3451 a22a32 f7b754 6d4141 mane 9',
 '975a31 e0a24e ffdc87 437eaf eadfcf a53241 d49848 734438 short 8',
 '77749d b9bddc f9f1ff 52587d f4eff7 837ba2 d6b678 abb6ce braid 7',
 '886344 c5a271 f0ce93 4c8c76 d7b581 e6d6a6 467095 6c4640 wave 8',
 '467ca2 91c8ee e1f9ff 397ca2 556e9d efedeb 48bba5 76523e star 4',
 'a36534 f1ac49 ffde8b 41884d 76a588 282435 ecb74d b9793e wild 3',
 '32273d 66527a c99ae2 53849d 392b40 2b2536 ecb250 764334 hawk 3',
 '9e4163 e87599 ffbbcd 893765 7c294d 342538 efb85a 7d405e witch 6',
 '684030 a56643 da9a62 3c82ab 517347 2b2739 eab34f 704739 wave 4',
 '1a1526 33263a 604456 794364 f6ebde 332a38 f0b555 7b4133 bun 3',
 '6c4452 a7757e d9a4a2 4184b5 534052 2e2635 e9b551 644238 shag 4',
 '711f34 b92c37 f8553f 3a7a8a 352431 412433 c84b49 713846 crown 5',
 '1a1a35 303251 505780 b02942 2b2846 1e2036 94b1dc 4b3e55 bob 5',
 'b15e36 e89949 ffce7f 438746 f0ebcc e8d995 58904f 99734b bloom 8'
].map((row,id)=>{
 const a=row.split(' '),colors=a.slice(0,8).map(s=>'#'+s);
 const [dark,hair,shine,eye,shirt,cape,trim,boot]=colors;
 return {id,dark,hair,shine,eye,shirt,cape,trim,boot,cut:a[8],length:+a[9],cache:new Map()}
});
const ink='#171426',skin='#ffce9e',shadowSkin='#c77961';
const peaks={
 star:[-10,5,3,-8,2,5,-4,0,5,1,3,4,6,1,5,10,5,4],
 wild:[-10,6,4,-6,1,4,-2,0,5,2,2,5,7,1,4,10,6,5],
 crown:[-10,3,5,-6,0,4,-2,1,5,2,0,3,6,1,4,9,3,4],
 flame:[-11,7,5,-9,1,4,-4,3,5,0,0,5,5,3,4,9,1,4,11,6,4],
 short:[-8,5,3,-5,3,3,-1,1,4,3,2,3,7,3,3,9,6,3],
 shag:[-9,7,3,-7,3,4,-3,1,4,1,2,5,6,2,4,9,6,4]
};
function locks(c,d,x,y,back,side,flutter){
 const {id,cut,dark,hair,shine,trim}=d;
 const tuft=(u,v,w,h)=>{
  oval(c,x+u,y+v,w,h,ink);oval(c,x+u,y+v,w-1,h-1,dark);
  oval(c,x+u-1,y+v-1,w-2,h-2,hair);box(c,x+u-2,y+v-2,2,1,shine)
 };
 if(cut==='tails'){
  for(const q of [-1,1]){
   const u=q*9-(side?1:0);
   tuft(u,7,3,4);tuft(u+q*2,11+flutter,3,4);
   line(c,x+u+q*2,y+12+flutter,x+u+q*3-1,y+16+flutter,dark,2);
   box(c,x+u-1,y+4,3,3,trim);box(c,x+u,y+4,1,2,'#fff3be')
  }
 }
 if(cut==='pony'){tuft(-4,4,4,4);tuft(-8,9,4,6);tuft(-10,14+flutter,3,5);box(c,x-6,y+4,4,2,trim)}
 if(cut==='bun')tuft(-4,4,4,4);
 if(cut==='mane'||cut==='braid'){
  for(let j=0;j<4;j++)tuft((side?-6:-4)-j,9+2*j+flutter,cut==='braid'?3:5,3);
  if(cut==='braid')box(c,x-10,y+16+flutter,3,2,trim)
 }
 if(['flame','witch','bloom','bob'].includes(cut)){
  for(const q of [-1,1]){
   tuft(q*6,10,4,6);
   if(cut!=='bob'){
    tuft(q*7,14,4,4);tuft(q*8-1,17+flutter,4,3);
    if(cut==='flame')tuft(q*10,9+flutter,4,4)
   }
  }
 }
}
function head(c,d,x,y,back,side,blink){
 const {id,cut,dark,hair,shine,eye,trim}=d;
 const B=(u,v,w,h,k)=>box(c,x+u,y+v,w,h,k);
 const O=(u,v,w,h,k)=>oval(c,x+u,y+v,w,h,k);
 const L=(u,v,a,b,k,w)=>line(c,x+u,y+v,x+a,y+b,k,w);
 O(0,9,8,7,ink);O(0,9,7,6,dark);O(-1,8,6,5,hair);
 if(peaks[cut]){
  const pts=peaks[cut];
  for(let j=0;j<pts.length;j+=3){
   const u=pts[j],v=pts[j+1],w=pts[j+2],end=Math.floor(u*.59);
   for(let n=0;n<=7-v;n++){
    const f=n/(8-v),a=Math.round(u+(end-u)*f),b=Math.ceil(f*w*.72);
    B(a-b,v+n,b*2+1,1,ink);
    if(b)B(a-b+1,v+n,2*b-1,1,n<3?shine:hair)
   }
  }
  for(let j=-5;j<6;j+=3){L(j,6,j-1,4,dark);B(j,6,2,2,hair)}
 }else{
  O(0,8,8,6,ink);O(0,8,7,5,dark);O(-1,7,6,4,hair);
  B(-5,5,4,1,shine);B(0,4,2,1,shine);
  if(cut==='wave'||cut==='bloom'){O(-4,5,3,2,hair);B(-5,4,3,1,shine);B(4,6,2,1,shine)}
 }
 if(cut==='hawk'){
  O(0,9,8,6,'#2a2531');
  for(let j=0;j<4;j++){L(-9+j*2,6-j,-5+j*2,8,'#181526',3);L(-9+j*2,6-j,-5+j*2,8,shine,2)}
  L(1,1,3,9,ink,3);L(0,1,2,7,'#493f55',2)
 }
 if(!back){
  const f=side?2:0;
  O(f,12,6,5,ink);B(f-6,9,13,5,ink);B(f-5,9,11,6,shadowSkin);
  B(f-4,10,10,5,skin);B(f-3,15,7,1,skin);
  B(f-6,11,2,3,shadowSkin);B(f-6,11,1,2,skin);
  if(side)B(8,12,1,2,skin);
  B(f+1,14,2,1,'#ac5850');B(f-5,13,2,1,'#f4a680');
  if(id===9){B(f-5,10,11,4,'#2b2439');B(f-1,9,3,5,'#456399');B(f,9,1,4,'#f3d898')}
  for(const q of [-1,1]){
   const u=f+(side?(q===1?4:-1):q*3);
   if(blink){B(u-1,12,3,1,ink);continue}
   B(u-1,11,3,3,'#fff3de');B(u-1,10,3,1,ink);
   B(u,11,2,3,ink);B(u,12,2,1,eye);B(u,11,1,1,'#fff');
   if([0,3,5,6,12,17].includes(id))B(u+q,9,2,1,dark)
  }
  if(id===12){
   B(f-5,10,11,2,ink);
   for(const q of [-1,1]){B(f+q*3-2,11,5,3,ink);B(f+q*3-1,11,3,2,'#526080');B(f+q*3-1,11,2,1,'#d2f5ff')}
  }
  if(id===3){B(f-3,15,7,1,'#8b5041');B(f-1,16,4,1,ink);B(f,14,3,1,'#623839')}
  if(id===17){B(f-5,13,11,3,ink);for(let j=-3;j<=3;j+=2)B(f+j,14,1,1,'#dfd5c4')}
  if(id===6){B(f,7,1,3,'#ad2933');B(f-1,8,3,1,'#ad2933')}
  if(![0,3,6,12,17].includes(id)){
   B(-6,7,13,2,dark);
   for(let j=-5;j<7;j+=3){
    const long=[1,4,16,18].includes(id),bottom=long?10+((j+6)%3):8+(j===1?1:0);
    L(j-1,6,j,bottom,dark,2);L(j-1,6,j,bottom-1,hair)
   }
   if([4,16,18].includes(id)){B(-4,9,3,3,dark);B(-4,8,2,3,hair)}
  }
  B(-7,8,2,4,dark);
  if(side){B(-6,8,3,3,dark);B(-5,9,1,2,hair)}
 }else{
  for(let i=-5;i<=5;i+=3){B(i,11,2,4,dark);B(i,11,1,2,hair)}
  if(cut==='pony'||cut==='braid'){O(0,8,4,4,ink);O(-1,8,3,3,hair);B(-2,11,5,2,trim);B(-2,13,5,6,dark);B(-1,14,2,4,hair)}
 }
 if(id===0){
  // Silver swept spikes and the dark knotted headband.
  L(-9,1,-6,5,dark,2);L(-8,2,-4,5,shine,2);
  L(-5,1,-1,5,hair,2);L(-5,1,-2,4,shine);
  L(-1,1,3,4,shine,2);L(3,4,6,1,hair,2);
  L(5,5,9,3,shine);B(-6,5,13,2,hair);
  B(-8,7,17,3,ink);B(-7,7,13,1,'#403547');B(-6,8,4,1,'#a1273b');
  B(-5,6,2,4,'#b82a38');B(-6,7,4,2,'#e64339');B(-5,7,1,1,'#ff9968');
  L(-7,7,-11,9,ink,2);L(-8,7,-11,5,ink)
 }
 if(cut==='witch'){
  for(let n=0;n<7;n++){
   B(-4-n,1+n,6+2*n,1,ink);B(-3-n,2+n,4+2*n,1,n>3?'#bc5277':'#783252')
  }
  L(-13,9,12,5,ink,3);L(-12,9,11,5,'#a13c69',2);B(4,5,3,2,'#f3bd79')
 }
 if(id===8){L(-4,2,1,8,shine,2);L(0,7,2,10,dark);B(1,7,1,2,trim)}
 if(id===18){L(-5,5,-7,1,ink,2);L(4,4,5,1,ink,2)}
 if(id===19){O(-6,8,2,2,'#fdf7c0');B(-7,7,2,2,'#efaf2e');B(-9,9,2,2,trim)}

}

// The feet are planted at y=30. Body rise and cloak lag follow the gait,
// never the render frame rate. All state combinations use bounded integer keys.
function figure(id,face,phase,pose='idle'){
 const d=costumes[id],key=face+'/'+phase+'/'+pose;
 const frame=Number(pose.slice(-1))||0;pose=pose.replace(/[0-9]$/,'');
 if(d.cache.has(key))return d.cache.get(key);
 const {shirt,cape,trim,boot}=d,c=surface(32,32),side=face===1||face===3,back=face===2||face===3;
 const running=phase>=0,dodge=pose==='dash',hurt=pose==='hurt',lift=pose==='focus';
 const cast=pose==='cast'||pose==='smash',draw=pose==='draw';
 const stride=running?[0,2,4,3,0,-2,-4,-3][phase]:0;
 const sway=running?[0,-1,-1,0,0,1,1,0][phase]:0;
 const wind=id===1,guard=pose==='guard',ready=pose==='ready';
 const y=dodge?[1,3,4,3,1][frame]:hurt?[1,3,2][frame]:draw?[1,2,3][frame]:cast?[1,2,1][frame]:
  pose==='recover'?2-frame:lift?2:running?(phase%4===2?(wind?-1:1):0):pose==='breath'||guard?1:0;
 const x=16+(side?(dodge?[1,2,4,3,1][frame]:hurt?-frame:draw?-1:cast?3-frame:running||ready?1:0):sway);
 const pants=[1,5,6,7,8,9,10,15].includes(id)?'#f0e3d5':'#4a415d';
 const bulky=id===3||id===5||id===12;
 const robe=[2,7,8,9,13,15,18,19].includes(id);
 const flap=running?[1,1,0,-1,-1,0,1,1][phase]:pose==='breath'?1:0;
 const limb=(a,b,u,v,w,k)=>{
  line(c,a-(w>>1),b-(w>>1),u-(w>>1),v-(w>>1),ink,w);
  line(c,a-(w>>1)+1,b-(w>>1)+1,u-(w>>1)+1,v-(w>>1)+1,k,w-2)
 };
 function mantle(){
  const tail=d.length,flow=dodge?7:side&&running?(wind?5+flap*2:4):wind?2+flap:0;
  for(let j=0;j<tail;j++){
   const drift=Math.round(flow*j/tail),w=5+Math.floor(j*.52);
   const a=x-w-drift,b=17+y+j+Math.round(j*flap/tail);
   box(c,a,b,w*2,2,ink);box(c,a+1,b,w*2-2,1,cape);box(c,a+2,b,1,1,trim);
   if(j===tail-1)box(c,a+2,b,w*2-4,1,trim)
  }
 }
 if(!back)mantle();
 for(const q of [-1,1]){
  const air=running?Math.max(0,q*[3,1,0,0,-3,-1,0,0][phase]):0;
  const u=16+(side?(running?q*stride:q*(ready?4:2)):q*(ready?4:3))+(dodge?q*2-frame:0);
  const v=29-air-(wind&&running&&air?1:0)-(dodge&&q===-1?3:0)-(running&&!side&&q*stride>0?1:0);
  const knee=u+(side&&air?2:0);
  limb(16+q*2,23+y,knee,25+y-air,4,pants);limb(knee,25+y-air,u,v-1,4,boot);
  box(c,u-2,v-1,5,3,ink);box(c,u-1,v-1,3,2,boot);box(c,u-1,v-2,2,1,trim)
 }
 const w=side?4:bulky?6:5;
 box(c,x-w,16+y,w*2+1,9,ink);box(c,x-w+1,17+y,w*2-1,7,shirt);
 box(c,x-w+1,18+y,2,4,'#ffffff45');box(c,x+w-2,18+y,2,5,'#29213d66');
 box(c,x-w,22+y,w*2+1,2,ink);box(c,x+(side?2:0),22+y,2,1,trim);
 if(robe){box(c,x-w-1,24+y,2*w+3,3,ink);box(c,x-w,24+y,2*w+1,2,shirt);box(c,x-w+1,25+y,2*w-1,1,trim)}
 if(back)mantle();
 for(const q of [-1,1]){
  const lead=q===1,arm=side&&running?-stride*q:0;
  let u=x+q*(w+1)+arm,v=22+y+(side?0:Math.round(stride*q*.6));
  if(side){u=x+(running?Math.round(arm*1.5):q*4);v-=Math.round(Math.abs(arm)*.5)}
  if(dodge){u=x+(lead?5:-10)+frame;v=lead?20-frame:16+frame}
  if(cast&&lead){u=x+(pose==='smash'?11:10);v=pose==='smash'?20:16}
  if(lift||draw){u=x+q*6;v=lift?14:18}
  if(back&&cast&&lead){u=x+7;v=13}
  if(hurt){u=x+q*(6+frame);v=18+frame}
  if(guard){u=x+q*6;v=15+q}
  if(draw){u-=frame;v+=frame}
  if(cast){u-=frame;v+=frame}
  if(ready){v-=id===1?4:2;u+=id===1?q:0}
  if(pose==='recover'){u=x+q*(8-frame);v=24-frame}
  const sleeve=id===3||id===5?skin:shirt;
  limb(x+(side?0:q*w),18+y,u,v,4,sleeve);
  box(c,u-2,v-1,4,4,ink);box(c,u-1,v,2,2,[4,12,17,18].includes(id)?d.dark:skin);
  if(cast&&lead){
   const tint=roster[id][2];
   if(id===10){line(c,u-3,v+2,u+2,v-5,'#693e26',2);box(c,u+1,v-6,3,3,tint)}
   else if(![0,3].includes(id)){oval(c,u+1,v-1,3,3,tint+'88');oval(c,u+1,v-1,2,2,tint);box(c,u,v-2,2,2,'#fff9ce')}
  }
 }
 box(c,x-w-1,16+y,w*2+3,4,ink);box(c,x-w,16+y,w*2+1,3,cape);
 for(const q of [-1,1])line(c,x,20+y,x+q*w,18+y,trim);
 box(c,x,19+y,2,2,trim);box(c,x,19+y,1,1,'#fff9d0');
 if(id===0||id===12||id===3){
  box(c,x-4,17+y,3,2,'#b28843');box(c,x-3,17+y,1,3,'#f9d07a')
 }
 if(id===15){oval(c,x,23+y,4,2,'#cc8647');oval(c,x,22+y,4,2,'#fff9df')}
 if(id===9){box(c,x-4,17+y,8,1,'#203c69');box(c,x-1,17+y,3,2,'#ffce56')}
 if(id===6||id===5){box(c,x-6,16+y,13,2,'#a12e2d');box(c,x-3,17+y,2,2,trim)}
 if(id===17)box(c,x-5,16+y,10,3,'#7f1c30');
 if(id===7||id===8)for(let i=-5;i<=5;i+=3)oval(c,x+i,17+y,2,1,'#f7f1eb');
 if(back){box(c,x-1,19+y,3,3,trim);box(c,x,18+y,1,5,trim);box(c,x,20+y,1,1,cape)}
 const hx=x+(side&&dodge?1:0),hy=y;
 locks(c,d,hx,hy,back,side,flap);head(c,d,hx,hy,back,side,hurt||pose==='blink');
 d.cache.set(key,c.canvas);return c.canvas
}
function makePoses(id){
 return [0,1,2].flatMap(face=>[2,-1,6].map(n=>figure(id,face,n)))
}
function actorFrame(p,t){
 const heldPose=g?.castPose&&g.ticks<g.castPose.until&&g.p===p?g.castPose:null;
 const s=p.attack,aiming=s||p.cast>0||heldPose;
 const angle=heldPose?.a??(s?s.a:p.cast>0?p.castAngle:undefined);
 const dx=p.dash>0||angle===undefined?p.dx:Math.cos(angle);
 const dy=p.dash>0||angle===undefined?p.dy:Math.sin(angle);
 const face=Math.abs(dx)>.46?(dy<-.46?3:1):dy<0?2:0;
 const gait=p.moving&&p.dash<=0?Math.floor(p.walk/3)%8:-1;
 const charge=p.level&&g.ult?.type==='blade'&&g.ult.age<.12;
 const idle=(t+chosen*.23)%(chosen===1?1.64:2.16);
 let pose=idle<.1?'blink':idle<.59?'breath':idle<1.13?'idle':!p.cd?'ready':'breath';
 if(p.moving)pose='idle';
 if(aiming){
  if(!s)pose=p.cast>.1?'focus':'cast';
  else if(!s.struck)pose='draw'+Math.min(2,Math.floor(s.age/.042));
  else if(s.age<.22)pose=(s.heavy?'smash':'cast')+Math.min(2,Math.floor((s.age-.124)/.032));
  else pose='recover'+Math.min(1,Math.floor((s.age-.22)/.04))
 }
 if(charge)pose='focus';
 if(heldPose&&!s)pose=heldPose.kind==='shield'?'guard':heldPose.kind==='finish'?'smash0':'cast0';
 if(g.blockAt!==undefined&&g.time-g.blockAt<.17)pose='guard';
 if(p.hurt>0)pose='hurt'+Math.min(2,Math.floor((.22-p.hurt)/.074));
 if(p.dash>0)pose='dash'+Math.min(4,Math.floor((.18-p.dash)/.036));
 return {image:figure(chosen,face,gait,pose),flip:(face===1||face===3)&&dx<0}
}
