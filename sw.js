const CACHE_NAME = 'spanish-workstation-a39-20261214-211754';
const CORE_PRECACHE = [
  './',
  './index.html',
  './spanish-learning-system.html',
  './manifest.json',
  './assets/ui_v18.css',
  './data/v18_ui_theme.js',
  './data/v19_aula_curriculum.js',
  './data/v19_path_engine.js',
  './data/v19_xijing_portal.js',
  './data/v20_unified_system.js',
  './data/v20_game_hall.js',
  './data/v20_oral_studio.js',
  './data/v21_unified_atlas.js',
  './data/v21_unified_memory.js',
  './data/v22_adaptive_placement.js',
  './data/v14_antiai_timer.js',
  './data/v10_rank_and_loop.js',
  './data/v20_atlas_20domains.json',
  './data/v21_word_img_map.json',
  './data/v19_pillars_A1.json',
  './data/v19_pillars_A2.json',
  './data/v19_a1_unit_bank.json',
  './games/xijing_a1.html'
];

const CRITICAL_PRECACHE = [
  './',
  './index.html',
  './spanish-learning-system.html',
  './manifest.json',
  './assets/ui_v18.css',
  './data/v19_xijing_portal.js',
  './games/xijing_a1.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Atomic guarantee: keep old cache untouched unless ALL critical a37 assets cache cleanly!
      await Promise.all(CRITICAL_PRECACHE.map((url) => cache.add(url)));
      const optional = CORE_PRECACHE.filter((u) => !CRITICAL_PRECACHE.includes(u));
      await Promise.allSettled(optional.map((url) => cache.add(url)));
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const isImmutableMedia = /\.(webp|png|jpg|jpeg|svg|woff2?)$/i.test(url.pathname);
  if (isImmutableMedia) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => cached || fetch(req).then((res) => {
        if (res && res.status === 200) {
          const cp = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, cp));
        }
        return res;
      }))
    );
    return;
  }

  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.status === 200) {
        const cp = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, cp));
      }
      return res;
    }).catch(() =>
      caches.match(req).then((cached) =>
        cached || caches.match(req, { ignoreSearch: true }).then((c2) => c2 || caches.match('./index.html'))
      )
    )
  );
});
