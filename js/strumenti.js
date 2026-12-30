// Il suono vero di ogni strumento. Ogni nota si calcola una volta sola e poi si riusa: suonare non pesa mai sul gioco.
import { banco } from './audio.js';
const SR = 24000, TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12), { sin, cos, exp, min, max, abs, PI } = Math;
// numeri «a caso» sempre uguali: la stessa nota suona sempre nello stesso modo
const caso = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 1073741824 - 1; };
// corde e martelletti: ogni armonico è un suono che si spegne da solo, i più acuti prima
function corda(n, sec, { parti, inarm = 0, vita, acuti = 1, colpo = 0, tono = .3, attacco = .002, doppia = 0 }) {
  const L = SR * sec | 0, x = new Float32Array(L), f0 = hz(n), v0 = vita * 2 ** ((60 - n) / 22);
  for (let k = 1; k <= parti.length; k++) {
    const a = parti[k - 1]; if (!a) continue; const f = f0 * k * Math.sqrt(1 + inarm * k * k); if (f > SR * .46) break;
    for (const d of doppia ? [-doppia, doppia] : [0]) { const w = TAU * (f + d * k) / SR, r = exp(-6.9 / (SR * v0 / (1 + acuti * (k - 1) * .30))), c = 2 * r * cos(w), q = r * r; let y1 = 0, y2 = -a * (doppia ? .5 : 1) * sin(w) / r; for (let i = 0; i < L; i++) { const y = c * y1 - q * y2; y2 = y1; y1 = y; x[i] += y; } }
  }
  const R = caso(n * 97 + 5); let lp = 0; if (colpo) for (let i = 0, m = SR * .03 | 0; i < m; i++) { lp += (R() - lp) * tono; x[i] += lp * colpo * exp(-i / (SR * .006)); }
  const A = max(1, SR * attacco | 0); for (let i = 0; i < A; i++) x[i] *= i / A; return x;
}
// suoni tenuti (archetto, fiato, voce): una forma d'onda che vibra e si apre
function tenuto(n, sec, { peso, vibra = .005, ritmo = 5.4, dopo = .28, sale = .07, soffio = 0, banda = .2, scivola = 0, trema = 0 }) {
  const N = 2048, w = new Float32Array(N), f0 = hz(n), K = min(26, SR * .46 / f0 | 0); for (let k = 1; k <= K; k++) { const a = peso(k, k * f0), ph = k * k * .7; for (let i = 0; i < N; i++) w[i] += a * sin(TAU * k * i / N + ph); }
  const L = SR * sec | 0, x = new Float32Array(L), R = caso(n * 31 + 7); let ph = 0, lp = 0, l2 = 0;
  for (let i = 0; i < L; i++) { const t = i / SR, vb = min(1, max(0, (t - dopo) * 3)); ph += f0 * (1 + vibra * vb * sin(TAU * ritmo * t) - scivola * exp(-t * 26)) / SR; ph -= ph | 0; const p = ph * N, a = p | 0, u = p - a, s = w[a] * (1 - u) + w[(a + 1) % N] * u; lp += (R() - lp) * banda; l2 += (lp - l2) * .06; const e = 1 - exp(-t / sale * 2.6); x[i] = (s * (1 + trema * vb * sin(TAU * ritmo * t + 1)) + (lp - l2) * soffio * (1 + 2.2 * exp(-t * 18))) * e; }
  return x;
}
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1)), forma = (F, k, f) => F.reduce((s, [c, l, a]) => s + a * exp(-(((f - c) / l) ** 2)), .02) / k ** .55;
// pelli e piatti della batteria: qui il numero è il pezzo, non la nota
const PELLI = {
  cassa: [.42, (t, R, q) => sin(TAU * (46 * t + 3.4 * (1 - exp(-t * 26)))) * exp(-t * 9) + R() * .18 * exp(-t * 260)],
  rullante: [.30, (t, R, q) => { const r = R(); q.a = (q.a || 0) + (r - (q.a || 0)) * .32; return (sin(TAU * 186 * t) * .55 + sin(TAU * 331 * t) * .25) * exp(-t * 21) + (r - q.a) * .72 * exp(-t * 17); }],
  charleston: [.09, (t, R, q) => { const r = R(), h = r - (q.a || 0); q.a = r; return h * .6 * exp(-t * 58); }],
  aperto: [.46, (t, R, q) => { const r = R(), h = r - (q.a || 0); q.a = r; return h * .5 * exp(-t * 9); }],
  tom: [.42, (t, R) => sin(TAU * (148 * t + 1.5 * (1 - exp(-t * 22)))) * exp(-t * 9.5) + R() * .10 * exp(-t * 190)],
  timpano: [.55, (t, R) => sin(TAU * (92 * t + 1.6 * (1 - exp(-t * 20)))) * exp(-t * 7.5) + R() * .10 * exp(-t * 190)],
  piatto: [1.7, (t, R, q) => { const r = R(), h = r - (q.a || 0); q.a = r; let m = 0; for (const f of [3170, 4210, 5330, 6790]) m += sin(TAU * f * t); return (h * .55 + m * .05) * exp(-t * 2.9) * (1 - exp(-t * 700)); }],
  scopa: [.13, (t, R, q) => { const r = R(); q.a = (q.a || 0) + (r - (q.a || 0)) * .5; return (r - q.a) * .55 * sin(PI * min(1, t / .12)); }],
};
export const PEZZI = Object.keys(PELLI);
const T = {
  piano: [2.6, n => corda(n, 2.6, { parti: serie(12, k => (k % 7 ? 1 : .35) / k ** (n > 74 ? 1.9 : 1.45)), inarm: .00028, vita: 4.6, acuti: 1.5, colpo: .10, tono: .16, doppia: .22 }), .95],
  coda: [3.4, n => corda(n, 3.4, { parti: serie(14, k => (k % 8 ? 1 : .4) / k ** (n > 74 ? 1.7 : 1.22)), inarm: .00016, vita: 6.2, acuti: 1.25, colpo: .07, tono: .12, doppia: .16 }), 1],
  chitarra: [2.4, n => corda(n, 2.4, { parti: serie(16, k => abs(sin(PI * k * .19)) / k ** 1.05), inarm: .00006, vita: 3.9, acuti: 1.9, colpo: .22, tono: .30, attacco: .001 }), 1],
  arpa: [3.0, n => corda(n, 3.0, { parti: serie(10, k => abs(sin(PI * k * .42)) / k ** 1.5), vita: 3.6, acuti: 1.5, colpo: .06, tono: .10, attacco: .002 }), 1.05],
  xilofono: [1.0, n => { const a = corda(n, 1.0, { parti: [1], vita: .95, colpo: .28, tono: .55, attacco: .001 }), b = corda(n + 24, .30, { parti: [.34], vita: .34 }), c = corda(n + 34, .12, { parti: [.13], vita: .16 }); b.forEach((v, i) => a[i] += v); c.forEach((v, i) => a[i] += v); return a; }, 1],
  tastiera: [2.4, n => { const a = corda(n, 2.4, { parti: [1, .34, .10, .05], vita: 4.4, acuti: 1.2, doppia: .5, attacco: .003 }), b = corda(n + 38, .5, { parti: [.13], vita: .42 }); for (let i = 0; i < a.length; i++) a[i] = (a[i] + (b[i] || 0)) * (1 + .13 * sin(TAU * 4.6 * i / SR)); return a; }, 1],
  violino: [3.3, n => tenuto(n, 3.3, { peso: (k, f) => (1 / k ** 1.05) * (.45 + exp(-(((f - 460) / 190) ** 2)) + .9 * exp(-(((f - 1050) / 420) ** 2)) + .7 * exp(-(((f - 2700) / 900) ** 2))), vibra: .0062, ritmo: 5.7, dopo: .22, sale: .085, soffio: .035, banda: .45, trema: .07 }), .82],
  sax: [3.3, n => tenuto(n, 3.3, { peso: (k, f) => forma([[520, 300, 1], [1180, 420, .75], [2300, 700, .30]], k, f), vibra: .0048, ritmo: 4.9, dopo: .34, sale: .045, soffio: .06, banda: .35, scivola: .030, trema: .10 }), .85],
  microfono: [3.3, n => tenuto(n, 3.3, { peso: (k, f) => forma([[760, 170, 1], [1240, 210, .60], [2850, 420, .20], [3700, 500, .10]], k, f) + (k === 1 ? .34 : 0), vibra: .0074, ritmo: 5.3, dopo: .24, sale: .075, soffio: .022, banda: .6, scivola: .045, trema: .05 }), .92],
  basso: [1.5, n => corda(n, 1.5, { parti: serie(7, k => 1 / k ** 1.6), vita: 1.5, acuti: 2.2, colpo: .08, tono: .08, attacco: .004 }), 1],
  archi: [3.3, n => tenuto(n, 3.3, { peso: k => 1 / k ** 1.75, vibra: .0035, ritmo: 4.8, dopo: .1, sale: .34, trema: .03 }), .7],
  batteria: [1, k => { const [s, f] = PELLI[k], L = SR * s | 0, x = new Float32Array(L), R = caso(k.length * 131 + 3), q = {}; for (let i = 0; i < L; i++) x[i] = f(i / SR, R, q); return x; }, 1],
};
export const TIENE = new Set(['violino', 'sax', 'microfono', 'archi']);
// la nota finita: sempre allo stesso volume, con gli ultimi istanti che sfumano (così non scricchiola)
export function onda(id, n) { const [, f, v] = T[id] || T.piano, x = f(n); let m = 1e-6; for (let i = 0; i < x.length; i++) m = max(m, abs(x[i])); const k = v * .9 / m, F = min(x.length, SR * .06 | 0); for (let i = 0; i < x.length; i++) x[i] *= k * min(1, (x.length - i) / F); return x; }
export const RITMO = SR;
const CASSA = new Map(), CODA = [], TETTO = 5.2e6; let gira = 0, peso = 0; // circa 20 MB di note pronte, poi si buttano le più vecchie
function buf(id, n) { const B = banco(); if (!B) return null; const c = id + n; let b = CASSA.get(c); if (!b) { const x = onda(id, n); b = B.C.createBuffer(1, x.length, SR); b.getChannelData(0).set(x); CASSA.set(c, b); peso += x.length; while (peso > TETTO) { const [k, v] = CASSA.entries().next().value; CASSA.delete(k); peso -= v.length; } } else { CASSA.delete(c); CASSA.set(c, b); } return b; }
// prepara in anticipo le note che serviranno, due per volta, senza far saltare un fotogramma
export function prepara(id, L) { for (const n of L) if (!CASSA.has(id + n)) CODA.push([id, n]); if (gira || !CODA.length) return; gira = 1; const giro = () => { const t = performance.now(); while (CODA.length && performance.now() - t < 5) { const [a, b] = CODA.shift(); if (!CASSA.has(a + b) && !buf(a, b)) { CODA.length = 0; break; } } if (CODA.length) setTimeout(giro, 16); else gira = 0; }; setTimeout(giro, 0); }
// suona una nota. t: fra quanti secondi (oppure «ora» esatta dell'orologio audio con { a }), dur: quanto tenerla; torna { via } per lasciarla
export function suona(id, n, { v = .3, t = 0, a, dur, dove } = {}) {
  const B = banco(); if (!B || B.C.state === 'closed') return { via() { } }; const b = buf(id, n); if (!b) return { via() { } };
  const C = B.C, s = C.createBufferSource(), g = C.createGain(), q = max(C.currentTime, a ?? C.currentTime + t); s.buffer = b; g.gain.setValueAtTime(v, q); s.connect(g).connect(dove || B.fx); s.start(q); let chiusa = 0;
  const via = (k = q, r = TIENE.has(id) ? .10 : .22) => { if (chiusa) return; chiusa = 1; const e = max(C.currentTime, k); g.gain.setTargetAtTime(0, e, r / 3); try { s.stop(e + r * 2.4); } catch { /* già finita */ } }; if (dur) via(q + dur); return { via: () => via(C.currentTime) };
}
