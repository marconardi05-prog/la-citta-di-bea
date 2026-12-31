// Il bagagliaio: si apre il coperchio, e su uno schermo solo ci sono lo zainetto e il bagagliaio. Si tocca una cosa e passa dall'altra parte.
import * as T from 'three';
import { Geo } from './core.js';
import { S, save } from './save.js';
import { bag, capienza } from './parco.js';
import { voci, foto } from './roba.js';
import { occupate, cesto, pila } from './merce.js';
import { posti } from './zainetto.js';
import { IC, el } from './ui.js';
import { sfx } from './audio.js';
import { sportello } from './autosuono.js';
const V = new T.Vector3(), { min, sin, cos } = Math;
const pieno = B => { const P = new Set(); let n = 0; for (const m of B.m) { const k = pila(m); if (k) P.add(k); else n++; } for (const L of [B.disp, B.food, B.esche]) for (const k in L) if (L[k] > 0) n++; return n + P.size; };
export const nelBaule = () => S.auto ? pieno(bag()) : 0;
// quello che si vede nel bagagliaio vero: le prime cinque cose, una accanto all'altra
function carico(A, B) { const G = new Geo(), L = voci(B).slice(0, 5), n = L.length, [x, y, z] = A.stiva, la = min(.30, A.largo * .32); L.forEach((v, i) => { G.at(x + ((i > 2 ? i - 3 - (n - 4) / 2 : i - (min(n, 3) - 1) / 2)) * la, y + .01, z + (z > 0 ? -1 : 1) * (i > 2 ? -.10 : .16), (z > 0 ? 0 : Math.PI) + (i % 2 ? .3 : -.3), { pesce: 1.1, piatto: 1.1 }[v.gen] || 1.5); v.f(G); G.up(); }); return G; }
export function baule(g) {
  const B = g.auto, c = B.car; if (!c || g.modal || g.busy || g.cine || g.ride || g.act) return; const mo = g.W.motore, A = c.A, X = bag(), N = capienza(), cam = g.cam, e0 = cam.position.clone(), q0 = g.tgt.clone(), E = new T.Vector3(), L = new T.Vector3(); let t = 0, via0 = 0, roba = null;
  g.modal++; g.ui.action(null); g.v.set(0, 0, 0); document.body.classList.add('guarda'); c.muovi('ba', 1, .55); sportello(1); if (g.auto) g.auto.vm += .3; g.head = Math.atan2(B.x - g.p.x, B.z - g.p.z);
  const mostra = () => { if (roba) mo.togli(roba); roba = null; const G = carico(A, X); if (G.n) roba = mo.mobile(G.build(), 'both', c.b); mo.pr = 0; mo.P.x = 1e9; }; mostra();
  // la telecamera guarda dentro, dalla parte del bagagliaio; il pannello sta a destra e la macchina a sinistra
  c.punto(L, A.stiva); const di = V.set(B.dietro.x - L.x, 0, B.dietro.z - L.z).normalize().clone(), porta = A.baga?.asse === 'y';
  if (porta) { /* il pulmino ha la porta sul fianco: si guarda dalla parte dove la porta non copre */ const s = Math.sign(A.stiva[2] - A.baga.p[2]) || 1; di.x += sin(B.h) * s * .62; di.z += cos(B.h) * s * .62; di.normalize(); }
  const por = () => cam.aspect < .85;
  g.shot = dt => { t += dt; const k = min(1, t / .6), s = k * k * (3 - 2 * k), lat = por() ? 0 : 1.05, R = (por() ? 3.3 : 2.45) + (porta ? .55 : 0); V.set(L.x + di.x * R + di.z * lat, L.y + 1.75, L.z + di.z * R - di.x * lat); cam.position.lerpVectors(e0, V, s); E.set(L.x + (por() ? 0 : di.z * 1.05), L.y + (por() ? -.55 : .10), L.z + (por() ? 0 : -di.x * 1.05)); V.lerpVectors(q0, E, s); cam.lookAt(V); };
  // Bea sta di fianco al baule, dalla parte dove non copre; se lì c'è qualcosa, resta dov'è e non si disegna se è davanti agli occhi
  { const C = g.W.solids, H0 = g.p.y; for (const s of [-1, 1]) { const r = A.largo + .42, px = B.dietro.x + di.z * s * r - di.x * .35, pz = B.dietro.z - di.x * s * r - di.z * .35; if (C.hit(px, H0 + .6, pz, .26) || Math.abs(C.top(px, pz, H0 + .5, .5, .2).h - H0) > .3) continue; g.p.set(px, g.p.y, pz); g.head = Math.atan2(L.x - px, L.z - pz); break; } }
  g.cine = dt => { const H = g.hero; H.root.visible = H.root.position.distanceTo(cam.position) > 1.5; H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.look = 0; H.update(dt, 0, 0, 0); };
  // ---- lo schermo
  const w = el('div', 'armw zaiw bauw'), Q = el('section', 'arma'), ch = el('button', 'tondo chiudi', IC.chiudi, () => via()), P = {}; ch.setAttribute('aria-label', 'Chiudi il bagagliaio'); Q.setAttribute('aria-label', 'Il bagagliaio'); const parte = (k, nome) => { const h = el('header', 'zaih'), nu = el('span', 'zain'), gr = el('div', 'zaig'); h.append(el('b', '', nome), nu); Q.append(h, gr); P[k] = { nu, gr }; }; parte('b', 'Bagagliaio'); parte('z', 'Zainetto'); const ca = el('div', 'zaic sola', '<div class="zait"><p></p></div>'); Q.append(ca, ch); w.append(Q); document.body.append(w); requestAnimationFrame(() => w.classList.add('on'));
  const dico = s => { ca.querySelector('p').textContent = s; };
  function sposta(v, dentro) { // dentro: dallo zainetto al bagagliaio. Passa tutta la casella
    const n = dentro ? pieno(X) : occupate(), m = dentro ? N : posti(), D = dentro ? X : S, cera = v.L ? !!(pila(v.m) && (dentro ? X.m : cesto()).some(q => pila(q) === pila(v.m))) : v.gen === 'scat' ? D.disp?.[v.id] > 0 : v.gen === 'esca' ? D.esche?.[v.id] > 0 : v.gen === 'merenda' || v.gen === 'fiori' ? D.food?.[v.id] > 0 : false; if (!cera && n >= m) { sfx.no(); dico(dentro ? 'Il bagagliaio è pieno.' : 'Lo zainetto è pieno.'); return; }
    if (v.L) { const da = dentro ? cesto() : X.m, a = dentro ? X.m : cesto(); for (const q of [...v.L]) { const j = da.indexOf(q); if (j >= 0) da.splice(j, 1); a.push(q); } } else { const k = { scat: 'disp', esca: 'esche' }[v.gen] || 'food', da = dentro ? S[k] : X[k], a = dentro ? X[k] : S[k] ||= {}; a[v.id] = (a[v.id] || 0) + da[v.id]; da[v.id] = 0; }
    save(); sfx.pop(); B.vm -= .12; mostra(); riempi();
  }
  function riempi() {
    for (const [k, LV, n, m] of [['b', voci(X), pieno(X), N], ['z', voci().filter(v => !v.fuori), occupate(), posti()]]) { const { nu, gr } = P[k], su = gr.scrollTop; nu.textContent = `${n}/${m}`; nu.classList.toggle('pieno', n >= m); gr.replaceChildren(); let i = 0; for (const v of LV) { const b = el('button', 'zai'), f = el('span'); b.setAttribute('aria-label', v.n); b.append(f); if (v.q > 1) b.append(el('em', '', '×' + v.q)); b.onclick = () => sposta(v, k === 'z'); gr.append(b); setTimeout(() => { if (f.isConnected) f.append(foto(g, v)); }, 15 + i++ * 12); } for (let j = n; j < m; j++) gr.append(el('div', 'zai vuo')); gr.scrollTop = su; }
    dico(occupate() || pieno(X) ? 'Tocca una cosa per spostarla.' : `Ci stanno ${N} cose. Riempilo quando lo zainetto non basta.`);
  }
  function via() { if (via0) return; via0 = 1; w.classList.remove('on'); setTimeout(() => w.remove(), 320); document.body.classList.remove('guarda'); g.shot = null; g.cine = null; g.tele = 0; g.hero.root.visible = true; c.muovi('ba', 0, .42, () => { sportello(0); B.vm -= .5; if (roba) { mo.togli(roba); roba = null; } }); setTimeout(() => { g.modal = Math.max(0, g.modal - 1); }, 80); save(); g.emit('bagagliaio', B.id); }
  addEventListener('keydown', function f(e) { if (!w.isConnected) return removeEventListener('keydown', f); if (e.key === 'Escape') { e.stopPropagation(); via(); } }); riempi();
}
