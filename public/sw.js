const CACHE_NAME = 'opentopo-tiles-v1';
const TILE_HOST_SUFFIX = 'tile.opentopomap.org';
// Philippines bounding box (approx.)
const PH_BBOX = { west: 116.0, south: 4.5, east: 127.0, north: 21.3 };

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function lonLatToTileXY(lon, lat, z) {
  const latRad = (lat * Math.PI) / 180;
  const n = Math.pow(2, z);
  const x = Math.floor(((lon + 180) / 360) * n);
  const y = Math.floor(
    (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n
  );
  return { x, y };
}

function tileIntersectsBBox(x, y, z, bbox) {
  const tl = lonLatToTileXY(bbox.west, bbox.north, z);
  const br = lonLatToTileXY(bbox.east, bbox.south, z);
  const xmin = Math.min(tl.x, br.x);
  const xmax = Math.max(tl.x, br.x);
  const ymin = Math.min(tl.y, br.y);
  const ymax = Math.max(tl.y, br.y);
  return x >= xmin && x <= xmax && y >= ymin && y <= ymax;
}

function tileUrlForSubdomain(sub, z, x, y) {
  return `https://${sub}.tile.opentopomap.org/${z}/${x}/${y}.png`;
}

async function precacheTilesForBounds(bbox, minZ, maxZ) {
  const cache = await caches.open(CACHE_NAME);
  const urls = [];
  for (let z = minZ; z <= maxZ; z++) {
    const topLeft = lonLatToTileXY(bbox.west, bbox.north, z);
    const bottomRight = lonLatToTileXY(bbox.east, bbox.south, z);

    const xmin = Math.min(topLeft.x, bottomRight.x);
    const xmax = Math.max(topLeft.x, bottomRight.x);
    const ymin = Math.min(topLeft.y, bottomRight.y);
    const ymax = Math.max(topLeft.y, bottomRight.y);

    const maxTiles = 1200; // safety limit
    const tileCount = (xmax - xmin + 1) * (ymax - ymin + 1);
    if (tileCount > maxTiles) {
      console.warn(`Skipping zoom ${z} pre-cache: too many tiles (${tileCount})`);
      continue;
    }

    for (let x = xmin; x <= xmax; x++) {
      for (let y = ymin; y <= ymax; y++) {
        urls.push(tileUrlForSubdomain('a', z, x, y));
        urls.push(tileUrlForSubdomain('b', z, x, y));
        urls.push(tileUrlForSubdomain('c', z, x, y));
      }
    }
  }

  const unique = Array.from(new Set(urls));
  // add in batches
  const batchSize = 60;
  for (let i = 0; i < unique.length; i += batchSize) {
    const batch = unique.slice(i, i + batchSize);
    try {
      await cache.addAll(batch);
      // notify clients of progress
      const clients = await self.clients.matchAll();
      for (const client of clients) {
        client.postMessage({ type: 'PRECACHE_PROGRESS', done: Math.min(i + batchSize, unique.length), total: unique.length });
      }
    } catch (err) {
      console.warn('cache.addAll batch failed:', err);
    }
  }
  const clients = await self.clients.matchAll();
  for (const client of clients) {
    client.postMessage({ type: 'PRECACHE_DONE', total: unique.length });
  }
}

self.addEventListener('message', (evt) => {
  const data = evt.data || {};
  if (data && data.type === 'PRECACHE_TILES') {
    const { minZ = 6, maxZ = 10, bbox = PH_BBOX } = data;
    precacheTilesForBounds(bbox, minZ, maxZ)
      .catch((err) => {
        console.error('Precache failed', err);
      });
  }
});

self.addEventListener('fetch', (event) => {
  // Skip caching for external tile requests to avoid CORS issues
  // MapLibre GL will handle tile caching internally
  const url = new URL(event.request.url);
  
  // Only cache same-origin requests (your app assets)
  if (url.origin !== self.location.origin) {
    return; // Let external requests (tiles, API) pass through normally
  }

  // For same-origin requests (app assets), use cache-first strategy
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request).then((response) => {
        if (response) return response;
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            cache.put(event.request, response.clone());
          }
          return response;
        }).catch(() => {
          return cache.match(event.request);
        });
      });
    })
  );
});
