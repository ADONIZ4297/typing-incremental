/* ---------- 화면 요소와 상점/카드 표시 ---------- */
const STAGE_W = 1920, STAGE_H = 1080;
const $ = id => document.getElementById(id);
const appEl = $('app');
let appScale = 1;

function fitStage() {
  appScale = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
  document.documentElement.style.setProperty('--app-scale', appScale.toFixed(6));
}
function stagePoint(cx, cy) {
  const r = appEl.getBoundingClientRect(), s = appScale || 1;
  return { x: (cx - r.left) / s, y: (cy - r.top) / s };
}
function stageRect(el) {
  const ar = appEl.getBoundingClientRect(), r = el.getBoundingClientRect(), s = appScale || 1;
  return {
    left: (r.left - ar.left) / s,
    top: (r.top - ar.top) / s,
    right: (r.right - ar.left) / s,
    bottom: (r.bottom - ar.top) / s,
    width: r.width / s,
    height: r.height / s
  };
}

const input = $('input'), deskEl = $('desk'), deskCardsEl = $('deskCards'), typedEl = $('typed'),
      enterEl = $('enter'), balanceEl = $('balance'),
      comboEl = $('combo'), hintEl = $('hint'), stage = $('stage'),
      shieldEl = $('shield'), chainEl = $('chain'), buffEl = $('buff'), bannerEl = $('banner'), upEl = $('upgrades'),
      bookEl = $('book'), bookToggle = $('bookToggle'),
      levelBoxEl = $('levelBox'), levelTextEl = $('levelText'), xpTextEl = $('xpText'), xpFillEl = $('xpFill'),
      skillOpenEl = $('skillOpen'), spBadgeEl = $('spBadge'), skillModalEl = $('skillModal'),
      skillMetaEl = $('skillMeta'), skillOddsEl = $('skillOdds'), skillGridEl = $('skillGrid'),
      skillLinesEl = $('skillLines'), skillResetEl = $('skillReset'), skillCloseEl = $('skillClose'),
      emptyTitle = $('emptyTitle'), emptySub = $('emptySub');

// 돈 표시: 동전 아이콘 + 숫자
const money = (n, sign = '') => `${sign}<i class="coin" role="img" aria-label="코인"></i>${Math.round(n).toLocaleString('ko-KR')}`;

// 16x16 픽셀 아트 SVG 아이콘 (사전, 상태, 컨트롤, 희귀도, 업그레이드)
const PIXEL_ICONS = {
  animal: `<rect x="4" y="3" width="2" height="3" fill="#ffdfaa"/><rect x="10" y="3" width="2" height="3" fill="#ffdfaa"/><rect x="2" y="6" width="2" height="3" fill="#f3c47e"/><rect x="12" y="6" width="2" height="3" fill="#f3c47e"/><rect x="5" y="7" width="6" height="5" fill="#ffdfaa"/><rect x="4" y="9" width="8" height="4" fill="#f3c47e"/><rect x="6" y="8" width="4" height="2" fill="#fff5de"/>`,
  plant: `<rect x="7" y="9" width="2" height="5" fill="#7fd67a"/><rect x="4" y="13" width="8" height="2" fill="#c88d42"/><rect x="3" y="4" width="5" height="4" fill="#8ce884"/><rect x="4" y="3" width="3" height="1" fill="#c8ffbd"/><rect x="8" y="6" width="5" height="3" fill="#59b864"/><rect x="9" y="5" width="3" height="1" fill="#8ce884"/>`,
  food: `<rect x="5" y="2" width="1" height="3" fill="#fff2d6"/><rect x="8" y="1" width="1" height="4" fill="#fff2d6"/><rect x="11" y="2" width="1" height="3" fill="#fff2d6"/><rect x="2" y="7" width="12" height="2" fill="#ffd978"/><rect x="2" y="9" width="12" height="3" fill="#e86a4a"/><rect x="4" y="12" width="8" height="2" fill="#b8422a"/><rect x="5" y="14" width="6" height="1" fill="#872b19"/>`,
  thing: `<rect x="3" y="5" width="10" height="8" fill="#e0a955"/><rect x="4" y="4" width="8" height="1" fill="#ffd98a"/><rect x="3" y="7" width="10" height="2" fill="#9c6223"/><rect x="7" y="6" width="2" height="4" fill="#fff0be"/><rect x="4" y="12" width="8" height="1" fill="#784616"/>`,
  world: `<rect x="5" y="2" width="6" height="12" fill="#6cc8e8"/><rect x="3" y="4" width="10" height="8" fill="#6cc8e8"/><rect x="2" y="6" width="12" height="4" fill="#6cc8e8"/><rect x="5" y="3" width="4" height="3" fill="#8be084"/><rect x="4" y="6" width="3" height="3" fill="#8be084"/><rect x="9" y="7" width="4" height="4" fill="#69c46c"/><rect x="6" y="11" width="3" height="2" fill="#8be084"/>`,
  idiom: `<rect x="3" y="2" width="10" height="2" fill="#c88d42"/><rect x="4" y="4" width="8" height="8" fill="#f7ebd4"/><rect x="3" y="12" width="10" height="2" fill="#c88d42"/><rect x="5" y="6" width="6" height="1" fill="#8c5a32"/><rect x="5" y="8" width="6" height="1" fill="#8c5a32"/><rect x="5" y="10" width="4" height="1" fill="#8c5a32"/><rect x="2" y="2" width="1" height="2" fill="#ffd978"/><rect x="13" y="2" width="1" height="2" fill="#ffd978"/>`,
  lock: `<rect x="5" y="2" width="6" height="2" fill="#d79b4b"/><rect x="4" y="4" width="2" height="3" fill="#d79b4b"/><rect x="10" y="4" width="2" height="3" fill="#d79b4b"/><rect x="3" y="7" width="10" height="7" fill="#c88d42"/><rect x="4" y="7" width="8" height="1" fill="#f2c478"/><rect x="7" y="9" width="2" height="3" fill="#2b1b13"/>`,
  shield: `<rect x="3" y="2" width="10" height="2" fill="#9cd8ff"/><rect x="3" y="4" width="10" height="5" fill="#6bb5eb"/><rect x="4" y="9" width="8" height="2" fill="#4f93cc"/><rect x="6" y="11" width="4" height="2" fill="#4f93cc"/><rect x="7" y="13" width="2" height="1" fill="#3a74a8"/><rect x="5" y="4" width="2" height="4" fill="#d6f0ff"/>`,
  chain: `<rect x="8" y="1" width="3" height="2" fill="#d6f0ff"/><rect x="6" y="3" width="4" height="2" fill="#83c9f5"/><rect x="4" y="5" width="5" height="2" fill="#83c9f5"/><rect x="3" y="7" width="9" height="2" fill="#d6f0ff"/><rect x="7" y="9" width="5" height="2" fill="#83c9f5"/><rect x="6" y="11" width="4" height="2" fill="#4f93cc"/><rect x="5" y="13" width="3" height="2" fill="#4f93cc"/>`,
  fire: `<rect x="7" y="1" width="2" height="2" fill="#fff2a6"/><rect x="6" y="3" width="4" height="2" fill="#ffd45e"/><rect x="4" y="5" width="8" height="3" fill="#ff9d3b"/><rect x="3" y="8" width="10" height="4" fill="#e85a3b"/><rect x="5" y="8" width="6" height="4" fill="#ffd45e"/><rect x="7" y="10" width="2" height="3" fill="#fff7cc"/><rect x="5" y="12" width="6" height="2" fill="#c93a2b"/>`,
  sparkle: `<rect x="7" y="1" width="2" height="14" fill="#fff6b8"/><rect x="1" y="7" width="14" height="2" fill="#fff6b8"/><rect x="5" y="5" width="6" height="6" fill="#7fd685"/><rect x="7" y="7" width="2" height="2" fill="#ffffff"/>`,
  star: `<rect x="7" y="1" width="2" height="3" fill="#ffd45e"/><rect x="6" y="4" width="4" height="2" fill="#ffd45e"/><rect x="1" y="6" width="14" height="2" fill="#ffd45e"/><rect x="3" y="8" width="10" height="2" fill="#f2b632"/><rect x="4" y="10" width="8" height="2" fill="#f2b632"/><rect x="3" y="12" width="3" height="2" fill="#d9931e"/><rect x="10" y="12" width="3" height="2" fill="#d9931e"/><rect x="7" y="6" width="2" height="2" fill="#fff7cc"/>`,
  crown: `<rect x="2" y="4" width="2" height="6" fill="#ffd45e"/><rect x="7" y="3" width="2" height="7" fill="#fff2a6"/><rect x="12" y="4" width="2" height="6" fill="#ffd45e"/><rect x="4" y="6" width="8" height="4" fill="#f2b632"/><rect x="2" y="10" width="12" height="3" fill="#d9931e"/><rect x="4" y="11" width="2" height="1" fill="#e85a5a"/><rect x="7" y="11" width="2" height="1" fill="#6cc8e8"/><rect x="10" y="11" width="2" height="1" fill="#7fd685"/>`,
  up: `<rect x="7" y="2" width="2" height="2" fill="#fff2a6"/><rect x="5" y="4" width="6" height="2" fill="#ffd45e"/><rect x="3" y="6" width="10" height="2" fill="#ffae4a"/><rect x="6" y="8" width="4" height="6" fill="#ffae4a"/><rect x="7" y="8" width="2" height="5" fill="#ffd45e"/>`,
  gem: `<rect x="5" y="2" width="6" height="2" fill="#e6ccff"/><rect x="3" y="4" width="10" height="3" fill="#b982f0"/><rect x="4" y="7" width="8" height="2" fill="#9254cf"/><rect x="5" y="9" width="6" height="2" fill="#9254cf"/><rect x="6" y="11" width="4" height="2" fill="#6e36a8"/><rect x="7" y="13" width="2" height="1" fill="#6e36a8"/><rect x="5" y="4" width="2" height="3" fill="#ffffff"/>`,
  trash: `<rect x="6" y="1" width="4" height="2" fill="#e8a497"/><rect x="3" y="3" width="10" height="2" fill="#e8a497"/><rect x="4" y="5" width="8" height="9" fill="#c7695b"/><rect x="6" y="7" width="1" height="5" fill="#2b1815"/><rect x="9" y="7" width="1" height="5" fill="#2b1815"/>`,
  check: `<rect x="12" y="3" width="2" height="2" fill="#9be8a8"/><rect x="10" y="5" width="2" height="2" fill="#7fd685"/><rect x="8" y="7" width="2" height="2" fill="#7fd685"/><rect x="6" y="9" width="2" height="2" fill="#7fd685"/><rect x="4" y="7" width="2" height="2" fill="#7fd685"/><rect x="2" y="5" width="2" height="2" fill="#9be8a8"/><rect x="6" y="11" width="2" height="2" fill="#52ab5e"/>`,
  close: `<rect x="3" y="3" width="2" height="2" fill="#f0b5aa"/><rect x="5" y="5" width="2" height="2" fill="#e87a6b"/><rect x="7" y="7" width="2" height="2" fill="#e87a6b"/><rect x="9" y="9" width="2" height="2" fill="#e87a6b"/><rect x="11" y="11" width="2" height="2" fill="#f0b5aa"/><rect x="11" y="3" width="2" height="2" fill="#f0b5aa"/><rect x="9" y="5" width="2" height="2" fill="#e87a6b"/><rect x="5" y="9" width="2" height="2" fill="#e87a6b"/><rect x="3" y="11" width="2" height="2" fill="#f0b5aa"/>`,
  reset: `<rect x="5" y="2" width="6" height="2" fill="#f2c478"/><rect x="3" y="4" width="2" height="4" fill="#f2c478"/><rect x="11" y="4" width="2" height="3" fill="#d79b4b"/><rect x="10" y="5" width="4" height="2" fill="#ffd45e"/><rect x="11" y="9" width="2" height="3" fill="#f2c478"/><rect x="5" y="12" width="6" height="2" fill="#f2c478"/><rect x="3" y="9" width="2" height="3" fill="#d79b4b"/>`,
  soundOn: `<rect x="2" y="6" width="3" height="4" fill="#f2c478"/><rect x="5" y="4" width="2" height="8" fill="#f2c478"/><rect x="7" y="3" width="2" height="10" fill="#ffd45e"/><rect x="11" y="5" width="1" height="6" fill="#9be8a8"/><rect x="13" y="3" width="1" height="10" fill="#7fd685"/>`,
  soundOff: `<rect x="2" y="6" width="3" height="4" fill="#8f745a"/><rect x="5" y="4" width="2" height="8" fill="#8f745a"/><rect x="7" y="3" width="2" height="10" fill="#a88b6e"/><rect x="11" y="5" width="1" height="2" fill="#e85a5a"/><rect x="12" y="7" width="1" height="2" fill="#e85a5a"/><rect x="13" y="9" width="1" height="2" fill="#e85a5a"/><rect x="13" y="5" width="1" height="2" fill="#e85a5a"/><rect x="11" y="9" width="1" height="2" fill="#e85a5a"/>`,
  tree: `<rect x="7" y="9" width="2" height="5" fill="#b87c4b"/><rect x="5" y="13" width="6" height="2" fill="#875422"/><rect x="6" y="2" width="4" height="3" fill="#9be8a8"/><rect x="4" y="4" width="8" height="3" fill="#6cc46d"/><rect x="3" y="7" width="10" height="3" fill="#4f9954"/><rect x="5" y="5" width="2" height="1" fill="#ffd45e"/><rect x="10" y="7" width="2" height="1" fill="#ffd45e"/>`,
  book: `<rect x="2" y="3" width="5" height="10" fill="#f7ebd4"/><rect x="9" y="3" width="5" height="10" fill="#f7ebd4"/><rect x="7" y="4" width="2" height="9" fill="#c88d42"/><rect x="1" y="4" width="1" height="9" fill="#9c3b2e"/><rect x="14" y="4" width="1" height="9" fill="#9c3b2e"/><rect x="3" y="5" width="3" height="1" fill="#8f745a"/><rect x="3" y="7" width="3" height="1" fill="#8f745a"/><rect x="10" y="5" width="3" height="1" fill="#8f745a"/><rect x="10" y="7" width="3" height="1" fill="#8f745a"/>`,
  shelf: `<rect x="2" y="3" width="3" height="10" fill="#e07a5f"/><rect x="6" y="2" width="3" height="11" fill="#68b57d"/><rect x="10" y="4" width="4" height="9" fill="#6c96cc"/><rect x="1" y="13" width="14" height="2" fill="#c88d42"/>`,
  cards: `<rect x="5" y="2" width="8" height="10" fill="#dcc6a0"/><rect x="6" y="3" width="6" height="8" fill="#f7ebd4"/><rect x="3" y="4" width="8" height="10" fill="#ad8757"/><rect x="4" y="5" width="6" height="8" fill="#fff8e8"/><rect x="5" y="7" width="4" height="1" fill="#23150d"/><rect x="5" y="9" width="3" height="1" fill="#8f745a"/>`,
  stamp: `<rect x="6" y="2" width="4" height="4" fill="#c88d42"/><rect x="7" y="6" width="2" height="3" fill="#875422"/><rect x="3" y="9" width="10" height="3" fill="#e86a4a"/><rect x="2" y="12" width="12" height="2" fill="#b83232"/>`,
  click: `<rect x="7" y="2" width="2" height="6" fill="#fff2d6"/><rect x="9" y="5" width="2" height="5" fill="#f7ebd4"/><rect x="11" y="6" width="2" height="5" fill="#e6d2ae"/><rect x="5" y="6" width="2" height="6" fill="#f7ebd4"/><rect x="6" y="10" width="6" height="4" fill="#e6d2ae"/><rect x="4" y="2" width="2" height="1" fill="#ffd45e"/><rect x="10" y="2" width="2" height="1" fill="#ffd45e"/>`,
  drag: `<rect x="7" y="2" width="2" height="2" fill="#9be8a8"/><rect x="5" y="4" width="6" height="2" fill="#7fd685"/><rect x="7" y="6" width="2" height="4" fill="#7fd685"/><rect x="3" y="10" width="10" height="4" fill="#f7ebd4"/><rect x="4" y="11" width="8" height="2" fill="#ad8757"/>`,
  key: `<rect x="2" y="4" width="12" height="8" fill="#e6d2ae"/><rect x="3" y="5" width="10" height="6" fill="#fff8e8"/><rect x="2" y="12" width="12" height="1" fill="#ad8757"/><rect x="5" y="7" width="6" height="2" fill="#23150d"/>`,
  enter: `<rect x="11" y="3" width="2" height="6" fill="#ffd45e"/><rect x="5" y="7" width="8" height="2" fill="#ffd45e"/><rect x="5" y="5" width="2" height="2" fill="#fff2a6"/><rect x="3" y="7" width="2" height="2" fill="#fff2a6"/><rect x="5" y="9" width="2" height="2" fill="#fff2a6"/>`,
  desk: `<rect x="2" y="4" width="12" height="4" fill="#68b57d"/><rect x="1" y="3" width="14" height="2" fill="#c88d42"/><rect x="2" y="8" width="2" height="5" fill="#875422"/><rect x="12" y="8" width="2" height="5" fill="#875422"/>`,
  range: `<rect x="7" y="2" width="2" height="12" fill="#83c9f5"/><rect x="2" y="7" width="12" height="2" fill="#83c9f5"/><rect x="6" y="6" width="4" height="4" fill="#fff2a6"/><rect x="3" y="3" width="2" height="2" fill="#4f93cc"/><rect x="11" y="3" width="2" height="2" fill="#4f93cc"/><rect x="3" y="11" width="2" height="2" fill="#4f93cc"/><rect x="11" y="11" width="2" height="2" fill="#4f93cc"/>`,
  clover: `<rect x="5" y="3" width="3" height="3" fill="#7fd685"/><rect x="8" y="3" width="3" height="3" fill="#6cc46d"/><rect x="5" y="6" width="3" height="3" fill="#6cc46d"/><rect x="8" y="6" width="3" height="3" fill="#52ab5e"/><rect x="7" y="9" width="2" height="5" fill="#4f9954"/>`,
  lens: `<rect x="4" y="2" width="6" height="2" fill="#83c9f5"/><rect x="2" y="4" width="2" height="6" fill="#83c9f5"/><rect x="10" y="4" width="2" height="6" fill="#83c9f5"/><rect x="4" y="10" width="6" height="2" fill="#83c9f5"/><rect x="4" y="4" width="6" height="6" fill="#d6f0ff"/><rect x="10" y="10" width="2" height="2" fill="#c88d42"/><rect x="12" y="12" width="2" height="2" fill="#875422"/>`,
  magnet: `<rect x="3" y="3" width="3" height="7" fill="#e85a5a"/><rect x="10" y="3" width="3" height="7" fill="#e85a5a"/><rect x="3" y="3" width="3" height="2" fill="#e6e6e6"/><rect x="10" y="3" width="3" height="2" fill="#e6e6e6"/><rect x="4" y="10" width="8" height="3" fill="#c93838"/>`,
  filter: `<rect x="2" y="2" width="12" height="2" fill="#f2c478"/><rect x="4" y="4" width="8" height="2" fill="#d79b4b"/><rect x="6" y="6" width="4" height="3" fill="#c88d42"/><rect x="7" y="9" width="2" height="5" fill="#875422"/>`,
  xp: `<rect x="7" y="2" width="2" height="12" fill="#9be8a8"/><rect x="2" y="7" width="12" height="2" fill="#9be8a8"/><rect x="5" y="5" width="6" height="6" fill="#58b86b"/><rect x="7" y="7" width="2" height="2" fill="#ffffff"/>`,
  medal: `<rect x="5" y="1" width="2" height="4" fill="#e85a5a"/><rect x="9" y="1" width="2" height="4" fill="#4f8fd9"/><rect x="4" y="5" width="8" height="8" fill="#f2b632"/><rect x="5" y="6" width="6" height="6" fill="#ffd45e"/><rect x="7" y="7" width="2" height="4" fill="#875013"/>`,
  coin: `<rect x="5" y="2" width="6" height="12" fill="#f2b632"/><rect x="3" y="4" width="10" height="8" fill="#f2b632"/><rect x="5" y="4" width="4" height="3" fill="#fff1a8"/><rect x="7" y="6" width="2" height="4" fill="#b57218"/>`
};
const pxIcon = (id, cls = '') =>
  `<svg class="px-icon ${cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${PIXEL_ICONS[id] || ''}</svg>`;

const UP_ICONS = {
  click: 'click', enter: 'enter', keydraw: 'key', toss: 'trash',
  draw: 'desk', chain: 'chain', range: 'range', rate: 'coin',
  luck: 'clover', gold: 'crown', combo: 'fire', shield: 'shield', perfect: 'star'
};
const SKILL_ICONS = {
  tier1: 'lens', tier2: 'star', tier3: 'gem', tier4: 'crown', prune: 'filter',
  comboRarity: 'fire', perfectPromote: 'up', longHunter: 'shield',
  newMagnet: 'magnet', pity: 'gem', dualLuck: 'clover'
};
const rarityIcons = r => r === 4 ? pxIcon('crown', 'r-ic') : pxIcon('star', 'r-ic').repeat(r);

// 뽑은 단어가 없을 때의 안내 문구
function renderEmptyText() {
  emptyTitle.textContent = '단어를 뽑으세요';
  emptySub.textContent = up.keydraw ? '아래 버튼이나 Space' : '아래 버튼을 클릭하세요';
}

/* ---------- 책상 ---------- */
const views = new Map();   // 카드 → { el, chars, ends, keys, slot, jx, jy, rot }
let slotCount = 1, deskCols = 1;
const curEl = () => views.get(current)?.el ?? deskCardsEl;

function freeSlot() {
  const used = new Set([...views.values()].map(v => v.slot));
  const free = Array.from({ length: slotCount }, (_, i) => i).filter(i => !used.has(i));
  return free[Math.random() * free.length | 0] ?? 0;
}
function addView(card) {
  const el = document.createElement('div');
  const r = card.r ?? 0;
  el.className = 'desk-card' + (r ? ` r${r}` : '') + (card.g === 1 ? ' golden' : card.g === 2 ? ' rainbow' : '');
  el.innerHTML = '<div class="tags"></div><div class="w"></div><div class="worth"></div>';
  let sum = 0;
  const ends = [...card.w].map(ch => (sum += keys(ch).length));
  const chars = [...card.w].map((ch, i) => {
    const span = Object.assign(document.createElement('span'), { textContent: ch });
    span.style.setProperty('--hue', 45 + i * 47 % 270);   // 오타 빨강과 헷갈리지 않게 빨간 계열은 뺌
    return span;
  });
  el.querySelector('.w').append(...chars);
  if (card.w.length > 5) el.querySelector('.w').style.fontSize = 5 / card.w.length + 'em';   // 긴 단어도 카드 안에
  views.set(card, { el, chars, ends, keys: keys(card.w), slot: freeSlot(), jx: Math.random(), jy: Math.random(), rot: Math.random() * 10 - 5 });
  deskCardsEl.append(el);
}
function removeView(card) {
  views.get(card)?.el.remove();
  views.delete(card);
}

// 책상을 자리 수만큼 칸으로 나누고, 카드마다 자기 칸 안에서만 삐뚤빼뚤하게 놓아 서로 겹치지 않음
const CARD_W = 206, CARD_H = 92;
function layoutDesk() {
  const W = deskCardsEl.clientWidth, H = deskCardsEl.clientHeight, n = Math.max(deskSize(), queue.length);
  if (!W || !H) return;
  let cols = 1, rows = n, scale = 0;
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c), s = Math.min(1.25, W / c * .92 / CARD_W, H / r * .8 / CARD_H);
    if (s > scale) { scale = s; cols = c; rows = r; }
  }
  slotCount = cols * rows;
  deskCols = cols;
  const seen = new Set();
  for (const v of views.values()) {   // 칸 수가 바뀌어 자리를 잃은 카드는 빈칸으로
    if (v.slot >= slotCount || seen.has(v.slot)) { v.slot = -1; v.slot = freeSlot(); }
    seen.add(v.slot);
  }
  const cw = W / cols, ch = H / rows, w = CARD_W * scale, h = CARD_H * scale;
  for (const v of views.values()) {
    const a = Math.abs(v.rot) * Math.PI / 180;
    const boxW = w * Math.cos(a) + h * Math.sin(a), boxH = h * Math.cos(a) + w * Math.sin(a);   // 기울인 카드가 차지하는 크기
    const x = (v.slot % cols + .5) * cw + (v.jx - .5) * Math.max(0, cw - boxW);
    const y = (Math.floor(v.slot / cols) + .5) * ch + (v.jy - .5) * Math.max(0, ch - boxH);
    Object.assign(v.el.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px', rotate: v.rot + 'deg', fontSize: 40 * scale + 'px' });
  }
}

// 연쇄 완성이 닿는 카드: 책상 칸으로 잰 거리가 범위 안인 카드
function cardsNear(card) {
  const at = c => { const { slot } = views.get(c); return [slot % deskCols, Math.floor(slot / deskCols)]; };
  const [x, y] = at(card);
  return queue.filter(c => c !== card && Math.hypot(at(c)[0] - x, at(c)[1] - y) <= RANGES[up.range].r);
}

// 새로 뽑은 카드가 아래 버튼에서 날아와 책상에 흩뿌려짐
function scatter(cards, from) {
  if (calm()) return;
  cards.forEach((card, i) => {
    const { el } = views.get(card), r = stageRect(el);
    const dx = from.left + from.width / 2 - r.left - r.width / 2, dy = from.top + from.height / 2 - r.top - r.height / 2;
    el.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 240 - 120}deg) scale(.25)`, opacity: 0 },
      { transform: 'scale(1.08)', opacity: 1, offset: .8 },
      { transform: 'none', opacity: 1 }
    ], { duration: 280, delay: i * Math.min(45, 300 / cards.length), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
  });
}

function renderTags() {
  deskCardsEl.classList.toggle('click', !!up.click);
  for (const [card, { el }] of views) {
    const r = card.r ?? 0;
    const rarityTag = r ? `<span class="r${r} icon-tag" title="${RARITIES[r].name}">${rarityIcons(r)}</span>` : '';
    const promoTag = card.promoted ? `<span class="promo" title="등급 승급">${pxIcon('up', 't-ic')} 승급</span>` : '';
    const newTag = isNew(card) ? `<span class="new">새 단어</span>` : '';
    const luckTag = card.g ? `<span class="g${card.g}" title="${card.g === 2 ? '무지개' : '황금'} ×${luckBonus(card.g)}">×${luckBonus(card.g)}</span>` : '';
    el.firstChild.innerHTML = rarityTag + promoTag + newTag + luckTag;
  }
}

function renderChain() {
  if (!up.chain) {
    chainEl.textContent = '';
    chainEl.className = '';
    chainEl.style.removeProperty('--cd');
    return;
  }
  if (!chainEl.firstElementChild) {
    chainEl.innerHTML = `${pxIcon('chain', 'chain-icon')}<span class="chain-text"></span>`;
  }
  const total = chainCooldown(up.chain), ready = chainCd <= 0;
  const pct = ready ? 100 : Math.max(0, Math.min(100, (1 - chainCd / total) * 100));
  chainEl.classList.toggle('ready', ready);
  chainEl.style.setProperty('--cd', pct.toFixed(1) + '%');
  chainEl.title = ready ? '연쇄 완성 준비됨' : `연쇄 완성 ${chainCd.toFixed(1)}초 후 준비`;
  chainEl.lastElementChild.textContent = ready ? '연쇄 준비!' : `${chainCd.toFixed(1)}초`;
}

const howToRegister = () => up.click
  ? `${pxIcon('click', 'foot-ic')}<span>눌러 등록</span>`
  : `${pxIcon('drag', 'foot-ic')}<span>끌어 등록</span>`;
const isReady = () => !!current && progress === target.length && !errorNow;   // 다 쳐서 등록할 수 있음
function render() {
  const ready = isReady();
  const near = new Set(current && chainReady() ? cardsNear(current) : []);   // 연쇄가 준비됐을 때 닿는 카드를 보여 줌
  for (const [card, { el, chars, ends }] of views) {
    const mine = card === current;
    el.classList.toggle('current', mine);
    el.classList.toggle('ready', mine && ready);
    el.classList.toggle('near', near.has(card));
    // 단가는 치는 카드에만, 지금까지 번 값
    el.lastChild.innerHTML = !mine ? '' : money(price());
    chars.forEach((span, i) => {
      const start = i ? ends[i - 1] : 0;
      span.className = !mine ? '' :
        progress >= ends[i] ? 'done' :
        errorNow && progress >= start ? 'wrong' :
        progress > start ? 'part' : '';
    });
  }
  stage.classList.toggle('empty', !queue.length);
  const tossable = up.toss && !input.value ? queue.length : 0;
  const tossEl = $('toss');
  tossEl.innerHTML = tossable ? `${pxIcon('trash', 'foot-ic')}<span>${tossable}장 버리기</span><kbd>⌫</kbd>` : '';
  tossEl.title = tossable ? `책상 카드 ${tossable}장 모두 버리기 (Backspace)` : '';
  enterEl.innerHTML = up.enter ? `${pxIcon('stamp', 'foot-ic')}<span>Enter 등록</span>` : howToRegister();
  enterEl.title = up.enter ? 'Enter 키로 등록' : (up.click ? '카드를 클릭해 등록' : '카드를 위 사전으로 끌어 등록');
  enterEl.classList.toggle('ready', ready);
  renderTopBook();
  typedEl.textContent = input.value;
  typedEl.style.color = errorNow ? 'var(--bad)' : '';
  comboEl.innerHTML = combo ? `${pxIcon('fire', 'st-ic')}<b>${combo} 콤보</b><small>×${multiplier().toFixed(1)}</small>` : '';
  comboEl.title = combo ? `${combo} 콤보 (×${multiplier().toFixed(1)})` : '';
  shieldEl.innerHTML = queue.length && (shields || up.shield) ? `${pxIcon('shield', 'shield-icon')}<span>방어</span><b>${shields}</b>` : '';
  shieldEl.title = `오타 방어 ${shields}회`;
  const buffs = [];
  if (pendingUpgrade > 0) buffs.push(`<span class="buff-promo" title="다음 뽑기 +1등급 승급 예약">${pxIcon('up', 'st-ic')}승급 ×${pendingUpgrade}</span>`);
  if (skills.pity > 0 && skills.tier2 > 0 && lastDict.hasTiers) {
    const lim = pityLimit();
    const cur = Math.min(pityCount, lim);
    buffs.push(`<span class="buff-pity${cur >= lim ? ' ready' : ''}" title="희귀 이상 보장 카운트">${pxIcon('gem', 'st-ic')}천장 ${cur}/${lim}</span>`);
  }
  buffEl.innerHTML = buffs.join('');
  renderChain();
  document.documentElement.style.setProperty('--warmth', Math.min(1, combo / 18).toFixed(2));
}

// 다음 단어를 받을 준비 (책상의 카드는 그대로)
function readyForNext() {
  current = null; target = [];
  progress = 0; peak = 0; hadError = false; errorNow = false;
  input.readOnly = !queue.length;   // 책상이 비었을 때는 입력(한글 조합)이 시작되지 않게
  renderEmptyText();
  renderTags();
  render();
}
function initDesk() {
  queue.forEach(addView);
  new ResizeObserver(layoutDesk).observe(deskCardsEl);
  layoutDesk();
  readyForNext();
}

/* ---------- 사전 ---------- */
const paint = (el, p) => {
  el.style.setProperty('--pack-color', p.color);
  el.style.setProperty('--pack-hi', p.hi);
  el.style.setProperty('--pack-dark', p.dark);
};
// 왼쪽 목록. 누르면 가운데에서 쓸 사전이 바뀜
const dictButtons = DICTS.map(p => {
  const button = document.createElement('button');
  paint(button, p);
  $('dicts').append(button);
  return button;
});
const topBook = $('books').appendChild(document.createElement('div'));       // 가운데 위: 등록할 사전
const drawButton = $('shop').appendChild(document.createElement('button'));  // 가운데 아래: 단어 뽑기
// 카드가 날아갈 곳: 지금 고른 사전이면 가운데 위, 아니면 왼쪽 목록
const bookFor = p => {
  const button = dictButtons[DICTS.indexOf(p)];
  return p === lastDict || !button.offsetParent ? topBook : button;
};
function selectDict(p) {
  if (!isUnlocked(p) || p === lastDict) return;
  lastDict = p;
  hintEl.textContent = '';
  persist();
  renderShop();
}
const rateText = r => (Math.round(r * 100) / 100).toLocaleString('ko-KR');
const progressBar = p => `<div class="bar"><i style="width:${found[p.id].size / p.words.length * 100}%"></i></div>`;
// 등록을 기다리는 카드가 있으면 그 카드의 사전을 보여 줌 (다른 사전의 카드일 수 있음)
function renderTopBook() {
  const waiting = drag || (isReady() && !up.enter), p = drag ? dictOf(drag.card) : waiting ? dictOf(current) : lastDict;
  paint(topBook, p);
  topBook.className = 'book' + (isComplete(p) ? ' complete' : '') + (waiting ? ' waiting' : '');
  const sub = waiting
    ? (drag || !up.click ? `${pxIcon('drag', 'mini-ic')} 여기로 끌어다 놓기` : `${pxIcon('click', 'mini-ic')} 카드를 누르면 등록`)
    : isComplete(p)
    ? `${pxIcon('crown', 'mini-ic')} 완성!`
    : `${pxIcon('book', 'mini-ic')} ${found[p.id].size}/${p.words.length} 등록`;
  topBook.innerHTML = `<div class="pack-head"><i>${pxIcon(p.id)}</i><b>${p.name}</b></div>${progressBar(p)}<small>${sub}</small>`;
}
function renderShop() {
  DICTS.forEach((p, i) => {
    const locked = !isUnlocked(p), button = dictButtons[i], prev = DICTS[i - 1];
    const whyText = locked ? (prev.unlockNeed < prev.words.length ? `${prev.name} ${prev.unlockNeed}단어 등록` : `${prev.name} 완성하면 열림`) : '';
    const have = `${found[p.id].size}/${p.words.length}`;
    button.className = 'book' + (locked ? ' locked' : p === lastDict ? ' active' : '') + (isComplete(p) ? ' complete' : '');
    button.disabled = locked;
    button.title = locked ? whyText : `${p.name} · ${have} · 타건당 ${rateText(rateOf(p))} 코인`;
    button.setAttribute('aria-pressed', String(p === lastDict));
    button.innerHTML = `<div class="pack-head"><i>${pxIcon(p.id)}</i><b>${p.name}</b></div>` + (locked
      ? `<div class="lockicon" aria-hidden="true">${pxIcon('lock')}</div><small class="why">${whyText}</small>`
      : `${progressBar(p)}<small>${isComplete(p) ? `${pxIcon('crown', 'mini-ic')} 완성!` : have}</small><small class="rate"><i class="coin" aria-hidden="true"></i>${rateText(rateOf(p))}</small>`);
    button.setAttribute('aria-label', `${i + 1}번 ${p.name}, ` + (locked ? `잠김, ${whyText}` : `찾은 단어 ${have}, 타건당 ${rateText(rateOf(p))} 코인`));
  });
  renderTopBook();

  const p = lastDict, cost = drawCost(p), count = Math.max(1, drawCount(p)), can = freeSeats() > 0 && balance >= cost;
  paint(drawButton, p);
  drawButton.className = can ? 'can' : 'busy';
  drawButton.disabled = !can;
  drawButton.title = `${p.name}에서 단어 뽑기${up.keydraw ? ' (Space)' : ''}`;
  drawButton.innerHTML = `<b>${pxIcon(p.id, 'draw-icon')} ${p.name.replace('사전', '')} 단어 뽑기${up.keydraw ? '<kbd>Space</kbd>' : ''}</b>` +
    `<small>${freeSeats() ? `<em>${cost ? money(cost * count) : '무료'}</em>${count > 1 ? ` · ${count}장` : ''}` : '책상이 꽉 찼어요'}</small>`;
  renderLevel();
  renderUpgrades();
  renderBook();
  if (!skillModalEl.hidden) renderSkills();
}

// 도감 희귀도별 아코디언 열림 상태 유지
const tierOpen = new Map();

// 못 찾은 단어는 글자 수만큼 빈칸만 넣음 (DOM에도 단어를 남기지 않음)
function renderBook() {
  if (bookEl.hidden) return;
  const section = (title, have, all) =>
    `<span>${title}</span><span>${have}/${all}</span></h3><div class="bar"><i style="width:${have / all * 100}%"></i></div>`;
  let have = 0, all = 0;
  const sections = DICTS.map(p => {
    const open = isUnlocked(p), count = open ? found[p.id].size : 0;
    have += count; all += p.words.length;
    const renderSlots = (list, r = 0) => list.map(w => {
      if (!open || !found[p.id].has(w)) return `<li class="${r ? 'r' + r : ''}" aria-label="못 찾은 단어, ${w.length}글자">${'·'.repeat(w.length)}</li>`;
      const cls = ['found', r ? `r${r}` : '', marks.has(w) ? 'new' : ''].filter(Boolean).join(' ');
      return `<li class="${cls}" aria-label="${w}${marks.has(w) ? ', 새로 찾음' : ''}">${w}</li>`;
    }).join('');

    if (p.hasTiers && open) {
      const tierHtml = p.tiers.map((list, r) => {
        if (!list.length) return '';
        const got = list.filter(w => found[p.id].has(w)).length;
        const key = `${p.id}:${r}`;
        const isOpen = tierOpen.has(key) ? tierOpen.get(key) : (r === 0 || got > 0);
        const info = RARITIES[r];
        return `<details class="tier-group r${r}" data-tier-key="${key}"${isOpen ? ' open' : ''}>` +
          `<summary><span class="tier-name">${r ? rarityIcons(r) : '<span class="r0-dot"></span>'} ${info.name}</span><span class="tier-cnt">${got}/${list.length}</span></summary>` +
          `<ul>${renderSlots(list, r)}</ul></details>`;
      }).join('');
      return `<h3>${section(`${pxIcon(p.id, 'book-icon')} ${p.name}`, count, p.words.length)}${tierHtml}`;
    }
    return `<h3>${section(`${open ? pxIcon(p.id, 'book-icon') : pxIcon('lock', 'book-icon')} ${p.name}`, count, p.words.length)}<ul>${renderSlots(p.words)}</ul>`;
  });
  const top = bookEl.scrollTop;
  bookEl.innerHTML = `<h2><span>전체 도감</span><span>${have}/${all}</span></h2>` +
    `<div class="bar"><i style="width:${have / all * 100}%"></i></div>` + sections.join('');
  bookEl.querySelectorAll('details[data-tier-key]').forEach(d => {
    d.addEventListener('toggle', () => tierOpen.set(d.dataset.tierKey, d.open));
  });
  bookEl.scrollTop = top;
}

// 사전에서 값을 내고 단어를 가져옴 (장수는 drawCount). 치는 도중이어도 입력은 건드리지 않음
function drawFrom(p) {
  if (!isUnlocked(p)) return;
  if (!freeSeats()) return;
  lastDict = p;
  const cost = drawCost(p);
  if (balance < cost) {
    hintEl.textContent = '코인이 모자라요';
    sound.error();
    return;
  }
  const wasEmpty = !queue.length;
  const cards = [], count = drawCount(p);
  while (cards.length < count) {
    const card = drawCard(p);
    cards.push(card);
    queue.push(card);   // 바로 책상에 올려야 다음 장이 같은 단어로 나오지 않음
  }
  balance -= cost * count;
  hintEl.textContent = '';
  if (sinceShield <= 0) { shields = up.shield; sinceShield = SHIELD_EVERY; }
  sinceShield -= cards.length;
  cards.forEach(addView);
  layoutDesk();
  if (wasEmpty) { resetInput(); readyForNext(); }
  else { renderTags(); render(); }
  persist();
  renderShop();
  scatter(cards, stageRect(drawButton));
  sound.cardFlutter();
  const bestG = Math.max(...cards.map(c => c.g));
  const bestR = Math.max(...cards.map(c => c.r ?? 0));
  if (bestG) sound.luck(bestG);
  else if (bestR >= 2) sound.rarity(bestR);
  if (bestR >= 4) flash('#e05252');
  input.focus();
}

// 키보드로 뽑기는 업그레이드를 사야 됨. 자리가 없을 때의 안내는 drawFrom이 맡음
function drawByKey(p) {
  if (up.keydraw || !freeSeats()) drawFrom(p);
  else if (isUnlocked(p)) hintEl.textContent = '아래 버튼을 클릭해서 뽑으세요';
}

/* ---------- 업그레이드 ---------- */
// 한 번만 사는 것(max 1)과 레벨을 올리는 것을 나눠 보여 줌
const upGroup = title => {
  const group = document.createElement('section');
  group.className = 'up-group';
  group.innerHTML = `<h3>${title}</h3>`;
  upEl.append(group);
  return group;
};
const onceGroup = upGroup('한 번만 구매'), levelGroup = upGroup('여러 번 강화');
const upButtons = UPGRADES.map(u => {
  const button = document.createElement('button');
  (u.max === 1 ? onceGroup : levelGroup).append(button);
  return button;
});

function renderUpgrades() {
  UPGRADES.forEach((u, i) => {
    const level = up[u.id], max = level === u.max, cost = upCost(u), can = !max && balance >= cost;
    const button = upButtons[i];
    const once = u.max === 1;
    button.className = (can ? 'can' : '') + (once && max ? ' owned' : '');
    button.disabled = !can;
    const ic = pxIcon(UP_ICONS[u.id] || 'star', 'up-ic');
    const stateIcon = max
      ? (once ? pxIcon('check', 'done-ic') : pxIcon('crown', 'done-ic'))
      : money(cost);
    button.innerHTML = `<b class="up-title">${ic}<span>${u.name}</span></b><small>${once ? '' : `${level}/${u.max}`}</small>` +
      `<small>${once ? u.effect(1) : u.effect(level) + (max ? '' : ` → ${u.effect(level + 1)}`)}</small><em title="${max ? (once ? '구매함' : '최대 레벨') : `${cost} 코인`}">${stateIcon}</em>`;
    button.setAttribute('aria-label', `${u.name}, 레벨 ${level}/${u.max}, 지금 ${u.effect(level)}` +
      (max ? ', 최대 레벨' : `, 다음 ${u.effect(level + 1)}, 가격 ${cost} 코인`));
  });
}

// 단어를 치는 중에도 살 수 있으므로 입력칸과 현재 단어는 건드리지 않음
function buyUpgrade(u) {
  const cost = upCost(u);
  if (up[u.id] >= u.max || balance < cost) return;
  balance -= cost;
  up[u.id]++;
  if (u.id === 'chain') chainCd = up.chain === 1 ? 0 : Math.min(chainCd, chainCooldown(up.chain));
  sound.buy();
  persist();
  renderEmptyText();
  layoutDesk();                 // 자리가 늘면 카드 배치도 바뀜
  renderTags();
  render();
  renderShop();
}

function renderBookToggle() {
  const open = !bookEl.hidden;
  bookToggle.innerHTML = open ? `${pxIcon('shelf', 'tool-ic')}<span>사전 고르기</span>` : `${pxIcon('book', 'tool-ic')}<span>단어 도감</span>`;
  bookToggle.title = open ? '사전 목록으로 돌아가기' : '단어 도감 보기';
  bookToggle.setAttribute('aria-expanded', String(open));
}

// 단어 도감: 왼쪽 사전 목록 자리에 펼침. 입력칸은 건드리지 않음
function showBook(open) {
  if (open === !bookEl.hidden) return;
  bookEl.hidden = !open;
  $('dicts').hidden = open;
  renderBookToggle();
  if (open) {
    marks = new Set(unseen);
    unseen.clear();
    persist();
    bookEl.scrollTop = 0;
    renderBook();
  }
}

/* ---------- 레벨 · 스킬트리 UI ---------- */
const skillButtons = new Map();
SKILLS.forEach(s => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `skill-node branch-${s.branch}`;
  btn.style.gridRow = String(s.row + 1);
  btn.style.gridColumn = String(s.col + 1);
  btn.addEventListener('click', () => pickSkill(s));
  skillGridEl.append(btn);
  skillButtons.set(s.id, btn);
});

function renderLevel() {
  const need = xpNeed(level);
  levelTextEl.innerHTML = `${pxIcon('medal', 'lv-ic')}<span>Lv.${level}</span>`;
  levelTextEl.title = `현재 레벨 ${level}`;
  xpTextEl.textContent = `${xp.toLocaleString('ko-KR')}/${need.toLocaleString('ko-KR')} XP`;
  xpTextEl.title = `경험치 ${xp} / ${need}`;
  xpFillEl.style.width = `${Math.min(100, (xp / need) * 100)}%`;
  spBadgeEl.hidden = skillPts <= 0;
  spBadgeEl.textContent = `+${skillPts}`;
  skillOpenEl.classList.toggle('has-sp', skillPts > 0);
  skillOpenEl.title = skillPts > 0 ? `스킬트리 열기 (남은 포인트 ${skillPts})` : '스킬트리 열기';
}

function showSkills(open) {
  skillModalEl.hidden = !open;
  if (open) {
    renderSkills();
    requestAnimationFrame(drawSkillLines);
  } else {
    input.focus();
  }
}

function renderSkills() {
  const spent = SKILLS.reduce((sum, s) => sum + (skills[s.id] || 0), 0);
  skillMetaEl.innerHTML = `<span>${pxIcon('medal', 'mini-ic')} Lv.${level}</span> · <span>${pxIcon('sparkle', 'mini-ic')} 남은 포인트 <b>${skillPts}</b></span>`;
  skillResetEl.disabled = spent <= 0;

  const targetDict = lastDict.hasTiers ? lastDict : DICTS[0];
  const chances = rarityChances(targetDict, true);
  const comboNote = skills.comboRarity > 0 && combo > 0 ? ` · ${pxIcon('fire', 'mini-ic')} ${combo}콤보 반영` : '';
  const bars = chances.map((pct, r) =>
    pct > 0 ? `<i class="r${r}" style="width:${pct.toFixed(2)}%" title="${RARITIES[r].name} ${pct.toFixed(1)}%"></i>` : ''
  ).join('');
  const chips = RARITIES.map((info, r) => {
    const pct = chances[r];
    const locked = pct <= 0;
    const badge = r ? rarityIcons(r) : `<span class="r0-dot"></span>`;
    return `<span class="odd-chip r${r}${locked ? ' locked' : ''}">${badge}<span>${info.name}</span><b>${locked ? pxIcon('lock', 'mini-ic') : `${pct < 10 ? pct.toFixed(1) : Math.round(pct)}%`}</b></span>`;
  }).join('');
  skillOddsEl.innerHTML = `<div class="odds-head"><span>${pxIcon(targetDict.id, 'mini-ic')} ${targetDict.name} 출현 확률${comboNote}</span></div>` +
    `<div class="odds-bar">${bars}</div><div class="odds-chips">${chips}</div>`;

  SKILLS.forEach(s => {
    const lv = skills[s.id] || 0, maxed = lv >= s.max, unlocked = skillUnlocked(s), can = canBuySkill(s);
    const btn = skillButtons.get(s.id);
    btn.className = `skill-node branch-${s.branch}` +
      (maxed ? ' maxed' : can ? ' can' : !unlocked ? ' locked' : lv > 0 ? ' invested' : '');
    btn.disabled = !can;
    const reqText = !unlocked && s.req ? `${pxIcon('lock', 'mini-ic')} ${SKILL_MAP[s.req.id].name} Lv.${s.req.lv} 필요` : '';
    const desc = lv > 0
      ? (maxed ? s.effect(lv) : `${s.effect(lv)} → ${s.effect(lv + 1)}`)
      : s.effect(1);
    const ic = pxIcon(SKILL_ICONS[s.id] || 'star', 'sn-ic');
    const lvView = maxed ? pxIcon('crown', 'mini-ic') : `${lv}/${s.max}`;
    btn.innerHTML = `<div class="sn-head"><b class="sn-title">${ic}<span>${s.name}</span></b><span class="sn-lv">${lvView}</span></div>` +
      `<small class="sn-desc">${reqText || desc}</small>`;
  });
  drawSkillLines();
}

function drawSkillLines() {
  if (skillModalEl.hidden) return;
  const wrap = stageRect(skillGridEl.parentElement);
  if (!wrap.width || !wrap.height) return;
  skillLinesEl.setAttribute('viewBox', `0 0 ${wrap.width} ${wrap.height}`);
  const lines = [];
  for (const s of SKILLS) {
    if (!s.req) continue;
    const fromEl = skillButtons.get(s.req.id), toEl = skillButtons.get(s.id);
    if (!fromEl || !toEl) continue;
    const from = stageRect(fromEl), to = stageRect(toEl);
    const x1 = from.left + from.width / 2 - wrap.left;
    const y1 = from.top + from.height / 2 - wrap.top;
    const x2 = to.left + to.width / 2 - wrap.left;
    const y2 = to.top + to.height / 2 - wrap.top;
    const unlocked = skillUnlocked(s);
    const active = unlocked && (skills[s.id] || 0) > 0;
    const cls = active ? 'line-active' : unlocked ? 'line-open' : 'line-locked';
    lines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${cls}" />`);
  }
  skillLinesEl.innerHTML = lines.join('');
}

function pickSkill(s) {
  if (!canBuySkill(s)) return;
  skills[s.id] = (skills[s.id] || 0) + 1;
  skillPts--;
  sound.skill();
  persist();
  render();
  renderShop();
  const btn = skillButtons.get(s.id);
  if (btn) pop(btn, [{ transform: 'scale(1.09)' }, { transform: 'none' }], 220);
}

function renderMute(muted) {
  const btn = $('mute');
  btn.innerHTML = `${pxIcon(muted ? 'soundOff' : 'soundOn', 'ctrl-ic')}<span>${muted ? '음소거' : '소리 켜짐'}</span>`;
  btn.title = muted ? '소리 꺼짐 (클릭해서 켜기)' : '소리 켜짐 (클릭해서 끄기)';
  btn.setAttribute('aria-label', muted ? '소리 꺼짐' : '소리 켜짐');
  btn.classList.toggle('muted', muted);
}

function initStaticIcons() {
  renderBookToggle();
  $('skillOpenIcon').innerHTML = `${pxIcon('tree', 'mini-ic')}<span>스킬</span>`;
  $('reset').innerHTML = `${pxIcon('reset', 'mini-ic')}<span>초기화</span>`;
  renderMute(false);
  $('skillTitle').innerHTML = `${pxIcon('tree', 'title-ic')} 스킬트리`;
  skillResetEl.innerHTML = `${pxIcon('reset', 'mini-ic')}<span>포인트 되돌리기</span>`;
  skillCloseEl.innerHTML = pxIcon('close', 'ctrl-ic');
  $('skillBranches').innerHTML =
    `<span>${pxIcon('fire', 'mini-ic')} 실력 연계</span>` +
    `<span>${pxIcon('lens', 'mini-ic')} 어휘 감별</span>` +
    `<span>${pxIcon('clover', 'mini-ic')} 수집 · 행운</span>`;
}

function doResetSkills() {
  const spent = SKILLS.reduce((sum, s) => sum + (skills[s.id] || 0), 0);
  if (!spent) return;
  for (const s of SKILLS) skills[s.id] = 0;
  skillPts = Math.max(0, level - 1);
  pityCount = 0;
  sound.buy();
  persist();
  render();
  renderShop();
}
