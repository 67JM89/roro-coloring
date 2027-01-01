// 하루 그림 수: 정한 만큼만 새 그림을 열고, 다 칠하면 버니와 함께 잠듭니다. 어른이 설정에서 바꿉니다.
// 시작한 그림은 끝까지 칠할 수 있습니다. 시간으로 끊지 않고, 미리 경고하지 않고, 연속 출석이나 보상도 두지 않습니다.
Object.assign(EN, { '다 했어요!': 'All Done!', '내일 또 만나요!': 'See you tomorrow!', '오늘의 그림': "Today's pictures", '하루 그림 수': 'Pictures a day', '제한 없음': 'No limit', '설정': 'Settings', '오늘 한 장 더': 'One more today' });
const Habit = (() => {
  const BASE = 3, MAX = 5, KEY = 'roro-habit', $ = (id) => document.getElementById(id);
  // n: 하루 장수(0은 제한 없음), more: 어른이 오늘만 더 준 장수, got: 오늘 시작한 그림 [{ id, done, fin }] (fin: 한 번이라도 완성함)
  let H = { n: BASE, day: '', more: 0, got: [] }, app = null, now = null, sung = false;
  try { H = { ...H, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
  if (!Array.isArray(H.got)) H.got = [];
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} };
  const today = () => { const d = new Date(Date.now() - 4 * 36e5); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); }; // 새 하루는 새벽 4시에
  const roll = () => { const t = today(); if (H.day !== t) { H.day = t; H.more = 0; H.got = []; now = null; sung = false; keep(); } };
  const left = () => { roll(); return H.n ? Math.max(0, H.n + H.more - H.got.length) : Infinity; };
  const open = (id) => H.got.find((g) => g.id === id && !g.done);
  const may = (id) => left() > 0 || !!open(id);
  const over = () => left() === 0;                            // 오늘 새로 열 그림이 없음
  const asleep = () => over() && H.got.every((g) => g.done);  // 시작한 그림도 모두 완성함
  const visit = (id) => { roll(); now = open(id) || null; };
  // 처음 색이 닿을 때 한 장으로 셉니다. 열어 보기만 한 그림은 세지 않습니다.
  const start = (id) => { roll(); if (!now || now.id !== id) { now = open(id); if (!now) H.got.push(now = { id, done: false }); } else if (!now.done) return; now.done = false; keep(); };
  const again = (id) => { if (now?.fin && left() > 0) { now.done = true; H.got.push(now = { id, done: false }); keep(); } }; // 완성한 그림을 새로 칠하면 새 한 장
  // 칠한 것을 모두 지우고 나가면 그 한 장은 쓰지 않은 것으로 돌려줍니다.
  const leave = (id, blank) => { const g = open(id); if (g && !g.fin && blank()) { H.got = H.got.filter((x) => x !== g); now = null; keep(); } };
  const mayWipe = () => !now?.fin || left() > 0;

  /* ---------- 그림 ---------- */
  const svg = (box, body, w) => `<svg viewBox="${box}" fill="#fff" stroke="#2a1a4a" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
  const MOON = svg('0 0 60 60', '<path d="M38 7 A24 24 0 1 0 53 40 A20 20 0 0 1 38 7Z" fill="#ffd02e"/>', 4);
  const GEAR = svg('-30 -30 60 60', [0, 45, 90, 135].map((a) => `<path d="M0 -23 V23" stroke-width="12" transform="rotate(${a})"/>`).join('') + '<circle r="16" fill="#2a1a4a"/><circle r="7" stroke="none"/>', 4);
  const STAR = svg('-60 -60 120 120', star(0, 0, 50).replace('/>', ' fill="#ffd02e"/>'), 9);
  const PAGE = (on) => svg('0 0 40 32', `<rect x="3" y="3" width="34" height="26" rx="6" fill="${on ? '#fff' : 'none'}"/>${on ? '<path d="M10 22 Q16 8 21 17 T31 11" fill="none" stroke="#ff5a4f" stroke-width="4"/>' : ''}`, 3.5);
  const shut = roro({ ...RORO, nap: 1 });
  const NIGHT = `<svg viewBox="-330 -300 660 700" fill="#fff" stroke="${K}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M215 -270 A82 82 0 1 0 290 -150 A68 68 0 0 1 215 -270Z" fill="#ffd02e"/><g class="nap">${shut}</g><g fill="none" stroke="#fff" stroke-width="13"><path class="z" d="M-250 -60 h44 l-44 50 h44"/><path class="z" d="M-300 -170 h58 l-58 66 h58"/></g></svg>`;

  const DAY = `<svg viewBox="-215 -240 430 650" fill="#fff" stroke="${K}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${roro(RORO)}</svg>`; // 아직 칠하던 그림이 있으면 깨어 기다립니다

  const PEEK = DAY.replace('-215 -240 430 650', '-215 -245 430 410'), PAWS = `<svg class="paws" viewBox="-215 -45 430 90" fill="#fff" stroke="${K}" stroke-width="9" stroke-linecap="round" aria-hidden="true">${[-92, 92].map((x) => `<ellipse cx="${x}" cy="0" rx="40" ry="32"/><path d="M${x - 13} 30 v-15 M${x + 13} 30 v-15"/>`).join('')}</svg>`; // 칠하던 그림 위로 빼꼼
  const WAVE = DAY.replace(roro(RORO), roro(RORO, '1')).replace('-215 -240 430 650', '-330 -300 660 700'); // 손 흔들며 인사

  /* ---------- 화면 ---------- */
  const night = document.createElement('section'), pages = document.createElement('div'), show = document.createElement('dialog');
  night.id = 'night'; night.hidden = true; pages.className = 'pagesLeft'; pages.hidden = true; show.id = 'show'; document.body.append(show);
  show.innerHTML = '<button><img alt=""></button>'; show.onclick = () => show.close();
  night.onclick = (e) => { if (e.target.closest('[data-gear]')) return $('toGate').click(); const b = e.target.closest('[data-id]'); if (!b) return; if (open(b.dataset.id)) { Sound.tone(520, .12, 700); return app.go(b.dataset.id); } look(b.querySelector('img').src); };
  // 오늘 장수를 다 쓴 뒤 '내 그림'에서 누른 그림은 크게 보기만 합니다.
  const look = (src) => { Sound.tone(392, .5, 392, .08); show.querySelector('img').src = src; show.showModal(); };
  const lull = () => [659, 587, 523, 392, 440, 523].forEach((f, i) => Sound.tone(f, 1, f, .07, i * .42));
  let hush = 0, bye = 0, nod = 0; // bye: 이때까지 깨어서 인사하고, 그다음 잠듭니다
  const draw = () => {
    if (!app) return; const rest = over(), sleep = asleep();
    document.body.classList.toggle('rested', sleep); document.body.classList.toggle('waiting', rest && !sleep); document.body.classList.toggle('inMine', $('feed').classList.contains('mine'));
    (sleep ? $('home') : $('scroll')).prepend(night); // 칠하던 그림이 남았으면 첫 화면은 그대로 두고 그 그림만 크게 보여 줍니다
    document.body.classList.toggle('slept', sleep); night.hidden = !rest; night.classList.toggle('sleep', sleep);
    pages.hidden = rest || !H.n; const all = H.n + H.more;
    if (!pages.hidden) { pages.innerHTML = Array.from({ length: all }, (_, i) => PAGE(i >= H.got.length)).join(''); pages.setAttribute('role', 'img'); pages.setAttribute('aria-label', `${tr('오늘의 그림')} ${H.got.length}/${all}`); }
    if (!sleep) bye = 0; else if (!bye && !$('home').hidden) { bye = Date.now() + 6000; clearTimeout(nod); nod = setTimeout(() => { const s = night.querySelector('.bed>svg'); if (s && asleep()) s.outerHTML = NIGHT; }, 6000); }
    if (rest) { const seen = new Set(), list = H.got.slice().sort((a, b) => a.done - b.done).filter((g) => !seen.has(g.id) && seen.add(g.id)); // 칠하던 그림을 앞에
      if (!sleep) { const todo = list.filter((g) => !g.done), old = list.filter((g) => g.done); night.innerHTML = `<div class="todo n${Math.min(3, todo.length)}">${todo.map((g, i) => `<button data-id="${g.id}" aria-label="${app.name(g.id)}">${i ? '' : PEEK}<span class="box">${i ? '' : PAWS}<span class="pic"><img alt="" src="${app.src(g.id)}"><i class="pr"><b style="width:${Math.max(8, Math.min(95, app.pr(g.id) * 100))}%"></b></i></span><i class="dab">${app.brush}</i></span></button>`).join('')}</div>${old.length ? `<div class="mine">${old.map((g) => `<button data-id="${g.id}" aria-label="${app.name(g.id)}"><img alt="" src="${app.src(g.id)}">${STAR}</button>`).join('')}</div>` : ''}`; }
      else night.innerHTML = `<div class="bed">${Date.now() < bye ? WAVE : NIGHT}<h1 class="bubble"><b>${tr('다 했어요!')}</b><span>${tr('내일 또 만나요!')}</span></h1></div><div class="mine">${list.map((g) => `<button data-id="${g.id}" class="${g.done ? '' : 'on'}" aria-label="${app.name(g.id)}"><img alt="" src="${app.src(g.id)}">${g.done ? '' : app.brush}</button>`).join('')}</div><button class="ic" data-gear="1" aria-label="${tr('설정')}">${GEAR}</button>`; }
    const band = typeof Music !== 'undefined'; if (band && !(sleep && sung)) { clearTimeout(hush); Music.mood(sleep ? 'lullaby' : null); if (sleep) hush = setTimeout(() => Music.mood('quiet'), 84e3); } // 다 놀면 자장가를 한 번 들려주고 조용해집니다
    if (sleep && !sung && !$('home').hidden) { sung = true; if (!band || !Music.state().on) lull(); }
    settings();
  };
  // 완성 창이 열리기 직전에 부릅니다. 마지막 그림이면 다음으로 이끄는 단추를 치우고 집 대신 달을 보여 줍니다.
  let homeIcon = '';
  const end = (id) => {
    roll(); if (!now || now.id !== id) now = open(id); if (now) { now.done = now.fin = true; keep(); }
    $('fin').classList.toggle('bye', asleep()); const stop = over(), b = $('next'), old = b.querySelector('svg'); homeIcon = homeIcon || old.outerHTML;
    for (const k of ['go', 'again', 'up']) if (stop) $(k).hidden = true; else if (k === 'again') $(k).hidden = false;
    old.outerHTML = asleep() ? MOON : homeIcon; b.querySelector('span').textContent = asleep() ? tr('내일 또 만나요!') : tr('처음으로');
  };

  /* ---------- 어른용 설정 ---------- */
  const set = document.createElement('div'); set.id = 'habitSet';
  const settings = () => { set.innerHTML = `<div class="seg" role="group" aria-label="${tr('하루 그림 수')}"><i>${PAGE(true)}</i>${[1, 2, 3, 4, MAX, 0].map((n) => `<button data-n="${n}" aria-pressed="${H.n === n}" aria-label="${n || tr('제한 없음')}">${n || '∞'}</button>`).join('')}</div>${H.n ? `<button class="pill soft" data-more="1" aria-label="${tr('오늘 한 장 더')}">${PAGE(true)}<span>+1</span></button>` : ''}`; };
  set.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; roll(); if (b.dataset.more) H.more = Math.max(H.more, H.got.length - H.n) + 1; else { H.n = +b.dataset.n; H.more = 0; } keep(); Sound.tone(520, .12, 700); app.draw(); };
  const init = (a) => { app = a; $('home').addEventListener('click', (e) => { const b = e.target.closest('#feed .card[data-id]'); if (b && !may(b.dataset.id)) { e.stopPropagation(); look(b.querySelector('img').src); } }, true); $('home').prepend(night); ($('home').querySelector('.hero .txt') || $('home')).append(pages); const r = $('adult').querySelector('.row'); r ? r.after(set) : $('adult').append(set); };
  // 밤새 켜 둔 화면도 다음 날 다시 열면 새로 시작합니다.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && app && !$('home').hidden) app.draw(); });
  return { init, may, visit, start, leave, again, mayWipe, end, draw, over };
})();
