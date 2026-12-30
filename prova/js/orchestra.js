// Il gruppo che accompagna: basso, accordi e tamburi scritti da solo sotto a qualsiasi canzone.
import { banco } from './audio.js';
import { suona, prepara } from './strumenti.js';
const basso = r => 36 + ((r - 4 + 12) % 12) + 4, alti = L => L.map(p => 52 + ((p - 4 + 12) % 12)), ora = () => performance.now() / 1000;
// tutto quello che suona sotto: [battito, strumento, nota, volume, durata in battiti]
export function accompagna(c, { acc = 'piano', b = 'basso', tamburi = 1, v = 1 } = {}) {
  const E = []; let s = 0; const N = (t, i, n, k, d) => E.push([s + t, i, n, k * v, d]), P = (t, p, k) => tamburi && N(t, 'batteria', p, k * tamburi, 0);
  for (const [L, d] of c.a) {
    if (L.length) { const r = basso(L[0]), q = basso(L[2]) > r ? basso(L[2]) : basso(L[2]), A = alti(L); let i = 0;
      if (c.st === 'valzer') for (let t = 0; t < d; t++) { const z = t % 3; if (!z) { N(t, b, (t / 3) % 2 ? q : r, .30, 1.4); P(t, 'cassa', .16); } else { for (const n of A) N(t, acc, n, .072, .8); P(t, 'scopa', .10); } }
      else if (c.st === 'ninna') { const G = [r + 12, q + 12, r + 24, A[1] + 12, r + 24, q + 12].map(n => (n > 76 ? n - 12 : n)); N(0, b, r, .26, d); for (let t = 0; t < d; t += .5) N(t, acc, G[i++ % 6], .085, 1.6); }
      else if (c.st === 'arpeggio') { N(0, b, r, .24, 2); [r + 12, q + 12, r + 24].forEach((n, k) => k * .5 < d && N(k * .5, acc, n, .10, 1.6)); }
      else if (c.st === 'galop') for (let t = 0; t < d; t += .5) { if (i++ % 2) { for (const n of A) N(t, acc, n, .072, .35); P(t, 'charleston', .13); } else { N(t, b, t % 2 ? q : r, .28, .5); P(t, 'cassa', .24); if (t % 2 === 1) P(t, 'rullante', .15); } }
      else for (let t = 0; t < d; t++) { const f = Math.round(s + t) % 2; if (!f) { N(t, b, Math.round(s + t) % 4 ? q : r, .28, .9); P(t, 'cassa', .20); } else { for (const n of A) N(t, acc, n, .078, .7); P(t, 'rullante', .085); } if (t + .5 < d) P(t + .5, 'charleston', .05); }
    }
    s += d;
  }
  for (const [t, n] of c.eco || []) E.push([t, acc, n - 12, .11 * v, .8], [t, acc, n, .09 * v, .8]);
  return E.sort((x, y) => x[0] - y[0]);
}
export const melodia = (c, i, { v = .30, ot = 0 } = {}) => { const E = []; let t = 0; for (const [n, d] of c.m) { if (n) E.push([t, i, typeof n === 'string' ? n : n + ot, v, d * .96, 1]); t += d; } return E; };
export const notte = E => { const M = new Map(); for (const [, i, n] of E) { if (!M.has(i)) M.set(i, new Set()); M.get(i).add(n); } for (const [i, s] of M) prepara(i, [...s]); };
// suona una lista di note a tempo, programmandole poco prima: non perde un colpo nemmeno se il gioco è occupato
export class Orchestra {
  constructor(E, q, { dove = 'fx', vol = 1, giri = 1, durata, su, fine } = {}) { Object.assign(this, { E, q, su, fine, giri, i: 0, giro: 0, V: [], t0: ora() + .25, prima: ora() }); this.L = durata ?? Math.max(...E.map(e => e[0] + e[4])); const B = banco(); if (B) { this.bus = B.C.createGain(); this.bus.gain.value = vol; this.bus.connect(B[dove]); this.off = B.C.currentTime - ora(); } }
  tick() {
    if (this.chiusa) return; const B = banco(), n = ora(); if (n - this.prima > .7) { this.t0 += n - this.prima; for (const v of this.V) v[0] += n - this.prima; } this.prima = n; if (B) this.off += (B.C.currentTime - n - this.off) * .06;
    while (this.i < this.E.length) { const e = this.E[this.i], t = this.t0 + e[0] * this.q; if (t > n + .42) break; if (this.bus) suona(e[1], e[2], { v: e[3], a: t + this.off, dur: e[4] ? e[4] * this.q : 0, dove: this.bus }); if (e[5]) this.V.push([t, e]); this.i++; }
    while (this.V.length && this.V[0][0] <= n) this.su?.(this.V.shift()[1]);
    if (this.i >= this.E.length && n > this.t0 + this.L * this.q) { if (++this.giro < this.giri) { this.t0 += this.L * this.q; this.i = 0; } else { const f = this.fine; this.via(.8); f?.(); } }
  }
  get parte() { return Math.max(0, Math.min(1, (ora() - this.t0) / (this.L * this.q))); }
  volume(v) { const B = banco(); if (B && this.bus) this.bus.gain.setTargetAtTime(v, B.C.currentTime, .15); }
  via(r = .25) { if (this.chiusa) return; this.chiusa = 1; const B = banco(), b = this.bus; if (B && b) { b.gain.setTargetAtTime(0, B.C.currentTime, r / 3); setTimeout(() => b.disconnect(), r * 1500 + 600); } }
}
