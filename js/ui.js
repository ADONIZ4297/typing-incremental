/* ---------- 화면 요소와 상점/카드 표시 ---------- */
const $ = id => document.getElementById(id);
const input = $('input'), deskEl = $('desk'), deskCardsEl = $('deskCards'), typedEl = $('typed'),
      enterEl = $('enter'), balanceEl = $('balance'),
      comboEl = $('combo'), hintEl = $('hint'), stage = $('stage'),
      shieldEl = $('shield'), bannerEl = $('banner'), upEl = $('upgrades'),
      bookEl = $('book'), bookToggle = $('bookToggle'), 
      emptyTitle = $('emptyTitle'), emptySub = $('emptySub');

// 돈 표시: 동전 아이콘 + 숫자
const money = (n, sign = '') => `${sign}<i class="coin" role="img" aria-label="코인"></i>${Math.round(n).toLocaleString('ko-KR')}`;

// 16x16 픽셀 아트 SVG 아이콘 (사전, 자물쇠, 방패)
const PIXEL_ICONS = {
  animal: `<rect x="4" y="3" width="2" height="3" fill="#ffdfaa"/><rect x="10" y="3" width="2" height="3" fill="#ffdfaa"/><rect x="2" y="6" width="2" height="3" fill="#f3c47e"/><rect x="12" y="6" width="2" height="3" fill="#f3c47e"/><rect x="5" y="7" width="6" height="5" fill="#ffdfaa"/><rect x="4" y="9" width="8" height="4" fill="#f3c47e"/><rect x="6" y="8" width="4" height="2" fill="#fff5de"/>`,
  plant: `<rect x="7" y="9" width="2" height="5" fill="#7fd67a"/><rect x="4" y="13" width="8" height="2" fill="#c88d42"/><rect x="3" y="4" width="5" height="4" fill="#8ce884"/><rect x="4" y="3" width="3" height="1" fill="#c8ffbd"/><rect x="8" y="6" width="5" height="3" fill="#59b864"/><rect x="9" y="5" width="3" height="1" fill="#8ce884"/>`,
  food: `<rect x="5" y="2" width="1" height="3" fill="#fff2d6"/><rect x="8" y="1" width="1" height="4" fill="#fff2d6"/><rect x="11" y="2" width="1" height="3" fill="#fff2d6"/><rect x="2" y="7" width="12" height="2" fill="#ffd978"/><rect x="2" y="9" width="12" height="3" fill="#e86a4a"/><rect x="4" y="12" width="8" height="2" fill="#b8422a"/><rect x="5" y="14" width="6" height="1" fill="#872b19"/>`,
  thing: `<rect x="3" y="5" width="10" height="8" fill="#e0a955"/><rect x="4" y="4" width="8" height="1" fill="#ffd98a"/><rect x="3" y="7" width="10" height="2" fill="#9c6223"/><rect x="7" y="6" width="2" height="4" fill="#fff0be"/><rect x="4" y="12" width="8" height="1" fill="#784616"/>`,
  world: `<rect x="5" y="2" width="6" height="12" fill="#6cc8e8"/><rect x="3" y="4" width="10" height="8" fill="#6cc8e8"/><rect x="2" y="6" width="12" height="4" fill="#6cc8e8"/><rect x="5" y="3" width="4" height="3" fill="#8be084"/><rect x="4" y="6" width="3" height="3" fill="#8be084"/><rect x="9" y="7" width="4" height="4" fill="#69c46c"/><rect x="6" y="11" width="3" height="2" fill="#8be084"/>`,
  idiom: `<rect x="3" y="2" width="10" height="2" fill="#c88d42"/><rect x="4" y="4" width="8" height="8" fill="#f7ebd4"/><rect x="3" y="12" width="10" height="2" fill="#c88d42"/><rect x="5" y="6" width="6" height="1" fill="#8c5a32"/><rect x="5" y="8" width="6" height="1" fill="#8c5a32"/><rect x="5" y="10" width="4" height="1" fill="#8c5a32"/><rect x="2" y="2" width="1" height="2" fill="#ffd978"/><rect x="13" y="2" width="1" height="2" fill="#ffd978"/>`,
  lock: `<rect x="5" y="2" width="6" height="2" fill="#d79b4b"/><rect x="4" y="4" width="2" height="3" fill="#d79b4b"/><rect x="10" y="4" width="2" height="3" fill="#d79b4b"/><rect x="3" y="7" width="10" height="7" fill="#c88d42"/><rect x="4" y="7" width="8" height="1" fill="#f2c478"/><rect x="7" y="9" width="2" height="3" fill="#2b1b13"/>`,
  shield: `<rect x="3" y="2" width="10" height="2" fill="#9cd8ff"/><rect x="3" y="4" width="10" height="5" fill="#6bb5eb"/><rect x="4" y="9" width="8" height="2" fill="#4f93cc"/><rect x="6" y="11" width="4" height="2" fill="#4f93cc"/><rect x="7" y="13" width="2" height="1" fill="#3a74a8"/><rect x="5" y="4" width="2" height="4" fill="#d6f0ff"/>`
};
const pxIcon = (id, cls = '') =>
  `<svg class="px-icon ${cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${PIXEL_ICONS[id] || ''}</svg>`;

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
  el.className = 'desk-card' + (card.g === 1 ? ' golden' : card.g === 2 ? ' rainbow' : '');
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
    const { el } = views.get(card), r = el.getBoundingClientRect();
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
    el.firstChild.innerHTML = (isNew(card) ? '<span class="new">새 단어</span>' : '') +
      (card.g ? `<span class="g${card.g}">×${luckBonus(card.g)}</span>` : '');
  }
}

const howToRegister = () => up.click ? '카드를 눌러 등록' : '사전으로 끌어 등록';
const isReady = () => !!current && progress === target.length && !errorNow;   // 다 쳐서 등록할 수 있음
function render() {
  const ready = isReady();
  const near = new Set(current && up.chain ? cardsNear(current) : []);   // 치는 동안 연쇄가 닿는 카드를 보여 줌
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
  $('toss').textContent = tossable ? `⌫ ${tossable}장 버리기` : '';
  enterEl.textContent = up.enter ? 'Enter ↵ 등록' : howToRegister();
  enterEl.classList.toggle('ready', ready);
  renderTopBook();
  typedEl.textContent = input.value;
  typedEl.style.color = errorNow ? 'var(--bad)' : '';
  comboEl.textContent = combo ? `${combo} 콤보  ×${multiplier().toFixed(1)}` : '';
  shieldEl.innerHTML = queue.length && (shields || up.shield) ? `${pxIcon('shield', 'shield-icon')}오타 방어 ${shields}` : '';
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
  topBook.innerHTML = `<div class="pack-head"><i>${pxIcon(p.id)}</i><b>${p.name}</b></div>${progressBar(p)}` +
    `<small>${waiting ? drag || !up.click ? '여기로 끌어다 놓기' : '카드를 누르면 등록' : isComplete(p) ? '완성!' : `${found[p.id].size}/${p.words.length} 등록`}</small>`;
}
function renderShop() {
  DICTS.forEach((p, i) => {
    const locked = !isUnlocked(p), button = dictButtons[i], why = locked ? `${DICTS[i - 1].name} 완성하면 열림` : '';
    const have = `${found[p.id].size}/${p.words.length}`;
    button.className = 'book' + (locked ? ' locked' : p === lastDict ? ' active' : '') + (isComplete(p) ? ' complete' : '');
    button.disabled = locked;
    button.setAttribute('aria-pressed', String(p === lastDict));
    button.innerHTML = `<div class="pack-head"><i>${pxIcon(p.id)}</i><b>${p.name}</b></div>` + (locked
      ? `<div class="lockicon" aria-hidden="true">${pxIcon('lock')}</div><small class="why">${why}</small>`
      : `${progressBar(p)}<small>${isComplete(p) ? '완성!' : have}</small><small class="rate">타건당 ${rateText(rateOf(p))}</small>`);
    button.setAttribute('aria-label', `${i + 1}번 ${p.name}, ` + (locked ? `잠김, ${why}` : `찾은 단어 ${have}, 타건당 ${rateText(rateOf(p))} 코인`));
  });
  renderTopBook();

  const p = lastDict, cost = drawCost(p), count = Math.max(1, drawCount(p)), can = freeSeats() > 0 && balance >= cost;
  paint(drawButton, p);
  drawButton.className = can ? 'can' : 'busy';
  drawButton.disabled = !can;
  drawButton.innerHTML = `<b>${pxIcon(p.id, 'draw-icon')} ${p.name.replace('사전', '')} 단어 뽑기${up.keydraw ? '<kbd>Space</kbd>' : ''}</b>` +
    `<small>${freeSeats() ? `<em>${cost ? money(cost * count) : '무료'}</em>${count > 1 ? ` · ${count}장` : ''}` : '책상이 꽉 찼어요'}</small>`;
  renderUpgrades();
  renderBook();
}

// 못 찾은 단어는 글자 수만큼 빈칸만 넣음 (DOM에도 단어를 남기지 않음)
function renderBook() {
  if (bookEl.hidden) return;
  const section = (title, have, all) =>
    `<span>${title}</span><span>${have}/${all}</span></h3><div class="bar"><i style="width:${have / all * 100}%"></i></div>`;
  let have = 0, all = 0;
  const sections = DICTS.map(p => {
    const open = isUnlocked(p), count = open ? found[p.id].size : 0;
    have += count; all += p.words.length;
    const slots = p.words.map(w => {
      if (!open || !found[p.id].has(w)) return `<li aria-label="못 찾은 단어, ${w.length}글자">${'·'.repeat(w.length)}</li>`;
      return marks.has(w) ? `<li class="found new" aria-label="${w}, 새로 찾음">${w}</li>` : `<li class="found">${w}</li>`;
    });
    return `<h3>${section(`${open ? pxIcon(p.id, 'book-icon') : pxIcon('lock', 'book-icon')} ${p.name}`, count, p.words.length)}<ul>${slots.join('')}</ul>`;
  });
  const top = bookEl.scrollTop;
  bookEl.innerHTML = `<h2><span>전체 도감</span><span>${have}/${all}</span></h2>` +
    `<div class="bar"><i style="width:${have / all * 100}%"></i></div>` + sections.join('');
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
    const card = { w: drawWord(p), g: roll(), d: p.id };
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
  scatter(cards, drawButton.getBoundingClientRect());
  sound.cardFlutter();
  const best = Math.max(...cards.map(c => c.g));
  if (best) sound.luck(best);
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
    button.innerHTML = `<b>${u.name}</b><small>${once ? '' : `${level}/${u.max}`}</small>` +
      `<small>${once ? u.effect(1) : u.effect(level) + (max ? '' : ` → ${u.effect(level + 1)}`)}</small><em>${max ? once ? '구매함' : '최대' : money(cost)}</em>`;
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
  sound.buy();
  persist();
  renderEmptyText();
  layoutDesk();                 // 자리가 늘면 카드 배치도 바뀜
  renderTags();
  render();
  renderShop();
}

// 단어 도감: 왼쪽 사전 목록 자리에 펼침. 입력칸은 건드리지 않음
function showBook(open) {
  if (open === !bookEl.hidden) return;
  bookEl.hidden = !open;
  $('dicts').hidden = open;
  bookToggle.textContent = open ? '사전 고르기' : '단어 도감';
  bookToggle.setAttribute('aria-expanded', String(open));
  if (open) {
    marks = new Set(unseen);
    unseen.clear();
    persist();
    bookEl.scrollTop = 0;
    renderBook();
  }
}
