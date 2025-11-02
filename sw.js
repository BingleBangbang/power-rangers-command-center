self.addEventListener('install', function(e){ e.waitUntil(caches.open('prcc-v4').then(function(cache){ return cache.addAll(['.','/','/index.html']); })); self.skipWaiting(); });
self.addEventListener('fetch', function(e){ e.respondWith(caches.match(e.request).then(function(r){ return r || fetch(e.request); })); });
