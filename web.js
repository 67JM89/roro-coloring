// 웹사이트에서만 쓰는 코드: 인터넷 없이 열기, 그림 오래 보관하기, 무음 모드에서도 소리 내기.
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
})();
