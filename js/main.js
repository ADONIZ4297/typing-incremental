/* ---------- 이벤트 ---------- */
let lastEdit = -Infinity;   // 마지막으로 글자가 바뀐 때
input.addEventListener('input', () => { lastEdit = performance.now(); onType(); });
input.addEventListener('compositionstart', () => composing = true);
input.addEventListener('compositionend', onCompositionEnd);
let lastSpace = -Infinity;
addEventListener('keydown', e => {
  sound.unlock();
  if (!skillModalEl.hidden) {
    if (e.key === 'Escape' || e.code === 'Escape') {
      e.preventDefault();
      showSkills(false);
    }
    return;
  }
  if (document.activeElement !== input) input.focus();
  const plain = !e.metaKey && !e.ctrlKey && !e.altKey;
  if (e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter') {   // 완성하면서 바로 등록
    e.preventDefault();
    if (e.repeat || drag || !(input.value || composing)) return;
    if (up.enter) requestSettle();   // 'Enter로 등록' 업그레이드
    else if (isReady()) hintEl.textContent = up.click ? '카드를 누르면 등록돼요' : '카드를 위의 사전으로 끌어다 놓으세요';
  } else if (e.key === 'Tab' || e.code === 'Tab') {
    e.preventDefault();   // 입력칸에서 벗어나지 않게
  } else if (e.key === ' ' || e.code === 'Space') {   // 뽑기
    e.preventDefault();
    // 한글 조합 중에는 한 번 눌러도 keydown이 두 번 올 수 있어 바로 뒤의 것은 무시
    if (plain && !e.repeat && e.timeStamp - lastSpace > 50) { lastSpace = e.timeStamp; drawByKey(lastDict); }
  } else if (e.key === 'Backspace' && up.toss && !input.value && !composing) {
    // 글자를 지우다가 한 번 더 눌러 카드까지 버리지 않게, 꾹 누름과 지운 직후는 무시
    if (!e.repeat && settleTimer === null && !drag && performance.now() - lastEdit > 500) tossAll();
  } else if (plain && /^(Digit|Numpad)[0-9]$/.test(e.code)) {
    e.preventDefault();   // 숫자가 오타로 들어가지 않게
  } else if (e.key === 'Escape' || e.code === 'Escape') {
    e.preventDefault();
    showBook(false);
  }
});
addEventListener('pointerdown', e => {
  sound.unlock();
  if (!skillModalEl.hidden || bookEl.contains(e.target)) return;
  e.preventDefault();
  input.focus();
});
// 버튼을 눌러도 조합 중인 입력이 끊기지 않게 (모달·도감 내부 제외)
addEventListener('mousedown', e => {
  if (!skillModalEl.hidden || bookEl.contains(e.target)) return;
  e.preventDefault();
});
bookToggle.addEventListener('click', () => { showBook(bookEl.hidden); input.focus(); });
skillOpenEl.addEventListener('click', () => showSkills(skillModalEl.hidden));
skillCloseEl.addEventListener('click', () => showSkills(false));
skillResetEl.addEventListener('click', () => doResetSkills());
skillModalEl.addEventListener('click', e => { if (e.target === skillModalEl) showSkills(false); });
// 디버깅용: 저장(돈·업그레이드·찾은 단어)을 모두 지우고 처음부터
$('reset').addEventListener('click', () => {
  if (!confirm('돈, 레벨, 스킬, 업그레이드, 찾은 단어를 모두 지울까요?')) return input.focus();
  try { localStorage.removeItem(SAVE_KEY); } catch {}
  location.reload();
});
$('mute').addEventListener('click', () => {
  renderMute(sound.toggle());
  input.focus();
});
dictButtons.forEach((button, i) => button.addEventListener('click', () => selectDict(DICTS[i])));
drawButton.addEventListener('click', () => drawFrom(lastDict));
upButtons.forEach((button, i) => button.addEventListener('click', () => buyUpgrade(UPGRADES[i])));
addEventListener('resize', () => { resize(); if (!skillModalEl.hidden) drawSkillLines(); });

/* ---------- 시작 ---------- */
loadSave();
persist();   // 예전 저장에서 돌려준 돈이 두 번 들어오지 않게 바로 새 형식으로 저장
initStaticIcons();
resize();
requestAnimationFrame(frame);
balanceEl.innerHTML = money(balance);   // 저장된 잔고 표시
initDesk();
renderShop();
input.focus();
