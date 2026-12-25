'use strict';
const glyphs={
 blade:['   WW','  WW ',' WW  ','CW   ',' C   '],
 wind:['  CC ','C  WC',' CCC ','CW  C',' CC  '],
 vortex:[' CCC ','C   W','C CC ','W  C ',' CC  '],
 water:['  W  ',' CC  ','CWWC ','CWCC ',' CC  '],
 fire:['  W  ',' CWC ','CCW C','CWWWC',' CCC ']
};
function rune(canvas,key){
 if(key==='member'){icon(canvas.getContext('2d'),chosen%8);return}
 const c=canvas.getContext('2d'),color={blade:'#f17c64',wind:'#68dcb0',water:'#68c6ff',fire:'#fc762f',vortex:'#3e8272'}[key];
 c.clearRect(0,0,16,16);
 glyphs[key].forEach((row,y)=>[...row].forEach((ch,x)=>{
  if(ch!==' '){box(c,1+x*3,1+y*3,3,3,'#392738');box(c,x*3,y*3,3,3,ch==='W'?'#fff2ac':color)}
 }))
}
function crest(c,complete,id){
 const color=complete?(id==='wind'?'#9cf9cd':'#ffcf7d'):'#9e6134';
 for(const sign of [-1,1]){
  line(c,13,0,13+sign*12,10,color);
  line(c,13+sign*12,10,13+sign*3,17,color);
  if(complete)line(c,13+sign*3,17,13,19,color)
 }
 track(c,13,10,7,color,-2.5,complete?TAU:4.7);
 if(complete)for(let i=-3;i<=3;i++)box(c,13-Math.floor((3-Math.abs(i))/2),10+i,1+2*Math.floor((3-Math.abs(i))/2),1,color)
}
function artsUI(){
 personalUI();
 $('hud').classList.toggle('storyHUD',g.story||g.siege);
 const key=g.support,wait=g.cool[key],ready=wait<=0;
 const names=Object.values(g.skills).filter(s=>s.level).map(s=>s.awake?'◆ '+s.title:s.name+' '+s.level+(s.level===3?' ✧':'')).join('　');
 const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
 text('skills',names);
 const supportText='K '+(key==='fire'?'마그나':'노엘')+' '+(wait>0?Math.ceil(wait)+'초':'준비')+
  (g.shield?'　보호 '+g.shield:'')+(!g.waterOpen&&(g.story||g.fireOnly||!knowsWater())?'':'　Q 교대');
 for(const [id,art,label,on] of [['support',key,supportText,ready],['ultimate',g.primary,'J '+(g.gauge===100?'궁극기 준비':g.gauge+'%'),g.gauge>=100]]){
  const el=$(id),span=el.querySelector('span');
  if(el.dataset.art!==art){rune(el.firstChild,art);el.dataset.art=art}
  if(span.textContent!==label)span.textContent=label;
  el.classList.toggle('lit',on)
 }
 $('ultimate').lastChild.style.transform='scaleX('+g.gauge/100+')';
 $('notice').hidden=g.notice<=0;
}
function track(c,x,y,r,tint,start=0,len=TAU,scale=1){
 const n=Math.ceil(Math.abs(r*len)*.78);
 for(let j=0;j<n;j++){
  const a=start+len*j/n;box(c,x+r*Math.cos(a),y+r*scale*Math.sin(a),1,1,tint)
 }
}
function spiral(c,o,r,v){
 const x=o.x,y=o.y-5;
 for(let j=0;j<4;j++){
  const a=v+j*1.57;
  for(let i=0;i<26;i++){
   const u=a+i*.053,d=r*(1-i/44);
   box(c,x+Math.cos(u)*d,y+Math.sin(u)*d*.83,2,1,i<14?'#a4fcdc89':'#dbfff6bd')
  }
  const d=r*(.76+.18*Math.sin(v*.6+j));
  box(c,x+d*Math.cos(a),y+d*Math.sin(a)*.82,3,2,j%2?'#c4f484':'#f6da96')
 }
}
// Wind the visible arms inward within the 36px pull radius. Each storm
// uses its own remaining lifetime. Drawing does not advance a random stream.
function stormArms(c,o){
 const age=180-o.life;
 c.save();c.globalAlpha*=Math.min(1,(age+4)/13,o.life/20);
 const phase=age*.054;
 for(let j=0;j<3;j++){
  const a=phase+j*TAU/3;
  for(let i=0;i<47;i++){
   const r=31-i*.51,u=a+i*.061;
   const x=o.x+Math.cos(u)*r,y=o.y-4+Math.sin(u)*r*.8;
   const w=i<6||i>40?1:2;
   box(c,x-1,y,2+w,1+w,'#13575cbc');
   box(c,x,y-1,w,w,i<18?'#61ebbf':'#cbffeb')
  }
  const r=27+4*Math.sin(a+age*.08);
  track(c,o.x,o.y-4,r,'#d9ffe4',a-.36,.55,.8);
  const x=o.x+r*Math.cos(a+.2),y=o.y-4+r*Math.sin(a+.2)*.8;
  box(c,x,y,3,2,'#27543d');box(c,x+1,y-1,3,2,'#e1ff86')
 }
 c.restore()
}
function awakenSign(c,p){
 const t=1-g.notice/.76;
 const wind=g.stamp===arts.wind.title;
 const color=wind?'#81ffcf':'#e4b0ff',edge=wind?'#154f53':'#47224d';
 for(let i=0;i<6;i++){
  const a=i*TAU/6+t*.92,r=14+12*t;
  const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r*.45-30*t*t;
  const k=Math.ceil(2*(1-t));
  box(c,x-k,y-1,2*k+1,3,edge);box(c,x-1,y-k-1,3,2*k+3,edge);
  box(c,x-k,y,2*k+1,1,color);box(c,x,y-k,1,2*k+1,'#fffbd4')
 }
}
function drawGroundMagic(c){
 if(g.kit)paintMember(c);
 const p=g.p,t=g.time;
 for(const o of g.echoes)if(o.awake){
  const a=o.a,span=o.span;
  const left=a-span/2;
  for(let j=0;j<(minimal()?1:4);j++){
   const inset=j*.11;
   track(c,o.x,o.y-6,o.reach-j-3,'#211331db',left+inset,span-2*inset)
  }
  track(c,o.x,o.y-6,o.reach-3,'#d797ff',left,span);
  if(!minimal())track(c,o.x,o.y-6,o.reach-5,'#ac68ed',left+.13,span-2*.13)
 }
 for(const o of g.storms)if(minimal())spiral(c,o,31,t*6);else stormArms(c,o);
 if(g.notice>0&&!minimal()&&$('particles').checked)awakenSign(c,p);
 if(g.fire){
  const f=g.fire;
  for(let j=-12;j<=12;j++){
   const a=f.a+j*.09,r=(1-f.ttl/.47)*82+9;
   const x=f.x+r*Math.cos(a),y=f.y+r*Math.sin(a);
   box(c,x,y-6,3,6,'#ee4c28c9');box(c,x+1,y-9-j%3,2,7,'#ffb835e0');box(c,x,y-2,2,2,'#fff7ab')
  }
 }
 if(g.ult){
  const o=g.ult;
  if(o.type==='blade')track(c,o.x,o.y,Math.max(2,44-300*o.age),'#ffeb9e');
  else{
   spiral(c,o,98-o.age*76,t*8);
   for(let i=0;i<8;i++){
    const a=i*TAU/8+t*2.5,r=104-((o.ticks+6*i)%48)*1.88;
    for(let j=0;j<19;j++){
     const u=a-j*.035,d=r+j*1.35;
     box(c,o.x+d*Math.cos(u),o.y+d*Math.sin(u)*.78,2,2,j<4?'#ebffbb':j<12?'#92ffdfb0':'#76e9da70')
    }
   }
  }
 }
 for(const o of g.waves){
  const r=o.r*Math.sqrt(1-o.ttl/o.duration);
  track(c,o.x,o.y-4,r,o.k);track(c,o.x,o.y-4,r*.93,o.k+'a0')
  if(o.r>90)for(let i=0;i<16;i++){
   const a=i*TAU/16;
   track(c,o.x,o.y-4,r*.84,'#fff7b0',a,.22);
   line(c,o.x+Math.cos(a)*r*.92,o.y-4+Math.sin(a)*r*.92,o.x+Math.cos(a)*r*1.1,o.y-4+Math.sin(a)*r*1.1,o.k,2)
  }
 }
 if(g.signal>0)track(c,p.x,p.y-12,32-g.signal*35,'#ffe686')
}
function drawSkyMagic(c){
 const p=g.p;
 if(g.shield){
  const bend=2*Math.max(0,1-(g.time-(g.blockAt??-1))*5);
   const size=Math.round(18+3*Math.min(1,(g.time-(g.wardStart??-1))*10)+bend*Math.sin(g.time*90));
   track(c,p.x,p.y-13,size,'#6bcdff');
  track(c,p.x,p.y-13,20,'#dafbff',g.time*3,1.6);
  track(c,p.x,p.y-13,19,'#88e7ff',g.time*3+3,.89)
 }
 for(const b of g.bolts){
  const x=b.x,y=b.y-7,a=b.a;
  if(b.awake&&!minimal()){
   const dx=Math.cos(a),dy=Math.sin(a);
   line(c,x,y,x-20*dx,y-20*dy,'#06484ec4',4);
   line(c,x,y,x-19*dx,y-19*dy,'#85ffe7',2);
   for(let i=1;i<=3;i++)track(c,x-10*dx,y-10*dy,9+i,i===3?'#115c53':'#85ffe1',a-1,2)
  }
  for(const q of [-1,1]){
   for(let j=1;j<=15;j++){
    const off=q*Math.sin(j*.17)*3;
    box(c,x-j*1.24*Math.cos(a)-off*Math.sin(a),y-j*1.24*Math.sin(a)+off*Math.cos(a),1,1,j<8?'#b9ffd5':'#85ebb188')
   }
  }
  track(c,x-9*Math.cos(a),y-9*Math.sin(a),11,'#a3ffd9',a-1,2);
  track(c,x-9*Math.cos(a),y-9*Math.sin(a),10,'#f7ffdc',a-.7,1.4);
  for(const q of [-1,1]){
   const u=x-7*Math.cos(a)-q*4*Math.sin(a),v=y-7*Math.sin(a)+q*4*Math.cos(a);
   line(c,x,y,u,v,'#145758',3);line(c,x,y,u,v,'#f0ffb5')
  }
  line(c,x,y,x-14*Math.cos(a),y-14*Math.sin(a),'#91ebc788',2)
 }
 if(minimal())return;
 for(const o of g.rings){
  const r=o.reach*(.86+.14*o.ttl/.14);
  track(c,o.x,o.y-7,r-1,'#301539',o.a-o.span/2,o.span);
  track(c,o.x,o.y-7,r,'#e3b6ff',o.a-o.span/2,o.span);
  track(c,o.x,o.y-7,r-2,'#341944',o.a-o.span/2,o.span)
 }
}
