// I suoni della pista: il motore che sale di giri, le gomme che stridono, e una polka da corsa con la fisarmonica (scritta apposta per qui).
import { banco, mood } from './audio.js';
const { min, max, abs } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v)), hz = n => 440 * 2 ** ((n - 69) / 12);
let M = null, RU = null;
const rumore = C => { if (RU?.sampleRate === C.sampleRate) return RU; const n = C.sampleRate * 1.4 | 0, b = C.createBuffer(1, n, C.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; return RU = b; };
export function accendi() {
  const b = banco(); if (!b || M) return; const { C, fx } = b, osc = (t, d = 0) => { const o = C.createOscillator(); o.type = t; o.detune.value = d; o.frequency.value = 60; o.start(); return o; }, gan = v => { const g = C.createGain(); g.gain.value = v; return g; }, fil = (t, f, q) => { const h = C.createBiquadFilter(); h.type = t; h.frequency.value = f; h.Q.value = q; return h; };
  const voce = (a, k) => { const o1 = osc('sawtooth', -6), o2 = osc('square', 5), o3 = osc('triangle'), lp = fil('lowpass', 500, 1.1), g = gan(0), am = gan(1), lf = osc('sine'), lg = gan(.35); const g1 = gan(.5), g2 = gan(.30), g3 = gan(.7); o1.connect(g1).connect(lp); o2.connect(g2).connect(lp); o3.connect(g3).connect(lp); lp.connect(am).connect(g).connect(fx); lf.connect(lg).connect(am.gain); return { o1, o2, o3, lp, g, lf, lg, k, stop() { for (const o of [o1, o2, o3, lf]) o.stop(C.currentTime + .4); } }; };
  const ru = (f, q, t = 'bandpass') => { const s = C.createBufferSource(), h = fil(t, f, q), g = gan(0); s.buffer = rumore(C); s.loop = true; s.connect(h).connect(g).connect(fx); s.start(0, Math.random()); return { s, h, g }; };
  M = { C, a: voce(1, 1), b: voce(1, .6), gomme: ru(1750, 2.6), erba: ru(420, .7, 'lowpass'), aria: ru(900, .5) };
}
// q: { v, V, turbo, der, erba, aria, gas, vicino: [distanza, velocità] }
export function gira(q) {
  if (!M) return; const { C } = M, t = C.currentTime, u = cl(q.v / q.V, 0, 1.5), su = q.turbo ? 1.12 : 1, set = (p, v, k = .05) => p.setTargetAtTime(v, t, k), voce = (o, f, g) => { set(o.o1.frequency, f); set(o.o2.frequency, f / 2); set(o.o3.frequency, f * 1.5); set(o.lp.frequency, 260 + f * 5.2); set(o.lf.frequency, max(7, f / 4)); set(o.lg.gain, .42 - .3 * cl(u)); set(o.g.gain, g, .06); };
  voce(M.a, (46 + 98 * u ** .9) * su * (q.aria ? 1.16 : 1), q.muto ? 0 : .021 + .011 * u); const [d, w] = q.vicino || [99, 0]; voce(M.b, 50 + 92 * cl(w / q.V, 0, 1.4), q.muto ? 0 : .019 * cl(1 - d / 13) ** 1.6);
  set(M.gomme.g.gain, q.muto ? 0 : q.der ? .024 : q.stride ? .018 : 0, .04); set(M.gomme.h.frequency, 1500 + 500 * u + (q.car || 0) * 260); set(M.erba.g.gain, q.muto || !q.erba ? 0 : .12 * cl(u * 1.4), .05); set(M.aria.g.gain, q.muto ? 0 : .012 * cl(u) ** 2 + (q.turbo ? .030 : 0), .08);
}
export function spegni() { if (!M) return; const m = M, t = m.C.currentTime; M = null; for (const v of [m.a, m.b]) { v.g.gain.setTargetAtTime(0, t, .06); v.stop(); } for (const v of [m.gomme, m.erba, m.aria]) { v.g.gain.setTargetAtTime(0, t, .06); v.s.stop(t + .4); } }
// ---------------------------------------------------------------- la polka: [accordo (basso, quinta, note), melodia a crome (0 = pausa, -1 = tiene)]
const DO = [48, 43, [64, 67, 72]], SOL = [43, 50, [62, 65, 71]], FA = [41, 48, [65, 69, 72]], LAm = [45, 52, [64, 69, 72]], REm = [50, 45, [65, 69, 74]], MI = [40, 47, [64, 68, 74]];
const A1 = [[DO, [76, 79, 84, 79]], [DO, [81, 79, 76, 0]], [SOL, [74, 77, 83, 77]], [DO, [79, 76, 72, 0]], [DO, [76, 79, 84, 86]], [FA, [84, 81, 77, 81]], [SOL, [79, 77, 74, 71]], [DO, [72, 76, 72, 0]]];
const B1 = [[LAm, [84, 83, 81, 76]], [LAm, [81, 84, 88, -1]], [FA, [86, 84, 81, 77]], [DO, [79, 81, 79, 76]], [REm, [77, 81, 86, 81]], [SOL, [79, 83, 86, 89]], [DO, [88, 86, 84, 79]], [SOL, [86, 83, 79, 0]]];
const C1 = [[LAm, [69, 72, 76, 81]], [MI, [80, 76, 74, 71]], [LAm, [72, 76, 81, 84]], [MI, [83, 80, 76, -1]], [FA, [81, 77, 84, 81]], [DO, [79, 76, 84, 79]], [REm, [77, 74, 81, 77]], [SOL, [79, 81, 83, 86]]];
const PEZZO = [...A1, ...A1, ...B1, ...A1, ...C1, ...B1]; let bat = 0, next = 0; const RIT = { v: 1, su: 0 };
export function brano() {
  const b = banco(); if (!b) return; const { C, mus, tone, box, vm } = b; if (vm < .01) return; if (next < C.currentTime - .5) next = C.currentTime + .08;
  while (next < C.currentTime + .4) { const q = 60 / (142 * RIT.v), t = next, [[ba, qu, ac], me] = PEZZO[bat % PEZZO.length], su = RIT.su, sez = (bat / 8 | 0) % 6, colpo = (t0, d, f, v, ty = 'highpass') => { const s = C.createBufferSource(), h = C.createBiquadFilter(), g = C.createGain(); s.buffer = rumore(C); h.type = ty; h.frequency.value = f; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0005, t0 + d); s.connect(h).connect(g).connect(mus); s.start(t0, Math.random()); s.stop(t0 + d + .02); };
    for (const [k, n] of [[0, ba], [1, qu]]) { tone(mus, t + k * q, n + su, q * .85, .29, 'triangle', { a: .008 }); tone(mus, t + k * q, 42, .10, .30, 'sine', { a: .002, to: 26 }); for (const c of ac) tone(mus, t + (k + .5) * q, c + su, q * .34, .066, 'triangle', { a: .006 }); colpo(t + (k + .5) * q, .05, 7000, .050); if (k) colpo(t + q, .11, 1700, .060, 'bandpass'); if (sez > 1) { colpo(t + (k + .25) * q, .03, 8200, .020); colpo(t + (k + .75) * q, .03, 8200, .024); } }
    me.forEach((n, i) => { if (n <= 0) return; let d = q / 2 * .94; for (let j = i + 1; j < 4 && me[j] === -1; j++) d += q / 2; for (const e of [-8, 7]) tone(mus, t + i * q / 2, n + su, d, .035, 'sawtooth', { a: .022, dt: e }); box(mus, t + i * q / 2, n + su + (sez % 2 ? 12 : 0), .080, .5); if (sez === 3 || sez === 5) tone(mus, t + i * q / 2, n + su - 5 - (n % 2), d, .030, 'triangle', { a: .02 }); });
    next += q * 2; bat++; }
}
export const musica = { parte() { bat = 0; next = 0; RIT.v = 1; RIT.su = 0; mood.brano = brano; }, ultimo() { RIT.v = 1.13; RIT.su = 2; }, ferma() { mood.brano = null; } };
// un colpo di trombetta per il via e la fanfara dell'arrivo
export function bip(verde) { const b = banco(); if (!b) return; const { C, fx, tone, box } = b, t = C.currentTime; for (const e of [-6, 6]) tone(fx, t, verde ? 81 : 69, verde ? .75 : .26, .05, 'square', { a: .006, dt: e }); box(fx, t, verde ? 93 : 81, .16, verde ? 1.2 : .5); }
export function fanfara(bella) { const b = banco(); if (!b) return; const { C, fx, tone, box } = b, t = C.currentTime, N = bella ? [[72, 0], [72, .13], [72, .26], [76, .39], [79, .62], [76, .80], [84, .95]] : [[76, 0], [74, .16], [72, .32], [79, .52]]; for (const [n, d] of N) { for (const e of [-7, 7]) { tone(fx, t + d, n, d === N.at(-1)[1] ? 1.1 : .17, .045, 'sawtooth', { a: .012, dt: e }); if (bella) tone(fx, t + d, n - 5, d === N.at(-1)[1] ? 1.1 : .17, .026, 'sawtooth', { a: .012, dt: e }); } box(fx, t + d, n + 12, .10, .8); } }
export function sale(l) { const b = banco(); if (!b) return; const { C, fx, tone } = b, t = C.currentTime; tone(fx, t, 76 + l * 5, .22, .085, 'triangle', { a: .004, to: 83 + l * 5 }); }
export function spinta(l) { const b = banco(); if (!b) return; const { C, fx, tone, noise } = b, t = C.currentTime; noise(t, .55 + l * .12, .14, 420, .7, 2600); tone(fx, t, 52 + l * 3, .35, .10, 'sawtooth', { a: .01, to: 70 + l * 3 }); }
