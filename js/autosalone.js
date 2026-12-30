// La vetrina dell'Officina: le otto macchine e i clacson. Si tocca una macchina, la si guarda girare, si sceglie il colore, si compra.
// La stessa scheda serve a ridipingere quelle che ha già e a scegliere con quale andare in giro.
import { PARCO, ORDINE, TROMBE, VERNICE, mia, mie, compra, usa, vernicia } from './parco.js';
import { COLORI } from './autovetture.js';
import { Posa } from './autofoto.js';
import { clacson } from './autosuono.js';
import { S, save } from './save.js';
import { el, IC } from './ui.js';
import { sfx, seq } from './audio.js';
const $ = q => document.querySelector(q), qui = g => g.inside?.banco === 18, manca = p => p - S.pts;
export const fotoAuto = (id, v) => { const m = el('img', 'aufo'); m.alt = ''; m.decoding = 'async'; m.src = `tex/auto/${id}-${v % COLORI[id].length}.webp`; return m; };
const vestita = id => mia(id)?.v ?? (S.meta?.startsWith(`auto:${id}:`) ? +S.meta.split(':')[2] || 0 : 0);
// ---------------------------------------------------------------- tutte insieme
export function autosalone(g, ge = 'macchine') {
  const ui = g.ui, box = el('div', 'apel'), fil = el('nav', 'apfi'), gr = el('div', 'apgr vzgr'), P = ui.panel('Officina', box, { cls: 'apli', wide: 1 }), borsa = el('span', 'chip borsa', IC.stella + '<b></b>'), carte = []; P.el.querySelector('header').insertBefore(borsa, P.el.querySelector('header .tondo')); const conta = () => { borsa.querySelector('b').textContent = S.pts; for (const c of carte) c.agg(); };
  function macchina(id) {
    const a = PARCO[id], q = el('button', 'apvo vz auvo'), f = el('div', 'apfo mag'), b = el('b'), s = el('span'); b.textContent = a.n; q.append(f, b, s); q.agg = () => { const ho = mia(id), uso = ho && S.auto.on === id; q.classList.toggle('sip', !ho && S.pts >= a.p); q.classList.toggle('me', S.meta?.startsWith(`auto:${id}:`)); q.classList.toggle('tua', !!ho); s.innerHTML = ho ? uso ? 'La stai usando' : 'È tua' : IC.stella + a.p; f.replaceChildren(fotoAuto(id, vestita(id))); }; q.onclick = () => schedaAuto(g, id, vestita(id), { fatto: conta, via: () => P.off() }); return q;
  }
  function tromba(k) {
    const a = TROMBE[k], q = el('button', 'apvo vz auclx'), f = el('div', 'apfo mag', IC.clacson), b = el('b'), s = el('span'); b.textContent = a.n; q.append(f, b, s); const ho = () => !a.p || S.auto?.tr?.includes(k); q.agg = () => { const su = (S.auto?.cl || 'sua') === k; q.classList.toggle('tua', ho()); q.classList.toggle('sip', !ho() && S.pts >= a.p && mie().length > 0); s.innerHTML = su ? 'Montato' : ho() ? 'Monta' : IC.stella + a.p; };
    q.onclick = () => { clacson(S.auto?.on || 'cinquecento', k); q.classList.remove('si'); void q.offsetWidth; q.classList.add('si'); if (!mie().length) return ui.toast('Si monta su una macchina: prima scegline una', 'auto'); if (ho()) { if (S.auto.cl !== k) { S.auto.cl = k; save(); } return conta(); } suona(k, a); }; return q;
  }
  // la prima volta si sente, la seconda si compra: così si sa che cosa si prende
  let sentito = null; function suona(k, a) { if (sentito !== k) { sentito = k; ui.toast(manca(a.p) > 0 ? `Ti mancano ${manca(a.p)} stelline` : `Tocca ancora per montarlo: ${a.p} stelline`, 'clacson'); return; } if (!g.spendi(a.p, 'clacson:' + k)) return sfx.no(); (S.auto.tr ||= []).push(k); S.auto.cl = k; save(); sfx.ok(); seq([67, 72, 76, 79], .08, .15); g.emit('compra', 'clacson:' + k); sentito = null; conta(); }
  function riempi() { for (const q of fil.children) q.classList.toggle('sel', q.k === ge); gr.replaceChildren(); gr.classList.toggle('augr', ge === 'macchine'); carte.length = 0; const L = ge === 'macchine' ? ORDINE.map(macchina) : Object.keys(TROMBE).map(tromba); for (const c of L) { carte.push(c); gr.append(c); } conta(); P.body.scrollTop = 0; }
  for (const [k, n] of [['macchine', 'Macchine'], ['clacson', 'Clacson']]) { const q = el('button', '', n, () => { sfx.tick(); ge = k; riempi(); }); q.k = k; fil.append(q); } box.append(fil, gr); riempi(); return P;
}
// ---------------------------------------------------------------- una sola: gira davvero, e cambia colore
let aperta = null;
export function schedaAuto(g, id, v = 0, { fatto, via } = {}) {
  if (aperta) return; const a = PARCO[id], C0 = COLORI[id], ui = g.ui, w = el('div', 'velo apv'), c = el('section', 'apca vzca auca'), f = el('div', 'apfo mag'), t = el('div', 'aptx'), x = el('button', 'tondo', IC.chiudi, () => off()); x.setAttribute('aria-label', 'Chiudi'); c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', a.n); aperta = c; v %= C0.length; let posa = null, viva = 1, prima = performance.now(), gira = -.78;
  const off = poi => { if (!viva) return; viva = 0; aperta = null; posa?.via(); w.classList.remove('on'); setTimeout(() => { w.remove(); g.modal = Math.max(0, g.modal - 1); poi?.(); }, 170); }, no = () => { sfx.no(); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); };
  // prima la foto già pronta, poi la macchina vera che comincia a girare da quella posa
  function mostra() { const m = fotoAuto(id, v); f.replaceChildren(m); const q = v; setTimeout(() => { if (!viva || q !== v) return; const vec = posa; posa = new Posa(g, 640, 400); posa.ry = vec ? vec.ry : gira; vec?.via(); posa.metti(id, v, mia(id)?.n || mie().length + 1); }, 240); }
  const passo = now => { if (!viva) return; requestAnimationFrame(passo); const dt = Math.min(.05, (now - prima) / 1000); prima = now; if (!posa || posa.ko) return; if (!tira) posa.passo(dt); else posa.passo(0); gira = posa.ry; if (posa.n && f.firstChild !== posa.k) f.replaceChildren(posa.k); }; requestAnimationFrame(passo);
  let tira = 0, x0 = 0; f.addEventListener('pointerdown', e => { tira = 1; x0 = e.clientX; f.setPointerCapture?.(e.pointerId); }); f.addEventListener('pointermove', e => { if (!tira || !posa) return; posa.ry += (e.clientX - x0) * .012; x0 = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) f.addEventListener(n, () => { tira = 0; });
  const tacche = (n, k) => `<p class="austa"><span>${n}</span><i>${[1, 2, 3, 4, 5].map(i => `<u${i <= k ? ' class="si"' : ''}></u>`).join('')}</i></p>`;
  function scrivi() {
    const ho = mia(id), uso = ho && S.auto.on === id, basta = S.pts >= a.p, voglia = S.meta?.startsWith(`auto:${id}:`), cambia = ho && ho.v !== v; c.classList.toggle('sip', !ho && basta && qui(g)); t.replaceChildren(el('h2'), el('p')); t.children[0].textContent = a.n; t.children[1].textContent = a.d;
    t.append(el('div', 'auste', tacche('Velocità', a.vel) + tacche('Sul prato', a.erba) + `<p class="austa"><span>Bagagliaio</span><b>${a.posti} posti</b></p>`)); const D = el('div', 'vzco'); C0.forEach(([n, col], i) => { const b = el('button', i === v ? 'on' : '', '', () => { if (i === v) return; v = i; if (S.meta?.startsWith(`auto:${id}:`)) { S.meta = `auto:${id}:${v}`; save(); } sfx.tick(); mostra(); scrivi(); }); b.style.background = col; b.setAttribute('aria-label', n); b.title = n; D.append(b); }); t.append(D);
    const B = el('div', 'autas'), add = (h, fn, l) => B.append(el('button', 'bt apbt' + (l ? ' lieve' : ''), h, fn));
    if (ho) { if (cambia) qui(g) ? add(manca(VERNICE) > 0 ? `Ti mancano ${manca(VERNICE)} ${IC.stella}` : `Vernicia per ${VERNICE} ${IC.stella}`, () => { if (!g.spendi(VERNICE, 'vernice')) return no(); vernicia(id, v); sfx.whoosh(); seq([72, 76, 79], .08, .14); g.auto?.aggiorna?.(); g.emit('vernicia', id); fatto?.(); scrivi(); }, manca(VERNICE) > 0) : add('Verniciala in Officina', () => off(() => { via?.(); g.vaiA('b9'); }), 1); else if (uso) add('Chiama la macchina', () => off(() => { via?.(); g.chiamaAuto(); })); else add('Usa questa', () => { usa(id); sfx.ok(); g.auto?.aggiorna?.(); fatto?.(); off(() => { via?.(); g.chiamaAuto(); }); }); }
    else if (basta) add(qui(g) ? `Compra per ${a.p} ${IC.stella}` : 'Portami in Officina', () => qui(g) ? prendi() : off(() => { via?.(); g.vaiA('b9'); }));
    else { const b = el('div', 'apba', `<div class="barra"><i></i></div><b>${S.pts}/${a.p}</b>`); b.querySelector('i').style.width = Math.min(1, S.pts / a.p) * 100 + '%'; t.append(b); voglia ? add(`Ti mancano ${manca(a.p)} ${IC.stella}`, no, 1) : add('Voglio questa!', () => { S.meta = `auto:${id}:${v}`; save(); sfx.ok(); fatto?.(); off(() => { g.aggVoglia?.(1); ui.toast(`Ti mancano ${manca(a.p)} stelline`, 'stella', 2600); }); }, 1); }
    t.append(B);
  }
  function prendi() { if (!g.spendi(a.p, 'auto:' + id)) return no(); compra(id, v); if (S.meta?.startsWith(`auto:${id}:`)) { S.meta = ''; g.aggVoglia?.(); } sfx.heart(); seq([60, 64, 67, 72, 76, 79, 84], .09, .16); g.hero.joy = 3; g.pet.joy = 2.4; fatto?.(); g.emit('compra', 'auto:' + id); c.classList.remove('sip'); t.replaceChildren(el('h2', '', 'È tua!'), el('p', '', 'Ti aspetta qui fuori, con le chiavi già infilate.')); const B = el('div', 'autas'); B.append(el('button', 'bt apbt', 'Andiamo a vederla!', () => off(() => { via?.(); g.consegnaAuto(); }))); t.append(B); x.hidden = true; }
  c.append(f, t, x); w.append(c); w.addEventListener('pointerdown', e => { if (e.target === w && !x.hidden) off(); }); $('#pannelli').append(w); g.modal++; requestAnimationFrame(() => w.classList.add('on')); sfx.pop(); mostra(); scrivi();
}
export function setup(g) { g.vetrinaAuto = (id, v = 0) => schedaAuto(g, id, v); g.autosalone = k => autosalone(g, k); }
