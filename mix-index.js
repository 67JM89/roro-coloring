// 그림 번호 → 그림. 목록(BOOKS)은 mix-book.js에 실력별로 들어 있습니다.
{
const { H, O, PLAY, TWO, MAKE, rng } = Mix;
const VOICE = { cat: 'meow', lion: 'roar', tiger: 'roar', bear: 'roar', dragon: 'roar', dino: 'roar', dog: 'woof', fox: 'woof', pig: 'oink', elephant: 'toot', mouse: 'squeak', hamster: 'squeak', squirrel: 'squeak', hedgehog: 'squeak', bunny: 'squeak', monkey: 'monkey', frog: 'ribbit', chick: 'peep', penguin: 'penguin', owl: 'hoot', duck: 'quack', roro: 'beep', whale: 'whale', bee: 'buzz', bird: 'tweet' };
const ob = (k) => ({ ko: O[k][0], en: O[k][1] });
const kinds = (k) => /^(strawberry|pear|banana|carrot|melon|grapes|cherry|cone|popsicle|lolly|candy|donut|cupcake|slice|pizza|cookie|bread|cheese|honey|apple|corn|pumpkin)$/.test(k) ? '음식' : /^(fish|shell|whale|octopus|boat)$/.test(k) ? '바다' : /^(pot|tulip|sunflower|leaf|mushroom|cactus|butterfly|ladybug|bee)$/.test(k) ? '꽃' : /^rocket$/.test(k) ? '탈것' : '';
// 이름, 주제, 실력만 먼저 알아냅니다(그리지 않음). d를 부르면 그때 그립니다.
const meta = (id) => {
  const [, kind, arg = '', seed] = id.split('-'), R = rng(id); let d, ko, en, th, lv, who;
  if (PLAY[kind] && H[arg]) { const P = PLAY[kind], h = H[arg]; d = () => P.f(h, R); ko = `${h.ko}의 ${P.ko}`; en = `${h.en}'s ${P.en}`; th = P.th + ' 동물' + (/^(dino|dragon)$/.test(arg) ? ' 공룡' : ''); lv = P.lv; who = arg; }
  else if (kind === 'big' && O[arg]) { d = () => Mix.big(arg, R); ({ ko, en } = ob(arg)); th = kinds(arg); lv = 1; who = arg; }
  else if (kind === 'hold') { const [a, k] = arg.split('.'); if (!H[a] || !O[k]) return null; d = () => Mix.hold(H[a], k, R); ko = `${H[a].ko}의 ${O[k][0]}`; en = `${H[a].en}'s ${O[k][1]}`; th = '동물 ' + kinds(k); lv = 2; who = a; }
  else if (/^n[1-6]$/.test(kind) && O[arg]) { const n = +kind[1]; d = () => Mix.count(n, arg); ko = `${O[arg][0]} ${n}개`; en = `${n} × ${O[arg][1]}`; th = '글자 ' + kinds(arg); lv = n < 3 ? 1 : 2; }
  else if (/^abc[A-Z]$/.test(kind)) { const k = Mix.ALIAS[arg] || arg, q = H[k] || (O[k] && [0, O[k][1]]); if (!q || !Mix.BY[kind[3]]) return null; d = () => Mix.abc(kind[3], arg, R); const w = arg[0].toUpperCase() === kind[3] && arg !== 'melon' ? (k === arg && O[k] ? O[k][1] : arg[0].toUpperCase() + arg.slice(1)) : 'Watermelon'; ko = `${kind[3]} ${w}`; en = `${kind[3]} is for ${w}`; th = '글자'; lv = 1; who = k; }
  else if (TWO[kind.slice(1)] && kind[0] === '2') { const T = TWO[kind.slice(1)], [a, b] = arg.split('.'); if (!H[a] || !H[b]) return null; d = () => T[3](H[a], H[b], R); ko = `${H[a].ko}, ${H[b].ko}: ${T[0]}`; en = `${H[a].en} & ${H[b].en}: ${T[1]}`; th = T[2] + ' 동물'; lv = 3; who = a; }
  else if (MAKE[kind]) { const M = MAKE[kind]; d = () => M.f(R); ({ ko, en, th, lv } = M); }
  else return null;
  return { ko, en, th, lv, who, d };
};
const build = (id) => {
  const q = meta(id); if (!q) return null; const { ko, en, th, lv, who } = q, d = q.d();
  return { id, ko, en, get name() { return Lang.now === 'en' ? en : ko; }, mix: 1, th: th.split(' '), lv, L: d.L, blink: d.blink || {}, svg: d.L.map((l) => l[3]).join(''), call: d.call || VOICE[who] || (d.blink && Object.keys(d.blink).length ? 'giggle' : undefined), amb: /바다/.test(th) ? 'sea' : /밤/.test(th) ? 'night' : /꽃/.test(th) ? 'garden' : undefined, ...(lv === 4 ? { small: 700 } : {}) };
};
const cache = new Map();
Mix.make = (id) => { if (!/^mx-/.test(id)) return null; if (cache.has(id)) return cache.get(id); let x = null; try { x = build(id); } catch {} cache.set(id, x); if (cache.size > 120) cache.delete(cache.keys().next().value); return x; };
Mix.kinds = kinds;
const THEME = { '집과 풍경': ['집'], '꽃과 무늬': ['꽃', '무늬'] }, lists = {};
// 실력에 맞는 그림부터, 주제를 고르면 그 주제만
Mix.list = (lv, theme) => lists[lv + theme] || (lists[lv + theme] = theme ? [lv, ...[1, 2, 3, 4].filter((n) => n !== lv)].flatMap((n) => Mix.BOOKS[n]).filter((id) => { const t = meta(id).th.split(' '); return (THEME[theme] || [theme]).some((k) => t.includes(k)); }) : Mix.BOOKS[lv]);
Mix.next = (lv, done, now) => { const id = Mix.BOOKS[lv].find((x) => x !== now && !done(x)); return id ? Mix.make(id) : null; };
// 첫 화면의 그림책: 한 쪽에 여덟 장. 세 쪽마다 앞 네 장은 이어지는 이야기 한 편입니다.
const PER = 8, tales = (lv) => [...new Set(PICS.filter((x) => x.series && x.lv === lv).map((x) => x.series))].map((s) => PICS.filter((x) => x.series === s).sort((a, b) => a.step - b.step).slice(0, 4));
Mix.page = (lv, theme, n) => {
  const all = Mix.list(lv, theme), T = theme ? [] : tales(lv), pages = Math.max(1, Math.ceil((all.length + T.length * 4) / PER)); n = (n % pages + pages) % pages;
  const before = (k) => Math.min(T.length, Math.ceil(k / 3)), tale = n % 3 === 0 ? T[n / 3] : null, at = n * PER - before(n) * 4;
  return { n, pages, list: [...(tale || []), ...all.slice(at, at + PER - (tale ? 4 : 0)).map(Mix.make)] };
};
}
