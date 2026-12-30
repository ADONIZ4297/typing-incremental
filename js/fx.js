/* ---------- 연출, 픽셀 파티클 ---------- */
function pop(el, frames, duration) {
  if (calm()) return;
  el.animate(frames, { duration, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function flash(color) {
  if (calm()) return;
  $('flash').style.background = color;
  $('flash').animate([{ opacity: .24 }, { opacity: 0 }], { duration: 380 });
}
function showBanner(html, duration) {
  bannerEl.innerHTML = html;
  bannerEl.getAnimations().forEach(a => a.cancel());
  const from = calm() ? 'none' : 'scale(.6)';
  bannerEl.animate([
    { opacity: 0, transform: from },
    { opacity: 1, transform: 'none', offset: .1 },
    { opacity: 1, transform: 'none', offset: .85 },
    { opacity: 0, transform: 'none' }
  ], { duration });
}
function shake(el, dist, duration) {
  if (calm()) return;
  el.animate([0, -1, .8, -.6, .4, 0].map(k => ({ transform: `translateX(${Math.round(k * dist)}px)` })), { duration });
}
function floatText(text, x, y, size, color, rise, duration) {
  const el = document.createElement('div');
  el.className = 'float';
  el.innerHTML = text;
  Object.assign(el.style, { left: Math.round(x) + 'px', top: Math.round(y) + 'px', fontSize: size + 'px', color });
  appEl.append(el);
  const start = calm() ? 'translate(-50%,-50%)' : 'translate(-50%,-50%) scale(.65)';
  const mid = calm() ? `translate(-50%,${-rise * .3}px)` : `translate(-50%,${-rise * .5}px) scale(1.12)`;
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
  const to = stageRect(book), x = to.left + to.width / 2, y = to.top + to.height / 2;
  const r = card.r ?? 0;
  const land = () => {
    sound.cash();
    pop(book, [{ transform: 'translateY(5px) scale(1.06, .92)' }, { transform: 'translateY(-4px) scale(.98, 1.04)', offset: .5 }, { transform: 'none' }], 220);
    burst(x, to.bottom - 10, card.fresh ? 18 : 8, r >= 2 ? RARITIES[r].color : (card.fresh ? '#7fd685' : '#ffd45e'), card.fresh || r >= 3 ? 'confetti' : 'star');
    const wallet = stageRect(balanceEl);
    coins(x, y, wallet.left + wallet.width / 2, wallet.top + wallet.height / 2, Math.min(3 + card.p / 4, 24));
    const xpTag = card.xp ? ` <span class="xp-gain">+${card.xp}XP</span>` : '';
    floatText(`${card.fresh ? '등록! ' : ''}${money(card.p, '+')}${xpTag}`, x, to.bottom + 14, 20 + card.g * 5 + (r >= 3 ? 3 : 0), card.fresh ? 'var(--good)' : 'var(--gold)', 34, 860);
  };
  if (calm()) return land();
  const el = document.createElement('div');
  el.className = 'fly-card' + (r ? ` r${r}` : '') + (card.g === 1 ? ' golden' : card.g === 2 ? ' rainbow' : '');
  el.innerHTML = `<div class="fly-word">${card.w}</div>` + (card.perfect ? '<div class="fly-stamp">완벽</div>' : '');
  Object.assign(el.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  el.firstChild.style.fontSize = Math.min(from.height * .42, from.width * .85 / card.w.length) + 'px';   // 책상 카드의 글자 크기와 비슷하게
  appEl.append(el);
  const dx = x - from.left - from.width / 2, dy = y - from.top - from.height / 2;
  el.animate([
    { transform: 'scale(1.08) rotate(-2deg)', opacity: 1 },
    { transform: `translate(${dx * .08}px, ${dy * .08 + 10}px) scale(1) rotate(2deg)`, opacity: 1, offset: .28 },
    { transform: `translate(${dx}px, ${dy}px) scale(.32) rotate(0deg)`, opacity: .75 }
  ], { duration: 380, delay, fill: 'backwards', easing: 'cubic-bezier(.4,.05,.4,1)' }).onfinish = () => { el.remove(); land(); };
}

/* ---------- 캔버스 픽셀 파티클 & 앰비언트 빛먼지 ---------- */
const canvas = $('fx'), ctx = canvas.getContext('2d');
const PX = 2;   // 2px 픽셀 아트 그리드 스냅
const snap = v => Math.round(v / PX) * PX;
let sparks = [], flying = [], arcs = [], motes = [];

function seedMotes() {
  motes = Array.from({ length: 24 }, () => ({
    x: 360 + Math.random() * 1080,
    y: 70 + Math.random() * 820,
    vy: -(7 + Math.random() * 11),
    vx: (Math.random() - .5) * 6,
    phase: Math.random() * Math.PI * 2,
    size: Math.random() < .28 ? 4 : 2,
    warm: Math.random() < .6 ? '#ffd980' : '#ffba66'
  }));
}

function resize() {
  fitStage();
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = STAGE_W * dpr;
  canvas.height = STAGE_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (!motes.length) seedMotes();
}

function burst(x, y, n, color = '#ffd45e', kind = 'mixed') {
  if (calm()) return;
  const palette = [color, '#fff2c2', '#f2b652'];
  for (let i = 0; i < n; i++) {
    const type = kind === 'mixed'
      ? (i % 4 === 0 ? 'star' : 'dot')
      : kind === 'confetti'
      ? (i % 3 === 0 ? 'star' : 'confetti')
      : kind;
    sparks.push({
      x, y,
      vx: (Math.random() - .5) * 380,
      vy: -Math.random() * 300 - 45,
      life: .38 + Math.random() * .2,
      maxLife: .58,
      size: type === 'dot' ? (Math.random() < .5 ? 4 : 2) : 4,
      type,
      color: type === 'confetti' ? palette[i % palette.length] : (i % 3 === 0 ? '#fff6d6' : color),
      spin: Math.random() * 10
    });
  }
}

function chainArc(x1, y1, x2, y2, color = '#83c9f5') {
  if (calm()) return;
  const steps = 7;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const jitter = i === 0 || i === steps ? 0 : (Math.random() - .5) * 26;
    pts.push([snap(x1 + (x2 - x1) * t + jitter), snap(y1 + (y2 - y1) * t + jitter)]);
  }
  arcs.push({ pts, life: .34, maxLife: .34, color });
}

function coins(x, y, tx, ty, n) {
  if (calm()) return;
  for (let i = 0; i < n; i++) {
    flying.push({
      x, y, tx, ty, t: -i * .016,
      cx: x + (Math.random() - .5) * 380,
      cy: Math.min(y, ty) - 30 - Math.random() * 90,
      r: 5 + Math.floor(Math.random() * 3),
      phase: Math.random() * Math.PI * 2,
      trail: 0
    });
  }
}

function drawPixelStar(x, y, color) {
  const sx = snap(x), sy = snap(y);
  ctx.fillStyle = color;
  ctx.fillRect(sx - PX, sy, PX * 3, PX);
  ctx.fillRect(sx, sy - PX, PX, PX * 3);
  ctx.fillStyle = '#fff9e6';
  ctx.fillRect(sx, sy, PX, PX);
}

function drawPixelCoin(x, y, r, phase) {
  const sx = snap(x), sy = snap(y);
  const w = Math.max(PX, snap(r * 2 * Math.abs(Math.cos(phase))));
  const h = Math.max(PX * 3, snap(r * 2));
  const hw = snap(w / 2), hh = snap(h / 2);
  // 어두운 황동 픽셀 외곽선
  ctx.fillStyle = '#75440e';
  ctx.fillRect(sx - hw - PX, sy - hh, w + PX * 2, h);
  ctx.fillRect(sx - hw, sy - hh - PX, w, h + PX * 2);
  // 따뜻한 금빛 본체
  ctx.fillStyle = '#f5ba36';
  ctx.fillRect(sx - hw, sy - hh, w, h);
  // 밝은 하이라이트 픽셀
  if (w >= PX * 2) {
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(sx - hw, sy - hh, PX, Math.max(PX, hh));
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05);
  last = now;
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);

  // 창문 노을빛·스탠드 불빛 속 떠다니는 따뜻한 픽셀 빛먼지
  if (!calm()) {
    for (const m of motes) {
      m.y += m.vy * dt;
      m.x += Math.sin(now * .0008 + m.phase) * 7 * dt + m.vx * dt;
      if (m.y < 60) {
        m.y = 760 + Math.random() * 160;
        m.x = 360 + Math.random() * 1080;
      }
      const alpha = (.16 + .24 * (.5 + .5 * Math.sin(now * .0018 + m.phase)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = m.warm;
      ctx.fillRect(snap(m.x), snap(m.y), m.size, m.size);
    }
  }

  // 연쇄 완성 픽셀 아크
  arcs = arcs.filter(a => (a.life -= dt) > 0);
  for (const a of arcs) {
    ctx.globalAlpha = Math.min(1, (a.life / a.maxLife) * 1.4);
    for (let i = 0; i < a.pts.length - 1; i++) {
      const [x1, y1] = a.pts[i], [x2, y2] = a.pts[i + 1];
      const segs = Math.max(4, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (PX * 2)));
      for (let s = 0; s <= segs; s++) {
        const px = snap(x1 + (x2 - x1) * (s / segs));
        const py = snap(y1 + (y2 - y1) * (s / segs));
        ctx.fillStyle = a.color;
        ctx.fillRect(px - PX, py - PX, PX * 2, PX * 2);
        ctx.fillStyle = '#fff9e6';
        ctx.fillRect(px, py, PX, PX);
      }
    }
  }

  // 픽셀 스파크 & 컨페티
  sparks = sparks.filter(s => (s.life -= dt) > 0);
  for (const s of sparks) {
    s.vy += (s.type === 'confetti' ? 520 : 1050) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    ctx.globalAlpha = Math.min(1, s.life * 3.8);
    if (s.type === 'star') {
      drawPixelStar(s.x, s.y, s.color);
    } else if (s.type === 'confetti') {
      s.spin += dt * 12;
      const flip = Math.floor(s.spin) % 2 === 0;
      ctx.fillStyle = s.color;
      ctx.fillRect(snap(s.x), snap(s.y), flip ? PX * 3 : PX * 2, flip ? PX * 2 : PX * 3);
    } else {
      ctx.fillStyle = s.color;
      ctx.fillRect(snap(s.x), snap(s.y), s.size, s.size);
    }
  }

  // 회전하는 픽셀 황동 주화
  ctx.globalAlpha = 1;
  flying = flying.filter(c => {
    c.t += dt / .56;
    if (c.t < 0) return true;
    if (c.t >= 1) {
      pop(balanceEl, [{ transform: 'scale(1.16)' }, { transform: 'none' }], 120);
      return false;
    }
    const t = c.t * c.t * (3 - 2 * c.t), u = 1 - t;
    const x = u * u * c.x + 2 * u * t * c.cx + t * t * c.tx;
    const y = u * u * c.y + 2 * u * t * c.cy + t * t * c.ty;
    c.phase += dt * 16;
    c.trail += dt;
    if (c.trail > .055) {
      c.trail = 0;
      sparks.push({ x, y, vx: (Math.random() - .5) * 20, vy: 10, life: .2, maxLife: .2, size: 2, type: 'dot', color: '#ffe58a', spin: 0 });
    }
    drawPixelCoin(x, y, c.r, c.phase);
    return true;
  });

  if (up.chain > 0 && chainCd > 0) {
    chainCd = Math.max(0, chainCd - dt);
    renderChain();
    if (chainCd === 0) {
      render();
      pop(chainEl, [{ transform: 'scale(1.22)' }, { transform: 'none' }], 260);
    }
  }

  if (shownBalance !== balance) {
    shownBalance += (balance - shownBalance) * Math.min(1, dt * 9);
    if (Math.abs(balance - shownBalance) < 1) shownBalance = balance;
    balanceEl.innerHTML = money(shownBalance);
  }
  requestAnimationFrame(frame);
}
