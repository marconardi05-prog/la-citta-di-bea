// I fumetti: poche parole sopra la testa di chi parla in giro per la città. Si leggono passando e spariscono da soli.
import * as T from 'three';
import { el } from './ui.js';
const V = new T.Vector3(), ALTO = { gatto: .80, papera: .62, piccione: .76, marmotta: .80, orso: .92, volpe: .88, coniglio: .96 };
let box = null; const L = [];
// a: un Abitante. Chi sta già parlando cambia frase; di fumetti insieme ce ne sono al massimo tre
export function fumetto(g, a, testo, sec = 2.2 + testo.length * .055, poi) {
  if (!box) { box = el('div'); box.id = 'fumetti'; document.body.insertBefore(box, document.querySelector('#alto')?.parentNode === document.body ? document.querySelector('#alto') : null); g.ups.push(dt => passo(g, dt)); } const v = L.find(q => q.a === a); if (v) { v.d.remove(); L.splice(L.indexOf(v), 1); } if (L.length > 2) { L[0].d.remove(); L.shift(); }
  const d = el('div', 'fum'); d.append(el('span')); d.firstChild.textContent = testo; box.append(d); L.push({ a, d, t: 0, eta: 0, sec, on: 0, poi });
}
export const parlaOra = a => L.some(q => q.a === a);
function passo(g, dt) {
  if (!L.length) return; const zitti = g.modal > 0 || document.body.classList.contains('film'), w = innerWidth, h = innerHeight;
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i], a = q.a; q.eta += dt; if (!q.poi || q.vista) q.t += dt; if (q.t > q.sec || q.eta > 16) { q.d.classList.remove('on'); if (q.t > q.sec + .25 || q.eta > 16.3) { q.d.remove(); L.splice(i, 1); q.poi?.(q.vista); } continue; }
    V.set(a.x, a.h ? a.y + a.h : a.y + (a.m?.position.y || 0) * a.s + ALTO[a.k] * a.s, a.z); const e = V.distanceTo(g.cam.position); V.project(g.cam); const ok = !zitti && (a.mondo ? g.inside?.root === a.mondo : !g.inside) && a.o?.visible !== false && V.z < 1 && e < 15 && Math.abs(V.x) < 1.02 && V.y < 1.05 && V.y > -.8; if (ok !== !!q.on) { q.on = ok; if (ok) q.vista = 1; q.d.classList.toggle('on', ok); } if (!ok) continue;
    const m = q.w ||= q.d.offsetWidth / 2; q.h ||= q.d.offsetHeight; q.e = e; q.x = Math.min(w - m - 8, Math.max(m + 8, (V.x + 1) / 2 * w)); q.y = Math.max(q.h + 8, (1 - V.y) / 2 * h); q.k = Math.min(1, 1.12 - e * .028); }
  // chi è più vicino tiene il suo posto; gli altri salgono quanto basta per non coprirlo
  const P = []; for (const q of L.filter(q => q.on).sort((a, b) => a.e - b.e)) { let y = q.y; for (const r of P) if (Math.abs(r.x - q.x) < r.w * r.k + q.w * q.k + 4 && y > r.yy - r.h * r.k - 6 && y - q.h * q.k < r.yy + 6) y = r.yy - r.h * r.k - 12; if (y < q.h * q.k + 8) { const r = P.at(-1); y = r ? Math.min(h - 8, r.yy + q.h * q.k + 12) : q.h + 8; } q.yy = q.yy == null ? y : q.yy + (y - q.yy) * .3; P.push(q);
    q.d.style.transform = `translate(${q.x.toFixed(1)}px,${q.yy.toFixed(1)}px) translate(-50%,-100%) scale(${q.k.toFixed(3)})`; q.d.style.zIndex = 100 - q.e | 0; }
}
