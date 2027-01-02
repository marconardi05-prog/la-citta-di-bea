// Le foto che scatta Bea. L'elenco sta nel salvataggio; le immagini no: pesano, e stanno in un cassetto loro sul telefono (due per foto: grande e piccola).
import { DEMO, S, save } from './save.js';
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
let carico = null; export const pronte = () => carico ||= (async () => { for (const f of elenco()) if (!PIC.has(f.n)) PIC.set(f.n, await apri(f.n, 1).catch(() => null)); })().finally(() => { carico = null; });
export async function butta(n) { const L = elenco(), i = L.findIndex(f => f.n === n); if (i >= 0) L.splice(i, 1); PIC.delete(n); save(true); try { const c = await caches.open(CASSETTO); await c.delete(via(n)); await c.delete(via(n, 1)); } catch { /* pazienza */ } }
// ---------------------------------------------------------------- la cornice: l'immagine sta dentro, grande quanto dice misure()
export const misure = v => { const r = una(v)?.r || 4 / 3; return r >= 1 ? [.74, .74 / r] : [.74 * r, .74]; };
const TELAI = ['#ffcf66', '#fffaf2', '#ff9fc4', '#c98a4e', '#9fd4ff', '#c9b0ff', '#8fdcb4'], telaio = v => TELAI[v % TELAI.length];
export const CORNICE = { muro: 1, s: [.42, .04], h: .84, f(G, v) { const [w, h] = misure(v), c = telaio(v); G.box(0, -h / 2, .004, w, h, .010, '#fff4ea', { skip: 'k' }); for (const s of [-1, 1]) { G.box(s * (w / 2 + .018), -h / 2 - .036, .016, .046, h + .072, .036, c, { b: .010, skip: 'k' }); G.box(0, s * (h / 2 + .018) - .023, .016, w + .072, .046, .036, c, { b: .010, skip: 'k' }); } } };
// la stessa cornice disegnata piatta, per gli elenchi
export function quadretto(v, px = 150) { const k = document.createElement('canvas'), [w, h] = misure(v), s = px / .92, c = k.getContext('2d'), i = piccola(v); k.width = k.height = px; const a = (px - w * s) / 2, b = (px - h * s) / 2, t = .045 * s; c.fillStyle = telaio(v); c.beginPath(); c.roundRect ? c.roundRect(a - t, b - t, w * s + t * 2, h * s + t * 2, t * .5) : c.rect(a - t, b - t, w * s + t * 2, h * s + t * 2); c.fill(); c.fillStyle = '#fff4ea'; c.fillRect(a, b, w * s, h * s); if (i) c.drawImage(i, a, b, w * s, h * s); return k; }
// la macchina come si vede in vetrina e nello zainetto
const forma = G => { G.box(0, 0, 0, .24, .150, .095, '#8f74ea', { b: .022 }); G.box(0, .098, .001, .246, .030, .099, '#fff6ec', { b: .010 }); G.box(-.052, .146, 0, .080, .034, .062, '#8f74ea', { b: .012 }); G.lathe(.078, .148, 0, [[.020, 0], [.020, .014], [.015, .018], [.001, .018]], '#ffcf66', 14); G.at(0, .072, .046, 0, 1, PI / 2); G.lathe(0, 0, 0, [[.062, 0], [.062, .022], [.056, .030], [.050, .030], [.050, .046], [.044, .050], [.036, .050], [.034, .042], [.001, .042]], ['#ffcf66', '#ffcf66', '#fff6ec', '#5a4a78', '#5a4a78', '#5a4a78', '#3a3058', '#8fd8ff', '#8fd8ff'], 24); G.up(); G.ball(.014, .086, .092, .008, '#ffffff', 8); G.box(-.052, .153, .030, .044, .020, .006, '#fffbe0', { b: .003 }); G.at(.088, .050, .050); G.shape('cuore', { rosa: '#fff6ec' }, 0, 0, 0, .030); G.up(); for (const s of [-1, 1]) G.ring(s * .124, .118, 0, .012, .004, '#ffcf66', 12, 6, true); };
export const ARTICOLO = { id: 'foto:macchina', t: 'foto', k: 'macchina', n: 'Macchina fotografica', d: 'Scatti dove vuoi, e le foto le appendi in casa.', p: 120, f: forma };
