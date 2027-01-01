// 칠하면 깨어나는 것들: 마을 창문, 달의 모양, 그리고 끝 장면. 좌표는 모두 1200x900.
const Live = (() => {
  const S = Math.sin, TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const blob = (x, fill, f, w = 4) => { x.beginPath(); f(); x.fillStyle = fill; x.fill(); if (w) { x.lineWidth = w; x.strokeStyle = K; x.stroke(); } };
  const SKIN = ['#ffd9b8', '#c98a5b', '#ffe3cc', '#8d5a3a', '#f2b98c'], HAIR = ['#3a2a22', '#8a4b20', '#2a1a4a', '#e0a030', '#d9d9e3'], SHIRT = ['#ff6b5e', '#2fb6c9', '#ffd23f', '#8a45d6', '#7ac74f'];
  const glintAt = (x, cx, cy, r, a = 1) => { if (r < .5) return; x.save(); x.globalAlpha *= a; x.translate(cx, cy); blob(x, '#fff7c9', () => { x.moveTo(0, -r); x.quadraticCurveTo(r * .14, -r * .14, r, 0); x.quadraticCurveTo(r * .14, r * .14, 0, r); x.quadraticCurveTo(-r * .14, r * .14, -r, 0); x.quadraticCurveTo(-r * .14, -r * .14, 0, -r); }, 0); x.restore(); };
  const flowerPot = (x, cx, y, grow, n, t) => {
    const h = 8 + 20 * grow; x.save(); x.translate(cx, y); x.rotate(S(t * 2 + n) * .06); x.strokeStyle = '#1e9e4a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -10); x.lineTo(0, -10 - h); x.stroke();
    const c = ['#ff8fc0', '#ffd90f', '#e8333a', '#8a45d6'][n % 4], q = 3 + 4 * grow; for (let i = 0; i < 5; i++) blob(x, c, () => x.arc(Math.cos(i * TAU / 5) * q, -12 - h + S(i * TAU / 5) * q, q * .8, 0, TAU), 1.5); blob(x, '#fff7c9', () => x.arc(0, -12 - h, q * .6, 0, TAU), 1); x.restore();
    blob(x, '#d9713c', () => { x.moveTo(cx - 11, y - 14); x.lineTo(cx + 11, y - 14); x.lineTo(cx + 8, y + 1); x.lineTo(cx - 8, y + 1); x.closePath(); }, 3);
  };
  const person = (x, cx, by, n, t, act) => {
    const skin = SKIN[n % 5], sh = SHIRT[(n * 3 + 1) % 5]; x.lineCap = 'round';
    blob(x, sh, () => { x.moveTo(cx - 19, by + 6); x.quadraticCurveTo(cx - 19, by - 24, cx, by - 24); x.quadraticCurveTo(cx + 19, by - 24, cx + 19, by + 6); x.closePath(); });
    const hy = by - 37 + S(t * 3 + n) * 1.2; blob(x, HAIR[(n * 2) % 5], () => x.arc(cx, hy - 3, 16.5, 0, TAU)); blob(x, skin, () => x.ellipse(cx, hy + 2, 13.5, 12, 0, 0, TAU), 0);
    x.fillStyle = K; const wink = (t + n * .7) % 3 < .15; for (const d of [-5, 5]) { x.beginPath(); x.ellipse(cx + d, hy + 1, 2, wink ? .6 : 2.6, 0, 0, TAU); x.fill(); } x.lineWidth = 2; x.strokeStyle = K; x.beginPath(); x.arc(cx, hy + 5, 4, .2, Math.PI - .2); x.stroke();
    const arm = (sx, a, len) => { const ex = cx + sx * 15 + Math.cos(a) * len, ey = by - 15 + S(a) * len; x.lineWidth = 11; x.strokeStyle = K; x.beginPath(); x.moveTo(cx + sx * 15, by - 13); x.lineTo(ex, ey); x.stroke(); x.lineWidth = 6; x.strokeStyle = sh; x.stroke(); blob(x, skin, () => x.arc(ex, ey, 5.5, 0, TAU), 2.5); return [ex, ey]; };
    if (act === 'wave') arm(1, -1.25 + S(t * 9 + n) * .35, 28);
    else { const [ex, ey] = arm(-1, 2.1, 11); return [ex, ey]; }
  };
  // level 1: 그 빌딩만 칠함(창문 반짝), 2: 모든 빌딩을 칠함(사람들이 나옴)
  const town = (x, t, on) => {
    const all = on.every(Boolean);
    WINDOWS.forEach((w0, n) => {
      const k = 1.22, q = { b: w0.b, x: 0, y: 0, w: w0.w / k, h: w0.h / k };
      if (!on[q.b]) return;
      const kind = all ? ['wave', 'water', 'light', 'water', 'water', 'wave', 'wave', 'light'][n] : 'light', cx = q.x + q.w / 2, by = q.y + q.h - 4, tt = t + n * 1.3; x.save(); x.translate(w0.x, w0.y); x.scale(k, k);
      x.save(); x.beginPath(); x.rect(q.x + 4, q.y + 4, q.w - 8, q.h - 8); x.clip();
      x.fillStyle = '#ffe680'; x.globalAlpha = kind === 'light' ? .3 + .35 * (.5 + .5 * S(tt * 2.2)) : .3; x.fillRect(q.x, q.y, q.w, q.h); x.globalAlpha = 1;
      if (kind === 'wave') { const c = tt % 7, up = c < .6 ? ease(c / .6) : c > 6 ? ease(7 - c) : 1; person(x, cx - 4, by + (1 - up) * 62, n, tt, 'wave'); }
      x.restore();
      if (kind === 'light') glintAt(x, q.x + 40, q.y + 16, 13 * Math.max(0, S(tt * 2.2)));
      if (kind === 'water') {
        x.save(); x.beginPath(); x.rect(q.x + 4, q.y + 4, q.w - 8, q.h - 6); x.clip(); person(x, cx + 10, by, n, tt, 'water'); x.restore();
        const c = tt % 6, pour = c > .8 && c < 3.6, g = c < .8 ? .15 : c < 3.6 ? .15 + .85 * (c - .8) / 2.8 : c < 5.6 ? 1 : 1 - .85 * (c - 5.6) / .4, px = q.x + 7, py = by - 14;
        flowerPot(x, px, q.y + q.h + 3, g, n, tt);
        x.save(); x.translate(q.x + 25, py - 26); x.rotate(pour ? -.55 : -.05); x.lineCap = 'round'; x.strokeStyle = K; x.lineWidth = 7; x.beginPath(); x.moveTo(-6, 0); x.lineTo(-19, -7); x.stroke(); x.strokeStyle = '#5cc8f5'; x.lineWidth = 3; x.stroke(); blob(x, '#5cc8f5', () => x.rect(-8, -8, 17, 15), 3); x.restore();
        if (pour) { x.fillStyle = '#1f5fe0'; for (let i = 0; i < 3; i++) { const d = (tt * 2.4 + i / 3) % 1; x.beginPath(); x.arc(px + 2 - d * 2 + i, py - 22 + d * 20, 2.3, 0, TAU); x.fill(); } }
      }
      x.restore();
    });
  };
  // 달: 보름달 → 하현달 → 그믐달 → 초승달 → 상현달 → 보름달 (북반구에서 보이는 방향)
  const NAMES = [[0, '보름달'], [.25, '하현달'], [.43, '그믐달'], [.57, '초승달'], [.75, '상현달'], [1, '보름달']], STEP = 2.6;
  const phase = (t) => { const p = (t / STEP) % 5, i = Math.floor(p), f = ease((p - i - .55) / .45); return [NAMES[i][0] + (NAMES[i + 1][0] - NAMES[i][0]) * f, NAMES[f > .5 ? i + 1 : i][1]]; };
  const moon = (x, [cx, cy, R], t, label = true) => {
    let [f, name] = phase(t); const e = Math.cos(f * TAU) * R * (f < .5 ? 1 : -1), r = R - 3;
    x.save(); x.beginPath(); x.moveTo(cx, cy - r); x.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, f >= .5); x.ellipse(cx, cy, Math.min(r, Math.abs(e)), r, 0, Math.PI / 2, e > 0 ? -Math.PI / 2 : Math.PI * 1.5, e > 0); x.closePath(); x.fillStyle = 'rgba(22,16,58,.86)'; if (f > .002 && f < .998) x.fill(); x.restore();
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .6; glintAt(x, cx + Math.cos(a) * R * 1.12, cy + S(a) * R * 1.12, 17 * Math.max(0, S(t * 2.4 + i * 2))); }
    if (label) { x.font = '30px Jua, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(name = tr(name)).width + 34; x.fillStyle = K; x.beginPath(); const ly = cy + R + 24, h = 21; x.moveTo(cx - w / 2 + h, ly - h); x.arc(cx + w / 2 - h, ly, h, -Math.PI / 2, Math.PI / 2); x.arc(cx - w / 2 + h, ly, h, Math.PI / 2, Math.PI * 1.5); x.fill(); x.fillStyle = '#fff'; x.fillText(name, cx, ly + 1); }
  };
  const caption = (x, text, a = 1) => { x.save(); x.globalAlpha = a; x.font = '54px Jua, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = K; x.strokeText(text = tr(text), 600, 838); x.fillStyle = '#fff'; x.fillText(text, 600, 838); x.restore(); };
  // 옛날 만화처럼 동그랗게 닫히며 끝납니다. q: 0(열림) → 1(글자)
  const theEnd = (x, q, t, cx = 600, cy = 420) => {
    const r = 800 * (1 - ease(q / .5)); x.beginPath(); x.rect(0, 0, 1200, 900); if (r > 1) x.arc(cx, cy, r, 0, TAU, true); x.fillStyle = '#2a1a4a'; x.fill();
    if (q < .5) return; const a = clamp((q - .5) / .15), s = 1 + .5 * (1 - ease(a)); x.save(); x.globalAlpha = a; x.translate(600, 430); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd02e'; x.font = '190px Jua, sans-serif'; x.fillText(tr('끝~'), 0, -60); x.fillStyle = '#fff'; x.font = '84px Jua, sans-serif'; x.fillText('The End~', 0, 110); x.restore();
    for (let i = 0; i < 9; i++) glintAt(x, 130 + (i * 397) % 960, 110 + (i * 211) % 700, 24 * Math.max(0, S(t * 3 + i * 1.9)), a);
  };
  const DOTS = Array.from({ length: 70 }, (_, i) => [(i * 733) % 1200, (i * 419) % 900, 1.6 + (i * 7) % 4]);
  const space = (x, a, scroll, t) => {
    if (a <= 0) return; x.save(); x.globalAlpha = a; const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#150c3a'); g.addColorStop(1, '#3a2a86'); x.fillStyle = g; x.fillRect(0, 0, 1200, 900); x.fillStyle = '#fff';
    for (const [u, v, r] of DOTS) { x.globalAlpha = a * (.5 + .5 * S(t * 3 + u)); x.beginPath(); x.arc(u, (v + scroll * (.25 + r * .06)) % 900, r, 0, TAU); x.fill(); } x.globalAlpha = a;
    const pl = (cx, y0, R, c1, c2, ring) => { const y = y0 + scroll * .62; if (y < -250 || y > 1150) return; blob(x, c1, () => x.arc(cx, y, R, 0, TAU), 8); x.save(); x.beginPath(); x.arc(cx, y, R - 4, 0, TAU); x.clip(); x.fillStyle = c2; x.fillRect(cx - R, y - R * .1, R * 2, R * .34); x.fillRect(cx - R, y + R * .5, R * 2, R * .2); x.restore(); if (ring) { x.lineWidth = 22; x.strokeStyle = K; x.beginPath(); x.ellipse(cx, y, R * 1.7, R * .4, -.25, -.35, Math.PI + .35); x.stroke(); x.lineWidth = 10; x.strokeStyle = '#ffd90f'; x.stroke(); } };
    pl(210, -260, 82, '#ff8a1f', '#ffcfa3', 1); pl(1010, -640, 64, '#5cc8f5', '#fff'); pl(180, -1080, 58, '#ff8fc0', '#e8333a'); x.restore();
  };
  return { town, moon, caption, theEnd, space, ease, clamp, glintAt };
})();
