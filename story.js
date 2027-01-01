// 글 없는 자연 이야기. 네 장이 한 편이고 series(이야기)와 step(1~4)으로 이어집니다. 쓰는 법은 art.js와 같습니다.
// 애벌레 꼬물이가 그림마다 한 번씩 숨어 있습니다.
{
const ink = (x, y, a, b = a) => el(x, y, a, b, `fill="${K}"`);
const turned = (n, body, off = 0) => Array.from({ length: n }, (_, k) => `<g transform="rotate(${((k + off) * 360 / n).toFixed(2)})">${body}</g>`).join('');
const merged = (s) => s + `<g stroke="none">${s}</g>`; // 겹친 꽃잎을 한 칸으로
const hill = (y, h = 60) => ['still', 0, 0, p(`M-20 ${y} Q300 ${y - h} 620 ${y} T1240 ${y} V920 H-20Z`)];
const leaf = (x, y, r, s = 1) => at(x, y, p('M0 0 C30 -60 110 -70 170 -20 C120 40 40 40 0 0Z') + line('M14 -4 Q80 -22 140 -18'), s, r);
const worm = (x, y, s = .8, r = 0) => ['wobble', x, y, at(x, y, [150, 112, 74, 36].map((a, i) => el(a, i % 2 ? -14 : 0, 34)).join('') + el(-10, -14, 48) + eye(-26, -20, .5) + eye(8, -20, .5) + line('M-20 8 q11 11 22 0') + line('M-30 -58 q-8 -26 -22 -28') + line('M8 -60 q6 -26 20 -28'), s, r)];
const bee = (x, y, s = 1, side = 1, pollen = 0) => ['float', x, y, at(x, y, `<g transform="scale(${side} 1)">` + part('flap', .5, 1, el(-10, -96, 48, 68, 'transform="rotate(-18 -10 -96)"') + el(56, -90, 42, 60, 'transform="rotate(20 56 -90)"')) + el(10, 0, 130, 84) +
  p('M0 -84 C34 -40 34 40 0 84 L44 81 C76 40 76 -40 44 -81Z', `fill="${K}"`) + p('M88 -67 C106 -30 106 30 88 67 C118 50 140 26 140 0 C140 -26 118 -50 88 -67Z', `fill="${K}"`) + eye(-62, -10, .8) + line('M-46 32 q-14 14 -32 6') + line('M-70 -66 q-20 -50 -54 -52') + line('M-40 -76 q-4 -50 -34 -72') + ink(-126, -118, 10) + ink(-76, -150, 10) + (pollen ? el(-22, 84, 30) + el(34, 92, 30) : '') + '</g>', s)];
const robo = (x, y, s) => ['nod', x, y + 392 * s, at(x, y, roro({}, part('wave', 1, 0, p('M-110 170 C-190 180 -220 250 -200 300 C-186 330 -146 320 -146 290 C-146 260 -130 240 -100 230Z')) + part('wave', 0, 0, p('M110 170 C190 180 220 250 200 300 C186 330 146 320 146 290 C146 260 130 240 100 230Z'))), s)];
const pal = (t, x, y, s, mood = 'smile') => ['jump', x, y + 330 * s, at(x, y, part('wave', 1, 0, p('M-96 160 C-160 170 -176 230 -160 262 C-146 284 -116 272 -112 246Z')) + part('wave', 0, 0, p('M96 160 C160 170 176 230 160 262 C146 284 116 272 112 246Z')) + p('M-92 100 C-150 170 -150 300 -80 330 H80 C150 300 150 170 92 100Z') + el(0, 232, 60, 68) + head(t, mood), s)];
const acorn = (x, y, s = 1, r = 0) => at(x, y, line('M0 -50 V-76') + p('M-44 -14 C-46 50 -12 66 0 80 C12 66 46 50 44 -14Z') + p('M-58 -10 C-60 -66 60 -66 58 -10Z'), s, r);
const squirrel = (x, y, s, side, hold = '', up = 0) => ['jump', x, y + 330 * s, at(x, y, `<g transform="scale(${side} 1)">` + part('wiggle', 0, 1, p('M70 322 C230 350 300 250 286 120 C330 90 330 -60 236 -84 C150 -104 110 -20 150 30 C176 62 222 44 216 6 C240 60 190 90 160 130 C140 170 120 190 84 200Z')) + '</g>' + p('M-92 100 C-140 170 -140 300 -76 330 H76 C140 300 140 170 92 100Z') + el(0, 232, 58, 70) +
  flip(part('perk', .5, 1, p('M-128 -66 C-156 -130 -150 -180 -122 -196 C-84 -190 -62 -150 -62 -112Z'))) + el(0, 0, 166, 138) + cheeks + eyes(70, up ? -22 : -6) + ink(0, 30, 18, 12) + p('M-17 62 H17 V88 Q0 96 -17 88Z') + line('M-40 52 Q-20 74 0 60 Q20 74 40 52') + hold, s)];
const blinkPal = (x, y, s, dx = 74, dy = -8) => ({ jump: [[x - dx * s, y + dy * s, s], [x + dx * s, y + dy * s, s]] });
const PAW = flip(p('M-104 150 C-150 180 -110 232 -50 214 C-34 196 -50 168 -104 150Z'));

// 1. 사과꽃과 꿀벌
const BR = ['still', 0, 0, p('M400 264 C410 330 400 380 384 440 L416 446 C440 380 450 320 440 264Z') + p('M854 228 C860 290 880 340 908 400 L940 388 C916 330 900 280 896 228Z') + p('M-20 250 C200 210 420 260 640 220 C860 180 1040 230 1230 170 V250 C1040 300 860 250 660 290 C440 330 200 280 -20 330Z') + leaf(200, 240, -60) + leaf(640, 220, -50) + leaf(1060, 208, -76, .9) + leaf(80, 308, 62, .9) + leaf(690, 284, 56, .85)];
const blossom = (x, y, s) => ['sway', x, y - 110 * s, at(x, y, merged([0, 1, 2, 3, 4].map((i) => `<ellipse cx="0" cy="-58" rx="42" ry="48" transform="rotate(${i * 72})"/>`).join('')) + el(0, 0, 34), s)];
const apple = (x, y, s) => ['sway', x, y - 130 * s, at(x, y, line('M0 -84 Q-4 -116 8 -140') + p('M0 -84 C-50 -120 -130 -96 -130 0 C-130 90 -60 140 0 118 C60 140 130 90 130 0 C130 -96 50 -120 0 -84Z'), s)];
const petal = (x, y, r) => ['float', x, y, at(x, y, p('M0 20 C-50 -10 -40 -70 0 -76 C40 -70 50 -10 0 20Z'), 1, r)];
const W1 = worm(930, 200, .8, -5);

// 2. 도토리와 다람쥐: 늘 같은 언덕, 같은 땅속
const soil = ['still', 0, 0, p('M-20 590 Q600 540 1220 590 V920 H-20Z')];
const nest = ['still', 0, 0, p('M470 580 C450 700 480 820 600 830 C720 820 750 700 730 580Z')];
const oakTop = 'M300 420 C160 430 110 300 210 240 C170 110 320 30 430 90 C490 -10 690 -10 750 80 C870 20 1020 110 980 230 C1090 280 1050 430 900 420 C850 500 720 490 680 440 C640 490 540 490 500 440 C450 500 340 490 300 420Z';
const flake = (x, y, s = 1) => ['twinkle', x, y, at(x, y, merged(turned(3, `<rect x="-15" y="-52" width="30" height="104" rx="15"/>`)), s)];

// 3. 민들레와 바람
const stem = (x, y, y2) => line(`M${x} ${y} Q${x - 24} ${(y + y2) / 2} ${x} ${y2}`);
const dleaf = (x, y, s = 1) => at(x, y, flip(p('M0 0 C-60 -20 -70 -70 -130 -50 C-130 -90 -190 -90 -230 -70 C-200 -10 -90 30 0 0Z')), s);
const dand = (x, y, y2, s = 1) => ['sway', x, y2, stem(x, y, y2) + dleaf(x, y2, s * .9) + at(x, y, (() => { let d = ''; for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, q = i % 2 ? 108 : 142; d += (i ? 'L' : 'M') + (q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1); } return p(d + 'Z'); })() + el(0, 0, 76) + el(0, 0, 36), s)];
const fan = 'M0 -40 C-40 -60 -66 -96 -60 -128 Q-30 -112 0 -132 Q30 -112 60 -128 C66 -96 40 -60 0 -40Z';
const seed = (x, y, s, r) => ['float', x, y, at(x, y, line('M0 -40 V56') + p(fan) + ink(0, 68, 10, 20), s, r)];
const puff = (x, y, y2, keep, s = 1) => ['sway', x, y2, stem(x, y, y2) + dleaf(x, y2, .9) + at(x, y, keep.map((k) => `<g transform="rotate(${k * 36})">${line('M0 -40 V-96')}${p('M0 -90 C-30 -110 -58 -140 -52 -184 Q-26 -166 0 -190 Q26 -166 52 -184 C58 -140 30 -110 0 -90Z')}</g>`).join('') + el(0, 0, 46), s)];
const wind = (x, y, s = 1) => ['drift', x, y, at(x, y, line('M-180 0 H60 C130 0 130 -84 66 -84 C26 -84 20 -40 52 -34') + line('M-120 52 H130 C196 52 190 128 136 124') , s)];

// 4. 해바라기와 해: 오른쪽이 동쪽
const sunf = (x, y, y2, s, dir, big) => { const w = big ? 26 : 18, n = big ? 14 : 10;
  return ['sway', x, y2, p(`M${x - w} ${y2} C${x - w - 10} ${(y + y2) / 2} ${x - w} ${y + 40} ${x - w} ${y} H${x + w} C${x + w} ${y + 40} ${x + w - 10} ${(y + y2) / 2} ${x + w} ${y2}Z`) + leaf(x + w - 4, y2 - 110 * s, -24, 1.05 * s) + `<g transform="translate(${2 * x} 0) scale(-1 1)">${leaf(x + w - 4, y2 - 190 * s, -24, 1.05 * s)}</g>` +
    `<g transform="translate(${x + dir * 14 * s} ${y}) rotate(${dir * 14}) scale(${.8 * s} ${s})" stroke-width="${9 / s}">${turned(n, p(`M0 -84 C${big ? 46 : 54} -130 40 -186 0 -214 C-40 -186 ${big ? -46 : -54} -130 0 -84Z`))}${el(dir * 16, 0, 112)}${eye(dir * 46 - 36, -14, .72)}${eye(dir * 46 + 36, -14, .72)}${line(`M${dir * 46 - 24} 38 q24 24 48 0`)}</g>`]; };
const lowSun = (x) => sn(x, 470, 92);

const S = [
  ['blossom', ['사과꽃에 온 꿀벌', 'A Bee Visits'], ['꽃가루 배달', 'Pollen Delivery'], ['꽃잎이 진 자리', 'Petals Fall Down'], ['빨간 사과가 주렁주렁', 'Apples for Everyone'], [
    [{}, [hill(820), BR, blossom(250, 340, .8), blossom(924, 430, 1.1), blossom(400, 480, 1.5), bee(630, 590, 1.2), W1]],
    [{}, [hill(820), BR, blossom(250, 340, .8), blossom(400, 480, 1.1), blossom(924, 450, 1.5), ['still', 0, 0, line('M250 690 q70 90 150 20 q50 -60 110 -50')], bee(690, 620, 1.2, -1, 1), W1]],
    [{}, [hill(820), BR, apple(244, 385, .5), apple(400, 520, .62), apple(926, 470, .62), petal(160, 620, 30), petal(300, 740, -40), petal(600, 560, 60), petal(760, 700, 10), petal(1070, 640, -20), petal(540, 800, 90), W1]],
    [{ blink: { nod: [[622, 510, .62], [699, 510, .62]] } }, [hill(820), BR, apple(244, 410, .7), apple(392, 560, 1), apple(926, 500, 1), robo(660, 560, .7), bee(1070, 740, .7), W1]]]],
  ['acorn', ['도토리를 묻는 다람쥐', 'Hide the Acorn'], ['눈 아래 잠든 도토리', 'Under the Snow'], ['쏘옥, 새싹', 'Up Comes a Sprout'], ['커다란 참나무', 'The Big Oak Tree'], [
    [{ blink: blinkPal(310, 250, .95, 70, -6) }, [cl(980, 130, .9), soil, nest, ['bounce', 600, 800, acorn(600, 720, 1.15)], squirrel(310, 250, .95, -1, acorn(0, 190, .85) + PAW), leafFall(820, 300, 20), leafFall(960, 430, -50), leafFall(720, 130, 70), worm(900, 690, .85)]],
    [{ blink: blinkPal(900, 255, .9, 70, -6) }, [cl(260, 130, .9), flake(480, 130), flake(110, 330, .9), flake(330, 360, 1.1), flake(620, 320, .9), flake(1120, 130, .9), soil, nest, ['breathe', 600, 800, acorn(600, 730, 1.15)], squirrel(900, 255, .9, 1), ['still', 0, 0, p('M-20 560 C100 510 220 570 340 540 C460 500 560 560 680 540 C800 510 920 560 1040 540 C1120 520 1180 540 1220 550 V620 C1100 650 1000 600 880 630 C760 660 660 600 540 630 C420 660 320 600 200 630 C100 650 40 620 -20 630Z')], worm(180, 760, .85)]],
    [{ blink: blinkPal(290, 260, .9, 70, -22) }, [sn(1060, 140, 70), soil, nest, ['sway', 600, 660, p('M590 680 C596 600 580 500 592 400 H612 C604 500 620 600 614 680Z') + leaf(604, 420, -42, 1.1) + `<g transform="translate(1204 0) scale(-1 1)">${leaf(604, 420, -42, 1.1)}</g>` + line('M600 790 C610 830 580 850 596 890') + line('M606 800 Q640 830 650 860') + line('M594 800 Q560 820 548 850')], ['bounce', 600, 800, acorn(602, 730, 1.05)], squirrel(290, 260, .9, -1, '', 1), fl(900, 480, 1), fl(1080, 490, .85), worm(870, 740, .85)]],
    [{ blink: blinkPal(250, 520, .72, 70, -6) }, [hill(810), ['sway', 600, 850, p('M490 860 C550 740 540 560 520 400 H680 C660 560 650 740 710 860Z') + p(oakTop)], ['sway', 400, 250, acorn(400, 320, .95)], ['sway', 600, 150, acorn(600, 220, .95)], ['sway', 800, 250, acorn(800, 320, .95)], squirrel(250, 520, .72, -1, acorn(0, 190, .85) + PAW), robo(960, 560, .68), worm(540, 410, .7)]]]],
  ['dandelion', ['노란 민들레', 'Yellow Dandelion'], ['하얀 솜털 공', 'Fluffy White Ball'], ['바람 타고 훨훨', 'Fly Away, Seeds'], ['멀리서 핀 새 꽃', 'New Flowers Far Away'], [
    [{ blink: blinkPal(320, 430, .95) }, [sn(1080, 130, 66), hill(790), dand(800, 400, 800, 1.35), pal('bunny', 320, 430, .95), worm(1000, 850, .8)]],
    [{ blink: blinkPal(300, 430, .95) }, [hill(790), puff(800, 340, 800, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 1.25), pal('bunny', 300, 430, .95), worm(1000, 850, .8)]],
    [{ blink: blinkPal(230, 470, .85) }, [hill(790), wind(300, 110), puff(600, 480, 800, [4, 5, 6, 7], 1.1), seed(660, 210, 1.05, 30), seed(800, 350, 1.05, 50), seed(880, 160, .95, 24), seed(1060, 270, 1, 44), seed(850, 600, 1, 64), seed(1060, 500, 1, 36), pal('bunny', 230, 470, .85, 'laugh'), worm(900, 850, .8)]],
    [{ blink: blinkPal(270, 470, .85) }, [sn(130, 120, 60), seed(560, 180, 1, 20), seed(790, 180, 1, 36), hill(790), dand(570, 540, 820, .8), dand(1040, 480, 820, .85), dand(820, 430, 840, 1), pal('bunny', 270, 470, .85), worm(90, 860, .7)]]]],
  ['sunflower4', ['아침 해를 보는 해바라기', 'Good Morning, Sun'], ['저녁 해를 보는 해바라기', 'Good Evening, Sun'], ['다 자란 해바라기', 'All Grown Up'], ['따뜻한 꽃에 모인 꿀벌', 'Warm Flower, Happy Bees'], [
    [{ blink: blinkPal(260, 480, .85) }, [cl(300, 130, .9), lowSun(1035), hill(700, 50), sunf(660, 380, 860, .95, 1, 0), pal('bear', 260, 480, .85), worm(860, 830, .8)]],
    [{ blink: blinkPal(960, 480, .85) }, [cl(930, 130, .9), lowSun(165), hill(700, 50), sunf(560, 380, 860, .95, -1, 0), pal('bear', 960, 480, .85), worm(150, 830, .8)]],
    [{ blink: blinkPal(960, 500, .8) }, [lowSun(165), cl(1000, 120, .8), hill(700, 50), sunf(560, 290, 870, 1.25, 1, 1), pal('bear', 960, 500, .8), worm(150, 830, .8)]],
    [{}, [lowSun(1035), hill(700, 50), sunf(560, 290, 870, 1.25, 1, 1), bee(900, 200, .95), bee(200, 430, .85, -1), bee(900, 740, .85), worm(150, 830, .8)]]]],
];
function leafFall(x, y, r) { return ['float', x, y, at(x, y, p('M0 70 C-60 60 -50 20 -70 0 C-40 -14 -60 -50 -30 -56 C-20 -90 20 -90 30 -56 C60 -50 40 -14 70 0 C50 20 60 60 0 70Z') + line('M0 -40 V104'), .9, r)]; }
// 이야기 사이사이에 다른 그림이 오도록 기존 그림 뒤에 한 편씩 끼웁니다.
const AFTER = { blossom: 'dino', acorn: 'sea', dandelion: 'bus', sunflower4: 'lion' }, CALL = { blossom: 'beep', acorn: 'squeak' };
for (const [series, ...r] of S) {
  const made = r[4].map(([o, L], i) => { const [name, en] = r[i]; EN[name] = en; return { id: `${series}-${i + 1}`, series, step: i + 1, name, lv: 2, ...(CALL[series] ? { call: CALL[series] } : {}), ...(series === 'acorn' && i === 1 ? {} : { amb: 'garden' }), ...o, L, svg: L.map((l) => l[3]).join('') }; });
  PICS.splice(PICS.findIndex((x) => x.id === AFTER[series]) + 1, 0, ...made);
}
}
// 방금 칠한 이야기의 다음 장, 없으면 칠하다 만 이야기(어제 것도)의 다음 장을 돌려줍니다.
const Story = { next(lv, done, now) {
  const at = (x, n) => PICS.find((y) => y.series === x.series && y.step === n), cur = PICS.find((x) => x.id === now), b = cur?.series && at(cur, cur.step + 1);
  if (b && !done(b.id)) return b;
  return PICS.find((x) => x.series && x.lv === lv && x.step > 1 && x.id !== now && !done(x.id) && done(at(x, x.step - 1).id));
} };
