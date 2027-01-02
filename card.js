'use strict';
// Render once at 3× logical size. The same canvas is both the view and the PNG.
const cardInk='#293039',cardRed='#903b31',paper10='#f6deb0';
function paintCard(r,improvements){
 const c=$('battleCard').getContext('2d');c.imageSmoothingEnabled=false;
 const px=(x,y,w,h,color)=>box(c,x*3,y*3,w*3,h*3,color);
 const text=(value,x,y,size,color=cardInk,align='left',limit=360)=>{
  c.font='bold '+size+'px "Malgun Gothic",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
  c.fillText(String(value),x*3,y*3,limit*3)
 };
 const hero=roster[r.hero][0],mission=missions10[r.zone];
 const outcome=r.won?'임무 성공':r.safe===0?'주민 보호 실패':'전투 실패';
 px(0,0,384,208,'#241e2a');px(1,1,382,206,'#b27d4d');px(2,2,380,204,paper10);
 px(3,3,378,27,'#203139');
 text('Null & Zenith',11,16,34,'#ffdda0');
 text(r.area,190,16,27,'#fff4d1','center',152);
 text(outcome,371,16,30,r.won?'#a6f3ce':'#ffa18b','right',95);
 // A cropped background from the current region, with a native pixel portrait.
 px(10,37,99,104,'#583533');
 const town=g.map.town;
 c.drawImage(g.map.base,town?261:357,town?181:9,97,102,33,114,291,306);
 px(11,38,97,102,'#1d282b33');
 c.save();c.scale(3,3);
 oval(c,60,117,31,6,'#20233188');oval(c,60,116,22,3,'#1a263197');
 if(r.hero===0)blade(c,48,96,-2.15,39,false);
 c.drawImage(figure(r.hero,1,-1,'ready'),28,54,64,64);c.restore();
 px(11,123,97,17,'#182937ef');text(hero,59,131,26,'#fff5dc','center',90);
 const metrics=[
  ['time','전투 시간',duration10(r.time)],['kills','처치 수',r.kills],['level','최종 레벨',r.level],
  ['combo','최대 연속 처치',r.combo],['damage','받은 피해',r.damage],['dodges','회피 횟수',r.dodges]
 ];
 metrics.forEach(([key,label,value],i)=>{
  const x=119+i%3*86,y=40+Math.floor(i/3)*31,improved=improvements.includes(key);
  if(i%3)px(x-5,y,1,24,'#ceb180');
  text(label,x,y+4,21,'#704f39');
  if(improved)text('▲ 갱신',x+74,y+4,17,cardRed,'right');
  text(value,x,y+18,34,improved?cardRed:cardInk);
  const medal=key==='combo'&&streakMedal(value);
  if(medal){
   c.drawImage(medalIcon(medal),(x+30)*3,(y+12)*3,33,39);
   text(medal.name,x+43,y+18,21,cardRed)
  }
 });
 px(118,101,255,1,'#b99766');
 text('습득 기술',119,110,21,'#764e34');
 text('마지막 피격  '+(r.reason||'없음'),370,110,20,cardInk,'right',181);
 const count=r.learned.length,cols=Math.max(3,Math.ceil(count/3)),width=254/cols;
 r.learned.forEach(({id,name,level},i)=>{
  const x=Math.floor(118+i%cols*width),y=116+Math.floor(i/cols)*12;
  const ic=surface(16,16);engraving(ic,id);
  c.drawImage(ic.canvas,x*3,y*3,32,32);
  text(name+' '+level,x+13,y+5,20,cardInk,'left',width-15)
 });
 text('남은 체력   '+r.hp,12,148,20,cardInk,'left',96);
 px(11,156,362,1,'#c2a06b');
 text('각성',12,166,21,cardRed);text(r.awake.join(' · ')||'없음',34,166,23,cardInk,'left',150);
 text('지원 '+r.uses+'회　궁극기 '+r.casts+'회'+(r.safe===null?'':'　주민 보호 '+r.safe),371,166,21,cardInk,'right',183);
 px(3,177,378,28,'#263d40');
 text(demoVersion,12,191,22,'#a7cec3');text(r.code,190,191,32,'#fff1bc','center',200);
 text('시드 '+r.seed,371,191,20,'#c5ded1','right')
}
function shareText(r){
 const medal=streakMedal(r.combo);
 return ['Null & Zenith · '+demoVersion,r.area+' · '+(r.won?'성공':'실패')+' · '+roster[r.hero][0],
  '전투 시간 '+duration10(r.time)+' · 처치 '+r.kills+' · 레벨 '+r.level,
  '최대 연속 '+r.combo+(medal?' ('+medal.name+')':'')+' · 받은 피해 '+r.damage+' · 회피 '+r.dodges+'회',
  '기술 '+r.learned.map(v=>v.name+' Lv.'+v.level).join(', '),
  '마지막 피격 '+(r.reason||'없음'),'각성 '+(r.awake.join(' · ')||'없음'),'도전 코드 '+r.code].join('\n')
}
function reportRun(){
 if(mode==='result'||!g?.result)return;
 const r=g.result;
 $('switchHero').hidden=g.story;
 $('copyBox').hidden=true;$('copyStatus').textContent='';
 $('advice').textContent=r.won?'같은 코드로 다른 조합에 도전하세요.':'마지막 피해　'+(r.reason||'주민 보호 실패')+'　·　Enter 재도전';
 $('awardLine').textContent='';
 paintCard(r,g.improved);
 show('result');focusRoute(g.won?2:0);
 if(g.story&&g.won)showAward()
}
async function copyBattle(full){
 if(mode!=='result')return;
 const r=g.result,content=full?shareText(r):r.code;
 $('copyBox').hidden=true;
 try{
  await navigator.clipboard.writeText(content);
  if(g?.result===r)$('copyStatus').textContent=full?'결과를 복사했습니다.':'도전 코드를 복사했습니다.'
 }catch{
  if(mode!=='result'||g?.result!==r)return;
  $('copyStatus').textContent='';$('copyBox').hidden=false;
  const field=$('copyFallback');field.value=content;field.focus();field.select()
 }
}
$('copyCode').onclick=()=>copyBattle(false);
$('copyResult').onclick=()=>copyBattle(true);
$('closeCopy').onclick=()=>{$('copyBox').hidden=true;$('copyCode').focus()};
$('downloadCard').onclick=()=>{
 if(mode!=='result')return;
 const name=g.result.code+'.png';
 $('battleCard').toBlob(blob=>{
  if(!blob){$('copyStatus').textContent='이미지를 만들 수 없습니다.';return}
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),15000)
 },'image/png')
}
