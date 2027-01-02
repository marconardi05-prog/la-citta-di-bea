// Le foto che scatta Bea. L'elenco sta nel salvataggio; le immagini no: pesano, e stanno in un cassetto loro sul telefono (due per foto: grande e piccola).
import { DEMO, S, save } from './save.js';
import { piatto } from './interni.js';
export const POSTI = 30, GRANDE = 1024, PICCOLA = 320;
const PI = Math.PI, CASSETTO = DEMO ? 'bea-prova-foto' : 'bea-foto', via = (n, p) => new URL('./', location.href).href + 'foto-di-bea-' + n + (p ? 'p' : ''), PIC = new Map();
export const elenco = () => S.foto ||= [], una = n => elenco().find(f => f.n === n), piena = () => elenco().length >= POSTI;
const tela = (src, w, h) => { const k = document.createElement('canvas'); k.width = Math.round(w); k.height = Math.round(h); const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, k.width, k.height); return k; };
const blob = (k, q) => new Promise((si, no) => k.toBlob(b => b ? si(b) : no(new Error('foto vuota')), 'image/jpeg', q));
// una foto nuova: { k: l'immagine, d: dove } → la sua voce nell'elenco, oppure un errore se sul telefono non c'è posto
export async function riponi(k, d) {
  const r = k.width / k.height, su = r >= 1, p = tela(k, su ? PICCOLA : PICCOLA * r, su ? PICCOLA / r : PICCOLA), c = await caches.open(CASSETTO), n = S.nfoto = (S.nfoto || 0) + 1, [A, B] = await Promise.all([blob(k, .88), blob(p, .84)]);
  await c.put(via(n), new Response(A)); await c.put(via(n, 1), new Response(B)); navigator.storage?.persist?.().catch(() => 0); PIC.set(n, p); const f = { n, r: Math.round(r * 1000) / 1000, t: Date.now(), d }; elenco().push(f); S.n.foto = (S.n.foto || 0) + 1; save(true); return f;
}
async function apri(n, p) { const r = await (await caches.open(CASSETTO)).match(via(n, p)); if (!r) return null; const u = URL.createObjectURL(await r.blob()); try { const i = new Image(); i.src = u; await i.decode(); return tela(i, i.naturalWidth, i.naturalHeight); } finally { URL.revokeObjectURL(u); } }
// l'immagine di una foto: grande quando serve, piccola già pronta. null se su questo telefono non c'è
export const grande = n => apri(n).catch(() => null);
export const piccola = n => PIC.get(n) || null;
// le foto in viaggio fra due dispositivi: [grande, piccola] come testo
const inTesto = async b => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); }, daTesto = s => new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))], { type: 'image/jpeg' });
export async function leggiFoto(n) { const c = await caches.open(CASSETTO), a = await c.match(via(n)), b = await c.match(via(n, 1)); return a && b ? [await inTesto(await a.blob()), await inTesto(await b.blob())] : null; }
export async function scriviFoto(n, a, b) { const c = await caches.open(CASSETTO); await c.put(via(n), new Response(daTesto(a))); await c.put(via(n, 1), new Response(daTesto(b))); PIC.delete(n); }
export async function scordaFoto(n) { const c = await caches.open(CASSETTO); await c.delete(via(n)); await c.delete(via(n, 1)); PIC.delete(n); }
let carico = null; export const pronte = () => carico ||= (async () => { for (const f of elenco()) if (!PIC.has(f.n)) PIC.set(f.n, await apri(f.n, 1).catch(() => null)); })().finally(() => { carico = null; });
export async function butta(n) { const L = elenco(), i = L.findIndex(f => f.n === n); if (i >= 0) L.splice(i, 1); PIC.delete(n); save(true); try { const c = await caches.open(CASSETTO); await c.delete(via(n)); await c.delete(via(n, 1)); } catch { /* pazienza */ } }
// ---------------------------------------------------------------- le cornici: si comprano in Libreria, si appendono con «Arreda» e poi ci si mette una foto.
// scatto: quanto è grande il posto per la foto (un quadrato) e quanto sta più su del centro. Vuote mostrano un cuore
const TELAI = ['#fffaf2', '#ff9fc4', '#c98a4e', '#9fd4ff', '#c9b0ff', '#8fdcb4', '#ffb52e', '#ff7d8c'], ORO = '#ffcf66', col = v => TELAI[v % 8];
const vuota = (G, l, y) => { G.box(0, y - l / 2, .004, l, l, .010, '#fff1e4', { skip: 'k' }); piatto(G, 'cuore', 0, y, .0115, l * .20, '#ffc9d8'); };
const bordo = (G, l, c, t = .042, d = .036) => { for (const s of [-1, 1]) { G.box(s * (l / 2 + t / 2 - .004), -l / 2 - t + .006, .016, t, l + t * 2 - .012, d, c, { b: .010, skip: 'k' }); G.box(0, s * (l / 2 + t / 2 - .004) - t / 2, .016, l + t * 2 - .012, t, d, c, { b: .010, skip: 'k' }); } };
export const CORNICI = {
  portafoto: { muro: 1, s: [.23, .04], h: .46, scatto: [.38, 0], f(G, v) { vuota(G, .38, 0); bordo(G, .38, col(v)); } },
  istantanea: { muro: 1, s: [.19, .03], h: .48, scatto: [.30, .035], f(G, v) { G.box(0, -.205, .004, .35, .42, .008, '#fffdf8', { b: .003, skip: 'k' }); vuota(G, .30, .035); G.at(0, .212, .019, 0, 1, 0); G.box(0, -.022, 0, .13, .044, .006, col(v + 1), { b: .002, skip: 'k' }); G.up(); } },
  fotodoro: { muro: 1, s: [.25, .05], h: .58, scatto: [.38, 0], f(G) { vuota(G, .38, 0); bordo(G, .38, ORO, .050, .044); for (const a of [-1, 1]) for (const b of [-1, 1]) G.ball(a * .213, b * .213, .030, .030, ORO, 10); G.at(0, .262, .020); G.shape('cuore', { rosa: '#ff6f93' }, 0, 0, 0, .085); G.up(); } },
};
// la macchina come si vede in vetrina e nello zainetto
const forma = G => { G.box(0, 0, 0, .24, .150, .095, '#8f74ea', { b: .022 }); G.box(0, .098, .001, .246, .030, .099, '#fff6ec', { b: .010 }); G.box(-.052, .146, 0, .080, .034, .062, '#8f74ea', { b: .012 }); G.lathe(.078, .148, 0, [[.020, 0], [.020, .014], [.015, .018], [.001, .018]], '#ffcf66', 14); G.at(0, .072, .046, 0, 1, PI / 2); G.lathe(0, 0, 0, [[.062, 0], [.062, .022], [.056, .030], [.050, .030], [.050, .046], [.044, .050], [.036, .050], [.034, .042], [.001, .042]], ['#ffcf66', '#ffcf66', '#fff6ec', '#5a4a78', '#5a4a78', '#5a4a78', '#3a3058', '#8fd8ff', '#8fd8ff'], 24); G.up(); G.ball(.014, .086, .092, .008, '#ffffff', 8); G.box(-.052, .153, .030, .044, .020, .006, '#fffbe0', { b: .003 }); G.at(.088, .050, .050); G.shape('cuore', { rosa: '#fff6ec' }, 0, 0, 0, .030); G.up(); for (const s of [-1, 1]) G.ring(s * .124, .118, 0, .012, .004, '#ffcf66', 12, 6, true); };
export const ARTICOLO = { id: 'foto:macchina', t: 'foto', k: 'macchina', n: 'Macchina fotografica', d: 'Scatti dove vuoi. Le foto più belle vanno in cornice, a casa.', p: 120, f: forma };
