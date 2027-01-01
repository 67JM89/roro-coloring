// 한 번 열면 모든 파일을 저장해 두어 인터넷 없이도 열립니다. 새로 올린 내용은 다음에 열 때 보입니다.
const VERSION = 'roro-0cd7772493d6', FILES = ["./", "style.css", "mix.css", "habit.css", "lang.js", "art.js", "art2.js", "story.js", "mix.js", "mix-play.js", "mix-make.js", "mix-index.js", "mix-book.js", "sound.js", "react.js", "gap.js", "live.js", "play.js", "voices.js", "music.js", "habit.js", "app.js", "web.js", "web.css", "manifest.webmanifest", "Jua-Regular.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('roro-') && n !== VERSION).map((n) => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
