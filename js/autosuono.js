// I suoni delle macchine: ogni motore ha la sua voce, cambia marcia da solo, e ogni clacson è diverso. La carrozza non ha motore: ha ruote di legno e campanelline.
import { banco } from './audio.js';
const { min, max, abs, random } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v));
// base: note del motore da fermo e su di giri (Hz) · sc: quanto scoppietta · tono: quanto è chiusa la voce · m: marce · forza
const VOCI = {
  vespa: { giri: [62, 168], sc: .62, tono: 3.4, m: 3, forza: .85 }, cinquecento: { giri: [44, 118], sc: .55, tono: 3.6, m: 4, forza: .9 }, maggiolino: { giri: [38, 104], sc: .48, tono: 4.0, m: 4, forza: .95 }, fuoristrada: { giri: [31, 86], sc: .40, tono: 4.4, m: 4, forza: 1.05 },
  pulmino: { giri: [35, 92], sc: .46, tono: 4.0, m: 4, forza: 1 }, spider: { giri: [42, 176], sc: .24, tono: 5.6, m: 5, forza: 1.05 }, americana: { giri: [27, 82], sc: .34, tono: 4.6, m: 3, forza: 1.15 }, carrozza: { magica: 1 } };
let M = null, RU = null;
const rumore = C => { if (RU?.sampleRate === C.sampleRate) return RU; const n = C.sampleRate * 1.6 | 0, b = C.createBuffer(1, n, C.sampleRate), x = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .72 + (random() * 2 - 1) * .5; x[i] = l; } return RU = b; };
export function accendi(id) {
  const b = banco(); if (!b || M) return; const { C, fx, noise, tone } = b, V = VOCI[id] || VOCI.cinquecento, t = C.currentTime, gan = v => { const g = C.createGain(); g.gain.value = v; return g; }, fil = (k, f, q) => { const h = C.createBiquadFilter(); h.type = k; h.frequency.value = f; h.Q.value = q; return h; }, osc = (k, d) => { const o = C.createOscillator(); o.type = k; o.detune.value = d; o.frequency.value = 40; o.start(); return o; };
  const ru = (f, q, k = 'bandpass') => { const s = C.createBufferSource(), h = fil(k, f, q), g = gan(0); s.buffer = rumore(C); s.loop = true; s.connect(h).connect(g).connect(fx); s.start(0, random()); return { s, h, g }; };
  M = { C, V, id, m: 0, giri: 0, camb: 0, din: 0, gomme: ru(320, .6, 'lowpass'), aria: ru(1100, .5), nota: 0 };
  if (!V.magica) { // il motorino d'avviamento, e poi prende
    for (let i = 0; i < 4; i++) noise(t + i * .085, .07, .10, 260 + i * 26, 2.4, 160); const o1 = osc('sawtooth', -7), o2 = osc('square', 6), o3 = osc('triangle', 0), lf = osc('sine', 0), lp = fil('lowpass', 240, .9), am = gan(1), lg = gan(V.sc), g = gan(0), a = gan(.46), c = gan(.24), d = gan(.85); o1.connect(a).connect(lp); o2.connect(c).connect(lp); o3.connect(d).connect(lp); lp.connect(am).connect(g).connect(fx); lf.connect(lg).connect(am.gain); M.mot = { o1, o2, o3, lf, lp, lg, g }; M.t0 = t + .36; }
  else [72, 76, 79, 84, 88].forEach((n, i) => tone(fx, t + i * .06, n, .9, .07, 'sine'));
}
// q: { v velocità, V massima, gas 0–1, erba, muto, dt }
export function gira(q) {
  if (!M) return; const { C, V } = M, t = C.currentTime, u = cl(abs(q.v) / q.V, 0, 1.2), set = (p, v, k = .06) => p.setTargetAtTime(v, t, k);
  if (M.mot) { const n = V.m, tot = min(n - .001, u * n * .98); if (M.camb > 0) M.camb -= q.dt; else { const m = tot > M.m + 1 ? M.m + 1 : tot < M.m - .16 ? M.m - 1 : M.m; if (m !== M.m) { M.m = max(0, min(n - 1, m)); M.camb = .28; } }
    const f = cl((tot - M.m) * .72 + (M.m ? .30 : 0) + q.gas * .10), G = M.camb > .12 ? .55 : 1; M.giri += (f * G - M.giri) * min(1, q.dt * 9); const hz = V.giri[0] + (V.giri[1] - V.giri[0]) * M.giri, X = M.mot; set(X.o1.frequency, hz, .04); set(X.o2.frequency, hz / 2, .04); set(X.o3.frequency, hz * 1.5, .04); set(X.lp.frequency, 130 + hz * V.tono * (.75 + .5 * q.gas)); set(X.lf.frequency, max(6.5, hz / 4)); set(X.lg.gain, V.sc * (1 - .55 * M.giri)); set(X.g.gain, q.muto || t < M.t0 ? 0 : V.forza * (.017 + .010 * M.giri + .009 * q.gas), .09); }
  else if (u > .06 && (M.din -= q.dt * (1.6 + u * 5)) < 0 && !q.muto) { M.din = 1; const b = banco(), S = [84, 88, 91, 96, 91, 88, 86, 93]; b?.tone(b.fx, t, S[M.nota++ % 8], .5, .020 + .016 * u, 'sine', { a: .003 }); if (M.nota % 2) b?.noise(t, .05, .05, 300, 2.2, 190); }
  set(M.gomme.g.gain, q.muto ? 0 : (q.erba ? .16 : V.magica ? .11 : .05) * cl(u * 1.3), .08); set(M.gomme.h.frequency, (q.erba ? 380 : 260) + 260 * u); set(M.aria.g.gain, q.muto ? 0 : .020 * cl(u) ** 2, .12);
}
export function spegni() { if (!M) return; const m = M, t = m.C.currentTime; M = null; for (const r of [m.gomme, m.aria]) { r.g.gain.setTargetAtTime(0, t, .07); r.s.stop(t + .5); } if (m.mot) { m.mot.lf.frequency.setTargetAtTime(4, t, .12); for (const o of [m.mot.o1, m.mot.o2, m.mot.o3]) o.frequency.setTargetAtTime(18, t, .14); m.mot.g.gain.setTargetAtTime(0, t + .10, .10); for (const o of [m.mot.o1, m.mot.o2, m.mot.o3, m.mot.lf]) o.stop(t + .9); } }
// ---------------------------------------------------------------- il clacson di ognuna, e gli altri rumori
const CLACSON = { vespa: [[[74, 78], 0, .13], [[74, 78], .19, .22]], cinquecento: [[[69, 73], 0, .14], [[69, 73], .21, .26]], maggiolino: [[[65, 69], 0, .34]], fuoristrada: [[[57, 61], 0, .16], [[57, 61], .23, .40]], pulmino: [[[62, 67], 0, .18], [[60, 65], .22, .36]], spider: [[[67, 71, 74], 0, .12], [[67, 71, 74], .17, .12], [[72, 76, 79], .34, .36]], americana: [[[55, 59, 62, 65], 0, .55]] };
export function clacson(id) { const b = banco(); if (!b) return; const { C, fx, tone, box } = b, t = C.currentTime; if (id === 'carrozza') { [79, 84, 88, 91, 96].forEach((n, i) => box(fx, t + i * .075, n, .10, 1.1)); return; } for (const [N, q, d] of CLACSON[id] || CLACSON.cinquecento) for (const n of N) for (const e of [-5, 5]) tone(fx, t + q, n, d, .030, 'square', { a: .012, dt: e }); }
export const sportello = apre => { const b = banco(); if (!b) return; const { C, fx, tone, noise } = b, t = C.currentTime; if (apre) { noise(t, .035, .16, 2300, 2.2, 1300); noise(t + .05, .10, .05, 700, 1.4, 500); } else { noise(t, .06, .30, 520, 1.2, 180); tone(fx, t, 41, .13, .22, 'sine', { a: .002, to: 31 }); noise(t + .03, .03, .10, 2100, 2.4, 1500); } };
export const botta = k => { const b = banco(); if (!b) return; const t = b.C.currentTime; b.tone(b.fx, t, 45, .16, .22 * k, 'triangle', { a: .002, to: 34 }); b.noise(t, .07, .22 * k, 640, 1.0, 240); };
