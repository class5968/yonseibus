// 옛 주소에 남아 있는 서비스 워커를 제거하고, 열려 있는 탭을 새 주소로 보낸다.
const NEW_ORIGIN = 'https://yonseibus-v2.vercel.app';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      const clients = await self.clients.matchAll({ type: 'window' });
      await self.registration.unregister();
      await Promise.all(
        clients.map((client) => {
          const url = new URL(client.url);
          return client.navigate(NEW_ORIGIN + url.pathname + url.search + url.hash).catch(() => {});
        })
      );
    })()
  );
});