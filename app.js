{
const $ = (id) => document.getElementById(id), W = 1600, H = 1200, N = W * H;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLORS = [['빨강', '#e8333a'], ['주황', '#ff8a1f'], ['노랑', '#ffd90f'], ['연두', '#9bd52b'], ['초록', '#1e9e4a'], ['하늘', '#5cc8f5'], ['파랑', '#1f5fe0'], ['보라', '#8a45d6'], ['분홍', '#ff8fc0'], ['살구', '#ffcfa3'], ['갈색', '#8b5230'], ['회색', '#a9adb8'], ['검정', '#2a2a32'], ['하양', '#ffffff']];
// 아직 자리만 있는 기능. 개발이 끝나면 true로 바꿉니다. (읽어 주는 목소리와 사진은 기본 코드가 들어 있고, 공유는 새로 만들어야 합니다)
const READY = { voice: false, photo: false, share: false };
// 은은한 색 (실력 3, 4)
const SOFT = [['팥색', '#a8505a'], ['살구빛', '#f0a884'], ['겨자색', '#d9b24a'], ['올리브', '#9aa35a'], ['솔잎색', '#4f7a5c'], ['옥색', '#8fc9bd'], ['쪽빛', '#38598b'], ['포도색', '#75538f'], ['연분홍', '#f3c6cf'], ['모래색', '#e6d3b1'], ['밤색', '#6e4a38'], ['재색', '#c3c4c0'], ['먹색', '#3a3a40'], ['하양', '#ffffff']];
// 나이가 아니라 실력으로 고릅니다.
const LEVELS = [
  ['처음 해 봐요', '아무 데나 톡', '아무 데나 톡! 누를 때마다 다른 색이 피어나요.'],
  ['배우는 중이에요', '물감, 붓, 연필 차례로', '토끼 버니는 선만 그릴 줄 알아요. 색을 칠해 주면 그림이 살아나요!'],
  ['잘 칠해요', '모든 도구로 풍경을', '버니가 선을 그렸어요. 마음에 드는 색으로 풍경을 채워 주세요.'],
  ['섬세하게 칠해요', '작은 무늬까지', '버니가 작은 무늬를 그렸어요. 두 손가락으로 크게 보며 칠해 보세요.'],
];
const NEED = 2, MIN_ACTS = 4; // 다음 도구까지 완성할 그림 수, 완성으로 세는 최소 손질 수

/* ---------- 아이콘 ---------- */
const o = 'stroke="#2a1a4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const T = {
  fill: ['물감', `<svg viewBox="0 0 60 60" ${o}><path d="M14 20 Q30 -6 46 20" fill="none"/><path d="M10 20 L15 52 Q30 58 45 52 L50 20Z" fill="#fff"/><path d="M12 32 Q20 26 28 32 T49 30 L45 52 Q30 58 15 52Z" style="fill:var(--c)"/><ellipse cx="30" cy="20" rx="20" ry="6" style="fill:var(--c)"/></svg>`],
  brush: ['붓', `<svg viewBox="0 0 60 60" ${o}><path d="M52 5 Q58 10 54 16 L34 38 L24 29 L45 7 Q49 3 52 5Z" fill="#ffb02e"/><path d="M34 38 L24 29 L19 34 L29 43Z" fill="#cfd6e4"/><path d="M19 34 L29 43 C27 54 14 57 5 54 C12 49 9 37 19 34Z" style="fill:var(--c)"/></svg>`],
  pencil: ['연필', `<svg viewBox="0 0 60 60" ${o}><path d="M40 6 L54 20 L22 52 L8 38Z" fill="#ffd02e"/><path d="M33 13 L47 27 L54 20 L40 6Z" fill="#ff8fc0"/><path d="M8 38 L22 52 L4 56Z" fill="#ffe3c2"/><path d="M6 47 L13 54 L4 56Z" style="fill:var(--c)"/></svg>`],
  erase: ['지우개', `<svg viewBox="0 0 70 84" ${o}><path d="M9 22 Q9 6 25 6 H45 Q61 6 61 22 V48 H9Z" fill="#ff8fc0"/><path d="M9 44 H61 V66 Q61 78 49 78 H21 Q9 78 9 66Z" fill="#fff"/><g stroke="none" fill="#2a1a4a"><ellipse cx="25" cy="24" rx="4" ry="5.5"/><ellipse cx="45" cy="24" rx="4" ry="5.5"/></g><path d="M28 33 Q35 40 42 33" fill="none"/></svg>`],
};
const svgI = (d) => `<svg viewBox="0 0 40 40" fill="none" stroke="#2a1a4a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

$('undo').innerHTML = '<svg viewBox="0 0 60 60" stroke="#2a1a4a" stroke-width="4" stroke-linejoin="round" aria-hidden="true"><path d="M17 20 A19 19 0 1 1 11 34" fill="none" stroke-width="13"/><path d="M17 20 A19 19 0 1 1 11 34" fill="none" stroke="#5cc8f5" stroke-width="6"/><path d="M26 5 V29 L6 20Z" fill="#5cc8f5"/></svg>';
$('redo').innerHTML = svgI('<path d="M26 7 L34 15 L26 23 M33 15 H16 a9 9 0 0 0 0 18 H25"/>');
// 소리: 음소거와 세 단계 볼륨
const soundUI = () => {
  Sound.set(S.sound, S.vol);
  // 단추 하나로: 누를 때마다 물결이 하나씩 늘고, 끝나면 꺼집니다.
  const n = S.sound ? S.vol + 1 : 0, t = S.sound ? tr(`소리 크기, 지금 ${['작게', '보통', '크게'][S.vol]}`) : tr('소리 켜기');
  const m = $('mute'); { m.setAttribute('aria-label', t); m.innerHTML = `<svg viewBox="0 0 68 60" stroke="#2a1a4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 21 H15 L30 8 V52 L15 39 H5Z" fill="${n ? '#ffd02e' : '#cfd3dd'}"/>${n ? ['M37 22 Q42 30 37 38', 'M45 15 Q54 30 45 45', 'M53 8 Q66 30 53 52'].map((d, i) => `<path d="${d}" fill="none" stroke="${i < n ? '#0f8f9f' : '#2a1a4a22'}" stroke-width="6"/>`).join('') : '<path d="M40 21 L58 39 M58 21 L40 39" fill="none" stroke="#e8333a" stroke-width="7"/>'}</svg>`; }
};
$('mute').onclick = () => { if (!S.sound) { S.sound = true; S.vol = 0; } else if (S.vol < 2) S.vol++; else S.sound = false; keep(); soundUI(); Sound.pop(5 + S.vol); say(S.sound ? tr(`소리를 ${['작게', '보통으로', '크게'][S.vol]} 했어요.`) : tr('소리를 껐어요.')); };
$('toGate').innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#2a1a4a">${[0, 45, 90, 135].map((a) => `<rect x="16" y="2" width="8" height="36" rx="3" transform="rotate(${a} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="13"/></g><circle cx="20" cy="20" r="5.5" fill="var(--sun)"/></svg>`;
$('wipe').innerHTML = '<svg viewBox="0 0 60 60" stroke="#2a1a4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M19 20 L24 4 L44 9 L41 20Z" fill="#fff"/><path d="M27 13 L36 15" stroke="#ff5a4f"/><path d="M10 20 H50 L46 55 H14Z" fill="#a9b6cc"/><path d="M7 20 H53" stroke-width="6"/><path d="M23 29 L24 46 M37 29 L36 46" fill="none"/></svg>';
// 글을 몰라도 알 수 있게, 단추마다 그림을 넣고 글은 작게 곁들입니다.
const art = (box, body, w = 9) => `<svg viewBox="${box}" fill="#fff" stroke="#2a1a4a" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  check: '<svg viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 21 L16 31 L33 10"/></svg>',
  home: art('0 0 60 60', '<path d="M6 30 L30 8 L54 30" fill="none"/><path d="M13 26 V52 H47 V26 L30 10Z" fill="#ffd02e"/><path d="M25 52 V38 H35 V52Z" fill="#ff5a4f"/>', 4),
  again: art('0 0 60 60', '<path d="M14 5 H38 L49 16 V55 H14Z"/><path d="M38 5 V16 H49" fill="#cfd6e4"/><path d="M39 34 a9 9 0 1 1 -3 -7 M37 20 V28 H29" fill="none"/>', 4),
  brush: T.brush[1], next: art('0 0 60 60', '<path d="M8 22 H30 V9 L54 30 L30 51 V38 H8Z"/>', 4), up: art('-60 -60 120 120', star(0, 0, 52).replace('/>', ' fill="#ffd02e"/>')),
  photo: art('0 0 60 60', '<path d="M6 18 H18 L23 10 H37 L42 18 H54 V50 H6Z"/><circle cx="30" cy="33" r="10" fill="#5cc8f5"/>', 4), share: art('0 0 60 60', '<path d="M18 30 L42 15 M18 30 L42 45" fill="none"/><circle cx="16" cy="30" r="8"/><circle cx="44" cy="14" r="8"/><circle cx="44" cy="46" r="8"/>', 4),
  down: svgI('<path d="M7 14 L20 27 L33 14"/>'), less: svgI('<path d="M7 27 L20 14 L33 27"/>'),
  zoom: svgI('<circle cx="17" cy="17" r="11"/><path d="M26 26 L35 35 M17 12 V22 M12 17 H22"/>'), unzoom: svgI('<circle cx="17" cy="17" r="11"/><path d="M26 26 L35 35 M12 17 H22"/>'),
  soft: '<svg viewBox="0 0 44 40" stroke="#2a1a4a" stroke-width="3" aria-hidden="true"><circle cx="15" cy="25" r="11" fill="#8fc9bd"/><circle cx="29" cy="25" r="11" fill="#f3c6cf"/><circle cx="22" cy="14" r="11" fill="#d9b24a"/></svg>',
  page: art('0 0 240 180', '<rect x="12" y="12" width="216" height="156" rx="16"/><g fill="none" stroke-width="15"><path d="M44 138 A76 76 0 0 1 196 138" stroke="#e8333a"/><path d="M66 138 A54 54 0 0 1 174 138" stroke="#ffb02e"/><path d="M88 138 A32 32 0 0 1 152 138" stroke="#2fb6c9"/></g>' + `<g transform="translate(132 62) scale(1.75)" style="--c:#ff8fc0" stroke-width="3">${T.brush[1].replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`, 7),
  book: art('0 0 240 180', '<path d="M120 42 C90 18 46 16 14 24 V152 C48 144 92 148 120 168 C148 148 192 144 226 152 V24 C194 16 150 18 120 42Z"/><path d="M120 42 V166" fill="none"/><circle cx="66" cy="66" r="21" fill="#ffd02e"/><path d="M34 130 Q50 90 68 116 Q82 96 100 134" fill="#9bd52b"/><path d="M146 118 L172 62 L204 112Z" fill="#ff7a6b"/><circle cx="192" cy="58" r="13" fill="#5cc8f5"/>', 8),
};
const deco = (id, svg) => { const b = $(id); b.innerHTML = svg + `<span>${b.textContent}</span>`; }, label = (id, t) => $(id).querySelector('span').textContent = t;
for (const [id, k] of [['next', 'home'], ['again', 'again'], ['more', 'brush'], ['up', 'up'], ['newOk', 'next']]) deco(id, ICON[k]);
$('done').innerHTML = `<canvas id="face" width="160" height="120"></canvas><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3 L38 20 L57 22 L43 35 L47 54 L30 45 L13 54 L17 35 L3 22 L22 20Z" fill="#ffd02e" stroke="#2a1a4a" stroke-width="4" stroke-linejoin="round"/><path d="M21 30 L28 37 L40 24" fill="none" stroke="#1f8f45" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`; $('save').innerHTML = ICON.photo; $('share').innerHTML = ICON.share; $('sketchGo').innerHTML = ICON.page; $('tabHome').innerHTML = ICON.book;
const roroFace = `<svg viewBox="-215 -245 430 385" fill="#fff" stroke="${K}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">${roroHead(RORO)}</svg>`;
const starI = `<svg viewBox="-60 -60 120 120" fill="#ffd02e" stroke="#2a1a4a" stroke-width="9" stroke-linejoin="round">${star(0, 0, 50)}</svg>`;

/* ---------- 저장 (이 기기 안에만) ---------- */
let S = { vol: 0, lv: 2, big: false, won: {}, stage: 1, c1: 0, c2: 0, sound: true, fills: 0, sk: 0, pages: [], lang: 'en' };
try { S = { ...S, ...JSON.parse(localStorage.getItem('roro') || '{}') }; } catch {}
if (!S.soft) { S.vol = 0; S.soft = 1; try { localStorage.setItem('roro', JSON.stringify(S)); } catch {} } // 쓰던 기기도 한 번은 가장 작은 소리로 시작합니다. 그 뒤에 바꾼 크기는 기억합니다.
const easy = () => S.lv === 1 && !pic?.sketch; // 아무 데나 톡 (스케치북에서는 모든 도구를 씁니다)
const learned = () => pic?.sketch ? 3 : S.lv === 1 ? 1 : S.lv === 2 ? S.stage : 3; // 지금 쓸 수 있는 도구 단계
const keep = () => { try { localStorage.setItem('roro', JSON.stringify(S)); } catch {} };
const mem = {}; // 저장소가 막혀 있어도 열려 있는 동안은 유지
const dbp = new Promise((ok) => { try { const r = indexedDB.open('roro', 1); r.onupgradeneeded = () => r.result.createObjectStore('w'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
const store = async (mode, f) => { const d = await dbp; if (!d) return; return new Promise((ok) => { try { const t = d.transaction('w', mode), q = f(t.objectStore('w')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => ok(); } catch { ok(); } }); };
const getWork = async (id) => mem[id] || (mem[id] = (await store('readonly', (s) => s.get(id))) || null);
const putWork = (id, w) => { mem[id] = w; return store('readwrite', (s) => w ? s.put(w, id) : s.delete(id)); };

/* ---------- 소리 ---------- */
const { tone } = Sound;
const cheer = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, f, .14, i * .12));
const voice = (t) => { if (!READY.voice || !S.sound) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = Lang.now === 'en' ? 'en-US' : 'ko-KR'; u.rate = .95; u.pitch = 1.25; speechSynthesis.speak(u); } catch {} };
let sayT = '';
const say = (t, aloud = true) => { sayT = t; $('say').innerHTML = roroFace + `<span>${t}</span>`; $('say').classList.toggle('quiet', !calm && [...Object.values(TIP), '아무 데나 톡! 눌러 보세요.'].some((x) => tr(x) === t)); if (aloud) voice(t); };
$('say').onclick = () => voice(sayT);

/* ---------- 캔버스 ---------- */
const mk = (r) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', r ? { willReadFrequently: true } : {}); };
const P = $('cp').getContext('2d'), B = $('ck').getContext('2d'), L = $('cl').getContext('2d'); // 색, 연필, 선
const bP = mk(1), bB = mk(1), M = mk(), Q = mk(); // 되돌리기용 사본 둘, 칸 모양, 임시
let lineBar = new Uint8Array(N), bar = new Uint8Array(N), pic = null, work = null, token = 0;
let tool = 'fill', last = 'fill', color = COLORS[0][1], base = COLORS[0][1], size = 1, hist = [], fut = [], anim = null, act = null;

const copy = (dst, src, b) => { dst.clearRect(b.x, b.y, b.w, b.h); dst.drawImage(src.canvas, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); };
const ALL = { x: 0, y: 0, w: W, h: H };
const box = (x0, y0, x1, y1) => { const x = Math.max(0, Math.floor(x0)), y = Math.max(0, Math.floor(y0)); return { x, y, w: Math.max(1, Math.min(W, Math.ceil(x1)) - x), h: Math.max(1, Math.min(H, Math.ceil(y1)) - y) }; };
// 연필 선도 벽이 되어, 직접 그린 모양에도 물감을 부을 수 있습니다.
const rebar = (b) => { const d = B.getImageData(b.x, b.y, b.w, b.h).data; for (let y = 0; y < b.h; y++) for (let x = 0, i = (y + b.y) * W + b.x, k = y * b.w * 4 + 3; x < b.w; x++, i++, k += 4) bar[i] = lineBar[i] || d[k] > 110 ? 1 : 0; };

// 누른 점이 속한 칸을 찾아 M에 모양을 만들고, 그 범위를 돌려줍니다.
// 스케치북에서는 붓으로 그린 색도 경계가 됩니다. 비슷한 색끼리 이어진 곳만 채웁니다.
const sameColor = (i0) => { const at = (i, c) => { const a = raw[i * 4 + 3] / 255; return raw[i * 4 + c] * a + 255 * (1 - a); }, s = [0, 1, 2].map((c) => at(i0, c)), w = new Uint8Array(N); for (let i = 0; i < N; i++) w[i] = bar[i] || Math.abs(at(i, 0) - s[0]) > 42 || Math.abs(at(i, 1) - s[1]) > 42 || Math.abs(at(i, 2) - s[2]) > 42 ? 1 : 0; return w; };
const region = (px, py) => {
  if (!pic.sketch) return flood(px, py, bar);
  let b = null; for (const [u, v] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]]) { b = flood(px + u, py + v); if (b && b.size * N > 400) break; } return b;
};
const flood = (px, py, bar0) => {
  let x = Math.round(px), y = Math.round(py);
  if (x < 0 || y < 0 || x >= W || y >= H) return null;
  const pen = bar; if (bar[y * W + x]) { let hit = null; for (let r = 2; r < 34 && !hit; r += 2) for (let a = 0; a < 16; a++) { const u = Math.round(x + r * Math.cos(a * Math.PI / 8)), v = Math.round(y + r * Math.sin(a * Math.PI / 8)); if (u >= 0 && v >= 0 && u < W && v < H && !bar[v * W + u]) { hit = [u, v]; break; } } if (!hit) return null; [x, y] = hit; }
  const wall = bar0 || sameColor(y * W + x);
  const m = new Uint8Array(N), st = [y * W + x]; let x0 = x, x1 = x, y0 = y, y1 = y;
  while (st.length) {
    const s = st.pop(); if (m[s]) continue;
    const r = (s / W) | 0, a0 = r * W; let a = s, b = s;
    while (a > a0 && !wall[a - 1]) a--; while (b < a0 + W - 1 && !wall[b + 1]) b++;
    if (a - a0 < x0) x0 = a - a0; if (b - a0 > x1) x1 = b - a0; if (r < y0) y0 = r; if (r > y1) y1 = r;
    for (const n of [-W, W]) { if (r + (n > 0 ? 1 : -1) < 0 || r + (n > 0 ? 1 : -1) >= H) continue; let open = false; for (let i = a + n; i <= b + n; i++) { if (!wall[i] && !m[i]) { if (!open) { st.push(i); open = true; } } else open = false; } }
    m.fill(1, a, b + 1);
  }
  // 선 아래로 살짝 번지게 해서 흰 틈이 보이지 않게 합니다.
  const b = box(x0 - 4, y0 - 4, x1 + 5, y1 + 5), im = new ImageData(b.w, b.h), out = new Uint32Array(im.data.buffer);
  for (let pass = 2; pass < 6; pass++) for (let v = b.y; v < b.y + b.h; v++) for (let i = v * W + b.x, e = i + b.w, u = b.x; i < e; i++, u++) if (!m[i] && (pass < 4 ? wall[i] : pen[i])) { const q = pass - 1; if ((u && m[i - 1] && m[i - 1] <= q) || (u < W - 1 && m[i + 1] && m[i + 1] <= q) || (v && m[i - W] && m[i - W] <= q) || (v < H - 1 && m[i + W] && m[i + W] <= q)) m[i] = pass; }
  for (let v = 0, k = 0; v < b.h; v++) for (let u = 0, i = (v + b.y) * W + b.x; u < b.w; u++, i++, k++) out[k] = m[i] ? 0xffffffff : 0;
  b.sx = x; b.sy = y; let area = 0; for (let i = 0; i < out.length; i += 7) if (out[i]) area++; b.size = area * 7 / N; // 0~1
  M.clearRect(0, 0, W, H); M.putImageData(im, b.x, b.y);
  return b;
};

const commit = (b, both) => {
  if (tool !== 'erase') Habit.start(pic.id); // 하루 그림 수
  hist.push({ b, p: bP.getImageData(b.x, b.y, b.w, b.h), k: both ? bB.getImageData(b.x, b.y, b.w, b.h) : null, n: tool === 'erase' ? 0 : 1 });
  copy(bP, P, b); if (both) { copy(bB, B, b); rebar(b); }
  fut = []; let sum = 0; for (let i = hist.length - 1; i >= 0; i--) { sum += hist[i].b.w * hist[i].b.h * (hist[i].k ? 8 : 4); if (sum > 7e7 && i < hist.length - 1) { hist = hist.slice(i + 1); break; } }
  learn(easy() ? 'any' : tool); if (tool !== 'erase') work.acts++; work.used[tool] = 1; dirty(); ui(); full();
};
// 모든 칸에 색이 닿았는지 봅니다. 다 칠했으면 완성 단추가 두근거립니다.
// 아주 작은 칸(SMALL보다 작은 칸)은 안 칠해도 완성입니다. 몇 칸 안 남으면 남은 곳이 반짝입니다.
const SMALL = 4500, FEW = 4; let spots = [], told = false;
const findSpots = () => { spots = []; if (pic.sketch) return; const seen = new Uint8Array(N); for (let y = 6; y < H; y += 12) for (let x = 6; x < W; x += 12) { const s = y * W + x; if (seen[s] || lineBar[s]) continue; const st = [s], pts = []; let n = 0; seen[s] = 1; while (st.length) { const i = st.pop(); if (n++ % 997 === 0) pts.push(i); const u = i % W; if (u && !seen[i - 1] && !lineBar[i - 1]) { seen[i - 1] = 1; st.push(i - 1); } if (u < W - 1 && !seen[i + 1] && !lineBar[i + 1]) { seen[i + 1] = 1; st.push(i + 1); } if (i >= W && !seen[i - W] && !lineBar[i - W]) { seen[i - W] = 1; st.push(i - W); } if (i < N - W && !seen[i + W] && !lineBar[i + W]) { seen[i + W] = 1; st.push(i + W); } } if (n > (pic.small || SMALL)) { let sx = 0, sy = 0; for (const i of pts) { sx += i % W; sy += (i / W) | 0; } sx /= pts.length; sy /= pts.length; pts.mid = pts.reduce((a, b) => Math.hypot(a % W - sx, a / W - sy) <= Math.hypot(b % W - sx, b / W - sy) ? a : b); spots.push(pts); } } };
// 칠하는 동안에도 달과 마을은 바로 깨어납니다.
const V = $('cv').getContext('2d'); let awake = {}, liveRaf = 0, liveT = 0;
const wake = (first) => {
  const on = ([x, y]) => bP.getImageData(Math.round(x * 4 / 3), Math.round(y * 4 / 3), 1, 1).data[3] > 60, was = awake;
  awake = {}; if (pic.moon && on(pic.moon.dot)) awake.moon = true; if (pic.town) { const a = pic.town.dots.map(on); if (a.some(Boolean)) awake.town = a; }
  const all = (w) => !!w.town && w.town.every(Boolean);
  if (!first) { if (awake.moon && !was.moon) say(tr('달이 반짝! 보름달이 점점 초승달로 변해요.')); if (all(awake) && !all(was)) { say(tr('마을 사람들이 깨어났어요! 안녕~')); cheer(); } }
  cancelAnimationFrame(liveRaf); V.clearRect(0, 0, 1200, 900); if (!awake.moon && !awake.town) return; if (!was.moon && awake.moon) liveT = performance.now();
  let last = 0; const tick = (n) => { if ($('studio').hidden || !pic) return; liveRaf = requestAnimationFrame(tick); if (n - last < 32 || $('fin').open) return; last = n; const t = Math.max(0, n - liveT) / 1000; V.clearRect(0, 0, 1200, 900); if (awake.moon) Live.moon(V, pic.moon.at, t); if (awake.town) Live.town(V, t, awake.town); };
  if (calm) { if (awake.town) Live.town(V, 2, awake.town); } else liveRaf = requestAnimationFrame(tick);
};
const full = (first) => {
  paint($('face'), 160, 120); if (!first) wake(); const d = raw = bP.getImageData(0, 0, W, H).data, left = spots.filter((p) => p.filter((i) => d[i * 4 + 3] > 60).length < p.length * .5), ok = spots.length && !left.length;
  if (work && spots.length) work.pr = 1 - left.length / spots.length;
  $('left').innerHTML = left.length <= FEW ? left.map((p) => `<div class="ring" style="left:${p.mid % W / W * 100}%;top:${p.mid / W / H * 100}%"></div>`).join('') : '';
  if (ok && !$('done').classList.contains('beat')) { if (!first) { say(tr('다 칠했어요! 이제 그림이 살아나요. 다 했어요를 눌러 보세요!')); cheer(); if (S.lv < 3) { const id = pic.id; setTimeout(() => { if (pic?.id === id && !act && $('done').classList.contains('beat') && !document.querySelector('dialog[open]')) $('done').click(); }, S.lv === 1 ? 1500 : 2500); } } } else if (left.length && left.length <= FEW && !told) { told = true; if (!first) say(tr('거의 다 왔어요! 동그라미가 반짝이는 곳을 톡!')); }
  $('done').classList.toggle('beat', !!ok);
};
const noteOf = () => (soft ? SOFT : COLORS).findIndex((c) => c[1] === base); // 물감통 순서가 곧 음
const step = (from, to) => {
  settle(); const h = from.pop(); if (!h) return; const { x, y, w, h: hh } = h.b, now = { b: h.b, n: h.n, p: bP.getImageData(x, y, w, hh), k: h.k && bB.getImageData(x, y, w, hh) };
  P.putImageData(h.p, x, y); bP.putImageData(h.p, x, y); if (h.k) { B.putImageData(h.k, x, y); bB.putImageData(h.k, x, y); rebar(h.b); }
  to.push(now); work.acts = Math.max(0, work.acts + (to === fut ? -h.n : h.n)); tone(300, .1, to === fut ? 220 : 400); dirty(); ui(); full();
};
$('undo').onclick = () => step(hist, fut); $('redo').onclick = () => step(fut, hist);

/* ---------- 1단계: 물감 붓기 ---------- */
const settle = () => { React1.stop(); if (anim) anim(true); if (act) up(); };
// 별을 칠하면 바로 반짝입니다.
const SPARK = '<svg viewBox="-100 -100 200 200">' + [0, 1, 2, 3, 4, 5].map((i) => `<g transform="rotate(${i * 60 + 15}) translate(0 -66)"><path style="animation-delay:${i % 3 * .16}s" d="M0 -26 Q4 -4 24 0 Q4 4 0 26 Q-4 4 -24 0 Q-4 -4 0 -26Z" fill="#ffd90f" stroke="#2a1a4a" stroke-width="4" stroke-linejoin="round"/></g>`).join('') + '</svg>';
const burst = (l, t) => { if (calm) return; const d = document.createElement('div'); d.className = 'glint'; d.style.cssText = `left:${l}%;top:${t}%`; d.innerHTML = SPARK; sheet.append(d); setTimeout(() => d.remove(), 1900); };
const twinkle = (x, y) => {
  if (S.lv === 1 || calm || base === '#ffffff') return; const hit = pic.L.find((l) => l[0] === 'twinkle' && Math.hypot(l[1] - x * .75, l[2] - y * .75) < 60); if (!hit) return;
  burst(hit[1] / 12, hit[2] / 9);
};
// 물감 방울이 통통 튑니다.
const drops = (x, y) => {
  if (calm) return; const d = document.createElement('div'); d.className = 'drops'; d.style.cssText = `left:${x / 16}%;top:${y / 12}%;--d:${color}`;
  d.innerHTML = Array.from({ length: 8 }, (_, i) => { const a = i * .785 + Math.random() * .5, r = 60 + Math.random() * 70, s = 12 + Math.random() * 14; return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px"></i>`; }).join('');
  sheet.append(d); setTimeout(() => d.remove(), 800);
};
// 칠한 친구의 대답. 달과 마을은 깨어난 뒤에는 스스로 움직이므로 쉬게 합니다.
let raw = null;
const answer = (el, ring) => {
  if (!el || calm || !pic) return; const n = React1.layerOf(el); if ((awake.moon && pic.moon.layer === n) || (awake.town && pic.town.layer === n)) return;
  if (!$('done').classList.contains('beat')) Sound.call(React1.callOf(el), ring ? .05 : 0); React1.play(el, $('cr'), [P.canvas, B.canvas, L.canvas], raw, S.lv === 4);
};
// 깃털이나 꽃잎처럼 작은 칸은 하나만 톡 해도 생김새가 같은 하얀 칸이 함께 칠해집니다. 이미 칠한 칸을 누르면 그 칸만 바뀝니다.
const together = (b) => {
  const seen = (x, y) => bP.getImageData(Math.round(x), Math.round(y), 1, 1).data[3] > 60; if (pic.sketch || b.size > (pic.lv === 4 ? .012 : .0022) || seen(b.sx, b.sy)) return b;
  const pals = React1.kin(b.sx * .75, b.sy * .75).slice(0, 40); if (pals.length < 3) return b;
  let x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h, n = 1; Q.clearRect(0, 0, W, H); Q.drawImage(M.canvas, 0, 0);
  for (const [x, y] of pals) { if (seen(x / .75, y / .75)) continue; const c = region(x / .75, y / .75); if (!c || c.size > b.size * 2.5 || c.size < b.size * .3) continue; Q.drawImage(M.canvas, 0, 0); n++; x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y); x1 = Math.max(x1, c.x + c.w); y1 = Math.max(y1, c.y + c.h); }
  copy(M, Q, ALL); return { ...b, x: x0, y: y0, w: x1 - x0, h: y1 - y0, n };
};
// 틈새 돕기(gap.js). 손가락이 작은 하얀 칸을 살짝 빗나가면 그 칸으로 옮기고, 배경이나 물체를 칠하면 거기 속한 틈새도 함께 칠합니다.
const white = (x, y) => bP.getImageData(x, y, 1, 1).data[3] <= 60;
const aim = (x, y) => {
  if (pic.sketch) return null; const c = Gap.cell(x, y), u = Math.round(x), v = Math.round(y), px = W / sheet.getBoundingClientRect().width; if (c && white(u, v)) return null; // 하얀 칸을 바로 누름
  const d = bP.getImageData(Math.max(0, Math.min(W - 1, u)), Math.max(0, Math.min(H - 1, v)), 1, 1).data, n = parseInt(color.slice(1), 16), same = c && [16, 8, 0].every((s, i) => Math.abs((n >> s & 255) - d[i]) < 12);
  return Gap.near(x, y, Math.min(90, (same ? 24 : c ? 12 : 20) * px), white); // 같은 색을 또 눌렀으면 옆의 하얀 틈을 누르려던 것
};
// 따라갈 틈새: 아직 하얗거나, 주인과 같은 색이던 것. 아이가 따로 고른 색은 그대로 둡니다.
// (예전에 옆 칸 색이 들어간 틈새는, 하얗던 주인을 처음 칠할 때 제 색을 찾습니다)
const dot = (c, i) => [...c.getImageData(i % W, i / W | 0, 1, 1).data], alike = (a, b) => a[3] > 60 && b[3] > 60 && [0, 1, 2].every((k) => Math.abs(a[k] - b[k]) < 12);
const follows = (g) => { const me = dot(bP, g.y * W + g.x), to = dot(bP, g.pts[0]); return me[3] <= 60 || alike(me, to) || (to[3] <= 60 && !!g.side && alike(me, dot(bP, g.side.y * W + g.side.x))); };
const tuck = (b, home, wash) => {
  const list = pic.sketch ? [] : Gap.of(home).filter((g) => wash ? alike(dot(bP, g.y * W + g.x), dot(bP, g.pts[0])) : follows(g)); if (!list.length) return b;
  let x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h; Q.clearRect(0, 0, W, H); Q.drawImage(M.canvas, 0, 0);
  for (const g of list) { const c = region(g.x, g.y); if (!c || c.size * N > 12000) continue; Q.drawImage(M.canvas, 0, 0); x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y); x1 = Math.max(x1, c.x + c.w); y1 = Math.max(y1, c.y + c.h); }
  copy(M, Q, ALL); return { ...b, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};
const pour = (x, y, wash) => { // wash: 칸의 색을 지웁니다
  const to = wash ? null : aim(x, y); if (to) { x = to.x; y = to.y; }
  let b = region(x, y); if (!b) return; const home = pic.sketch ? null : Gap.cell(b.sx, b.sy), on = new Set([home?.id]); if (!wash) b = together(b); if (b.n > 1) for (const g of Gap.all()) if (g?.home && M.getImageData(g.pts[0] % W, g.pts[0] / W | 0, 1, 1).data[3]) on.add(g.home); for (const id of on) if (id) b = tuck(b, { id }, wash);
  copy(Q, M, b); Q.globalCompositeOperation = 'source-in'; Q.fillStyle = color; Q.fillRect(b.x, b.y, b.w, b.h); Q.globalCompositeOperation = 'source-over';
  if (wash) tone(620, .22, 280); else { Sound.pop(noteOf(), Math.min(1, b.size * 4)); drops(x, y); if (b.n > 1) for (let i = 1; i < Math.min(7, b.n); i++) { const f = Sound.NOTE(noteOf() + i); tone(f, .3, f, .1, .08 + i * .09); } S.fills++; keep(); twinkle(x, y); } $('ring').hidden = true;
  const R = Math.hypot(Math.max(x - b.x, b.x + b.w - x), Math.max(y - b.y, b.y + b.h - y)) + 4, t0 = performance.now(), ms = 260 + R * .22;
  const put = () => { P.globalCompositeOperation = wash ? 'destination-out' : 'source-over'; P.drawImage(Q.canvas, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); P.globalCompositeOperation = 'source-over'; };
  const friend = wash || calm ? null : React1.find(b.sx * .75, b.sy * .75); if (friend) React1.prepare(friend);
  let raf;
  const run = (end) => { const t = end === true || calm ? 1 : Math.min(1, (performance.now() - t0) / ms);
    if (t < 1) { P.save(); P.beginPath(); P.arc(x, y, R * (1 - (1 - t) ** 2), 0, 7); P.clip(); put(); P.restore(); raf = requestAnimationFrame(run); } else { cancelAnimationFrame(raf); anim = null; put(); commit(b, false); if (!wash) answer(friend, true); } };
  anim = run; run();
};

/* ---------- 2·3단계: 붓, 연필, 지우개 ---------- */
const SIZES = { brush: [26, 52, 96], pencil: [9, 15, 26], erase: [40, 80, 140] };
const shade = (c, t) => { const n = parseInt(c.slice(1), 16), to = t > 0 ? 255 : 0, a = Math.abs(t); return '#' + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - a) + to * a).toString(16).padStart(2, '0')).join(''); };
const seg = (a, b) => {
  const w = b.w, r = w / 2 + 4, d = box(Math.min(a.x, b.x) - r, Math.min(a.y, b.y) - r, Math.max(a.x, b.x) + r, Math.max(a.y, b.y) + r), k = act;
  k.x0 = Math.min(k.x0, d.x); k.y0 = Math.min(k.y0, d.y); k.x1 = Math.max(k.x1, d.x + d.w); k.y1 = Math.max(k.y1, d.y + d.h);
  const ln = (c, col, wd, ox = 0, oy = 0) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(a.x + ox, a.y + oy); c.lineTo(b.x + ox + .01, b.y + oy); c.stroke(); };
  if (k.tool === 'erase') { for (const c of [P, B]) { c.save(); c.globalCompositeOperation = 'destination-out'; ln(c, '#000', w); c.restore(); } return; }
  if (k.tool === 'pencil') { ln(B, color, w); B.fillStyle = shade(color, color === '#ffffff' ? -.12 : .35); const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * w / 45); for (let i = 0; i < n; i++) { const t = Math.random(), q = Math.random() * 6.3, z = w * .5 * Math.sqrt(Math.random()); B.globalAlpha = .5; B.fillRect(a.x + (b.x - a.x) * t + Math.cos(q) * z - 1, a.y + (b.y - a.y) * t + Math.sin(q) * z - 1, 2.4, 2.4); } B.globalAlpha = 1; return; }
  Q.save(); Q.beginPath(); Q.rect(d.x, d.y, d.w, d.h); Q.clip(); Q.clearRect(d.x, d.y, d.w, d.h); ln(Q, color, w);
  const len = Math.hypot(b.x - a.x, b.y - a.y); if (len > 1) { const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len; Q.globalAlpha = .28; Q.lineCap = 'butt'; for (const [f, s] of [[-.34, .4], [-.12, -.18], [.1, .35], [.3, -.2]]) ln(Q, shade(color, s), w * .05, nx * w * f, ny * w * f); Q.lineCap = 'round'; Q.globalAlpha = 1; }
  if (k.mask) { Q.globalCompositeOperation = 'destination-in'; Q.drawImage(M.canvas, 0, 0); } Q.restore();
  P.drawImage(Q.canvas, d.x, d.y, d.w, d.h, d.x, d.y, d.w, d.h);
};
for (const c of [P, B, Q]) { c.lineCap = c.lineJoin = 'round'; }

const paper = $('paper'), sheet = $('sheet'); let penAt = -1e9;
// 크게 보기: 두 손가락으로 벌리거나, 단추를 누르고 볼 곳을 톡
const zoom = { k: 1, x: 0, y: 0 }; let picking = false, pinch = null, wait = null; const fingers = new Map();
const setZoom = (k, x, y) => { const w = paper.clientWidth, h = paper.clientHeight; k = Math.max(1, Math.min(5, k)); zoom.k = k; zoom.x = Math.min(0, Math.max(w - w * k, x)); zoom.y = Math.min(0, Math.max(h - h * k, y)); sheet.style.transform = k > 1 ? `translate(${zoom.x}px,${zoom.y}px) scale(${k})` : ''; };
// 실력 1: 어디를 눌러도, 손바닥으로 문질러도 색이 피어납니다.
let hue = -1; const touchAny = (a, move) => {
  if (a.x < 0 || a.y < 0 || a.x >= W || a.y >= H) return; const near = bP.getImageData(Math.floor(a.x), Math.floor(a.y), 1, 1).data[3] > 60; if (move && (near || anim)) return;
  const n = [0, 1, 2, 3, 4, 5, 6, 7, 8]; let i; do i = n[Math.floor(Math.random() * n.length)]; while (i === hue); hue = i; base = color = COLORS[i][1]; tool = 'fill'; settle(); pour(a.x, a.y); burst(a.x / 16, a.y / 12);
};
const pair = () => { const [p, q] = [...fingers.values()], r = paper.getBoundingClientRect(); return { d: Math.hypot(p.x - q.x, p.y - q.y) || 1, x: (p.x + q.x) / 2 - r.left, y: (p.y + q.y) / 2 - r.top }; };
const pos = (e, r) => ({ x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H });
const wide = (e) => { const s = SIZES[act.tool][size]; return e.pointerType === 'pen' && e.pressure ? s * (.45 + e.pressure * 1.1) : s; };
const down = (e) => {
  e.preventDefault(); if (!work || e.button > 0) return;
  if (e.pointerType === 'pen') { penAt = performance.now(); if (act && !act.pen) up(); } else if (e.pointerType === 'touch' && performance.now() - penAt < 1000) return; // 손바닥 무시
  if (act && !(S.lv > 2 && e.pointerType === 'touch')) return; if (!act) settle();
  if (easy()) { fingers.set(e.pointerId, e); return touchAny(pos(e, sheet.getBoundingClientRect())); }
  if (S.lv > 2 && e.pointerType === 'touch') {
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2) { wait = null; if (act) { const tap = act.tap; up(); if (!tap) { step(hist, fut); fut = []; ui(); } } pinch = { ...pair(), k: zoom.k, zx: zoom.x, zy: zoom.y }; return; }
    if (fingers.size > 2) return;
  }
  const r = sheet.getBoundingClientRect(), a = pos(e, r);
  if (picking) { picking = false; const b = paper.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; setZoom(2.5, b.width / 2 - x * 2.5, b.height / 2 - y * 2.5); say(tool === 'fill' ? tr('이제 칠해 보세요. 두 손가락으로 움직일 수 있어요.') : tr(TIP[tool])); return ui(); }
  if (S.lv > 2 && e.pointerType === 'touch' && tool === 'fill') { wait = { id: e.pointerId, a, x: e.clientX, y: e.clientY }; return; }
  if (act) return;
  if (tool === 'fill') { held(e, 'fill'); return pour(a.x, a.y); }
  let mask = false, seed = {}; if (tool === 'brush' && !pic.sketch) { const to = Gap.cell(a.x, a.y) ? null : aim(a.x, a.y), b = to ? region(to.x, to.y) : region(a.x, a.y); if (!b) return; mask = true; seed = { sx: b.sx * .75, sy: b.sy * .75, home: Gap.cell(b.sx, b.sy), to: aim(a.x, a.y) }; }
  held(e, tool); act = { id: e.pointerId, pen: e.pointerType === 'pen', tool, r, mask, ...seed, x0: W, y0: H, x1: 0, y1: 0, len: 0 };
  a.w = wide(e); act.start = act.last = a; try { paper.setPointerCapture(e.pointerId); } catch {}
  $('ring').hidden = true; if (tool === 'erase') { act.tap = true; Sound.rubStart(tool); return; } // 톡 누르면 칸 전체, 문지르면 지나간 곳만
  seg(a, a); if (tool === 'brush') { Sound.pop(noteOf(), .1); const f = calm || !mask ? null : React1.find(act.sx, act.sy); if (f) { React1.prepare(f); act.friend = f; } } Sound.rubStart(tool);
};
const move = (e) => {
  if (e.pointerType === 'pen') penAt = performance.now();
  if (easy()) { if (fingers.has(e.pointerId)) touchAny(pos(e, sheet.getBoundingClientRect()), true); return; }
  if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pinch && fingers.size === 2) { const n = pair(), k = Math.max(1, Math.min(5, pinch.k * n.d / pinch.d)); setZoom(k, n.x - (pinch.x - pinch.zx) * k / pinch.k, n.y - (pinch.y - pinch.zy) * k / pinch.k); return; } }
  if (wait && e.pointerId === wait.id && Math.hypot(e.clientX - wait.x, e.clientY - wait.y) > 24) wait = null;
  if (!act || e.pointerId !== act.id) return; held(e);
  const list = e.getCoalescedEvents?.() || []; for (const q of list.length ? list : [e]) { const b = pos(q, act.r), l = Math.hypot(b.x - act.last.x, b.y - act.last.y); if (l < (act.tap ? 34 : 2)) continue; act.tap = false; b.w = act.last.w + (wide(q) - act.last.w) * .4; seg(act.last, b); act.len += l; Sound.rubMove(l); act.last = b; }
};
const up = (e) => {
  if (act && (!e || e.pointerId === act.id)) held();
  if (e) { fingers.delete(e.pointerId); if (pinch) { if (!fingers.size) { pinch = null; ui(); } return; } if (wait && wait.id === e.pointerId) { const a = wait.a; wait = null; if (e.type === 'pointerup') pour(a.x, a.y); return; } }
  if (!act || (e && e.pointerId !== act.id)) return;
  // 연필로 그린 모양이 거의 닫혔으면 이어 줍니다. 그래야 물감이 새지 않아요.
  if (act.tool === 'pencil' && act.len > 260 && Math.hypot(act.start.x - act.last.x, act.start.y - act.last.y) < 55) seg(act.last, { ...act.start, w: act.last.w });
  const k = act; act = null; Sound.rubStop(); if (k.tap) {
    if (e?.type !== 'pointerup') return; const { x, y } = k.start, i = Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)));
    if (!pic.sketch || (raw[i * 4 + 3] > 60 && !bar[i])) return pour(x, y, true); act = k; seg(k.start, k.start); act = null; // 스케치북의 연필 선은 톡 누른 자리만 지웁니다
  }
  // 붓이 작은 칸에서 시작했거나 틈새 옆까지 칠했으면 그 작은 칸은 한 번에 채웁니다.
  if (k.mask && !pic.sketch) {
    const w = SIZES.brush[size], n = parseInt(color.slice(1), 16), ink = [n >> 16, n >> 8 & 255, n & 255, 255], all = k.home?.dots || [], some = all.filter((_, i) => i % Math.ceil(all.length / 40) === 0), most = some.filter((i) => { const q = dot(P, i); return q[3] > 60 && [0, 1, 2].every((c) => Math.abs(q[c] - ink[c]) < 100); }).length > some.length * .3, // 틈새 옆이거나, 주인을 이 색으로 꽤 칠했을 때 (붓 결은 조금 어둡거나 밝음)
      list = Gap.of(k.home).filter((g) => follows(g) && (most || g.pts.some((i) => { const q = dot(P, i); return q[3] > 60 && (alike(q, ink) || !alike(q, dot(bP, i))); }))); if (k.home?.px && k.home.r < w / 2) list.push(k.home); if (k.to && k.len < 24) list.push(k.to);
    for (const g of new Set(list)) { const b = region(g.x, g.y); if (!b || b.size * N > 12000) continue; copy(Q, M, b); Q.globalCompositeOperation = 'source-in'; Q.fillStyle = color; Q.fillRect(b.x, b.y, b.w, b.h); Q.globalCompositeOperation = 'source-over'; P.drawImage(Q.canvas, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); k.x0 = Math.min(k.x0, b.x); k.y0 = Math.min(k.y0, b.y); k.x1 = Math.max(k.x1, b.x + b.w); k.y1 = Math.max(k.y1, b.y + b.h); }
  }
  commit(box(k.x0, k.y0, k.x1, k.y1), k.tool !== 'brush'); if (e?.type === 'pointerup' && k.friend && k.len > 70) answer(k.friend);
};
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (e.target !== paper && !paper.contains(e.target)) up(e); });
paper.addEventListener('pointerdown', down); paper.addEventListener('pointermove', move); paper.addEventListener('pointerup', up); paper.addEventListener('pointercancel', up);
document.addEventListener('contextmenu', (e) => e.preventDefault());
$('studio').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

/* ---------- 도구와 물감 ---------- */
const TIP = { fill: '물감을 고르고, 칠하고 싶은 곳을 톡!', brush: '떼지 말고 쓱쓱 문질러 보세요!', pencil: '연필로 떠오르는 걸 그려 보세요!', erase: '실수해도 괜찮아! 항상 지우개가 있어!' };
const ui = () => {
  document.documentElement.style.setProperty('--c', color);
  const on = ['fill', 'brush', 'pencil'].slice(0, learned());
  if (tool !== 'erase' && !on.includes(tool)) tool = 'fill'; $('pal').setAttribute('aria-pressed', tool === 'erase'); if (!on.includes(last)) last = 'fill';
  $('tools').className = 'n' + on.length; $('tools').innerHTML = on.map((t) => `<button class="tool" data-t="${t}" aria-label="${tr(T[t][0])}" aria-pressed="${t === tool}">${T[t][1]}</button>`).join('');
  $('undo').disabled = !hist.length; $('redo').disabled = !fut.length; $('wipe').disabled = !Habit.mayWipe();
  const few = S.lv < 3; document.body.classList.toggle('few', few && !pic?.sketch); document.body.classList.toggle('one', on.length < 2);
  let h = ''; if (learned() > 1 && (!few || pic?.sketch)) { h = (few ? [] : S.lv > 2 ? [[.65, tr('아주 연하게')], [.35, tr('연하게')], [0, tr('그대로')], [-.22, tr('진하게')], [-.45, tr('아주 진하게')]] : [[.45, tr('연하게')], [0, tr('그대로')], [-.3, tr('진하게')]]).map(([a, n]) => { const c = a ? shade(base, a) : base; return `<button class="shade" data-s="${c}" aria-label="${n}" aria-pressed="${c === color}" style="background:${c}"></button>`; }).join('');
    if (tool !== 'fill') h += (h ? '<hr>' : '') + [6, 14, 25].map((d, i) => `<button data-z="${i}" aria-label="${tr('굵기')} ${i + 1}" aria-pressed="${i === size}"><svg class="stroke" viewBox="0 0 64 40" fill="none" stroke-linecap="round"><path d="M16 24 Q26 10 34 20 T49 17" stroke="#2a1a4a" stroke-width="${d + 5}"/><path d="M16 24 Q26 10 34 20 T49 17" stroke="${tool === 'erase' ? '#fff' : color}" stroke-width="${d}"/></svg></button>`).join('');
    if (S.lv > 2) h += `<hr><button data-p="1" aria-pressed="${soft}" aria-label="${tr('은은한 색')}">${ICON.soft}</button><button data-v="1" aria-pressed="${zoom.k > 1 || picking}" aria-label="${zoom.k > 1 ? tr('원래 크기') : tr('크게 보기')}">${zoom.k > 1 ? ICON.unzoom : ICON.zoom}</button>`; }
  if (potAt !== potKey()) { if (S.lv < 3 && !COLORS.some((x) => x[1] === base && TEN.includes(x[0]))) base = color = COLORS[0][1]; pots(); } $('redo').classList.toggle('off', !fut.length); $('wipe').classList.toggle('off', S.lv < 3 && !pic?.sketch); $('done').classList.toggle('wait', !work || (pic.sketch ? !work.acts : work.acts < (S.lv === 1 ? 2 : MIN_ACTS)));
  $('opts').innerHTML = h; $('opts').hidden = !h;
  for (const b of $('pots').children) b.setAttribute('aria-pressed', b.dataset.c === base);
};
// 고른 색 방울이 도구로 날아가 묻습니다.
const dip = (b) => {
  const t = document.querySelector('#tools [aria-pressed=true]'); if (calm || !t || !t.offsetParent || !t.animate) return;
  const p = b.getBoundingClientRect(), q = t.getBoundingClientRect(), d = document.createElement('i'); d.className = 'dip'; d.style.cssText = `left:${p.left + p.width / 2}px;top:${p.top + p.height * .3}px;background:${color}`; document.body.append(d);
  const x = q.left + q.width / 2 - p.left - p.width / 2, y = q.top + q.height / 2 - p.top - p.height * .3;
  d.animate([{ transform: 'scale(.5)' }, { transform: `translate(${x * .5}px,${y * .5 - 70}px) scale(1.15)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(.6)` }], { duration: 420, easing: 'ease-in-out' }).onfinish = () => d.remove();
  t.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'none' }], { duration: 320, delay: 360 });
};
// 칠하는 동안 손끝에 도구가 따라옵니다. 물감은 통을 기울여 붓습니다.
const HELD = { brush: [5, 54], pencil: [4, 56], erase: [35, 60] }; let heldOff = 0;
const held = (e, t) => {
  const h = $('held'); clearTimeout(heldOff); if (!e) { h.hidden = true; return; }
  if (t) { h.className = t; h.innerHTML = T[t][1]; h.hidden = false; } const [x, y] = HELD[act?.tool] || [30, 84]; h.style.transform = `translate(${e.clientX - x * 1.5}px,${e.clientY - y * 1.5}px)`;
  if (t === 'fill') heldOff = setTimeout(() => h.hidden = true, 620);
};
// 말 없는 길잡이: 손이 색을 고르고 칠하는 모습을 그대로 보여 줍니다. 화면을 만지면 바로 사라집니다.
const HAND = '<svg class="finger" viewBox="0 0 64 74" fill="#fff" stroke="#2a1a4a" stroke-width="4" stroke-linejoin="round"><path d="M20 44 V9 Q20 3 26 3 Q32 3 32 9 V31 Q37 26 42 31 Q47 28 51 33 Q58 32 58 40 V50 Q58 68 41 70 H33 Q24 70 19 62 L7 47 Q4 41 9 38 Q14 36 20 44Z"/><path d="M42 31 V40 M51 33 V41" fill="none"/></svg>';
let guideT = 0, guideRun = 0;
const unguide = () => { clearTimeout(guideT); guideRun++; $('guide').hidden = true; $('guide').innerHTML = ''; };
const guide = (wait) => {
  unguide(); if (calm || !work || !$('guide').animate) return; const run = guideRun;
  guideT = setTimeout(async () => {
    const g = $('guide'), on = () => run === guideRun && !$('studio').hidden && !document.querySelector('dialog[open]'); if (!on()) return;
    const k = easy() ? 'any' : tool, clear = (i) => raw && raw[i * 4 + 3] < 60, h = pic.hint && [Math.round(pic.hint[0] * 4 / 3), Math.round(pic.hint[1] * 4 / 3)];
    const open = spots.filter((p) => clear(p.mid)).sort((a, b) => b.length - a.length)[0], at = k === 'erase' ? null : h && clear(h[1] * W + h[0]) ? h : open ? [open.mid % W, Math.floor(open.mid / W)] : pic.sketch ? [W / 2, H / 2] : null; if (!at) return;
    const r = sheet.getBoundingClientRect(), x = r.left + at[0] / W * r.width, y = r.top + at[1] / H * r.height, c = k === 'any' ? '#ff8fc0' : color, pen = k === 'brush' || k === 'pencil';
    const pot = k === 'any' ? null : [...$('pots').children].find((b) => b.dataset.c === base), q = pot?.getBoundingClientRect(), from = q ? [q.left + q.width / 2, q.top + q.height * .35] : [x + 90, y + 120];
    g.innerHTML = (pen ? `<svg class="trail" viewBox="0 0 150 80"><path pathLength="1" d="M15 55 Q35 5 55 40 T95 40 T135 30" fill="none" stroke="${c}" stroke-width="${k === 'brush' ? 24 : 6}" stroke-linecap="round"/></svg>` : `<i class="blot" style="background:${c}"></i>`) + `<div class="hand">${pen ? T[k][1] : ''}${HAND}</div>`; g.hidden = false;
    const hand = g.lastChild, mark = g.firstChild; hand.classList.toggle('pen', pen); mark.style.left = x + 'px'; mark.style.top = y + 'px';
    const to = (a, b, z = 1) => `translate(${a}px,${b}px) scale(${z})`, path = [[-60, 15], [-40, -28], [-20, 0], [0, 12], [20, 0], [40, -20], [60, -10]];
    for (let n = 0; n < 3 && on(); n++) {
      const f = [{ transform: to(from[0], from[1] + 50), opacity: 0, offset: 0 }, { transform: to(...from), opacity: 1, offset: .14 }, { transform: to(...from, .84), opacity: 1, offset: .2 }, { transform: to(...from), opacity: 1, offset: .26 }];
      if (pen) path.forEach(([u, v], i) => f.push({ transform: to(x + u, y + v), opacity: 1, offset: .46 + i * .06 })); else f.push({ transform: to(x, y), opacity: 1, offset: .5 }, { transform: to(x, y, .84), opacity: 1, offset: .56 }, { transform: to(x, y), opacity: 1, offset: .62 }, { transform: to(x, y), opacity: 1, offset: .86 });
      f.push({ transform: to(x + (pen ? 60 : 0), y + 30), opacity: 0, offset: 1 });
      if (pot) pot.animate([{ transform: 'translateY(-9px) scale(1.07)' }, { transform: 'translateY(-16px) scale(1.2)' }, { transform: 'translateY(-9px) scale(1.07)' }], { duration: 420, delay: 560 });
      if (pen) { mark.firstChild.animate([{ strokeDashoffset: 1, offset: 0 }, { strokeDashoffset: 1, offset: .46 }, { strokeDashoffset: 0, offset: .82 }, { strokeDashoffset: 0, offset: 1 }], { duration: 3600 }); mark.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: .75, offset: .47 }, { opacity: .75, offset: .9 }, { opacity: 0 }], { duration: 3600 }); }
      else mark.animate([{ transform: 'scale(0)', opacity: .75, offset: 0 }, { transform: 'scale(0)', opacity: .75, offset: .56 }, { transform: 'scale(1)', opacity: .75, offset: .74 }, { transform: 'scale(1)', opacity: .75, offset: .88 }, { transform: 'scale(1)', opacity: 0, offset: 1 }], { duration: 3600 });
      await new Promise((ok) => { const a = hand.animate(f, { duration: 3600, easing: 'linear' }); a.onfinish = a.oncancel = ok; setTimeout(ok, 4200); });
    }
    if (run === guideRun) unguide();
  }, wait);
};
// 처음 쓰는 도구는 곧바로, 이미 아는 도구는 한참 가만히 있을 때만 보여 줍니다.
const coach = () => guide(S.know?.[easy() ? 'any' : tool] ? 12000 : 700);
$('studio').addEventListener('pointerdown', unguide, true);
const learn = (t) => { if (!S.know?.[t]) { S.know = { ...S.know, [t]: 1 }; keep(); } };
let soft = false;
// 고른 도구에 맞춰 색의 모양도 바뀝니다: 물감통, 팔레트의 물감, 색연필. 글 없이도 무엇으로 칠하는지 보입니다.
const POT = {
  fill: (c) => `<svg viewBox="0 0 76 78"><path class="j" d="M8 26 L13 68 Q38 80 63 68 L68 26Z" fill="#fff" stroke="#2a1a4a" stroke-width="3.5"/><path d="M15 40 Q38 50 61 40 L58 62 Q38 70 18 62Z" fill="${c}"/><ellipse class="r" cx="38" cy="24" rx="33" ry="16" fill="${c}" stroke-width="5"/><path d="M20 21 Q28 14 40 15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/></svg>`,
  brush: (c) => `<svg viewBox="0 0 76 78"><path class="r" d="M38 13 C54 9 70 21 69 39 C69 47 74 53 66 61 C57 70 47 64 38 68 C27 73 12 69 8 56 C4 45 8 38 10 31 C14 19 25 16 38 13Z" fill="${c}" stroke-width="5"/><path d="M21 34 Q26 24 38 23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/></svg>`,
  pencil: (c) => `<svg viewBox="0 0 76 78"><g stroke="#2a1a4a" stroke-width="4" stroke-linejoin="round"><path d="M17 78 V34 L38 3 L59 34 V78" fill="#ffe3c2"/><path d="M17 82 V36 Q24 29 31 36 Q38 29 45 36 Q52 29 59 36 V82Z" fill="${c}"/><path class="r" d="M30 15 L38 3 L46 15 Q38 19 30 15Z" fill="${c}"/></g><path d="M31 44 V78" stroke="#fff" stroke-width="5" opacity=".45"/></svg>`,
};
const TEN = '빨강 주황 노랑 초록 하늘 파랑 보라 분홍 갈색 검정'.split(' '); // 처음에는 또렷한 열 색만 (하양은 지우개가 대신합니다)
const potKey = () => (tool === 'erase' ? last : tool) + (S.lv < 3); let potKind = '', potAt = ''; const pots = () => { potAt = potKey(); potKind = tool === 'erase' ? last : tool; $('pots').className = 'pots k-' + potKind; $('pots').innerHTML = (soft ? SOFT : S.lv < 3 ? COLORS.filter((x) => TEN.includes(x[0])) : COLORS).map(([n, c]) => `<button class="pot" data-c="${c}" data-n="${n}" aria-label="${tr(n)}">${POT[potKind](c)}</button>`).join(''); };
pots();
$('pots').onclick = (e) => { const b = e.target.closest('.pot'); if (!b) return; settle(); base = color = b.dataset.c; if (tool === 'erase') tool = last; Sound.pop(noteOf(), 0); voice(b.dataset.n); ui(); dip(b); };
$('pal').innerHTML = T.erase[1] + `<span>${tr('지우개')}</span>`;
$('tools').onclick = $('pal').onclick = (e) => { const b = e.target.closest('.tool'); if (!b) return; settle(); if (tool !== 'erase') last = tool; tool = b.dataset.t; tone(440, .1, 560); say(tr(TIP[tool])); ui(); coach(); };
$('opts').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; settle(); if (b.dataset.s) color = b.dataset.s; else if (b.dataset.p) { soft = !soft; pots(); base = color = (soft ? SOFT : COLORS)[0][1]; if (tool === 'erase') tool = last; } else if (b.dataset.v) { if (zoom.k > 1) setZoom(1, 0, 0); else { picking = !picking; if (picking) say(tr('크게 볼 곳을 톡 눌러 주세요.')); } } else size = +b.dataset.z; tone(480, .08); ui(); };

/* ---------- 그림 저장 ---------- */
const blob = (c, type, q) => new Promise((r) => c.toBlob(r, type, q));
const paint = (c, w, h) => { const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (const l of [P, B, L]) x.drawImage(l.canvas, 0, 0, w, h); };
let timer = 0, saving = Promise.resolve();
const dirty = () => { clearTimeout(timer); timer = setTimeout(flush, 600); };
// 스케치북: 빈 종이는 남기지 않고, 그린 종이만 모아 둡니다.
const findPic = (id) => PICS.find((x) => x.id === id) || Mix.make(id) || (/^sk-\d+$/.test(id) ? { id, get name() { return Lang.now === 'en' ? `My picture ${id.slice(3)}` : `내 그림 ${id.slice(3)}`; }, sketch: 1, lv: 0, L: [], svg: '', ask: '하얀 종이에 마음대로 그려 보세요!' } : null);
const newPage = () => `sk-${S.sk + 1}`;
const empty = () => { for (const c of [bP, bB]) { const d = new Uint32Array(c.getImageData(0, 0, W, H).data.buffer); for (let i = 0; i < N; i++) if (d[i] >>> 24 > 8) return false; } return true; };
const flush = () => {
  clearTimeout(timer); if (!timer || !pic || !work) return saving; timer = 0;
  const id = pic.id;
  if (pic.sketch) { const on = S.pages.includes(id); if (empty()) { if (on) { S.pages = S.pages.filter((x) => x !== id); keep(); } return saving = saving.then(() => putWork(id, null)).catch(() => {}); } if (!on) { S.pages.push(id); S.sk = Math.max(S.sk, +id.slice(3)); keep(); } }
  const meta = { ...work, used: { ...work.used } }, th = document.createElement('canvas'); th.width = 600; th.height = 450; paint(th, 600, 450);
  const jobs = [blob(P.canvas, 'image/png'), blob(B.canvas, 'image/png')], thumb = th.toDataURL('image/jpeg', .85);
  return saving = Promise.all([saving, ...jobs]).then(([, p1, k1]) => putWork(id, { ...meta, p: p1, k: k1, thumb })).catch(() => {});
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { settle(); flush(); } });
addEventListener('pagehide', () => { settle(); flush(); });

/* ---------- 화면 이동 ---------- */
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const fromBlob = async (b) => { const u = URL.createObjectURL(b); try { return await load(u); } finally { URL.revokeObjectURL(u); } };
const fresh = () => ({ acts: 0, used: {}, counted: false });
const openPic = async (id) => {
  const t = ++token; if (!$('home').hidden) at = $('scroll').scrollTop; work = null; unguide(); held(); $('home').hidden = true; $('studio').hidden = false; scrollTo(0, 0);
  pic = findPic(id); document.body.classList.toggle('sketch', !!pic.sketch); React1.open(pic); cancelAnimationFrame(liveRaf); for (const c of [P, B, L, bP, bB, V]) c.clearRect(0, 0, W, H); hist = []; fut = []; Gap.close();
  Habit.visit(id);
  $('ring').hidden = true; $('left').innerHTML = ''; const cur = pic; await saving;
  const [img, w] = await Promise.all([load(uri(wrap(cur.svg, W, H))), getWork(id)]); if (t !== token) return;
  Q.clearRect(0, 0, W, H); Q.drawImage(img, 0, 0, W, H); const im = Q.getImageData(0, 0, W, H), d = im.data;
  for (let i = 0, k = 0; i < N; i++, k += 4) { const a = 255 - (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11); const v = Math.min(255, a * 1.12); d[k] = 29; d[k + 1] = 23; d[k + 2] = 51; d[k + 3] = v; lineBar[i] = v > 110 ? 1 : 0; }
  fit();
  L.putImageData(im, 0, 0); Q.clearRect(0, 0, W, H);
  if (w?.p) { try { const [a, b] = await Promise.all([fromBlob(w.p), fromBlob(w.k)]); if (t !== token) return; P.drawImage(a, 0, 0); B.drawImage(b, 0, 0); } catch {} }
  copy(bP, P, ALL); copy(bB, B, ALL); rebar(ALL); findSpots(); if (cur.sketch) Gap.close(); else Gap.open( /* 조각보의 세모는 일부러 나눈 조각이라 따로 칠합니다 */ lineBar, W, H, (x, y) => React1.who(x * .75, y * .75), cur.id === 'jogakbo' ? 0 : cur.small || SMALL); $('done').classList.remove('beat'); awake = {}; told = false; wake(true); full(true);
  work = w ? { acts: w.acts, used: { ...w.used }, counted: w.counted, pr: w.pr } : fresh();
  tool = cur.sketch ? 'brush' : cur.open && learned() > 2 ? 'pencil' : learned() === 1 ? 'fill' : tool === 'erase' ? 'fill' : tool; if (S.pend && !cur.sketch) { tool = S.pend; delete S.pend; keep(); }
  setZoom(1, 0, 0); picking = false; if (S.lv < 3 && soft) { soft = false; pots(); base = color = COLORS[0][1]; } say(easy() ? tr('아무 데나 톡! 눌러 보세요.') : tr(cur.ask) || tr(TIP[tool])); ui();
  if (!work.acts) coach();
};
// 그림에서 다른 그림으로 갈 때는 자리를 바꿔치기해서, 뒤로 한 번이면 늘 첫 화면입니다.
let pushed = false;
const go = (h) => {
  const now = location.hash.slice(1); if (now === h) return route();
  if (h && !now) { pushed = true; location.hash = h; } else if (!h && pushed) { pushed = false; history.back(); setTimeout(() => { if (location.hash.slice(1) === now) location.hash = ''; }, 400); } else if (h) location.replace('#' + h); else location.hash = '';
};
// 뒤로 가기는 화살표 하나뿐이고, 언제나 아까 보던 그림들로 돌아갑니다.
const back = () => go('');
const BACK = `<svg viewBox="0 0 100 72" stroke="#2a1a4a" stroke-width="5" stroke-linejoin="round" aria-hidden="true"><path d="M5 36 L43 5 V23 H94 V49 H43 V67Z" fill="#fff"/></svg>`; $('back').innerHTML = BACK;
const route = () => { const id = location.hash.replace(/^#pic-/, ''), x = findPic(id); for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (pic) { settle(); flush(); Habit.leave(pic.id, empty); } if (x && (!x.open || learned() > 2) && Habit.may(id)) openPic(id); else home(); };
addEventListener('hashchange', route);
const nextPic = (but) => { const s = Story.next(S.lv, (id) => mem[id]?.counted, but); if (s) return s; const ok = PICS.filter((x) => x.lv === S.lv && x.id !== but && (!x.open || learned() > 2)); const a = ok.find((x) => !mem[x.id]?.counted), b = Mix.next(S.lv, (id) => mem[id]?.counted, but); return (a && (!b || (S.won[S.lv] || 0) % 2 === 0) ? a : b) || ok[Math.floor(Math.random() * ok.length)]; }; // 손으로 그린 그림과 그림책의 그림을 번갈아
let at = 0; const home = async () => {
  const t = ++token; try { speechSynthesis.cancel(); } catch {}
  React1.stop(); $('studio').hidden = true; $('home').hidden = false; pic = work = null; document.body.classList.remove('sketch'); if (Habit.over()) Habit.draw(); await saving; await Promise.all([...PICS.map((x) => x.id), ...S.pages, ...await mixed()].map(getWork)); if (t !== token) return; draw(); $('scroll').scrollTop = at;
};
const mixed = async () => ((await store('readonly', (s) => s.getAllKeys())) || []).filter((k) => /^mx-/.test(k)); // 그림책에서 칠한 그림
const src = (x) => mem[x.id]?.thumb || uri(wrap(x.svg));
const TINT = ['#ffe3de', '#d9f1fd', '#fff0bd', '#e3f5cd', '#ece2fb', '#ffe2f0']; // 안 칠한 그림은 바탕만 옅게 물들여 눈에 띄게
const card = (x, i) => { const w = mem[x.id], pr = w?.counted ? 1 : w?.acts ? Math.max(.08, Math.min(.95, w.pr ?? .4)) : 0; return `<button class="card" data-id="${x.id}" aria-label="${tr(x.name)}"><span class="f" style="background:${TINT[i % 6]}"><img alt="" decoding="async" src="${w?.thumb || uri(wrap(x.svg, 1200, 900, 0))}">${w?.counted ? starI : ''}${pr && !x.sketch ? `<i class="pr"><b style="width:${pr * 100}%"></b></i>` : ''}</span></button>`; };
// 그림이 많아서 주제로 골라 봅니다. 주제를 안 고르면 조금씩만 보여 줍니다.
const THEMES = [['모두', ''], ['동물', 'bunny hero bus dream magic duck balloon butterfly owl snail chick elephant ladybug penguin lion pig frog puppy panda fox unicorn giraffe monkey koala hedgehog peacock'], ['바다', 'sea fish whale turtle boat crab jellyfish dolphin lighthouse seaturtle koi'], ['공룡', 'dino longneck tricera'], ['탈것', 'rocket bus car boat train firetruck helicopter hotair digger'], ['음식', 'icecream apple cupcake cake fruit'], ['집과 풍경', 'hanok mushroom castle lighthouse treehouse farm windmill ferris snowman xmas smile'], ['꽃과 무늬', 'mandala butterfly peony jogakbo snowflake heart sunflower peacock koi']];
// 주제 그림: 도안에서 한 친구만 꺼내 색을 입힙니다.
const tint = (id, box, fill, only) => art(box, PICS.find((x) => x.id === id).L.filter((l) => only.includes(l[0])).map((l) => l[3]).join(''), 16).replace('fill="#fff"', `fill="${fill}"`);
const KIND = [tint('chick', '170 40 860 840', '#ffd90f', ['jump']), tint('whale', '120 90 1080 740', '#5cc8f5', ['swimmer', 'bounce']).replace(/<path d="M-40 790[^>]*>/, ''), tint('longneck', '100 130 1080 740', '#9bd52b', ['nod']), tint('car', '160 250 910 620', '#ff7a6b', ['ride', 'wheel']), tint('cupcake', '230 10 740 870', '#ff9fcb', ['bounce']), tint('mushroom', '150 70 900 770', '#c39af0', ['bounce']), art('-72 -82 150 190', flower(0, 0, 1), 9).replace('fill="#fff"', 'fill="#ffa64d"')];
const part = (i, x, y, w) => KIND[i].replace('<svg', `<svg x="${x}" y="${y}" width="${w}" height="${w}"`); // 모두: 여러 친구가 한데 모인 그림
KIND.unshift(`<svg viewBox="0 0 120 120" aria-hidden="true">${part(0, 2, 0, 62)}${part(3, 52, 6, 66)}${part(1, 0, 58, 68)}${part(6, 66, 62, 54)}</svg>`);
const MINE = THEMES.length; $('tabMine').innerHTML = (art('0 0 120 120', '<rect x="10" y="16" width="100" height="88" rx="10" fill="#ffb02e"/><rect x="24" y="30" width="72" height="60" rx="4"/><path d="M60 82 C26 60 38 36 60 50 C82 36 94 60 60 82Z" fill="#ff5a4f"/>', 6)); // 내가 그린 그림
let theme = 0, turn = 0, shown = 0, list = []; const MORE = 12, CAP = 240;
// 위아래로 밀어 보는 그림 줄: 내 실력의 그림, 그림책, 다른 실력의 그림 차례. 다 칠한 그림은 '내 그림'으로 옮겨 가서 늘 새 그림이 먼저 나옵니다.
const listOf = () => {
  const t = theme === MINE ? 0 : theme, ids = THEMES[t][1].split(' '), fits = (x) => (!t || ids.includes(x.id)) && (!x.open || learned() > 2), fresh = (id) => !mem[id]?.counted;
  return [...new Set([...PICS.filter((x) => x.lv === S.lv && fits(x)).map((x) => x.id), ...Mix.list(S.lv, t ? THEMES[t][0] : ''), ...PICS.filter((x) => x.lv !== S.lv && fits(x)).map((x) => x.id)])].filter(fresh);
};
let begun = null; // 칠하던 그림은 맨 앞에 둡니다. 보는 동안 자리가 바뀌지 않게, 앱을 열 때와 그림책 단추를 누를 때만 다시 정합니다.
const started = () => begun || (begun = Object.keys(mem).filter((k) => !/^sk-/.test(k) && mem[k]?.acts && !mem[k].counted));
const mineOf = () => [...S.pages.slice().reverse(), ...Object.keys(mem).filter((k) => !/^sk-/.test(k) && mem[k]?.acts)];
const fill = (n = MORE) => { if (shown >= list.length) return; const a = list.slice(shown, shown + n); $('feed').insertAdjacentHTML('beforeend', a.map(findPic).filter(Boolean).map((x, i) => card(x, shown + i)).join('')); shown += a.length; };
const leaf = (keepOn) => {
  const n = keepOn ? Math.max(MORE, shown) : MORE; list = theme === MINE ? mineOf() : listOf(); if (!theme) { const f = started().filter((id) => !mem[id]?.counted); list = [...new Set([...f, ...list])]; } if (theme !== MINE && turn) { const k = turn * MORE % list.length; list = [...list.slice(k), ...list.slice(0, k)]; } list = list.slice(0, CAP);
  shown = 0; $('feed').innerHTML = ''; $('feed').classList.toggle('mine', theme === MINE); fill(n);
};
if (window.IntersectionObserver) new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) fill(); }, { root: $('scroll'), rootMargin: '900px' }).observe($('tail'));
$('scroll').addEventListener('scroll', () => { const q = $('scroll'); if (q.scrollHeight - q.scrollTop - q.clientHeight < 900) fill(); }, { passive: true });
const top0 = () => { at = 0; $('scroll').scrollTop = 0; };
// 그림책: 맨 위로. 이미 맨 위에 있으면 다른 그림을 꺼내 줍니다.
$('tabHome').onclick = () => { tone(520, .1, 660); if (!theme && $('scroll').scrollTop < 40) turn++; begun = null; theme = 0; draw(); top0(); };
$('tabMine').onclick = () => { tone(560, .1, 700); theme = MINE; draw(); top0(); };
const draw = () => {
  document.documentElement.style.setProperty('--c', '#e8333a');
$('logo').innerHTML = `<svg viewBox="-215 -240 430 650" fill="#fff" stroke="${K}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${roro(RORO, `<path d="M-110 170 C-190 180 -214 250 -196 300 C-184 330 -146 320 -146 290 C-146 260 -130 240 -100 230Z" fill="${RORO.trim}"/><path d="M110 160 C160 150 200 120 206 90 C214 60 176 50 162 78 C152 110 130 120 104 126Z" fill="${RORO.trim}"/>`)}</svg>`;
  document.body.className = `lv${S.lv}${S.big ? ' big' : ''}`;
  $('levels').innerHTML = LEVELS.map(([n, d], i) => `<button data-l="${i + 1}" aria-pressed="${S.lv === i + 1}"><img alt="" src="${src(PICS.find((x) => x.id === ['duck', 'bunny', 'hanok', 'mandala'][i]))}"><i>${`<b></b>`.repeat(i + 1)}</i><strong>${tr(n)}</strong></button>`).join('');
  $('chips').hidden = theme === MINE; $('tabHome').setAttribute('aria-pressed', theme !== MINE); $('tabMine').setAttribute('aria-pressed', theme === MINE);
  $('chips').innerHTML = THEMES.map(([n], i) => `<button data-i="${i}" aria-pressed="${i === theme}"><i>${KIND[i]}</i><span class="sr">${tr(n)}</span></button>`).join('');
  leaf(true);
  $('big').setAttribute('aria-pressed', S.big); $('big').textContent = S.big ? tr('보통 글씨로') : tr('큰 글씨로');
  Habit.draw();
};
$('home').addEventListener('click', (e) => { const b = e.target.closest('.card[data-id]'); if (!b) return; const x = findPic(b.dataset.id); tone(520, .12, 700); go('pic-' + x.id); });
$('sketchGo').onclick = () => { tone(520, .12, 700); go('pic-' + newPage()); };
$('chips').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; theme = +b.dataset.i; turn = 0; tone(480, .08); const x = $('chips').scrollLeft; draw(); top0(); $('chips').scrollLeft = x; };
$('back').onclick = () => { tone(440, .1, 330); back(); };
const setLevel = (n) => { S.lv = n; keep(); draw(); };
$('levels').onclick = (e) => { const b = e.target.closest('button'); if (b) setLevel(+b.dataset.l); };
// 영어가 기본. 단추에는 바꿀 수 있는 다른 말이 적혀 있습니다.
const setLang = () => { Lang.set(S.lang); document.title = tr('로로랑 색칠해'); $('lang').textContent = S.lang === 'en' ? '한국어' : 'English'; $('lang').lang = S.lang === 'en' ? 'ko' : 'en'; $('pal').lastChild.textContent = tr('지우개'); pots(); soundUI(); if ($('adult').open) adult(); };
$('lang').onclick = () => { S.lang = S.lang === 'en' ? 'ko' : 'en'; keep(); tone(520, .12, 700); setLang(); draw(); };
$('big').onclick = () => { S.big = !S.big; keep(); draw(); };

/* ---------- 완성과 새 도구 만나기 ---------- */
// 완성 창의 단추는 누르면 나올 그림을 그대로 보여 줍니다.
const WHITE = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#fff"/></svg>');
const face2 = (id, url, ic) => { const t = $(id).querySelector('span').textContent; $(id).innerHTML = `<i class="see"><img alt="" src="${url}">${ic}</i><span>${t}</span>`; };
let gift = null, dl = null, still = null, playNo = 0;
const confetti = () => { if (calm) return; for (let i = 0; i < 36; i++) { const b = document.createElement('i'); b.className = 'bit'; b.style.cssText = `left:${Math.random() * 100}%;background:${COLORS[i % 11][1]};animation-delay:${Math.random() * .8}s`; $('fin').append(b); setTimeout(() => b.remove(), 3600); } };
const nudge = (el) => { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); };
$('done').onclick = () => {
  if (!work) return; settle();
  const mine = pic.sketch; if (mine && empty()) { tone(300, .15, 380); nudge($('pots')); return say(tr('먼저 마음대로 그려 볼까요?')); }
  if (!mine && work.acts < (S.lv === 1 ? 2 : MIN_ACTS)) { tone(300, .15, 380); nudge($('pots')); return say(tr('조금만 더 칠해 볼까요?')); }
  gift = null;
  if (!work.counted && !mine) {
    S.won[S.lv] = (S.won[S.lv] || 0) + 1;
    if (S.lv !== 2) work.counted = true;
    else if (S.stage === 1) { work.counted = true; if (++S.c1 >= NEED) { S.stage = 2; gift = 'brush'; } }
    else if (S.stage === 2) { work.counted = true; if (work.used.brush && ++S.c2 >= NEED) { S.stage = 3; gift = 'pencil'; } }
    else work.counted = true;
    keep(); dirty();
  }
  flush(); still = document.createElement('canvas'); still.width = 1200; still.height = 900; paint(still, 1200, 900); $('shot').getContext('2d').drawImage(still, 0, 0);
  // 저장을 먼저 끝내고 움직입니다. 움직임이 바쁘면 브라우저가 저장을 몇 초씩 미뤄서, 그때 닫으면 칠한 것이 사라집니다.
  const cur = pic, run = ++playNo;
  if (!calm) Promise.race([saving, new Promise((ok) => setTimeout(ok, 5000))]).then(() => run === playNo && pic === cur && $('fin').open && Play.start($('shot'), pic, P.canvas, B.canvas, still, awake, (asleep) => { if (!$('fin').open) return Play.stop(); cheer(); confetti(); if (asleep) $('finP').textContent = tr('하얀 친구들은 아직 자고 있어요. 칠해 주면 깨어나요!'); })).catch(() => {});
  $('finT').textContent = mine ? tr('내 그림이 살아났어요!') : pic.open ? tr('상상이 살아났어요!') : tr('그림이 살아났어요!');
  $('finP').className = 'sr'; $('finP').textContent = mine ? tr('세상에 하나뿐인 그림이에요.') : pic.open ? tr('버니 혼자서는 못 그릴 그림이에요.') : S.lv === 2 && S.stage === 2 && !gift && !work.used.brush ? tr('다음엔 붓으로도 칠해 볼까요?') : tr('이 색은 당신만 고를 수 있어요.');
  label('more', mine ? tr('더 그릴래요') : tr('더 칠할래요')); label('again', mine ? tr('새 종이에 그릴래요') : tr('새로 칠할래요')); $('go').hidden = !!mine; $('fin').classList.toggle('solo', !!mine); const ups = mine ? [] : upNext(); $('go').innerHTML = ups.map(card).join(''); face2('again', mine ? WHITE : uri(wrap(pic.svg)), ''); face2('more', still.toDataURL('image/jpeg', .7), T.brush[1]);
  $('up').hidden = !(!mine && S.lv < 4 && !gift && learned() >= (S.lv === 2 ? 3 : 0) && S.won[S.lv] >= 3); if (!$('up').hidden) { label('up', Lang.now === 'en' ? `Try “${tr(LEVELS[S.lv][0])}” next?` : `이제 “${LEVELS[S.lv][0]}” 해 볼까요?`); face2('up', src(PICS.find((x) => x.id === ['bunny', 'hanok', 'mandala'][S.lv - 1])), ICON.up); }
  Habit.end(pic.id); if (!$('fin').classList.contains('bye')) { $('next').querySelector('svg').outerHTML = BACK; label('next', tr('뒤로')); $('fin').classList.remove('last'); } else { $('fin').classList.add('last'); } $('fin').showModal(); voice($('finT').textContent);
};
$('shot').onclick = () => $('more').click();
$('more').onclick = () => { $('fin').close(); if (gift) meet(true); };
$('up').onclick = () => { $('fin').close(); S.lv++; keep(); go(''); };
$('go').onclick = (e) => { const b = e.target.closest('.card'); if (!b) return; tone(520, .12, 700); $('fin').close(); gift ? meet(false) : go('pic-' + b.dataset.id); };
// 이어질 그림 셋: 차례의 다음 그림, 그리고 지금 보던 주제에서 아직 안 칠한 두 장
const upNext = () => { const a = nextPic(pic.id), rest = listOf().filter((id) => id !== pic.id && id !== a?.id && !mem[id]?.acts); return [a, ...rest.slice(0, 40).sort(() => Math.random() - .5).slice(0, 2).map(findPic)].filter(Boolean); };
$('next').onclick = () => { $('fin').close(); gift ? meet(false) : back(); };
let stay = false;
const meet = (s) => {
  stay = s; const k = gift; gift = null; S.pend = k; keep();
  $('newT').textContent = k === 'brush' ? tr('붓을 만났어요!') : tr('연필을 만났어요!');
  $('newP').textContent = k === 'brush' ? tr('이제 쓱쓱 문질러서 칠할 수 있어요. 선 밖으로 나가지 않으니 마음껏 칠하세요.') : tr('이제 직접 그릴 수 있어요. 버니가 그리다 멈춘 그림을 완성해 주세요!');
  const d = 'M60 150 C110 40 180 40 220 110 S340 190 400 70';
  $('demo').innerHTML = `<path class="dash" pathLength="1" d="${d}" fill="none" stroke="${k === 'brush' ? '#ff8fc0' : '#2a1a4a'}" stroke-width="${k === 'brush' ? 34 : 9}" stroke-linecap="round"/><g class="move"><g transform="translate(-8 -100) scale(1.8)">${T[k][1].replace('<svg', '<svg width="60" height="60"')}</g></g>`;
  $('new').showModal(); cheer(); voice($('newT').textContent + ' ' + $('newP').textContent);
};
$('newOk').onclick = () => { $('new').close(); const k = S.pend; if (stay) { tool = k; delete S.pend; keep(); say(tr(TIP[tool])); ui(); coach(); } else go('pic-' + (k === 'pencil' ? 'dream' : nextPic().id)); };
$('fin').addEventListener('close', () => Play.stop());
$('fin').addEventListener('cancel', (e) => { e.preventDefault(); $('more').click(); });
$('new').addEventListener('cancel', (e) => { e.preventDefault(); $('newOk').click(); });
window.appBack = () => { const d = document.querySelector('dialog[open]'); if (d) { d.dispatchEvent(new Event('cancel', { cancelable: true })) && d.close(); return true; } if (!$('studio').hidden) { back(); return true; } return false; };
// 자리만 있는 단추를 누르면 준비 중이라고 알려 줍니다.
let toastT;
const toast = (t) => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 2200); };
const soon = (name) => { const t = Lang.now === 'en' ? `${tr(name)}: coming soon!` : `${name}, 곧 만나요! 아직 준비 중이에요.`; if ($('fin').open) { $('finP').textContent = t; $('finP').classList.remove('sr'); } else if (!$('studio').hidden) say(t); else toast(t); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-soon]'); if (b && !READY[b.dataset.k]) soon(b.dataset.soon); });
const useDl = async () => { try { dl = await window.claude?.use?.('downloads'); } catch {} };
if (READY.photo) useDl();
$('save').onclick = async () => { if (!READY.photo) return; try { const b = await blob(still, 'image/png'); await dl.save({ filename: `${tr(pic.name)}.png`, data: b }); $('finP').textContent = tr('사진으로 저장했어요!'); } catch { $('finP').textContent = tr('저장하지 않았어요. 다시 눌러도 돼요.'); } };

$('wipe').onclick = () => { settle(); $('askP').textContent = pic.sketch ? tr('이 종이에 그린 그림이 모두 지워져요.') : tr('지금까지 칠한 색이 모두 지워져요.'); const th = document.createElement('canvas'); th.width = 480; th.height = 360; paint(th, 480, 360); $('askPic').src = th.toDataURL('image/jpeg', .85); $('ask').showModal(); voice(tr('처음부터 다시 할까요?')); };
$('askNo').insertAdjacentHTML('beforeend', `<b class="yes">${ICON.check}</b>`); $('askYes').insertAdjacentHTML('beforeend', `<b>${$('wipe').innerHTML}</b>`);
$('askNo').onclick = () => $('ask').close();
const blank = () => { if (!work) return; settle(); Habit.again(pic.id); P.clearRect(0, 0, W, H); B.clearRect(0, 0, W, H); commit(ALL, true); work = fresh(); dirty(); say(easy() ? tr('아무 데나 톡! 눌러 보세요.') : tr(pic.ask) || tr(TIP[tool])); };
$('askYes').onclick = () => { $('ask').close(); blank(); };
$('again').onclick = () => { $('fin').close(); if (pic.sketch) return go('pic-' + newPage()); $('wipe').click(); };
$('ask').addEventListener('close', () => { if (gift) meet(true); }); // 새 도구는 어느 쪽을 골라도 만납니다.

/* ---------- 어른용 ---------- */
$('toGate').onclick = () => { const a = 6 + Math.floor(Math.random() * 4), b = 5 + Math.floor(Math.random() * 4), r = a + b; $('sum').textContent = `${a} + ${b} = ?`; $('ans').innerHTML = [r - 1, r, r + 2].sort(() => Math.random() - .5).map((v) => `<button class="pill" data-v="${v}">${v}</button>`).join(''); $('ans').onclick = (e) => { const v = e.target.dataset.v; if (!v) return; $('gate').close(); if (+v === r) { adult(); $('adult').showModal(); } }; $('gate').showModal(); };
$('gateNo').onclick = () => $('gate').close();
const adult = () => { $('seg').innerHTML = [tr('물감'), tr('붓'), tr('연필')].map((n, i) => `<button data-n="${i + 1}" aria-pressed="${S.stage === i + 1}">${n}</button>`).join(''); };
$('seg').onclick = (e) => { const n = +e.target.dataset.n; if (!n) return; S.lv = 2; S.stage = n; if (n < 2) S.c1 = 0; if (n < 3) S.c2 = 0; delete S.pend; keep(); adult(); draw(); };
$('adultOk').onclick = () => $('adult').close();

// 오래된 태블릿에서도 종이가 4:3을 지키도록 크기를 직접 잽니다.
const fit = () => { const h = $('paper').parentNode, w = Math.min(h.clientWidth, h.clientHeight * 4 / 3); if (w > 0) { $('paper').style.width = w + 'px'; $('paper').style.height = w * .75 + 'px'; } };
if (window.ResizeObserver) new ResizeObserver(fit).observe($('paper').parentNode); else { addEventListener('resize', fit); $('studio').addEventListener('click', () => setTimeout(fit)); }
mixed().then((a) => a.forEach(getWork)); // 바로 그림으로 들어와도 칠한 그림을 압니다
Habit.init({ go: (id) => go('pic-' + id), draw: () => draw(), src: (id) => src(findPic(id)), name: (id) => tr(findPic(id).name), brush: T.brush[1], pr: (id) => mem[id]?.pr ?? .4 });
$('mute').before(document.querySelector('.pagesLeft'));
setLang(); draw(); route();
}
