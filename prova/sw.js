// Fa funzionare la città anche senza internet: ogni file esce dalla memoria del telefono, dalla versione scaricata per intero.
const CASSETTO = 'bea-prova', QUI = new URL('./', location.href), LI = QUI.pathname; let M = null;
const attiva = async c => M || (M = await c.match(QUI.href + '~attiva').then(r => r ? r.json() : null));
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('message', e => { if (e.data === 'nuova') M = null; });
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== QUI.origin || !u.pathname.startsWith(LI) || u.searchParams.has('h')) return;
  const f = decodeURIComponent(u.pathname.slice(LI.length)) || 'index.html'; if (f === 'versione.json' || f === 'sw.js') return; e.respondWith(trova(f, q));
});
async function trova(f, q) {
  try { const c = await caches.open(CASSETTO), m = await attiva(c), h = m && (m.f[f] || m.dopo && m.dopo[f]); if (h) { const r = await c.match(QUI.href + '~' + h[0]); if (r) { const t = q.headers.get('range'); return t ? fetta(r, t) : r; } } } catch { /* si prova dalla rete */ }
  return fetch(q);
}
// i video chiedono un pezzo alla volta
async function fetta(r, t) { const b = await r.blob(), n = b.size, m = /bytes=(\d*)-(\d*)/.exec(t) || [, '0', ''], a = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], z = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], n - 1) : n - 1, y = r.headers.get('content-type') || ''; if (a >= n) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } }); return new Response(b.slice(a, z + 1, y), { status: 206, headers: { 'content-type': y, 'content-range': `bytes ${a}-${z}/${n}`, 'content-length': String(z - a + 1), 'accept-ranges': 'bytes' } }); }
