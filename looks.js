'use strict';
// Index order follows the 5 × 4 sheets supplied with the design document.
const roster=[
 ['아스타','반마법','#ff525b'],
 ['유노','바람 · 별 마법','#7fffc1','yuno'],
 ['노엘 실바','물 마법','#70dfff','noelle'],
 ['야미 스케히로','어둠 마법','#bc84ff','yami'],
 ['나하트 파우스트','그림자 마법','#9975ee','nacht'],
 ['메레오레오나','불꽃 마법','#ff8c40','mereo'],
 ['푸에고레온','불꽃 마법 · 정령','#ffc04d','fuego'],
 ['율리우스 노바크로노','시간 마법','#ffdc78','mages'],
 ['노젤 실바','수은 마법','#d7dbfa','mages'],
 ['윌리엄 밴전스','세계수 마법','#aee45f','mages'],
 ['릴 부아모르티에','그림 마법','#ff99e2','mages'],
 ['럭 볼티아','번개 마법','#75eeff','mages'],
 ['마그나 스윙','불꽃 마법','#ff7944'],
 ['바네사 에노테카','실 마법','#ff8fd1'],
 ['핀랄 룰라케이스','공간 마법','#ac98ff'],
 ['차미 파피트슨','솜 · 음식 마법','#ffdfa4'],
 ['고슈 아들레이','거울 마법','#a7c9ff'],
 ['조라 이데아레','재 · 함정 마법','#f48a75'],
 ['네로 (세크레)','봉인 마법','#a4affe'],
 ['미모사 버밀리온','식물 · 회복 마법','#cbf687']
];
const pictures={},poses=[];
let chosen=0,cursor=0,pathMode='story';
const isSwordsman=()=>chosen===0||chosen===3;
function applyHero(i){
 chosen=i;
 frames=poses[i]||[];
 $('current').textContent=roster[i][0]+' · '+(pathMode==='story'?'근접 공격':kits[i].basic.name);
 const c=$('portrait').getContext('2d');c.clearRect(0,0,48,36);
 if(frames.length)c.drawImage(frames[1],8,2)
}
function showPreview(){
 showGuide();
 const [name,magic,tint,key]=roster[cursor];
 const art=key?loadPicture(key):null;
 $('who').textContent=name;$('info').textContent=magic;$('info').style.color=tint;
 Array.from($('gallery').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===cursor));
 const c=$('sample').getContext('2d');
 c.clearRect(0,0,480,392);
 if(art?.naturalWidth){
  if(key==='mages'){
   const cuts=[0,355,714,1082,1458,1820,2172],j=cursor-6,x=cuts[j],w=cuts[j+1]-x;
   c.drawImage(art,x,0,w,700,240-w*.28,0,w*.56,392)
  }else{
   const scale=Math.min(480/art.width,392/art.height),w=art.width*scale,h=art.height*scale;
   c.drawImage(art,(480-w)/2,(392-h)/2,w,h)
  }
 }else if(pictures.team.naturalWidth){
  c.drawImage(pictures.team,Math.round(cursor%5*354.8)+16,Math.floor(cursor/5)*222+9,321,161,0,43,480,241);
  c.imageSmoothingEnabled=false;
 
  c.imageSmoothingEnabled=false
 }
}
function openCloset(){
 $('guide').hidden=true;cursor=chosen;show('closet');showPreview()
}
function closetKey(key){
 if(key==='Tab'){$('guideBtn').click();return}
 const offset={ArrowRight:1,ArrowLeft:-1,ArrowUp:-5,ArrowDown:5,KeyD:1,KeyA:-1,KeyW:-5,KeyS:5}[key];
 if(offset){cursor=(cursor+offset+20)%20;showPreview()}
 if(key==='Enter')$('wear').click();
 if(key==='Escape')$('closeCloset').click()
}
$('dress').onclick=openCloset;
$('wear').onclick=()=>{setPath(cursor===1?'wind':cursor===0?'blade':'member',cursor);show('home')};
$('closeCloset').onclick=()=>show('home');
roster.forEach(([name],i)=>{
 const b=document.createElement('button'),label=document.createElement('span');
 label.textContent=name.split(' ')[0];b.title=name;b.setAttribute('aria-label',name);
 b.append(surface(280,149).canvas,label);
 b.onclick=()=>{cursor=i;showPreview()};
 $('gallery').append(b)
});
function loadPicture(key){
 if(pictures[key])return pictures[key];
 const pic=pictures[key]=new Image();
 pic.onload=()=>{
  
  if(key==='faces')Array.from($('gallery').children).forEach((b,i)=>{
   const c=b.firstChild.getContext('2d');c.imageSmoothingEnabled=false;
   c.drawImage(pic,Math.round(i%5*354.8)+13,Math.round(Math.floor(i/5)*221.75)+10,329,154,0,0,280,149)
  });
  if(mode==='closet')showPreview()
 };
 if(window.loadEmbeddedPicture)window.loadEmbeddedPicture(key,pic);
 else pic.src=key+'.png';
 return pic
}
roster.forEach((_,i)=>poses[i]=makePoses(i));
applyHero(chosen);
loadPicture('team');
loadPicture('faces');

// Each painted row has slightly different gutters. Keep the last shoulder pixel in frame.
const portraitAtlas=loadPicture('portraits');
const portraitX=[12,291,569,848,1130],portraitY=[14,288,558,842];
function paintPortrait(c,id,x,y,size){
 if(!portraitAtlas.naturalWidth)return false;
 c.imageSmoothingEnabled=false;
 c.drawImage(portraitAtlas,portraitX[id%5],portraitY[Math.floor(id/5)],260,260,x,y,size,size);
 return true
}
function portraitTile(id){
 const c=surface(260,260),tile=c.canvas;
 tile.className='castPortrait';tile.dataset.member=id;
 tile.setAttribute('aria-hidden','true');
 if(!paintPortrait(c,id,0,0,260)){
  // The existing pixel figure keeps the page usable on slow or failed image loads.
  box(c,0,0,260,260,'#121126');
  c.drawImage(figure(id,1,-1),2,4,256,256);
  if(!portraitAtlas.complete)portraitAtlas.addEventListener('load',()=>paintPortrait(c,id,0,0,260),{once:true})
 }
 return tile
}
function showPagePortrait(id){
 const panel=$('after').querySelector('article');
 panel.querySelector('.castPortrait')?.remove();
 panel.prepend(portraitTile(id))
}
