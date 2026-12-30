/* ---------- 소리 (파일 없이 합성) ---------- */
const sound = (() => {
  let ac, noise, muted = false;
  function unlock() {
    if (!ac) {
      ac = new AudioContext();
      noise = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function envelope(gain, at, dur) {
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(.001, at + dur);
    g.connect(ac.destination);
    return g;
  }
  function tone(freq, dur, gain, type = 'sine', delay = 0, endFreq = freq) {
    if (muted || !ac) return;
    const at = ac.currentTime + delay, o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    o.frequency.exponentialRampToValueAtTime(endFreq, at + dur);
    o.connect(envelope(gain, at, dur));
    o.start(at); o.stop(at + dur);
  }
  function hiss(freq, dur, gain, delay = 0, q = 1.2, endFreq = freq) {
    if (muted || !ac) return;
    const at = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = noise;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(freq, at);
    if (endFreq !== freq) f.frequency.exponentialRampToValueAtTime(endFreq, at + dur);
    f.Q.value = q;
    s.connect(f); f.connect(envelope(gain, at, dur));
    s.start(at); s.stop(at + dur);
  }
  return {
    unlock,
    toggle: () => (muted = !muted),
    key(step) {                       // 또각: 칠수록 음이 올라감
      const jitter = .93 + Math.random() * .14;
      hiss(2600 * jitter, .035, .5);
      tone(170 * jitter, .05, .25, 'triangle', 0, 90);
      tone(520 * 2 ** (Math.min(step, 16) / 12), .07, .07);
    },
    ready() { tone(1320, .12, .1); tone(1760, .18, .1, 'sine', .05); },
    back() { hiss(1100, .035, .3); tone(120, .05, .12, 'triangle', 0, 80); },
    miss() { hiss(500, .04, .3); },
    error() { tone(130, .16, .22, 'sawtooth', 0, 70); },
    shield() { tone(880, .18, .18, 'triangle', 0, 440); hiss(3500, .1, .35); },
    level() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .25, .12, 'square', .2 + i * .09)); },
    luck(g) {                         // 황금·무지개 단어 등장: 반짝이는 상행음
      const notes = g === 2 ? [784, 988, 1175, 1568, 1976, 2349, 3136] : [1047, 1568, 2093];
      notes.forEach((f, i) => tone(f, .3, .12, 'sine', .18 + i * .06));
    },
    rarity(r) {                       // 희귀(2)·영웅(3)·전설(4) 단어 등장: 묵직하고 신비로운 화음
      const sets = {
        2: [587, 880, 1175],
        3: [523, 659, 988, 1319],
        4: [392, 587, 784, 1175, 1568, 1976]
      };
      const notes = sets[r];
      if (!notes) return;
      notes.forEach((f, i) => tone(f, r === 4 ? .42 : .26, r === 4 ? .13 : .09, r >= 3 ? 'triangle' : 'sine', .1 + i * .055));
      if (r === 4) hiss(4200, .35, .18, .12);
    },
    skill() {                         // 스킬 습득: 경쾌한 상승 화음
      [523, 659, 988].forEach((f, i) => tone(f, .16, .11, 'triangle', i * .045));
    },
    jackpot(g) {
      [523, 784, 1047, 1568].forEach((f, i) => tone(f * g, .4, .12, 'triangle', .22 + i * .05));
      hiss(7000, .5, .3, .2);
    },
    stamp() {                         // 카드 완성: 도장 쿵 + 카드 휙
      tone(135, .11, .45, 'triangle', 0, 48);
      hiss(950, .07, .55, 0, 1.5);
      hiss(2400, .09, .22, .05, 1.4, 4200);
      tone(660, .08, .08, 'sine', .03, 880);
    },
    buy() {                           // 구매: 묵직한 동전 찰칵
      tone(440, .08, .15, 'triangle', 0, 320);
      tone(1047, .12, .1, 'sine', .03);
    },
    cardFlutter() {                   // 사전에서 뽑기: 책장 파락 + 툭
      for (let i = 0; i < 3; i++) hiss(1500 + i * 300, .045, .26, i * .03, 2.1, 2600);
      tone(340, .07, .12, 'sine', .1, 510);
    },
    cash() {                          // 판매 정산: 철컥 + 짤랑
      tone(150, .14, .5, 'triangle', 0, 50);
      hiss(900, .09, .7);
      const up = 2 ** (Math.min(combo, 12) / 24);
      [988, 1319, 1976, 2637].forEach((f, i) => tone(f * up, .22, .11, 'square', .05 + i * .045));
      hiss(6500, .25, .25, .08);
    }
  };
})();
