/* ---------- 다 친 카드를 마우스로 등록: 사전으로 끌기, 업그레이드하면 누르기 ---------- */
let drag = null;   // { card, ghost, id, ox, oy, x0, y0, x, y }. 책상 배치가 바뀌어도 상관없게 복제본을 끌고 다님

const inside = (r, x, y, pad) => x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
// 포인터나 카드 가운데가 닿은 사전 (넉넉하게 판정). 가운데 위 사전은 집은 카드의 사전으로 바뀌어 있음
function dropTarget() {
  const { x, y, ox, oy } = drag;
  return [topBook, ...dictButtons].find(book => {
    const r = stageRect(book);
    return r.width && (inside(r, x, y, 8) || inside(r, x - ox, y - oy, 8));
  });
}
const dictAt = book => book === topBook ? dictOf(drag.card) : DICTS[dictButtons.indexOf(book)];
function moveDrag(e) {
  const pt = stagePoint(e.clientX, e.clientY);
  drag.x = pt.x; drag.y = pt.y;
  drag.ghost.style.left = drag.x - drag.ox - drag.ghost.offsetWidth / 2 + 'px';
  drag.ghost.style.top = drag.y - drag.oy - drag.ghost.offsetHeight / 2 + 'px';
  const over = dropTarget();
  drag.ghost.classList.toggle('small', !!over);   // 사전을 가리지 않게 작아짐
  for (const book of [topBook, ...dictButtons]) book.classList.toggle('over', book === over && dictAt(book) === dictOf(drag.card));
}

deskCardsEl.addEventListener('pointerdown', e => {
  if (drag || e.button || !isReady()) return;
  const card = current, { el } = views.get(card);
  if (!el.contains(e.target)) return;
  const r = stageRect(el), pt = stagePoint(e.clientX, e.clientY), ghost = el.cloneNode(true);
  ghost.classList.add('dragging');
  appEl.append(ghost);
  document.body.classList.add('dragging');
  el.classList.add('lifted');
  drag = { card, ghost, id: e.pointerId, ox: pt.x - r.left - r.width / 2, oy: pt.y - r.top - r.height / 2, x0: pt.x, y0: pt.y };
  try { el.setPointerCapture(e.pointerId); } catch {}   // 창 밖으로 나가도 계속 따라옴
  renderTopBook();
  moveDrag(e);
});
addEventListener('pointermove', e => { if (drag?.id === e.pointerId) moveDrag(e); });
function endDrag(e) {
  if (drag?.id !== e.pointerId) return;
  const over = e.type === 'pointerup' ? (moveDrag(e), dictAt(dropTarget())) : null;
  const { card, ghost, x0, y0 } = drag, { el } = views.get(card), from = stageRect(ghost), pt = stagePoint(e.clientX, e.clientY);
  // '눌러서 등록' 업그레이드: 거의 움직이지 않고 떼면 바로 등록 (끌어서 등록도 그대로 됨)
  const clicked = up.click && e.type === 'pointerup' && Math.hypot(pt.x - x0, pt.y - y0) < 10;
  drag = null;
  document.body.classList.remove('dragging');
  for (const book of dictButtons) book.classList.remove('over');
  renderTopBook();
  // 끄는 동안 글자를 더 치거나 지웠으면 등록하지 않음
  if ((clicked || over === dictOf(card)) && card === current && isReady()) {
    ghost.remove();
    el.classList.remove('lifted');
    clearTimeout(settleTimer);
    settle(from);
    return;
  }
  if (over && over !== dictOf(card)) {
    sound.error();
    hintEl.textContent = `이 카드는 ${dictOf(card).name}에 넣어야 해요`;
  }
  // 책상의 제자리로 돌아감
  const back = () => { ghost.remove(); el.classList.remove('lifted'); };
  if (calm()) return back();
  const to = stageRect(el);
  ghost.animate([{ transform: 'none' }, { translate: `${to.left + to.width / 2 - from.left - from.width / 2}px ${to.top + to.height / 2 - from.top - from.height / 2}px` }],
    { duration: 170, easing: 'ease-out' }).onfinish = back;
}
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);
