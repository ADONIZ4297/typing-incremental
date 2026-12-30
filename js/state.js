/* ---------- 상태 (화면은 건드리지 않음) ---------- */
// ?words=사람,과일 로 사전에서 나올 단어를 고정할 수 있음 (확인용)
const fixedWords = new URLSearchParams(location.search).get('words')?.split(',').filter(Boolean);

let lastWord = '';   // 방금 완성한 단어
let target = [], progress = 0, peak = 0, hadError = false, errorNow = false;
let combo = 0, balance = 0, shownBalance = 0, shields = 0, sinceShield = 0;
let lastDict = DICTS[0];       // 왼쪽에서 고른 사전
let queue = [];                // 책상 위의 단어 {w, g, d}. g는 0 보통 1 황금 2 무지개, d는 사전 id
let current = null;            // 지금 치고 있는 카드 (queue 중 하나)
const up = {}, found = {};   // 업그레이드 레벨, 사전별 찾은 단어

const num = v => typeof v === 'number' || typeof v === 'string' ? Number(v) : NaN;
const int = (v, max) => Number.isFinite(num(v)) ? Math.min(max, Math.max(0, Math.floor(num(v)))) : 0;
const readWord = item =>
  typeof item === 'string' ? item && { w: item, g: 0 } :
  item && typeof item.w === 'string' && item.w ? { w: item.w, g: item.g === 1 || item.g === 2 ? item.g : 0 } : null;
// unseen: 도감을 닫아 둔 동안 새로 찾은 단어, marks: 지금 도감에 '새' 표시할 단어
const unseen = new Set();
let marks = new Set();

function loadSave() {
  let save = null;
  try { save = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { /* 저장 데이터가 없거나 깨졌으면 처음부터 */ }
  // 항목마다 따로 검사해서, 하나가 깨져도 나머지(특히 잔고)는 살린다
  for (const p of DICTS) {
    const saved = save?.found?.[p.id];
    found[p.id] = new Set(Array.isArray(saved) ? saved.filter(w => p.words.includes(w)) : []);   // 모르는 단어는 버림
  }
  for (const u of UPGRADES) up[u.id] = int(save?.upgrades?.[u.id], u.max);
  for (const w of Array.isArray(save?.unseen) ? save.unseen : []) if (DICTS.some(p => found[p.id].has(w))) unseen.add(w);
  if (Number.isFinite(num(save?.balance))) balance = Math.max(0, num(save.balance));
  if (Array.isArray(save?.queue) && save.queue.length) {
    const from = save.dict ?? save.pack;   // pack: 팩이 있던 때의 저장
    if (Object.hasOwn(OLD_REFUND, from)) balance += OLD_REFUND[from];
    const p = DICTS.find(p => p.id === from);
    if (p) lastDict = p;
    for (const raw of save.queue) {
      const item = readWord(raw), d = DICTS.find(x => x.id === raw?.d) || p;
      if (item && d && (fixedWords?.length || d.words.includes(item.w))) {
        const p = num(raw?.done?.p);
        if (p >= 0 && p < Infinity) {   // 완성과 제출이 나뉘어 있던 때의 저장: 완성해 둔 카드는 바로 등록
          balance += Math.round(p);
          if (d.words.includes(item.w)) found[d.id].add(item.w);
        } else queue.push({ ...item, d: d.id });
      }
    }
  }
  shields = int(save?.shields, up.shield);
  sinceShield = int(save?.sinceShield, SHIELD_EVERY);
  lastDict = DICTS.find(p => p.id === save?.last) || lastDict;
  // 판매원이 있던 때의 저장: 안 팔린 카드는 값을 바로 주고, 없어진 업그레이드 (판매원, 한 번에 뽑기)에 쓴 돈은 돌려줌
  for (const c of [save?.pile, save?.carrying].flatMap(list => Array.isArray(list) ? list : [])) {
    if (Number.isFinite(num(c?.p))) balance += Math.max(0, Math.round(num(c.p)));
  }
  for (const [id, base, growth, max] of [['carry', 15, 2.2, 8], ['speed', 20, 1.6, 10], ['multi', 60, 2, 9]]) {
    for (let i = int(save?.upgrades?.[id], max); i-- > 0;) balance += Math.round(base * growth ** i);
  }
  // 예전 이름의 제출 업그레이드는 새 등록 업그레이드로 이어받음
  if (int(save?.upgrades?.tap, 1)) up.click = 1;
  if (int(save?.upgrades?.sell, 1)) up.enter = 1;
  // 예전의 팩 레벨은 가장 높았던 만큼 기본 단가 레벨로 바꿔 줌
  for (let n of Object.values(save?.completions ?? {})) {
    let level = 0;
    for (n = int(n, 1e6); level < 9 && n >= level + 2; level++) n -= level + 2;
    up.rate = Math.max(up.rate, level);
  }
  balance += [0, 0, 300, 2300][int(save?.sellerStage, 3)];   // 더 예전의 자전거·트럭 값
  if (!isUnlocked(lastDict)) lastDict = DICTS[0];
  shownBalance = balance;
}

// 이미 등록한 단어가 있는 사전은 계속 열려 있음 (단어를 늘려도 다시 잠기지 않게)
// 첫 사전만 열려 있고, 앞 사전을 완성하면 다음 사전이 열림 (따로 저장하지 않음)
const isComplete = p => found[p.id].size === p.words.length;
const isUnlocked = p => p === DICTS[0] || found[p.id].size > 0 || isComplete(DICTS[DICTS.indexOf(p) - 1]);
const dictOf = card => DICTS.find(p => p.id === card.d);
const isNew = card => dictOf(card).words.includes(card.w) && !found[card.d].has(card.w);
const deskSize = () => 1 + up.draw;
const freeSeats = () => Math.max(0, deskSize() - queue.length);

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      balance, queue, shields, sinceShield, last: lastDict.id, upgrades: up, unseen: [...unseen],
      found: Object.fromEntries(DICTS.map(p => [p.id, [...found[p.id]]]))
    }));
  } catch {}
}

const comboCap = () => 20 + 5 * up.combo;
const multiplier = () => 1 + Math.min(combo, comboCap()) / 10;
const luckBonus = g => g === 2 ? 5 * (5 + up.gold) : g === 1 ? 5 + up.gold : 1;
const perfectBonus = card => card === current && hadError ? 1 : 1 + up.perfect / 10;
const rateOf = p => p.rate * (1 + up.rate / 4);
// 타건 하나의 값. 단가·타건 표시·지급이 모두 이 함수를 씀
const factor = card => rateOf(dictOf(card)) * multiplier() * luckBonus(card.g) * perfectBonus(card);
const pay = n => Math.round(n * factor(current));
// 연쇄로 완성된 카드의 값. 직접 친 게 아니라 완벽 보너스는 없음
const chainPay = card => Math.round(keys(card.w).length * rateOf(dictOf(card)) * multiplier() * luckBonus(card.g));
const price = () => !current ? 0 : pay(progress);

const upCost = u => Math.round(u.base * u.growth ** up[u.id]);

// 단어마다 따로 행운을 굴림 (뽑을 때 정해 저장)
function roll() {
  const r = Math.random(), rainbow = .005 + .003 * up.luck, golden = .05 + .02 * up.luck;
  return r < rainbow ? 2 : r < rainbow + golden ? 1 : 0;
}
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
// 뽑는 값. 책상이 비었는데 돈이 모자라면 첫 사전은 공짜 (빈털터리로 막히지 않게)
const drawCost = p => p === DICTS[0] && !queue.length && balance < p.cost ? 0 : p.cost;
// 한 번 누를 때 나올 장수: 책상의 빈자리만큼, 단 가진 돈 안에서 (공짜는 한 장만)
const drawCount = p => drawCost(p) ? Math.min(freeSeats(), Math.floor(balance / p.cost)) : 1;
// 무작위로 한 단어를 뽑음. 책상에 있는 단어와 방금 친 단어는 피함
function drawWord(p) {
  const pool = fixedWords?.length ? fixedWords : p.words.filter(w => w !== lastWord && !queue.some(c => c.w === w));
  return pool[Math.random() * pool.length | 0];
}
