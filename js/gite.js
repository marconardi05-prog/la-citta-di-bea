// In macchina lungo la Panoramica: il giro dell’isola e la caccia ai palloncini, per chi ne ha voglia.
import * as T from 'three';
import { Geo, clamp } from './core.js';
import { S, save } from './save.js';
import { PANORAMICA as R, MEZZA } from './tracciato.js';
import { mie } from './parco.js';
import { sfx, note, seq } from './audio.js';
const { sin, cos, PI, min, max, abs, hypot, atan2, random, round } = Math, TAU = PI * 2, V = new T.Vector3(), dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, giraN = i => (i % R.N + R.N) % R.N;
export function setup(g) {
  const B = g.auto, { ui, W } = g, mo = W.motore, C = W.solids, N = 24; let festa = null;
  g.arcoPalloncini = { x: R.X[1352], y: 4.4, z: R.Z[1352], ry: 0 };
  (g.segnali ||= []).push(() => B.car && !g.ride?.auto ? [{ x: B.x, z: B.z, c: '#f5689a', r: 5, ic: 'auto', n: 'La tua macchina', d: 'È dove l’hai lasciata' }] : []);
  // ---------------------------------------------------------------- la caccia ai palloncini: un giro intero, un po' a destra e un po' a sinistra
  const ARCO = 1352, COL = ['#ff5f8a', '#ffc83d', '#4fb0ff', '#8b6fe0', '#3fc48f', '#ff8a4f'];
  const palla = c => { const G = new Geo(); G.at(0, 1.04, 0, 0, [1, 1.16, 1]); G.kind(10, () => G.ball(0, 0, 0, .46, c, 24)); G.up(); G.lathe(0, .50, 0, [[.045, 0], [.012, .05]], c, 8); G.pipe([[0, .50, 0], [.03, .34, .01], [-.02, .18, 0], [.01, .04, 0]], .007, '#fff3e6', 4); return G.build(); };
  const pool = COL.flatMap(c => { const q = palla(c); return [0, 1].map(() => { const m = mo.mobile(q, 'both', g.world); m.visible = false; return m; }); });
  { // l'arco di palloncini: si vede da lontano, e la strada ci passa sotto
    const G = new Geo(), i = ARCO, x = R.X[i], z = R.Z[i], ry = atan2(R.TX[i], R.TZ[i]), w = MEZZA + .55; G.at(x, 0, z, ry); for (const s of [-1, 1]) { G.lathe(s * w, 0, 0, [[.30, 0], [.32, .10], [.22, .20], [.05, .24]], '#fff3e6', 16); G.cyl(s * w, .2, 0, .045, 2.9, '#ffc83d', 8); C.cyl(x + cos(ry) * s * w, z - sin(ry) * s * w, .30, -.5, 1.9); } const n = 30; for (let k = 0; k <= n; k++) { const a = PI * k / n, px = -cos(a) * w, py = 2.95 + sin(a) * 2.5; /* alto abbastanza da passarci sotto anche con la telecamera */ for (const e of [-1, 1]) G.kind(10, () => G.ball(px + cos(a) * e * -.13, py + sin(a) * e * .13, e * .10 * (k % 2 ? 1 : -1), .21 + (k * 7 % 3) * .02, COL[(k + (e > 0 ? 3 : 0)) % 6], 18)); } G.shape('cuore', { rosa: '#ff5f8a' }, 0, 5.95, 0, .95); G.up(); mo.mobile(G.build(), 'both', g.world); }
  function gonfia(ve) { // a gruppetti: tre a destra, due a sinistra, uno in mezzo…
    const L = [], passoP = R.N / (N + 1.2); let lato = 1, resto = 2; for (let k = 0; k < N; k++) { if (!resto) { lato = lato > 0 ? (random() < .75 ? -1 : 0) : 1; resto = 1 + (random() * 3 | 0); } resto--; const i = giraN(round(ARCO + ve * passoP * (k + 1))), l = lato * .98; L.push({ x: R.X[i] - R.TZ[i] * ve * l, z: R.Z[i] + R.TX[i] * ve * l, k }); } return L;
  }
  function gara() { const s = sin(B.h) * R.TX[ARCO] + cos(B.h) * R.TZ[ARCO], ve = s >= 0 ? 1 : -1; festa = { L: gonfia(ve), ve, k: 0, presi: 0, fila: 0, t: 0, lon: 0 }; g.act = { id: 'palloncini', fast: 1, act: 1, mira: () => { const q = festa?.L.find(q => !q.via); return q ? [q.x, 2.0, q.z] : [R.X[ARCO], 3.2, R.Z[ARCO]]; }, update() { } }; sfx.campana?.(); seq([67, 72, 76, 79], .09); ui.big('Palloncini!', 'Prendili tutti e ' + N + ' in un giro', 2200); }
  function sgonfia(finita) { const q = festa; if (!q) return; festa = null; g.act = null; ui.chal(null); for (const m of pool) m.visible = false; if (!finita) return; const p = q.presi, rec = p > (S.best.palloncini || 0); if (rec) S.best.palloncini = p; S.n.palloncini = (S.n.palloncini || 0) + p; const n = g.guadagna('palloncini', p === N ? 18 : p >= 20 ? 13 : p >= 14 ? 9 : p >= 7 ? 5 : 2); sfx.win(); g.hero.joy = 2; g.pet.joy = 2; ui.big(p === N ? 'Tutti presi!' : `${p} palloncini su ${N}`, (n ? `+${n} stelline` : '') + (rec && p < N ? (n ? ' · ' : '') + 'è il tuo record' : ''), 3800); save(); g.emit('palloncini', p); }
  function giocaPalloncini(dt, t) {
    const q = festa; q.t += dt; const s = sin(B.h), c = cos(B.h); let mostra = 0; for (const o of q.L) { if (o.via) continue; const dx = o.x - B.x, dz = o.z - B.z, av = dx * s + dz * c, la = dx * c - dz * s, d = hypot(dx, dz); if (d < 3.2 && abs(la) < B.car.A.largo * .5 + .62 && av < B.car.A.lungo[1] + .15 && av > B.car.A.lungo[0]) { o.via = 1; q.presi++; q.fila++; q.k = max(q.k, o.k + 1); sfx.pop(); note(60 + [0, 2, 4, 7, 9][q.fila % 5] + 12 * min(2, q.fila / 5 | 0), .2, .4); g.fx.burst(o.x, 1.1, o.z, 14, [COL[o.k % 6], '#ffffff', '#ffe9a0'], 3, .2, .7, 2); } else { if (q.passato(o)) { o.via = 1; q.fila = 0; q.k = max(q.k, o.k + 1); } } }
    for (const m of pool) m.visible = false; const usati = new Set(); for (const o of q.L) { if (o.via) continue; if (mostra++ > 5) break; const kc = o.k % 6, m = pool[kc * 2 + (usati.has(kc) ? 1 : 0)]; usati.add(kc); m.visible = true; m.position.set(o.x, .30 + sin(t * 2.2 + o.k) * .06, o.z); m.rotation.set(sin(t * 1.4 + o.k) * .07, t * .5 + o.k, 0); }
    ui.chal({ id: 'palloncini', title: 'Palloncini', sub: `${q.presi} presi · ne restano ${q.L.filter(o => !o.via).length}`, v: q.presi / N, exit: () => sgonfia() }); if (q.L.every(o => o.via)) sgonfia(1);
  }
  // a che punto del giro siamo: l'indice della strada più vicino, contato da dove si è partiti
  function avanzo(dt) { const q = festa; if (!q) return; let m = 1e9, b = q.qui ?? ARCO; const c0 = b; for (let k = -30; k <= 30; k++) { const i = giraN(c0 + k), d = hypot(R.X[i] - B.x, R.Z[i] - B.z); if (d < m) { m = d; b = i; } } const pr = q.qui ?? ARCO; /* chi parte un po' prima dell'arco è a meno qualcosa */ let sal = (b - pr); if (sal > R.N / 2) sal -= R.N; if (sal < -R.N / 2) sal += R.N; q.lon += sal * q.ve; q.qui = b; q.passato = o => q.lon > (R.N / (N + 1.2)) * (o.k + 1) + 9; q.fuori = m > 26 ? (q.fuori || 0) + dt : 0; if (q.fuori > 8) sgonfia(1); /* se va a farsi un giro altrove, la caccia finisce lì */ }
  // il giro dell'isola: si conta quanta Panoramica si è percorsa, sempre nello stesso verso, da quando si è saliti
  let isI = null, isL = 0, isR = 0; function giroIsola() { let m = 9, b = -1; if (isI == null) { for (let i = 0; i < R.N; i += 2) { const d = hypot(R.X[i] - B.x, R.Z[i] - B.z); if (d < m) { m = d; b = i; } } } else for (let k = -24; k <= 24; k++) { const i = giraN(isI + k), d = hypot(R.X[i] - B.x, R.Z[i] - B.z); if (d < m) { m = d; b = i; } } if (b < 0) { if (isI != null && (isR += 1) > 400) { isI = null; isL = 0; } return; } isR = 0; if (isI != null) { let s = b - isI; if (s > R.N / 2) s -= R.N; if (s < -R.N / 2) s += R.N; isL += s; } isI = b; if (abs(isL) >= R.N) { isL = 0; S.n.giri = (S.n.giri || 0) + 1; save(); g.emit('giro', S.n.giri); if (!g.act) { ui.toast('Hai fatto il giro dell’isola', 'auto'); g.guadagna('giro', 8, B.x, B.y + 1.8, B.z); } } }
  // ---------------------------------------------------------------- il tasto in più mentre si guida
  const T2 = { icon: 'dono', label: 'Caccia ai palloncini', fn: gara };
  B.altro = () => { if (g.act || festa || g.modal) return null; const s = abs(sin(B.h) * R.TX[ARCO] + cos(B.h) * R.TZ[ARCO]); return hypot(R.X[ARCO] - B.x, R.Z[ARCO] - B.z) < 13 && s > .5 ? T2 : null; };
  // ---------------------------------------------------------------- mentre si guida
  B.viaggio = (dt, t) => { giroIsola(); if (festa) { avanzo(dt); if (festa) giocaPalloncini(dt, t); } };
  B.fine = () => { if (g.ride) return; isI = null; isL = 0; B.ferma = 0; if (festa) sgonfia(); };
  delete S.gita;
}
