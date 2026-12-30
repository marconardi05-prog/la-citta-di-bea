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
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i], a = q.a; q.eta += dt; if (!q.poi || q.vista) q.t += dt; if (q.t > q.sec || q.eta > 16) { q.d.classList.remove('on'); if (q.t > q.sec + .25 || q.eta > 16.3) { q.d.remove(); L.splice(i, 1); q.poi?.(); } continue; }
    V.set(a.x, a.h ? a.y + a.h : a.y + (a.m?.position.y || 0) * a.s + ALTO[a.k] * a.s, a.z); const e = V.distanceTo(g.cam.position); V.project(g.cam); const ok = !zitti && (a.mondo ? g.inside?.root === a.mondo : !g.inside) && a.o?.visible !== false && V.z < 1 && e < 15 && Math.abs(V.x) < 1.02 && V.y < 1.05 && V.y > -.8; if (ok !== !!q.on) { q.on = ok; if (ok) q.vista = 1; q.d.classList.toggle('on', ok); } if (!ok) continue;
    const m = q.w ||= q.d.offsetWidth / 2, x = Math.min(w - m - 8, Math.max(m + 8, (V.x + 1) / 2 * w)), y = Math.max(q.d.offsetHeight + 8, (1 - V.y) / 2 * h), k = Math.min(1, 1.12 - e * .028); q.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(3)})`; q.d.style.zIndex = 100 - e | 0; }
}
