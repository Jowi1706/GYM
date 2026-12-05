// Service worker: permite notificaciones, instalar la app y usarla sin conexión.
// Sube un número la próxima vez que cambies el HTML para que los móviles descarguen la versión nueva.
const CACHE = "gym-v16";
const SHELL = ["./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero (para no quedarte con una versión vieja mientras haya conexión);
// si no hay red, se sirve lo que haya en caché, y si tampoco hay nada en caché
// para una navegación de página, se cae de vuelta a la propia app guardada.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() =>
        caches.match(e.request).then(hit => hit || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined))
      )
  );
});

// Aviso push de Firebase Cloud Messaging, entregado aunque la app esté cerrada del todo.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  const n = d.notification || {};
  const title = n.title || "Gym";
  const body = n.body || "";
  e.waitUntil(self.registration.showNotification(title, { body, tag: "streak", icon: "./icons/icon-192.png", badge: "./icons/icon-192.png" }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => {
    for (const c of l) { if ("focus" in c) return c.focus(); }
    return self.clients.openWindow("./");
  }));
});
