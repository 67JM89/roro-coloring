// 완성한 그림을 층마다 잘라 움직이게 합니다. 앞 층에 가려졌던 부분은 그 칸의 색으로 채웁니다.
const Play = (() => {
  const W = 1000, H = 750, N = W * H, Z = W / 1200, INK = [29, 23, 51];
  const S = Math.sin, wave = (t, p, a, b) => a + (b - a) * (.5 - .5 * Math.cos(t / p * 2 * Math.PI));
  // t초일 때 [x, y, 회전, 가로배율, 세로배율]
  const hop = (t, p, h) => { const q = (t % p) / p, air = q < .6 ? S(q / .6 * Math.PI) : 0, sq = q < .6 ? 0 : S((q - .6) / .4 * Math.PI); return [0, -h * air, 0, 1 + .06 * sq - .02 * air, 1 - .08 * sq + .03 * air]; };
  const MOVE = {
    still: () => [0, 0, 0, 1, 1], moon: () => [0, 0, 0, 1, 1], spin: (t) => [0, 0, t * .5, 1, 1], drift: (t, i) => [S(t * .7 + i) * 42, 0, 0, 1, 1], float: (t, i) => [S(t * .8 + i) * 10, S(t * 1.3 + i) * 13, S(t * .9) * .03, 1, 1],
    twinkle: (t, i) => { const s = 1 + .2 * S(t * 4 + i * 1.7); return [0, 0, S(t * 2 + i) * .25, s, s]; }, sway: (t, i) => [0, 0, S(t * 2 + i) * .14, 1, 1], weed: (t, i) => [0, 0, S(t * 1.5 + i) * .09, 1, 1 + S(t * 1.1 + i) * .03],
    jump: (t) => hop(t, 1.3, 85), hop: (t) => hop(t, 1.7, 120), bounce: (t) => [0, 0, 0, 1 + .012 * S(t * 4.8), 1 - .018 * S(t * 4.8)], peek: (t) => [0, wave(t, 3, -8, 95) * (t % 6 < 3 ? 1 : .25), S(t * 5) * .025, 1, 1], wobble: (t) => [0, 0, S(t * 5) * .035, 1, 1],
    fly: (t) => { const q = t % 9; if (q < 4.5) return [S(q * 24) * 2.5, S(q * 2.2) * 12, S(q * 1.8) * .025, 1, 1]; if (q < 6.2) return [S(q * 40) * 3, -1150 * ((q - 4.5) / 1.7) ** 2.4, 0, 1, 1]; const e = 1 - Math.min(1, (q - 6.2) / 1.8); return [0, 1050 * e ** 2.2, 0, 1, 1]; },
    flame: (t) => [0, 0, 0, 1 + .06 * S(t * 27), .9 + .17 * S(t * 19) + (t % 9 > 4.5 && t % 9 < 6.2 ? .3 : 0)], swim: (t) => { const b = S(t * 2.6); return [S(t * .9) * 14, -b * 26, S(t * 1.3) * .03, 1 - .035 * b, 1 + .045 * b]; },
    right: (t) => [((t * 130 + 560) % 1700) - 560, S(t * 3) * 14, S(t * 6) * .05, 1, 1], left: (t) => [560 - ((t * 105 + 560) % 1700), S(t * 2.6) * 12, S(t * 7) * .05, 1, 1], rise: (t) => [S(t * 2) * 8, -((t * 95) % 900), 0, 1, 1],
    cape: (t) => [0, 0, S(t * 7) * .015, 1 + .06 * S(t * 7), 1 + .05 * S(t * 9 + 1)], road: (t) => [-((t * 420) % 1200), 0, 0, 1, 1], ride: (t) => [0, -Math.abs(S(t * 8)) * 9, S(t * 4) * .008, 1, 1], wheel: (t) => [0, -Math.abs(S(t * 16)) * 2, 0, 1 + .025 * S(t * 16), 1 - .025 * S(t * 16)],
    swimmer: (t) => [S(t * .7) * 70, S(t * 2.2) * 12, S(t * 2.2) * .04, 1, 1], turn: (t) => [0, 0, t * .16, 1, 1], back: (t) => [0, 0, -t * .16, 1, 1], flap: (t) => [0, S(t * 1.4) * 8, 0, .82 + .18 * Math.cos(t * 3.2), 1], drape: (t) => [0, 0, S(t * 1.3) * .015, 1 + .008 * S(t * 2), 1 + .012 * S(t * 1.7)],
    dream: (t) => { const s = 1 + .07 * S(t * 2.4); return [S(t * .8) * 10, S(t * 1.3) * 13, S(t * 1.8) * .09, s, s]; }, breathe: (t) => [0, 0, 0, 1 + .01 * S(t * 1.6), 1 + .035 * S(t * 1.6)], nod: (t) => [0, 0, S(t * 2.6) * .035, 1, 1], shake: (t) => { const q = t % 4; return [0, 0, q < .9 ? S(q * 34) * .035 : 0, 1, 1]; }, curtain: (t) => [0, 0, 0, 1 + .06 * S(t * 1.4), 1],
    pop: (t) => { const q = t % 4; if (q < .8) return [0, 0, 0, .001, .001]; const e = q - .8, s = q > 3.7 ? Math.max(.001, (4 - q) / .3) : 1 - Math.exp(-6 * e) * Math.cos(13 * e); return [0, S(t * 5) * 5, S(t * 4) * .04, s, s]; }, jelly: (t) => [0, 0, S(t * 3) * .035, 1 + .03 * S(t * 6), 1 - .04 * S(t * 6)],
  };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const read = (draw) => { const x = canvas(W, H).getContext('2d', { willReadFrequently: true }); draw(x); return x.getImageData(0, 0, W, H).data; };

  // 연필로 그린 것과 그 안쪽: 바깥에서 물을 부었을 때 닿지 않는 곳
  const drawn = (pen) => {
    const out = new Uint8Array(N), st = []; let n = 0;
    for (let x = 0; x < W; x++) st.push(x, N - W + x); for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
    while (st.length) { const i = st.pop(); if (out[i] || pen[i * 4 + 3] > 110) continue; out[i] = 1; n++; const x = i % W; if (x) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (i >= W) st.push(i - W); if (i < N - W) st.push(i + W); }
    const m = new Uint8Array(N), all = N - n < N * .45; for (let i = 0; i < N; i++) m[i] = pen[i * 4 + 3] > 8 || (all && !out[i]) ? 1 : 0; return m;
  };

  // 스케치북: 아이가 그린 덩어리를 하나씩 오려, 있는 자리와 생김새에 어울리게 움직입니다.
  const cutouts = async (paint, pen) => {
    const col = read((x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(paint, 0, 0, W, H); }), ink = read((x) => x.drawImage(pen, 0, 0, W, H)), comp = read((x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(paint, 0, 0, W, H); x.drawImage(pen, 0, 0, W, H); });
    // 종이 가장자리에서 연필 선을 넘지 않고 닿는 곳이 배경. 배경마다 가장 많은 색이 바탕색입니다.
    const zone = new Int32Array(N), base = [null], rim = []; for (let x = 0; x < W; x++) rim.push(x, N - W + x); for (let y = 0; y < H; y++) rim.push(y * W, y * W + W - 1);
    for (const s of rim) { if (zone[s] || ink[s * 4 + 3] > 110) continue; const n = base.length, st = [s], bins = new Map(); zone[s] = n; while (st.length) { const i = st.pop(), q = i * 4, k = (col[q] >> 4) << 8 | (col[q + 1] >> 4) << 4 | col[q + 2] >> 4; let b = bins.get(k); if (!b) bins.set(k, b = [0, col[q], col[q + 1], col[q + 2]]); b[0]++; const u = i % W; for (const j of [u ? i - 1 : -1, u < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !zone[j] && ink[j * 4 + 3] <= 110) { zone[j] = n; st.push(j); } } let best = [0, 255, 255, 255]; for (const b of bins.values()) if (b[0] > best[0]) best = b; base.push(best.slice(1)); }
    const C = 4, w = W / C, h = Math.ceil(H / C), cell = new Uint8Array(w * h), obj = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const q = i * 4, b = base[zone[i]]; if (!b || ink[q + 3] > 24 || Math.max(Math.abs(col[q] - b[0]), Math.abs(col[q + 1] - b[1]), Math.abs(col[q + 2] - b[2])) > 42) { obj[i] = 1; const x = i % W; cell[((i - x) / W / C | 0) * w + (x / C | 0)] = 1; } }
    // 조금 떨어진 선(눈, 머리카락)은 한 친구로 묶습니다.
    const R = 3, fat = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cell[y * w + x]) for (let v = Math.max(0, y - R); v <= Math.min(h - 1, y + R); v++) for (let u = Math.max(0, x - R); u <= Math.min(w - 1, x + R); u++) fat[v * w + u] = 1;
    const lab = new Int32Array(w * h), groups = []; for (let s = 0; s < w * h; s++) { if (!fat[s] || lab[s]) continue; const n = groups.length + 1, st = [s]; let size = 0; lab[s] = n; while (st.length) { const i = st.pop(), u = i % w; size += cell[i]; for (const j of [u ? i - 1 : -1, u < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && fat[j] && !lab[j]) { lab[j] = n; st.push(j); } } groups.push({ n, size }); }
    const go = groups.filter((q) => q.size > 12).sort((a, b) => b.size - a.size).slice(0, 16), idx = new Int8Array(groups.length + 1).fill(-1); go.forEach((q, i) => idx[q.n] = i);
    // 오려 낸 자리는 가장 가까운 배경색으로 메웁니다.
    const own = new Int8Array(N).fill(-1); for (let i = 0; i < N; i++) { const x = i % W; own[i] = idx[lab[((i - x) / W / C | 0) * w + (x / C | 0)]]; }
    const take = new Uint8Array(N); for (let i = 0; i < N; i++) if (own[i] >= 0 && obj[i]) { const x = i % W, y = (i - x) / W; for (let v = Math.max(0, y - 2); v <= Math.min(H - 1, y + 2); v++) for (let u = Math.max(0, x - 2); u <= Math.min(W - 1, x + 2); u++) take[v * W + u] = 1; }
    const bg = new ImageData(W, H), bd = bg.data, q = [], done = new Uint8Array(N); for (let i = 0; i < N; i++) if (!take[i]) { const k = i * 4; bd[k] = comp[k]; bd[k + 1] = comp[k + 1]; bd[k + 2] = comp[k + 2]; bd[k + 3] = 255; done[i] = 1; const u = i % W; if ((u && take[i - 1]) || (u < W - 1 && take[i + 1]) || (i >= W && take[i - W]) || (i < N - W && take[i + W])) q.push(i); }
    for (let c = 0; c < q.length; c++) { const i = q[c], u = i % W; for (const j of [u ? i - 1 : -1, u < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !done[j]) { done[j] = 1; bd.copyWithin(j * 4, i * 4, i * 4 + 4); q.push(j); } } if (!q.length) bd.fill(255);
    const bc = canvas(W, H); bc.getContext('2d').putImageData(bg, 0, 0); const flat = { awake: false, mate: null, lids: [] }, out = [{ ...flat, k: 'still', m: 'still', c: bc, x: 0, y: 0, px: 0, py: 0, i: 0 }]; let sky = 0, land = 0;
    for (let n = 0; n < go.length; n++) {
      let x0 = W, y0 = H, x1 = -1, y1 = -1; const im = new ImageData(W, H), d = im.data; for (let i = 0; i < N; i++) if (take[i] && own[i] === n) { const k = i * 4, x = i % W, y = (i - x) / W; d[k] = comp[k]; d[k + 1] = comp[k + 1]; d[k + 2] = comp[k + 2]; d[k + 3] = 255; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) continue;
      const gw = x1 - x0 + 1, gh = y1 - y0 + 1, mid = (y0 + y1) / 2 / H, big = gw > W * .8 || gh > H * .85, high = mid < .36 && gh < H * .45;
      const m = big ? 'bounce' : high ? ['float', 'twinkle', 'drift'][sky++ % 3] : gh > gw * 1.7 ? 'sway' : gw > gh * 1.8 ? 'swimmer' : ['jump', 'jelly', 'hop', 'wobble'][land++ % 4], foot = !high && m !== 'swimmer';
      const c = canvas(gw, gh); c.getContext('2d').putImageData(im, -x0, -y0); out.push({ ...flat, awake: true, k: m, m, c, x: x0, y: y0, px: (x0 + x1) / 2 / Z, py: (foot ? y1 : (y0 + y1) / 2) / Z, i: n + 1 }); await new Promise((r) => setTimeout(r));
    }
    out.asleep = 0; return out;
  };

  const build = async (pic, paint, pen, full) => {
    if (pic.sketch) return cutouts(paint, pen);
    const comp = read((x) => x.drawImage(full, 0, 0, W, H)), raw = read((x) => x.drawImage(paint, 0, 0, W, H)), col = read((x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(paint, 0, 0, W, H); });
    const imgs = await Promise.all(pic.L.map((l) => load(uri(wrap(l[3], W, H, 0))))), arts = [];
    const white = new Uint8ClampedArray(N * 4).fill(255), list = [['still', 0, 0], ...pic.L]; arts.push(white);
    for (const im of imgs) { arts.push(read((x) => x.drawImage(im, 0, 0, W, H))); await 0; }
    const top = new Int8Array(N); arts.forEach((a, k) => { if (k) for (let i = 0; i < N; i++) if (a[i * 4 + 3] > 0) top[i] = k; });
    let kid = 0; if (pic.kid) { const m = drawn(read((x) => x.drawImage(pen, 0, 0, W, H))), ok = pic.on.map((v) => v + 1); let any = 0; for (let i = 0; i < N; i++) if (m[i] && ok.includes(top[i])) { top[i] = 100; any++; } if (any > 60) kid = 100; }
    // 앞 층의 가장자리에서 1픽셀 더 가려진 것으로 봐서, 움직일 때 흐린 테두리가 남지 않게 합니다.
    const cut = top.slice(); for (let i = W; i < N - W; i++) cut[i] = Math.max(top[i], top[i - 1], top[i + 1], top[i - W], top[i + W]);
    const out = []; let asleep = 0;
    for (let k = 0; k < arts.length + (kid ? 1 : 0); k++) {
      const isKid = k === arts.length, a = arts[k], im = new ImageData(W, H), d = im.data, seen = new Uint8Array(N), from = new Int32Array(N); let x0 = W, y0 = H, x1 = -1, y1 = -1, see = 0, dyed = 0;
      for (let i = 0; i < N; i++) {
        const q = i * 4, al = isKid ? (top[i] === 100 ? 255 : 0) : a[q + 3]; if (!al) continue;
        const x = i % W, y = (i - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (al < 250) { d[q] = INK[0]; d[q + 1] = INK[1]; d[q + 2] = INK[2]; d[q + 3] = al; continue; }
        if (isKid || cut[i] === k) { d[q] = comp[q]; d[q + 1] = comp[q + 1]; d[q + 2] = comp[q + 2]; d[q + 3] = 255; if (!isKid && a[q] > 200) { see++; if (raw[q + 3] > 60) dyed++; } continue; }
        if (seen[i]) continue;
        if (a[q] < 200) { const f = Math.max(0, (a[q] - 29) / 226); for (let c = 0; c < 3; c++) d[q + c] = INK[c] + (255 - INK[c]) * f; d[q + 3] = 255; continue; }
        // 가려진 칸: 선을 넘지 않고 닿는 가장 가까운 보이는 점의 색을 가져옵니다
        const st = [i], cells = [], src = []; seen[i] = 1; const near = (j) => { const u = j % W; return [u ? j - 1 : -1, u < W - 1 ? j + 1 : -1, j - W, j + W]; }, ok = (v) => v >= 0 && v < N && a[v * 4 + 3] >= 250 && a[v * 4] >= 200;
        while (st.length) { const j = st.pop(); if (cut[j] === k) { from[j] = j + 1; src.push(j); } else cells.push(j); for (const v of near(j)) if (ok(v) && !seen[v]) { seen[v] = 1; st.push(v); } }
        if (cells.length) for (let h = 0; h < src.length; h++) for (const v of near(src[h])) if (ok(v) && seen[v] && !from[v]) { from[v] = from[src[h]]; src.push(v); }
        for (const j of cells) { const r = j * 4, c = (from[j] - 1) * 4; for (let n = 0; n < 3; n++) d[r + n] = from[j] ? col[c + n] : 255; d[r + 3] = 255; }
      }
      if (x1 < 0) continue;
      const c = canvas(x1 - x0 + 1, y1 - y0 + 1); c.getContext('2d').putImageData(im, -x0, -y0);
      const [m, px, py, , mate] = isKid ? pic.kid : list[k];
      const lids = (pic.blink?.[m] || []).map(([x, y, s]) => { const r = (Math.round((y - 4) * Z) * W + Math.round((x + 34 * s) * Z)) * 4; return [x, y, s, `rgb(${comp[r]},${comp[r + 1]},${comp[r + 2]})`]; });
      const awake = isKid || dyed > see * .12; if (!awake && m !== 'still') asleep++;
      out.push({ awake, k: m, c, x: x0, y: y0, m: awake ? m : 'still', px, py, mate, lids: awake ? lids : [], i: k }); await new Promise((r) => setTimeout(r));
    }
    // 색칠한 친구만 깨어납니다. 짝(망토, 불꽃)은 주인이 깨어 있을 때만 함께 움직입니다.
    for (const l of out) if (l.mate && !out.some((o) => o.k === l.mate && o.awake)) l.mate = null;
    out.asleep = asleep; return out;
  };

  // 층 하나 그리기. ov: 움직임 바꿔 끼우기, cam: 화면 전체 옮기기 [x, y, 배율, 중심x, 중심y, 회전]
  const layer = (x, l, t, o, ov = {}, cam) => {
    const F = x.canvas.width / 1200, of = (m) => ov[m] || MOVE[m](t, l.i), mv = of(l.m), up = l.mate && of(l.mate);
    for (const ox of l.m === 'road' ? [0, 1200] : [0]) for (const oy of l.m === 'rise' ? [0, 900] : [0]) {
      x.setTransform(F, 0, 0, F, 0, 0); if (cam) { x.translate(cam[0] + cam[3], cam[1] + cam[4]); x.rotate(cam[5] || 0); x.scale(cam[2], cam[2]); x.translate(-cam[3], -cam[4]); }
      if (up) x.translate(up[0], up[1]);
      x.translate(l.px + mv[0] + ox, l.py + mv[1] + oy); x.rotate(mv[2]); x.scale(mv[3], mv[4]); x.translate(-l.px, -l.py);
      x.drawImage(l.c, l.x / Z, l.y / Z, l.c.width / Z, l.c.height / Z);
      if (l.lids.length && (t + 1) % 2.9 < .16) for (const [ex, ey, s, fill] of l.lids) { x.fillStyle = fill; x.beginPath(); x.ellipse(ex, ey, 29 * s, 37 * s, 0, 0, 7); x.fill(); x.strokeStyle = K; x.lineWidth = 9 * Math.max(.7, s); x.lineCap = 'round'; x.beginPath(); x.arc(ex, ey - 14 * s, 24 * s, .5, Math.PI - .5); x.stroke(); }
    }
    if (o?.town && o.pic.town.layer + 1 === l.i) Live.town(x, t, o.town);
    if (o?.moon && o.pic.moon.layer + 1 === l.i) Live.moon(x, o.pic.moon.at, t, !cam || cam[2] === 1);
  };
  const reset = (x) => { const F = x.canvas.width / 1200; x.setTransform(F, 0, 0, F, 0, 0); };
  const LOOP = 14; // 초. 마지막 3초는 끝 장면
  const frame = (x, layers, t, o) => {
    reset(x); x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 900);
    if (o?.pic.story && layers.some((l) => l.m === 'hop')) return flight(x, layers, t % 19, o);
    if (o) t %= LOOP; for (const l of layers) layer(x, l, t, o); reset(x);
    if (o && t > LOOP - 3.2) Live.theEnd(x, (t - LOOP + 3.2) / 2.4, t);
    x.setTransform(1, 0, 0, 1, 0, 0);
  };
  // 곰돌이 이야기: 마을에서 폴짝 → 이륙 → 우주 → 달님 앞 → 멀리 날아가며 끝
  const flight = (x, layers, t, o) => {
    const { ease, clamp } = Live, go = clamp((t - 3.6) / 5.2), rise = go * go * (3 - 2 * go) * 2300, sky = ease((t - 4.6) / 2.2), meet = ease((t - 8.4) / 1.8), away = clamp((t - 13) / 2.2);
    const crouch = t > 3 && t < 3.6 ? S((t - 3) / .6 * Math.PI) : 0, flying = t >= 3.6;
    const hopNow = flying ? [S(t * 1.6) * 16, S(t * 2.7) * 14, S(t * 2) * .06, 1, 1] : t < 2.6 ? MOVE.hop(t * 1.3) : [0, 0, 0, 1 + .1 * crouch, 1 - .16 * crouch];
    const fly = [away ** 1.6 * 470, -ease((t - 3.6) / 1.6) * 40 - away ** 1.6 * 560, (1 - .3 * ease((t - 4) / 2)) * (1 - .9 * away), 600, 520, S(t * 1.1) * .07 * sky + away * .35];
    let spaceDone = false;
    for (const l of layers) {
      const pair = l.m === 'hop' || l.mate === 'hop';
      if (l.i > 0 && !spaceDone) { reset(x); Live.space(x, sky, rise, t); spaceDone = true; }
      if (pair) { layer(x, l, t, o, { hop: hopNow }, fly); continue; }
      if (o.pic.moon.layer + 1 === l.i) { const back = meet > 0; layer(x, l, t, o, {}, back ? [600 - 985, 330 - 170 - (1 - meet) * 900, 2.35, 985, 170, 0] : [0, rise * .5, 1, 600, 450, 0]); continue; }
      if (l.k === 'twinkle') { layer(x, l, t, o, {}, [0, rise * .4, 1, 600, 450, 0]); continue; }
      if (l.i === 0) { layer(x, l, t, o); continue; }
      if (rise < 1000) layer(x, l, t, o, {}, [0, rise, 1, 600, 450, 0]);
    }
    reset(x); const say = (a, b, s) => { if (t > a && t < b) Live.caption(x, s, Math.min(1, (t - a) * 3, (b - t) * 3)); };
    say(.2, 3, '평화로운 우리 마을, 안녕!'); say(3.7, 8.2, '곰돌이가 하늘로, 우주로 날아가요~'); say(9, 12.8, '달님, 안녕!'); say(13, 15.2, '또 만나요~');
    if (t > 15) Live.theEnd(x, (t - 15) / 2.2, t, 760, 330);
    x.setTransform(1, 0, 0, 1, 0, 0);
  };
  let raf = 0, run = 0;
  const stop = () => { run++; cancelAnimationFrame(raf); };
  const start = async (view, pic, paint, pen, full, awake, onReady) => {
    stop(); const me = run, layers = await build(pic, paint, pen, full); if (me !== run) return;
    const o = { pic, ...awake }; onReady(layers.asleep); const x = view.getContext('2d'), t0 = performance.now(); const tick = () => { if (me !== run) return; frame(x, layers, (performance.now() - t0) / 1000, o); raf = requestAnimationFrame(tick); }; tick();
  };
  return { start, stop, build, frame };
})();
