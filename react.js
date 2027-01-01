// 칠한 친구가 바로 대답합니다. 그림에서 그 부분만 오려 잠깐 움직이고, 뒤에 가려졌던 곳은 칠한 색으로 메웁니다.
const React1 = (() => {
  const W = 1200, H = 900, INK = [29, 23, 51], S = Math.sin, PI = Math.PI, PAD = 90;
  const fade = (u) => (1 - u) ** 1.3;
  // u: 0→1, 끝나면 늘 제자리 [x, y, 회전, 가로, 세로]
  const KIND = {
    hop: (u) => { const a = u < .18 ? 0 : u < .62 ? S((u - .18) / .44 * PI) : 0, q = u < .18 ? S(u / .18 * PI / 1) * .8 : u > .62 ? S((u - .62) / .38 * PI) * .8 : 0; return [0, -52 * a, 0, 1 + .07 * q, 1 - .09 * q]; },
    perk: (u) => { const s = S(u * PI * 3) * fade(u); return [0, 0, .1 * S(u * PI * 6) * fade(u), 1 - .1 * Math.abs(s), 1 + .2 * s]; }, wiggle: (u) => [0, 0, .24 * S(u * PI * 6) * fade(u), 1, 1], boing: (u) => { const s = S(u * PI * 5) * fade(u); return [0, 0, 0, 1 + .05 * s, 1 - .07 * s]; },
    spin: (u) => [0, 0, 2 * PI * u * u * (3 - 2 * u), 1 + .1 * S(u * PI), 1 + .1 * S(u * PI)], twinkle: (u) => [0, 0, 2 * PI * u * u * (3 - 2 * u), 1 + .4 * S(u * PI), 1 + .4 * S(u * PI)], float: (u) => [S(u * PI * 2) * 16, -34 * S(u * PI), .06 * S(u * PI * 4) * fade(u), 1, 1], dart: (u) => [S(u * PI * 2) * 44, S(u * PI * 4) * 8, .1 * S(u * PI * 6) * fade(u), 1, 1],
    honk: (u) => [0, -Math.abs(S(u * PI * 4)) * 22 * fade(u), .014 * S(u * PI * 8) * fade(u), 1, 1], rumble: (u) => [S(u * 90) * 4 * fade(u), -48 * S(u * PI) ** 2, 0, 1, 1], flap: (u) => [0, 0, .2 * S(u * PI * 6) * fade(u), 1 - .14 * Math.abs(S(u * PI * 3)), 1], wing: (u) => [0, 0, 0, 1 - .3 * S(u * PI * 3) ** 2, 1], wave: (u) => [0, 0, .3 * S(u * PI * 5) * fade(u), 1, 1],
    quack: (u) => { const s = S(u * PI * 4) ** 2 * (u < .5 ? 1 : .7); return [0, 0, .12 * S(u * PI * 4) * fade(u), 1 + .1 * s, 1 + .35 * s]; }, turn: (u) => [0, 0, .16 * S(u * PI * 2), 1 + .03 * S(u * PI), 1 + .03 * S(u * PI)], sleep: (u) => { const s = S(u * PI); return [0, 0, 0, 1 + .025 * s, 1 + .06 * s]; }, peek: (u) => [0, 62 * S(u * PI) ** 2, .05 * S(u * PI * 6) * fade(u), 1, 1], tip: (u) => [0, -36 * S(u * PI), -.24 * S(u * PI), 1, 1],
  };
  KIND.hoot = KIND.beep = KIND.boing;
  // 층의 평소 움직임 → 대답하는 방식 [움직임, 소리]
  const BY = { jump: ['hop'], hop: ['hop'], peek: ['peek', 'perk'], fly: ['rumble'], flame: ['rumble'], swim: ['boing', 'wiggle'], swimmer: ['hop', 'quack'], spin: ['spin'], twinkle: ['twinkle'], drift: ['float'], float: ['float'], sway: ['wiggle'], weed: ['wiggle'], right: ['dart'], left: ['dart'], ride: ['honk'], wheel: ['hop'], cape: ['wing', 'flap'], flap: ['wing', 'flap'], nod: ['hop'], breathe: ['sleep'], turn: ['turn'], back: ['turn'], moon: ['boing', 'spin'], shake: ['hop'], curtain: ['wing', 'flap'] };
  const FOOT = { sway: 1, weed: 1, nod: 1, jump: 1, hop: 1, peek: 1, wobble: 1, breathe: 1, bounce: 1, ride: 1, shake: 1, still: 1, swimmer: 1 }; // 바닥을 딛고 움직이는 층

  let pic = null, root = null, cache = new Map(), raf = 0, run = 0;
  const holder = document.createElement('div'); holder.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none'; holder.setAttribute('aria-hidden', 'true');
  const open = (p) => {
    stop(); pic = p; cache = new Map(); if (!holder.parentNode) document.body.append(holder);
    holder.innerHTML = wrap(p.L.map((l, i) => `<g data-l="${i}">${l[3]}</g>`).join('')); root = holder.firstChild; let n = 0; for (const e of root.querySelectorAll('[data-l],[data-p]')) e.dataset.id = n++;
  };
  const leaves = (r) => [...r.querySelectorAll('path,ellipse,rect')].filter((e) => !e.closest('clipPath'));
  // 누른 곳에서 가장 위에 있는 친구(또는 귀, 날개 같은 부분)
  const leaf = (x, y) => {
    if (!root) return null; const all = leaves(root), pt = root.createSVGPoint();
    for (let i = all.length - 1; i >= 0; i--) { const e = all[i]; if (e.getAttribute('fill') === 'none' || e.closest('[stroke=none]')?.querySelector(`[fill="${K}"]`)) continue; const m = e.getCTM(); if (!m) continue; pt.x = x; pt.y = y; const q = pt.matrixTransform(m.inverse()); let hit = false; try { hit = e.isPointInFill(q); } catch {} if (hit) return e; }
    return null;
  };
  // 틈새를 가릴 때 씁니다: 그 점의 도형 크기(1200x900 좌표)와, 눈동자 안인지
  const who = (x, y) => {
    if (!root) return null; const pt = root.createSVGPoint(), all = leaves(root);
    for (let i = all.length - 1; i >= 0; i--) { const e = all[i], m = e.getAttribute('fill') !== 'none' && e.getCTM(); if (!m) continue; pt.x = x; pt.y = y; let hit = false; try { hit = e.isPointInFill(pt.matrixTransform(m.inverse())); } catch {} if (!hit) continue; const b = e.getBBox(), k = Math.abs(m.a * m.d - m.b * m.c); return { el: e, set: e.closest('[data-l]'), box: [b.width * k, b.height], eye: !!e.closest('[stroke=none]')?.querySelector(`[fill="${K}"]`) }; }
    return null;
  };
  const find = (x, y) => { const e = leaf(x, y); return e && (e.closest('[data-p]') || e.closest('[data-l]')); };
  // 짝 칸: 누른 칸과 생김새가 같은 칸들(깃털, 꽃잎)에서 같은 자리의 점을 가까운 순서로 돌려줍니다.
  const kin = (x, y) => {
    const e = leaf(x, y), L = e?.closest('[data-l]'); if (!L) return []; const pt = root.createSVGPoint(), b = e.getBBox(), turns = (d) => (d.getAttribute('d') || '').replace(/[^a-z]/gi, ''), near = (p, q) => Math.abs(p - q) <= Math.max(1, p * .04);
    pt.x = x; pt.y = y; const q = pt.matrixTransform(e.getCTM().inverse()), u = (q.x - b.x) / b.width, v = (q.y - b.y) / b.height, out = [];
    for (const k of leaves(L)) { if (k === e || k.tagName !== e.tagName || k.getAttribute('fill') !== e.getAttribute('fill') || turns(k) !== turns(e)) continue; const c = k.getBBox(); if (!near(b.width, c.width) || !near(b.height, c.height)) continue; pt.x = c.x + u * c.width; pt.y = c.y + v * c.height; const r = pt.matrixTransform(k.getCTM()); if (r.x > 0 && r.y > 0 && r.x < W && r.y < H && leaf(r.x, r.y) === k) out.push([r.x, r.y]); }
    return out.sort((m, n) => Math.hypot(m[0] - x, m[1] - y) - Math.hypot(n[0] - x, n[1] - y));
  };
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // 셋으로 나눠 그립니다: 그 부분의 뒤, 그 부분, 앞
  const cut = async (id, side) => {
    const r = root.cloneNode(true), t = r.querySelector(`[data-id="${id}"]`), bg = r.querySelector('rect');
    for (const e of leaves(r)) { if (e === bg) { if (side) e.remove(); continue; } const inside = t.contains(e), after = !inside && (t.compareDocumentPosition(e) & 4); if (side === 0 ? inside || after : side === 1 ? !inside : inside || !after) e.remove(); }
    const x = cv(W, H).getContext('2d', { willReadFrequently: true }); x.drawImage(await load(uri(new XMLSerializer().serializeToString(r))), 0, 0, W, H); return x.getImageData(0, 0, W, H).data;
  };
  // 가려진 칸마다, 선을 넘지 않고 닿는 가장 가까운 보이는 점을 적어 둡니다. 색은 움직일 때 그 점에서 읽습니다.
  const chart = (art, need, seen) => {
    const id = new Int32Array(W * H), open = (i) => art[i * 4 + 3] >= 250 && art[i * 4] >= 200, q = [];
    const edge = (i) => { const u = i % W; return (u && need(i - 1)) || (u < W - 1 && need(i + 1)) || (i >= W && need(i - W)) || (i < W * H - W && need(i + W)); };
    for (let i = 0; i < W * H; i++) if (!need(i) && open(i) && seen(i) && edge(i)) { id[i] = i + 1; q.push(i); }
    for (let h = 0; h < q.length; h++) { const i = q[h], u = i % W; for (const j of [u ? i - 1 : -1, u < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !id[j] && need(j) && open(j)) { id[j] = id[i]; q.push(j); } }
    return id;
  };
  const prepare = (el) => {
    const id = el.dataset.id; if (cache.has(id)) return cache.get(id);
    const job = (async () => {
      const [below, part, above] = await Promise.all([cut(id, 0), cut(id, 1), cut(id, 2)]); let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let i = 0; i < W * H; i++) if (part[i * 4 + 3]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return null;
      const near = (a, i) => a[i * 4 + 3] || (i > W && a[(i - W) * 4 + 3]) || (i < W * H - W && a[(i + W) * 4 + 3]) || (i && a[(i - 1) * 4 + 3]) || a[(i + 1) * 4 + 3];
      const behind = chart(below, (i) => near(part, i) || near(above, i), () => true), self = chart(part, (i) => near(above, i), () => true);
      return { below, part, above, near, behind, self, x0, y0, x1, y1 };
    })().catch(() => null);
    cache.set(id, job); if (cache.size > 5) cache.delete(cache.keys().next().value); return job;
  };
  const stop = () => { run++; cancelAnimationFrame(raf); const c = document.getElementById('cr'); if (c) c.getContext('2d').clearRect(0, 0, W, H); };
  // view: 겹쳐 그릴 캔버스, layers: [색, 연필, 선] 캔버스, raw: 색 캔버스의 1600x1200 데이터
  const play = async (el, view, layers, raw, soft) => {
    stop(); const me = run, d = await prepare(el); if (!d || me !== run) return;
    const L = pic.L[+el.closest('[data-l]').dataset.l], sub = el.dataset.p, [kind] = sub ? [sub] : BY[L[0]] || ['boing'];
    const bx = Math.max(0, d.x0 - PAD), by = Math.max(0, d.y0 - PAD), bw = Math.min(W, d.x1 + PAD) - bx, bh = Math.min(H, d.y1 + PAD) - by;
    const cc = cv(bw, bh).getContext('2d', { willReadFrequently: true }); cc.fillStyle = '#fff'; cc.fillRect(0, 0, bw, bh); for (const c of layers) cc.drawImage(c, -bx, -by, W, H); const comp = cc.getImageData(0, 0, bw, bh).data;
    const dye = (n) => { const j = n - 1, q = (Math.round(((j / W) | 0) * 4 / 3) * 1600 + Math.round((j % W) * 4 / 3)) * 4, a = raw[q + 3] / 255; return [0, 1, 2].map((k) => raw[q + k] * a + 255 * (1 - a)); };
    const bi = new ImageData(bw, bh), pi = new ImageData(bw, bh), ai = new ImageData(bw, bh);
    const put = (o, q, c, a = 255) => { o[q] = c[0]; o[q + 1] = c[1]; o[q + 2] = c[2]; o[q + 3] = a; }, mix = (art, i) => { const f = Math.max(0, (art[i * 4] - 29) / 226); return INK.map((v) => v + (255 - v) * f); };
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const i = (y + by) * W + x + bx, q = (y * bw + x) * 4, pa = d.part[i * 4 + 3], ab = d.near(d.above, i), own = [comp[q], comp[q + 1], comp[q + 2]];
      if (ab) put(ai.data, q, own, d.above[i * 4 + 3] ? 255 : 0); if (d.near(d.part, i)) { const n = d.behind[i]; put(bi.data, q, n ? dye(n) : mix(d.below, i)); }
      if (pa) { if (pa < 250) put(pi.data, q, INK, pa); else if (!ab) put(pi.data, q, own); else { const n = d.self[i]; put(pi.data, q, n ? dye(n) : mix(d.part, i)); } }
    }
    const [cB, cP, cA] = [bi, pi, ai].map((im) => { const c = cv(bw, bh); c.getContext('2d').putImageData(im, 0, 0); return c; });
    const o = (el.dataset.o || (FOOT[L[0]] ? '.5 1' : '.5 .5')).split(' ').map(Number); if (L[0] === 'flap') o[0] = d.x0 + d.x1 < W ? 1 : 0;
    const side = d.x0 < 3 || d.x1 > W - 4, px = d.x0 + (d.x1 - d.x0) * o[0], py = d.y1 > H - 4 && kind === 'boing' ? H : d.y0 + (d.y1 - d.y0) * o[1], big = Math.max(d.x1 - d.x0, d.y1 - d.y0) > 900 ? .4 : 1, amp = (soft ? .6 : 1) * big;
    const lids = (pic.blink?.[L[0]] || []).map(([x, y, s]) => { const u = Math.round(x + 34 * s) - bx, v = Math.round(y - 4) - by, q = (v * bw + u) * 4; return u >= 0 && v >= 0 && u < bw && v < bh ? [x, y, s, `rgb(${comp[q]},${comp[q + 1]},${comp[q + 2]})`] : null; }).filter(Boolean);
    const x = view.getContext('2d'), T = kind === 'spin' || kind === 'twinkle' ? 800 : 950, t0 = performance.now(), f = KIND[kind] || KIND.boing, full = kind === 'spin' || kind === 'twinkle';
    const happy = () => { for (const [ex, ey, s, fill] of lids) { x.fillStyle = fill; x.beginPath(); x.ellipse(ex, ey, 29 * s, 37 * s, 0, 0, 7); x.fill(); x.strokeStyle = K; x.lineWidth = 9 * Math.max(.7, s); x.lineCap = 'round'; x.beginPath(); x.arc(ex, ey + 12 * s, 24 * s, PI + .45, -.45); x.stroke(); } };
    const tick = () => {
      if (me !== run) return; const u = (performance.now() - t0) / T; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); if (u >= 1) return;
      const m = f(Math.max(0, u)), a = full ? 1 : amp; if (side) m[3] = Math.max(1, m[3]); x.drawImage(cB, bx, by); x.save(); x.translate(px + m[0] * a, py + m[1] * a); x.rotate(m[2] * a); x.scale(1 + (m[3] - 1) * a, 1 + (m[4] - 1) * a); x.translate(-px, -py); x.drawImage(cP, bx, by); if (!sub) happy(); x.restore(); x.drawImage(cA, bx, by); if (sub) happy(); raf = requestAnimationFrame(tick);
    };
    tick();
  };
  const callOf = (el) => { const L = pic.L[+el.closest('[data-l]').dataset.l], b = BY[L[0]]; return el.dataset.p || (pic.call && pic.blink?.[L[0]] ? pic.call : b ? b[1] || b[0] : 'boing'); };
  const layerOf = (el) => +el.closest('[data-l]').dataset.l;
  return { open, find, kin, who, prepare, play, stop, callOf, layerOf };
})();
