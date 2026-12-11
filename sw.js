// 필드(산속·전파 약함)에서도 바로 열리게: 저장해 둔 화면을 즉시 보여주고, 인터넷이 되면 뒤에서 새 버전을 받아둠.
// ponytail: stale-while-revalidate — 앱을 고친 뒤엔 "두 번째 실행"부터 새 화면이 나옴.
const CACHE = "golfcard";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => {
    const net = fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; });
    return hit ? (net.catch(() => {}), hit) : net.catch(() => c.match("./index.html"));
  })));
});
