// 소리는 모두 그 자리에서 만들어 냅니다(음원 파일 없음).
const Sound = (() => {
  // 물감통 왼쪽부터 도레미솔라… 어떤 색을 이어 칠해도 어울리는 다섯 음 계단
  const SCALE = [0, 2, 4, 7, 9], NOTE = (i) => 261.63 * 2 ** ((SCALE[i % 5] + 12 * Math.floor(i / 5)) / 12), LEVEL = [.3, .62, 1];
  let ac = null, out = null, noise = null, on = true, level = 1, last = -1, same = 0, rub = null;
  const gain = () => on ? LEVEL[level] : 0;
  const ctx = () => {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
      out = ac.createGain(); out.gain.value = gain(); const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state !== 'running') { const p = ac.resume(); if (p) p.catch(() => {}); } return ac;
  };
  const env = (g, n, v, t, a = .006) => { g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(.0001, n + t); };
  const tone = (f, t = .12, to = f, v = .16, wait = 0, type = 'sine') => {
    if (!on || !ctx()) return; const n = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + t); env(g, n, v, t); o.connect(g); g.connect(out); o.start(n); o.stop(n + t + .02);
  };
  const hiss = (t, f, v, wait = 0) => { if (!on || !ctx()) return; const n = ac.currentTime + wait, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; env(g, n, v, t, .02); s.connect(b); b.connect(g); g.connect(out); s.start(n); s.stop(n + t + .02); };
  // 퐁! 아래에서 톡 튀어 오르는 음. size(0~1)가 클수록 오래 울립니다.
  const pop = (i, size = .2) => {
    if (i < 0) return; const f = NOTE(i), len = .32 + size * .7; same = i === last ? same + 1 : 0; last = i;
    tone(f * .55, .07, f, .2); tone(f, len, f, .34, .045); tone(f * 2, len * .5, f * 2, .09, .045); tone(f * 4, .07, f * 4, .05, .045);
    if (size > .3) tone(f / 2, len, f / 2, .14, .045); if (same) tone(NOTE(i + 1 + same % 3), len * .8, NOTE(i + 1 + same % 3), .13, .13); // 같은 색을 이어 칠하면 화음
  };
  const rubStart = (kind) => { rubStop(); if (!on || !ctx()) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = kind === 'pencil' ? 3600 : kind === 'erase' ? 1500 : 800; b.Q.value = kind === 'pencil' ? 1.4 : .7; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(); rub = { s, g, v: kind === 'pencil' ? .1 : .16 }; };
  const rubMove = (len) => { if (!rub) return; const n = ac.currentTime; rub.g.gain.cancelScheduledValues(n); rub.g.gain.setTargetAtTime(Math.min(1, len / 40) * rub.v, n, .03); rub.g.gain.setTargetAtTime(0, n + .09, .06); };
  const rubStop = () => { if (!rub) return; const r = rub, n = ac.currentTime; rub = null; r.g.gain.cancelScheduledValues(n); r.g.gain.setTargetAtTime(0, n, .03); r.s.stop(n + .2); };
  // 친구들의 짧은 대답
  const CALL = {
    hop: () => tone(300, .2, 620, .16), perk: () => { tone(520, .1, 880, .13); tone(700, .12, 1180, .12, .13); }, wiggle: () => [0, .09, .18].forEach((w, i) => tone(i % 2 ? 560 : 680, .09, i % 2 ? 640 : 760, .1, w)), boing: () => tone(190, .26, 330, .15),
    spin: () => [0, .07, .14, .21].forEach((w, i) => tone(NOTE(7 + i), .22, NOTE(7 + i), .08, w)), twinkle: () => [0, .07, .14].forEach((w, i) => tone(NOTE(10 + i * 2), .4, NOTE(10 + i * 2), .07, w)), float: () => tone(420, .4, 520, .1), dart: () => [0, .1, .2].forEach((w) => tone(260, .09, 720, .11, w)),
    honk: () => [0, .2].forEach((w) => { tone(392, .14, 392, .07, w, 'triangle'); tone(494, .14, 494, .07, w, 'triangle'); }), rumble: () => { hiss(.6, 180, .4); tone(90, .55, 260, .16); }, flap: () => [0, .14, .28].forEach((w) => hiss(.12, 900, .13, w)), wave: () => [0, .16].forEach((w) => tone(520, .13, 780, .12, w)),
    quack: () => [0, .19].forEach((w) => tone(430, .14, 290, .07, w, 'sawtooth')), hoot: () => { tone(330, .18, 300, .2); tone(300, .42, 262, .2, .26); }, sleep: () => tone(180, .6, 130, .14), turn: () => [0, .1, .2].forEach((w, i) => tone(NOTE(5 + i * 2), .5, NOTE(5 + i * 2), .07, w)), beep: () => [0, .1, .2].forEach((w, i) => tone([880, 1175, 988][i], .08, [880, 1175, 988][i], .06, w, 'triangle')),
  };
  const call = (k, wait = 0) => { if (on) setTimeout(() => (CALL[k] || CALL.boing)(), wait * 1000); };
  // iPhone은 손을 뗄 때 소리가 풀립니다.
  for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => { if (on) ctx(); }, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { rubStop(); ac.suspend().catch(() => {}); } else if (on) ctx(); });
  const set = (o, l) => { on = o; level = l; if (!on) rubStop(); if (out) out.gain.setTargetAtTime(gain(), ac.currentTime, .015); };
  return { bus: () => on && ctx() ? { ac, out, noise } : null, calls: CALL, tone, pop, call, set, rubStart, rubMove, rubStop, NOTE, state: () => ({ on, level, ctx: ac?.state }) };
})();
