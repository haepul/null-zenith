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
  storyAvailability:id===0?'첫 임무 · 조작':id===2?'첫 임무 · 주민 보호':id===12?'첫 임무 · 화염 지원':'자유 도전',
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
const headings={chronicle:'원작 연표',relations:'인물 관계',later:'이후 사건 · 스포일러',join:'도전 코드',recent:'최근 도전 기록',best:'개인 최고 기록',board:'임무 게시판',people:'단원 기록장',skills:'기술 도감',practice:'훈련장',zone:'자유 도전',pick:'단원 선택',seed:'출동 준비'};
let draft={zone:'forest',hero:0,seed:profile.challengeRecords.last?.seed??917204},lastEntry={};
function openLedger(kind,index=lastEntry[kind]||0){
 const prev=ledgerState;
 if(!prev){
  if(mode!=='choose')held.clear();$('talk').hidden=true;$('near').hidden=true;
  if(mode==='choose')$('choose').inert=true
 }
 ledgerState={kind,index,from:prev?.from||mode};
 $('ledger').hidden=false;$('caption').textContent=headings[kind];$('spread').replaceChildren();$('ribbon').replaceChildren();
 $('sub').textContent=({chronicle:'하제 마을부터 소시 마을까지　·　줄거리 포함',relations:'원작 인물 20명　·　후반부 내용 포함',later:'원작 참고 기록　·　플레이 범위 밖',join:'규칙 01 / 02 / 03　·　기본 난이도',recent:'최근 30판　·　최신순',best:'시드 · 단원 · 승패별 집계',zone:'1 / 3　전투 지역',pick:'2 / 3　단원',seed:'3 / 3　시드',skills:'발견한 기술 '+library().length+'　·　각성 '+profile.combinations.length,people:'함께한 단원 '+profile.collection.unlocked.length+' / 20',practice:'경험치와 전투 기록이 남지 않습니다',board:'기사단의 별　★ '+profile.stars})[kind];
 if(kind==='house')showHouse();
 else if(['chronicle','relations','later'].includes(kind))readingRoom(kind,index);
 else if(kind==='join')codePage(typeof index==='string'?index:'');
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
  foot('원작 연표',()=>openLedger('chronicle'));
  foot('외전 · 열세 번째 집',()=>openLedger('house')).className='letter13';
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
  if(skills||secret){
   const c=surface(32,32);
   if(skills){c.scale(2,2);engraving(c,it.id)}
   else{
    c.drawImage(figure(i,0,-1),0,1);
    c.globalCompositeOperation='source-in';box(c,0,0,32,32,'#433939')
   }
   b.append(c.canvas)
  }else b.append(portraitTile(i));
  el9(b,'span',skills?it.title:secret?'미확인':it.name);
  if(locked)el9(b,'small','잠김')
 }
 inspect(index);
 function inspect(i){
  lastEntry[kind]=i;ledgerState.index=i;
  entries.forEach((b,j)=>b.classList.toggle('active',j===i));
  entries[i].scrollIntoView({block:'nearest'});mid.replaceChildren();info.replaceChildren();$('ribbon').replaceChildren();ledgerState.demo=null;
  const it=items[i],secret=!skills&&!profile.collection.unlocked.includes(i);
  if(read)foot('인물 관계 · 스포일러',()=>openLedger('relations',i));
  if(secret||!skills&&!it.unlocked){
   el9(mid,'h3',secret?'미확인 단원':it.name);el9(info,'p',secret?'현재 첫 임무에서 조작할 수 없습니다. 인물 관계에서 원작의 행적을 읽을 수 있습니다.':it.unlockCondition);return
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
   if(read&&[0,1,2,12,13].includes(i))row(memberNotes[i][0],i===2&&!knowsWater()?'아스타와 같은 신입. 마력은 크지만 물 마법을 제 뜻대로 다루기 어렵다.':i===13?'검은 폭우의 선배. 첫 급료를 받은 신입들을 성하 마을로 이끈다.':memberNotes[i][1]);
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

// Text-only reading room. Browsing never grants skills, party slots or chapter clears.
const memberNotes=[
 ['검은 폭우','마력이 없는 아스타는 유노와 마법제가 되겠다는 약속을 나눴다. 첫 임무에서는 마법을 가르는 검으로 동료들의 길을 연다.'],
 ['금색의 여명','아스타와 같은 교회에서 자란 라이벌. 입단 시험 뒤에는 서로 다른 로브를 입는다. 이 시기의 유노가 쓰는 마법은 바람이다.'],
 ['검은 폭우','실바 가문의 막내로 아스타와 동기다. 마력 자체는 크지만 조절에 어려움을 겪는다. 소시 마을에서 처음으로 주민들을 감싸는 방어 마법을 펼친다.'],
 ['검은 폭우 · 단장','입단 시험에서 아스타를 받아들인 단장. 두 신입의 첫 임무를 선배 마그나에게 맡긴다.'],
 ['검은 폭우 · 부단장','오랫동안 스페이드 왕국에 잠입해 있었다. 야미를 구출할 작전에서 아스타에게 악마의 힘을 다루는 법을 가르친다.'],
 ['버밀리온 가문','푸에고레온의 누나. 동생이 자리를 비운 동안 홍련의 사자왕을 이끌고, 왕선 기사단의 지휘를 맡는다.'],
 ['홍련의 사자왕 · 단장','왕도에서 아스타의 가능성을 인정한 왕족이다. 노젤과는 서로 다른 기사단을 이끄는 경쟁 관계다.'],
 ['마법제','기사단들의 임무와 공적을 살핀다. 검은 폭우가 소시 마을을 지켜 얻은 별 하나가 아스타와 유노의 경쟁에 새 기준이 된다.'],
 ['은익의 참수리 · 단장','노엘의 오빠이자 실바 가문의 장남. 가족 앞에서 위축되던 노엘이 직접 동료들을 지켜 내는 과정과 맞물린다.'],
 ['금색의 여명 · 단장','유노가 선택한 기사단을 이끈다. 야미와 함께 율리우스에게 발탁된 인연이 있다.'],
 ['마법기사단장 · 그림 마법','그림에 마법을 담는 최연소 단장. 왕선 기사단 선발 시험에서는 직접 팀을 이끌고 유노와 맞붙는다.'],
 ['검은 폭우','번개 마법을 쓰는 전투광. 마궁 탐사에서 아스타와 노엘의 선배로 출동한다. 첫 사냥을 인솔한 마그나와는 자주 겨루는 사이다.'],
 ['검은 폭우','아스타의 입단 의식을 맡은 선배. 소시 마을 촌장과 인연이 깊다. 마력이 얼마 남지 않은 상황에서 세 사람이 함께 반격할 방법을 찾는다.'],
 ['검은 폭우','실 마법을 다루는 선배. 첫 급료를 받은 두 신입을 데리고 성하 마을로 나간다. 훗날 동료들을 위해 자신이 떠났던 마녀의 숲으로 돌아간다.'],
 ['검은 폭우','공간 마법으로 먼 곳을 잇는다. 해저 신전에서 바네사와 함께 아스타의 이동과 공격을 돕는다.'],
 ['검은 폭우','동료들에게 요리를 대접하고 양 모양의 솜 마법으로 싸운다. 왕도 습격 때 유노와 인연이 생긴다.'],
 ['검은 폭우','거울 마법을 다룬다. 여동생 마리를 찾아갔다가 아이들이 사라진 사건으로 아스타와 함께 싸우게 된다.'],
 ['검은 폭우','함정 마법을 준비해 상대의 허점을 노린다. 왕선 기사단 선발 시험에서 아스타와 미모사와 같은 팀으로 뛴다.'],
 ['검은 새 네로','초반에는 아스타 곁을 맴도는 새로 알려져 있다. 소시 마을에서 찾아온 돌과 새의 정체는 훨씬 뒤에 이어지는 단서다.'],
 ['금색의 여명','노엘의 사촌. 마궁에서 유노와 같은 기사단으로 움직인다. 식물 마법을 이용한 탐색과 치료로 동료들을 돕는다.']
];
const laterHistory=[
 ['첫 급료','소시 마을에서의 공적으로 검은 폭우에 별 하나가 돌아온다. 첫 급료를 받은 두 신입은 바네사와 함께 성하 마을로 향한다.',[13,0,2]],
 ['마궁 탐사','국경 부근에 나타난 마궁을 조사하러 검은 폭우와 금색의 여명이 파견된다. 이번에 두 신입과 동행하는 선배는 럭이다. 아스타와 유노가 서로 다른 기사단의 일원으로 재회한다.',[11,0,2,1,19]],
 ['왕도 습격','마궁에서 돌아온 일행은 왕도에서 기사단장들과 만난다. 왕도를 덮친 습격으로 백야의 마안이 전면에 등장한다.',[6,8,7]],
 ['사라진 아이들','아이들이 사라진 사건을 쫓던 아스타와 고슈가 백야의 마안과 맞닥뜨린다. 야미도 싸움에 합류한다.',[16,0,3]],
 ['해저 신전','마석을 찾아 바닷속 신전으로 가는 길은 노엘의 물 마법에 달렸다. 신전 안에서는 실과 공간 마법이 아스타의 검을 적에게 닿게 한다.',[2,14,13,0]],
 ['마녀의 숲','신전에서 다친 아스타의 두 팔을 고칠 방법을 찾던 바네사는 자신이 떠났던 숲으로 돌아간다. 동료의 운명을 바꾸려는 마음이 새로운 힘으로 이어진다.',[13,0]],
 ['왕선 기사단','백야의 마안 본거지를 공략할 기사들을 뽑는다. 선발 시험에서는 평소 서로 다른 기사단에 있던 이들도 한 팀이 된다.',[17,19,0,10,1,5]],
 ['엘프의 전생','본거지 공략 도중 왕국 전역에서 기사들의 몸에 다른 영혼이 깨어난다. 검은 새와 마석의 비밀도 과거의 사건으로 이어진다.',[9,7,18,0,1]],
 ['하트 왕국','악마의 저주를 조사하러 간 일행은 하트 왕국과 협력한다. 스페이드 왕국의 위협에 대비해 각자의 마법을 단련한다.',[2,11,0]],
 ['스페이드 왕국','두 기사단장이 끌려가고 부단장 나하트가 구출 작전을 준비한다. 아스타는 자신에게 반마법을 준 존재와 마주한다.',[3,9,4,0,1]],
 ['이국의 수련과 결전','새로운 적에게 패한 아스타는 먼 나라에서 검술과 기를 다듬는다. 왕국을 지키는 유노와 동료들이 버틴 끝에 두 라이벌이 다시 나란히 선다.',[0,1,19]]
];
function readingRoom(kind,index){
 const people=kind==='relations',later=kind==='later';
 const first=[
  ...stories.intro.slice(0,6).map(([title,text],i)=>[title,text,[[0,1],[0,1],[0,1],[1,0,3],[12,0],[0,2]][i]]),
  ...chapters.map((ch,i)=>[['사냥과 안개','광장의 주민들','세 사람의 반격','촌장의 돌'][i],ch.event,[0,2,12]])
 ];
 const rows=people?memberNotes.map(([group,text],i)=>[roster[i][0],text,[i]]):later?laterHistory:first;
 const list=el9($('spread'),'div','','entries historyList'),detail=el9($('spread'),'div','','readingPage');
 list.classList.toggle('withFaces',people);
 detail.classList.toggle('castPage',people);
 const entries=rows.map(([title],i)=>{
  const button=btn9(list,title,()=>read(i),'entry');
  if(people)button.prepend(portraitTile(i));
  return button
 });
 function read(i){
  lastEntry[kind]=ledgerState.index=i;
  entries.forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',String(j===i))});
  entries[i].scrollIntoView({block:'nearest'});
  const [title,text,ids]=rows[i];
  detail.replaceChildren();
  if(people)detail.append(portraitTile(i));
  const chapter=i<6?[1,1,2,3,4,5][i]:chapters[i-6]?.no;
  const label=people?memberNotes[i][0]:later?'후속 사건　·　읽기 전용':'단행본 '+(chapter<=7?1:2)+'권　·　제'+chapter+'화';
  el9(detail,'small',label);
  el9(detail,'h3',title);el9(detail,'p',text);
  el9(detail,'b',people?'게임 출전':'관련 인물　·　선택하면 후반부 내용 포함');
  if(people){
   const availability=memberCard(i).storyAvailability;
   const role=availability==='자유 도전'&&!canUse(i)?'첫 임무 조작 대상 아님':availability;
   el9(detail,'p',role+(canUse(i)?'　·　훈련 가능':'　·　조작 잠김'),'names')
  }else{
   const names=el9(detail,'div','','names');
   for(const id of ids){
    const link=btn9(names,roster[id][0],()=>openLedger('relations',id));
    link.title='인물 관계 보기 · 후반부 내용 포함'
   }
  }
 }
 read(rows[index]?index:0);
 foot('임무 게시판',()=>openLedger('board'));
 for(const k of ['chronicle','relations','later'])if(k!==kind)foot(k==='relations'?'인물 관계 · 스포일러':headings[k],()=>openLedger(k));
 if(later)foot('외전 · 열세 번째 집',()=>openLedger('house')).className='letter13';
 el9($('ribbon'),'span','↑ ↓　항목 이동')
}
