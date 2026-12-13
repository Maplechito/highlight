// Guarda la app en el celular para que abra sin internet. El modelo de IA lo guarda aparte la libreria.
const V = 'hl-v11';
const BASE = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'lib/wllama.js', 'lib/wllama.wasm', 'lib/jspdf.js', 'docs.js', 'voz.js', 'llamar.js', 'plantillas.json', 'word.js', 'sonidos.js', 'epico.js', 'estilo.css', 'monito.html', 'peach-frases.js', 'peach-ordenes.js', 'peach-mundo.js', 'peach-cuartos.js', 'peach-funciones.js', 'peach-lugares.js', 'peach-mundo3d.js', 'peach-historia.js', 'peach-hist-1.js', 'peach-hist-2.js', 'peach-hist-3.js', 'peach-hist-extra.js', 'peach-cuartos2.js', 'peach-vida.js', 'peach-animo.js', 'peach-cerebro.js', 'peach-juegos.js', 'peach-ajedrez.js', 'voz/lista.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(async c => { for (const f of BASE) if (!await c.match(f)) await c.add(f); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hl-') && k !== V).map(k => caches.delete(k)))).then(() => clients.claim())));
// Cabeceras que permiten usar varios nucleos del procesador (GitHub Pages no las manda)
function aislar(r) {
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // la libreria de voz viene de su sitio oficial y se guarda una vez para usarla sin internet
  if (u.href.startsWith('https://cdn.jsdelivr.net/npm/@huggingface/transformers@')) return e.respondWith(caches.open(V).then(async c => (await c.match(u.href)) || fetch(e.request).then(r => { if (r.ok) c.put(u.href, r.clone()); return r; })));
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('enlace.json')) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    const guardado = await c.match(e.request, { ignoreSearch: true });
    // lo pesado, ya guardado, nunca se vuelve a bajar (no gasta datos)
    if (guardado && /\/(lib\/|icono-|voz\/.*\.mp3$)/.test(u.pathname)) return aislar(guardado);
    const red = fetch(u.href, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(u.origin + u.pathname, r.clone()); return r; });
    // la app se pide primero a internet (para que sus partes cambien juntas); sin red sale del celular
    if (!guardado) return aislar(await red);
    try { const r = await Promise.race([red, new Promise((_, no) => setTimeout(no, 3500))]); return aislar(r.ok ? r : guardado); }
    catch { return aislar(guardado); }
  })());
});

// 🔔 avisos push (Mighty/Pragmus terminaron, Peach te recuerda algo)
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { titulo: e.data ? e.data.text() : 'Aviso' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Aviso', { body: d.cuerpo || '', tag: d.tag || 'aviso', renotify: true, icon: d.icono || 'icono-192.png', badge: 'icono-192.png', data: { url: d.url || './' }, vibrate: [80, 40, 80] }));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); const u = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href; e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { const v = l.find((c) => c.url.split('?')[0] === u); return v ? v.focus() : clients.openWindow(u); })); });
