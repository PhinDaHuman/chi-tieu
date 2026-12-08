// Service worker: trang khởi động + app mở ngay từ bộ nhớ máy, không chờ mạng.
// Trả bản đã lưu trước, đồng thời tải bản mới về để lần mở sau dùng (bản mới có hiệu lực từ lần mở thứ hai).
// Không đụng tới yêu cầu gửi Google (script.google.com): dữ liệu do app tự đồng bộ.
var KHO = 'chi-tieu-trang';
var TEP = ['./', './index.html', './app.html', './ban.js', './manifest.webmanifest', './icon-180.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(KHO).then(function (c) { return c.addAll(TEP); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var khoa = new Request(u.origin + u.pathname);   // bỏ ?nhanh=1, ?thu=1… khi tra bộ nhớ
  e.respondWith(caches.open(KHO).then(function (c) {
    return c.match(khoa).then(function (cu) {
      var moi = fetch(e.request, { cache: 'no-cache' }).then(function (r) {
        if (r.ok && r.type === 'basic') c.put(khoa, r.clone());
        return r;
      });
      if (cu) { e.waitUntil(moi.catch(function () {})); return cu; }
      return moi;
    });
  }));
});
