/* Service worker mínimo da vitrine do Caracol Lab: mantém os ativos do widget
   do Gasparzinho disponíveis offline. Só intercepta os caminhos da lista
   (network-first com fallback de cache); qualquer outra requisição passa
   direto para a rede, então o restante do site nunca fica preso em cache. */
var CACHE = 'gasparzinho-v1';
var PRECACHE = [
  '/assets/img/gasparzinho-fantasma-branco.svg',
  '/assets/css/gasparzinho.css',
  '/assets/js/gasparzinho-widget.js'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE).then(function(cache) {
      return cache.addAll(PRECACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function(event) {
  var url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (PRECACHE.indexOf(url.pathname) === -1) return;
  event.respondWith(
    fetch(event.request).then(function(response) {
      var copy = response.clone();
      event.waitUntil(
        caches.open(CACHE).then(function(cache) {
          return cache.put(event.request, copy);
        })
      );
      return response;
    }).catch(function() {
      return caches.match(event.request);
    })
  );
});