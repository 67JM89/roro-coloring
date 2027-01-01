// 배경 음악. 모두 이 앱을 위해 새로 지은 곡이고, 음원 파일 없이 그 자리에서 연주합니다. sound.js, voices.js 다음, app.js 앞에 불러옵니다.
// 물감 소리(도레미솔라)와 늘 어울리도록 모든 곡이 다장조입니다. 음소거와 소리 크기는 sound.js의 것을 그대로 따릅니다.
// 다른 화면에서 쓰기: Music.mood('lullaby') 자장가로 바꾸기, Music.mood('quiet') 음악 쉬기, Music.mood(null) 원래대로.
const Music = (() => {
  /* ---------- 악보 ---------- */
  // c~b: 가운데 도부터, C~B: 한 옥타브 위, ': 한 옥타브 더 위, -: 쉼. 숫자는 길이(8분음표 몇 개). 마디는 |
  const SONGS = {
    // 산책: 첫 화면. 아장아장 걷는 느낌
    walk: { bpm: 88, bar: 8, style: 'step', lead: ['kalimba', 'box'], ch: 'C Am F G C Am F C F C Dm Am F C Dm G C Am F G C Am F C',
      mel: 'E3 D1 C2 g2|a2 C2 E4|A3 G1 F2 A2|G6 -2|E3 D1 C2 g2|a2 C2 E4|D2 F2 E2 D2|C6 -2|A2 A2 G2 F2|G2 E2 C4|F2 F2 E2 D2|E6 -2|A2 A2 G2 F2|G2 E2 C2 E2|D2 E2 F2 A2|G6 -2|E3 D1 C2 g2|a2 C2 E4|A3 G1 F2 A2|G6 -2|E3 D1 C2 g2|a2 C2 E4|D2 F2 E2 D2|C8' },
    // 구름: 느리고 폭신한 피아노
    cloud: { bpm: 66, bar: 8, style: 'flow', lead: ['piano', 'piano'], ch: 'C F Am G C F G C F C Dm Am F C Dm G C F Am G C F G C',
      mel: "G4 E4|A6 G2|E4 C2 D2|D8|G4 E4|A4 C'4|G4 E2 D2|C8|A4 G2 F2|G4 E4|F4 E2 D2|E8|A4 G2 F2|G4 C'4|A4 F4|G8|G4 E4|A6 G2|E4 C2 D2|D8|G4 E4|A4 C'4|G4 E2 D2|C8" },
    // 물감 왈츠: 오르골
    waltz: { bpm: 92, bar: 6, style: 'waltz', lead: ['box', 'piano'], ch: 'C Em F C Am Dm G C C Em F C Am Dm G C F G C Am F C Dm G C Em F C Am Dm G C',
      mel: 'E4 G2|B4 G2|A4 F2|G6|E4 A2|F4 D2|D2 E2 F2|E6|E4 G2|B4 G2|A4 F2|G6|E4 A2|F4 D2|G2 F2 D2|C6|A2 G2 A2|B4 G2|G2 E2 G2|A6|F2 E2 F2|G4 E2|D2 F2 A2|G6|E4 G2|B4 G2|A4 F2|G6|E4 A2|F4 D2|G2 F2 D2|C6' },
    // 숲속: 묻고 답하는 칼림바
    forest: { bpm: 74, bar: 8, style: 'flow', lead: ['kalimba', 'piano'], ch: 'Am F C G Am F C G F G Am Am F G C C',
      mel: "E2 A2 G4|C2 A2 G4|E2 G2 C'4|D6 -2|E2 A2 G4|A2 G2 E4|E2 D2 C4|D6 -2|A4 C'4|B4 G4|A6 G2|E8|F4 A4|G4 D4|E8|C6 -2" },
    // 자장가: 놀이를 마칠 때
    lullaby: { bpm: 72, bar: 6, style: 'waltz', soft: .8, lead: ['box', 'piano'], ch: 'C C F C Am Dm G C F C G Am F C G C',
      mel: 'G4 E2|G4 E2|A4 F2|G6|E4 C2|D4 F2|E2 D2 b2|C6|F4 A2|G4 E2|D4 G2|E6|F4 A2|G2 E2 C2|D4 b2|C6' },
  };
  SONGS.party = { ...SONGS.walk, bpm: 108, lead: ['box', 'kalimba'] }; // 완성 잔치: 산책을 신나게
  const CH = { C: [48, 55, 60, 64], Am: [45, 57, 60, 64], F: [41, 57, 60, 65], G: [43, 55, 57, 62], Dm: [50, 57, 62, 65], Em: [52, 55, 59, 64] };
  const KEY = { c: 60, d: 62, e: 64, f: 65, g: 67, a: 69, b: 71 }, hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const notes = (bar) => { let t = 0; return bar.split(' ').map((s) => { const m = s.match(/^([a-gA-G-])('?)(\d)$/), at = t; t += +m[3]; return m[1] === '-' ? null : [at, KEY[m[1].toLowerCase()] + (m[1] < 'a' ? 12 : 0) + (m[2] ? 12 : 0), +m[3]]; }).filter(Boolean); };
  // 곡 하나를 [시각, 악기, 음, 길이, 세기] 목록으로 펼칩니다. 두 번째는 악기를 바꾸고 아래 화음을 얹습니다.
  const write = (name) => {
    const s = SONGS[name], e = 30 / s.bpm, ch = s.ch.split(' '), mel = s.mel.split('|'), ev = [], soft = s.soft || 1, n = mel.length;
    const add = (t, ins, m, len, v) => ev.push([Math.max(0, t * e + (Math.random() - .5) * .016), ins, m, len * e, v * soft * (.88 + Math.random() * .24)]);
    for (let r = 0; r < 2; r++) for (let b = 0; b < n; b++) {
      const T = (r * n + b) * s.bar, c = CH[ch[b]], end = r && b === n - 1, lead = s.lead[r];
      ev.push([T * e, 'pad', c.slice(1), s.bar * e, .032 * soft]);
      for (const [at, m, len] of notes(mel[b])) { add(T + at, lead, m, len, at ? .15 : .175); if (r && at === 0 && len > 1) { const low = [...c, ...c.map((x) => x + 12)].filter((x) => m - x >= 3 && m - x <= 9).pop(); if (low) add(T + at, lead, low, len, .07); } }
      if (end) { c.slice(1).forEach((m, i) => add(T + i * .5, 'piano', m, s.bar, .07)); continue; }
      add(T, 'bass', c[0], s.bar * .7, .15);
      if (s.style === 'flow') [1, 2, 3, 2, 1, 2].forEach((k, i) => add(T + 1 + i + (i > 2 ? 1 : 0), 'piano', c[k], 3, .05));
      if (s.style === 'step') { add(T + 4, 'bass', c[0] + 12 > 60 ? c[0] : c[0] + 12, 2, .08); for (const k of [2, 6]) c.slice(1).forEach((m) => add(T + k, 'pluck', m, 1.2, .045)); }
      if (s.style === 'waltz') for (const k of [2, 4]) c.slice(1).forEach((m) => add(T + k, 'pluck', m, 1.6, .035));
    }
    return { ev: ev.sort((a, b) => a[0] - b[0]), len: (2 * n * s.bar) * e + 2 };
  };

  /* ---------- 악기 ---------- */
  let kit = null;
  const open = (b) => {
    if (kit && kit.ac === b.ac) return kit; const { ac, out } = b, bus = ac.createGain(), wet = ac.createGain(), room = ac.createConvolver(), lp = ac.createBiquadFilter();
    const wave = (h) => ac.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h]));
    const rate = ac.sampleRate, n = Math.floor(rate * 1.5), ir = ac.createBuffer(2, n, rate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * (.5 - .38 * i / n); d[i] = y * (1 - i / n) ** 3.2; } } // 따뜻한 방의 울림
    room.buffer = ir; lp.type = 'lowpass'; lp.frequency.value = 1100; bus.gain.value = .44; wet.gain.value = .42; wet.connect(room); room.connect(bus); lp.connect(bus); bus.connect(out);
    const pn = ac.createBuffer(1, rate * 5, rate), d = pn.getChannelData(0); let y = 0; for (let i = 0; i < d.length; i++) { y = y * .97 + (Math.random() * 2 - 1) * .12; d[i] = y; } const x = Math.floor(rate * .3); for (let i = 0; i < x; i++) d[i] = d[i] * (i / x) + d[d.length - x + i] * (1 - i / x); // 이음매 없는 바람 소리
    return kit = { ac, bus, wet, lp, wind: pn, windEnd: 5 - .3, piano: wave([1, .42, .2, .09, .05, .02]), bass: wave([1, .5, .16, .05]) };
  };
  // 음 하나: [파형, 배음, 세기, 길이(초)] 몇 겹
  const LAYERS = {
    piano: (len) => [['piano', 1, 1, Math.max(.9, len * 1.5)], ['sine', 3.01, .07, .12]],
    box: () => [['sine', 1, .9, 1.7], ['sine', 2, .16, .9], ['sine', 4.02, .12, .35]],
    kalimba: () => [['sine', 1, 1.05, 1.1], ['triangle', 2, .1, .3], ['sine', 5.9, .1, .07]],
    pluck: (len) => [['triangle', 1, .9, Math.max(.3, len)]],
    bass: (len) => [['bass', 1, 1, Math.max(.6, len * 1.2)]],
  };
  const note = (k, to, [t, ins, m, len, v], t0) => {
    const { ac } = k, n = t0 + t; if (n < ac.currentTime) return;
    if (ins === 'pad') { for (const x of m) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(x); o.detune.value = Math.random() * 8 - 4; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + Math.min(.9, len * .4)); g.gain.setValueAtTime(v, n + len * .8); g.gain.linearRampToValueAtTime(0, n + len + .7); o.connect(g); g.connect(to.soft); o.start(n); o.stop(n + len + .75); } return; }
    for (const [w, r, a, d] of LAYERS[ins](len)) { const o = ac.createOscillator(), g = ac.createGain(); if (k[w]) o.setPeriodicWave(k[w]); else o.type = w; o.frequency.value = hz(m) * r; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v * a, n + (ins === 'piano' ? .014 : .006)); g.gain.exponentialRampToValueAtTime(.0001, n + d + .1); o.connect(g); g.connect(to.dry); o.start(n); o.stop(n + d + .12); }
  };
  // 한 장면의 출구. 장면이 바뀌면 이 출구만 서서히 닫습니다.
  const desk = (k) => { const { ac } = k, main = ac.createGain(), send = ac.createGain(), soft = ac.createGain(); main.connect(k.bus); main.connect(send); send.connect(k.wet); soft.connect(k.lp); return { dry: main, soft, close: (s) => { for (const g of [main, soft]) { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, s / 3); } setTimeout(() => { main.disconnect(); send.disconnect(); soft.disconnect(); }, s * 1000 + 2500); } }; };

  /* ---------- 자연 소리 ---------- */
  const SEA = 'sea fish whale turtle boat crab jellyfish dolphin lighthouse seaturtle koi penguin'.split(' '), NIGHT = 'owl rocket dream'.split(' ');
  const GARDEN = 'bunny hero magic butterfly snail chick elephant ladybug lion pig frog puppy panda fox unicorn giraffe monkey koala hedgehog peacock duck hanok mushroom castle treehouse farm windmill dino longneck tricera peony sunflower apple fruit hotair balloon'.split(' ');
  const around = (x) => x ? x.amb || (SEA.includes(x.id) ? 'sea' : NIGHT.includes(x.id) ? 'night' : GARDEN.includes(x.id) ? 'garden' : '') : '';
  const nature = (k, kind) => {
    const { ac } = k, g = ac.createGain(), s = ac.createBufferSource(), f = ac.createBiquadFilter(), m = ac.createGain(), l = ac.createOscillator(), d = ac.createGain(), sea = kind === 'sea';
    s.buffer = k.wind; s.loop = true; s.loopEnd = k.windEnd; f.type = 'lowpass'; f.frequency.value = sea ? 750 : 380; m.gain.value = sea ? .16 : .08; l.frequency.value = sea ? .11 : .07; d.gain.value = sea ? .11 : .04; l.connect(d); d.connect(m.gain);
    s.connect(f); f.connect(m); m.connect(g); g.connect(k.bus); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + 3); s.start(); l.start(); let next = ac.currentTime + 3;
    const beep = (a, b, t, n, v) => { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.setValueAtTime(a, n); o.frequency.exponentialRampToValueAtTime(b, n + t); e.gain.setValueAtTime(.0001, n); e.gain.exponentialRampToValueAtTime(v, n + t * .3); e.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(e); e.connect(g); e.connect(k.wet); o.start(n); o.stop(n + t + .02); };
    return { tick: (till) => { while (next < till) { if (next > ac.currentTime) { if (kind === 'garden') { const p = 2100 + Math.random() * 900, c = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < c; i++) beep(p * (1 + i * .05), p * 1.25, .09, next + i * .15, .016); } if (kind === 'night') [0, .2].forEach((w) => { const q = hz([84, 86, 88, 91, 93][Math.floor(Math.random() * 5)]); beep(q, q, 1.1, next + w, .016); }); } next += 5 + Math.random() * 7; } },
      close: () => { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .4); s.stop(ac.currentTime + 2.5); l.stop(ac.currentTime + 2.5); setTimeout(() => g.disconnect(), 4000); } };
  };

  /* ---------- 지휘 ---------- */
  const REST = 9, AHEAD = 2.5, CALM = ['cloud', 'waltz', 'forest'], el = (id) => document.getElementById(id);
  let on = true, force = null, now = null, air = null; try { on = localStorage.getItem('roro-music') !== '0'; } catch {}
  const scene = () => { if (force) return [force, '']; const id = location.hash.replace(/^#pic-/, ''); if (!el('studio') || el('studio').hidden) return ['home', '']; return [el('fin').open ? 'party' : 'draw', id]; };
  const list = (kind, id) => kind === 'home' ? ['walk', 'cloud'] : kind === 'lullaby' ? ['lullaby'] : kind === 'quiet' ? [] : ((n) => { const a = [0, 1, 2].map((i) => CALM[(i + n) % 3]); return kind === 'party' ? ['party', ...a] : a; })([...id].reduce((a, c) => a + c.charCodeAt(0), 0));
  const stop = () => { if (now) { now.desk.close(1.2); now = null; } if (air) { air.close(); air = null; } };
  const tick = () => {
    const st = Sound.state(); if (st.ctx !== 'running') return; if (!st.on || !on) { if (now) stop(); return; }
    const [kind, id] = scene(), key = kind + id, k = open(Sound.bus()), t = k.ac.currentTime;
    if (!now || now.key !== key) { const first = !now, was = now?.kind; stop(); now = { key, kind, desk: desk(k), list: list(kind, id), i: 0, t0: t + (first ? .3 : kind === 'party' ? 1.1 : .9), ev: null }; if (kind === 'party') Sound.giggle(1.6); if (kind === 'draw' && was === 'home') Sound.page(); const a = kind === 'draw' ? around(PICS.find((x) => x.id === id)) : ''; if (a) air = nature(k, a); }
    if (air) air.tick(t + AHEAD); if (!now.list.length) return;
    if (!now.ev) { const s = write(now.list[now.i % now.list.length]); now.ev = s.ev; now.end = now.t0 + s.len; now.p = 0; }
    while (now.p < now.ev.length && now.t0 + now.ev[now.p][0] < t + AHEAD) note(k, now.desk, now.ev[now.p++], now.t0);
    if (now.p >= now.ev.length && t > now.end) { now.t0 = t + REST; now.i++; if (now.kind === 'party' && now.i === 1) now.list = now.list.slice(1), now.i = 0; now.ev = null; } // 곡 사이에는 조용히 쉽니다
  };
  setInterval(tick, 300);
  const show = () => { if (btn) { btn.setAttribute('aria-pressed', on); btn.style.opacity = on ? 1 : .45; btn.style.textDecoration = on ? '' : 'line-through'; } };
  const set = (v) => { on = v; try { localStorage.setItem('roro-music', v ? '1' : '0'); } catch {} show(); tick(); };
  // 어른용 설정의 "배경 음악" 단추. 효과음은 두고 음악만 끕니다.
  const btn = el('bgm'); show(); if (btn) { btn.onclick = () => { set(!on); Sound.pop(5); }; } EN['배경 음악'] = 'Music';
  // 들어 보기용: 곡 하나를 통째로 예약합니다.
  const preview = (name, sec = 1e9) => { const k = open(Sound.bus()), s = write(name), d = desk(k); for (const e of s.ev) if (e[0] < sec) note(k, d, e, k.ac.currentTime + .1); return s.len; };
  return { mood: (m) => { force = m || null; tick(); }, set, preview, songs: Object.keys(SONGS), state: () => ({ on, scene: now?.key || null, song: now ? now.list[now.i % now.list.length] : null }) };
})();
