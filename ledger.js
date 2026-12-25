'use strict';
const roles={0:'근접 공격형',1:'바람 마법형',2:'방어 마법형',12:'화염 공격형',13:'연계 지원형'};
const attacks=['전방 120° 베기 · 매 세 번째 강타','직선으로 두 적을 연속 관통','물탄 발사 · R로 가까운 주민을 보호'];
function memberCard(id){
 const [name,kind]=roster[id],k=kits[id],log=profile.collection.log[id]||{};
 const [focus,range,period,power]=specs[id],key=id===0?'blade':id===1?'wind':'member-'+id;
 const awake=id<2?arts[key].title:k.evolve.name;
 return {id,name,role:roles[id]||kind,unlockCondition:id===2?'소시 마을에서 방어 마법 습득':id===1?'첫 임무 출동':id===13?'첫 임무 완료':'이야기에서 만나기',
  baseStats:{hp:100,speed:id===1?74:64,range,period,power},
  basicAttack:attacks[id]||(id===12?'화염탄 · 반경 15에 65% 폭발 피해':k.basic.note),passiveSkill:id===2?'방어 성공 후 2.5초간 피해 +45%':k.passives.at(-1).note,
  ultimateSkill:id===0?'주변 광역 강타':id===1?'집중과 확산 · 연속 타격':id===2?'물 마법 연속 사격':id===12?'화염 연결 · 10초간 지속 피해':id===13?'실의 수호':k.ult.name,
  awakening:profile.combinations.includes(awake)?awake:'미발견',key,focus,
  storyAvailability:[0,2,12].includes(id)?id===0?'첫 임무 · 조작':'첫 임무 · 지원':'자유 도전',
  unlocked:canUse(id),playCount:log.plays||0,clearCount:log.clears||0,bestRecord:profile.challengeRecords.characters[id]?.best||log.best}
}
function library(){
 const out=[];
 for(const [key,where] of Object.entries(profile.collection.skills)){
  const [id,n]=key.split('-'),i=Number(n),member=id==='member',personal=member||id==='focus';
  if(personal&&(!roster[i]||!canUse(i)))continue;
  const a=member?{title:kits[i].evolve.name,effect:kits[i].evolve.note}:personal?null:arts[id];
  const item=member?[kits[i].basic.name,3,[kits[i].basic.note,'공격력 +22% · 거리 +12%','공격력 +44% · 거리 +24%']]:
   personal?[specs[i][0],1,'전용 공격 피해 +10%']:upgrades[id];
  if(!item)continue;
  const [title,max,steps]=item,passive=member?specs[i][0]:a?upgrades[a.passive][0]:null;
  const found=a&&profile.combinations.includes(a.title);
  out.push({key,id,title,max,steps,where,passive,found,hero:personal?i:['wind','vortex'].includes(id)?1:0,
   after:found?a.title+'　'+a.effect+(id==='wind'?' · 반경 36':id==='blade'?' · 전방 165°':''):'아직 발견하지 못한 각성',
   origin:found?profile.collection.origins[a.title]||'이전 기록':''})
 }
 return out
}
const headings={join:'도전 코드',recent:'최근 도전 기록',best:'개인 최고 기록',board:'임무 게시판',people:'단원 기록장',skills:'기술 도감',practice:'훈련장',zone:'자유 도전',pick:'단원 선택',seed:'출동 준비'};
let draft={zone:'forest',hero:0,seed:profile.challengeRecords.last?.seed??917204},lastEntry={};
function openLedger(kind,index=lastEntry[kind]||0){
 const prev=ledgerState;
 if(!prev){
  if(mode!=='choose')held.clear();$('talk').hidden=true;$('near').hidden=true;
  if(mode==='choose')$('choose').inert=true
 }
 ledgerState={kind,index,from:prev?.from||mode};
 $('ledger').hidden=false;$('caption').textContent=headings[kind];$('spread').replaceChildren();$('ribbon').replaceChildren();
 $('sub').textContent=({join:'규칙 01 / 02　·　기본 난이도',recent:'최근 30판　·　최신순',best:'시드 · 단원 · 승패별 집계',zone:'1 / 3　전투 지역',pick:'2 / 3　단원',seed:'3 / 3　시드',skills:'발견한 기술 '+library().length+'　·　각성 '+profile.combinations.length,people:'함께한 단원 '+profile.collection.unlocked.length+' / 20',practice:'경험치와 전투 기록이 남지 않습니다',board:'기사단의 별　★ '+profile.stars})[kind];
 if(kind==='join')codePage(typeof index==='string'?index:'');
 else if(kind==='best'||kind==='recent')historyPage(kind==='best');
 else if(kind==='board'||kind==='zone')showBoard(kind);
 else if(kind==='seed')seedPage();
 else displayEntries(kind,index);
}
function closeLedger(){
 $('ledger').hidden=true;$('choose').inert=false;ledgerState=null;if(mode!=='choose')held.clear();document.activeElement?.blur();
 $('spread').replaceChildren();$('ribbon').replaceChildren()
}
$('leave').onclick=closeLedger;
$('consult').onclick=()=>openLedger('skills');
function el9(parent,tag,text='',css=''){
 const el=document.createElement(tag);el.className=css;el.textContent=text;parent.append(el);return el
}
function btn9(parent,label,action,css='',disabled=false){
 const b=el9(parent,'button',label,css);b.disabled=disabled;b.onclick=action;return b
}
function foot(label,fn,primary=false,locked=false){
 return btn9($('ribbon'),label,fn,primary?'primary':'',locked)
}
function showBoard(kind){
 const story=kind==='board',p=profile,box=el9($('spread'),'div','','boards');
 const list=el9(box,'div','','posts'),info=el9(box,'div','','report9');
 if(story){
  post('첫 임무',p.cleared?'완료　·　다시 출동':'숲에서 멧돼지 160마리 사냥',()=>{
   closeLedger();setPath('story');$('seed').value=draft.seed;
   if(profile.storyProgress.events.includes('oath'))start('story');else pages('intro')
  },true);
  post('자유 도전',available('forest')?'단원과 전장을 선택하세요':'숲 사냥을 마치면 열립니다',()=>openLedger('zone'),false,!available('forest'));
  el9(info,'h3',p.cleared?'귀환 보고서':'첫 임무의 숲');
  el9(info,'p',p.cleared?'주민 보호 성공　·　촌장의 돌\n첫 임무를 마치고 별을 받았다.\n자유 도전에서 조합을 바꿔 보자.':'아스타 · 마그나 · 노엘\n숲을 지나 소시 마을로 향한다.\n북쪽 길을 따라 주민을 지키자.');
  el9(info,'p','최고 처치　'+p.bestKills+'　·　발견한 각성　'+p.combinations.length+'\n발견한 적　'+(p.collection.enemies.join(' · ')||'없음'));
  const field=el9(info,'label','전장 시드　');seedInput(field);boardExtras();
  foot('단원 기록장',()=>openLedger('people'));foot('기술 도감',()=>openLedger('skills'));
  foot('도입 다시 보기',()=>{closeLedger();setPath('story');$('seed').value=draft.seed;pages('intro')})
 }else{
  for(const [z,title] of Object.entries(regionNames)){
   post(title,z==='forest'?'90초 생존　·　멧돼지 무리':'얼음 기둥 6개　·　파수꾼',()=>{
    draft.rules=RULESET;draft.zone=z;draft.fireOnly=z==='forest'&&!knowsWater();openLedger('pick',draft.hero)
   },z==='forest',!available(z))
  }
  el9(info,'h3','전장별 최고 기록');
  for(const [z,title] of Object.entries(regionNames)){
   const r=p.challengeRecords.regions[z];
   el9(info,'p',title+'\n'+(r?'최고 '+r.kills+'마리　·　'+(r.time?clockText(r.time)+' 성공':'미완료')+'\n'+roster[r.best?.hero]?.[0]+'　시드 '+r.best?.seed:'기록 없음'))
  }
  foot('게시판',()=>openLedger('board'))
 }
 function post(title,detail,fn,main,locked=false){
  const b=btn9(list,'',fn,main?'primary':'',locked);
  el9(b,'strong',title);el9(b,'small',locked&&!story?'스토리 전투 완료 후':detail);
  el9(b,'span',locked?'×':'›')
 }
}
function seedInput(parent){
 const inp=el9(parent,'input','','seed9');inp.value=draft.seed;inp.maxLength=9;inp.inputMode='numeric';inp.setAttribute('aria-label','전장 시드');
 inp.oninput=()=>{inp.value=inp.value.replace(/\D/g,'');draft.seed=Number(inp.value||917204)};
 inp.onblur=()=>inp.value=draft.seed;return inp
}
function seedPage(){
 const z=draft.zone,h=draft.hero,c=profile.challengeRecords;
 const slot=el9($('spread'),'div','','boards'),a=el9(slot,'div','','report9'),b=el9(slot,'div','','report9');
 el9(a,'h3',regionNames[z]);el9(a,'p',roster[h][0]+'　·　'+memberCard(h).role);
 const input=seedInput(a);
 const live=el9(a,'p');
 function showCode(){
  const code=signature(z,draft.seed,draft.fireOnly,draft.rules);
  live.textContent=code+(draft.fireOnly?' · 화염 지원만':'');
  b.replaceChildren();el9(b,'h3','동일 조건 최고 기록');
  describeBest(b,code,h);
  if(c.bests[key10({code,hero:h,difficulty,won:false})]){
   el9(b,'b','패배 기록');describeBest(b,code,h,false)
  }
  el9(b,'p','Space 회피　 E · R 전용 기술\nK 지원　 Q 교대　 J 궁극기')
 }
 showCode();input.addEventListener('input',showCode);a.addEventListener('click',showCode);
 btn9(a,'같은 시드',()=>input.value=draft.seed=c.last?.seed??draft.seed);
 btn9(a,'새 시드',()=>input.value=draft.seed=(draft.seed+1+Math.floor(Math.random()*999999998))%1000000000);
  foot('단원 변경',()=>openLedger('pick',h));foot('전투 시작　Enter',()=>launch9(z,h),true)
}
function launch9(zone,id){
 if(!canUse(id)||zone!=='practice'&&!available(zone))return;
 closeLedger();setPath(id===0?'blade':id===1?'wind':'member',id);
 $('seed').value=draft.seed;start(zone,draft.rules)
}
function swapHero(){
 draft={zone:g.zone,hero:chosen,seed:g.seed,fireOnly:g.fireOnly,rules:g.rules};
 show('home');openLedger('pick',draft.hero)
}
$('switchHero').onclick=swapHero;
function displayEntries(kind,index){
 const skills=kind==='skills',items=skills?library():roster.map((_,i)=>memberCard(i));
 const read=kind==='people',spread=$('spread');
 if(!items.length){el9(spread,'p','첫 전투에서 기술을 얻으면 여기에 기록됩니다.','empty9');return}
 if(!items[index]||!skills&&!read&&!items[index].unlocked)index=0;
 const list=el9(spread,'div','','entries'),mid=el9(spread,'div','','study'),info=el9(spread,'div','','notes');
 const entries=[];
 for(const [i,it] of items.entries()){
  const secret=!skills&&!profile.collection.unlocked.includes(i),locked=!skills&&!it.unlocked;
  const b=btn9(list,'',()=>inspect(i),'entry',locked&&!read);entries.push(b);
  if(secret)b.style.order=2;else if(locked)b.style.order=1;
  const c=surface(32,32);
  if(skills){c.scale(2,2);engraving(c,it.id)}
  else{
   c.drawImage(figure(i,0,-1),0,1);
   if(secret){c.globalCompositeOperation='source-in';box(c,0,0,32,32,'#433939')}
  }
  b.append(c.canvas);el9(b,'span',skills?it.title:secret?'미확인':it.name);
  if(locked)el9(b,'small','잠김')
 }
 inspect(index);
 function inspect(i){
  lastEntry[kind]=i;ledgerState.index=i;
  entries.forEach((b,j)=>b.classList.toggle('active',j===i));
  entries[i].scrollIntoView({block:'nearest'});mid.replaceChildren();info.replaceChildren();$('ribbon').replaceChildren();ledgerState.demo=null;
  const it=items[i],secret=!skills&&!profile.collection.unlocked.includes(i);
  if(secret||!skills&&!it.unlocked){
   el9(mid,'h3',secret?'미확인 단원':it.name);el9(info,'p',secret?'이야기에서 만나면 기록됩니다.':it.unlockCondition);return
  }
  const demo=surface(112,90);
  el9(mid,'h3',skills?it.title:it.name);mid.append(demo.canvas);
  ledgerState.demo={c:demo,hero:skills?it.hero:i,skill:skills?(it.id==='echo'?'blade':it.id==='vortex'?'wind':it.id):it.key,after:skills&&it.found};
  el9(mid,'small',skills?it.found?'위　기본 공격　 /　 아래　각성':'기본 궤적':it.storyAvailability);
  const row=(a,b)=>{el9(info,'b',a);el9(info,'div',b)};
  if(skills){
   row('최초 발견　·　최대 Lv.'+it.max,it.where);
   if(Array.isArray(it.steps))it.steps.forEach((t,j)=>row('Lv.'+(j+1),t));else row('레벨당 효과',it.steps);
   if(it.passive){
    row('각성 조건',it.title+' Lv.3 + '+it.passive);
    row(it.found?'각성　·　'+it.origin:'조합 연구',it.after)
   }
   if(ledgerState.from==='choose')foot('강화 선택으로　B',closeLedger,true);
   else if(it.passive&&canUse(it.hero))foot('훈련장에서 시험',()=>launch9('practice',it.hero),true)
  }else{
   const s=it.baseStats,r=it.bestRecord;
   row(it.role,'체력 '+s.hp+'　이속 '+s.speed+'　공격력 '+s.power+'\n거리 '+s.range+'　주기 '+s.period+'초');
   row('기본 공격',it.basicAttack);row('패시브',it.passiveSkill);
   row('궁극기　·　발견한 각성',it.ultimateSkill+'　/　'+it.awakening);
   row('출전 '+it.playCount+'회　·　성공 '+it.clearCount+'회',r?'최고 '+r.kills+'마리　·　'+clockText(r.time)+'　시드 '+r.seed:'아직 전투 기록이 없습니다.');
   if(kind==='pick'){
    foot('지역 선택',()=>openLedger('zone'));
    foot('시드 선택　›',()=>{draft.hero=i;openLedger('seed')},true)
   }else{
    if(read){
     foot('기술 도감',()=>openLedger('skills'));
     if(available('forest'))foot('자유 도전',()=>{draft.hero=i;openLedger('zone')})
    }
    foot('훈련 시작　Enter',()=>launch9('practice',i),true)
   }
  }
  el9($('ribbon'),'span','↑ ↓　항목 이동')
 }
}
function animateLedger(t){
 const d=ledgerState.demo;if(!d)return;
 const {c,hero:id,skill,after}=d,color=roster[id][2],u=(t%1.8)/1.8;
 box(c,0,0,112,90,'#243237');
 for(const y of after?[35,81]:[58]){
  const awakened=y===81;
  box(c,0,y-2,112,8,'#39433d');box(c,0,y-2,112,1,'#617160');
  const phase=u<.22?'idle':u<.37?'draw2':u<.62?'cast1':'recover1';
  const melee=skill==='blade',s=u-.4;
  roomActor(c,id,18,y,1,-1,phase);
  for(const x of melee?[47]:[49,70,91]){
   timber(c,x-2,y-18,5,18);oval(c,x,y-12,6,6,'#a55d41');oval(c,x,y-12,4,4,'#edc078');oval(c,x,y-12,2,2,'#963e31')
  }
  if(melee){
   if(awakened){
    track(c,19,y-11,34,'#674b81',-1.42,2.84,.52);
    track(c,19,y-11,30,'#9174ab',-1.42,2.84,.52)
   }
   blade(c,21,y-10,-1.35+2.5*clamp((u-.25)*4,0,1),25,false);
   if(u>.29&&u<.51||awakened&&u>.54&&u<.77){
    for(let j=0;j<3;j++)track(c,19,y-11,32+j,u>.51?'#bf95ec':'#fff1ad',-1,2,.58)
   }
  }else if(s>0){
   const x=Math.min(99,26+s*162);
   if(id!==1||awakened||x<73){
    line(c,x-14,y-9,x,y-9,color,2);oval(c,x,y-9,3,3,'#fff2cd')
   }
   if(awakened&&id===2)line(c,x-12,y-4,x,y-2,'#98daff',2);
   if(id===13||id===12&&awakened)line(c,25,y-9,72,y-14,color,1);
   if(id===1&&awakened&&x>70)for(let j=0;j<4;j++)track(c,91,y-6-j*5,8+j*2,color,t*6+j,4,.5);
   if(id===12&&x>=48)track(c,49,y-11,Math.floor(s*28),'#ffa84c');
   if(id===2)track(c,19,y-12,16,'#79d9ff',t,5)
  }
 }
}
