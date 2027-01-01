// 친구들의 목소리와 웃음소리. 음원 파일 없이 그 자리에서 만듭니다. sound.js 다음에 불러옵니다.
// 그림에 call: '이름'을 적으면 그 목소리로 대답합니다. 적지 않은 그림은 아래 WHO를 따릅니다.
(() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const line = (p, pts, n, t) => { p.setValueAtTime(pts[0], n); for (let i = 1; i < pts.length; i++) p.linearRampToValueAtTime(pts[i], n + t * i / (pts.length - 1)); };
  // 목소리 하나. f: 높낮이 흐름, t: 길이, v: 크기, w: 기다림, F: 입 모양 [높이(들), 세기, 좁기], vib: 떨림 [빠르기, 폭], am: 그르렁 [빠르기, 깊이]
  const sing = ({ f, t, v, w = 0, type = 'sawtooth', F, vib, am, a = .02 }) => {
    const b = Sound.bus(); if (!b) return; const { ac, out } = b, n = ac.currentTime + w, end = n + t + .05, o = ac.createOscillator(), g = ac.createGain(), stops = [o];
    o.type = type; line(o.frequency, f, n, t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + Math.min(a, t * .3)); g.gain.setValueAtTime(v, n + t * .6); g.gain.linearRampToValueAtTime(0, n + t);
    const lfo = ([hz, amt], p) => { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = hz; d.gain.value = amt; l.connect(d); d.connect(p); stops.push(l); };
    if (vib) lfo(vib, o.frequency); let s = o; if (am) { const m = ac.createGain(); m.gain.value = 1 - am[1] / 2; lfo([am[0], am[1] / 2], m.gain); o.connect(m); s = m; }
    if (F) for (const [hz, k, q = 5] of F) { const x = ac.createBiquadFilter(), y = ac.createGain(); x.type = 'bandpass'; x.Q.value = q; line(x.frequency, [].concat(hz), n, t); y.gain.value = k; s.connect(x); x.connect(y); y.connect(g); } else s.connect(g);
    g.connect(out); for (const x of stops) { x.start(n); x.stop(end); } o.onended = () => g.disconnect();
  };
  const puff = (t, hz, v, w = 0, q = .8) => { const b = Sound.bus(); if (!b) return; const { ac, out, noise } = b, n = ac.currentTime + w, s = ac.createBufferSource(), x = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; x.type = 'bandpass'; x.Q.value = q; line(x.frequency, [].concat(hz), n, t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + t * .35); g.gain.linearRampToValueAtTime(0, n + t); s.connect(x); x.connect(g); g.connect(out); s.start(n, Math.random() * .9); s.stop(n + t + .02); s.onended = () => g.disconnect(); };

  // 까르르: "h" 숨소리 + 짧은 모음을 점점 낮고 작게 이어 냅니다. 부를 때마다 조금씩 달라집니다.
  const MOUTH = { ha: [[950, 1, 4], [1550, .7, 5], [3300, .25, 6]], hi: [[480, 1, 4], [2600, .5, 7], [3500, .25, 7]], he: [[680, 1, 4], [2200, .55, 6], [3200, .25, 6]] };
  const giggle = (wait = 0, v = .3) => {
    const F = MOUTH[['ha', 'hi', 'he'][Math.floor(Math.random() * 3)]], n = 4 + Math.floor(Math.random() * 3), top = rnd(430, 560); let w = wait;
    for (let i = 0; i < n; i++) { const p = top * (i === 1 ? 1.16 : 1.08 - i * .05), d = rnd(.085, .11), k = v * (1 - i * .1); puff(.05, 2200, k * .16, w); sing({ f: [p * .94, p * 1.1, p * .9], t: d, v: k, w: w + .035, type: 'triangle', F, vib: [7, 6] }); sing({ f: [p * .94, p * 1.1, p * .9], t: d, v: k * .5, w: w + .035, F }); w += d + rnd(.055, .08); }
  };
  const C = Sound.calls;
  Object.assign(C, {
    giggle: () => giggle(),
    meow: () => sing({ f: [520, 760, 700, 480], t: .6, v: .3, F: [[[700, 1300, 900], 1, 3], [[2400, 2900, 2000], .35, 6]], vib: [6, 8] }),
    woof: () => [0, .22].forEach((w) => { sing({ f: [300, 380, 170], t: .13, v: .42, w, F: [[650, 1, 2], [1300, .4, 4]], a: .008 }); puff(.07, 900, .12, w); }),
    oink: () => [0, .24].forEach((w) => sing({ f: [190, 260, 210], t: .17, v: .4, w, F: [[[500, 1100], 1, 3], [2100, .3, 5]], am: [38, .8] })),
    ribbit: () => [0, .3].forEach((w) => { sing({ f: [150, 170], t: .1, v: .42, w, F: [[620, 1, 3], [1500, .4, 5]], am: [42, .9] }); sing({ f: [180, 250], t: .12, v: .42, w: w + .11, F: [[[700, 1300], 1, 3]], am: [42, .6] }); }),
    peep: () => [0, .2, .4].forEach((w) => sing({ f: [2100, 2900, 2300], t: .12, v: .09, w, type: 'sine' })),
    tweet: () => [0, .13, .26, .48].forEach((w, i) => sing({ f: i === 3 ? [2600, 3300, 2500, 3100] : [2500, 3400], t: i === 3 ? .24 : .08, v: .07, w, type: 'sine' })),
    roar: () => { sing({ f: [95, 150, 130, 80], t: .8, v: .5, F: [[[350, 620, 380], 1, 2], [1100, .3, 4]], am: [24, .5], a: .12 }); puff(.7, [300, 600, 300], .12); },
    toot: () => sing({ f: [330, 520, 620, 560], t: .6, v: .28, F: [[900, 1, 2], [1800, .5, 4]], vib: [9, 14], a: .05 }),
    squeak: () => [0, .15].forEach((w) => sing({ f: [950, 1450, 1250], t: .1, v: .12, w, type: 'triangle' })),
    monkey: () => [0, .17, .34, .5].forEach((w, i) => sing({ f: [360 + i * 50, 520 + i * 70, 400 + i * 50], t: .13, v: .34, w, F: [[i % 2 ? 950 : 450, 1, 3], [i % 2 ? 1500 : 900, .5, 4]] })),
    whale: () => { sing({ f: [200, 380, 300, 420, 240], t: 1.5, v: .17, type: 'sine', vib: [4, 7], a: .25 }); sing({ f: [400, 760, 600, 840, 480], t: 1.5, v: .035, type: 'sine', a: .3 }); },
    dolphin: () => [0, .16, .32].forEach((w, i) => sing({ f: [1500, 2900 + i * 300, 2000], t: .13, v: .08, w, type: 'sine' })),
    penguin: () => [0, .2, .36].forEach((w, i) => sing({ f: [330, 430, 300], t: i ? .12 : .17, v: .3, w, F: [[800, 1, 3], [1700, .5, 4]], am: [30, .5] })),
    hum: () => [[262, 0], [330, .18], [392, .36]].forEach(([f, w]) => sing({ f: [f, f * 1.02], t: .24, v: .2, w, type: 'triangle', vib: [5, 4], a: .05 })),
    bubble: () => [0, .1, .17, .3].forEach((w) => { const f = rnd(380, 720); sing({ f: [f, f * 1.9], t: .08, v: .13, w, type: 'sine' }); }),
    buzz: () => sing({ f: [210, 250, 215, 260, 220], t: .55, v: .2, F: [[700, 1, 1.5], [1600, .3, 3]], a: .1 }),
  });
  const WHO = { bunny: 'squeak', hedgehog: 'squeak', dino: 'roar', longneck: 'hum', tricera: 'roar', lion: 'roar', magic: 'meow', fox: 'squeak', puppy: 'woof', pig: 'oink', frog: 'ribbit', chick: 'peep', peacock: 'tweet', elephant: 'toot', monkey: 'monkey', penguin: 'penguin', whale: 'whale', dolphin: 'dolphin', fish: 'bubble', koi: 'bubble', sea: 'bubble', turtle: 'bubble', seaturtle: 'bubble', crab: 'bubble', jellyfish: 'bubble', ladybug: 'buzz', giraffe: 'hum', koala: 'hum', panda: 'hum', unicorn: 'twinkle', snowman: 'giggle', hero: 'giggle', dream: 'giggle' };
  for (const x of PICS) if (!x.call && WHO[x.id]) x.call = WHO[x.id];

  // 친구들이 가끔 대답 끝에 까르르 웃습니다. 늘 웃으면 금세 시끄러워지므로 대여섯 번에 한 번만.
  const call = Sound.call, MACHINE = /honk|rumble|beep|spin|twinkle|turn|whale|giggle|float/; let left = 4;
  Sound.call = (k, wait = 0) => { call(k, wait); if (!MACHINE.test(k) && --left <= 0) { left = 5 + Math.floor(Math.random() * 3); call('giggle', wait + .75); } };
  Sound.giggle = (wait = 0) => call('giggle', wait);
  Sound.page = () => puff(.34, [700, 2600, 1200], .13, 0, .7); // 책장 넘기는 소리

  // 살아난 그림을 톡 건드리면 간지러워 웃습니다.
  const shot = document.getElementById('shot'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let busy = 0;
  if (shot) shot.addEventListener('click', () => { if (Date.now() < busy) return; busy = Date.now() + 900; Sound.giggle(); if (!calm && shot.animate) shot.animate([0, -1.4, 1.4, -.9, .9, 0].map((r) => ({ transform: `rotate(${r}deg)` })), 620); });
})();
