/* خدمة العمل دون إنترنت — عيادة د خالد نبيل */
/* الإصدار 4: أُضيف قسم «التاريخ المرضي» إلى ملف المريض (اختياري، ولا يمسّ المبالغ).
   رقم كاش جديد حتى تصل التحديثات إلى الهواتف المثبّتة، ولا تتغيّر مفاتيح التخزين ولا بيانات المرضى القدامى.
   هذا الملف يمسح كاش هذا التطبيق فقط (المبدوء بـ khaled-clinic-)
   ولا يمسّ كاش أي تطبيق آخر على نفس النطاق. */
var CACHE = 'khaled-clinic-v4';
var PREFIX = 'khaled-clinic-';
var ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  /* كل ملف على حدة: لو غاب أيقونة أو ملف، لا يفشل تثبيت النسخة الجديدة ولا يبقى الهاتف على نسخة قديمة */
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () { return null; });
      }));
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf(PREFIX) === 0 && k !== CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      caches.match('./index.html').then(function (r) { return r || fetch(req); })
        .catch(function () { return caches.match('./index.html'); })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function (r) {
      if (r) return r;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return caches.match('./index.html'); });
    })
  );
});
