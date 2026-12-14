const CACHE_NAME = 'spanish-workstation-a39slim-20261214-212857';
const ASSET_CACHE = 'spanish-xijing-assets-v1';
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
  './games/xijing_a1.html',
  './games/xijing_assets/manifest.json'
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

async function warmXijingAssetsInBackground() {
  try {
    const res = await fetch('./games/xijing_assets/manifest.json', { cache: 'no-cache' });
    if (!res || !res.ok) return;
    const mf = await res.json();
    const list = Array.isArray(mf && mf.assets) ? mf.assets : [];
    if (!list.length) return;
    const cache = await caches.open(ASSET_CACHE);
    const keepSet = new Set();
    for (let i = 0; i < list.length; i++) {
      keepSet.add(new URL('./games/' + list[i].replace(/^\.\//, ''), self.registration.scope).href);
    }
    // Prune obsolete hashed xijing_assets no longer in manifest
    const existingKeys = await cache.keys();
    for (const k of existingKeys) {
      if (k.url.includes('/games/xijing_assets/') && !keepSet.has(k.url)) {
        await cache.delete(k);
      }
    }
    // Cache missing assets gently in small batches of 4 so iOS Safari SW never spikes RAM
    const missing = [];
    for (const rel of list) {
      const absUrl = new URL('./games/' + rel.replace(/^\.\//, ''), self.registration.scope).href;
      const hit = await cache.match(absUrl);
      if (!hit) missing.push(absUrl);
    }
    for (let i = 0; i < missing.length; i += 4) {
      const batch = missing.slice(i, i + 4);
      await Promise.allSettled(batch.map(async (u) => {
        const r = await fetch(u);
        if (r && r.status === 200) await cache.put(u, r);
      }));
    }
  } catch (_) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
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
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== ASSET_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim()).then(() => {
      // Kick off gentle non-blocking offline asset warm-up without delaying activation
      warmXijingAssetsInBackground();
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // 1. Immutable content-hashed game assets (.meshbin / .webp / .mp3) & media: Cache-First in persistent ASSET_CACHE
  const isXijingAsset = url.pathname.includes('/games/xijing_assets/') && !url.pathname.endsWith('manifest.json');
  const isImmutableMedia = isXijingAsset || /\.(meshbin|mp3|webp|png|jpg|jpeg|svg|woff2?)$/i.test(url.pathname);
  if (isImmutableMedia) {
    const cleanUrl = url.origin + url.pathname;
    event.respondWith(
      caches.open(ASSET_CACHE).then((cache) =>
        cache.match(cleanUrl).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.status === 200) {
              const cp = res.clone();
              cache.put(cleanUrl, cp);
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // 2. Slim games/xijing_a1.html: Cache-First by normalized pathname (eliminates 2x query-string cache & slow network reload)
  if (url.pathname.endsWith('/games/xijing_a1.html')) {
    const cleanUrl = url.origin + url.pathname;
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(cleanUrl).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.status === 200) {
              const cp = res.clone();
              cache.put(cleanUrl, cp);
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // 3. App shell HTML / JSON / JS: Network-First with normalized cache key + offline fallback
  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.status === 200) {
        const cp = res.clone();
        const keyUrl = url.origin + url.pathname;
        caches.open(CACHE_NAME).then((c) => c.put(keyUrl, cp));
      }
      return res;
    }).catch(() =>
      caches.match(url.origin + url.pathname).then((cached) =>
        cached || caches.match(req, { ignoreSearch: true }).then((c2) => c2 || caches.match('./index.html'))
      )
    )
  );
});
