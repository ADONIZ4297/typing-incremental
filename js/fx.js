/* ---------- 연출, 파티클 ---------- */
function pop(el, frames, duration) {
  if (calm()) return;
  el.animate(frames, { duration, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function flash(color) {
  if (calm()) return;
  $('flash').style.background = color;
  $('flash').animate([{ opacity: .38 }, { opacity: 0 }], { duration: 420 });
}
function showBanner(html, duration) {
  bannerEl.innerHTML = html;
  bannerEl.getAnimations().forEach(a => a.cancel());
  const from = calm() ? 'none' : 'scale(.5)';
  bannerEl.animate([
    { opacity: 0, transform: from },
    { opacity: 1, transform: 'none', offset: .1 },
    { opacity: 1, transform: 'none', offset: .85 },
    { opacity: 0, transform: 'none' }
  ], { duration });
}
function shake(el, dist, duration) {
  if (calm()) return;
  el.animate([0, -1, .8, -.6, .4, 0].map(k => ({ transform: `translateX(${k * dist}px)` })), { duration });
}
function floatText(text, x, y, size, color, rise, duration) {
  const el = document.createElement('div');
  el.className = 'float';
  el.innerHTML = text;
  Object.assign(el.style, { left: x + 'px', top: y + 'px', fontSize: size + 'px', color });
  document.body.append(el);
  const start = calm() ? 'translate(-50%,-50%)' : 'translate(-50%,-50%) scale(.6)';
  const mid = calm() ? `translate(-50%,${-rise * .3}px)` : `translate(-50%,${-rise * .5}px) scale(1.15)`;
  const end = `translate(-50%,${-rise * (calm() ? .5 : 1)}px)`;
  el.animate([
    { transform: start, opacity: 0 },
    { transform: mid, opacity: 1, offset: .25 },
    { transform: end, opacity: 0 }
  ], { duration, easing: 'ease-out' }).onfinish = () => el.remove();
}

/* ---------- 컨베이어 벨트 ---------- */
let beltPos = 0;
function moveBelt(px) {
  if (calm()) return;
  beltPos += px;
  $('beltTop').style.backgroundPositionX = `${beltPos}px`;
  for (const gear of $('belt').querySelectorAll('.gear')) gear.style.rotate = `${beltPos * 3}deg`;
}

/* ---------- 다 친 카드 → 위쪽 사전에 등록 ---------- */
function flyToBook(card, from, book, delay = 0) {
  const to = book.getBoundingClientRect(), x = to.left + to.width / 2, y = to.top + to.height / 2;
  const land = () => {
    sound.cash();
    pop(book, [{ transform: 'translateY(5px) scale(1.07, .9)' }, { transform: 'translateY(-4px) scale(.98, 1.05)', offset: .5 }, { transform: 'none' }], 220);
    burst(x, to.bottom - 10, card.fresh ? 16 : 6);
    const wallet = balanceEl.getBoundingClientRect();
    coins(x, y, wallet.left + wallet.width / 2, wallet.top + wallet.height / 2, Math.min(3 + card.p / 4, 26));
    floatText(`${card.fresh ? '등록! ' : ''}${money(card.p, '+')}`, x, to.bottom + 14, 22 + card.g * 8, card.fresh ? 'var(--good)' : 'var(--gold)', 34, 800);
  };
  if (calm()) return land();
  const el = document.createElement('div');
  el.className = 'fly-card' + (card.g === 1 ? ' golden' : card.g === 2 ? ' rainbow' : '');
  el.innerHTML = `<div class="fly-word">${card.w}</div>` + (card.perfect ? '<div class="fly-stamp">완벽</div>' : '');
  Object.assign(el.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  el.firstChild.style.fontSize = Math.min(from.height * .42, from.width * .85 / card.w.length) + 'px';   // 책상 카드의 글자 크기와 비슷하게
  document.body.append(el);
  const dx = x - from.left - from.width / 2, dy = y - from.top - from.height / 2;
  el.animate([
    { transform: 'scale(1.08) rotate(-2deg)', opacity: 1 },
    { transform: `translate(${dx * .1}px, ${dy * .1 + 12}px) scale(1) rotate(2deg)`, opacity: 1, offset: .25 },
    { transform: `translate(${dx}px, ${dy}px) scale(.3) rotate(0deg)`, opacity: .7 }
  ], { duration: 360, delay, fill: 'backwards', easing: 'cubic-bezier(.4,.05,.4,1)' }).onfinish = () => { el.remove(); land(); };
}

/* ---------- 캔버스 파티클 & 메인 루프 ---------- */
const canvas = $('fx'), ctx = canvas.getContext('2d');
let sparks = [], flying = [];
function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
function burst(x, y, n, color = '#ffd86b') {
  if (calm()) return;
  for (let i = 0; i < n; i++) {
    sparks.push({ x, y, vx: (Math.random() - .5) * 420, vy: -Math.random() * 320 - 40, life: .45, color });
  }
}
function coins(x, y, tx, ty, n) {
  if (calm()) return;
  for (let i = 0; i < n; i++) {
    flying.push({
      x, y, tx, ty, t: -i * .014,
      cx: x + (Math.random() - .5) * 420, cy: Math.min(y, ty) - Math.random() * 90,
      r: 6 + Math.random() * 4.5
    });
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  sparks = sparks.filter(s => (s.life -= dt) > 0);
  for (const s of sparks) {
    s.vy += 1100 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    ctx.fillStyle = s.color;
    ctx.globalAlpha = Math.min(1, s.life * 4);
    ctx.fillRect(s.x - 2.5, s.y - 2.5, 5, 5);
  }

  ctx.globalAlpha = 1;

  flying = flying.filter(c => {
    c.t += dt / .55;
    if (c.t < 0) return true;
    if (c.t >= 1) {
      pop(balanceEl, [{ transform: 'scale(1.18)' }, { transform: 'none' }], 120);
      return false;
    }
    const t = c.t * c.t * (3 - 2 * c.t), u = 1 - t;
    const x = u * u * c.x + 2 * u * t * c.cx + t * t * c.tx;
    const y = u * u * c.y + 2 * u * t * c.cy + t * t * c.ty;
    ctx.beginPath(); ctx.arc(x, y, c.r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc83d'; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#a86f00'; ctx.stroke();
    return true;
  });

  if (shownBalance !== balance) {
    shownBalance += (balance - shownBalance) * Math.min(1, dt * 9);
    if (Math.abs(balance - shownBalance) < 1) shownBalance = balance;
    balanceEl.innerHTML = money(shownBalance);
  }
  requestAnimationFrame(frame);
}
