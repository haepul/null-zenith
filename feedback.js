'use strict';
// Contact marks are driven by simulation ticks, never by camera or particle RNG.
function minimal(){return $('minimal').checked}
function markHit(o,a,kind,offset=8){
 const life={cut:11,smash:17,wind:12,shield:18,echo:16,flame:18,finish:22}[kind];
 if(g.marks.length===20)g.marks.shift();
 g.marks.push({x:Math.round(o.x),y:Math.round(o.y-offset),kind,a,start:g.ticks,life})
}
function contacts(c){
 for(const h of g.marks){
  const f=(g.ticks-h.start)/h.life;
  if(f>=1)continue;
  const {x,y,a,kind}=h,co=Math.cos(a),si=Math.sin(a);
  if(kind==='echo'){
   // The returning stroke cuts across the first one, fixed at its original impact.
   const d=8*(1-f*.6);
   for(let j=0;j<2;j++){
    const u=x+co*(j*3-f*4),v=y+si*(j*3-f*4);
    line(c,u-si*d,v+co*d,u+si*d,v-co*d,'#321b48',3);
    line(c,u-si*d,v+co*d,u+si*d,v-co*d,j?'#ae83ff':'#ffedff')
   }
   box(c,x-1,y-1,3,3,'#fff')
  }else if(kind==='flame'||kind==='finish'){
   const final=kind==='finish';
   for(let i=0;i<5;i++){
    const b=a+(i-2)*.62,len=(i%2?8:13)*(1-f*.68),u=Math.cos(b)*len,v=Math.sin(b)*len;
    line(c,x+u*f,y+v*f,x+u,y+v-(final?0:6*f),final?'#411f39':'#b83c24',3);
    line(c,x+u*f,y+v*f,x+u,y+v-(final?0:6*f),final?'#ffe689':'#ffb23a',2)
   }
   box(c,x-1,y-1,3,3,'#fff7d5')
  }else if(kind==='wind'){
   for(const q of [-1,1]){
    const u=x+co*(f*17-6)-si*q*4,v=y+si*(f*17-6)+co*q*4;
    line(c,u,v,u+co*7+q*si*3,v+si*7-q*co*3,'#25777b',2);
    line(c,u,v,u+co*7+q*si*3,v+si*7-q*co*3,'#c9ffda')
   }
  }else if(kind==='shield'){
   const r=1+f*5;
   const sx=Math.round(x+co*r),sy=Math.round(y+si*r);
   // A solid kite silhouette survives both the desaturated fog and charge stripes.
   for(let j=0;j<12;j++){
    const w=j<7?5:11-j;
    box(c,sx-w,sy+j-6,2*w+1,1,'#15233e');
    if(j&&j<11){
     box(c,sx-w+1,sy+j-6,2*w-1,1,'#8af4ff');
     if(j>1&&j<10)box(c,sx-w+2,sy+j-6,2*w-3,1,'#2871b4')
    }
   }
   line(c,sx,sy-4,sx,sy+2,'#ffffff');line(c,sx-2,sy-2,sx+2,sy-2,'#ffffff');
   if(f>.4){
   track(c,x,y,r,'#113453',a-1.36,2.72);
   track(c,x,y,r-1,'#7efbff',a-1.36,2.72);
   }
   for(const q of [-1,0,1]){
    const b=a+q*.86,l=15+f*10;
    const u=x+Math.cos(b)*l,v=y+Math.sin(b)*l;
    box(c,u-1,v-1,4,4,'#235da9');box(c,u,v,2,2,'#eeffff')
   }
  }else{
   const heavy=kind==='smash',r=(heavy?15:9)*(1-f*.39);
   // A short edge at the point of contact, then splinters moving into the hit.
   const stroke=(u,v,end,side,k,w=1)=>line(c,x+co*u-si*v,y+si*u+co*v,x+co*end-si*side,y+si*end+co*side,k,w);
   for(const j of [-1,0,1]){
    const d=j?r*.69:r,tip=j*d*(heavy?1:.61);
    stroke(d*f,tip*f,d,tip,heavy?'#7a2929':'#4b3041',heavy?4:3);
    stroke(d*f,tip*f,d,tip,heavy?'#ffb036':'#ffec99',heavy?2:1)
   }
   const h=r*(1-f);
   stroke(-h*.35,-h,h*.22,h,'#55273a',heavy?4:3);
   stroke(-h*.35,-h,h*.22,h,'#fffde4',heavy?2:1);
   if(heavy){
    track(c,x,y,5+f*11,'#ffcd68',a-1.15,2.3);
    for(const q of [-1,1])stroke(-3,q*h*.8,3,q*h*1.14,'#ff9a47',2)
   }
   box(c,x-1,y-1,3,3,'#fffff1')
  }
 }
}
function sweep(c,s){
 const {x,y}=s.origin,heavy=s.contact&&s.heavy;
 const fade=clamp((s.age-.125)/.105,0,1);
 if(s.rebound){
  const h=s.guardPoint;
  if(h)track(c,h.x,h.y,5+fade*6,'#a3efff',s.a+2.23,1.8);
  return
 }
 const count=Math.ceil(s.reach*s.span);
 // Taper toward the ends instead of painting a uniformly thick ring.
 const flare=s.contact&&isSwordsman()&&!minimal();
 const bold=heavy?7:4;
 if(flare){
  // Keep the outer arc at the real contact radius. Broken trails fade inwards.
  const intensity=1-fade,core=heavy?'#ffbc53':'#ff395e';
  for(let j=0;j<3;j++){
   const a=s.a-s.span*(.46-j*.075),r=s.reach-6-j*3;
   track(c,x,y,r,core+(j===0?'c2':'71'),a,s.span*intensity*(.7-j*.16))
  }
  for(let j=0;j<7;j++){
   const a=s.a+(j/7-.41)*s.span,d=s.reach-5-(j%3)*3;
   const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;
   line(c,u,v,u+Math.sin(a)*intensity*6,v-Math.cos(a)*intensity*6,'#160e2b',2);
   box(c,u,v,1,1,core)
  }
 }
 for(let i=0;i<=count;i++){
  const u=i/count,a=s.a+(u-.5)*s.span;
  const w=s.contact?1+Math.floor(bold*Math.sin(u*Math.PI)*(1-.76*fade)):1;
  if(!s.contact&&(u<.2||u>.79))continue;
  for(let j=0;j<w;j++){
   const r=s.reach-j;
   const k=!s.contact?'#e5ece996':j===0?'#171225':j===1?heavy?'#ffd768':'#fff8ed':j===2?heavy?'#fff6bf':flare?'#ff4964':roster[chosen][2]:flare?'#160f26':heavy?'#ee692e':'#7b3856';
   box(c,x+Math.cos(a)*r,y+Math.sin(a)*r,1,1,k)
  }
  if(heavy&&u>.16&&u<.9)box(c,x+Math.cos(a)*(s.reach-10),y+Math.sin(a)*(s.reach-10),1,1,'#ffba49')
 }
}
function footmark(c,p){
 const x=Math.round(p.x),y=Math.round(p.y)+1;
 const ready=p.cd===0;
 for(const q of [-1,1]){
  const u=x+q*9;
  line(c,u-1,y-2,u+q*2-1,y,'#102238',3);
  line(c,u+q*2-1,y,u-1,y+2,'#102238',3);
  if(ready){
   line(c,u,y-1,u+q*2,y+1,'#a4ffe0');
   line(c,u+q*2,y+1,u,y+3,'#a4ffe0')
  }else box(c,u,y,1,2,'#fff4cb')
 }
}
function fallen(c,p,t){
 const f=Math.min(6,Math.floor(t*9)),x=Math.round(p.x),y=Math.round(p.y);
 c.save();c.translate(x,y);c.scale(p.dx<0?-1:1,1);
 if(isSwordsman())blade(c,3,-7+f,[-.7,-.25,.02,.12,.07,0,0][f],24,false);
 const h=[0,1,3,6,9,12,14][f],u=[0,-1,0,2,4,6,9][f];
 // Fold the legs, then lower shoulders and head into the kneeling pose.
 const img=figure(chosen,1,-1,'hurt2');
 for(let i=0;i<31;i++){
  const fold=Math.round(clamp((28-i)/12,0,1)*h);
  c.drawImage(img,0,i,32,1,-16+Math.round(u*Math.max(0,24-i)/22),Math.min(-1,i-31+fold),32,1)
 }
 if(f>=3)line(c,6,-3,12,-1,'#392938',2);
 c.restore()
}
function drawEvade(p){
 const el=$('evade'),ready=!p.cd;
 el.classList.toggle('ready',ready);
 const c=$('dashIcon').getContext('2d');c.clearRect(0,0,14,14);
 if(ready)for(const x of [1,7]){
  line(c,x,2,x+4,6,'#a4ffe0',2);line(c,x+4,6,x,10,'#a4ffe0',2)
 }else{
  track(c,7,7,6,'#97a1b2');track(c,7,7,5,'#fff5ce',-Math.PI/2,TAU*(1-p.cd/p.cool));
  line(c,7,7,7,3,'#eee0ce');line(c,7,7,10,8,'#eee0ce')
 }
 el.lastChild.textContent=ready?'Space 회피':'회피 '+(Math.ceil(p.cd*10)/10).toFixed(1)+'초'
}

