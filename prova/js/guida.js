// Guidare la macchina: salire dallo sportello, sterzare, suonare il clacson, scendere dove si vuole, farsela venire a prendere.
// Lo stick è volante e pedali insieme: avanti si va, di lato si sterza, indietro si frena e poi si fa retromarcia. Sulla Panoramica basta tenere avanti: la macchina segue la strada da sola.
import * as T from 'three';
import { clamp, lerp, ss } from './core.js';
import { dStreet, PIAZZA, P } from './map.js';
import { MEZZA, STRADE, sullaStrada, dStrada } from './tracciato.js';
import { Vettura } from './vettura.js';
import * as VO from './autosuono.js';
import { sfx } from './audio.js';
import { fumetto } from './fumetti.js';
import { S, save } from './save.js';
import { IC } from './ui.js';
const { sin, cos, abs, min, max, hypot, atan2, sign, exp, ceil, floor, tan, PI } = Math, TAU = PI * 2, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, V = new T.Vector3(), V2 = new T.Vector3();
// V: velocità massima (m/s) · acc: quanto spinge · erba: quanto tiene sul prato · molle: quanto dondola
export const DOTI = {
  vespa: { V: 9.6, acc: 1.25, erba: .62, molle: .7 }, cinquecento: { V: 10.8, acc: 1.05, erba: .60, molle: 1.15 }, maggiolino: { V: 11.6, acc: 1.05, erba: .64, molle: 1.1 }, fuoristrada: { V: 11.8, acc: 1.15, erba: 1, molle: 1.25 },
  pulmino: { V: 10.6, acc: .85, erba: .62, molle: 1.4 }, spider: { V: 16, acc: 1.45, erba: .55, molle: .55 }, americana: { V: 13.6, acc: .95, erba: .58, molle: 1.5 }, carrozza: { V: 12.4, acc: 1.1, erba: .95, molle: .9 } };
const SALUTI = ['Che bella macchina!', 'Ciao Bea!', 'Buon viaggio!', 'Mi porti a fare un giro?', 'Che lusso!', 'Bel clacson!'];
export function setup(g) {
  const ui = g.ui, W = g.W, C = W.solids, B = g.auto = { car: null, id: null, x: 0, z: 0, y: 0, h: 0, v: 0, l: 0, w: 0, st: 0, pit: 0, rol: 0, mol: 0, vm: 0, bx: 0, bz: 0, ac: 0, pil: null, ferro: [] };
  // ---------------------------------------------------------------- metterla in città e toglierla
  const solido = on => { if (B.ferro.length) { C.togli(B.ferro); B.ferro = []; } if (!on || !B.car) return; const { lungo: [a, b], largo, alto } = B.car.A; B.ferro = [C.obox(B.x, B.z, B.h, 0, (a + b) / 2, largo * .92, (b - a) / 2 * .97, B.y - .3, B.y + alto * .8)]; };
  B.metti = (id, v, num, x, z, h) => { if (!B.car || B.id !== id || B.car.v !== v || B.num !== num) { B.car?.togli(); B.car = new Vettura(g, id, v, num); B.id = id; B.num = num; } Object.assign(B, { x, z, h, v: 0, l: 0, w: 0, st: 0, pil: null }); solido(false); B.y = C.top(x, z, 1.2, 1, .1).h; B.posa(0); solido(true); cose(); g.W.motore.P.x = 1e9; return B.car; };
  B.togli = () => { solido(false); B.car?.togli(); B.car = null; B.id = null; cose(); };
  // ---------------------------------------------------------------- dove si va a sbattere
  function urto(x, z, r, y, alto) {
    let m = 0, nx = 0, nz = 0; for (let i = floor((x - r) / 6); i <= floor((x + r) / 6); i++) for (let j = floor((z - r) / 6); j <= floor((z + r) / 6); j++) for (const o of C.g.get(i * 1000 + j) || []) {
      if (o.y1 <= y + .17 /* sopra un marciapiede si sale, sopra un'aiuola no */ || o.y0 >= y + alto) continue; const dx = x - o.x, dz = z - o.z; let d, ux, uz; if (o.r != null) { const l = hypot(dx, dz) || .01; d = o.r + r - l; if (d <= m) continue; ux = dx / l; uz = dz / l; }
      else { const a = dx * o.c - dz * o.s, b = dx * o.s + dz * o.c; let ua = a - clamp(a, -o.hx, o.hx), ub = b - clamp(b, -o.hz, o.hz); const l = hypot(ua, ub); if (l > 1e-4) { d = r - l; ua /= l; ub /= l; } else { const ex = o.hx - abs(a), ez = o.hz - abs(b); if (ex < ez) { ua = sign(a) || 1; ub = 0; d = ex + r; } else { ua = 0; ub = sign(b) || 1; d = ez + r; } } if (d <= m) continue; ux = ua * o.c + ub * o.s; uz = -ua * o.s + ub * o.c; }
      m = d; nx = ux; nz = uz; } return m > 0 ? [nx, nz, m] : null;
  }
  // l'acqua, i gradini alti e i salti nel vuoto: la macchina non ci va
  function orlo(x, z, r, y) { let nx = 0, nz = 0; y = C.top(x, z, y, .60, 0).h; /* si misura da dove sta quella ruota: i ponti salgono */ for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, dx = sin(a), dz = cos(a), h = C.top(x + dx * r, z + dz * r, y, .60, 0).h; if (y - h > .72 || h - y > .16 + r * .52) { nx -= dx; nz -= dz; } } const l = hypot(nx, nz); return l > .2 ? [nx / l, nz / l, .10] : null; }
  // chi cammina lì davanti: la macchina frena da sola, e chi è sulla strada si fa da parte
  function gente() { const s = sin(B.h), c = cos(B.h), [z0, z1] = B.car.A.lungo, la = B.car.A.largo; let lib = 99; const guarda = (x, z, a) => { const dx = x - B.x, dz = z - B.z, av = dx * s + dz * c, di = dx * c - dz * s; if (av > 0 && av < z1 + 9 && abs(di) < la + .75) { if (B.v > .4) { const d = av - z1; if (d < 1.4 + B.v * .55) lib = min(lib, max(0, d - .55)); if (a?.giro && d < 5) a.scansa = { x: c * (sign(di) || 1), z: -s * (sign(di) || 1), t: .5 }; } } }; for (const a of g.abitanti || []) if (a.o.visible && !a.bordo && abs(a.x - B.x) < 14 && abs(a.z - B.z) < 14 && abs(a.y - B.y) < 1.6) guarda(a.x, a.z, a); if (B.pil && !g.ride) guarda(g.p.x, g.p.z); return lib; }
  const suErba = () => dStrada(B.x, B.z) > .25 && dStreet(B.x, B.z) > .7 && hypot(B.x - PIAZZA.x, B.z - PIAZZA.z) > PIAZZA.R && !['troc', 'arc', 'wheel', 'cafe', 'caro', 'louvre', 'tower'].some(k => hypot(B.x - P[k].x, B.z - P[k].z) < P[k].r * .9);
  // ---------------------------------------------------------------- un passo. k: { gas -1…1, freno, st -1…1, assist }
  function passo(dt, k) {
    const D = DOTI[B.id], A = B.car.A, wb = B.car.passoRuote, av = abs(B.v), er = B.erba = suErba(), Vm = D.V * (er ? D.erba : 1) * (k.max || 1); let vuole = k.gas >= 0 ? k.gas * Vm : k.gas * 3.6; const lib = gente(); if (lib < 90) { vuole = min(vuole, lib * 1.5); if (B.v > lib * 2.2) k.freno = 1; }
    const v0 = B.v; if (k.freno && B.v > 0) B.v = max(0, B.v - dt * (k.forte || 14)); else if (k.gas > .02 || k.gas < -.02) { const d = vuole - B.v; B.v += d * min(1, dt * (d * k.gas > 0 ? D.acc * (B.v * k.gas < 0 ? 4 : 1) : 1.8)); } else B.v *= exp(-dt * (av < 1 ? 3.2 : .85)); if (abs(B.pend) > .04 && av > .3) B.v -= B.pend * 4.5 * dt; if (!k.gas && abs(B.v) < .05) B.v = 0;
    B.ac = lerp(B.ac, (B.v - v0) / max(dt, .001), min(1, dt * 7)); const sm = lerp(.60, .17, ss(1.5, 13, av)); let st = k.st * sm;
    if (k.aiuto > 0 && B.v > 1.6) { const q = accompagna(3.2 + B.v * .50); if (q != null) st += clamp(q * 1.5, -sm, sm) * k.aiuto; } if (k.punta != null) st = clamp(k.punta * 1.6, -.62, .62);
    B.st += (st - B.st) * min(1, dt * 8); B.w += (B.v * tan(B.st) / wb - B.w) * min(1, dt * 12); B.h += B.w * dt; B.l = (B.l - B.w * B.v * dt * .16) * exp(-dt * (er ? 5 : 8));
    const s = sin(B.h), c = cos(B.h); let vx = s * B.v + c * B.l, vz = c * B.v - s * B.l; const r = A.largo * .90, [z0, z1] = A.lungo, Q = [z1 - r * .9, 0, z0 + r * .9], n = max(1, ceil(hypot(vx, vz) * dt / .22)); let colpo = 0; const via = (q, a, p) => { B.x += q[0] * p; B.z += q[1] * p; const vn = vx * q[0] + vz * q[1]; if (vn < 0) { vx -= q[0] * vn * 1.12; vz -= q[1] * vn * 1.12; colpo = max(colpo, -vn); } if (a) B.h += clamp((q[1] * s - q[0] * c) * -a * p * .55, -.05, .05); };
    if (!k.libero) { for (let i = 0; i < n; i++) { B.x += vx * dt / n; B.z += vz * dt / n; for (const a of Q) { const q = urto(B.x + s * a, B.z + c * a, r, B.y, A.alto); if (q) via(q, a, q[2]); } } for (const a of [Q[0], Q[2]]) { const q = orlo(B.x + s * a, B.z + c * a, r + .22 + av * dt, B.y); if (q) via(q, a, q[2]); } } else { B.x += vx * dt; B.z += vz * dt; }
    if (colpo) { const s2 = sin(B.h), c2 = cos(B.h); B.v = vx * s2 + vz * c2; B.l = (vx * c2 - vz * s2) * .5; } if ((B.bot -= dt) < 0 || !B.bot) B.bot = 0; if (colpo > 2.2 && !B.bot) { B.bot = .6; VO.botta(clamp(colpo / 9, .25, 1)); B.vm -= .5; ui.buzz?.(16); }
    B.freno = !!k.freno && av > .3 || k.gas < 0 && B.v > .3; const vf = abs(st) > .30 && av > .8 ? sign(st) : 0; B.tf = vf && vf === B.fr0 ? B.tf + dt : 0; B.fr0 = vf; B.freccia = B.tf > .25 ? vf : 0;
  }
  // il punto della strada qualche metro più avanti, nella corsia di destra: torna di quanto girare per puntarlo
  function accompagna(av) { const q = sullaStrada(B.x, B.z, 1); if (!q || q.d > MEZZA + .7) return null; const R = q.r, s = sin(B.h), c = cos(B.h), d = s * R.TX[q.i] + c * R.TZ[q.i]; if (abs(d) < .80) return null; const [x, z] = corsia(R, q.i, sign(d), av); return dAng(B.h, atan2(x - B.x, z - B.z)); }
  function corsia(R, i, ve, av, lato = .95) { let j = i + ve * Math.round(av / R.passo); if (R.chiusa) j = (j % R.N + R.N) % R.N; else j = clamp(j, 0, R.N - 1); return [R.X[j] - R.TZ[j] * ve * lato, R.Z[j] + R.TX[j] * ve * lato, j]; }
  // ---------------------------------------------------------------- la mette sulle ruote: segue il terreno, dondola sulle molle
  B.posa = dt => {
    const c = B.car; if (!c) return; const s = sin(B.h), k = cos(B.h), D = DOTI[B.id], y = c.ruote.map(r => { const x = r.x, z = r.z; return C.top(B.x + k * x + s * z, B.z - s * x + k * z, B.y, .46, .02).h; }).map(h => abs(h - B.y) > .9 && dt ? B.y : h), me = L => L.reduce((a, b) => a + b, 0) / (L.length || 1), F = c.ruote.map((r, i) => r.z > .1 ? y[i] : null).filter(q => q != null), I = c.ruote.map((r, i) => r.z <= .1 ? y[i] : null).filter(q => q != null), Sx = c.ruote.map((r, i) => r.x > .1 ? y[i] : null).filter(q => q != null), Dx = c.ruote.map((r, i) => r.x < -.1 ? y[i] : null).filter(q => q != null);
    const f = dt ? min(1, dt * 14) : 1, la = c.passoRuote, pe = (me(F) - me(I)) / la; B.pend = pe; B.y += (me(y) - B.y) * f; B.pit += (-Math.atan(pe) - B.pit) * f; B.rol += (Math.atan((me(Sx) - me(Dx)) / 1.3) - B.rol) * f;
    // le molle: si abbassa di muso quando frena, si piega in curva, saltella sul prato
    const av = abs(B.v), bu = av * (B.erba ? .020 : .0030) * D.molle; if (dt) { B.fa = (B.fa || 0) + av * dt * (B.erba ? 3.4 : 5); const e = min(1, dt * 7), p = clamp(-B.ac * .0045 * D.molle, -.055, .055) + sin(B.fa * 1.3) * bu * .10, ro = clamp(B.w * B.v * .0052 * D.molle, -.075, .075) + sin(B.fa * .9 + 1) * bu * .12; B.bx += (p - B.bx) * e; B.bz += (ro - B.bz) * e; B.vm += (-B.mol * 190 - B.vm * 15) * dt; B.vm += sin(B.fa * 2.1) * bu * 9 * dt; B.mol = clamp(B.mol + B.vm * dt, -.05, .05); }
    c.o.position.set(B.x, B.y + .004, B.z); c.o.rotation.set(B.pit, B.h, B.rol, 'YXZ'); c.b.rotation.set(-B.bx, 0, -B.bz); c.b.position.y = B.mol; c.o.updateMatrixWorld(true);
  };
  const Eu = new T.Euler(0, 0, 0, 'YXZ'), Qu = new T.Quaternion();
  function abordo(dt) { const c = B.car, A = c.A, H = g.hero, r = H.root; c.punto(g.p, A.posti.bea); c.b.getWorldQuaternion(Qu); Eu.setFromQuaternion(Qu, 'YXZ'); r.position.copy(g.p); r.rotation.copy(Eu); g.head = B.h; H.siede = A.posti.siede ?? 1; H.mani = A.posti.mani ?? -1.25; H.update(dt, 0, 0, clamp(-B.st * 2.4, -1.6, 1.6)); c.punto(V, A.posti.pet); Object.assign(ride.pet, { x: V.x, y: V.y, z: V.z, ry: B.h, vola: 0 }); }
  // ---------------------------------------------------------------- al volante
  const ride = { label: 'Scendi', icon: 'giu', auto: 1, rigido: 1, muri: 1, d: 1.3, largo: 0, altro: () => B.altro?.(), pet: { x: 0, y: 0, z: 0, ry: 0 }, off: () => { B.esce = 1; }, update(dt, t) {
    const [ix, iy] = g.modal ? [0, 0] : g.stick(), m = min(1, hypot(ix, iy)), giu = m > .15 && iy < -.45 * m; if (g.jb > 0) { g.jb = 0; suona(); }
    const k = { gas: 0, freno: 0, st: 0, aiuto: 0 }; if (B.esce || B.ferma) { /* ferma: di quanto rallenta da sola per accostare */ k.freno = k.aiuto = 1; k.forte = B.ferma > 1 ? B.ferma : 24; } else if (g.modal) k.freno = 1; else if (m > .12) { if (giu) { if (B.v > .6) k.freno = 1; else k.gas = -m; } else k.gas = m * (.42 + .58 * clamp(iy / m)); k.st = -sign(ix) * abs(ix) ** 1.3; k.aiuto = giu ? 0 : 1 - ss(.10, .38, abs(ix)); }
    passo(dt, k); B.posa(dt); abordo(dt); const av = abs(B.v); g.spd = av; g.ground = true; g.v.set(0, 0, 0);
    B.car.passo(dt, t, { v: B.v, st: B.st, freno: B.freno, freccia: B.freccia, acceso: 1, lampo: B.lampo > 0 ? 1 : 0 }); if (B.lampo > 0) B.lampo -= dt; VO.gira({ v: B.v, V: DOTI[B.id].V, gas: abs(k.gas), erba: B.erba, muto: g.modal > 0, dt });
    // la telecamera sta dietro e segue le curve; più si corre, più si allarga
    if (g.camT <= 0 && av > .5) { g.yaw += dAng(g.yaw, B.h + PI) * min(1, dt * (1.1 + .20 * av)); g.pitch += (.27 - g.pitch) * min(1, dt * 2); } const lu = B.car.A.lungo[1] - B.car.A.lungo[0]; ride.d = lerp(ride.d, 1.02 + lu * .10 + .16 * ss(4, 14, av), min(1, dt * 2)); ride.largo = lerp(ride.largo, 7 * ss(4, 15, B.v), min(1, dt * 2.4));
    if (B.id === 'carrozza' && av > 1 && Math.random() < dt * av * 3) { B.car.punto(V, [(Math.random() - .5) * 1.2, .15, B.car.A.lungo[0]]); g.fx.add(V.x, V.y, V.z, 0, .5 + Math.random() * .6, 0, ['#ffd76a', '#ffc3dc', '#c9b6ff', '#bff0e0'][Math.random() * 4 | 0], .20 + Math.random() * .16, 1.1, -.2); }
    B.viaggio?.(dt, t, av); if (B.esce && av < .5) scendi();
  } };
  function suona() { VO.clacson(B.id, S.auto?.cl); B.lampo = .28; B.vm += .25; let n = 0; for (const a of g.abitanti || []) if (a.o.visible && hypot(a.x - B.x, a.z - B.z) < 10 && abs(a.y - B.y) < 2) { a.salto = 1; if (!a.muto && n < 1 && Math.random() < .6) { n++; const f = SALUTI[Math.random() * SALUTI.length | 0]; setTimeout(() => a.o.visible && fumetto(g, a, f), 260); } } g.emit('clacson', B.id); }
  // un salto da qui a lì, con la schiena dritta e lo sguardo dove serve
  const salto = (dest, dur, alto, guarda, opt = {}) => new Promise(ok => { let t = 0; const da = g.p.clone(), q = new T.Vector3(), H = g.hero, s0 = H.siede || 0; g.v.set(0, 0, 0); g.cine = dt => { t += dt / dur; const k = clamp(t), e = k * k * (3 - 2 * k); dest(q); g.p.lerpVectors(da, q, e); g.p.y += sin(k * PI) * alto; g.head += dAng(g.head, guarda()) * min(1, dt * 12); H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.siede = lerp(s0, opt.siede ?? 0, ss(.35, 1, k)); H.update(dt, alto > .2 ? 0 : 3.2, alto > .2 ? .6 : 0); if (t >= 1) { g.cine = null; ok(); } }; });
  const fermo = sec => new Promise(ok => { let t = 0; g.cine = dt => { t += dt; const H = g.hero; H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.update(dt, 0, 0); if (t >= sec) { g.cine = null; ok(); } }; });
  const fianco = lato => { const A = B.car.A; return V2.set(lato * (A.largo + .52), 0, A.posti.bea[2] - .05).applyMatrix4(B.car.o.matrixWorld); }, tartaInSella = () => { B.car.punto(V, B.car.A.posti.pet); g.petGo = { x: V.x, y: V.y, z: V.z, ry: B.h }; };
  B.sali = async () => {
    if (g.cine || g.ride || g.act || g.busy || !B.car) return; B.pil = null; g.busy = 1; const c = B.car, A = c.A, sp = !!c.sp; g.mani && (g.mani.length = 0); solido(false); const s0 = fianco(1).clone(), ok = !C.hit(s0.x, B.y + .6, s0.z, .28); s0.y = C.top(s0.x, s0.z, B.y + .3, .5, .1).h; const d = hypot(g.p.x - s0.x, g.p.z - s0.z);
    if (ok && d > .35) await salto(q => q.copy(s0), clamp(d / 4.6, .25, .8), 0, () => atan2(s0.x - g.p.x, s0.z - g.p.z) || B.h); if (sp && ok) { c.muovi('sp', 1, .34); VO.sportello(1); await fermo(.26); }
    tartaInSella(); sfx.jump(); await salto(q => c.punto(q, A.posti.bea), .46, sp ? .32 : .62, () => B.h, { siede: A.posti.siede ?? 1 }); if (sp && ok) { c.muovi('sp', 0, .30, () => VO.sportello(0)); } B.vm -= .55;
    g.petGo = null; g.pp.copy(V.set(...A.posti.pet).applyMatrix4(c.b.matrixWorld)); ride.d = 1.3; B.esce = 0; g.ride = ride; g.camT = 0; g.busy = 0; tasto(true); VO.accendi(B.id); g.hero.joy = 1; g.pet.joy = 1; if (!S.seen.guida) { S.seen.guida = 1; g.say('pet', 'Avanti si va, di lato si sterza, indietro si frena.', 5200); } g.emit('guida', B.id);
  };
  // dove si può mettere i piedi scendendo
  function posto() { const A = B.car.A, va = (x, z) => { const q = C.top(x, z, B.y + .4, .6, .05); return q.h > B.y - .7 && q.h < B.y + .7 && !C.hit(x, q.h + .62, z, .30) ? [x, q.h, z] : null; }; for (const [x, z] of [[A.largo + .52, A.posti.bea[2]], [-A.largo - .52, A.posti.bea[2]], [A.largo + .6, A.lungo[0] + .3], [-A.largo - .6, A.lungo[0] + .3], [0, A.lungo[0] - .6], [0, A.lungo[1] + .6]]) { V2.set(x, 0, z).applyMatrix4(B.car.o.matrixWorld); const r = va(V2.x, V2.z); if (r) return [...r, x > .3 ? 1 : 0]; } for (let r = 1.8; r < 7; r += .5) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = va(B.x + sin(a) * r, B.z + cos(a) * r); if (q) return [...q, 0]; } return null; }
  async function scendi() {
    B.esce = 0; if (g.busy) return; const q = posto(); if (!q) { g.say('pet', 'Qui non c’è posto per scendere. Spostiamoci un pochino.'); return; } g.busy = 1; const c = B.car, sp = !!c.sp && q[3]; B.v = B.w = B.l = 0; VO.spegni(); g.ride = null; tasto(false); B.fine?.(); const fatto = new T.Vector3(q[0], q[1], q[2]); g.petGo = { x: ride.pet.x, y: ride.pet.y, z: ride.pet.z, ry: B.h }; const siedi = g.cine = dt => { const H = g.hero; c.punto(g.p, c.A.posti.bea); H.root.position.copy(g.p); H.update(dt, 0, 0); };
    if (sp) { c.muovi('sp', 1, .30); VO.sportello(1); await new Promise(ok => { let t = 0; g.cine = dt => { siedi(dt); if ((t += dt) > .24) { g.cine = null; ok(); } }; }); } g.petGo = null; sfx.jump(); await salto(v => v.copy(fatto), .44, sp ? .30 : .60, () => atan2(fatto.x - B.x, fatto.z - B.z)); g.hero.siede = 0; g.hero.mani = undefined; g.p.copy(fatto); g.v.set(0, 0, 0); g.ground = true; g.safe.copy(g.p); g.hero.root.rotation.set(0, g.head, 0); if (sp) c.muovi('sp', 0, .32, () => VO.sportello(0)); sfx.land(); B.st = 0; solido(true); cose(); ricorda(); g.busy = 0; g.emit('scendi', B.id);
  }
  const ricorda = () => { if (!S.auto || !B.car) return; S.auto.p = [+B.x.toFixed(2), +B.z.toFixed(2), +B.h.toFixed(3)]; save(); }; B.ricorda = ricorda;
  // il tasto grande in basso, mentre si guida, è il clacson
  const js = document.querySelector('#salto'), tasto = on => { if (!js) return; js.innerHTML = on ? IC.clacson : IC.salto; js.setAttribute('aria-label', on ? 'Suona il clacson' : 'Salta, e tieni premuto per planare'); document.body.classList.toggle('inauto', on); };
  // ---------------------------------------------------------------- i tasti accanto alla macchina
  const sale = g.thing({ x: 0, y: 0, z: 0, r: 1.9, pr: .3, icon: 'auto', off: 1, label: () => 'Sali: ' + (B.car?.A.nome || ''), when: () => !!B.car && !B.pil && !g.act && !g.ride, fn: () => B.sali() }), baule = g.thing({ x: 0, y: 0, z: 0, r: 1.0, pr: .1, icon: 'pacco', off: 1, label: 'Apri il bagagliaio', when: () => !!B.car && !B.pil && !g.act && !g.ride && !!g.bagagliaio, fn: () => g.bagagliaio() });
  function cose() { sale.off = baule.off = B.car ? 0 : 1; if (!B.car) return; const A = B.car.A; V2.set(0, 0, A.posti.bea[2]).applyMatrix4(B.car.o.matrixWorld); Object.assign(sale, { x: V2.x, y: B.y, z: V2.z }); const s = A.stiva || [0, 0, A.lungo[0]], fu = A.baga?.asse === 'y' ? [sign(A.baga.p[0]) * (A.largo + .4), 0, (s[2] + A.baga.p[2]) / 2] : [s[0], 0, s[2] > .2 ? A.lungo[1] + .4 : A.lungo[0] - .4]; V2.set(...fu).applyMatrix4(B.car.o.matrixWorld); Object.assign(baule, { x: V2.x, y: B.y, z: V2.z }); B.dietro = { x: V2.x, z: V2.z }; }
  // ---------------------------------------------------------------- «Chiama la macchina»: arriva da sola, lungo la strada
  const vicinoStrada = (x, z) => { let b = null, m = 1e9; for (const R of STRADE) for (let i = 0; i < R.N; i += 2) { const d = hypot(R.X[i] - x, R.Z[i] - z); if (d < m) { m = d; b = { R, i, d }; } } return b; }; B.vicinoStrada = vicinoStrada;
  B.chiama = () => {
    if (!B.car || g.ride) return false; if (hypot(B.x - g.p.x, B.z - g.p.z) < 6) { VO.clacson(B.id, S.auto?.cl); B.vm += .4; ui.toast('È già qui', 'auto'); return true; } const q = vicinoStrada(g.p.x, g.p.z), { R } = q; let mi = null; const lon = Math.round(30 / R.passo); /* arriva dal lato in cui Bea non sta guardando */
    for (const ve of [1, -1]) { let j = q.i - ve * lon; if (R.chiusa) j = (j + R.N) % R.N; else if (j < 0 || j >= R.N) continue; const x = R.X[j] - g.cam.position.x, z = R.Z[j] - g.cam.position.z, a = -(x * -sin(g.yaw) + z * -cos(g.yaw)); if (!mi || a > mi.a) mi = { a, ve, j }; } if (!mi) mi = { ve: q.i > R.N / 2 ? 1 : -1, j: q.i > R.N / 2 ? 0 : R.N - 1 };
    solido(false); const [x, z] = corsia(R, mi.j, mi.ve, 0); Object.assign(B, { x, z, h: atan2(R.TX[mi.j] * mi.ve, R.TZ[mi.j] * mi.ve), v: 5, l: 0, w: 0, st: 0 }); B.y = C.top(x, z, 3, 1, .1).h; B.pil = { R, i: mi.j, a: q.i, ve: mi.ve, t: 0 }; sale.off = baule.off = 1; VO.accendi(B.id); g.W.motore.P.x = 1e9; if (q.d > 14) { ui.toast('La macchina ti aspetta sulla strada', 'auto', 3600); g.vaiA?.([x, B.y, z]); } return true;
  };
  function pilota(dt, t) {
    const p = B.pil, R = p.R; p.t += dt; let m = 1e9, j0 = p.i; for (let k = -4; k <= 14; k++) { let j = p.i + k * p.ve; if (R.chiusa) j = (j + R.N) % R.N; else if (j < 0 || j >= R.N) continue; const d = hypot(R.X[j] - B.x, R.Z[j] - B.z); if (d < m) { m = d; j0 = j; } } p.i = j0; let man = (p.a - p.i) * p.ve; if (R.chiusa) { man = (man % R.N + R.N) % R.N; if (man > R.N * .8) man = 0; } man *= R.passo;
    const [x, z] = corsia(R, p.i, p.ve, 2.6 + B.v * .4), fine = man < .8 || p.t > 16; passo(dt, { gas: fine ? 0 : clamp(man / 12, .22, .85), freno: fine || B.v > man * 1.3 + 1 ? 1 : 0, st: 0, punta: dAng(B.h, atan2(x - B.x, z - B.z)), libero: 1 }); B.posa(dt); B.car.passo(dt, t, { v: B.v, st: B.st, freno: B.freno, acceso: 1 }); const d = hypot(B.x - g.p.x, B.z - g.p.z); VO.gira({ v: B.v, V: DOTI[B.id].V, gas: .4, muto: d > 34 || g.modal > 0, dt });
    if (fine && B.v < .1) { B.pil = null; B.v = 0; VO.spegni(); VO.clacson(B.id, S.auto?.cl); B.vm += .4; solido(true); cose(); ricorda(); }
  }
  // ---------------------------------------------------------------- quando nessuno guida
  g.ups.push((dt, t) => { if (!B.car || g.inside || g.ride === ride) return; if (B.pil) return pilota(dt, t); if (g.ride?.auto) return; if (B.car.anima.length || abs(B.vm) > .004 || abs(B.mol) > .0005 || B.car.kf > .01) { B.v = 0; B.posa(dt); B.car.passo(dt, t, { v: 0, st: B.st * .6 }); } });
}
