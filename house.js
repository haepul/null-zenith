'use strict';
const houseKey='null-zenith.house.v1';
const housePages=houseStory.flatMap(([title,place,lines],chapter)=>
 lines.flatMap((line,i)=>{
  const page={title,place,chapter,line,i,count:lines.length};
  return line.options?[page,{...page,response:true}]:[page]
 }));
const houseFirst=houseStory.map((_,i)=>housePages.findIndex(p=>p.chapter===i));
function readHouseBookmark(){
 const mark={page:0,seen:0,answers:{}};
 try{
  const raw=!observing&&JSON.parse(localStorage.getItem(houseKey));
  if(!raw||!Number.isInteger(raw.seen)||!housePages[raw.seen])return mark;
  for(let j=0;j<=raw.seen;j++){
   const {key}=housePages[j].line;
   if(key){
    const a=raw.answers?.[key];
    if(a!==0&&a!==1)break;
    mark.answers[key]=a
   }
   mark.seen=j
  }
  if(Number.isInteger(raw.page)&&raw.page>=0&&raw.page<=mark.seen)mark.page=raw.page
 }catch{}
 return mark
}
const houseMark=readHouseBookmark();
function showHouse(){
 const state=ledgerState,mark=houseMark;
 const spread=$('spread'),ribbon=$('ribbon');
 function clear(){
  spread.replaceChildren();ribbon.replaceChildren();
  state.demo=null;state.step=null;state.answer=null;
  $('caption').textContent='열세 번째 집';
  $('sub').textContent='창작 외전　·　소시 마을 이후'
 }
 function contents(){
  clear();
  const list=el9(spread,'div','','houseList');
  for(const [i,[title]] of houseStory.entries()){
   const locked=houseFirst[i]>mark.seen;
   const b=btn9(list,String(i+1).padStart(2,'0')+'　'+(locked?'미열람':title),()=>turn(houseFirst[i]),'',locked);
   if(housePages[mark.page].chapter===i)b.setAttribute('aria-current','true')
  }
  foot('임무 게시판',()=>openLedger('board'));foot('이어서 읽기',()=>turn(mark.page),true)
 }
 function turn(n){
  if(!housePages[n])return;
  clear();
  mark.page=n;mark.seen=Math.max(n,mark.seen);
  let saved=false;
  try{if(!observing){localStorage.setItem(houseKey,JSON.stringify(mark));saved=true}}catch{}
  const {title,place,chapter,line,i,count,response}=housePages[n];
  const pick=line.options&&!response,final=n===housePages.length-1;
  const next=houseFirst[chapter+1]===n+1;
  const [who,action,speech]=pick?['선택',line.ask,'']:response?line.options[mark.answers[line.key]].slice(1):
   line.echo?line.lines[mark.answers[line.echo]]:line;
  const scene=el9(spread,'div','','houseScene');
  const aside=el9(scene,'div','','houseFace');
  if(typeof who==='number')aside.append(portraitTile(who));
  else el9(aside,'div','✉','seal13').setAttribute('aria-hidden','true');
  el9(aside,'b',typeof who==='number'?roster[who][0]:who);
  const text=el9(scene,'div','','houseText');
  text.setAttribute('aria-live','polite');
  el9(text,'small',String(chapter+1).padStart(2,'0')+' / 13　　'+place);
  el9(text,'h3',title);
  el9(text,'p',action);
  if(pick){
   state.answer=j=>{mark.answers[line.key]=j;turn(n+1)};
   for(const [j,[label]] of line.options.entries()){
    const b=btn9(text,(j+1)+'　'+label,()=>state.answer(j),'houseChoice');
    if(mark.answers[line.key]===j)b.setAttribute('aria-pressed','true')
   }
  }else el9(text,'blockquote','“'+speech+'”');
  const bars=el9(text,'div','','houseProgress');
  for(let j=0;j<count;j++)el9(bars,'i','',j<=i?'lit':'');
  foot('게시판',()=>openLedger('board'));foot('목차',contents);
  el9(ribbon,'span',(saved?'자동 저장':'이번 접속만 저장')+'　·　'+(i+1)+' / '+count);
  state.step=d=>{if(d<0&&n)turn(n-1);if(d>0&&!pick&&!final)turn(n+1)};
  foot('← 이전',()=>state.step(-1),false,!n);
  if(final)foot('완독 · 게시판',()=>openLedger('board'),true);
  else if(pick)el9(ribbon,'b','1 또는 2 선택');
  else foot(next?'다음 장 →':'다음 →',()=>state.step(1),true)
 }
 turn(houseMark.page)
}
