// 틈새: 도형이 겹쳐 생긴 아주 작은 칸. 닿아 있는 칸이 아니라 원래 속한 것(뒤로 이어지는 배경, 같은 물체)의 색을 따라갑니다.
// 그림이나 저장된 색은 바꾸지 않습니다. 칠하는 순간에 어느 칸을 함께 칠할지만 정합니다.
const Gap = (() => {
  const SMALL = 4500, REACH = 26, THIN = 30, GRID = 16; // 1600x1200 기준: 작은 칸의 넓이, 선 너머로 살피는 거리, 누르기 어려운 칸의 반폭, 표본 간격
  let W = 1600, H = 1200, lab = null, cells = [], job = null, timer = 0;
  // 그림이 뜬 뒤 조금씩 나눠 계산합니다. 그 전에 누르면 남은 것을 바로 끝냅니다.
  const open = (...a) => { clearTimeout(timer); lab = null; cells = []; job = work(...a); const go = () => { const t = performance.now(); while (job && performance.now() - t < 8) if (job.next().done) job = null; if (job) timer = setTimeout(go, 12); }; timer = setTimeout(go, 250); };
  const ready = () => { if (!job) return; clearTimeout(timer); while (!job.next().done); job = null; };
  const close = () => { clearTimeout(timer); job = null; lab = null; cells = []; };
  // line: 선이면 1. who(x, y): 그 점의 도형 { el, set: 묶음, box: [가로, 세로], eye } (1600x1200 좌표). big: 꼭 칠해야 하는 칸의 넓이
  const work = function* (line, w, h, who, big = SMALL) {
    W = w; H = h; const N = W * H, st = new Int32Array(N), L = lab = new Int32Array(N), C = cells = [null]; let steps = 0;
    for (let s = 0; s < N; s++) {
      if (s % 96000 === 0) yield; if (L[s] || line[s]) continue; const id = C.length, px = [], dots = []; let t = 0, n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0; st[t++] = s; L[s] = id;
      while (t) {
        if (++steps % 60000 === 0) yield; const i = st[--t], u = i % W, v = (i / W) | 0; if (n++ < SMALL) px.push(i); if (u % GRID === 0 && v % GRID === 0) dots.push(i); if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v;
        if (u && !L[i - 1] && !line[i - 1]) { L[i - 1] = id; st[t++] = i - 1; } if (u < W - 1 && !L[i + 1] && !line[i + 1]) { L[i + 1] = id; st[t++] = i + 1; }
        if (v && !L[i - W] && !line[i - W]) { L[i - W] = id; st[t++] = i - W; } if (v < H - 1 && !L[i + W] && !line[i + W]) { L[i + W] = id; st[t++] = i + W; }
      }
      C.push({ id, n, w: x1 - x0 + 1, h: y1 - y0 + 1, px: n < SMALL ? px : null, dots });
    }
    const small = C.filter((c) => c?.px), by = new Map();
    for (const c of C) {
      if (!c) continue; yield; if (c.px) {
        let edge = 0, cx = 0, cy = 0; const touch = c.touch = new Map();
        for (const i of c.px) { const u = i % W, v = (i / W) | 0; cx += u; cy += v; let rim = false;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (u + a >= 0 && u + a < W && L[i + a + b * W] === c.id) continue; rim = true;
            for (let r = 1; r < REACH; r++) { const p = u + a * r, q = v + b * r; if (p < 0 || q < 0 || p >= W || q >= H) break; const k = L[q * W + p]; if (k) { if (k !== c.id) touch.set(k, (touch.get(k) || 0) + 1); break; } } }
          if (rim) edge++; }
        cx /= c.n; cy /= c.n; c.r = 2 * c.n / Math.max(1, edge); let best = 1e9; for (const i of c.px) { const d = Math.hypot(i % W - cx, ((i / W) | 0) - cy); if (d < best) { best = d; c.x = i % W; c.y = (i / W) | 0; } }
        c.px = 1; c.dots.push(c.y * W + c.x);
      } else { const i = c.dots[c.dots.length >> 1]; if (i === undefined) continue; c.x = i % W; c.y = (i / W) | 0; }
      const e = c.e = who(c.x, c.y); c.eye = !!e?.eye; if (c.eye) continue; if (!by.has(e?.el)) by.set(e?.el, []); by.get(e?.el).push(c);
      c.own = !!e && e.box[0] * e.box[1] < c.w * c.h * 3 + 1500; // 제 모양이 거의 다 보이는 칸(볼, 단추)은 틈새가 아님
    }
    for (const c of small) {
      yield; if (c.eye || c.own || c.n > big || c.r >= THIN) continue;
      const far = (k) => { let d = 1e9; for (const i of k.dots) d = Math.min(d, Math.hypot(i % W - c.x, ((i / W) | 0) - c.y)); return d; };
      // 1) 같은 도형이 가려져 끊긴 다른 조각 중 가까운 큰 칸 2) 그 도형이 작은 조각뿐이면 그중 가장 큰 것 3) 같은 물체에서 닿아 있는 큰 칸
      const kin = by.get(c.e?.el).filter((k) => k !== c), wide = kin.filter((k) => !k.px); let to = null;
      if (wide.length) to = wide.length > 1 ? wide.map((k) => [far(k), k]).sort((a, b) => a[0] - b[0])[0][1] : wide[0]; else { const k = kin.sort((a, b) => b.n - a.n)[0]; if (k && k.n > c.n) { to = k; c.way = 2; } }
      if (!to && c.e) { const t = [...c.touch].filter(([k]) => !C[k].px && C[k].e?.set === c.e.set).sort((a, b) => b[1] - a[1])[0]; if (t) { to = C[t[0]]; c.way = 3; } }
      if (to) { c.home = to.id; c.pts = to.dots.map((i) => [Math.hypot(i % W - c.x, ((i / W) | 0) - c.y), i]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((q) => q[1]); const t = [...c.touch].filter(([k]) => !C[k].px).sort((a, b) => b[1] - a[1])[0]; c.side = t && t[0] !== c.home ? C[t[0]] : null; }
    }
  };
  const cell = (x, y) => { ready(); x = Math.round(x); y = Math.round(y); return lab && x >= 0 && y >= 0 && x < W && y < H ? cells[lab[y * W + x]] || null : null; };
  // 그 칸에 딸린 틈새들
  const of = (c) => { ready(); return c ? cells.filter((k) => k?.home === c.id) : []; };
  // 손가락 근처의 하얀 작은 칸. blank(x, y)는 아직 하얀 곳인지
  const near = (x, y, r, blank) => {
    ready(); x = Math.round(x); y = Math.round(y); if (!lab) return null; let hit = null, best = r * r + 1; const no = new Set();
    for (let v = Math.max(0, y - r | 0); v <= Math.min(H - 1, y + r); v++) for (let u = Math.max(0, x - r | 0); u <= Math.min(W - 1, x + r); u++) { const d = (u - x) ** 2 + (v - y) ** 2; if (d >= best) continue; const c = cells[lab[v * W + u]]; if (!c?.px || c.eye || c.n < 40 || no.has(c.id)) continue; if (!blank(c.x, c.y)) { no.add(c.id); continue; } best = d; hit = c; }
    return hit;
  };
  return { open, close, ready, cell, of, near, all: () => (ready(), cells) };
})();
