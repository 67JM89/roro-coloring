// 웹사이트에서만 쓰는 코드: 인터넷 없이 열기, 그림 오래 보관하기, 홈 화면에 추가 안내.
(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then((r) => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
  }
  try { navigator.storage?.persist?.().catch(() => {}); } catch {}

  // 아이패드가 무음 모드여도 소리가 나게 합니다(음소거는 앱 안의 단추로).
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch {} }
  else if (apple) { // 오래된 iPadOS: 소리 없는 음원을 함께 틀면 무음 모드의 영향을 받지 않습니다.
    const n = 8000, v = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    const a = new Audio(URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }))); a.loop = true; a.setAttribute('playsinline', '');
    const play = () => { if (a.paused && !document.hidden) a.play().catch(() => {}); };
    for (const t of ['touchend', 'click']) addEventListener(t, play, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); });
  }

  // 사파리 탭과 홈 화면 아이콘은 그림을 따로 저장하므로, 칠하기 전에 아이콘부터 만들게 합니다.
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  let closed = false; try { closed = sessionStorage.getItem('roro-hint') === '1'; } catch {}
  if (!ios || installed || closed) return;
  const TEXT = {
    en: ['Add to Home Screen first!', 'Tap Share, then "Add to Home Screen", and open the app from its icon. Pictures colored here do not move to the icon.', 'Close'],
    ko: ['먼저 홈 화면에 추가해 주세요!', '공유 버튼을 누르고 "홈 화면에 추가"를 고른 뒤, 생긴 아이콘으로 열어 주세요. 여기서 칠한 그림은 아이콘 쪽으로 옮겨지지 않아요.', '닫기'],
  };
  const box = document.createElement('aside'), h = document.createElement('b'), p = document.createElement('p'), x = document.createElement('button');
  box.id = 'a2hs'; x.className = 'pill'; box.append(h, p, x);
  const fill = () => { const t = TEXT[document.getElementById('lang').lang === 'en' ? 'ko' : 'en']; [h.textContent, p.textContent, x.textContent] = t; };
  fill(); document.getElementById('lang').addEventListener('click', fill);
  x.onclick = () => { box.remove(); try { sessionStorage.setItem('roro-hint', '1'); } catch {} };
  document.getElementById('home').prepend(box);
})();
