/* ---------- 입력과 정산 ---------- */
let composing = false, settleTimer = null, typedLength = 0;

/* ---------- 타건 ---------- */
// 책상에서 지금까지 친 글자와 가장 많이 맞는 카드를 고름. 같으면 딱 맞는 단어, 그다음 치던 카드 우선
function pickCard(typed) {
  let best = null, bestScore = 0;
  for (const card of queue) {
    const k = views.get(card).keys;
    let p = 0;
    while (p < typed.length && p < k.length && typed[p] === k[p]) p++;
    if (!p) continue;
    const score = p * 4 + (p === typed.length && k.length === p ? 2 : 0) + (card === current ? 1 : 0);
    if (score > bestScore) { bestScore = score; best = card; }
  }
  return best;
}

function onType() {
  // 조합 중에 누른 Space는 막아도 글자로 들어올 수 있어 빼고 봄
  let value = input.value.replace(/\s/g, '');
  if (!composing && value !== input.value) input.value = value;
  if (!queue.length) return;
  if (/[a-z]/i.test(value)) {
    hintEl.textContent = '한/영 키를 눌러 한글로 바꿔 주세요';
    input.value = value = value.replace(/[a-z]/gi, '');   // 맞게 친 한글은 남김
  } else {
    hintEl.textContent = '';
  }
  const typed = keys(value);
  const picked = pickCard(typed);
  if (picked !== current) { current = picked; target = picked ? views.get(picked).keys : []; peak = 0; }
  let p = 0;
  while (p < typed.length && p < target.length && typed[p] === target[p]) p++;
  const wrong = typed.length > p;
  const gained = p - progress;
  const newError = wrong && !errorNow;
  const wasReady = !!current && progress === target.length && !errorNow;
  progress = p; errorNow = wrong;
  const removed = typed.length < typedLength, added = typed.length > typedLength;
  typedLength = typed.length;
  if (removed) sound.back();
  else if (added && wrong && !newError) sound.miss();

  if (newError) {
    if (shields > 0) {   // 방어: 콤보와 완벽 보너스를 지켜 줌
      shields--;
      persist();
      sound.shield();
      const r = stageRect(curEl());
      floatText('방어!', r.left + r.width / 2, r.top, 34, '#8cc8ff', 40, 700);
      pop(shieldEl, [{ transform: 'scale(1.6)' }, { transform: 'none' }], 300);
      shake(curEl(), 8, 180);
    } else {
      hadError = true; combo = 0;
      sound.error();
      shake(curEl(), 16, 220);
    }
  }
  render();

  if (gained > 0 && !wrong) {
    moveBelt(6);
    sound.key(p);
    const { chars, ends } = views.get(current);
    const i = ends.findIndex(end => end >= p);
    const power = 1 + Math.min(combo, 20) / 40;
    pop(chars[i], [
      { transform: `translateY(6px) scale(${1.2 * power}, ${.84 / power})` },
      { transform: `translateY(-5px) scale(.96, ${1.06 * power})`, offset: .5 },
      { transform: 'none' }
    ], 150);
    pop(curEl().lastChild, [{ transform: `scale(${1.24 * power})` }, { transform: 'none' }], 130);
    const r = stageRect(curEl());
    // 받침이 다음 글자로 넘어가며 잠깐 줄었다 느는 경우는 중복 표시하지 않음
    if (p > peak) {
      floatText(money(pay(p) - pay(peak), '+'),
        r.right - 20 - Math.random() * 26, r.top - 10, 19, 'var(--good)', 38, 460);
      peak = p;
    }
    const c = stageRect(chars[i]);
    burst(c.left + c.width / 2, c.bottom - 10, 5 + Math.min(combo, 15));

    if (p === target.length && !wasReady) {
      sound.ready();
      pop(curEl().lastChild, [{ transform: 'scale(1.1)' }, { transform: 'none' }], 200);
    }
  }
}

/* ---------- 등록 (단가 확정 → 사전으로 날아감 → 돈) ---------- */
// 한글 조합 중의 Enter는 브라우저마다 이벤트 순서가 달라서, 조합이 끝난 뒤 한 번만 정산한다.
function requestSettle() {
  if (settleTimer !== null) return;
  // 조합 중이면 compositionend를 기다리고, 80ms 안에 오지 않으면 직접 확정
  settleTimer = setTimeout(() => settle(), composing ? 80 : 0);
}
function onCompositionEnd() {
  composing = false;
  if (settleTimer === null) return;
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => settle(), 0);
}

// from: 끌어다 놓은 자리 (없으면 책상 위 카드 자리에서 날아감)
function settle(from) {
  settleTimer = null;
  if (composing) { input.blur(); input.focus(); }   // 남은 조합 확정
  if (!queue.length || !input.value) return;
  onType();
  if (!current || progress !== target.length || errorNow) {
    sound.error();
    shake(enterEl, 10, 200);
    shake(curEl(), 12, 200);
    return;
  }
  const card = current, luck = card.g, rarity = card.r ?? 0, perfect = !hadError;
  const done = [{ card, p: price(), perfect, from, chain: false }];   // 지금 이 순간의 단가 그대로 지급
  const chained = chainReady() ? cardsNear(card) : [];
  if (chained.length) chainCd = chainCooldown(up.chain);
  for (const c of chained) done.push({ card: c, p: chainPay(c), perfect: false, chain: true });
  if (perfect) combo++;         // 늘어난 콤보는 다음 단어부터 적용

  const cardRect = stageRect(curEl());
  const cx = cardRect.left + cardRect.width / 2, cy = cardRect.top + cardRect.height / 2;
  sound.stamp();
  moveBelt(120);
  burst(cx, cy, 14 + rarity * 4, rarity >= 2 ? RARITIES[rarity].color : (perfect ? '#ffd45e' : '#f2c478'), 'mixed');
  shake(stage, 4 + Math.min(combo, 20) / 4 + luck * 7 + (rarity >= 3 ? rarity * 2 : 0), 160 + luck * 90);
  pop(enterEl, [{ transform: 'translateY(4px) scale(.92)' }, { transform: 'none' }], 150);
  if (luck || rarity >= 3) {
    if (luck) sound.jackpot(luck);
    else sound.rarity(rarity);
    flash(luck === 2 ? '#d9a8ff' : luck === 1 ? '#ffbe4f' : RARITIES[rarity].color);
    const waves = luck ? 4 * luck : rarity;
    const col = luck === 2 ? '#d9a8ff' : luck === 1 ? '#ffd45e' : RARITIES[rarity].color;
    for (let i = 0; i < waves; i++) burst(cx + (i % 4 - 1.5) * 90, cy - 30, 14, col, 'confetti');
  }
  chained.forEach(c => {
    const r = stageRect(views.get(c).el), x = r.left + r.width / 2, y = r.top + r.height / 2;
    chainArc(cx, cy, x, y, '#83c9f5');
    burst(x, y, 12, '#83c9f5', 'star');
    floatText('연쇄!', x, r.top, 20, '#83c9f5', 30, 650);
  });
  if (chained.length) sound.ready();
  // 완벽 승급 스킬 발동 체크
  if (perfect && skills.perfectPromote > 0 && Math.random() < skills.perfectPromote * 0.12) {
    pendingUpgrade = Math.min(3, pendingUpgrade + 1);
    floatText('다음 뽑기 +1등급!', cx, cardRect.top - 16, 18, '#ffd45e', 38, 900);
  }
  // 장문 사냥꾼: 4글자 이상 희귀+ 완성 시 오타 방어 충전
  if (card.w.length >= 4 && rarity >= 2 && skills.longHunter > 0 && up.shield > 0) {
    sinceShield = Math.max(0, sinceShield - skills.longHunter * 2);
    if (sinceShield === 0 && shields < up.shield) {
      shields++;
      sinceShield = SHIELD_EVERY;
      floatText('방어 +1', cx, cardRect.top - 36, 18, '#8cc8ff', 36, 800);
    }
  }
  resetInput();
  lastWord = card.w;
  current = null; target = [];
  register(done);
}

// 친 카드와 연쇄로 완성된 카드들을 사전에 등록하고 돈을 받음
function register(list) {
  const news = [];
  let totalXp = 0;
  const flights = list.map(({ card, p, perfect, from, chain }) => {
    const dict = dictOf(card), fresh = isNew(card), rect = from || stageRect(views.get(card).el);
    const hadUnlockedNext = isUnlockMet(dict);
    const gainedXp = calcXp(card, fresh, perfect, !!chain);
    totalXp += gainedXp;
    balance += p;
    if (fresh) {
      found[dict.id].add(card.w);
      if (bookEl.hidden) unseen.add(card.w);   // 도감을 연 채 찾은 단어는 지금 바로 보여 줌
      else marks.add(card.w);
      if (!hadUnlockedNext && isUnlockMet(dict) && !isComplete(dict)) news.push(unlockNews(dict));
      if (isComplete(dict)) news.push(themeNews(dict));
    }
    queue.splice(queue.indexOf(card), 1);
    removeView(card);
    return [{ w: card.w, g: card.g, r: card.r ?? 0, p, xp: gainedXp, perfect, fresh }, rect, bookFor(dict)];
  });
  const lvUp = gainXp(totalXp);
  if (lvUp > 0) {
    news.push(`레벨 업! Lv.${level}<small>스킬 포인트 +${lvUp} (스킬트리에서 사용)</small>`);
    pop(levelBoxEl, [{ transform: 'scale(1.12)' }, { transform: 'none' }], 300);
  }
  hintEl.textContent = '';
  readyForNext();
  persist();
  renderShop();
  flights.forEach((flight, i) => flyToBook(...flight, i * Math.min(70, 600 / list.length)));   // 여러 장이면 차례로 날아감
  if (news.length) celebrate(news);
}

// 책상의 카드를 모두 버림 (입력칸이 비었을 때만 부름)
function tossAll() {
  if (!queue.length) return;
  for (const card of queue) {
    const { el } = views.get(card);
    views.delete(card);
    if (calm()) el.remove();
    else el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(26px) scale(.8)' }],
      { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () => el.remove();
  }
  queue = [];
  sound.cardFlutter();
  readyForNext();
  persist();
  renderShop();
}

function unlockNews(p) {
  const next = DICTS[DICTS.indexOf(p) + 1];
  return next ? `${p.name} ${p.unlockNeed}단어 달성!<small>${next.name} 열림</small>` : '';
}
function themeNews(p) {
  const next = DICTS[DICTS.indexOf(p) + 1];
  if (p.unlockNeed < p.words.length) {
    return `${p.name} 완전 정복!<small>${p.words.length}개 단어를 모두 모았어요</small>`;
  }
  return next
    ? `${p.name} 완성!<small>${next.name} 열림</small>`
    : `모든 사전 완성!<small>${DICTS.length}가지 사전의 단어를 전부 모았어요</small>`;
}
function celebrate(news) {
  showBanner(news.join(''), 1600 + news.length * 900);
  sound.level();
  for (let i = 0; i < 7; i++) burst(STAGE_W / 2 + (i - 3) * 85, STAGE_H * .36, 18, '#ffd45e', 'confetti');
}

function resetInput() {
  input.value = '';
  typedLength = 0;
  composing = false;
}
