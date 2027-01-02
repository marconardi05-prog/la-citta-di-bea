// La traversata fra la città e le Maldive Ampezzane. Il mare è uno solo: la città e l'isola stanno alla distanza vera, col sole nello stesso punto del cielo, e volando si passa dall'una all'altra senza fermarsi e senza coprire lo schermo.
// Mentre si vola verso l'isola lei si prepara un pezzetto per volta. In mezzo al mare i due posti si vedono uguali, ed è lì che si danno il cambio.
import * as T from 'three';
import { U, lerp, ss, rng, col, mixc, propGeo } from './core.js';
import { luce, LUCE } from './motore.js';
import { ISOLA, ISO, MARE, mareLargo } from './acquamare.js';
import { VIA } from './mare.js';
import { isolaDalMare, cittaPronta } from './lontano.js';
const { sin, cos, hypot, abs, PI } = Math, TAU = PI * 2, CG = cos(ISOLA.giro), SG = sin(ISOLA.giro);

// lo stesso punto del mare, nelle misure dell'isola e in quelle della città
export const laggiu = (x, z) => { const a = x - ISOLA.x, b = z - ISOLA.z; return [a * CG + b * SG, b * CG - a * SG]; }, quaggiu = (x, z) => [ISOLA.x + x * CG - z * SG, ISOLA.z + x * SG + z * CG];
export const CITTA = (([x, z]) => ({ x, z }))(laggiu(0, 0));
/* a quanti metri dall'isola si danno il cambio, all'andata e al ritorno */ export const ENTRA = 200, ESCE = 216;
// quanto si è in mare aperto: lontano da tutte e due si vola un po' più svelti
export const largo = (citta, isola) => ss(200, 330, citta) * ss(85, 190, isola);
// il lavoro a bocconi: qualche millesimo di secondo per fotogramma, così il volo resta liscio
export const respiri = (ms = 3.5) => { let t0 = performance.now(); return () => performance.now() - t0 < ms ? null : new Promise(f => requestAnimationFrame(() => { t0 = performance.now(); f(); })); };

// le nuvole in fondo al mare, attorno all'isola. Verso la città il cielo resta aperto: si deve vedere
function nubi() {
  const r = rng(31), o = new T.Group(), L = [], cm = luce({ nuvola: .42, rim: .7 }), pa = { nuvola: (c, x, y) => c.setRGB(1, 1, 1).lerp(col('#cfd8ff'), .6 * (1 - ss(-.03, .28, y))) }, q = [], m = new T.Matrix4(), E = new T.Euler(), K = new T.Quaternion(), c = new T.Color(), v = new T.Vector3(), k = new T.Vector3();
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * .2, d = 410 + r() * 190, s = 74 + r() * 84, y = -16 + r() * 8 + (i % 4 === 0 ? 90 + r() * 50 : 0), x = sin(a) * d, z = cos(a) * d; /* mai dove passa l'idrovolante */ const e = Math.max(0, Math.min(1, (x * CITTA.x + z * CITTA.z) / (CITTA.x ** 2 + CITTA.z ** 2))); if (hypot(x - CITTA.x * e, z - CITTA.z * e) > 390 && hypot(x - CITTA.x, z - CITTA.z) > 700) L.push([x, y, z, s, r() * 6]); }
  for (const [n, e] of [['nuvolaA~1', 0], ['nuvolaB~1', 1]]) { const l = L.filter((p, i) => i % 2 === e), h = new T.InstancedMesh(propGeo(n, pa, .5), cm, l.length); l.forEach(([x, y, z, s, ry], i) => h.setMatrixAt(i, m.compose(v.set(x, y, z), K.setFromEuler(E.set(0, ry, 0)), k.set(s, s * .72, s)))); h.frustumCulled = false; o.add(h); q.push(h); }
  let n0 = -1; return { o, ora(n) { if (abs(n - n0) < .02) return; n0 = n; q.forEach((h, e) => { for (let i = 0; i < h.count; i++) h.setColorAt(i, c.copy(mixc(['#ffffff', '#ffe3ea', '#fff2e2'][(i + e) % 3], ['#4d3f9c', '#7a4a9e', '#443a94'][(i + e) % 3], n * .94))); h.instanceColor.needsUpdate = true; }); } };
}

const SU = new T.Vector3(0, 1, 0), LUCI = ['uSole', 'uCielo', 'uTerra', 'uNebC', 'uNeb'];
export class Traversata {
  constructor(g, casa) {
    Object.assign(this, { g, casa, R: null, fa: 0, nb: 0, k: -1, on: 0, luciC: {}, luciR: {}, nC: -1 }); const W = g.W, di = this.di = new T.Group(), qua = this.qua = new T.Group(); this.nubi = nubi();
    /* nella città: il posto dell'isola */ di.position.set(ISOLA.x, MARE, ISOLA.z); di.rotation.y = -ISOLA.giro; g.world.add(di); this.fin = isolaDalMare({ uH: LUCE.uNebC }); di.add(this.fin); this.cn = new T.Group(); this.cn.position.copy(di.position); this.cn.rotation.copy(di.rotation); this.cn.add(this.nubi.o); g.world.add(this.cn);
    /* sull'isola: il mare della città, che si vede finché si è lontani */ qua.position.set(CITTA.x, -MARE, CITTA.z); qua.rotation.y = ISOLA.giro; qua.add(mareLargo(VIA)); this.fondo = this.fondo.bind(this);
    /* quello che si muove nel cielo della città: nella fotografia non c'è, quindi spunta piano */ this.volanti = [...W.whales, ...W.bals].map(o => [o, o.scale.x]); this.vivi();
  }
  // l'isola si prepara mentre si vola: prima i pezzi, poi la scheda grafica, poi le ombre
  async prepara() {
    if (this.R || this.fa) return; this.fa = 1; const { g } = this, st = g.st, re = respiri();
    try {
      const M = await import('./maldive.js'), foto = await cittaPronta(); for (const t of foto || []) { await re(); st.r.initTexture(t); }
      const R = await M.maldive(g, re, this); R.id = 'maldive'; await re(); R.root.add(this.qua); st.scene.add(R.root); await st.scalda(R.root, re); await re(); st.ombreDi(R); (g.stanze ||= new Map()).set('maldive', R); this.qua.removeFromParent(); R.root.traverse(o => { o.lente = 1; }); this.R = R; this.vis = 1; this.fuori();
    } catch (e) { console.error(e); this.male = 1; } this.fa = 0;
  }
  /* l'isola vera nel mare della città */ fuori() { const R = this.R; if (!R) return; R.daFuori(1); this.di.add(R.root); R.root.visible = true; if (!this.g.inside) this.vivi(); }
  // l'isola è stata tolta dalla memoria: si rifarà
  perdi() { this.R = null; }
  // si danno il cambio. Torna dov'è adesso chi vola, e quanto è girato il mondo
  entra() {
    const { g, R } = this; R.daFuori(0); g.st.scene.add(R.root); R.root.add(this.qua, this.nubi.o); R.root.updateMatrixWorld(true); R.root.traverse(o => { o.layers.mask = 1; }); this.k = VIA.value = R.lontana = 1; R.torna = { ...this.casa(), room: null }; g.scena(R, 1); R.prima(); this.vivi(); return { E: R.volo, dove: laggiu, giro: ISOLA.giro, su: -MARE };
  }
  /* comunque si vada via dall'isola: nuvole e mare tornano alla città, e l'isola torna al suo posto nel mare */ lascia() { this.accendi(0); this.cn.add(this.nubi.o); this.qua.removeFromParent(); U.uRiva.value = 1; this.spunta(1); this.q0 = null; this.fuori(); }
  esce(E) { this.g.scena(null, 1); this.aria(1); return { E, dove: quaggiu, giro: -ISOLA.giro, su: MARE }; }
  // ---------------------------------------------------------------- la città vera dietro all'isola: chi vola via la vede davvero, dal posto giusto. Si disegna per prima, con la sua luce e nelle sue misure; l'isola le va sopra
  accendi(on) { if (this.on === on) return; this.on = on; const { g } = this; g.st.fondo = on ? this.fondo : null; /* il mare aperto è uno solo, quello intorno all'isola: della città restano le rive */ for (const m of g.W.mare) if (m.material.depthWrite) m.visible = !on; g.W.sky.visible = true; }
  // chi guarda, nelle misure della città
  occhio() { const a = this.g.cam, c = this.cc ||= a.clone(), [x, z] = quaggiu(a.position.x, a.position.z); c.fov = a.fov; c.aspect = a.aspect; c.updateProjectionMatrix(); c.position.set(x, a.position.y + MARE, z); c.quaternion.setFromAxisAngle(SU, -ISOLA.giro).multiply(a.quaternion); c.updateMatrixWorld(); return c; }
  // le luci della città, messe da parte: si rifanno solo quando cambia l'ora
  luciCitta() { const st = this.g.st; if (abs(this.nC - st.n) < .002) return; this.nC = st.n; st.luceCitta(st.n); st.tinte(); for (const k of LUCI) (this.luciC[k] ||= LUCE[k].value.clone()).copy(LUCE[k].value); st.luci(this.R); }
  fondo() {
    const { g } = this, st = g.st, s = st.scene, mo = g.W.motore, cc = this.occhio(), L = s.children, vis = L.map(o => o.visible), bea = LUCE.uBea.value.w, u0 = U.uLit.value[0], l0 = (this.l0 ||= new T.Vector3()).copy(u0); this.luciCitta();
    for (const o of L) if (!o.isLight) o.visible = o === g.world; /* l'aereo è uno solo: qui c'è quello dell'isola */ const ae = this.qui?.A.o, av = ae?.visible; if (ae) ae.visible = false; this.di.visible = false; g.W.sky.visible = VIA.value > 0; for (const k of LUCI) { (this.luciR[k] ||= LUCE[k].value.clone()).copy(LUCE[k].value); LUCE[k].value.copy(this.luciC[k]); } if (g._l0) u0.copy(g._l0); LUCE.uBea.value.w = 0; mo.om?.usa();
    mo.run(cc, st.r.domElement.height, 1); if (this.nb++ % 20 === 0) mo.velo(1, 1); st.r.render(s, cc);
    L.forEach((o, i) => { o.visible = vis[i]; }); if (ae) ae.visible = av; this.di.visible = true; for (const k of LUCI) LUCE[k].value.copy(this.luciR[k]); u0.copy(l0); LUCE.uBea.value.w = bea; st.om?.usa(); st.vicino();
  }
  // a ogni fotogramma: quanto è lontana l'isola da chi guarda
  vivi(dt = 0) {
    const { g, R } = this, c = g.cam.position; this.nubi.ora(U.uNight.value); /* da qualunque altezza si guardi, stanno in fondo, sull'orizzonte */ this.nubi.o.position.y = Math.max(0, c.y - (g.inside ? 0 : MARE) - 3) * .97;
    if (g.inside && g.inside === R) {
      const d = hypot(c.x, c.z), k = ss(100, 190, d); this.qua.visible = k > 0; if (abs(k - this.k) > .004 || k !== this.k && (k === 0 || k === 1)) { this.k = VIA.value = R.lontana = k; g.st.luci(R); }
      /* vicino alla spiaggia la città è una fotografia; volando via, piano, diventa quella vera */ const vola = !!g.ride?.aereo, q = vola ? ss(48, 86, d) : 0; if (vola && q === 0 && d > 30 && this.nb++ % 3 === 0) g.W.motore.run(this.occhio(), g.st.r.domElement.height, 1); if (q > 0 && !this.on) this.nb = 0; this.accendi(q > 0 ? 1 : 0); if (q !== this.q0) { this.q0 = q; this.spunta(q); } if (q < 1) R.citta.quanto(1 - q, c, q > 0 ? (d + 60) / hypot(c.x - CITTA.x, c.z - CITTA.z) : 1); else if (R.citta.k) R.citta.quanto(0, c, 1);
      if (this.on) { const t = g.t; for (const f of g.W.upd) f(dt, t, this.cc?.position || c); } return;
    }
    if (g.inside) return; const d = hypot(c.x - ISOLA.x, c.z - ISOLA.z), k = 1 + .7 * ss(205, 560, d), f = this.fin; this.di.scale.setScalar(k); ISO.value.z = ISOLA.r * k; /* da lontano è una fotografia; appena l'isola vera è pronta, la fotografia le lascia piano il posto */ this.vis = lerpa(this.vis ?? 1, R && d < 450 ? 0 : 1, dt / 1.6); f.material.uniforms.uC.value = this.vis; f.visible = !!f.pronta && this.vis > 0; if (R && R.root.parent === this.di) R.root.visible = this.vis < 1;
  }
  spunta(q) { q = Math.max(.001, q); for (const [o, s] of this.volanti) o.scale.setScalar(s * q); /* e le nuvole, una per una */ this.cl ||= (() => { const L = []; this.g.W.cloud.traverse(o => { if (o.isInstancedMesh) L.push([o, o.instanceMatrix.array.slice()]); }); return L; })(); for (const [o, A] of this.cl) { const B = o.instanceMatrix.array; for (let i = 0; i < A.length; i++) B[i] = i % 16 < 12 ? A[i] * q : A[i]; o.instanceMatrix.needsUpdate = true; } }
  // volando in mare aperto l'aria è limpida: la città si vede bene anche da lontano
  aria(q) { const { g } = this, c = g.cam.position, k = q ?? (g.inside ? 0 : ss(170, 285, hypot(c.x, c.z - 20))); if (g.inside) return; U.uRiva.value = 1 - k; const f = g.st.scene.fog, n = lerp(130, 900, k); if (abs(f.near - n) < .5) return; f.near = n; f.far = lerp(560, 2000, k); g.st.tinte(); }
}
const lerpa = (a, b, p) => a < b ? Math.min(b, a + p) : Math.max(b, a - p);
