// Il volo: dal molo della città alle Maldive Ampezzane e ritorno, con l'idrovolante di Bea.
import * as T from 'three';
import { Geo, U, clamp, lerp, ss, mixc } from './core.js';
import { modello, elica, coperchio, MOZZO, POSTO, CERNIERA } from './idrovolante.js';
import { aperto } from './crescendo.js';
import { moloCasa, CASAMOLO } from './molocasa.js';
import { MARE, onda, ISOLA } from './acquamare.js';
import { isoletta } from './lontano.js';
import { Anelli } from './nuoto.js';
import * as Q from './spiaggia.js';
import { scritta } from './isola.js';
import { S, save } from './save.js';
import { sfx, banco, mood } from './audio.js';
import { el } from './ui.js';
import { pilota, cielo } from './pilota.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, W0 = '#fffaf2', V = new T.Vector3(), V2 = new T.Vector3(), N = new T.Vector3(), N2 = new T.Vector3();

// il motore: due note basse che pulsano come le pale, e il vento
export function rumore() {
  const b = banco(); if (!b) return { va() { }, zitto() { } }; const { C, fx } = b, o = [0, 1].map(i => { const q = C.createOscillator(); q.type = i ? 'triangle' : 'sawtooth'; q.frequency.value = 40; return q; }), lp = C.createBiquadFilter(), am = C.createGain(), lfo = C.createOscillator(), lg = C.createGain(), G = C.createGain(); lp.type = 'lowpass'; lp.frequency.value = 260; am.gain.value = .7; lfo.frequency.value = 8; lg.gain.value = .3; lfo.connect(lg); lg.connect(am.gain); o.forEach(q => q.connect(lp)); lp.connect(am); am.connect(G); G.gain.value = 0; G.connect(fx);
  const n = C.createBufferSource(), B = C.createBuffer(1, C.sampleRate, C.sampleRate), D = B.getChannelData(0); let z = 0; for (let i = 0; i < D.length; i++) { z = z * .96 + (Math.random() * 2 - 1) * .04; D[i] = z * 6; } n.buffer = B; n.loop = true; const nf = C.createBiquadFilter(), ng = C.createGain(); nf.type = 'bandpass'; nf.frequency.value = 700; ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(fx); [...o, lfo, n].forEach(q => q.start());
  return { va(gi, ve) { const t = C.currentTime; o[0].frequency.setTargetAtTime(34 + gi * 46, t, .15); o[1].frequency.setTargetAtTime(51 + gi * 70, t, .15); lfo.frequency.setTargetAtTime(6 + gi * 17, t, .2); lp.frequency.setTargetAtTime(170 + gi * 330, t, .2); G.gain.setTargetAtTime(gi > .02 ? .030 + gi * .055 : 0, t, .12); ng.gain.setTargetAtTime(ve * .10, t, .3); nf.frequency.setTargetAtTime(420 + ve * 700, t, .3); }, zitto() { const t = C.currentTime; G.gain.setTargetAtTime(0, t, .25); ng.gain.setTargetAtTime(0, t, .25); setTimeout(() => { try { [...o, lfo, n].forEach(q => q.stop()); G.disconnect(); ng.disconnect(); } catch { /* già fermo */ } }, 1500); } };
}

let FORMA = null; // il modello è uno solo, per la città e per l'isola
export class Aereo {
  constructor(g, padre) {
    this.g = g; const mo = g.W.motore; FORMA ||= { m: modello().build(), e: elica().build(), c: coperchio().build() }; this.o = new T.Group(); this.o.rotation.order = 'YXZ'; padre.add(this.o); const a = this.a = mo.mobile(FORMA.m, 'both', this.o), e = this.e = mo.mobile(FORMA.e, 'both', this.o), c = this.c = mo.mobile(FORMA.c, 'both', this.o); c.castShadow = a.castShadow = e.castShadow = true; c.position.set(...CERNIERA); e.position.set(...MOZZO); e.rotation.order = 'YXZ';
    this.disco = new T.Mesh(new T.CircleGeometry(.98, 32), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uK: { value: 0 }, uTime: U.uTime }, vertexShader: 'varying vec2 vQ; void main() { vQ = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'varying vec2 vQ; uniform float uK, uTime; void main() { float r = length( vQ ) * 2.0, a = atan( vQ.y, vQ.x ), s = .5 + .5 * sin( a * 2.0 - uTime * 31.0 ); float k = smoothstep( 1.0, .95, r ) * smoothstep( .06, .2, r ) * ( .16 + .22 * s * s ); vec3 c = mix( vec3( .74, .48, .30 ), vec3( 1.0, .80, .28 ), smoothstep( .86, .90, r ) ); gl_FragColor = vec4( c, k * uK ); }' })); this.disco.position.set(...MOZZO); this.disco.visible = false; this.o.add(this.disco);
    this.giri = 0; this.vuole = 0; this.liv = null; this.apre = 0; this.ap = 0; /* il coperchio del bagagliaio */ this.scia = new Anelli(g.st.scene, 7); if (padre !== g.world) padre.add(this.scia.o);
  }
  // galleggia: x, z dove sta, onde la funzione del pelo dell'acqua
  galleggia(x, z, ry, onde, t) { const e = 1.1, h = onde(x, z), fx = onde(x + sin(ry) * e, z + cos(ry) * e) - onde(x - sin(ry) * e, z - cos(ry) * e), lx = onde(x + cos(ry) * e, z - sin(ry) * e) - onde(x - cos(ry) * e, z + sin(ry) * e); this.o.position.set(x, h + .015 * sin(t * 1.3), z); this.o.rotation.set(-Math.atan(fx / (2 * e)) * .8 + .008 * sin(t * 1.1), ry, Math.atan(lx / (2 * e)) * .8 + .012 * sin(t * .9), 'YXZ'); }
  gira(dt) { this.ap += (this.apre - this.ap) * min(1, dt * 9); this.c.rotation.x = -1.30 * this.ap; this.giri += (this.vuole - this.giri) * min(1, dt * (this.vuole > this.giri ? 1.6 : .9)); const k = this.giri; this.e.rotation.z -= dt * k * 34; this.e.visible = k < .62; this.disco.visible = k > .25; this.disco.material.uniforms.uK.value = ss(.25, .7, k); }
  sede(v, l) { return v.set(...l).applyMatrix4(this.o.matrixWorld); }
  // Bea al volante, la tartarughina davanti: k quanto è già salita (0 è ancora dov'era, 1 è seduta)
  monta(dt, k, da, h0, vento = 0, gira = 0) {
    const g = this.g, e = ss(0, 1, k), R = g.hero.root, r = this.o.rotation; this.o.updateMatrixWorld(true); this.sede(V, POSTO.bea); g.p.set(lerp(da.x, V.x, e), lerp(da.y, V.y, e) + sin(k * PI) * .95, lerp(da.z, V.z, e)); g.head = h0 + dAng(h0, r.y) * e; g.hero.siede = clamp((k - .62) * 3.2); R.position.copy(g.p); R.rotation.set(r.x * e, g.head, r.z * e, 'YXZ'); g.hero.update(dt, 0, k > 0 && k < 1 ? .5 : 0, gira); if (vento) { g.hero.sw.value.z = -.052 * vento + .014 * vento * sin(g.t * 11); g.hero.sw.value.x = .016 * vento * sin(g.t * 7.3); }
    g.spd = 0; g.v.set(0, 0, 0); g.ground = false; this.sede(V2, POSTO.pet); const q = g.pet.root; g.pp.lerp(V2, k >= 1 ? 1 : min(1, dt * 9)); q.position.copy(g.pp); q.rotation.set(r.x * e, q.rotation.y + dAng(q.rotation.y, r.y) * min(1, dt * 9), r.z * e, 'YXZ'); q.scale.setScalar(1); g.pet.update(dt, 0, k < 1 ? 1 : .15 + .25 * vento);
  }
  libera() { const g = this.g; g.hero.siede = 0; g.hero.root.rotation.set(0, g.head, 0); g.pet.root.rotation.set(0, g.head, 0, 'XYZ'); }
}
// la nuvola che copre lo schermo nel cambio di posto
export const nuvola = (() => { let o = null; return v => { o ||= document.querySelector('.nube') || document.body.appendChild(el('div', 'nube')); o.style.transition = 'none'; o.style.opacity = v; }; })();
// un tratto di volo. P: i punti; o: { vmax, su: decolla da fermo, giu: ammara e si ferma, sale: [da dove, direzione], onde, cam: [[u, angolo, distanza, altezza]…], dice: [[u, frase]…], nube0, nube1 }
export function vola(g, A, P, o) {
  return new Promise(fine => {
    const C = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p)), false, 'centripetal'), L = C.getLength(), vm = o.vmax || 26, ac = o.su ? 5.2 : 0, fr = o.giu ? 4.6 : 0, pre = o.sale ? 1.25 : 0, durata = L / vm + ac / 2 + fr / 2, s = t => { t = clamp(t, 0, durata); let d = 0; const S1 = x => { const k = clamp(x); return k * k * k - k * k * k * k / 2; }; /* l'integrale di ss */ d += t < ac ? ac * S1(t / ac) : ac / 2 + min(t, durata - fr) - ac; if (t > durata - fr) d += fr / 2 - fr * S1((durata - t) / fr); return min(1, d * vm / L); };
    let t = 0, detto = 0, rol = 0, hd0 = null, chiusa = 0, su = 0, giu = o.piano ? 1 : 0; const da = o.sale ? o.sale[0].clone() : null, h0 = o.sale ? o.sale[1] : 0, su2 = rumore(), onde = o.onde || (() => 0), K = o.cam, por = () => g.cam.aspect < .85 ? 1.35 : 1, occ = new T.Vector3(), gua = new T.Vector3(); let nuovo = 1; g.modal++; mood.zitto = 0;
    if (o.dolce) A.giri = A.vuole = 1; const fini = () => { if (chiusa) return; chiusa = 1; g.ui.bars(false); g.cine = null; g.shot = null; delete g.petMove; g.modal--; su2.zitto(); A.scia.posa(0, 0, 0, 0, 0, 0); fine(); };
    g.petMove = () => { }; if (!o.sale && !o.fermo) A.giri = A.vuole = 1;
    const posa = dt => {
      const tv = max(0, t - pre), u = s(tv), u2 = min(1, u + .004); C.getPointAt(u, V); C.getTangentAt(clamp(u, .001, .999), N); C.getTangentAt(clamp(u + 6 / L, .001, .999), N2); const lv = onde(V.x, V.z), acqua = V.y < lv + .10, hd = Math.atan2(N.x, N.z), cur = dAng(hd, Math.atan2(N2.x, N2.z)), v = (s(tv + .05) - s(max(0, tv - .05))) * L / .1; hd0 ??= hd; rol += (clamp(-cur * 2.4, -.62, .62) * (acqua ? .15 : 1) - rol) * min(1, dt * 2.2);
      if (acqua) { A.galleggia(V.x, V.z, hd, onde, g.t); A.o.position.y += .10 * ss(5, 16, v); A.o.rotation.x -= .055 * ss(1, 8, v) * (o.giu && tv > durata / 2 ? .4 : 1); A.o.rotation.z += rol; } else { A.o.position.set(V.x, V.y + .10 * sin(g.t * 1.1) * ss(2, 8, V.y - lv), V.z); A.o.rotation.set(-Math.asin(clamp(N.y, -1, 1)) * .85 - .03, hd, rol + .018 * sin(g.t * .9), 'YXZ'); } A.o.updateMatrixWorld(true);
      A.vuole = o.giu && tv > durata - fr * .5 ? lerp(.25, .5, clamp((durata - tv) / fr * 2)) : t > .5 || !o.sale ? 1 : 0; if (o.giu && tv > durata - .2) A.vuole = 0; A.gira(dt); su2.va(A.giri, ss(4, 26, v) * (acqua ? .4 : 1));
      A.scia.posa(V.x - sin(hd) * 1.5, lv, V.z - cos(hd) * 1.5, hd, acqua ? ss(.4, 4, v) : 0, 1, onde);
      if (acqua && v > 3) { const n = Math.random() < dt * 60 ? 2 : 1; for (let i = 0; i < n; i++) for (const q of [-1, 1]) g.fx.add(V.x + cos(hd) * q * (.45 + Math.random() * .3) - sin(hd) * Math.random() * 1.2, lv + .1, V.z - sin(hd) * q * (.45 + Math.random() * .3) - cos(hd) * Math.random() * 1.2, cos(hd) * q * (1.2 + Math.random() * 2) + sin(hd) * v * .3, 1.2 + v * .14 * Math.random(), -sin(hd) * q * (1.2 + Math.random() * 2) + cos(hd) * v * .3, Math.random() < .6 ? '#ffffff' : '#c9f4ff', .20 + Math.random() * .16, .6, 7); }
      if (o.su && !acqua && !su && v > 6) { su = 1; sfx.whoosh(); } if (o.giu && acqua && !giu && v > 3) { giu = 1; sfx.splash(); g.fx.burst(V.x, lv + .2, V.z, 34, ['#ffffff', '#c9f4ff', '#9fe0ff'], 4.4, .34, 1.0, 8); }
      A.monta(dt, da ? clamp(t / .95) : 1, da || V, h0, ss(5, 20, v), clamp(cur * 3, -2, 2)); if (o.dice && detto < o.dice.length && u > o.dice[detto][0]) g.say('pet', o.dice[detto++][1], 3200); return [u, hd, v];
    };
    g.cine = dt => { t += dt; const [u, hd] = posa(dt); let i = 1; while (i < K.length - 1 && K[i][0] < u) i++; const a = K[i - 1], b = K[i], k = ss(a[0], b[0], u), an = hd + PI + lerp(a[1], b[1], k), di = lerp(a[2], b[2], k) * por(), al = lerp(a[3], b[3], k), p = A.o.position; occ.set(p.x + sin(an) * di, max(p.y + al, onde(p.x, p.z) + .8), p.z + cos(an) * di); gua.set(p.x + sin(hd) * .6, p.y + 1.0, p.z + cos(hd) * .6);
      if (o.nube1) { const r = durata + pre - t; nuvola(clamp(1 - r / .9)); } if (o.nube0) nuvola(clamp(1 - (t - .05) / 1.0)); if (t > durata + pre + (o.giu ? .35 : 0)) fini(); };
    g.shot = dt => { const c = g.cam; if (nuovo) { nuovo = 0; if (!o.sale && !o.dolce) { c.position.copy(occ); g._mira = gua.clone(); } else g._mira = o.dolce ? gua.clone() : g.tgt.clone(); } const k = 1 - Math.exp(-dt * (t < 2 && (o.sale || o.dolce) ? lerp(2.6, 6, o.dolce ? t / 2 : 0) : 6)); c.position.lerp(occ, k); g._mira.lerp(gua, 1 - Math.exp(-dt * 9)); c.lookAt(g._mira); g.hero.root.visible = true; };
    g.ui.bars(true, () => { t = max(t, durata + pre - .02); if (o.nube1) nuvola(1); }); g.cine(0); g.update(.001);
  });
}
// scende sul molo: un saltello, e si riparte a camminare
export function scendi(g, A, a, ry) { return new Promise(fine => { const da = g.p.clone(), h0 = g.head, pa = g.pp.clone(); let t = 0; g.modal++; g.petMove = () => { }; const u0 = g._mira?.clone(); g.cine = dt => { t += dt; const k = clamp(t / .75), e = ss(0, 1, k); A.gira(dt); g.p.set(lerp(da.x, a.x, e), lerp(da.y, a.y, e) + sin(k * PI) * .8, lerp(da.z, a.z, e)); g.head = h0 + dAng(h0, ry) * e; g.hero.siede = clamp(1 - k * 2.4); const R = g.hero.root; R.position.copy(g.p); R.rotation.set(0, g.head, 0); g.hero.update(dt, 0, k < 1 ? .5 : 0, 0); g.v.set(0, 0, 0); const q = g.pet.root; g.pp.lerp(V.set(a.x + cos(ry) * .6, a.y + .55, a.z - sin(ry) * .6), min(1, dt * 5)); q.position.copy(g.pp); q.rotation.set(0, g.head, 0, 'XYZ'); g.pet.update(dt, 0, 1); if (k >= 1) { A.libera(); g.cine = null; delete g.petMove; g.modal--; g.ground = true; g.yaw = ry + PI; g.pitch = .26; g.tgt.set(g.p.x, g.p.y + 1, g.p.z); fine(); } }; }); }

// sull'acqua si volta, col muso al largo, e si accosta al molo di fianco: pronto a ripartire
export const volta = (g, A, [x, z, ry], onde, yaw) => new Promise(f => { const h = A.o.rotation.y, x0 = A.o.position.x, z0 = A.o.position.z, D = 2.3, c = g.cam.position, y0 = Math.atan2(c.x - g.p.x, c.z - g.p.z), p0 = clamp(Math.asin(clamp((c.y - g.p.y - 1) / Math.max(1, c.distanceTo(g.p)), -1, 1)), .1, .5); let t = 0; g.modal++; g.petMove = () => { }; if (yaw != null) { g.yaw = y0; g.pitch = p0; g.tgt.set(g.p.x, g.p.y + 1, g.p.z); }
  g.cine = dt => { t += dt; if (yaw != null) { /* intanto la telecamera le gira dietro, senza stacchi */ const e = ss(0, 1, clamp(t / D)); g.yaw = y0 + dAng(y0, yaw) * e; g.pitch = lerp(p0, .26, e); } const k = ss(0, 1, clamp(t / 1.5)), q = ss(0, 1, clamp((t - .75) / (D - .75))); A.galleggia(lerp(x0, x, q), lerp(z0, z, q), h + dAng(h, ry) * k, onde, g.t); A.gira(dt); A.monta(dt, 1, V, 0); if (t >= D) { g.cine = null; delete g.petMove; g.modal--; f(); } }; });
// un tratto a piedi già scritto: dal punto dov'è fino ad a, con un saltello se c'è un gradino
function passi(g, A, a, ry, fai) { return new Promise(f => { const da = g.p.clone(), h0 = g.head, dx = a.x - da.x, dz = a.z - da.z, L = Math.hypot(dx, dz), D = clamp(L / 3.4, .30, 1.6), v = L / D, verso = L > .15 ? Math.atan2(dx, dz) : ry, R = g.hero.root, salto = Math.abs(a.y - da.y) > .1 ? .34 : 0; let t = 0; g.modal++; g.petMove = () => { }; g.cine = dt => { t += dt; const k = clamp(t / D), e = lerp(k, ss(0, 1, k), .5), s = clamp((k - .35) / .5); A.gira(dt); fai?.(dt); g.p.set(lerp(da.x, a.x, e), lerp(da.y, a.y, ss(0, 1, s)) + sin(s * PI) * salto, lerp(da.z, a.z, e)); g.head += dAng(g.head, k > .80 ? ry : verso) * min(1, dt * 11); g.spd = k < 1 ? v : 0; g.v.set(0, 0, 0); R.position.copy(g.p); R.rotation.set(0, g.head, 0); g.hero.update(dt, k < .94 ? v : 0, salto && s > 0 && s < 1 ? .35 : 0, 0); tarta(g, a, ry, dt); if (k >= 1) { g.cine = null; delete g.petMove; g.modal--; g.spd = 0; g.ground = true; f(); } }; }); }
const tarta = (g, a, ry, dt) => { const q = g.pet.root; g.pp.lerp(V.set(a.x + sin(ry + 2.3) * .75, a.y + .62, a.z + cos(ry + 2.3) * .75), min(1, dt * 4.5)); q.position.copy(g.pp); q.rotation.set(0, q.rotation.y + dAng(q.rotation.y, ry) * min(1, dt * 6), 0, 'XYZ'); g.pet.update(dt, 0, .8); };
// ferma lì, coi piedi al suo posto, finché dura
function fermi(g, A, a, ry, D, fai) { return new Promise(f => { let t = 0; const R = g.hero.root; g.modal++; g.petMove = () => { }; g.cine = dt => { t += dt; A.gira(dt); fai(t, dt); g.p.set(a.x, a.y, a.z); g.head += dAng(g.head, ry) * min(1, dt * 11); g.v.set(0, 0, 0); g.spd = 0; R.position.copy(g.p); R.rotation.set(0, g.head, 0); g.hero.update(dt, 0, 0, 0); tarta(g, a, ry, dt); if (t >= D) { g.cine = null; delete g.petMove; g.modal--; g.ground = true; f(); } }; }); }
// la telecamera mentre carica e scarica: di tre quarti, sul bagagliaio
function vedi(g, A, a, lato) { const o = new T.Vector3(), m = new T.Vector3(), r = A.o.rotation.y; let primo = 1; g.shot = dt => { const por = g.cam.aspect < .85 ? 1.45 : 1, an = r + (lato > 0 ? -.82 : .82), d = 2.55 * por; m.set(lerp(a.x, A.o.position.x, .42), a.y + .52, lerp(a.z, A.o.position.z, .42)); o.set(m.x + sin(an) * d, m.y + 1.02 * por, m.z + cos(an) * d); if (primo) { primo = 0; g._mira = (g._mira || g.tgt).clone(); } g.cam.position.lerp(o, 1 - Math.exp(-dt * 4.2)); g._mira.lerp(m, 1 - Math.exp(-dt * 6)); g.cam.lookAt(g._mira); g.hero.root.visible = true; }; }
// accanto al bagagliaio, in piedi sulla zattera: lato -1 o 1, da che parte dell'aereo sta il molo; y è il piano della zattera
const accosto = (A, lato, y) => { const r = A.o.rotation.y, u = lato * 1.0, w = -.10; return { x: A.o.position.x + cos(r) * u + sin(r) * w, y, z: A.o.position.z - sin(r) * u + cos(r) * w, ry: r - lato * PI / 2 }; };
// il cesto nel bagagliaio, prima di partire. Senza niente dentro al cesto si sale e basta
export async function carica(g, A, lato, y) {
  const C = g.cestino; if (!C?.pieno()) return; const a = accosto(A, lato, y), D = 1.55; g.busy = 1; vedi(g, A, a, lato); A.apre = 1; sfx.tick(); await passi(g, A, a, a.ry); let f = 0;
  await fermi(g, A, a, a.ry, D, t => { if (!f) { f = 1; C.inStiva(A, 1); g.hero.regge = 1; sfx.whoosh(); } if (f === 1 && t > .62) { f = 2; g.hero.regge = 0; } if (f === 2 && t > .85) { f = 3; A.apre = 0; } if (f === 3 && t > 1.15) { f = 4; sfx.tonfo?.(); C.o.visible = false; g.pet.joy = .8; } }); C.o.visible = false; g.shot = null; g.busy = 0;
}
// e all'arrivo: scende sulla zattera, apre, se lo rimette al braccio e va sul molo
export async function scarica(g, A, lato, y, molo, ry) {
  const C = g.cestino; if (C?.st !== 'aereo') return scendi(g, A, molo, ry); const a = accosto(A, lato, y); g.busy = 1; A.o.updateMatrixWorld(true); C.inStiva(A); C.o.visible = false; await scendi(g, A, a, a.ry); vedi(g, A, a, lato); let f = 0;
  await fermi(g, A, a, a.ry, 1.5, t => { if (!f) { f = 1; A.apre = 1; sfx.tick(); C.o.visible = true; } if (f === 1 && t > .38) { f = 2; g.hero.regge = 1; } if (f === 2 && t > .55) { f = 3; C.alBraccio(); sfx.whoosh(); } if (f === 3 && t > .95) { f = 4; g.hero.regge = 0; } if (f === 4 && t > 1.08) { f = 5; A.apre = 0; } if (f === 5 && t > 1.40) { f = 6; sfx.tonfo?.(); } });
  g.shot = null; await passi(g, A, molo, ry); g.yaw = ry + PI; g.pitch = .26; g.busy = 0;
}

// ---------------------------------------------------------------- il molo in città
export const MOLO = { x: -145.4, z: 38, l: 15, y: -.35, ax: -156.6, az: 41.75, ry: -PI / 2 };
export function setup(g) {
  const { W } = g, mo = W.motore, C = W.solids, M = MOLO, G = new Geo(), t0 = () => U.uTime.value;
  { G.at(M.x, MARE, M.z, -PI / 2); Q.pontile(G, -.6, M.l, 1.05, M.y - MARE, [1, 3]); G.up(); C.box(M.x - M.l / 2 + .3, M.z, M.l / 2 + .3, 1.05, -4, M.y); for (const s of [-1, 1]) { if (s > 0) { C.box(M.x - 4.4, M.z + 1.15, 4.4, .07, -4, M.y + .62); C.box(M.x - 13.9, M.z + 1.15, 1.1, .07, -4, M.y + .62); } else C.box(M.x - M.l / 2, M.z - 1.15, M.l / 2, .07, -4, M.y + .62); } C.box(M.x - M.l - .06, M.z, .07, 1.1, -4, M.y + .62);
    /* lo scalino fra il prato e il molo */ G.kind(4, () => { for (let i = 0; i < 3; i++) G.box(M.x + 1.2 - i * .5, -.10 - i * .12 - .07, M.z, .52, .07, 2.0, ['#c98a4f', '#d9a066', '#d59a62'][i], { b: .014, skip: '' }); });
    /* la zattera d'imbarco, fra il molo e lo scafo */ const zx = M.ax - .30; G.kind(4, () => { for (let i = 0; i < 9; i++) G.box(zx, MARE + .34, M.z + 1.12 + i * .235, 2.0, .07, .215, i % 2 ? '#c98a4f' : '#d9a066', { b: .012, skip: '' }); }); for (const s of [-1, 1]) G.kind(10, () => G.pipe([[zx + s * .74, MARE + .16, M.z + 1.05], [zx + s * .74, MARE + .16, M.z + 3.1]], .17, s > 0 ? '#ff8a3f' : '#46c7cf', 12)); C.box(zx, M.z + 2.1, 1.0, 1.0, -4, MARE + .41);
    /* la tettoia con l'insegna, all'inizio del molo */ for (const s of [-1, 1]) { G.kind(4, () => G.lathe(M.x + 1.35, -.3, M.z + s * 1.86, [[.10, 0], [.085, 1.5], [.10, 2.72], [.14, 2.78], [.02, 2.86]], '#b5713c', 10)); C.cyl(M.x + 1.35, M.z + s * 1.86, .12, -1, 2.5); G.ball(M.x + 1.35, 2.62, M.z + s * 1.86, .10, '#ffc83d', 10); for (let i = 0; i < 5; i++) { const a = i * 1.3; G.ball(M.x + 1.35 + sin(a) * .13, .12 + i * .1, M.z + s * 1.86 + cos(a) * .13, .075, ['#ff5f8a', '#46b84f', '#ffc83d', '#46b84f', '#ffffff'][i], 8); } }
    G.kind(4, () => G.box(M.x + 1.35, 1.98, M.z, .10, .56, 3.46, '#f4574f', { b: .04, skip: '' })); G.kind(4, () => G.box(M.x + 1.35, 1.93, M.z, .07, .66, 3.58, '#fffaf2', { b: .03, skip: '' }));
    /* bidoni, valigie, salvagente, bitte */ for (const [x, z, c] of [[M.x - 4.3, M.z - .70, '#46c7cf'], [M.x - 4.95, M.z - .72, '#ffc83d']]) { G.at(x, M.y, z); G.kind(10, () => G.lathe(0, 0, 0, [[.20, 0], [.225, .03], [.215, .06], [.215, .24], [.228, .26], [.215, .28], [.215, .48], [.228, .51], [.20, .54], [.02, .54]], c, 18)); G.up(); C.cyl(x, z, .22, -2, M.y + .54); } for (const [x, z, w, c, r] of [[M.x - 12.6, M.z - .62, .56, '#b56a42', .15], [M.x - 13.4, M.z - .66, .44, '#ff7fa8', -.2]]) { G.at(x, M.y, z, r); G.box(0, 0, 0, w, .38, .22, c, { b: .05 }); for (const s of [-1, 1]) G.box(s * w * .28, -.004, 0, .05, .39, .232, '#8a4f2b', { b: .01, skip: '' }); G.pipe([[-.08, .38, 0], [-.07, .45, 0], [.07, .45, 0], [.08, .38, 0]], .014, '#8a4f2b', 6); G.up(); C.cyl(x, z, .26, -2, M.y + .38); }
    G.at(M.x - 6.2, M.y + .40, M.z - 1.13, 0); G.ring(0, 0, 0, .22, .065, '#ff5f6a', 24, 9, true); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; G.at(sin(a) * .22, cos(a) * .22, 0, 0, 1, 0, -a); G.box(0, -.08, 0, .16, .16, .16, W0, { b: .04, skip: '' }); G.up(); } G.up();
    for (const x of [M.x - 14.85, M.x - 7.22, M.x + .4]) for (const s of [-1, 1]) Q.lanterna(G, x, M.y + .70, M.z + s * 1.09, .9); G.pipe([[M.ax + 2.0, MARE + .55, M.az - .35], [M.ax + 2.3, MARE + .35, M.az - 1.4], [M.ax + 2.4, M.y + .10, M.z + .95]], .022, '#e8cf9a', 6);
    /* l'asta della manica a vento */ G.rod([M.x - M.l + .25, M.y, M.z - .8], [M.x - M.l + .25, M.y + 3.1, M.z - .8], .035, W0, 9); G.ball(M.x - M.l + .25, M.y + 3.14, M.z - .8, .06, '#ffc83d', 9); const o = mo.mobile(G.build(), 'both', g.world); o.castShadow = o.receiveShadow = true; }
  const SC = { root: g.world, Q: g.Q, scene: g.world }; for (const [s, ry] of [[1, PI / 2], [-1, -PI / 2]]) scritta(SC, 'Maldive Ampezzane', { x: M.x + 1.35 + s * .062, y: 2.23, z: M.z, ry, w: 3.0, h: .52, px: 200, c: '#fffaf2', o: 'rgba(120,20,30,.45)' });
  /* la manica a vento, a righe, che si gonfia */ const man = []; { let p = g.world; for (let i = 0; i < 6; i++) { const q = new T.Group(), H = new Geo(), r0 = .20 - i * .018, r1 = r0 - .018; H.at(0, 0, 0, 0, 1, PI / 2); H.lathe(0, 0, 0, [[r0, 0], [r1, .26]], i % 2 ? W0 : '#f4574f', 16); H.lathe(0, 0, 0, [[r1 - .006, .26], [r0 - .006, 0]], i % 2 ? '#ffe9dc' : '#d8443e', 16); H.up(); q.add(mo.mobile(H.build(), 'both', q)); if (!i) q.position.set(M.x - M.l + .25, M.y + 2.92, M.z - .8); else q.position.set(0, 0, .25); p.add(q); p = q; man.push(q); } }
  /* lo scalino fra il molo e la zattera */ G2(g, M);
  const A = g.aereo = new Aereo(g, g.world), onde = (x, z) => onda(x, z, t0()), K = moloCasa(g);
  // i due posti dove sta: dietro la piazza e sotto casa di Bea. L'idrovolante è uno solo, e aspetta al molo più vicino a lei
  const BASI = {
    citta: { scendi: 'Atterra in piazza', ax: M.ax, az: M.az, ry: M.ry, lato: -1, y: MARE + .41, qui: { x: M.ax - .60, y: M.y, z: M.z + .35 }, giu: PI,
      via: [[M.ax, MARE, M.az], [-172, MARE, 43], [-186, MARE, 47], [-203, 4.5, 58], [-212, 15, 96], [-214, 27, 160], [-216, 34, 220]], prima: [[M.ax, MARE, M.az], [-172, MARE, 43], [-186, MARE, 47], [-203, 4.5, 58], [-206, 14, 92], [-186, 21, 138], [-140, 25, 184], [-66, 27, 226], [30, 33, 252], [120, 42, 290]], s: 1,
      acqua: [-196, 49, [-176, 46.4], [M.ax, M.az + 3.8]] },
    casa: { scendi: 'Atterra a casa', ax: K.ax, az: K.az, ry: K.ry, lato: -1, y: MARE + .41, qui: K.qui, giu: K.giu,
      via: [[K.ax, MARE, K.az], [140, MARE, 7], [156, MARE, 5], [174, 4.5, -4], [196, 16, -34], [212, 28, -86], [218, 36, -140]], prima: [[K.ax, MARE, K.az], [140, MARE, 7], [156, MARE, 9], [174, 4.5, 24], [180, 14, 66], [166, 21, 126], [118, 25, 182], [40, 27, 222], [-60, 33, 250], [-150, 42, 280]], s: -1,
      acqua: [176, 3.4, [152, 3.6], [K.ax, K.az - 3.8]] } };
  for (const b of Object.values(BASI)) { const c = cos(b.ry), s = sin(b.ry); b.corpo = [C.cyl(b.ax, b.az, .62, -4, MARE + 1.0)]; for (const k of [-1.2, 1.2]) b.corpo.push(C.cyl(b.ax + s * k, b.az + c * k, .5, -4, MARE + .9)); for (const k of [-1, 1]) b.corpo.push(C.cyl(b.ax + c * k * 2.3 - s * .6, b.az - s * k * 2.3 - c * .6, .42, -4, MARE + .35)); for (const q of b.corpo) q.su = q.y1; }
  // quando l'aereo non è lì, al suo posto c'è solo acqua
  const attracco = b => { for (const q of Object.values(BASI)) for (const o of q.corpo) o.y1 = q === b ? o.su : -4; }; attracco(null);
  let via = 0, B = BASI.citta, qui = null; const dist = b => Math.hypot(g.p.x - b.ax, g.p.z - b.az);
  g.ups.push((dt, t) => { if (g.inside) return; if (!via) { const V1 = aperto('maldive') && dist(BASI.casa) < dist(BASI.citta) ? BASI.casa : BASI.citta; if (V1 !== B && dist(B) > 60) B = V1; if (qui !== B) attracco(qui = B); A.galleggia(B.ax, B.az, B.ry, onde, t); A.vuole = 0; A.gira(dt); } man.forEach((q, i) => { if (!i) q.rotation.set(-.25 + .10 * sin(t * .8), 2.2 + .35 * sin(t * .23), 0, 'YXZ'); else q.rotation.set(.10 + .10 * sin(t * 3.1 - i * .9), .12 * sin(t * 2.3 - i * .8), 0); }); });
  // l'ultimo tratto lo fa da solo: ammara, si accosta, e Bea scende
  const moli = Object.values(BASI);
  // le Maldive si vedono in fondo al mare: dalla spiaggia, e soprattutto in volo
  { const o = mo.mobile(isoletta(), 'both', g.world); o.position.set(ISOLA.x, MARE, ISOLA.z); o.scale.setScalar(ISOLA.k); }
  const VOLO = { cielo: null, onde, isola: { x: ISOLA.x, z: ISOLA.z, r: 74 }, moli, suono: rumore, nube: nuvola, padre: g.world }, ISO = { p: [ISOLA.x, 12, ISOLA.z], nome: 'Maldive Ampezzane' }; (g.segnali ||= []).push(() => via && !g.inside ? [{ x: ISOLA.x, z: ISOLA.z, c: '#ffc83d', far: 1, r: 8 }] : []);
  async function ammara(r) {
    const b = B = r.molo;
    attracco(qui = b); await volta(g, A, [b.ax, b.az, b.ry], onde, b.giu + PI); await scarica(g, A, b.lato, b.y, b.qui, b.giu); via = 0;
  }
  async function laggiu(b, k) { nuvola(1); const Mal = await (g._maldive ||= import('./maldive.js')); A.libera(); S.n.voli = (S.n.voli || 0) + 1; g.emit('volo'); g._atterra = k; await g.entra('maldive', () => Mal.maldive(g), { ...b.qui, head: b.giu, yaw: b.giu + PI }); if (!g.inside) { g.cine = null; nuvola(0); via = 0; } }
  async function parti(b = B, film) {
    if (via || g.busy) return; via = 1; B = b; g.nuota = null; const prima = !S.seen.volo, s = b.s; S.seen.volo = 1; save(); A.galleggia(b.ax, b.az, b.ry, onde, g.t); A.o.updateMatrixWorld(true); await carica(g, A, b.lato, b.y);
    if (!film) { attracco(null); g._maldive ||= import('./maldive.js'); const r = await pilota(g, A, { ...VOLO, cielo: cielo(g, moli), sale: [g.p, g.head], freccia: ISO, spiega: 1 }); if (r.molo) return ammara(r); nuvola(1); }
    else await vola(g, A, prima ? b.prima : b.via, { vmax: 27, su: 1, sale: [g.p, g.head], onde, nube1: 1, cam: (prima ? [[0, 1.25, 7.5, 2.4], [.10, .85, 9, 2.2], [.30, .55, 10, 3.4], [.62, .85, 11, 4.2], [1, .25, 12, 3.6]] : [[0, 1.25, 7.5, 2.4], [.22, .8, 9, 2.4], [.6, .5, 10, 3.2], [1, .2, 11, 3.4]]).map(([u, a, d, h]) => [u, a * s, d, h]), dice: prima ? [[.30, 'Guarda, la città è tutta un’isola!'], [.66, 'E laggiù c’è quella di cioccolata!']] : null });
    await laggiu(b, prima ? 2 : 1);
  }
  // il ritorno: chi è già sull'aereo, sopra le nuvole, arriva in città o sotto casa
  g.tornaDalMare = async () => { B = BASI.casa; via = 1; nuvola(1); await g.esci(); attracco(null); const x = ISOLA.x - 18, z = ISOLA.z - 90, r = await pilota(g, A, { ...VOLO, cielo: cielo(g, moli), posa: [x, 44, z, Math.atan2(-20 - x, 0 - z)], moli: [BASI.casa, BASI.citta], freccia: { p: [K.ax, 5, K.az], nome: 'Casa' } }); if (r.molo) return ammara(r); /* ha cambiato idea ed è tornata verso l'isola */ await laggiu(BASI.casa, 1); };
  for (const b of Object.values(BASI)) g.thing({ x: b.qui.x, z: b.qui.z, y: b.qui.y, vx: b.ax, vz: b.az, r: 2.1, pr: 1, icon: 'aereo', label: 'Guida l’idrovolante', serra: 'maldive', when: () => !via && B === b, fn: () => parti(b) });
  g.volaMaldive = () => parti();
  // da qualunque posto, anche da dentro casa: al molo più vicino, e si parte
  g.portaA = k => { if (k !== 'maldive') return; const b = g.inside === g.mobilia?.casa || dist(BASI.casa) < dist(BASI.citta) ? BASI.casa : BASI.citta; g.viaggia({ ...b.qui, ry: b.giu + PI, poi: () => { if (aperto('maldive')) { B = b; parti(b, 1); } } }); };
}
// fra il molo e la zattera c'è un dislivello: due gradini
function G2(g, M) { const G = new Geo(), mo = g.W.motore, C = g.W.solids, x = M.ax - .60; G.kind(4, () => { G.box(x, MARE + .41, M.z + 1.30, .95, .24, .30, '#d9a066', { b: .014, skip: '' }); }); C.box(x, M.z + 1.30, .48, .17, -4, MARE + .65); const o = mo.mobile(G.build(), 'both', g.world); o.castShadow = o.receiveShadow = true; }
