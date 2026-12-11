// 인터넷이 되면 항상 최신 화면, 필드에서 전파가 약하면 3초 뒤 저장해 둔 화면.
// cache:'no-cache' = 브라우저가 들고 있는 옛 사본(깃허브는 10분 보관)을 쓰지 말고 서버에 확인하라는 뜻.
const CACHE = "golfcard2";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))));
  self.skipWaiting();
});
// 주의: 같은 주소(keige74-jpg.github.io)에 영어·일본어 앱도 있음 → 내 캐시(golfcard*)만 지울 것
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("golfcard") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const net = fetch(e.request.url, {cache: "no-cache"}).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; });
    const r = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 3000))]); // ponytail: 3초 넘으면 저장본
    if (r) return r;
    return (await c.match(e.request, {ignoreSearch: true})) || (await c.match("./index.html")) || net;
  })());
});
