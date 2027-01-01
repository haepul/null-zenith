'use strict';
const demoVersion='Demo v0.1.0';
const RULESET='03',difficulty='기본';
const missions10={
 forest:{key:'F01',name:'첫 임무의 숲',goal:'멧돼지 무리에서 90초 생존'},
 soshi:{key:'V01',name:'소시 마을',goal:'얼음 기둥 6개 파괴 후 주민을 지켜 파수꾼 격파'},
 story:{key:'S01',name:'첫 임무 · 이야기',goal:'숲 사냥부터 소시 마을 방어까지 · 아스타 고정'}
};
const signature=(z,seed,fireOnly=false,rules=RULESET)=>['NZ',rules,missions10[z].key,seed].join('-')+(fireOnly?'-F':'');
function decodeChallenge(value){
 const text=value.trim().toUpperCase();
 const fmt={error:'도전 코드의 형식을 확인해 주세요.'};
 const m=/^NZ-(\d{2})-([A-Z]\d{2})-(\d+)(-F)?$/.exec(text);
 if(!m)return fmt;
 if(!['01','02',RULESET].includes(m[1]))return {error:'다른 전투 버전에서 만들어진 코드입니다.'};
 const zone=Object.keys(missions10).find(z=>missions10[z].key===m[2]);
 if(!zone)return {error:'존재하지 않는 전투 지역입니다.'};
 if(m[3].length>9)return {error:'시드는 0부터 999999999까지 입력해 주세요.'};
 const seed=Number(m[3]),fireOnly=!!m[4];
 if(fireOnly&&zone!=='forest')return fmt;
 if(zone==='story'?!profile.cleared:!available(zone))return {error:'아직 완료하지 않은 임무입니다.'};
 if(zone!=='story'&&!fireOnly&&!knowsWater())return {error:'소시 마을에서 물 지원을 먼저 배워야 합니다.'};
 return {seed,zone,fireOnly,rules:m[1],code:signature(zone,seed,fireOnly,m[1])}
}
const metrics10={time:'최단 완료',kills:'처치 수',damage:'최소 피해',level:'최종 레벨',combo:'최대 연속'};
const key10=r=>[r.code,r.difficulty,r.hero,+r.won].join('/');
function decorateRun(r){
 const code=signature(g.zone,g.seed,g.fireOnly,g.rules);
 const learned=Object.entries(g.lv).filter(([,n])=>n>0).map(([id,level])=>({id,level,name:upgrades[id][0]}));
 return {...r,release:demoVersion,version:g.rules,code,difficulty,learned,combo:g.comboBest,fireOnly:g.fireOnly,reason:g.fatal||g.lastDamage||''}
}
// Separate personal records per metric and outcome. Never derive these from a truncated list.
function fileResult(table,r){
 const key=key10(r);
 const row=table.bests[key]??={code:r.code,difficulty:r.difficulty,version:r.version,hero:r.hero,won:r.won,zone:r.zone,seed:r.seed,stats:{}};
 const improved=[];
 for(const field of Object.keys(metrics10)){
  if(!r.won&&['time','damage'].includes(field))continue;
  const old=row.stats[field],value=r[field];
  if(old===undefined||(['time','damage'].includes(field)?value<old:value>old)){
   row.stats[field]=value;
   if(old!==undefined)improved.push(field)
  }
 }
 table.recent=[r,...table.recent].slice(0,30);
 return improved
}
const bestText=(row,field)=>row?.stats[field]===undefined?'—':field==='time'?duration10(row.stats[field]):row.stats[field];
function duration10(t){
 const hundredths=Math.round(t*100);
 return clockText(hundredths/100)+'.'+String(hundredths%100).padStart(2,'0')
}
function describeBest(host,code,hero,won=true){
 const row=profile.challengeRecords.bests[key10({code,hero,difficulty,won})];
 if(!row){el9(host,'p',won?'같은 조건의 승리 기록이 없습니다.':'같은 조건의 패배 기록이 없습니다.');return}
 const list=el9(host,'div','','metricList');
 for(const k of Object.keys(metrics10)){
  if(row.stats[k]===undefined)continue;
  el9(list,'span',metrics10[k]);el9(list,'strong',bestText(row,k))
 }
}
function boardExtras(){
 const more=el9($('spread').querySelector('.report9'),'div','','challengeLinks');
 for(const [kind,title] of [['join','도전 코드 입력'],['recent','최근 도전 기록'],['best','개인 최고 기록']]){
  const b=btn9(more,title,()=>openLedger(kind));b.id='go-'+kind
 }
}
function codePage(preset=''){
 const page=el9($('spread'),'div','','boards codePage'),left=el9(page,'div'),right=el9(page,'div','','paper10');
 el9(left,'h3','도전 코드 입력');
 const field=el9(left,'input');field.id='challengeInput';field.placeholder='NZ-01-F01-917204';
 field.autocomplete='off';field.spellcheck=false;field.value=preset;field.setAttribute('aria-label','도전 코드');
 const msg=el9(left,'div','','codeMsg');msg.setAttribute('role','status');
 function reset(){
  msg.textContent='';right.replaceChildren();$('ribbon').replaceChildren();
  el9(right,'h3','같은 전장, 다른 전략');
  el9(right,'p','지역과 전투 조건은 코드로 정해집니다.\n단원과 강화는 직접 선택하세요.');
  el9(right,'p','완료한 전장과 해금한 단원만 사용할 수 있습니다.');
  foot('게시판',()=>openLedger('board'));
  foot('코드 확인　Enter',check,true).id='validateCode'
 }
 function check(){
  reset();
  const decoded=decodeChallenge(field.value);
  if(decoded.error){msg.textContent=decoded.error;return}
  field.value=decoded.code;field.blur();
  const {zone,code,seed,fireOnly}=decoded,mission=missions10[zone];
  right.replaceChildren();$('ribbon').replaceChildren();
  const ids=roster.map((_,i)=>i).filter(i=>zone==='story'?i===0:canUse(i));
  let hero=ids.includes(draft.hero)?draft.hero:ids[0];
  const group=el9(left,'div','','codeGroup');
  const choices=el9(group,'div','','portraits');
  const stats=el9(right,'div','','preview10');
  function selectHero(i){
   hero=i;
   Array.from(choices.children).forEach((b,j)=>b.classList.toggle('active',ids[j]===i));
   stats.replaceChildren();el9(stats,'h3',mission.name);
   el9(stats,'p',mission.goal+'\n시드 '+seed+'　·　규칙 '+decoded.rules+'　·　'+difficulty+(fireOnly?'　·　화염 지원만':''));
   el9(stats,'b',roster[i][0]+'　·　동일 조건 최고 기록');
   describeBest(stats,code,i);
   if(profile.challengeRecords.bests[key10({code,hero:i,difficulty,won:false})]){
    el9(stats,'b','패배 기록');describeBest(stats,code,i,false)
   }
  }
  for(const id of ids){
   const b=btn9(choices,'',()=>selectHero(id),'entry');
   b.dataset.hero=id;b.title=roster[id][0];b.setAttribute('aria-label',b.title);
   const c=surface(32,32);c.drawImage(figure(id,0,-1),0,0);b.append(c.canvas);el9(b,'span',b.title.split(' ')[0])
  }
  selectHero(hero);msg.textContent='출동할 단원을 선택하세요.';
  foot('게시판',()=>openLedger('board'));
  foot('전투 시작　Enter',()=>{
   const fresh=decodeChallenge(field.value);
   if(fresh.code!==code||!canUse(hero)){reset();msg.textContent=fresh.error||'조건을 다시 확인하세요.';return}
   draft={zone,hero,seed,fireOnly,rules:decoded.rules};
   if(zone==='story'){closeLedger();setPath('story');$('seed').value=seed;start('story',decoded.rules)}
   else launch9(zone,hero)
  },true).id='codeStart'
 }
 field.oninput=reset;
 const clean=()=>left.querySelector('.codeGroup')?.remove();
 field.addEventListener('input',clean);
 field.onfocus=()=>{if(left.querySelector('.codeGroup')){clean();reset()}};
 reset();if(preset)check();else field.focus()
}
function historyPage(best){
 const db=profile.challengeRecords;
 const rows=best?Object.values(db.bests).reverse():db.recent;
 const main=el9($('spread'),'div','','archive10'),list=el9(main,'div','','entries'),details=el9(main,'div','','paper10');
 function showRow(i){
  const r=rows[i];
  details.replaceChildren();$('ribbon').replaceChildren();
  foot('게시판',()=>openLedger('board'));
  if(!r){
   el9(details,'h3','첫 기록을 기다리고 있습니다.');
   el9(details,'p','이번 버전에서 전투를 마치면 이곳에 기록됩니다.');return
  }
  Array.from(list.children).forEach((b,j)=>b.classList.toggle('active',i===j));
  list.children[i].scrollIntoView({block:'nearest'});
  el9(details,'h3',missions10[r.zone].name+'　·　'+(r.won?'승리':'패배'));
  el9(details,'b',r.code+'　/　'+r.difficulty+'　/　'+roster[r.hero][0]);
  if(best)describeBest(details,r.code,r.hero,r.won);
  else el9(details,'p',duration10(r.time)+'　처치 '+r.kills+'　레벨 '+r.level+'　최대 연속 '+r.combo+'\n피해 '+r.damage+'　회피 '+r.dodges+'회　각성 '+(r.awake.join(' · ')||'없음')+'\n'+r.build);
  const same=Object.values(db.bests).filter(v=>v.code===r.code&&v.difficulty===r.difficulty);
  el9(details,'b','같은 전장 · 단원별 최고 기록');
  const table=el9(details,'table');
  const head=el9(table,'tr');for(const label of ['단원','결과','최단 시간','처치','최소 피해','레벨','연속'])el9(head,'th',label);
  for(const a of same){
   const tr=el9(table,'tr');el9(tr,'td',roster[a.hero][0].split(' ')[0]);el9(tr,'td',a.won?'승리':'패배');
   for(const k of Object.keys(metrics10))el9(tr,'td',bestText(a,k))
  }
  foot(best?'최근 도전 기록':'개인 최고 기록',()=>openLedger(best?'recent':'best'));
  const problem=decodeChallenge(r.code).error;
  foot('이 조건으로 도전',()=>{draft.hero=r.hero;openLedger('join',r.code)},true,!!problem)
 }
 rows.forEach((r,i)=>{
  const b=btn9(list,'',()=>showRow(i),'entry');
  const c=surface(32,32);c.drawImage(figure(r.hero,0,-1),0,0);b.append(c.canvas);
  el9(b,'span',roster[r.hero][0]+'　·　'+(r.won?'승리':'패배')+'\n'+r.code)
 });
 showRow(0)
}
