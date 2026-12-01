'use strict';

const roles = [
  { label: '공격', names: ['화염귀', '핏빛 사냥꾼', '심연 집행자', '재앙군주', '화염의 집행장'], color: '#ff7855', glyph: '▲', range: 2.5 },
  { label: '이동속도 감소', names: ['서리귀', '빙결 마녀', '혹한의 파수꾼', '백야의 마왕', '서리의 지배자'], color: '#76ddff', glyph: '✦', range: 2.7 },
  { label: '스턴', names: ['폭뢰귀', '쇄도의 악령', '뇌옥의 집행관', '천둥군주', '뇌옥의 우두머리'], color: '#efd471', glyph: 'ϟ', range: 2.35 },
  { label: '재화 수급', names: ['탐욕귀', '황금 악령', '금고의 지배자', '부의 대공', '황금의 총독'], color: '#a8e78a', glyph: '◆', range: 2.6 },
  { label: '버프·디버프', names: ['저주귀', '밤의 사제', '심연의 예언자', '검은 교황', '황혼의 대사제'], color: '#d49cff', glyph: '✧', range: 2.8 }
];
const sins = [
  {name:'분노의 아스란',role:0},
  {name:'나태의 니브',role:1},
  {name:'교만의 바알',role:2},
  {name:'탐욕의 마몬',role:3},
  {name:'색욕의 리리스',role:4},
  {name:'폭식의 벨제부브',role:3,materials:[[4,3],[3,0],[3,2],[2,4]],
    elite:{name:'끝없는 포식',power:[0,12]}},
  {name:'질투의 레비아탄',role:5}
];
const roleData=[...roles,{label:'올라운더',color:'#66e2c5',range:2.65}];
const families=[
  ...roles.map((role,index)=>({role:index,names:role.names})),
  {role:0,names:['불씨 임프','용암 발톱','용광로 사냥꾼','적철 기사','홍련 집행관']},
  {role:1,names:['안개귀','안개의 추적자','백무 수호자','결빙 기사','빙하의 사령관']},
  {role:2,names:['전류귀','번개의 망령','감전 사냥꾼','뇌광 기사','검은 뇌광']},
  {role:3,names:['주화 임프','황금 감시자','보물 약탈자','금고 관리인','황금 계약자']},
  {role:4,names:['주술 임프','혼령 사제','몽환의 무녀','심연의 주술사','꿈의 계약자']},
  {role:5,names:['균열귀','균열술사','공명 파수꾼','균열의 대행자','균열 지휘관']}
];
const forgedFives=['지옥 불꽃의 검','서리 심장의 기사','폭풍의 단죄자','황금 성역의 수호자','황혼의 예언자','균형의 심판자'];
const sixNames=['분노의 집행관','나태의 수호자','교만의 전령','탐욕의 집사','색욕의 사제','폭식의 포식자','질투의 망령'];
const specialLineages=[
  {base:'공허의 파편',recruitRole:4,result:'공허 군주 녹스',palette:['#c285fe','#483685','#e0ffe9','#96bfb3']},
  {base:'심연 추적자',recruitRole:0,result:'공허의 왕 오블리비온',palette:['#e78cd5','#5f306f','#ffe1fa','#b592b5']},
  {base:'망각의 사도',recruitRole:5,result:'망각의 여왕 모르가',palette:['#8de3ca','#335979','#effff1','#80a4c3']}
];
const specialIdentity=star=>star<=4?families.length:star===5?families.length+forgedFives.length:sins.length;
const rosterIds=star=>bundledDemonRoster[star-1] ?? [];
const regularRoster=Array.from({length:3},(_,i)=>rosterIds(i+1).filter(id=>id<families.length));
const specialSummonPool=regularRoster.flatMap((_,i)=>rosterIds(i+1).filter(id=>id>=families.length).map(id=>[i+1,id]));
const isSpecial=(star,identity)=>identity>=specialIdentity(star) && rosterIds(star).includes(identity);
const lineageIndex=(star,identity)=>identity-specialIdentity(star)+(star===7?1:0);
const lineageFor=(star,identity)=>specialLineages[lineageIndex(star,identity)];
const maxStar=7;
function roleFor(star,identity) {
  if(isSpecial(star,identity)) return star<=3?lineageFor(star,identity).recruitRole:0;
  if(star>=6) return sins[identity].role;
  return identity<families.length?families[identity].role:identity-families.length;
}
const sinCraftFamilies=[0,1,2,3,4,5,10];
const fifthRankPromotions={0:0,1:12,2:13,3:14,4:15,5:5,10:16};
const promotionIdentity=unit=>unit.star===4?fifthRankPromotions[unit.identity]:unit.identity;
function canPair(unit) {
  if(!unit || unit.locked || unit.star>=5 || !rosterIds(unit.star).includes(unit.identity)) return false;
  return rosterIds(unit.star+1).includes(promotionIdentity(unit));
}
function pairResult(unit) {
  return recipeTower(unit.star+1,promotionIdentity(unit));
}
const laneRows=[.30,3.13,6.98,9.81];
const [topLane,upperLane,lowerLane,bottomLane]=laneRows;
const points = [[.3,0],[.3,upperLane],[11.7,upperLane],[11.7,topLane],[7.85,topLane],
  [7.85,bottomLane],[11.65,bottomLane],[11.65,lowerLane],[.35,lowerLane],[.35,bottomLane],[4,bottomLane],[4,0]];
const segments = points.slice(1).map(([x,y], i) => {
  const [a,b] = points[i];
  return { a,b,x,y,length: Math.hypot(x-a,y-b) };
});
const pathLength = segments.reduce((sum, segment) => sum + segment.length, 0);
const maxRound=150;
const enemyHealthMultiplier=1.5;
const legacyDefeatsPerPoint=2;
const roundMinimum=40;
const minimumBossDuration=28;
const bossWaveSize=2;
const combatSoulDivisor=2;
const soulsPerKill=1;
const difficultyNames=['이지','노말','하드'];
const difficultyIndex=round=>Math.floor((round-1)/50);
const enemyTypes={
  normal:{label:'일반',hp:1,speed:1},
  swift:{label:'질주',hp:.63,speed:1.42},
  tank:{label:'중갑',hp:2.35,speed:.76},
  swarm:{label:'밀집',hp:.57,speed:1.03},
  mission:{label:'미션',hp:2.88,speed:1},
  boss:{label:'보스',hp:12,speed:.72}
};
const bossPatterns=[
  {label:'호위대',description:'중갑과 질주 적이 보스와 함께 등장'},
  {label:'광폭화',description:'체력이 절반 이하가 되면 보스 이동속도 +30%'},
  {label:'방벽',description:'체력이 절반 이하가 되면 최대 체력의 18%에 해당하는 보호막 생성'}
];
const stageRound=round=>(round-1)%50+1;
const marchSpeed=round=>2.30+(round-1)*.015;
const maxEnemySpeed=6.15;
function wavePlan(round) {
  const local=stageRound(round);
  const tier=difficultyIndex(round);
  const count=12+Math.floor(local/4)+tier*3;
  const boss=local%10===0;
  const entries=[];
  const add=(type,gap=.63)=>entries.push({type,gap:gap/2},{type,gap:gap/2});
  if(boss) {
    const pattern=(Math.floor(round/10)-1)%bossPatterns.length;
    const n=12+Math.floor(local/10)+tier*2;
    for(let i=0;i<n;i++) {
      if(i===Math.floor(n*.66)) add('boss',.88);
      const type=local===10&&tier===0?(i===0?'tank':i===4?'swift':'normal'):
        pattern===0?(i%2?'swift':'tank'):i%4===0?'tank':i%3===0?'swift':'normal';
      add(type,type==='swift'?.41:.63);
    }
    return {entries,pattern};
  }
  for(let i=0;i<count;i++) {
    let type='normal', gap=.63;
    if(local>=3 && (local===3 || local%5===1)) {type=i%3?'swift':'normal';gap=.53;}
    if(local>=6 && (local===6 || local%5===2)) {type=i%3===0?'tank':'normal';gap=.72;}
    if(local>=11 && local%5===3) {type='swarm';gap=i%5===4?1.05:.23;}
    if((local>=21 && local%5===4) || (local>=41 && local%5===0) || (tier>0 && local%5===4)) {
      type=i%5===0?'tank':i%3===0?'swift':'swarm';
      gap=type==='tank'?.70:.35;
    }
    add(type,gap);
  }
  if(round%7===0) for(const entry of entries.slice(-2)) entry.type='mission';
  return {entries,pattern:null};
}
const skills = {
  slow: { factor:.70, duration:1.2 },
  stun: { base:.20, perStar:.04, legacy:.03, duration:.46, bossDuration:.22 },
  income: { ticksPerSoul:8 },
  curse: { radius:2, allyMultiplier:1.14, enemyMultiplier:1.16, duration:1.6 }
};
const eliteSkills = [
  { name:'화염 폭발', radius:[.8,1.05], power:[.35,.50] },
  { name:'서리 전이', radius:[.85,1.2], power:[.75,1.2] },
  { name:'연쇄 번개', radius:[.85,1.25], power:[.50,.75] },
  { name:'현상금 징수', power:[4,8] },
  { name:'낙인 폭발', radius:[.8,1.15], power:[.22,.36] }
];
const allRounder={radius:.75,coefficient:.24,slow:.65,auraRadius:1.7,allyMultiplier:1.08};
const seventhSkill={threshold:.25,multiplier:1.30};
const allRounderRadius=unit=>allRounder.radius+.08*(combatRank(unit)-1);
const allRounderAura=unit=>allRounder.auraRadius+.10*Math.max(0,unit.star-4);
const allRounderDamage=unit=>allRounder.coefficient+.06*Math.max(0,unit.star-5);
const allRounderSlow=unit=>allRounder.slow+.12*Math.max(0,unit.star-5);
const allRounderBuff=unit=>allRounder.allyMultiplier+.02*Math.max(0,unit.star-5);
const voidElite={name:'공허 붕괴',radius:[.95,1.3],power:[.45,.65]};
const eliteSpec = unit => isSpecial(unit.star,unit.identity)?voidElite:
  (unit.star===7 && sins[unit.identity]?.elite) || eliteSkills[unit.role];
const elitePower = unit => eliteSpec(unit).power[Math.min(unit.star-4,1)]*
  (unit.star<=5?1:unit.role===1||unit.role===2?1+(unit.star-5)*.10:1+(unit.star-5)*.25);
const eliteRadius = unit => {
  const base=eliteSpec(unit).radius?.[Math.min(unit.star-4,1)];
  return base===undefined?undefined:base+Math.max(0,unit.star-5)*.15;
};
const eliteBonus = unit => unit.star>3 ? elitePower(unit) : 0;
const fireBossBonus = [.05,.05,.05,.08,.12,.17,.24];
const blockLayout = [
  [3,2], [3,2], [3,2],
  [3,3], [3,3], [3,3],
  [3,2], [3,2], [3,2]
];
const cellPitch=.93;
const plotHalfCell=.49;
// Lane centerlines define each plot's bounds, including the open outer edges.
const plotColumns=[
  [.30,4,7.85,11.70],
  [.325,4,7.85,11.675],
  [.35,4,7.85,11.65]
];
const blocks=blockLayout.map(([columns,rows],index)=>{
  const row=Math.floor(index/3), column=index%3;
  const horizontal=plotColumns[row];
  const centerX=(horizontal[column]+horizontal[column+1])/2;
  const centerY=(laneRows[row]+laneRows[row+1])/2;
  return {columns,rows,x:centerX-(columns-1)*cellPitch/2,y:centerY-(rows-1)*cellPitch/2};
});
const cells = [];
for (const [index,block] of blocks.entries()) {
  for (let row=0; row<block.rows; row++) for (let column=0; column<block.columns; column++) {
    cells.push({x:block.x+column*cellPitch,y:block.y+row*cellPitch,block:index+1});
  }
}
const $ = id => document.getElementById(id);
const ctx = $('board').getContext('2d');
const drawPrice = 20;
const summonBuckets=20000;
const specialSummonBuckets=100;
const regularBucketsPerPercent=(summonBuckets-specialSummonBuckets)/100;
const sellPercent = 65;
const roll = n => Math.floor(Math.random()*n);
const title = (identity,star) => {
  if(isSpecial(star,identity)) {
    const lineage=lineageFor(star,identity);
    return star<=3?lineage.base:lineage.result;
  }
  if(star===7) return sins[identity].name;
  if(star===6) return sixNames[identity];
  if(identity>=families.length) return forgedFives[identity-families.length];
  return families[identity].names[star-1];
};
const unitName = unit => title(unit.identity ?? unit.role,unit.star) + ' ' + unit.star + '성';
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const tower = (star,role=roll(5),identity=role) => ({star,role,identity,moved:false,cooldown:0,spent:0});
const recipeTower = (star,identity) => tower(star,roleFor(star,identity),identity);
const relicCatalog=[
  {name:'핏빛 인장',tier:'일반',effect:'공격 피해 +6%',color:'#e47b78',sprite:['..aaa..','.abba.','abbcba','abccba','abbba.','.aaa..']},
  {name:'탐욕의 주화',tier:'일반',effect:'처치 시 영혼 +⅛',color:'#ffcc64',sprite:['..aaa..','.abbba.','abacaba','abcacba','.abbba.','..aaa..']},
  {name:'서리 사슬',tier:'희귀',effect:'적 이동속도 −3.5%',color:'#8ddaff',sprite:['...aaa.','..ab.a.','..aa.a.','.ab.aa.','.a.ba..','.aaa...']},
  {name:'왕의 심장',tier:'전설',effect:'공격 피해 +18% · 처치 영혼 +⅛ · 적 이동속도 −7%',color:'#ffb962',sprite:['aa...aa','aba.aba','abbabba','.abcba.','..aba..','...a...']},
  {name:'파수꾼의 방패',tier:'일반',effect:'현재·최대 내구도 +2',color:'#b6c98b',sprite:['aaaaaaa','abbbbba','abbcbba','.abcba.','..aba..','...a...']},
  {name:'보스 사냥꾼의 송곳니',tier:'희귀',effect:'보스에게 주는 피해 +8%',color:'#f4dfc3',sprite:['...aaaa','..abbba','.abbca.','abbca..','abca...','aa.....']},
  {name:'잿빛 모래시계',tier:'희귀',effect:'공격 주기 −2.5%',color:'#c7a8ff',sprite:['aaaaaaa','.abbba.','..aca..','..aca..','.accba.','aaaaaaa']}
];
const relicLimit=4;
const relicRank=id=>game.relics[id];
const maxLife=()=>30+relicRank(4)*2;
let profile;
try { profile = JSON.parse(localStorage.getItem('ashen-citadel-profile')) || {}; } catch { profile = {}; }
profile = { essence:0, legacyDefeats:0, best:0, bestScore:0, wealth:0, frost:0, spark:0, choice:0, pulse:0, auto:false, sound:true,
  crafted:[], discovered:[], encounters:[], runs:[], ...profile };
function currentRosterKey(key) {
  const [star,identity]=key.split(':').map(Number);
  if(star===5 && identity>=0 && identity<9) return '7:'+identity;
  if(star===4 && identity===5) return '6:'+specialIdentity(6);
  if(star<=3 && identity>=5 && identity<8) return star+':'+(specialIdentity(star)+identity-5);
  return key;
}
if(profile.rosterVersion!==2) {
  profile.crafted=profile.crafted.map(currentRosterKey);
  profile.discovered=profile.discovered.map(currentRosterKey);
  profile.rosterVersion=2;
  save();
}
const crafted = new Set(profile.crafted);
const discovered=new Set(profile.discovered);
const encounters=new Set(profile.encounters);
const recipeKey = (star,role) => star+':'+role;
function save() { try { localStorage.setItem('ashen-citadel-profile',JSON.stringify(profile)); } catch {} }
let game;
let dirty = true;

function reset() {
  game = {
    round:1, phase:'ready', life:30, gold:80+profile.wealth*20, kills:0, missionKills:0,
    board:Array(cells.length).fill(null), reserve:[], nextSummonOrder:0, seen:[null,new Set(),new Set(),new Set()], passiveDone:new Set(),
    enemies:[], shots:[], relics:relicCatalog.map(()=>0), incomeTicks:0, soulRemainder:0,
    selected:null, pick:null, moving:false, travel:0, nextSpawn:0, spawned:0, count:0,
    mergeSource:null, mergeOverview:false, skillPreview:null,
    autoTime:7, speed:1, paused:false, enemyDeaths:[], bossDissolve:null, pendingBossDissolves:[], waveTime:0, waveBossKills:0, bossDefeated:false, bossRewarded:false,bossTime:null,bossKills:0,cleared:0,
    researchEarned:0, played:0, pulseUsed:false, runStarted:false,
    active:activeMissions.map(()=>({auto:false,armed:false,queued:false,alive:0,clears:0,wait:0})),
    expedition:{index:0,hp:eventChallenges[0].hp,unit:null,slot:null,wait:0,attack:null},
    tickets:[0,0,0,0,0,0],
    plan:wavePlan(1), text:'전장의 빈 발판을 선택한 뒤 랜덤 소환을 누르세요.'
  };
  $('speed').value = '1';
  mark();
}
function mark(text) { if (text) game.text=text; dirty=true; }
function odds() {
  if(game.round<=50) return [90,8,2];
  if(game.round<=100) return [80,17,3];
  return [70,25,5];
}
function recordAcquisition(unit) {
  const key=recipeKey(unit.star,unit.identity);
  if(!discovered.has(key)) {discovered.add(key);profile.discovered=[...discovered];save();}
  const seen=game.seen[unit.star];
  if(!seen || !regularRoster[unit.star-1].includes(unit.identity) || seen.has(unit.identity)) return;
  seen.add(unit.identity);
  if(unit.star===1 && seen.size===1) {game.gold+=20;awardTicket(1);}
  if(unit.star===1 && seen.size===5) game.gold+=40;
  if(seen.size===regularRoster[unit.star-1].length) {
    if(unit.star===1) game.gold+=80;
    awardTicket(unit.star);
    mark(unit.star+'성 정규 악마 전종 수집 · '+unit.star+'성 선택권 획득');
  }
}
const formationMissions=[
  {name:'화염과 서리',units:[[4,0],[3,1]],gold:41},
  {name:'황금 낙뢰',units:[[4,3],[3,2]],gold:41},
  {name:'균열과 예언',units:[[4,10],[3,4]],gold:49}
];
function checkFormations() {
  formationMissions.forEach(({name,units,gold},index)=>{
    if(game.passiveDone.has(index) || !units.every(([star,id])=>game.board.some(unit=>unit?.star===star&&unit.identity===id))) return;
    game.passiveDone.add(index);
    game.gold+=gold;
    mark(name+' 편성 완료 · 영혼 '+gold+' 획득');
  });
}
function addUnit(unit) {
  unit.summonOrder=game.nextSummonOrder++;
  game.reserve.push(unit);
  recordAcquisition(unit);
}
function awardTicket(star) {
  game.tickets[star]++;
  mark();
}
function recordEncounter(key) {
  if(encounters.has(key)) return;
  encounters.add(key);profile.encounters=[...encounters];save();mark();
}
function openTicket(star) {
  if(!canCombine() || !game.tickets[star]) return;
  const choices=star>=4?rosterIds(star):regularRoster[star-1];
  const content=document.createElement('div');
  content.className='ticket-picker';
  const grid=document.createElement('div');
  grid.className='ticket-grid';
  for(const identity of choices) {
    const unit=recipeTower(star,identity);
    const card=button(title(identity,star),()=>{
      if(!game.tickets[star]) return;
      game.tickets[star]--;
      game.runStarted=true;
      addUnit(unit);
      closeDialog();
      mark(star+'성 선택권으로 악마를 받았습니다.');
    });
    const name=document.createElement('span');
    name.textContent=card.textContent;
    const count=document.createElement('strong');
    count.textContent='보유 '+ownedUnitCount(star,identity)+'기';
    card.replaceChildren(unitPortrait(unit,54,61),name,count);
    grid.append(card);
  }
  content.append(grid,button('취소',closeDialog));
  showDialog(star+'성 선택권','받을 악마 한 기를 선택하세요.',content);
}
function canDraw() {
  return canCombine() && !game.moving && game.mergeSource===null &&
    game.selected!==game.expedition.slot && game.board[game.selected]===null && (game.reserve.length>0 || game.gold>=drawPrice);
}
function ownedUnitCount(star,identity) {
  const matches=unit=>unit?.star===star && unit.identity===identity;
  return game.board.filter(matches).length+game.reserve.filter(matches).length+Number(matches(game.expedition.unit));
}
function draw() {
  if (!canDraw()) return;
  game.mergeOverview=false;
  if (game.reserve.length) {
    placeReward(game.selected,rewardForPlacement());
    return;
  }
  let value=roll(summonBuckets);
  let unit;
  if(value>=summonBuckets-specialSummonBuckets) {
    unit=recipeTower(...specialSummonPool[roll(specialSummonPool.length)]);
  } else {
    const star=odds().findIndex(probability=>(value-=probability*regularBucketsPerPercent)<0)+1;
    const pool=regularRoster[star-1];
    unit=recipeTower(star,pool[roll(pool.length)]);
  }
  unit.spent=drawPrice;
  game.gold-=drawPrice;
  game.runStarted=true;
  unit.summonOrder=game.nextSummonOrder++;
  game.board[game.selected]=unit;
  game.pick=null;
  recordAcquisition(unit);
  mark(unitName(unit)+' 소환 완료');
  checkFormations();
}
function refund(unit) {
  return Math.floor(unit.spent*sellPercent/100);
}
function canSell(unit) {
  return Boolean(unit && unit.star<=5 && !unit.locked);
}
function sellTower(index) {
  const unit=game.board[index];
  if (game.phase!=='ready' || !canCombine() || !canSell(unit)) return;
  const amount=refund(unit);
  game.board[index]=null;
  game.mergeSource=null;
  game.gold+=amount;
  mark(unitName(unit)+' 판매 · 영혼 '+amount+' 회수');
}
function placeReward(index,unit) {
  const reserveIndex=game.reserve.indexOf(unit);
  if (!canCombine() || game.moving || game.mergeSource!==null ||
      index===game.expedition.slot || game.board[index]!==null || reserveIndex<0) return;
  game.board[index]=unit;
  game.runStarted=true;
  game.reserve.splice(reserveIndex,1);
  game.mergeOverview=false;
  game.selected=index;
  game.pick=null;
  game.mergeSource=null;
  mark(unitName(unit)+' 배치 완료');
  checkFormations();
}
function canReposition(unit) {
  return Boolean(unit && unit.star>=4 && (unit.star>=6 || !unit.moved));
}
function chooseCell(index) {
  if (!canCombine()) return;
  if(index===game.expedition.slot) {mark('파견한 악마가 돌아올 자리입니다. G로 복귀시킬 수 있습니다.');return;}
  const target=game.board[index];
  if (game.mergeSource!==null) {
    const source=game.board[game.mergeSource];
    if (index===game.mergeSource) { game.mergeSource=null; mark('합성 선택을 취소했습니다.'); return; }
    if (!isPairMatch(source,target)) {
      mark(unitName(source)+'와 같은 악마를 선택하세요.');
      return;
    }
    combine([game.mergeSource,index],pairResult(source));
    return;
  }
  if (game.moving) {
    const source=game.selected, unit=game.board[source];
    if (index===source) { game.moving=false; mark(); return; }
    if (game.phase!=='ready' || !canReposition(unit) || (target?.star>=4 && !canReposition(target))) {
      mark('이동 기회가 남은 타워를 선택하세요.');
      return;
    }
    game.board[index]=unit;
    game.board[source]=target;
    if(unit.star<6) unit.moved=true;
    if(target?.star>=4 && target.star<6) target.moved=true;
    game.selected=index;
    game.moving=false;
    mark(target?'두 타워의 자리를 바꿨습니다.':'타워를 이동했습니다.');
    return;
  }
  if (!target && game.pick) {
    placeReward(index,game.pick);
    return;
  }
  game.selected=index;
  game.mergeOverview=false;
  mark();
}
function requirements(star,identity) {
  if(isSpecial(star,identity)) {
    if(star===6) return [[5,fifthRankPromotions[4]],[4,0]];
    return lineageIndex(star,identity)===1
      ?[[6,0],[5,fifthRankPromotions[2]],[4,0]]
      :[[6,6],[5,fifthRankPromotions[10]],[4,4]];
  }
  const family=sinCraftFamilies[identity];
  const fifthRank=[5,fifthRankPromotions[family]];
  if(star===6) return [fifthRank,[4,identity===5?3:family]];
  return [[6,identity],fifthRank,[4,family]];
}
function recipeSlots(star,identity,inventory=game.board,ordered) {
  return requirements(star,identity).map(([tier,type])=>{
    const matches=unit=>unit?.star===tier && unit.identity===type && !unit.locked;
    return ordered?(ordered.find(index=>matches(inventory[index])) ?? -1):inventory.findIndex(matches);
  });
}
function canCraftUnit(star,identity) {
  return rosterIds(star).includes(identity) && (star<6 || ownedUnitCount(star,identity)===0);
}
function recipeMatch(star,role) {
  if(star<6 || !canCraftUnit(star,role)) return null;
  const slots=recipeSlots(star,role);
  return slots.includes(-1)?null:slots;
}
function canCombine() {
  return $('home').hidden && ['ready','wave'].includes(game.phase) && !game.bossDissolve && !game.paused && !modalOpen();
}
function isPairMatch(source,target) {
  return Boolean(canPair(source) && canPair(target) && source.star===target.star && source.identity===target.identity);
}
function mergeOverviewSlots() {
  const slots=new Set();
  game.board.forEach((unit,i)=>{
    if(canPair(unit) && game.board.some((other,j)=>i!==j && isPairMatch(unit,other))) slots.add(i);
  });
  for(const [star,entries] of recipeButtons) entries.forEach((_,identity)=>{
    if(!recipeMatch(star,identity)) return;
    const materials=requirements(star,identity);
    game.board.forEach((unit,index)=>{
      if(unit && !unit.locked && materials.some(([tier,id])=>
        unit.identity===id && unit.star===tier)) slots.add(index);
    });
  });
  return slots;
}
function compareSummonSlots(a,b) {
  const first=game.board[a]?.summonOrder ?? Number.MAX_SAFE_INTEGER;
  const second=game.board[b]?.summonOrder ?? Number.MAX_SAFE_INTEGER;
  return first-second || a-b;
}
function nextAutomaticMerge() {
  const ordered=game.board.flatMap((unit,index)=>unit && !unit.locked?[index]:[]).sort(compareSummonSlots);
  // Use available higher-rank recipes before a pair can spend shared materials.
  for(const star of [7,6]) for(const identity of rosterIds(star)) {
    if(!canCraftUnit(star,identity)) continue;
    const slots=recipeSlots(star,identity,game.board,ordered);
    if(!slots.includes(-1)) return {slots,unit:recipeTower(star,identity)};
  }
  const firstByType=new Map();
  for(const index of ordered) {
    const unit=game.board[index];
    if(!canPair(unit)) continue;
    const key=recipeKey(unit.star,unit.identity);
    if(firstByType.has(key)) return {slots:[firstByType.get(key),index],unit:pairResult(unit)};
    firstByType.set(key,index);
  }
  return null;
}
function autoMergeAll() {
  if(!game.mergeOverview || !canCombine()) return;
  let count=0;
  for(let next=nextAutomaticMerge();next;next=nextAutomaticMerge()) {
    const {slots,unit}=next;
    const anchor=slots.reduce((earliest,i)=>compareSummonSlots(i,earliest)<0?i:earliest);
    if(!combine(slots,unit,anchor)) break;
    count++;
  }
  game.selected=null;
  game.mergeOverview=false;
  mark(count?'전체 자동 합성 · '+count+'회 완료':'현재 조합 가능한 악마가 없습니다.');
}
function selectMerge() {
  if(!canCombine()) return;
  if(game.mergeSource!==null || game.mergeOverview) {
    game.mergeSource=null;
    game.mergeOverview=false;
    mark('합성 표시를 취소했습니다.');
    return;
  }
  const selected=game.board[game.selected];
  if(!selected) {
    if(!mergeOverviewSlots().size) {mark('현재 조합 가능한 악마가 없습니다.');return;}
    game.mergeOverview=true;
    game.moving=false;
    game.pick=null;
    mark('조합에 사용할 수 있는 악마를 표시했습니다.');
    return;
  }
  if(!canPair(selected)) return;
  if(!game.board.some((unit,index)=>index!==game.selected && isPairMatch(selected,unit))) {
    mark(unitName(selected)+'가 한 기 더 필요합니다.');
    return;
  }
  game.mergeSource=game.selected;
  game.moving=false;
  game.pick=null;
  mark(unitName(selected)+'와 같은 두 번째 악마를 클릭하세요.');
}
function combine(indices, unit,anchor) {
  if (!canCombine() || !indices?.length || !canCraftUnit(unit.star,unit.identity) ||
      indices.some(index=>!game.board[index] || game.board[index].locked)) return;
  const slot=anchor ?? (indices.includes(game.selected)?game.selected:indices[0]);
  const orders=indices.flatMap(index=>game.board[index].summonOrder ?? []);
  unit.summonOrder=orders.length?Math.min(...orders):game.nextSummonOrder++;
  unit.spent=indices.reduce((sum,index)=>sum+game.board[index].spent,0);
  for (const index of indices) game.board[index]=null;
  game.board[slot]=unit;
  recordAcquisition(unit);
  const key=recipeKey(unit.star,unit.identity);
  if (!crafted.has(key)) {
    crafted.add(key);
    profile.crafted=[...crafted];
    save();
  }
  if (unit.star>=4) {
    const duration=unit.star>=5?1.05:.78;
    game.shots.push({to:cells[slot],effect:'craft',star:unit.star,time:duration,duration});
  }
  game.selected=slot;
  game.pick=null;
  game.moving=false;
  game.mergeSource=null;
  game.mergeOverview=false;
  mark(unitName(unit)+' 합성 완료');
  checkFormations();
  return true;
}
const combatRank=unit=>unit.star<3 && isSpecial(unit.star,unit.identity)?3:unit.star;
function dps(unit) {
  const attack=[7,20,43,98,185,340,590];
  const support=[4.4,10.5,19,47,94,175,300];
  const balanced=[5.5,14,28,65,130,230,390];
  const base=(unit.role===0?attack:unit.role===5?balanced:support)[combatRank(unit)-1];
  return unit.star===5 && unit.identity>=families.length?Math.round(base*1.16):base;
}
const attackRange = unit => roleData[unit.role].range+.18*(combatRank(unit)-1);
const attackInterval = unit => unit.role===2?1.15:.8;
const stunChance = unit => skills.stun.base+combatRank(unit)*skills.stun.perStar+profile.spark*skills.stun.legacy;
const incomeBonus = unit => Math.ceil(combatRank(unit)/2);

let audio;
let nextSound = 0;
const tones = [
  ['triangle',220,85], ['sine',720,420], ['square',335,125],
  ['triangle',660,920], ['sine',390,175], ['triangle',480,300]
];
function activateAudio() {
  if (!profile.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state==='suspended') audio.resume().catch(()=>{});
}
function playAttack(role) {
  if (!profile.sound || audio?.state!=='running') return;
  const time=audio.currentTime;
  if (time<nextSound) return;
  nextSound=time+.055;
  const [shape,start,end]=tones[role];
  const oscillator=audio.createOscillator();
  const volume=audio.createGain();
  oscillator.type=shape;
  oscillator.frequency.setValueAtTime(start,time);
  oscillator.frequency.exponentialRampToValueAtTime(end,time+.07);
  volume.gain.setValueAtTime(.0001,time);
  volume.gain.exponentialRampToValueAtTime(shape==='square'?.022:.045,time+.008);
  volume.gain.exponentialRampToValueAtTime(.0001,time+.09);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(time);
  oscillator.stop(time+.095);
}
function position(progress) {
  for (const segment of segments) {
    if (progress<=segment.length) {
      const fraction=progress/segment.length;
      return {x:segment.a+(segment.x-segment.a)*fraction,y:segment.b+(segment.y-segment.b)*fraction};
    }
    progress-=segment.length;
  }
  return {x:4,y:0};
}
function showDialog(titleText, description, choices, locked=false) {
  $('dialogTitle').textContent=titleText;
  const body=$('dialogBody');
  body.replaceChildren();
  const p=document.createElement('p');
  p.textContent=description;
  body.append(p);
  if(choices instanceof HTMLElement) body.append(choices);
  else for(const [label,action,disabled] of choices) body.append(button(label,action,disabled));
  $('dialog').oncancel=event => { if (locked) event.preventDefault(); };
  if (!$('dialog').open) $('dialog').showModal();
}
function restoreCodex() {
  const anchor=$('codexAnchor'), content=$('codexContent');
  if(content && content.parentElement!==anchor) anchor.append(content);
}
function modalOpen() { return $('dialog').open || $('settingsDialog').open; }
function closeDialog() { restoreCodex(); $('dialog').close(); mark(); }
function scoreRun() {
  return game.cleared*100+game.kills*5+game.bossKills*250+game.life*10;
}
function recordScore() {
  const score=scoreRun();
  profile.bestScore=Math.max(profile.bestScore,score);
  save();
  return score.toLocaleString('ko-KR');
}
function formatPlayTime(seconds) {
  const time=Math.floor(seconds);
  const units=[Math.floor(time/3600),Math.floor(time/60)%60,time%60];
  return units.map(unit=>String(unit).padStart(2,'0')).join(':');
}
function showRecords() {
  showDialog('플레이 기록','최근 20판 · 정지와 보상 선택 시간을 제외한 실제 플레이 시간입니다.',[['닫기',closeDialog]]);
  const body=$('dialogBody'), list=document.createElement('ol');
  for(const entry of profile.runs) {
    const item=document.createElement('li');
    item.textContent=(entry.result==='clear'?'승리':'패배')+' · '+entry.round+'라운드 · '+entry.score.toLocaleString('ko-KR')+
      '점 · '+formatPlayTime(entry.seconds);
    list.append(item);
  }
  if(!list.children.length) list.textContent='저장된 완료 기록이 없습니다.';
  body.insertBefore(list,body.lastElementChild);
}
function endRun(result) {
  if(game.phase==='over') return;
  game.phase='over';
  profile.runs.unshift({result,round:game.round,score:scoreRun(),seconds:Math.floor(game.played)});
  profile.runs=profile.runs.slice(0,20);
  const score=recordScore();
  mark(result==='clear'?'하드 150라운드까지 클리어했습니다.':result==='timeout'?'최종 보스 제한시간을 넘겼습니다.':'성채 내구도가 소진되었습니다.');
  const counts=[5,6,7].map(star=>star+'성 '+game.board.filter(unit=>unit?.star===star).length+'기').join(' · ');
  showDialog(result==='clear'?'성채 방어 성공':'도전 종료',
    '플레이 시간 '+formatPlayTime(game.played)+' · 점수 '+score+'점 · 완료 '+game.cleared+'라운드 · '+counts+
      ' · 이번 판 계승 포인트 +'+game.researchEarned,
    [['새 게임',beginGame],['계승',legacy],['타이틀',()=>{closeDialog();showHome(true);reset();}]],true);
}
const researchLimit=6;
const researchBranches=[
  {key:'wealth',name:'영혼',levels:['시작 영혼 +20','시작 영혼 +40','시작 영혼 +60']},
  {key:'frost',name:'서리',levels:['적 이동속도 −3%','적 이동속도 −6%','적 이동속도 −9%']},
  {key:'spark',name:'벼락',levels:['기절 확률 +3%p','기절 확률 +6%p','기절 확률 +9%p']},
  {key:'choice',name:'소환',levels:['보스 선택권을 3성으로 강화']},
  {key:'pulse',name:'전투 스킬',levels:['공허 파동 · 웨이브당 1회, 적 전체 2.5초 둔화']}
];
const researchCost=level=>level*2;
function researchedCount() {
  return researchBranches.reduce((sum,{key})=>sum+profile[key],0);
}
function canResearch() {
  return game.phase==='over' || !game.runStarted;
}
function legacy() {
  const count=researchedCount();
  showDialog('계승 연구','계승 포인트 '+profile.essence+' · 보스 격파 진행 '+profile.legacyDefeats+'/'+legacyDefeatsPerPoint+' · 연구 '+count+'/'+researchLimit+
    ' · 최고 '+profile.best+'라운드 / '+profile.bestScore.toLocaleString('ko-KR')+'점'+
    (count>researchLimit?' · 기존 연구가 새 한도를 초과했습니다. 초기화 후 재분배하세요.':
      canResearch()?'':' · 새 게임 시작 전이나 종료 후에 변경할 수 있습니다.'),[],true);
  const body=$('dialogBody'), tree=document.createElement('div');
  tree.className='research-tree';
  const root=document.createElement('strong');
  root.className='research-root';
  root.textContent='잿빛성체';
  tree.append(root);
  const branches=document.createElement('div');
  branches.className='research-branches';
  for(const {key,name,levels} of researchBranches) {
    const branch=document.createElement('section');
    branch.className='research-branch';
    const heading=document.createElement('h3');
    heading.textContent=name;
    branch.append(heading);
    levels.forEach((label,i)=>{
      const level=i+1, cost=researchCost(level), learned=profile[key]>=level;
      const node=button(label+' · '+(learned?'완료':cost+' 포인트'),()=>{
        if(!canResearch() || profile[key]!==i || researchedCount()>=researchLimit || profile.essence<cost) return;
        profile.essence-=cost;profile[key]++;
        if (key==='wealth' && game.phase!=='over') game.gold+=20;
        save();mark();legacy();
      },!canResearch() || profile[key]!==i || count>=researchLimit || profile.essence<cost,learned);
      node.className='research-node'+(learned?' learned':'');
      branch.append(node);
    });
    branches.append(branch);
  }
  tree.append(branches);
  body.append(tree);
  body.append(button('연구 초기화',()=>{
    showDialog('연구 초기화','배운 연구를 모두 해제하고 사용한 포인트를 전액 돌려받습니다.',[
      ['초기화 후 재분배',()=>{
        if(!canResearch()) return;
        if(game.phase!=='over') game.gold-=profile.wealth*20;
        for(const {key} of researchBranches) {
          for(let level=1;level<=profile[key];level++) profile.essence+=researchCost(level);
          profile[key]=0;
        }
        save();mark();legacy();
      }],['취소',legacy]
    ],true);
  },!canResearch() || count===0));
  body.append(button(game.phase==='over'?'새 게임':'닫기',game.phase==='over'?beginGame:closeDialog));
}
function startWave() {
  if (game.phase!=='ready' || game.paused || modalOpen()) return;
  game.plan=wavePlan(game.round);
  game.phase='wave';
  game.runStarted=true;
  game.spawned=0;
  game.waveTime=0;
  game.waveBossKills=0;
  game.bossDefeated=false;
  game.bossRewarded=false;
  game.bossTime=null;
  game.pulseUsed=false;
  game.count=game.plan.entries.length;
  game.nextSpawn=0;
  game.moving=false;
  mark(game.plan.pattern!==null?'보스 웨이브 시작':'웨이브 시작');
}
function useResearchSkill() {
  if(!canCombine() || game.phase!=='wave' || !profile.pulse || game.pulseUsed || !game.enemies.length) return;
  game.pulseUsed=true;
  for(const enemy of game.enemies) enemy.slow=Math.max(enemy.slow,2.5);
  mark('공허 파동 · 전장의 적을 2.5초간 둔화');
}
function toggleWave() {
  if(game.bossDissolve || modalOpen()) return;
  if (game.phase==='wave') {
    game.paused=!game.paused;
    mark(game.paused?'웨이브를 정지했습니다.':'웨이브를 이어서 진행합니다.');
  } else startWave();
}
function advanceRound(round) {
  game.round++;
  game.phase='ready';
  game.plan=wavePlan(game.round);
  game.autoTime=7;
  addCombatSouls(8+Math.floor(round*.11));
  mark(round+'라운드 종료 · 완료 보상을 받았습니다.');
  if (round%10===0 && game.bossDefeated) {
    mark(round+'라운드 종료 · '+bossTicketTier(round)+'성 선택권을 받았습니다.');
  }
}
function addCombatSouls(amount) {
  game.soulRemainder+=amount;
  const souls=Math.floor(game.soulRemainder/combatSoulDivisor);
  game.gold+=souls;
  game.soulRemainder%=combatSoulDivisor;
  return souls;
}
const bossTicketTier=round=>profile.choice || round>=50?3:round>=20?2:1;
const missionTicketTier=round=>round>=75?3:round>=25?2:1;
const activeMissions=[
  {name:'잿더미의 추적자',unlock:1,cooldown:20,gold:8,type:'swift',hp:78},
  {name:'철벽의 징수관',unlock:10,cooldown:30,gold:12,type:'tank',hp:186},
  {name:'도망친 악령',unlock:20,cooldown:40,gold:15,type:'swift',hp:300},
  {name:'피의 파수꾼',unlock:35,cooldown:50,gold:19,type:'tank',hp:468},
  {name:'노말의 사형수',unlock:50,cooldown:60,gold:23,type:'tank',hp:648},
  {name:'허공의 추격자',unlock:70,cooldown:70,gold:28,type:'swift',hp:828},
  {name:'하드의 감시자',unlock:100,cooldown:80,gold:36,type:'tank',hp:1128}
];
function canStartMission(state) {
  return !state.alive && !state.queued && state.wait<=0;
}
function canUseMission(index) {
  const state=game.active[index];
  return canCombine() && game.round>=activeMissions[index].unlock &&
    (state.auto || state.armed && state.clears>0 || canStartMission(state));
}
function useMission(index) {
  if(!canUseMission(index)) return;
  const mission=activeMissions[index], state=game.active[index];
  if(state.auto) {
    state.auto=false;
    state.armed=false;
    mark(mission.name+' · 자동 정지');
  } else if(state.armed && state.clears>0) {
    state.auto=true;
    mark(mission.name+' · 자동 진행 활성화');
  } else {
    state.armed=true;
    if(game.phase==='wave') spawnMission(index);
    else {
      state.queued=true;
      mark(mission.name+' · 다음 웨이브 소환 예약');
    }
  }
}

const eventChallenges=[
  {name:'봉인의 감시자',round:1,hp:1040,gold:28},
  {name:'절벽의 사형수',round:20,hp:5200,gold:49},
  {name:'망자의 수문장',round:40,hp:14000,gold:68},
  {name:'붉은 감옥의 주인',round:65,hp:33000,gold:90},
  {name:'망각의 거인',round:95,hp:64000,gold:112},
  {name:'심연의 옥좌',round:125,hp:110000,gold:139}
].map(boss=>({...boss,hp:boss.hp*enemyHealthMultiplier}));
function activeExpeditionBoss() {
  const boss=eventChallenges[game.expedition.index];
  return boss && game.round>=boss.round?boss:null;
}
function sendExpedition() {
  const zone=game.expedition, boss=activeExpeditionBoss();
  const unit=game.board[game.selected];
  if(!canCombine() || zone.unit || !boss || !unit) return;
  zone.slot=game.selected;zone.unit=unit;zone.wait=0;zone.attack=null;
  game.board[zone.slot]=null;
  game.mergeSource=null;game.mergeOverview=false;game.moving=false;
  mark(unitName(unit)+' · 특수 보스 구역으로 파견');
}
function recallExpedition() {
  const zone=game.expedition;
  if(!canCombine() || !zone.unit) return;
  game.board[zone.slot]=zone.unit;
  game.selected=zone.slot;
  zone.slot=null;zone.unit=null;zone.attack=null;
  checkFormations();mark('파견 악마가 원래 발판으로 돌아왔습니다.');
}
function stepExpedition(dt) {
  const zone=game.expedition, boss=activeExpeditionBoss(), unit=zone.unit;
  if(game.phase!=='wave' || !unit || !boss) return;
  recordEncounter('event:'+zone.index);
  zone.wait-=dt;
  if(zone.wait>0) return;
  const interval=attackInterval(unit);
  zone.wait+=interval*(1-relicRank(6)*.025);
  const damage=dps(unit)*interval*(1+relicRank(0)*.06+relicRank(3)*.18)*(1+relicRank(5)*.08)*
    (unit.role===0?1+fireBossBonus[combatRank(unit)-1]:1);
  const duration=.28+unit.star*.035;
  zone.attack={motion:nextDemonAttackMotion(unit),role:unit.role,star:unit.star,effect:unit.role===1?'frost':unit.role===4?'curse':'hit',
    time:duration,duration};
  zone.hp=Math.max(0,zone.hp-damage);
  if(zone.hp===0) {
    const souls=addCombatSouls(boss.gold);
    const legacyReward=recordLegacyDefeat();
    zone.index++;
    zone.hp=eventChallenges[zone.index]?.hp ?? 0;
    zone.attack=null;
    zone.wait=0;
    mark(boss.name+' 격파 · 영혼 '+souls+' 획득 · '+legacyReward);
  } else mark();
}
function spawnMission(index) {
  const mission=activeMissions[index], state=game.active[index];
  const hp=(mission.hp+Math.max(0,game.round-mission.unlock)*3.6)*enemyHealthMultiplier*1.5;
  game.enemies.push({...position(0),progress:0,hp,max:hp,type:mission.type,challenge:index,slow:0,stun:0,curse:0,shield:0});
  state.queued=false;
  state.alive=1;
  state.wait=mission.cooldown;
  recordEncounter('quest:'+index);
  mark(mission.name+' 소환');
}
function updateMissions(dt) {
  const waveActive=game.phase==='wave' && (game.spawned<game.count || game.enemies.some(enemy=>enemy.challenge===undefined));
  game.active.forEach((state,index)=>{
    if(state.wait>0) {
      const previous=Math.ceil(state.wait);
      state.wait=Math.max(0,state.wait-dt);
      if(previous!==Math.ceil(state.wait)) mark();
    }
    if(waveActive && !state.alive && state.wait<=0 && (state.queued || state.auto)) spawnMission(index);
  });
}
function completeWave() {
  const round=game.round;
  if(game.bossDissolve || game.phase==='relic' || game.cleared>=round) return;
  game.cleared=round;
  if(game.bossDefeated && round%10===0) grantBossRewards();
  profile.best=Math.max(profile.best,round);
  save();
  if(round%10===0) {
    offerRelics(round,()=>finishWave(round));
    return;
  }
  finishWave(round);
}
function grantBossRewards() {
  if(game.bossRewarded) return;
  game.bossRewarded=true;
  awardTicket(bossTicketTier(game.round));
  mark('라운드 보스 격파 · '+recordLegacyDefeat());
}
function recordLegacyDefeat() {
  profile.legacyDefeats++;
  if(profile.legacyDefeats<legacyDefeatsPerPoint) {
    save();
    return '계승 포인트 진행 '+profile.legacyDefeats+'/'+legacyDefeatsPerPoint;
  }
  profile.legacyDefeats=0;
  profile.essence++;
  game.researchEarned++;
  save();
  return '계승 포인트 1 획득';
}
function finishWave(round) {
  if (round%50===0 && game.bossDefeated) {
    if(round===maxRound) {endRun('clear');return;}
    recordScore();
    advanceRound(round);
    mark(difficultyNames[difficultyIndex(round)]+' 구간 클리어 · 다음 라운드 준비');
  } else {
    advanceRound(round);
  }
}
function bossTimedOut() {
  const round=game.round;
  game.bossTime=null;
  for(const state of game.active) state.alive=0;
  game.enemies=[];
  offerRelics(round,()=>{
    if(round===maxRound) {endRun('timeout');return;}
    game.round++;
    game.phase='ready';
    startWave();
    mark(round+'라운드 보스 제한시간 초과 · 다음 웨이브 시작');
  });
}
function relicCard(id,ownership) {
  const relic=relicCatalog[id];
  const card=document.createElement('span');
  card.className='relic-card';
  const icon=document.createElement('canvas');
  icon.width=36;icon.height=36;icon.setAttribute('aria-hidden','true');
  drawPixels(icon.getContext('2d'),relic.sprite,{a:relic.color,b:'#443956',c:'#fff4df'},5,6,4);
  const description=document.createElement('span');
  const title=document.createElement('strong');
  title.textContent=relic.name+' · '+relic.tier;
  const effect=document.createElement('small');
  effect.textContent=relic.effect;
  description.append(title,effect);
  if(ownership!==undefined) {
    const status=document.createElement('small');
    status.className='relic-ownership';
    status.textContent=ownership>0?'현재 보유 ×'+ownership:'미보유';
    description.append(status);
  }
  card.append(icon,description);
  return card;
}
function offerRelics(round,finish) {
  game.phase='relic';
  const candidates=relicCatalog.flatMap((relic,id)=>id===3 || relicRank(id)>=relicLimit?[]:[{
    id,weight:relic.tier==='희귀'?6:10,value:relic.tier==='희귀'?'gold':'silver'
  }]);
  const tier=difficultyIndex(round);
  for(const [base,weight,value] of [[15,14,'bronze'],[30,9,'silver'],[49,5,'gold']]) {
    const gold=base+tier*7;
    candidates.push({gold,weight,value,label:'영혼 '+Math.floor((gold+game.soulRemainder)/combatSoulDivisor),effect:'즉시 지급'});
  }
  if(round>=20) {
    candidates.push(
      {star:4,weight:6,value:'gold',label:'4성 악마 선택권',effect:'원하는 4성 악마 한 기 선택'},
      {star:5,weight:5,value:'gold',label:'5성 악마 선택권',effect:'원하는 5성 악마 한 기 선택'}
    );
  }
  for(const [star,weight,value] of [[1,10,'bronze'],[2,7,'silver'],[3,4,'gold']]) {
    candidates.push({star,weight,value,label:star+'성 선택권',effect:'원하는 정규 악마 한 기 선택'});
  }
  const offered=Array.from({length:3},()=>{
    let pick=roll(candidates.reduce((sum,reward)=>sum+reward.weight,0));
    const index=candidates.findIndex(reward=>(pick-=reward.weight)<0);
    return candidates.splice(index,1)[0];
  });
  showDialog(round+'라운드 보스 보상','세 가지 중 하나를 선택하세요. 유물 효과는 최대 '+relicLimit+'단계까지 누적됩니다.',[],true);
  const cards=document.createElement('div');
  cards.className='relic-choices';
  for(const reward of offered) {
    const choice=button('',()=>{
      if(game.phase!=='relic') return;
      if(reward.id!==undefined) {
        game.relics[reward.id]++;
        if(reward.id===4) game.life+=2;
      } else if(reward.star) awardTicket(reward.star);
      else addCombatSouls(reward.gold);
      closeDialog();
      finish();
    });
    choice.className='reward-choice '+reward.value;
    choice.dataset.reward=reward.id!==undefined?'relic':reward.star?'ticket':'gold';
    const grade=document.createElement('small');
    grade.className='reward-grade';
    grade.textContent={gold:'금',silver:'은',bronze:'동'}[reward.value]+' 등급';
    choice.append(grade);
    if(reward.id!==undefined) choice.append(relicCard(reward.id));
    else {
      const card=document.createElement('span');
      card.className='relic-card';
      const icon=document.createElement('span');
      icon.className='reward-symbol';icon.textContent=reward.star?'▤':'◆';
      const detail=document.createElement('span');
      const label=document.createElement('strong'), effect=document.createElement('small');
      label.textContent=reward.label;effect.textContent=reward.effect;
      detail.append(label,effect);card.append(icon,detail);choice.append(card);
    }
    cards.append(choice);
  }
  $('dialogBody').append(cards);
  mark(round+'라운드 · 보상 하나를 선택하세요.');
}
function spawn() {
  const round=game.round;
  const entry=game.plan.entries[game.spawned];
  const threat=Math.min(round,50)+Math.max(0,round-50)*.38;
  const boss=entry.type==='boss', mission=entry.type==='mission';
  if(boss && game.bossTime===null) {game.bossTime=Math.max(minimumBossDuration,roundMinimum-game.waveTime);mark();}
  const tier=difficultyIndex(round);
  const durability=[.85,1.12,1.36][tier];
  const bossAdjustment=boss?(round===maxRound?.82:[.78,1.10,1.06][tier]):1;
  const hp=(12+threat*1.7+threat*threat*.19)*enemyTypes[entry.type].hp*durability*bossAdjustment*enemyHealthMultiplier*(mission?1.5:1);
  game.enemies.push({...position(0),hp,max:hp,boss,mission,type:entry.type,pattern:boss?game.plan.pattern:null,
    progress:0,stun:0,slow:0,curse:0,shield:0,patternTriggered:false});
  recordEncounter(boss?'boss:'+game.plan.pattern:entry.type);
  game.nextSpawn+=entry.gap;
  game.spawned++;
}
function enemySpeed(enemy,round) {
  const speed=marchSpeed(round)*enemyTypes[enemy.type].speed*(enemy.pattern===1&&enemy.patternTriggered?1.30:1);
  return Math.min(maxEnemySpeed,speed)*(enemy.slow>0?skills.slow.factor:1)*(1-profile.frost*.03)*
    (1-relicRank(2)*.035-relicRank(3)*.07);
}
function hitEnemy(enemy,damage) {
  const absorbed=Math.min(enemy.shield,damage);
  enemy.shield-=absorbed;
  enemy.hp-=damage-absorbed;
}
function step(dt) {
  if (!$('home').hidden || game.paused || game.bossDissolve || modalOpen()) return;
  if(['ready','wave'].includes(game.phase)) {updateMissions(dt);stepExpedition(dt);}
  if (game.phase==='ready') {
    if (profile.auto) {
      game.autoTime-=dt;
      if (game.autoTime<=0) startWave();
    }
    return;
  }
  if (game.phase!=='wave') return;
  const remaining=Math.ceil(roundMinimum-game.waveTime);
  game.waveTime+=dt;
  if(remaining>0 && remaining!==Math.ceil(roundMinimum-game.waveTime)) mark();
  if(game.bossTime!==null) {
    const previous=Math.ceil(game.bossTime);
    game.bossTime=Math.max(0,game.bossTime-dt);
    if(previous!==Math.ceil(game.bossTime)) mark();
    if(game.bossTime===0) {bossTimedOut();return;}
  }
  game.nextSpawn-=dt;
  if (game.spawned<game.count && game.nextSpawn<=0) spawn();
  const live=game.board.flatMap((unit,i)=>unit?[{unit,cell:cells[i]}]:[]);
  const damageBoost=1+relicRank(0)*.06+relicRank(3)*.18;
  const attackPace=1-relicRank(6)*.025;
  for (const {unit,cell} of live) {
    unit.cooldown=Math.max(0,unit.cooldown-dt);
    if (unit.cooldown>0) continue;
    const range=attackRange(unit);
    let target;
    for(const enemy of game.enemies) {
      if(enemy.hp>0 && distance(enemy,cell)<=range && (!target || enemy.progress>target.progress)) target=enemy;
    }
    if (!target) continue;
    const interval=attackInterval(unit);
    unit.cooldown=interval*attackPace;
    const support=live.reduce((multiplier,other)=>{
      if(other.unit===unit) return multiplier;
      if(other.unit.role===4 && distance(cell,other.cell)<skills.curse.radius) return Math.max(multiplier,skills.curse.allyMultiplier);
      if(other.unit.role===5 && other.unit.star>=4 && distance(cell,other.cell)<allRounderAura(other.unit)) return Math.max(multiplier,allRounderBuff(other.unit));
      return multiplier;
    },1);
    const curseActive=target.curse>0;
    const bossBonus=target.boss?(1+relicRank(5)*.08)*(unit.role===0?1+fireBossBonus[combatRank(unit)-1]:1):1;
    const executed=unit.star===7 && target.hp<=target.max*seventhSkill.threshold;
    const execute=executed?seventhSkill.multiplier:1;
    const damage=dps(unit)*interval*damageBoost*support*(curseActive?skills.curse.enemyMultiplier:1)*bossBonus*execute;
    hitEnemy(target,damage);
    let effect='hit';
    let burstRadius;
    if (unit.role===1) { target.slow=Math.max(target.slow,skills.slow.duration); effect='frost'; }
    if (unit.role===2 && Math.random()<stunChance(unit)) {
      target.stun=Math.max(target.stun,target.boss?skills.stun.bossDuration:skills.stun.duration);
      effect='stun';
    }
    if (unit.role===4) { target.curse=skills.curse.duration; effect='curse'; }
    if(unit.role===5) {
      burstRadius=allRounderRadius(unit);
      target.slow=Math.max(target.slow,allRounderSlow(unit));
      for(const enemy of game.enemies) if(enemy!==target && enemy.hp>0 && distance(enemy,target)<burstRadius) {
        hitEnemy(enemy,damage*allRounderDamage(unit));
        enemy.slow=Math.max(enemy.slow,allRounderSlow(unit));
      }
      effect='splash';
    }
    if (unit.star>=4 && (unit.role===0 || unit.role===1 || effect==='stun' || (unit.role===4 && curseActive))) {
      burstRadius=eliteRadius(unit);
      const power=elitePower(unit);
      for(const enemy of game.enemies) {
        if(enemy===target || enemy.hp<=0 || distance(enemy,target)>=burstRadius) continue;
        if(unit.role===1) enemy.slow=Math.max(enemy.slow,power);
        else if(unit.role===2) enemy.stun=Math.max(enemy.stun,power*(enemy.boss?skills.stun.bossDuration:skills.stun.duration));
        else hitEnemy(enemy,damage*power);
      }
      if(unit.role===0) effect='splash';
    }
    playAttack(unit.role);
    const duration=.28+unit.star*.035;
    game.shots.push({from:cell,to:{x:target.x,y:target.y},motion:nextDemonAttackMotion(unit),role:unit.role,star:unit.star,effect,
      support:support>1,burstRadius,executed,time:duration,duration});
  }
  for (const enemy of game.enemies) {
    if (enemy.hp<=0) {
      game.kills++;
      const death={key:angelKey(enemy),x:enemy.x+(enemy.lane ?? 0)*.22,y:enemy.y,size:enemySpriteSize(enemy),age:0};
      if(enemy.boss) {
        const dissolve={...death,duration:dissolveDuration};
        if(game.bossDissolve) game.pendingBossDissolves.push(dissolve);
        else game.bossDissolve=dissolve;
        game.waveBossKills++;
        game.bossKills++;
        if(game.waveBossKills===bossWaveSize) {
          game.bossDefeated=true;
          game.bossTime=null;
          grantBossRewards();
        }
      } else game.enemyDeaths.push(death);
      const earners=live.filter(({unit,cell})=>unit.role===3 && distance(cell,enemy)<=attackRange(unit));
      const bonus=Math.max(0,...earners.map(({unit})=>incomeBonus(unit)));
      const bounty=enemy.boss || enemy.mission?Math.max(0,...earners.map(({unit})=>eliteBonus(unit))):0;
      if (bonus) game.shots.push({to:{x:enemy.x,y:enemy.y},role:3,effect:'income',
        star:Math.max(...earners.map(({unit})=>unit.star)),time:.32});
      game.gold+=soulsPerKill;
      game.incomeTicks+=bonus+bounty+relicRank(1)+relicRank(3);
      const ticksPerSoul=skills.income.ticksPerSoul*combatSoulDivisor;
      game.gold+=Math.floor(game.incomeTicks/ticksPerSoul);
      game.incomeTicks%=ticksPerSoul;
      if(enemy.boss) addCombatSouls(15);
      if (enemy.mission) {
        const tier=missionTicketTier(game.round);
        game.missionKills++;const souls=addCombatSouls(7);awardTicket(tier);
        mark('미션 몬스터 처치 · 영혼 '+souls+' 및 '+tier+'성 선택권 획득');
      }
      if(enemy.challenge!==undefined) {
        const mission=activeMissions[enemy.challenge], state=game.active[enemy.challenge];
        state.alive--;state.clears++;
        const souls=addCombatSouls(mission.gold);
        mark(mission.name+' 처치 · 영혼 '+souls+' 획득');
      }
      mark();
      continue;
    }
    if(enemy.boss && !enemy.patternTriggered && enemy.hp<=enemy.max/2 && enemy.pattern>0) {
      enemy.patternTriggered=true;
      if(enemy.pattern===2) enemy.shield=enemy.max*.18;
      mark('보스 '+bossPatterns[enemy.pattern].label+' 발동');
    }
    if (enemy.stun<=0) enemy.progress+=dt*enemySpeed(enemy,game.round);
    enemy.stun-=dt;
    enemy.slow-=dt;
    enemy.curse-=dt;
    if(enemy.boss) enemy.progress=Math.min(enemy.progress,pathLength-.01);
    Object.assign(enemy,position(enemy.progress));
    if (enemy.progress>=pathLength) {
      if(enemy.challenge!==undefined) {
        game.active[enemy.challenge].alive--;
        mark(activeMissions[enemy.challenge].name+'이 도주했습니다.');
      } else {
        game.life=Math.max(0,game.life-1);mark('적이 성채에 도달했습니다.');
      }
    }
  }
  game.enemies=game.enemies.filter(enemy=>enemy.hp>0 && enemy.progress<pathLength);
  if (!game.life) endRun('loss');
  else if(game.spawned===game.count && !game.enemies.length && game.waveTime>=roundMinimum) {
    completeWave();
  }
}

function button(label,action,disabled=false,active=false) {
  const element=document.createElement('button');
  element.textContent=label;
  element.onclick=action;
  element.disabled=disabled;
  element.classList.toggle('active',active);
  return element;
}
function renderRecipes() {
  const container=$('recipes');
  for (const star of [6,7]) {
    const details=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent=star+'성 조합';
    details.append(summary);
    const entries=[];
    for(const identity of rosterIds(star)) {
      const row=document.createElement('div');
      row.className='recipe-row';
      const portrait=document.createElement('canvas');
      portrait.className='recipe-portrait';
      portrait.width=48; portrait.height=48;
      portrait.setAttribute('aria-hidden','true');
      const paintPortrait=()=>{
        const context=portrait.getContext('2d');
        context.clearRect(0,0,48,48);
        drawDemon(context,recipeTower(star,identity),24,40,2,true);
      };
      paintPortrait();
      const materials=requirements(star,identity).map(([tier,type])=>{
        const material=document.createElement('li');
        material.className='recipe-material';
        material.textContent=title(type,tier)+' '+tier+'성';
        return material;
      });
      const list=document.createElement('ul');
      list.className='recipe-materials';
      list.append(...materials);
      const action=button(title(identity,star),()=>combine(recipeMatch(star,identity),recipeTower(star,identity)));
      const description=document.createElement('div');
      const status=document.createElement('span');
      status.className='recipe-status';
      const progress=document.createElement('span');
      progress.className='recipe-progress';
      description.append(action,progress,status,list);
      row.append(portrait,description);
      if(isSpecial(star,identity)) row.classList.add('special-recipe');
      details.append(row);
      entries[identity]={action,row,status,materials,progress,paintPortrait};
    }
    container.append(details);
    recipeButtons.set(star,entries);
  }
}
let lastInspected;
function rewardForPlacement() {
  return game.pick || game.reserve[0];
}
function renderActiveMissions() {
  const host=$('activeMissions');
  const state=game.active.map(x=>[x.auto,x.armed,x.alive,x.queued,x.clears,Math.ceil(x.wait)].join(':')).join('|')+
    ':'+game.round+':'+game.phase+':'+canCombine();
  if(host.dataset.state===state) return;
  host.dataset.state=state;
  host.replaceChildren(...activeMissions.map((mission,i)=>{
    const status=game.active[i], wait=Math.ceil(status.wait);
    const action=status.auto?'자동 정지':status.armed && status.clears>0?'자동 진행 켜기':
      game.phase==='wave'?'진행':'다음 웨이브 예약';
    const progress=status.alive?'전투 중':status.queued?'예약됨':wait?'재사용 대기 '+wait+'초':'준비';
    const label=game.round>=mission.unlock?[mission.name,action,progress,'영혼 '+Math.floor(mission.gold/combatSoulDivisor)].join(' · '):
      mission.name+' · '+mission.unlock+'라운드 해금';
    const control=button(label,()=>useMission(i),!canUseMission(i),status.auto);
    control.classList.add('active-mission');
    control.setAttribute('aria-pressed',String(status.auto));
    return control;
  }));
}
function renderUI() {
  const ready=game.phase==='ready' && !game.paused;
  $('round').textContent=game.round+' / '+maxRound+' · '+difficultyNames[difficultyIndex(game.round)];
  $('life').textContent=game.life+' / '+maxLife();
  $('gold').textContent=game.gold;
  $('kills').textContent=game.kills;
  $('autoMerge').hidden=!game.mergeOverview;
  $('autoMerge').disabled=!canCombine();
  $('phase').textContent=game.bossDissolve?'보스 격파':game.phase==='over'?'게임 종료':game.phase==='relic'?'보스 보상 선택':game.paused?'일시정지':game.phase==='wave'?
    (game.round%10===0?'보스전':'전투 중')+' · '+(game.count-game.spawned+game.enemies.length)+'마리'+
      (game.bossTime===null?(game.waveTime<roundMinimum?' · 최소 '+Math.max(0,Math.ceil(roundMinimum-game.waveTime))+'초':''):
        ' · 보스 '+Math.ceil(game.bossTime)+'초'):
    '준비 시간'+(profile.auto?' · '+Math.max(0,Math.ceil(game.autoTime))+'초':'');
  $('notice').textContent=game.text;
  $('wave').disabled=Boolean(game.bossDissolve) || !['ready','wave'].includes(game.phase);
  const preview=$('wavePreview');
  if (preview.dataset.round!==String(game.round)) {
    preview.dataset.round=String(game.round);
    const plan=game.plan;
    const counts=Object.entries(enemyTypes).flatMap(([type,{label}])=>{
      const number=plan.entries.filter(entry=>entry.type===type).length;
      return number?[label+' '+number]:[];
    });
    preview.textContent=game.round+'라운드 편성 · '+counts.join(' / ')+' · 일반 적 기본 이동속도 '+marchSpeed(game.round).toFixed(2)+
      (plan.pattern===null?'':' · '+bossPatterns[plan.pattern].label+' · '+bossPatterns[plan.pattern].description);
  }
  $('wave').textContent=game.phase==='wave'&&!game.paused?'정지':'웨이브 시작';
  $('researchSkill').hidden=!profile.pulse;
  $('researchSkill').disabled=game.phase!=='wave'||game.paused||game.pulseUsed||!game.enemies.length;
  $('draw').textContent=game.reserve.length?'보상 악마 우선 배치 · Q':'랜덤 소환 · 영혼 '+drawPrice+' · Q';
  $('draw').disabled=!canDraw();
  const emptySelected=game.selected!==game.expedition.slot && game.board[game.selected]===null;
  $('drawHint').textContent=emptySelected?'선택한 발판에 즉시 소환합니다.':'빈 발판을 먼저 선택하세요.';
  $('odds').textContent=odds().map((rate,i)=>i+1+'성 '+rate+'%').join(' / ')+' (정규 소환 기준) · 특수 악마 '+100*specialSummonBuckets/summonBuckets+'%';
  const reserve=$('reserve');
  reserve.className='chips';
  reserve.replaceChildren(...game.reserve.map(unit=>button(unitName(unit),()=>{
    game.pick=game.pick===unit?null:unit;
    game.moving=false;
    game.mergeSource=null;
    game.mergeOverview=false;
    if (game.board[game.selected]) game.selected=null;
    mark();
  },game.paused || game.phase==='over',game.pick===unit)));
  if (!game.reserve.length) reserve.textContent='배치 대기 중인 보상 악마 없음';
  $('place').disabled=!canCombine() || !emptySelected || !rewardForPlacement();
  const selected=game.board[game.selected];
  const inspected=selected || game.pick;
  if (inspected!==lastInspected) {
    game.skillPreview=null;
    delete $('unitStats').dataset.unit;
    lastInspected=inspected;
  }
  $('towerSummary').textContent=inspected?unitName(inspected):'선택한 타워';
  $('selected').textContent=selected?'':game.pick?(emptySelected?'보상 악마 배치 대기 · W':'배치할 빈 발판을 선택하세요.'):emptySelected?'빈 발판 선택됨':'발판을 선택하세요.';
  renderUnitStats($('unitStats'),inspected);
  const [codexIdentity,codexStar]=$('codexUnit').value.split(':').map(Number);
  renderUnitStats($('codexStats'),recipeTower(codexStar,codexIdentity));
  const codexKey=recipeKey(codexStar,codexIdentity);
  $('codexDiscovery').textContent=crafted.has(codexKey)?'합성 완료 기록 있음':discovered.has(codexKey)?'획득 기록 있음':'미획득';
  const enemyList=$('enemyCodex');
  if(enemyList.dataset.count!==String(encounters.size)) {
    enemyList.dataset.count=String(encounters.size);
    $('enemyCount').textContent='만난 적 '+encounters.size+'종';
    enemyList.replaceChildren(...[...encounters].map(key=>{
      const entry=document.createElement('li');
      const [kind,id]=key.split(':');
      const icon=document.createElement('canvas');
      icon.width=96; icon.height=96;
      icon.setAttribute('aria-hidden','true');
      drawAngel(icon.getContext('2d'),key,48,92,88);
      entry.append(icon,document.createTextNode(kind==='boss'?'보스 · '+bossPatterns[id].label:kind==='event'?'특수 보스 · '+eventChallenges[id].name:
        kind==='quest'?'엘리트 · '+activeMissions[id].name:enemyTypes[kind].label));
      return entry;
    }));
  }
  const actions=$('actions');
  actions.replaceChildren();
  if (canPair(selected)) {
    const merge=button(game.mergeSource!==null?'합성 선택 취소 · R':'같은 악마 합성 · R',selectMerge,!canCombine(),game.mergeSource!==null);
    merge.setAttribute('aria-keyshortcuts','R');
    actions.append(merge);
  }
  if(selected) {
    const lock=button(selected.locked?'조합·판매 잠금 해제':'조합·판매 잠금',()=>{
      if(!canCombine()) return;
      selected.locked=!selected.locked;
      game.mergeSource=null;
      mark(unitName(selected)+(selected.locked?' · 잠금 설정':' · 잠금 해제'));
    },!canCombine(),selected.locked);
    lock.setAttribute('aria-pressed',String(Boolean(selected.locked)));
    actions.append(lock);
  }
  if (canSell(selected)) {
    const slot=game.selected;
    const sale=button('판매 · 영혼 '+refund(selected),()=>sellTower(slot),!ready);
    sale.className='sell';
    sale.setAttribute('aria-keyshortcuts','E');
    sale.title=ready?'실제 소환 비용의 '+sellPercent+'%를 회수합니다. 소수점은 버립니다.':'준비 시간에만 판매할 수 있습니다.';
    actions.append(sale);
  }
  if(selected?.star>=4) actions.append(button(!canReposition(selected)?'이동 기회 사용 완료':game.moving?'이동 취소':'이동 · 자리 교환',()=>{
    game.moving=!game.moving; game.pick=null; game.mergeSource=null; game.mergeOverview=false; mark(game.moving?'목적지 또는 교환할 타워를 선택하세요.':'이동 취소');
  },!ready || !canReposition(selected),game.moving));
  for(const [star,entries] of recipeButtons) entries.forEach(({action,row,status,materials,progress},identity)=>{
    const previouslyCrafted=crafted.has(recipeKey(star,identity));
    const slots=recipeSlots(star,identity);
    const count=slots.filter(index=>index>=0).length;
    const available=canCraftUnit(star,identity);
    action.disabled=!canCombine() || !available || count<slots.length;
    progress.textContent='재료 준비 '+Math.round(count/slots.length*100)+'%';
    materials.forEach((material,i)=>material.classList.toggle('available',slots[i]>=0));
    row.classList.toggle('crafted',previouslyCrafted);
    status.textContent=!available?'현재 보유 중 · 중복 제작 불가':previouslyCrafted?'제작 기록 있음':'미제작';
  });
  const passive=$('missions');
  const passiveState=game.seen.slice(1).map(seen=>seen.size).join(':')+':'+[...game.passiveDone]+':'+game.missionKills;
  if(passive.dataset.state!==passiveState) {
    passive.dataset.state=passiveState;
    const documents=['첫 정규 1성 소환 '+(game.seen[1].size?'완료':'0/1')+' · 1성 선택권',
      ...[1,2,3].map(star=>star+'성 정규 악마 수집 '+game.seen[star].size+'/'+regularRoster[star-1].length+' · '+star+'성 선택권'),
      ...formationMissions.map(({name,units,gold},i)=>name+' · '+units.map(([star,id])=>title(id,star)+' '+star+'성').join(' + ')+
        ' 동시 배치 · 영혼 '+gold+(game.passiveDone.has(i)?' · 완료':'')),
      '정기 미션 몬스터 '+game.missionKills+'회 처치'];
    passive.replaceChildren(...documents.map(text=>{
      const line=document.createElement('p');line.textContent=text;return line;
    }));
  }
  renderActiveMissions();
  const zone=game.expedition, eventBoss=eventChallenges[zone.index];
  $('eventInfo').textContent=!eventBoss?'특수 보스 전원 격파':game.round<eventBoss.round?
    eventBoss.name+' · '+eventBoss.round+'라운드 해금':
    eventBoss.name+' · 체력 '+Math.ceil(zone.hp).toLocaleString('ko-KR')+'/'+eventBoss.hp.toLocaleString('ko-KR')+' · 보상 영혼 '+Math.floor(eventBoss.gold/combatSoulDivisor)+
    (game.phase!=='wave'?' · 웨이브 중 전투':'');
  $('sendEvent').disabled=!canCombine() || !!zone.unit || !selected || !activeExpeditionBoss();
  $('recallEvent').disabled=!canCombine() || !zone.unit;
  const ticketUI=$('tickets');
  if(ticketUI.dataset.state!==game.tickets.join(',')+':'+canCombine()) {
    ticketUI.dataset.state=game.tickets.join(',')+':'+canCombine();
    ticketUI.replaceChildren(...[1,2,3,4,5].filter(star=>star!==5 || game.tickets[star]>0).map(star=>button(star+'성 선택권 '+game.tickets[star]+'장',()=>openTicket(star),
      !canCombine() || game.tickets[star]===0)));
  }
  const relicBox=$('relics');
  const ranks=game.relics.join(',');
  const relicCodex=$('relicCodex');
  if(relicCodex.dataset.ranks!==ranks) {
    relicCodex.dataset.ranks=ranks;
    const total=game.relics.reduce((sum,rank)=>sum+rank,0);
    $('relicCodexSummary').textContent='유물 목록 · '+relicCatalog.length+'종 · 현재 보유 '+total+'개';
    relicCodex.replaceChildren(...relicCatalog.map((_,id)=>{
      const entry=document.createElement('li');
      entry.append(relicCard(id,relicRank(id)));
      return entry;
    }));
  }
  const relicState=ranks+':'+ready;
  if(relicBox.dataset.state!==relicState) {
    relicBox.dataset.state=relicState;
    relicBox.replaceChildren();
    for(const [id,rank] of game.relics.entries()) if(rank) {
      const card=relicCard(id);
      card.append(' ×'+rank);relicBox.append(card);
    }
    if(!relicBox.children.length) relicBox.textContent='획득한 유물 없음';
    if(!relicRank(3) && [0,1,2].every(id=>relicRank(id)>0)) relicBox.append(button('세 유물 합성',()=>{
      if(game.phase!=='ready' || game.paused) return;
      for(const id of [0,1,2]) game.relics[id]--;
      game.relics[3]=1;mark('전설 유물 왕의 심장을 획득했습니다.');
    },!ready));
  }
}
const rankColors=['#abb0ba','#fff9ee','#76d99b','#67b5ff','#b684f6','#ffd160','#ff5e61'];
function drawPixels(context, matrix, palette, x, y, scale) {
  const detail=scale/3;
  const fine=scale/9;
  const shaded=new Set(Object.values(palette)).size>1;
  matrix.forEach((row,dy)=>Array.from(row).forEach((key,dx)=>{
    if (key==='.') return;
    const left=x+dx*scale, top=y+dy*scale;
    context.fillStyle=palette[key];
    context.fillRect(left,top,scale,scale);
    if(key==='o' || !shaded) return;
    if(matrix[dy-1]?.[dx]!==key || key==='c') {
      context.fillStyle=key==='c'?'#fff6dcaa':'#fff3cc43';
      context.fillRect(left+detail,top,detail*2,detail);
    }
    if(row[dx+1]!==key || key==='b') {
      context.fillStyle='#19172e73';
      context.fillRect(left+2*detail,top+detail,detail,detail*2);
    }
    if(key==='c' || (key==='a' && (dx+dy)%3===0)) {
      context.fillStyle=key==='c'?'#fff8d3':'#f4e6b15c';
      context.fillRect(left+fine*2,top+fine*2,fine*3,fine);
      context.fillRect(left+fine*2,top+fine*3,fine,fine*2);
    }
    if(key==='b' && (dx+2*dy)%4===0) {
      context.fillStyle='#17112791';
      context.fillRect(left+fine*2,top+fine*6,fine*4,fine);
    }
  }));
}
const demonImages=new Map();
const demonAttackImages=new Map();
const angelImages=new Map();
const outlinedDemonImages=new Map();

async function decodeSprites(bundle,images) {
  const decoded=await Promise.all(Object.entries(bundle).map(async ([key,encoded])=>{
    const bytes=Uint8Array.from(atob(encoded),character=>character.charCodeAt(0));
    const image=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    return [key,image];
  }));
  for(const [key,image] of decoded) images.set(key,image);
}
async function loadUnitSprites() {
  await Promise.all([decodeSprites(bundledDemonSprites,demonImages),decodeSprites(bundledAngelSprites,angelImages),
    decodeSprites(bundledDemonAttackSprites,demonAttackImages)]);
  const angelKeys=['normal','swift','tank','swarm','mission',
    ...bossPatterns.map((_,i)=>'boss:'+i),...activeMissions.map((_,i)=>'quest:'+i),...eventChallenges.map((_,i)=>'event:'+i)];
  const demonKeys=bundledDemonRoster.flatMap((ids,i)=>ids.map(id=>recipeKey(i+1,id)));
  if(demonImages.size!==demonKeys.length || demonKeys.some(key=>!demonImages.has(key)) ||
      angelKeys.some(key=>!angelImages.has(key))) throw new Error('Incomplete unit sprite bundle');
  delete $('enemyCodex').dataset.count;
  for(const entries of recipeButtons.values()) entries.forEach(entry=>entry.paintPortrait());
  delete $('unitStats').dataset.unit;
  delete $('codexStats').dataset.unit;
  mark();
}

function outlinedDemonImage(key,image,star) {
  let outlined=outlinedDemonImages.get(key);
  if(outlined) return outlined;
  // Pad the source canvas so outlines around edge pixels remain visible.
  const padding=Math.round(image.width*1.25/44);
  const diagonal=Math.round(padding/Math.SQRT2);
  const canvas=document.createElement('canvas');
  canvas.width=image.width+padding*2;
  canvas.height=image.height+padding*2;
  const context=canvas.getContext('2d');
  for(const [dx,dy] of [
    [0,-padding],[-padding,0],[padding,0],[0,padding],
    [-diagonal,-diagonal],[diagonal,-diagonal],[-diagonal,diagonal],[diagonal,diagonal]
  ]) context.drawImage(image,padding+dx,padding+dy);
  context.globalCompositeOperation='source-in';
  context.fillStyle=rankColors[star-1];
  context.fillRect(0,0,canvas.width,canvas.height);
  context.globalCompositeOperation='source-over';
  context.drawImage(image,padding,padding);
  outlined={canvas,padding};
  outlinedDemonImages.set(key,outlined);
  return outlined;
}

function drawDemon(context,unit,x,y,scale,silhouette=false) {
  const key=recipeKey(unit.star,unit.identity);
  const image=demonImages.get(key);
  if(!image) return false;
  const size=44*scale/3;
  const foot=unit.star===7?size:size*122/128;
  const left=x-size/2, top=y-foot;
  context.save();
  context.imageSmoothingEnabled=false;
  if(silhouette) {
    context.filter='brightness(0) invert(24%) sepia(19%) saturate(800%)';
    context.drawImage(image,left,top,size,size);
  } else {
    const {canvas,padding}=outlinedDemonImage(key,image,unit.star);
    const gutter=padding*size/image.width;
    context.drawImage(canvas,left-gutter,top-gutter,size+gutter*2,size+gutter*2);
  }
  context.restore();
  return true;
}
function unitPortrait(unit,width,height) {
  const portrait=document.createElement('canvas');
  portrait.width=width*sceneResolution;
  portrait.height=height*sceneResolution;
  portrait.setAttribute('aria-hidden','true');
  const context=portrait.getContext('2d');
  context.scale(sceneResolution,sceneResolution);
  drawDemon(context,unit,width/2,height-7,height/24);
  return portrait;
}
function renderUnitStats(container,unit) {
  const key=unit?unit.identity+':'+unit.star+':'+profile.spark:'';
  if(container.dataset.unit===key) return;
  container.dataset.unit=key;
  container.dataset.sprite=unit?recipeKey(unit.star,unit.identity):'';
  container.replaceChildren();
  if(!unit) return;
  const card=document.createElement('div');
  card.className='profile-card';
  const portrait=unitPortrait(unit,48,48);
  const heading=document.createElement('div');
  const name=document.createElement('strong');
  name.textContent=unitName(unit);
  const role=document.createElement('span');
  role.textContent=unit.star+'성 등급 · '+roleData[unit.role].label+
    (unit.star<=3 && isSpecial(unit.star,unit.identity)?' · 특수 악마 · 3성급 성능':'');
  heading.append(name,role);
  card.append(portrait,heading);
  const fmt=value=>String(Number(value.toFixed(2)));
  const pct=value=>fmt(value*100)+'%';
  const damage=dps(unit)*attackInterval(unit);
  const lines=[['기본 공격',fmt(damage)+' 피해 / '+fmt(attackInterval(unit))+'초 · 기본 DPS '+dps(unit)+' · 사거리 '+fmt(attackRange(unit))+
    '칸. 사거리 안에서 출구에 가장 가까운 적을 우선 공격합니다.']];
  const {slow,stun,income,curse}=skills;
  switch(unit.role) {
    case 0:
      lines.push([isSpecial(unit.star,unit.identity)?'공허격':'화염격','보스를 공격할 때 피해량 +'+pct(fireBossBonus[combatRank(unit)-1])+'.','attack']);
      break;
    case 1:
      lines.push(['혹한', '적중 시 100% 발동. '+slow.duration+'초 동안 이동속도 '+pct(1-slow.factor)+' 감소. 재적중하면 지속시간을 갱신합니다.','attack']);
      break;
    case 2:
      lines.push(['벼락 기절','적중 시 '+pct(stunChance(unit))+' 확률 (계승 전 '+pct(stun.base+combatRank(unit)*stun.perStar)+'). 일반 적 '+stun.duration+
        '초, 보스 '+stun.bossDuration+'초간 정지합니다.','attack']);
      break;
    case 3:
      lines.push(['탐욕의 징수','아군이 이 타워의 사거리 내 적을 처치하면 영혼 +'+incomeBonus(unit)+'/'+income.ticksPerSoul+
        '. 여러 징수 효과 중 최대치만 적용되며, 소수 보상은 누적됩니다.','attack']);
      break;
    case 4:
      lines.push(['심연의 가호와 낙인',curse.radius+'칸 안의 다른 아군의 피해량 ×'+curse.allyMultiplier+
        ' (중첩 없음). 적중한 적은 '+curse.duration+'초간 받는 피해 ×'+curse.enemyMultiplier+'.','aura']);
      break;
    case 5:
      lines.push(['균열 공명','적중한 대상과 주변 '+fmt(allRounderRadius(unit))+'칸의 적을 '+fmt(allRounderSlow(unit))+
        '초간 둔화합니다. 주변 적은 타격 피해의 '+pct(allRounderDamage(unit))+'를 받습니다.','hybrid']);
      if(unit.star>=4) lines.push(['결속','주변 '+fmt(allRounderAura(unit))+'칸 안의 다른 아군 피해량 ×'+
        fmt(allRounderBuff(unit))+'. 다른 피해 강화 오라와는 높은 효과만 적용됩니다.','hybridAura']);
      break;
  }
  if(unit.star>=4 && unit.role!==5) {
    const power=elitePower(unit), radius=eliteRadius(unit);
    const descriptions=[
      '적중 시 대상 주변 '+radius+'칸의 다른 적에게 타격 피해의 '+pct(power)+'를 줍니다.',
      '적중 시 대상 주변 '+radius+'칸의 다른 적을 '+power+'초간 '+pct(1-slow.factor)+' 둔화시킵니다.',
      '기절 발동 시 대상 주변 '+radius+'칸의 다른 적을 기본 기절 시간의 '+pct(power)+'만큼 정지시킵니다.',
      '사거리 내 미션 몬스터 또는 보스 처치 시 영혼 +'+power+'/'+income.ticksPerSoul+'. 여러 현상금 중 최대치만 적용됩니다.',
      '이미 낙인에 걸린 적을 적중시키면 대상 주변 '+radius+'칸의 다른 적에게 타격 피해의 '+pct(power)+'를 줍니다.'
    ];
    lines.push([eliteSpec(unit).name,descriptions[unit.role],unit.role===3?'attack':'burst']);
  }
  if(unit.star===7) lines.push(['종말의 군림','대상 체력이 '+pct(seventhSkill.threshold)+' 이하일 때 공격 피해 ×'+
    fmt(seventhSkill.multiplier)+'.','attack']);
  const dl=document.createElement('dl');
  dl.className='skill-text';
  for(const [label,description,range] of lines) {
    const dt=document.createElement('dt'), dd=document.createElement('dd');
    dt.textContent=label;
    dd.textContent=description;
    if (range && container===$('unitStats')) {
      const rangeButton=button('범위 보기',()=>{
        const current=game.board[game.selected];
        if (!current) return;
        game.skillPreview=game.skillPreview?.label===label?null:{label,range};
        for(const control of container.querySelectorAll('.range-button')) {
          const active=control===rangeButton && Boolean(game.skillPreview);
          control.classList.toggle('active',active);
          control.setAttribute('aria-pressed',String(active));
        }
      });
      rangeButton.className='range-button';
      rangeButton.setAttribute('aria-pressed','false');
      rangeButton.setAttribute('aria-label',label+' 범위 보기');
      dt.append(' ',rangeButton);
      dd.className='unit-skill';
    }
    dl.append(dt,dd);
  }
  container.append(card,dl);
}
const boardCanvas=$('board');
const groundCanvas=$('boardGround');
const sceneResolution=9;
const battlefieldResolution=3;
const boardWidth=680,boardHeight=590,boardUnitScale=3;
const demonCache=new Map();
function prepareBoard() {
  if(boardCanvas.width===boardWidth*battlefieldResolution) return;
  for(const layer of [boardCanvas,groundCanvas]) {
    layer.width=boardWidth*battlefieldResolution;layer.height=boardHeight*battlefieldResolution;
  }
  ctx.scale(battlefieldResolution,battlefieldResolution);
  makeGround();
}
function combatDemonSprite(unit) {
  const key=recipeKey(unit.star,unit.identity);
  let sprite=demonCache.get(key);
  if(!sprite) {
    sprite=document.createElement('canvas');
    sprite.width=64*sceneResolution;sprite.height=60*sceneResolution;
    const paint=sprite.getContext('2d');
    paint.scale(sceneResolution,sceneResolution);
    if(!drawDemon(paint,unit,32,52,boardUnitScale)) return;
    demonCache.set(key,sprite);
  }
  return sprite;
}
function paintCombatDemon(context,unit,x,y,attack,now,dx=1,dy=0) {
  const sprite=combatDemonSprite(unit);
  if(!sprite) return;
  context.save();
  context.translate(x,y);
  context.imageSmoothingEnabled=false;
  if(unit.star===7) paintSeventhMist(context,unit.identity,now,false);
  const facing=dx<0?-1:1;
  const age=attack?effectAge(attack):0;
  const idle=Math.sin(now/270+unit.identity*.8);
  const windup=Math.sin(Math.PI*Math.min(1,age/.32));
  const strike=Math.sin(Math.PI*Math.max(0,(age-.24)/.76));
  const blade=attack && bladeSweeps[attack.motion];
  const reach=(blade?7:4)*strike-3*windup;
  const dip=attack?.motion==='d'?3:attack?.motion==='u'?-1.6:1.7;
  const vertical=dy/(Math.hypot(dx,dy)||1);
  if(!drawPlantedAttackFrame(context,unit,attack,sprite,age,facing)) {
    // One continuous warp from the boot line through knees, hips, and shoulders.
    const lean=attack?reach*(Math.abs(dx)/(Math.hypot(dx,dy)||1)*.65+.35)*facing:idle*.6;
    const bend=attack?1.5*windup+(dip+vertical*1.6)*strike:idle*.65;
    const edge=height=>{
      const t=Math.max(0,Math.min(1,(height-5)/35));
      return [lean*t*t, -height+bend*t*t];
    };
    for(let height=52;height>4;height-=2) {
      const [a,top]=edge(height);
      const [b,bottom]=edge(height-2);
      drawGroundedBand(context,sprite,(52-height)*sceneResolution,2*sceneResolution,-32+(a+b)/2,top,64,bottom);
    }
    drawGroundedBoots(context,sprite,unit,4);
  }
  if(unit.star===7) paintSeventhMist(context,unit.identity,now,true);
  context.restore();
}
function drawGroundedBand(context,sprite,sourceY,sourceHeight,x,top,width,bottom) {
  // Snap shared band edges to the scene's device pixel grid.
  const y=Math.round(top*sceneResolution)/sceneResolution;
  const end=Math.round(bottom*sceneResolution)/sceneResolution;
  context.drawImage(sprite,0,sourceY,sprite.width,sourceHeight,
    Math.round(x*sceneResolution)/sceneResolution,y,width,end-y);
}
function drawGroundedBoots(context,sprite,unit,height) {
  const sourceY=(52-height)*sceneResolution;
  const anchors=unit.star===7 && demonPoseBoots[unit.identity];
  if(!anchors) {
    context.drawImage(sprite,0,sourceY,sprite.width,sprite.height-sourceY,-32,-height,64,8+height);
    return;
  }
  // Keep both boots, leaving low weapons and trailing fabric out of the fixed layer.
  for(const foot of anchors.idle) {
    const center=(foot/192-.5)*44;
    const x=Math.round((32+center-3.5)*sceneResolution)/sceneResolution;
    context.drawImage(sprite,x*sceneResolution,sourceY,7*sceneResolution,sprite.height-sourceY,
      x-32,-height,7,8+height);
  }
}
const tileScale=48, boardLeft=52, boardTop=72;
const project=(x,y)=>({x:boardLeft+x*tileScale,y:boardTop+y*tileScale});
const portalSprite=['....oo....','..oaaaao..','.oaaccaao.','oacbbbcaoo','oacbhhcaoo','oacbhhcaoo','oacbbbcaao','.oacccaao.','..oooooo..'];
const castleSprite=['oo..oo..oo','oo..oo..oo','oaooaaooao','oahhaahhao','oaaaccaaao','oaacbbcaao','oaabbbaaao','oooooooooo'];
function angelKey(enemy) {
  if(enemy.boss) return 'boss:'+(enemy.pattern ?? 0);
  return enemy.challenge===undefined?enemy.type:'quest:'+enemy.challenge;
}
function drawAngel(context,key,x,y,size,filter='none',stride=null) {
  const image=angelImages.get(key);
  if(!image) return;
  context.save();
  context.imageSmoothingEnabled=false;
  if(filter!=='none') context.filter=filter;
  context.translate(x,y);
  if(stride===null) {
    context.drawImage(image,-size/2,-size*122/128,size,size);
  } else {
    const swing=Math.sin(stride);
    context.translate(0,-Math.abs(swing)*size*.042);
    context.rotate(swing*.065);
    const split=Math.round(image.height*.72);
    const torso=split*size/image.height;
    const legHeight=size-torso;
    const top=-size*122/128;
    context.drawImage(image,0,0,image.width,split,-size/2,top,size,torso);
    // Shear each lower half from the hip line so the two feet alternate.
    for(const side of [-1,1]) {
      const sourceLeft=side===-1?0:Math.floor(image.width/2);
      const sourceWidth=side===-1?Math.floor(image.width/2):image.width-sourceLeft;
      const step=swing*side;
      context.save();
      context.translate(side===-1?-size/2:0,top+torso);
      context.transform(1,0,step*.30,1-Math.max(0,step)*.17,0,0);
      context.drawImage(image,sourceLeft,split,sourceWidth,image.height-split,0,0,size/2,legHeight);
      context.restore();
    }
  }
  context.restore();
}
function paintEffect(shot) {
  const {to,from,effect,support,time,burstRadius}=shot;
  const p=project(to.x,to.y);
  const x=Math.round(p.x),y=Math.round(p.y);
  if (effect==='craft') {
    const age=1-time/shot.duration;
    const radius=Math.round(8+age*(shot.star===5?58:42));
    const color=rankColors[shot.star-1];
    ctx.save();
    ctx.globalAlpha=Math.min(1,time*2.1);
    ctx.strokeStyle=color;ctx.lineWidth=shot.star===5?3:2;
    ctx.strokeRect(x-radius/2,y-radius/2,radius,radius);
    ctx.beginPath();
    ctx.arc(x,y,radius*.58,0,Math.PI*2);
    ctx.stroke();
    ctx.fillStyle=color;
    for(let i=0;i<12;i++) {
      const angle=i*Math.PI/6+age;
      const dx=Math.round(Math.cos(angle)*radius),dy=Math.round(Math.sin(angle)*radius);
      ctx.fillRect(x+dx-2,y+dy-2,shot.star===5?5:3,shot.star===5?5:3);
    }
    ctx.restore();
    return;
  }
  const age=effectAge(shot);
  const impact=Math.max(0,(age-.22)/.78);
  ctx.save();
  if(from) {
    const origin=project(from.x,from.y);
    paintDemonAttack(ctx,origin.x,origin.y+16,x,y,shot);
    if(support) {
      ctx.fillStyle='#e7c4ff';
      ctx.fillRect(origin.x-10,origin.y-12,4,4);
      ctx.fillRect(origin.x+7,origin.y-12,4,4);
    }
  }
  if(impact>0) paintSkillImpact(ctx,x,y,shot,impact,burstRadius?burstRadius*tileScale:undefined);
  ctx.restore();
}
function effectAge(shot) {
  return Math.max(0,Math.min(1,1-shot.time/(shot.duration ?? (shot.effect==='income'?.32:.25))));
}
// Attack styles follow the visible weapons and props, in roster identity order.
const demonAttackStyles=[
  'FITGCFHBGCDRMH','sITGCFBuQCDCCH','dQTTCFQBGCsRMu',
  'FIdGGQuuGCC',
  'FIBGCsduGCDsudQRu',
  'dITGCMRR','dITGCMVRR'
];
const bladeSweeps={s:[-1.1,1.1,.33],d:[-1.65,1.07,.87],u:[1.15,-1.25,1]};
const wrathHorizontalAttacks=new WeakSet();
const attackColors={F:'#ff7848',I:'#83e3ff',T:'#ffdc73',G:'#f7bb55',C:'#ec8ce8',
  Q:'#c9e3f5',H:'#b8b6e7',B:'#81a5ff',D:'#78eac9',R:'#b88cff',M:'#f46c80',V:'#bcf475'};
function demonAttackMotion(unit) {
  return demonAttackStyles[unit.star-1][unit.identity];
}
function nextDemonAttackMotion(unit) {
  if(unit.star!==7 || unit.identity!==0) return demonAttackMotion(unit);
  if(wrathHorizontalAttacks.delete(unit)) return 's';
  wrathHorizontalAttacks.add(unit);
  return 'd';
}
// Boot centers in the dedicated artwork, measured in source pixels before outlines.
const demonPoseBoots={
  0:{idle:[61,125],frames:[[82,150],[83,145],[83,150],[85,157]]},
  6:{idle:[64,125],frames:[[80,152],[63,168],[99,141]]}
};
function drawPlantedAttackFrame(context,unit,attack,sprite,age,facing) {
  const anchors=unit.star===7 && demonPoseBoots[unit.identity];
  if(!anchors || age<.08 || age>=.92) return false;
  const pose=age<.32?1:age<.64?2:3;
  const frame=unit.identity===0 && pose===2 && attack.motion==='s'?4:pose;
  const key=recipeKey(unit.star,unit.identity)+':'+frame;
  const image=demonAttackImages.get(key);
  if(!image) return false;
  const {canvas,padding}=outlinedDemonImage(key,image,unit.star);
  const scale=44/128;
  const footLine=178+padding;
  const [left,right]=anchors.frames[frame-1];
  const idleBoots=anchors.idle.map(foot=>(foot/192-.5)*44);
  const target=facing>0?idleBoots:[-idleBoots[1],-idleBoots[0]];
  const footScale=(target[1]-target[0])/((right-left)*scale);
  const naturalLeft=-(116+padding)*scale;
  const plantedLeft=target[0]-(left+padding)*scale*footScale;
  const end=Math.round(footLine-4/scale);
  context.save();
  context.scale(facing,1);
  for(let row=0;row<end;row+=4) {
    const next=Math.min(row+4,end);
    const height=(footLine-(row+next)/2)*scale;
    const weight=Math.max(0,Math.min(1,(21-height)/15));
    const width=canvas.width*scale*(1+(footScale-1)*weight);
    const left=naturalLeft+(plantedLeft-naturalLeft)*weight;
    const bottom=next===end?-4:(next-footLine)*scale;
    drawGroundedBand(context,canvas,row,next-row,left,(row-footLine)*scale,width,bottom);
  }
  context.restore();
  drawGroundedBoots(context,sprite,unit,4);
  return true;
}
function paintDemonAttack(context,x,y,targetX,targetY,shot) {
  const age=effectAge(shot);
  const {motion,star}=shot;
  const blade=bladeSweeps[motion];
  const color=star===7 && blade?'#ff4238':attackColors[motion] ?? roleData[shot.role].color;
  const facing=targetX<x?-1:1;
  context.save();
  if(blade && age>=.21 && age<.78) {
    const sweep=Math.min(1,(age-.21)/.37);
    const [start,end,flatten]=blade;
    const tip=start+(end-start)*sweep;
    const tail=start+(end-start)*Math.max(0,sweep-.68);
    const radius=19+star*2.7;
    context.translate(x+facing*10,y-21);
    context.scale(facing,1);
    context.rotate(Math.atan2(targetY-y,Math.max(20,Math.abs(targetX-x)))*.38);
    context.globalAlpha=Math.min(1,(.78-age)*7);
    context.fillStyle=color;
    context.beginPath();
    context.ellipse(0,0,radius,radius*flatten,0,tail,tip,end<start);
    const mid=(tail+tip)/2;
    context.quadraticCurveTo(radius*.51*Math.cos(mid),radius*flatten*.48*Math.sin(mid),
      radius*Math.cos(tail),radius*flatten*Math.sin(tail));
    context.closePath();context.fill();
    context.strokeStyle='#fff2da';context.lineWidth=star>=5?2.5:1.5;
    context.beginPath();
    context.ellipse(0,0,radius,radius*flatten,0,tail,tip,end<start);context.stroke();
  } else if(motion==='Q') {
    const push=Math.sin(Math.PI*Math.max(0,(age-.23)/.77));
    context.translate(x+facing*(13+push*17),y-18);
    context.scale(facing,1);
    context.strokeStyle=color;context.lineWidth=1+star*.25;
    context.globalAlpha=push;
    for(let i=0;i<2;i++) {
      context.beginPath();context.ellipse(i*5,0,5+star,10+star*2,0,-1.2,1.2);context.stroke();
    }
  } else if(!blade) {
    const handX=x+facing*(11+star*.6),handY=y-27;
    const charge=Math.min(1,age/.34);
    if(age<.38) {
      context.strokeStyle=color;context.lineWidth=1+star*.2;
      context.globalAlpha=charge;
      context.beginPath();context.arc(handX,handY,3+charge*(3+star*.7),0,Math.PI*2);context.stroke();
      context.fillStyle=color;
      for(let i=0;i<3+star;i++) {
        const angle=i*Math.PI*2/(3+star)-charge*2;
        const radius=13-charge*6+star*.6;
        context.fillRect(Math.round(handX+Math.cos(angle)*radius),Math.round(handY+Math.sin(angle)*radius),2,2);
      }
    } else if(age<.87) {
      const progress=Math.min(1,(age-.38)/.32);
      const vx=targetX-handX,vy=targetY-handY;
      context.translate(handX+vx*progress,handY+vy*progress);
      context.rotate(Math.atan2(vy,vx));
      const z=2+star*.57;
      context.globalAlpha=Math.min(1,(.87-age)*8);
      context.fillStyle=color;
      context.strokeStyle=color;
      context.lineWidth=Math.max(1,z*.48);
      context.beginPath();
      if(motion==='T' || motion==='B') {
        context.moveTo(-z*5,0);context.lineTo(-z*2,-z);
        context.lineTo(-z*2,z);context.lineTo(z*2,0);context.stroke();
      } else if(motion==='I' || motion==='D' || motion==='R') {
        context.moveTo(z*2,0);context.lineTo(0,-z);context.lineTo(-z*3,0);context.lineTo(0,z);
        context.closePath();context.fill();
      } else if(motion==='M') {
        context.moveTo(z*1.5,-z);context.lineTo(-z,-z*1.25);context.lineTo(-z*2,0);
        context.lineTo(-z,z*1.25);context.lineTo(z*1.5,z);context.stroke();
        context.fillRect(0,-z,z*.43,z*.7);context.fillRect(0,z*.3,z*.43,z*.7);
      } else if(motion==='G' || motion==='C' || motion==='H') {
        context.ellipse(0,0,z,z*(motion==='C'?.52:1),0,0,Math.PI*2);context.stroke();
        context.fillRect(-z/3,-z/3,z*.67,z*.67);
      } else {
        for(let i=0;i<3;i++) context.fillRect(-z*(2+i*1.4),-z/2+i%2*z,z,z*.43);
        context.arc(0,0,z,0,Math.PI*2);context.fill();
      }
    }
  }
  context.restore();
}
function paintSkillImpact(context,x,y,shot,age,area) {
  const star=shot.star ?? 1;
  const {effect,role}=shot;
  const color=roleData[role].color;
  const radius=4+age*(area ?? (effect==='hit'?8+star:13+star*2));
  const fragments=(effect==='hit'?3:5)+star*(effect==='hit'?1:2);
  const accent=rankColors[star-1];
  context.save();
  context.globalAlpha=1-age;
  context.fillStyle=effect==='income'?'#ffd970':color;
  for(let i=0;i<fragments;i++) {
    const angle=i*Math.PI*2/fragments+age*(effect==='curse'?1.7:.35);
    const px=Math.round(x+Math.cos(angle)*radius);
    const py=Math.round(y+Math.sin(angle)*radius-(effect==='income'?age*12:0));
    const size=star>=5?4:2;
    context.fillRect(px,py,size,effect==='frost'?size+2:size);
  }
  if(star>=3) {
    context.strokeStyle=color;
    context.lineWidth=star>=5?2.5:1.5;
    context.beginPath();
    context.arc(x,y,radius,0,Math.PI*2);
    context.stroke();
  }
  if(star>=5) {
    context.strokeStyle=accent;
    context.beginPath();
    context.arc(x,y,radius*.57,age*Math.PI,(age+1.65)*Math.PI);
    context.stroke();
    context.fillStyle=accent;
    for(let i=0;i<star-2;i++) {
      const angle=i*Math.PI*2/(star-2)-age;
      const px=x+Math.cos(angle)*radius*.74,py=y+Math.sin(angle)*radius*.74;
      context.fillRect(px-3,py-1,7,2);
      context.fillRect(px,py-3,2,7);
    }
  }
  if(star===7) {
    context.lineWidth=shot.executed?3:1.5;
    context.strokeStyle=shot.executed?'#fff1da':accent;
    context.beginPath();
    for(let i=0;i<6;i++) {
      const angle=i*Math.PI/3-age;
      const px=x+Math.cos(angle)*radius*1.17,py=y+Math.sin(angle)*radius*1.17;
      if(i===0) context.moveTo(px,py);
      else context.lineTo(px,py);
    }
    context.closePath();
    context.stroke();
  }
  context.restore();
}
const reducedAuraMotion=matchMedia('(prefers-reduced-motion: reduce)');
// Seventh-rank gemstone colors in roster order, including the two special lineages.
const seventhMistColors=[
  ['#ff542b','#ffb399'],['#aca3ed','#e3ddff'],['#ffe4a0','#fff5d5'],
  ['#ffc146','#ffe0a0'],['#ff4d99','#ffb1d3'],['#e87d46','#ffc9aa'],
  ['#70ed78','#c3ffc6'],['#aa67ff','#dfbbff'],['#70e6d7','#bcfff2']
];
function paintSeventhMist(context,identity,now,foreground) {
  const [color,highlight]=seventhMistColors[identity];
  const time=reducedAuraMotion.matches?650:now;
  const puffs=foreground?5:8;
  for(let i=0;i<puffs;i++) {
    const phase=((time+identity*171+i*3060/puffs+(foreground?530:0))%3060)/3060;
    const opacity=Math.sin(phase*Math.PI);
    const x=foreground?-16+phase*32:-28+phase*56;
    const y=(foreground?-7.1:-2)+(i%3)*2.1+Math.sin(phase*6+i)*1.3;
    const width=foreground?7+phase*8:11+phase*10+(i%3)*2;
    const height=foreground?3.3+phase*1.8:3.8+phase*2.5;
    context.save();
    context.translate(x,y);
    context.scale(width,height);
    const veil=context.createRadialGradient(-.22,-.15,0,0,0,1);
    veil.addColorStop(0,highlight+'90');
    veil.addColorStop(.44,color+'70');
    veil.addColorStop(.76,color+'2f');
    veil.addColorStop(1,color+'00');
    context.globalAlpha=opacity*(foreground?.48:.74);
    context.fillStyle=veil;
    context.fillRect(-1,-1,2,2);
    context.restore();
  }
}
function paintAura(x,y,star) {
  const radius=18+(star-4)*5;
  ctx.strokeStyle=rankColors[star-1];ctx.lineWidth=2;
  ctx.globalAlpha=.72;
  ctx.beginPath();
  ctx.ellipse(x,y+6,radius,12,0,0,Math.PI*2);
  ctx.stroke();
  ctx.fillStyle=rankColors[star-1];
  ctx.globalAlpha=.18;
  ctx.fill();
  ctx.globalAlpha=1;
  if(star>=5) for(const dx of [-radius+3,-radius+9,radius-9,radius-3]) ctx.fillRect(x+dx,y-5-Math.abs(dx)%5,3,3);
}
function floor(x,y,w,h,fill,stroke,line,draw=ctx) {
  const p=project(x,y);
  const left=Math.round(p.x), top=Math.round(p.y), width=Math.round(w*tileScale), height=Math.round(h*tileScale);
  draw.fillStyle=fill;
  draw.fillRect(left,top,width,height);
  if(stroke){draw.strokeStyle=stroke;draw.lineWidth=line;draw.strokeRect(left,top,width,height);}
}
function rangeCircle(x,y,radius,color,dashed=false) {
  ctx.save();
  ctx.beginPath();ctx.arc(x,y,radius*tileScale,0,Math.PI*2);
  ctx.fillStyle=color;ctx.globalAlpha=.10;ctx.fill();
  ctx.globalAlpha=.82;ctx.strokeStyle=color;ctx.lineWidth=2;
  if(dashed) ctx.setLineDash([6,5]);
  ctx.stroke();ctx.restore();
}
function paintRange() {
  const unit=game.board[game.selected];
  if (!unit) return;
  const cell=cells[game.selected], p=project(cell.x,cell.y);
  const radius=attackRange(unit), preview=game.skillPreview?.range;
  if(preview!=='attack') rangeCircle(p.x,p.y,radius,'#eaa979');
  if(preview==='attack') rangeCircle(p.x,p.y,radius,roleData[unit.role].color);
  if(preview==='aura' || preview==='hybridAura') rangeCircle(p.x,p.y,preview==='aura'?skills.curse.radius:allRounderAura(unit),roleData[unit.role].color,true);
  if(preview==='burst' || preview==='hybrid') {
    const point=pointerWorld || {x:cell.x+radius/2,y:cell.y};
    const fraction=Math.min(1,radius/(distance(cell,point)||1));
    const center=project(cell.x+(point.x-cell.x)*fraction,cell.y+(point.y-cell.y)*fraction);
    rangeCircle(center.x,center.y,preview==='hybrid'?allRounderRadius(unit):eliteRadius(unit),roleData[unit.role].color,true);
  }
}
function makeGround() {
  const ctx=groundCanvas.getContext('2d');
  ctx.scale(battlefieldResolution,battlefieldResolution);
  const stone=ctx.createRadialGradient(boardWidth/2,boardHeight/2,170,boardWidth/2,boardHeight/2,414);
  stone.addColorStop(0,'#454631');stone.addColorStop(1,'#262b22');
  ctx.fillStyle=stone;
  ctx.fillRect(0,0,boardWidth,boardHeight);
  floor(-.27,-.26,12.44,bottomLane+.75,'#50553a','#837358',2,ctx);
  function flecks(left,top,width,height,colors) {
    for(let y=0;y<height-4;y+=7) for(let x=0;x<width-4;x+=8) {
      const sample=(Math.imul(x+left,53)^Math.imul(y+top,197))>>>0;
      if (sample%7>3) continue;
      ctx.fillStyle=colors[sample%colors.length];
      ctx.fillRect(left+x+sample%4,top+y,sample%3+2,sample%2+1);
      if(sample%5<3) {
        ctx.fillStyle=sample%2?'#c3b48050':'#242b2466';
        ctx.fillRect(left+x+1/3,top+y+1,2/3,4/3);
        ctx.fillRect(left+x+3,top+y+3,4/3,2/3);
      }
    }
  }
  flecks(2,5,boardWidth-4,boardHeight-10,['#566044','#71664a','#444b36','#949069']);
  ctx.lineJoin='round';
  function road(color,width) {
    ctx.beginPath();
    points.forEach(([x,y],i)=>{const p=project(x,y); i?ctx.lineTo(Math.round(p.x),Math.round(p.y)):ctx.moveTo(Math.round(p.x),Math.round(p.y));});
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  road('#292e30',35);
  road('#596165',30);
  const brickTile=document.createElement('canvas');
  brickTile.width=72;brickTile.height=48;
  const brick=brickTile.getContext('2d');
  brick.fillStyle='#454d51';
  brick.fillRect(0,0,72,48);
  const bricks=['#6d7478','#777e82','#697175','#80868a','#737a7d','#686e73'];
  for(let row=0;row<8;row++) for(let col=-1;col<8;col++) {
    const x=col*9+row%2*4,y=row*6;
    const shade=((col+8)%8*13+row*7+(col+8)%8*row)%bricks.length;
    brick.fillStyle=bricks[shade];
    brick.fillRect(x+1,y+1,8,5);
    brick.fillStyle='#a3aaad55';
    brick.fillRect(x+1,y+1,7,1);
    brick.fillStyle='#242b3155';
    brick.fillRect(x+2,y+5,7,1);
    brick.fillRect(x+(shade%5)+2,y+3,2,1);
  }
  road(ctx.createPattern(brickTile,'repeat'),26);
  for(let i=1;i<pathLength;i+=1.15) {
    const a=position(i), b=position(i+.1), p=project(a.x,a.y), q=project(b.x,b.y);
    const dx=Math.sign(q.x-p.x),dy=Math.sign(q.y-p.y);
    ctx.fillStyle='#ced1c5';
    for(let j=-2;j<=2;j++) {
      const offset=2-Math.abs(j);
      ctx.fillRect(Math.round(p.x+(dx*offset-dy*j)*3)-1,Math.round(p.y+(dy*offset+dx*j)*3)-1,3,3);
    }
  }
  const turf=['#325632','#385e35','#3d6737','#466d3a','#527741','#608447','#70914c'];
  const hash=(x,y)=>{
    let n=Math.imul(x+73,0x1f123bb5)^Math.imul(y+41,0x5f356495);
    n=Math.imul(n^(n>>>15),0x2c1b3c6d);
    return (n^(n>>>12))>>>0;
  };
  for(const {x,y,columns,rows} of blocks) {
    const left=x-plotHalfCell, top=y-plotHalfCell;
    const width=2*plotHalfCell+cellPitch*(columns-1),height=2*plotHalfCell+cellPitch*(rows-1);
    floor(left-.06,top-.05,width+.12,height+.13,'#2f3929','#494638',2,ctx);
    floor(left,top,width,height,'#345732',null,0,ctx);
    const p=project(left,top);
    const l=Math.round(p.x),t=Math.round(p.y),w=Math.round(width*tileScale),h=Math.round(height*tileScale);
    ctx.save();
    ctx.beginPath();ctx.rect(l,t,w,h);ctx.clip();
    for(let dy=0;dy<h;dy+=2) for(let dx=0;dx<w;dx+=2) {
      const gx=l+dx,gy=t+dy;
      const sample=hash(gx,gy);
      const patch=Math.sin(gx*.099+Math.sin(gy*.08))+Math.cos(gy*.12+Math.sin(gx*.11));
      const shade=Math.max(0,Math.min(6,sample%5+Math.round(patch)));
      ctx.fillStyle=turf[shade];
      ctx.fillRect(gx,gy,2,2);
      if(sample%9<4) {
        ctx.fillStyle=turf[Math.min(shade+2,6)];
        ctx.fillRect(gx+1,gy-1,1,2);
      }
    }
    for(let dy=2;dy<h;dy+=3) for(let dx=2;dx<w;dx+=3) {
      const gx=l+dx,gy=t+dy,sample=hash(gx,gy);
      if(sample%17!==0) continue;
      ctx.fillStyle='#24472b';
      ctx.fillRect(gx-1,gy+1,4,1);
      ctx.fillStyle=sample%6===0?'#9b9c58':'#78954c';
      ctx.fillRect(gx-1,gy-1,1,2);
      ctx.fillRect(gx+1,gy-2,1,3);
      ctx.fillRect(gx+2,gy,1,1);
    }
    ctx.beginPath();
    for(let col=1;col<columns;col++) {
      const x=Math.round(p.x+(plotHalfCell+(col-.5)*cellPitch)*tileScale)+.5;
      ctx.moveTo(x,t);ctx.lineTo(x,t+h);
    }
    for(let row=1;row<rows;row++) {
      const y=Math.round(p.y+(plotHalfCell+(row-.5)*cellPitch)*tileScale)+.5;
      ctx.moveTo(l,y);ctx.lineTo(l+w,y);
    }
    ctx.lineWidth=1;ctx.strokeStyle='#19271d44';ctx.stroke();
    ctx.restore();
    ctx.strokeStyle='#242f23';ctx.lineWidth=3;ctx.strokeRect(l+1,t+1,w-2,h-2);
    ctx.strokeStyle='#80915a';ctx.lineWidth=1;ctx.strokeRect(l+.5,t+.5,w-1,h-1);
  }
  const thicket=['.....aa.....','...aabbba...','..abccbbaa..','.abbcbbcba..','abccbcbbbaaa','abbcbccbccba','.abbbbbbbaa.','..aaaooaaa..','....ahoo....','....oooo....'];
  const rock=['.....aa...','...aabaa..','..abcccaa.','.abbcbbbao','oabbbbbboo','..oooooo..'];
  for(const [x,y,size] of [[5,81,3],[31,223,2],[7,374,3],[22,542,2],[641,82,3],[648,278,2],[640,421,3],[647,590,2]]) {
    const shade=y%3===0?'#757746':'#4a583a';
    drawPixels(ctx,thicket,{a:'#354130',b:shade,c:'#899362',h:'#88664b',o:'#44382b'},x,Math.round(y*boardHeight/680),size);
  }
  for(const [x,y] of [[22,143],[10,304],[23,475],[645,157],[648,361],[648,541],[310,641]]) {
    drawPixels(ctx,rock,{a:'#736d5e',b:'#56544b',c:'#a29d87',o:'#3a3d33'},x,Math.round(y*boardHeight/680),2);
  }
  for (const [x,text,color] of [[.3,'입구','#f9a47f'],[4,'출구','#a4bff9']]) {
    const p=project(x,0);
    const entry=x<1;
    const palette=entry?{o:'#130c1a',a:'#ac71fc',b:'#532fa7',c:'#ede2fe',h:'#8497ff'}:
      {o:'#141423',a:'#92a7c5',b:'#26253b',c:'#e2cdf9',h:'#56617e'};
    drawPixels(ctx,entry?portalSprite:castleSprite,palette,Math.round(p.x)-15,p.y-28,3);
    ctx.fillStyle=color;ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillText(text,p.x,p.y-34);
  }
}
function enemySpriteSize(enemy) {
  return enemy.boss?58:enemy.type==='tank'?37:enemy.type==='swarm'?26:32;
}
const deathPixels=new Map();
const dissolveDuration=.54;
function deathFragments(key,image) {
  if(deathPixels.has(key)) return deathPixels.get(key);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=12;
  const context=canvas.getContext('2d');
  context.drawImage(image,0,0,12,12);
  const rgba=context.getImageData(0,0,12,12).data;
  const fragments=[];
  for(let i=0;i<144;i++) {
    const offset=i*4;
    if(rgba[offset+3]<110 || i%3===0) continue;
    fragments.push({x:(i%12+.5)/12,y:(Math.floor(i/12)+.5)/12,
      color:`rgb(${rgba[offset]},${rgba[offset+1]},${rgba[offset+2]})`,scatter:Math.sin(i*8.73)});
  }
  deathPixels.set(key,fragments);
  return fragments;
}
function paintEnemyDissolve(death) {
  const image=angelImages.get(death.key);
  if(!image) return;
  const {x,y}=project(death.x,death.y);
  const left=x-death.size/2, top=y+10-death.size*122/128;
  const cutoff=Math.max(0,1-death.age/.34);
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  if(cutoff>0) {
    ctx.drawImage(image,0,0,image.width,image.height*cutoff,
      left,top,death.size,death.size*cutoff);
  }
  for(const pixel of deathFragments(death.key,image)) {
    if(pixel.y<cutoff) continue;
    const travel=(death.age-(1-pixel.y)*.34)/.20;
    if(travel>=1) continue;
    ctx.globalAlpha=1-travel;
    ctx.fillStyle=pixel.color;
    ctx.fillRect(Math.round(left+pixel.x*death.size+pixel.scatter*travel*17),
      Math.round(top+pixel.y*death.size-travel*(7+Math.abs(pixel.scatter)*7)),2,2);
  }
  ctx.restore();
}
function paintBossDissolve(death) {
  const {x,y}=project(death.x,death.y);
  const progress=Math.min(1,death.age/death.duration);
  ctx.save();
  ctx.fillStyle='#0c0815d9';
  ctx.globalAlpha=Math.min(1,progress*12,(1-progress)*9);
  ctx.fillRect(0,0,boardWidth,boardHeight);
  ctx.globalAlpha=1;
  const light=ctx.createRadialGradient(x,y-13,3,x,y-13,62);
  light.addColorStop(0,'#ffdea65c');
  light.addColorStop(1,'#ffdea600');
  ctx.fillStyle=light;
  ctx.fillRect(x-62,y-75,124,124);
  paintEnemyDissolve(death);
  ctx.restore();
}
function paintRankStar(x,y,radius,color) {
  ctx.beginPath();
  for(let point=0;point<10;point++) {
    const angle=point*Math.PI/5-Math.PI/2;
    const length=point%2?radius*.46:radius;
    const px=x+Math.cos(angle)*length,py=y+Math.sin(angle)*length;
    if(point===0) ctx.moveTo(px,py);
    else ctx.lineTo(px,py);
  }
  ctx.closePath();
  ctx.lineWidth=1.3;ctx.strokeStyle='#211627';ctx.stroke();
  ctx.fillStyle=color;ctx.fill();
}
function paintRankBadge(x,y,star,now) {
  const color=rankColors[star-1];
  if(star<=5) {
    for(let i=0;i<star;i++) paintRankStar(x+(i-(star-1)/2)*6,y,3.2,color);
    return;
  }
  ctx.save();
  ctx.strokeStyle=color;
  ctx.lineWidth=1.25;
  if(star===6) {
    ctx.beginPath();
    ctx.ellipse(x,y,10,3.8,-.23,0,Math.PI*2);
    ctx.stroke();
  } else {
    ctx.globalAlpha=.68+.32*Math.sin(now/150)**2;
    ctx.beginPath();
    for(const side of [-1,1]) {
      ctx.moveTo(x+side*7,y+2);
      ctx.lineTo(x+side*12,y);
      ctx.lineTo(x+side*8,y-3);
      ctx.moveTo(x+side*9,y+4);
      ctx.lineTo(x+side*14,y+2);
    }
    ctx.stroke();
  }
  ctx.restore();
  paintRankStar(x,y,star===7?6.4:5.4,color);
}
function paintBoard(now) {
  ctx.clearRect(0,0,boardWidth,boardHeight);
  for(let i=0;i<cells.length;i++) {
    const {x,y}=cells[i], unit=game.board[i], selected=i===game.selected;
    if(selected || i===hoveredIndex) floor(x-.43,y-.43,.86,.86,'#c89f6359',selected?'#ffd598':'#e2cd9c88',selected?2:1);
    if (!unit) floor(x-.035,y-.035,.07,.07,'#e3d8aa65');
    if(i===game.expedition.slot) {
      const p=project(x,y);ctx.fillStyle='#e4bdff';ctx.textAlign='center';ctx.font='bold 12px system-ui';
      ctx.fillText('파견',p.x,p.y);
    }
  }
  const mergeUnit=game.board[game.mergeSource];
  const highlighted=game.mergeOverview?mergeOverviewSlots():null;
  const highlight=figure=>highlighted?.has(figure.i) || isPairMatch(mergeUnit,figure.unit);
  if(!mergeUnit && !game.mergeOverview) paintRange();
  const motions=new Map();
  for(const shot of game.shots) if(shot.from) motions.set(shot.from,shot);
  const figures=game.enemies.map(enemy=>({p:project(enemy.x+(enemy.lane ?? 0)*.22,enemy.y),enemy}));
  game.board.forEach((unit,i)=>{if(unit) figures.push({p:project(cells[i].x,cells[i].y),unit,cell:cells[i],i});});
  const drawLayer=figure=>highlight(figure)?3:figure.enemy?2:figure.i===game.selected?1:0;
  figures.sort((a,b)=>drawLayer(a)-drawLayer(b) || a.p.y-b.p.y);
  let mergeShadePainted=false;
  for(const {p,unit,enemy,cell,i} of figures) {
    if(!mergeShadePainted && highlight({i,unit})) {
      for(const shot of game.shots) paintEffect(shot);
      ctx.fillStyle='#100c17bd';
      ctx.fillRect(0,0,boardWidth,boardHeight);
      mergeShadePainted=true;
    }
    const x=Math.round(p.x),y=Math.round(p.y);
    if(unit) {
      ctx.beginPath();ctx.ellipse(x,y+12,18,9,0,0,Math.PI*2);
      ctx.fillStyle='#201d28a8';ctx.fill();
      ctx.strokeStyle=rankColors[unit.star-1];ctx.lineWidth=1.5;ctx.stroke();
      if(unit.star===6) paintAura(x,y,unit.star);
      const attack=motions.get(cell);
      paintCombatDemon(ctx,unit,x,y+16,attack,now,
        attack?attack.to.x-attack.from.x:0,attack?attack.to.y-attack.from.y:0);
      paintRankBadge(x,y+18,unit.star,now);
      if(unit.locked) {
        ctx.fillStyle='#fce39d';
        ctx.fillRect(x+15,y+11,8,6);
        ctx.strokeStyle='#fce39d';ctx.lineWidth=1.5;
        ctx.strokeRect(x+17,y+7,4,6);
      }
    } else {
      const size=enemySpriteSize(enemy);
      const stride=enemy.stun>0?null:enemy.progress*(enemy.boss?11:17);
      const foot=y+10, top=foot-size, width=size*.72, left=x-width/2;
      const filter=enemy.stun>0?'brightness(1.55)':enemy.slow>0?'saturate(.55) brightness(1.14)':
        enemy.shield>0?'brightness(1.25)':'none';
      drawAngel(ctx,angelKey(enemy),x,foot,size,filter,stride);
      ctx.fillStyle='#231925';ctx.fillRect(left,top-5,width,3);
      ctx.fillStyle='#ff8e86';ctx.fillRect(left,top-5,Math.round(width*Math.max(0,enemy.hp/enemy.max)),3);
    }
  }
  if(!mergeShadePainted) for(const shot of game.shots) paintEffect(shot);
  for(const death of game.enemyDeaths) paintEnemyDissolve(death);
  if(game.bossDissolve) paintBossDissolve(game.bossDissolve);
}
let pointerWorld=null;
function worldAtPointer(event) {
  const box=boardCanvas.getBoundingClientRect();
  return {x:((event.clientX-box.left)*boardWidth/box.width-boardLeft)/tileScale,
    y:((event.clientY-box.top)*boardHeight/box.height-boardTop)/tileScale};
}
function cellAtPointer(event) {
  const {x,y}=worldAtPointer(event);
  return cells.findIndex(cell=>Math.abs(cell.x-x)<=.46 && Math.abs(cell.y-y)<=.46);
}
const boardSurface=boardCanvas.parentElement;
const map=boardSurface.parentElement;
const camera={zoom:1,x:0,y:0,drag:null};
function updateCamera() {
  function clamped(offset,base,size,view) {
    if(camera.zoom===1) return 0;
    const scaled=size*camera.zoom;
    return scaled<=view?(view-scaled)/2-base:Math.max(view-base-scaled,Math.min(-base,offset));
  }
  camera.x=clamped(camera.x,boardSurface.offsetLeft,boardSurface.offsetWidth,map.clientWidth);
  camera.y=clamped(camera.y,boardSurface.offsetTop,boardSurface.offsetHeight,map.clientHeight);
  boardSurface.style.transform='translate('+camera.x+'px,'+camera.y+'px) scale('+camera.zoom+')';
  map.classList.toggle('zoomed',camera.zoom>1);
}
map.addEventListener('wheel',event=>{
  if (!event.ctrlKey || !event.deltaY) return;
  event.preventDefault();
  const bounds=boardCanvas.getBoundingClientRect();
  const next=Math.max(1,Math.min(3,camera.zoom*(event.deltaY<0?1.2:1/1.2)));
  const change=1-next/camera.zoom;
  camera.x+=(event.clientX-bounds.left)*change;
  camera.y+=(event.clientY-bounds.top)*change;
  camera.zoom=next;
  updateCamera();
  hoveredIndex=-1;pointerWorld=null;updateTowerTooltip();
},{passive:false});
window.addEventListener('resize',updateCamera);
boardCanvas.addEventListener('pointerdown',event=>{
  if(camera.zoom===1 || event.button!==0 || !event.isPrimary) return;
  camera.drag={id:event.pointerId,x:event.clientX,y:event.clientY,baseX:camera.x,baseY:camera.y,moved:false};
  boardCanvas.setPointerCapture(event.pointerId);
});
function stopPan() {
  const moved=camera.drag?.moved;
  camera.drag=null;
  map.classList.remove('dragging');
  return moved;
}
boardCanvas.addEventListener('pointerup',event=>{
  if (stopPan() || event.button!==0) return;
  const index=cellAtPointer(event);
  if(index>=0) chooseCell(index);
});
boardCanvas.addEventListener('pointercancel',stopPan);
window.addEventListener('pointerup',stopPan);
window.addEventListener('blur',stopPan);
boardCanvas.addEventListener('dragstart',event=>event.preventDefault());
let hoveredIndex=-1;
function updateTowerTooltip() {
  const tooltip=$('towerTooltip'), unit=game.board[hoveredIndex];
  tooltip.hidden=!unit;
  if (unit) tooltip.textContent=unitName(unit);
}
boardCanvas.addEventListener('pointermove',event=>{
  if (camera.drag?.id===event.pointerId) {
    const drag=camera.drag, dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(drag.moved || Math.hypot(dx,dy)>4) {
      drag.moved=true;
      camera.x=drag.baseX+dx;camera.y=drag.baseY+dy;
      map.classList.add('dragging');
      updateCamera();
      hoveredIndex=-1;pointerWorld=null;updateTowerTooltip();
      return;
    }
  }
  pointerWorld=worldAtPointer(event);
  hoveredIndex=event.pointerType==='touch'?-1:cellAtPointer(event);
  updateTowerTooltip();
  if (hoveredIndex<0 || !game.board[hoveredIndex]) return;
  const tooltip=$('towerTooltip'), bounds=map.getBoundingClientRect();
  tooltip.style.left=Math.max(4,Math.min(event.clientX-bounds.left+12,bounds.width-tooltip.offsetWidth-4))+'px';
  tooltip.style.top=Math.max(4,event.clientY-bounds.top-34)+'px';
});
boardCanvas.addEventListener('pointerleave',()=>{hoveredIndex=-1;pointerWorld=null;updateTowerTooltip();});
function showHome(visible) {
  $('home').hidden=!visible;
  $('gameHeader').hidden=visible;
  $('gameScreen').hidden=visible;
  if(visible) {
    for(const layer of [boardCanvas,groundCanvas]) {layer.width=1;layer.height=1;}
    demonCache.clear();
    layoutTitle();
  } else {
    prepareBoard();
  }
}
function beginGame() {
  if(researchedCount()>researchLimit) { legacy();return; }
  if($('dialog').open) closeDialog();
  showHome(false);
  camera.zoom=1;
  stopPan();
  updateCamera();
  reset();
}
function showOptions() {
  showDialog('옵션','전투 화면에서도 자동 시작과 공격 효과음을 바꿀 수 있습니다.',[
    ['자동 시작 '+(profile.auto?'켜짐':'꺼짐'),()=>{
      profile.auto=!profile.auto;$('auto').checked=profile.auto;save();showOptions();
    }],
    ['공격 효과음 '+(profile.sound?'켜짐':'꺼짐'),()=>{
      profile.sound=!profile.sound;$('sound').checked=profile.sound;save();showOptions();
    }],
    ['닫기',closeDialog]
  ]);
}
const arenaCanvas=$('eventArena');
arenaCanvas.width=168*battlefieldResolution;arenaCanvas.height=88*battlefieldResolution;
const arena=arenaCanvas.getContext('2d');
arena.scale(battlefieldResolution,battlefieldResolution);
function paintExpedition(now) {
  const zone=game.expedition, boss=activeExpeditionBoss();
  arena.fillStyle='#21172b';arena.fillRect(0,0,168,88);
  arena.fillStyle='#50355e';arena.fillRect(9,70,150,3);
  if(boss) {
    drawAngel(arena,'event:'+zone.index,124,72,57);
    arena.fillStyle='#433341';arena.fillRect(99,13,51,4);
    arena.fillStyle='#ff859d';arena.fillRect(99,13,Math.round(zone.hp/boss.hp*51),4);
  }
  if(zone.unit) paintCombatDemon(arena,zone.unit,47,72,zone.attack,now,76,-30);
  if(boss && zone.attack) {
    const age=effectAge(zone.attack);
    paintDemonAttack(arena,47,72,123,42,zone.attack);
    if(age>.22) paintSkillImpact(arena,123,42,zone.attack,(age-.22)/.78,22);
  }
}
// Castle and ridge silhouette traced against the half-size night illustration.
const castleOutline=[
  [277,254],[292,224],[304,211],[311,202],[323,192],[329,173],[335,154],[341,158],
  [347,143],[349,126],[352,119],[356,122],[364,100],[367,91],[371,112],[375,117],
  [382,118],[384,124],[390,123],[393,117],[397,123],[406,121],[413,113],[419,118],
  [421,104],[428,91],[433,75],[438,55],[442,77],[448,94],[451,92],[458,102],
  [461,116],[467,117],[471,115],[477,122],[486,122],[490,113],[493,103],[496,114],
  [502,121],[504,127],[508,134],[508,160],[515,167],[519,163],[524,170],[529,189],
  [535,194],[542,206],[553,218],[574,246],[574,310],[277,310]
];
function layoutTitle() {
  const scene=$('titleArt').closest('.title-scene');
  const width=scene.clientWidth,height=scene.clientHeight;
  if(!width || !height) return;
  // Use the same cover scale and crop as the background image.
  const scale=Math.max(width/1672,height/941);
  const artWidth=1672*scale, artHeight=941*scale;
  const cropX=(width-artWidth)*.5,cropY=(height-artHeight)*.24;
  const x=cropX+artWidth*.513;
  const y=cropY+artHeight*.265;
  const size=Math.max(23,Math.min(53,artWidth*.039,width*.086));
  const radiusX=Math.max(24,Math.min(artWidth*.215,Math.min(x,width-x)-size*.65));
  const sway=Math.max(3,Math.min(10,size*.18));
  const radiusY=Math.max(16,Math.min(artHeight*.165,radiusX*.54,y-size*.64-sway));
  const outline=castleOutline.map(([x,y])=>`${cropX+x*2*scale}px ${cropY+y*2*scale}px`);
  scene.style.setProperty('--castle-outline',`polygon(${outline.join(',')})`);
  scene.style.setProperty('--orbit-sway',sway+'px');
  scene.style.setProperty('--orbit-x',x+'px');
  scene.style.setProperty('--orbit-y',y+'px');
  scene.style.setProperty('--orbit-radius-x',radiusX+'px');
  scene.style.setProperty('--orbit-radius-y',radiusY+'px');
  scene.style.setProperty('--gem-size',size+'px');
}
function loadTitleArt() {
  const art=$('titleArt');
  art.src=titleBackdrop;
  document.querySelector('.parchment').style.setProperty('--parchment-art', 'url('+titleParchment+')');
  $('titleForeground').src=titleBackdrop;
  const orbit=document.querySelector('.gem-orbit');
  const colors=['#ff542b','#ab74ff','#ff803d','#ff4d99','#dc7c43','#ffe889','#70ed78'];
  orbit.replaceChildren(...titleGemImages.map((source,index)=>{
    const holder=document.createElement('i');
    holder.style.setProperty('--start-angle',180+index*180/(titleGemImages.length-1)+'deg');
    holder.style.setProperty('--orbit-delay',-index*28/titleGemImages.length+'s');
    holder.style.setProperty('--glow',colors[index]);
    holder.style.setProperty('--pulse-delay',-index*.51+'s');
    const gem=new Image();
    gem.alt='';
    gem.src=source;
    holder.append(gem);
    return holder;
  }));
  new ResizeObserver(layoutTitle).observe(art.closest('.title-scene'));
  layoutTitle();
}
function titleMenuAction(id,action) {
  const button=$(id), label=button.querySelector('.ink-label'), paper=button.closest('.parchment');
  button.onclick=async ()=>{
    if(paper.inert || $('home').hidden || $('dialog').open) return;
    if(reducedAuraMotion.matches) {action();return;}
    const rows=4, columns=6;
    // Shared cut points keep the lettering intact until individual ink fragments fade.
    const points=Array.from({length:rows+1},(_,y)=>Array.from({length:columns+1},(_,x)=>{
      const dx=x>0 && x<columns?Math.sin(x*11+y*19)*4:0;
      const dy=y>0 && y<rows?Math.cos(x*17+y*13)*7:0;
      return (x/columns*100+dx)+'% '+(y/rows*100+dy)+'%';
    }));
    const color=getComputedStyle(button).color;
    const fragments=Array.from({length:rows*columns},(_,i)=>{
      const x=i%columns,y=Math.floor(i/columns);
      const fragment=document.createElement('span');
      fragment.className='ink-fragment';
      fragment.setAttribute('aria-hidden','true');
      fragment.textContent=label.textContent;
      fragment.style.setProperty('--ink-color',color);
      fragment.style.setProperty('--ink-cut','polygon('+[
        points[y][x],points[y][x+1],points[y+1][x+1],points[y+1][x]
      ].join(',')+')');
      fragment.style.setProperty('--ink-delay',((i*73)%285)+'ms');
      return fragment;
    });
    label.append(...fragments);
    label.classList.add('erasing');
    paper.inert=true;
    try {
      await Promise.allSettled(label.getAnimations({subtree:true}).map(animation=>animation.finished));
      if(!$('home').hidden && !$('dialog').open) action();
    } finally {
      fragments.forEach(fragment=>fragment.remove());
      label.classList.remove('erasing');
      paper.inert=false;
    }
  };
}
function showHomeCodex() {
  showDialog('악마 · 적 · 유물 도감','악마 기록, 전투에서 만난 적, 현재 판의 유물 보유 현황을 확인할 수 있습니다.',[['닫기',closeDialog]]);
  $('dialogBody').insertBefore($('codexContent'),$('dialogBody').lastElementChild);
  mark();
}
titleMenuAction('play',beginGame);
titleMenuAction('homeRecords',showRecords);
titleMenuAction('homeLegacy',legacy);
titleMenuAction('homeCodex',showHomeCodex);
titleMenuAction('options',showOptions);
$('dialog').addEventListener('close',()=>{if(!$('dialog').open) restoreCodex();});
const settingsDialog=$('settingsDialog');
function toggleSettings() {
  if(!$('home').hidden) return;
  if(settingsDialog.open) settingsDialog.close();
  else {
    $('settingsSound').checked=profile.sound;
    settingsDialog.showModal();
  }
  mark();
}
function returnToTitle() {
  settingsDialog.close();
  if($('dialog').open) closeDialog();
  showHome(true);
  reset();
}
$('pauseMenu').onclick=toggleSettings;
$('resumeGame').onclick=toggleSettings;
$('returnHome').onclick=returnToTitle;
$('exitGame').onclick=()=>{
  if(window.chrome?.webview) {
    window.chrome.webview.postMessage('exit-game');
    return;
  }
  returnToTitle();
  if(window.opener) window.close();
  else showDialog('게임 종료','현재 게임을 종료했습니다. 브라우저 탭을 닫을 수 있습니다.',[['닫기',closeDialog]]);
};
$('settingsSound').onchange=event=>{
  $('sound').checked=event.target.checked;
  $('sound').onchange(event);
};
settingsDialog.addEventListener('close',()=>mark());
$('draw').onclick=draw;
$('autoMerge').onclick=autoMergeAll;
$('place').onclick=()=>placeReward(game.selected,rewardForPlacement());
$('wave').onclick=toggleWave;
$('researchSkill').onclick=useResearchSkill;
$('sendEvent').onclick=sendExpedition;
$('recallEvent').onclick=recallExpedition;
$('legacy').onclick=legacy;
$('speed').onchange=event=>{game.speed=Number(event.target.value);mark();};
$('sound').checked=profile.sound;
$('sound').onchange=event=>{profile.sound=event.target.checked;save();if(profile.sound) activateAudio();};
document.addEventListener('pointerdown',activateAudio);
document.addEventListener('keydown',activateAudio);
document.addEventListener('keydown',event=>{
  if(event.defaultPrevented || (event.repeat && event.code!=='Space') || event.isComposing || event.ctrlKey || event.altKey || event.metaKey || !$('home').hidden) return;
  if(event.code==='Escape') {
    event.preventDefault();
    toggleSettings();
    return;
  }
  if(modalOpen() || event.target.closest?.('input,select,textarea,[contenteditable]')) return;
  switch(event.code) {
    case 'Space': if(!event.repeat) toggleWave(); break;
    case 'KeyQ': draw(); break;
    case 'KeyW': placeReward(game.selected,rewardForPlacement()); break;
    case 'KeyE': sellTower(game.selected); break;
    case 'KeyR': selectMerge(); break;
    case 'KeyF': sendExpedition(); break;
    case 'KeyG': recallExpedition(); break;
    case 'KeyH': useResearchSkill(); break;
    default: return;
  }
  event.preventDefault();
});
$('auto').checked=profile.auto;
$('auto').onchange=event=>{profile.auto=event.target.checked;game.autoTime=7;save();mark();};
const ash=document.createDocumentFragment();
for(let i=0;i<144;i++) {
  const fleck=document.createElement('i');
  fleck.style.left=(i*61.83%100)+'%';
  fleck.style.top=(i*41.42%100)+'%';
  fleck.style.setProperty('--size',(i%11===0?2:1)+'px');
  fleck.style.setProperty('--duration',(8+i%13)+'s');
  fleck.style.animationDelay=-(i*0.73%17)+'s';
  ash.append(fleck);
}
$('battleAsh').append(ash);
const recipeButtons=new Map();
loadTitleArt();
renderRecipes();
for(let star=1;star<=maxStar;star++) for(const identity of rosterIds(star)) {
  const option=document.createElement('option');
  option.value=identity+':'+star;
  option.textContent=unitName(recipeTower(star,identity));
  $('codexUnit').append(option);
}
$('codexUnit').onchange=()=>mark();
reset();
loadUnitSprites().then(()=>{
  $('play').disabled=false;
}).catch(error=>{
  console.error('Failed to load unit sprites',error);
  $('spriteStatus').textContent='유닛 이미지를 불러오지 못했습니다. 최신 프로젝트 파일을 확인해 주세요.';
  $('spriteStatus').hidden=false;
});
let last=0, frameTime=0, lastCountdown=-1, lastPaint=-Infinity;
function frame(now) {
  const elapsed=(now-(last||now))/1000;
  const dt=Math.min(.09,elapsed);
  last=now;
  if($('home').hidden && !document.hidden && !game.bossDissolve && !game.paused && !modalOpen() && ['ready','wave'].includes(game.phase))
    game.played+=Math.min(elapsed,.35);
  let battleNow=now;
  if(settingsDialog.open) {
    frameTime=0;
  } else if(game.bossDissolve) {
    const dissolve=game.bossDissolve;
    dissolve.startedAt ??= now;
    battleNow=dissolve.startedAt;
    dissolve.age+=dt;
    frameTime=0;
    if(dissolve.age>=dissolve.duration) {
      game.bossDissolve=game.pendingBossDissolves.shift() ?? null;
      mark();
    }
  } else {
    game.shots=game.shots.filter(shot=>(shot.time-=elapsed)>0);
    game.enemyDeaths=game.enemyDeaths.filter(death=>(death.age+=dt)<dissolveDuration);
    const expedition=game.expedition;
    if(expedition.attack && (expedition.attack.time-=elapsed)<=0) expedition.attack=null;
    frameTime+=dt*game.speed;
    while(frameTime>=1/30 && !game.bossDissolve) {
      step(1/30);
      frameTime-=1/30;
    }
  }
  const countdown=Math.ceil(game.autoTime);
  if(countdown!==lastCountdown) {dirty=true;lastCountdown=countdown;}
  if(dirty) {renderUI();updateTowerTooltip();dirty=false;}
  if ($('home').hidden && !settingsDialog.open && now-lastPaint>=31) {
    paintBoard(battleNow);paintExpedition(battleNow);lastPaint=now;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
