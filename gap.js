// 틈새: 도형이 겹쳐 생긴 아주 작은 칸. 옆의 큰 칸을 칠하면 함께 칠해지고, 손가락이 조금 빗나가도 찾아갑니다.
// 그림이나 저장된 색은 바꾸지 않습니다. 칠하는 순간에 어느 칸을 함께 칠할지만 정합니다.
const Gap = (() => {
  const SMALL = 4500, REACH = 26, THIN = 30; // 1600x1200 기준: 작은 칸의 넓이, 선 너머로 살피는 거리, 누르기 어려운 칸의 반폭
  let W = 1600, H = 1200, lab = null, cells = [];
  // line: 선이면 1. who(x, y): 그 점의 도형 { box: [가로, 세로], eye } (1600x1200 좌표). big: 꼭 칠해야 하는 칸의 넓이
  const open = (line, w, h, who, big = SMALL) => {
    W = w; H = h; const N = W * H, st = new Int32Array(N); lab = new Int32Array(N); cells = [null];
    for (let s = 0; s < N; s++) {
      if (lab[s] || line[s]) continue; const id = cells.length, px = []; let t = 0, n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0; st[t++] = s; lab[s] = id;
      while (t) {
        const i = st[--t], u = i % W, v = (i / W) | 0; if (n++ < SMALL) px.push(i); if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v;
        if (u && !lab[i - 1] && !line[i - 1]) { lab[i - 1] = id; st[t++] = i - 1; } if (u < W - 1 && !lab[i + 1] && !line[i + 1]) { lab[i + 1] = id; st[t++] = i + 1; }
        if (v && !lab[i - W] && !line[i - W]) { lab[i - W] = id; st[t++] = i - W; } if (v < H - 1 && !lab[i + W] && !line[i + W]) { lab[i + W] = id; st[t++] = i + W; }
      }
      cells.push({ id, n, w: x1 - x0 + 1, h: y1 - y0 + 1, px: n < SMALL ? px : null });
    }
    for (const c of cells) {
      if (!c?.px) continue; let edge = 0, cx = 0, cy = 0; const votes = new Map();
      for (const i of c.px) { const u = i % W, v = (i / W) | 0; cx += u; cy += v; let rim = false;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (lab[i + a + b * W] === c.id && u + a >= 0 && u + a < W) continue; rim = true;
          for (let r = 1; r < REACH; r++) { const p = u + a * r, q = v + b * r; if (p < 0 || q < 0 || p >= W || q >= H) break; const k = lab[q * W + p]; if (!k) continue; if (k !== c.id && !cells[k].px) { const o = votes.get(k) || { n: 0 }; if (!o.n || r < o.r) { o.r = r; o.at = (v + b * (r + 3)) * W + u + a * (r + 3); if (lab[o.at] !== k) o.at = q * W + p; } if (o.n++ % 6 === 0) (o.pts = o.pts || []).push((v + b * r) * W + u + a * r); votes.set(k, o); } break; } }
        if (rim) edge++; }
      cx /= c.n; cy /= c.n; c.r = 2 * c.n / Math.max(1, edge); let best = 1e9; for (const i of c.px) { const d = Math.hypot(i % W - cx, ((i / W) | 0) - cy); if (d < best) { best = d; c.x = i % W; c.y = (i / W) | 0; } } c.px = 1;
      const e = who(c.x, c.y); c.eye = !!e?.eye; if (c.eye) continue; c.own = !!e && e.box[0] * e.box[1] < c.w * c.h * 3 + 1500; // 제 모양이 거의 다 보이는 칸(볼, 단추)은 틈새가 아님
      if (!c.own && c.n <= big && c.r < THIN) { const top = [...votes].sort((a, b) => b[1].n - a[1].n)[0]; if (top) { c.home = top[0]; c.at = top[1].at; c.pts = top[1].pts; } }
    }
  };
  const cell = (x, y) => { x = Math.round(x); y = Math.round(y); return lab && x >= 0 && y >= 0 && x < W && y < H ? cells[lab[y * W + x]] || null : null; };
  // 그 칸에 딸린 틈새들
  const of = (c) => c ? cells.filter((k) => k?.home === c.id) : [];
  // 손가락 근처의 하얀 작은 칸. blank(x, y)는 아직 하얀 곳인지
  const near = (x, y, r, blank) => {
    x = Math.round(x); y = Math.round(y); if (!lab) return null; let hit = null, best = r * r + 1; const no = new Set();
    for (let v = Math.max(0, y - r | 0); v <= Math.min(H - 1, y + r); v++) for (let u = Math.max(0, x - r | 0); u <= Math.min(W - 1, x + r); u++) { const d = (u - x) ** 2 + (v - y) ** 2; if (d >= best) continue; const c = cells[lab[v * W + u]]; if (!c?.px || c.eye || c.n < 40 || no.has(c.id)) continue; if (!blank(c.x, c.y)) { no.add(c.id); continue; } best = d; hit = c; }
    return hit;
  };
  return { open, cell, of, near, all: () => cells };
})();
