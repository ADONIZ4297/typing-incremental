/* ---------- 상태 (화면은 건드리지 않음) ---------- */
// ?words=사람,과일 로 사전에서 나올 단어를 고정할 수 있음 (확인용)
const fixedWords = new URLSearchParams(location.search).get('words')?.split(',').filter(Boolean);

let lastWord = '';   // 방금 완성한 단어
let target = [], progress = 0, peak = 0, hadError = false, errorNow = false;
let combo = 0, balance = 0, shownBalance = 0, shields = 0, sinceShield = 0, chainCd = 0;
let level = 1, xp = 0, skillPts = 0, pityCount = 0, pendingUpgrade = 0;
let lastDict = DICTS[0];       // 왼쪽에서 고른 사전
let queue = [];                // 책상 위의 단어 {w, g, d, r, promoted}. g: 0 보통 1 황금 2 무지개, r: 0~4 희귀도
let current = null;            // 지금 치고 있는 카드 (queue 중 하나)
const up = {}, found = {}, skills = {};   // 업그레이드 레벨, 사전별 찾은 단어, 스킬 레벨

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
  for (const s of SKILLS) skills[s.id] = int(save?.skills?.[s.id], s.max);
  level = Math.max(1, int(save?.level, 999) || 1);
  xp = int(save?.xp, 1e9);
  const spentPts = SKILLS.reduce((sum, s) => sum + skills[s.id], 0);
  if (spentPts > level - 1) level = spentPts + 1;
  skillPts = Math.max(0, (level - 1) - spentPts);
  pityCount = int(save?.pityCount, 99);
  pendingUpgrade = int(save?.pendingUpgrade, 10);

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
        const pVal = num(raw?.done?.p);
        if (pVal >= 0 && pVal < Infinity) {   // 완성과 제출이 나뉘어 있던 때의 저장: 완성해 둔 카드는 바로 등록
          balance += Math.round(pVal);
          if (d.words.includes(item.w)) found[d.id].add(item.w);
        } else {
          const r = d.rarityOf.get(item.w) ?? int(raw?.r, RARITIES.length - 1);
          queue.push({ ...item, d: d.id, r });
        }
      }
    }
  }
  shields = int(save?.shields, up.shield);
  sinceShield = int(save?.sinceShield, SHIELD_EVERY);
  chainCd = up.chain && Number.isFinite(num(save?.chainCd)) ? Math.min(chainCooldown(up.chain), Math.max(0, num(save.chainCd))) : 0;
  lastDict = DICTS.find(p => p.id === save?.last) || lastDict;
  // 판매원·우체부가 있던 때의 저장: 안 팔린 카드는 값을 바로 주고, 없어진 업그레이드에 쓴 돈은 돌려줌
  for (const c of [save?.pile, save?.carrying, save?.postPile, save?.postCarrying].flatMap(list => Array.isArray(list) ? list : [])) {
    if (Number.isFinite(num(c?.p))) balance += Math.max(0, Math.round(num(c.p)));
  }
  for (const [id, base, growth, max] of [['carry', 15, 2.2, 8], ['speed', 20, 1.6, 10], ['multi', 60, 2, 9], ['postSpeed', 60, 1.65, 10], ['postCarry', 90, 1.75, 10]]) {
    for (let i = int(save?.upgrades?.[id], max); i-- > 0;) balance += Math.round(base * growth ** i);
  }
  // 예전 이름의 제출 업그레이드는 새 등록 업그레이드로 이어받음
  if (int(save?.upgrades?.tap, 1)) up.click = 1;
  if (int(save?.upgrades?.sell, 1)) up.enter = 1;
  // 예전의 팩 레벨은 가장 높았던 만큼 기본 단가 레벨로 바꿔 줌
  for (let n of Object.values(save?.completions ?? {})) {
    let lv = 0;
    for (n = int(n, 1e6); lv < 9 && n >= lv + 2; lv++) n -= lv + 2;
    up.rate = Math.max(up.rate, lv);
  }
  balance += [0, 0, 300, 2300][int(save?.sellerStage, 3)];   // 더 예전의 자전거·트럭 값
  if (!isUnlocked(lastDict)) lastDict = DICTS[0];
  shownBalance = balance;
}

// 이미 등록한 단어가 있는 사전은 계속 열려 있음 (단어를 늘려도 다시 잠기지 않게)
// 첫 사전만 열려 있고, 앞 사전의 해금 목표(unlockNeed)를 채우면 다음 사전이 열림
const isComplete = p => found[p.id].size === p.words.length;
const isUnlockMet = p => found[p.id].size >= p.unlockNeed;
const isUnlocked = p => p === DICTS[0] || found[p.id].size > 0 || isUnlockMet(DICTS[DICTS.indexOf(p) - 1]);
const dictOf = card => DICTS.find(p => p.id === card.d);
const isNew = card => dictOf(card).words.includes(card.w) && !found[card.d].has(card.w);
const deskSize = () => 1 + up.draw;
const freeSeats = () => Math.max(0, deskSize() - queue.length);
const chainReady = () => up.chain > 0 && chainCd <= 0;

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      balance, queue, shields, sinceShield, chainCd,
      level, xp, skillPts, skills, pityCount, pendingUpgrade,
      last: lastDict.id, upgrades: up, unseen: [...unseen],
      found: Object.fromEntries(DICTS.map(p => [p.id, [...found[p.id]]]))
    }));
  } catch {}
}

const comboCap = () => 20 + 5 * up.combo;
const multiplier = () => 1 + Math.min(combo, comboCap()) / 10;
const luckBonus = g => g === 2 ? 5 * (5 + up.gold) : g === 1 ? 5 + up.gold : 1;
const rarityBonus = r => RARITIES[r]?.rateMult ?? 1;
const perfectBonus = card => card === current && hadError ? 1 : 1 + up.perfect / 10;
const rateOf = p => p.rate * (1 + up.rate / 4);
// 타건 하나의 값. 단가·타건 표시·지급이 모두 이 함수를 씀
const factor = card => rateOf(dictOf(card)) * rarityBonus(card.r ?? 0) * multiplier() * luckBonus(card.g) * perfectBonus(card);
const pay = n => Math.round(n * factor(current));
// 연쇄로 완성된 카드의 값. 직접 친 게 아니라 완벽 보너스는 없음
const chainPay = card => Math.round(keys(card.w).length * rateOf(dictOf(card)) * rarityBonus(card.r ?? 0) * multiplier() * luckBonus(card.g));
const price = () => !current ? 0 : pay(progress);

const upCost = u => Math.round(u.base * u.growth ** up[u.id]);

/* ---------- 레벨업 · 스킬트리 · 5단계 희귀도 추첨 ---------- */
const skillUnlocked = s => !s.req || (skills[s.req.id] || 0) >= s.req.lv;
const canBuySkill = s => skillPts > 0 && (skills[s.id] || 0) < s.max && skillUnlocked(s);
const pityLimit = () => skills.pity ? 14 - 2 * skills.pity : 0;

function rarityWeights(p, includeCombo = true) {
  if (!p.hasTiers) return [1, 0, 0, 0, 0];
  const comboMult = includeCombo && skills.comboRarity ? 1 + combo * 0.015 * skills.comboRarity : 1;
  const raw = [
    Math.max(15, 100 * (1 - skills.prune * 0.15)),
    10 + skills.tier1 * 14,
    skills.tier2 ? (7 + (skills.tier2 - 1) * 8) * comboMult : 0,
    skills.tier3 ? (3.5 + (skills.tier3 - 1) * 4.5) * comboMult : 0,
    skills.tier4 ? (1.5 + (skills.tier4 - 1) * 2) * comboMult : 0
  ];
  return raw.map((w, r) => p.tiers[r].length ? w : 0);
}

function rarityChances(p, includeCombo = true) {
  const weights = rarityWeights(p, includeCombo);
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  return weights.map(w => (w / sum) * 100);
}

function pickWeightedIndex(weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) return 0;
  let rollVal = Math.random() * sum;
  for (let i = 0; i < weights.length; i++) {
    rollVal -= weights[i];
    if (rollVal <= 0) return i;
  }
  return weights.length - 1;
}

function rollRarity(p) {
  if (!p.hasTiers) return { r: 0, promoted: false, pityTriggered: false };
  const weights = rarityWeights(p, true);
  const limit = pityLimit();
  let pityTriggered = false;
  if (limit > 0 && skills.tier2 > 0 && pityCount >= limit) {
    const highSum = weights[2] + weights[3] + weights[4];
    if (highSum > 0) {
      weights[0] = 0; weights[1] = 0;
      pityTriggered = true;
    }
  }
  let r = pickWeightedIndex(weights);
  let promoted = false;
  if (pendingUpgrade > 0 && r < RARITIES.length - 1 && p.tiers[r + 1].length) {
    r++;
    pendingUpgrade--;
    promoted = true;
  }
  if (r >= 2) pityCount = 0;
  else if (limit > 0 && skills.tier2 > 0) pityCount++;
  return { r, promoted, pityTriggered };
}

function calcXp(card, fresh, perfect, isChain) {
  const r = card.r ?? 0;
  const base = keys(card.w).length * (RARITIES[r]?.xpMult ?? 1);
  const freshMult = fresh ? 3 : 1;
  const perfMult = perfect ? 1.25 : 1;
  const chainMult = isChain ? 0.6 : 1;
  const longMult = (card.w.length >= 4 && r >= 2 && skills.longHunter > 0) ? (1 + skills.longHunter * 0.3) : 1;
  return Math.max(1, Math.round(base * freshMult * perfMult * chainMult * longMult));
}

function gainXp(amount) {
  xp += amount;
  let gained = 0;
  while (xp >= xpNeed(level)) {
    xp -= xpNeed(level);
    level++;
    skillPts++;
    gained++;
  }
  return gained;
}

// 단어마다 따로 행운을 굴림 (뽑을 때 정해 저장). 희귀 이상 단어는 '이중 행운' 스킬 적용
function roll(r = 0) {
  const dualMult = r >= 2 ? 1 + skills.dualLuck * 0.3 : 1;
  const val = Math.random();
  const rainbow = (.005 + .003 * up.luck) * dualMult;
  const golden = (.05 + .02 * up.luck) * dualMult;
  return val < rainbow ? 2 : val < rainbow + golden ? 1 : 0;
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
// 사전에서 희귀도와 미등록 레이더를 적용해 한 장의 카드를 뽑음
function drawCard(p) {
  if (fixedWords?.length) {
    const w = fixedWords[Math.random() * fixedWords.length | 0];
    const r = p.rarityOf.get(w) ?? 0;
    return { w, g: roll(r), d: p.id, r, promoted: false, pityTriggered: false };
  }
  const { r, promoted, pityTriggered } = rollRarity(p);
  const avail = list => list.filter(w => w !== lastWord && !queue.some(c => c.w === w));
  let pool = avail(p.tiers[r]);
  if (!pool.length) pool = p.tiers[r];
  if (!pool.length) pool = avail(p.words);
  if (!pool.length) pool = p.words;

  let w;
  if (skills.newMagnet > 0) {
    const boost = 1 + 0.45 * skills.newMagnet;
    const weights = pool.map(word => found[p.id].has(word) ? 1 : boost);
    w = pool[pickWeightedIndex(weights)];
  } else {
    w = pool[Math.random() * pool.length | 0];
  }
  const actualR = p.rarityOf.get(w) ?? r;
  return { w, g: roll(actualR), d: p.id, r: actualR, promoted, pityTriggered };
}
