// 온라인이면 항상 새 파일을 받고, 인터넷이 없을 때만 저장해 둔 파일을 씁니다.
// (파일을 고쳐 올릴 때 버전 번호를 바꾸지 않아도 새 버전이 보입니다)
const PREFIX = "nihongo-journey-";
const CACHE = PREFIX + "v1";
const FILES = [
  "./", "./manifest.json",
  "./css/styles.css", "./css/vocabHub.css",
  "./js/mascot.js", "./js/curriculum.js", "./js/strokes.js", "./js/writing.js", "./js/learning.js", "./js/app.js",
  "./js/vocabHub.js", "./js/vocabManager.js", "./js/vocabStatsAndUi.js", "./js/vocabStudyEngine.js"
];
const ICONS = ["./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.addAll(FILES.map(url => new Request(url, { cache: "reload" })));
    await Promise.allSettled(ICONS.map(url => cache.add(url))); // 아이콘이 없어도 설치는 진행
  }).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  // 같은 github.io 주소를 쓰는 다른 사이트의 저장소는 건드리지 않는다
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch {
      const saved = await cache.match(request, { ignoreSearch: true })
        || (request.mode === "navigate" ? await cache.match("./") : null);
      return saved || Response.error();
    }
  })());
});
