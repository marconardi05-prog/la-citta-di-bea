// L'inizio. La prima volta: la città dall'alto, la casetta sul prato, e poi una stanza vuota con gli scatoloni da aprire. Ogni mattina: ci si sveglia nel proprio letto.
import * as T from 'three';
import { Geo, clamp, lerp, ss, mixc } from './core.js';
import { alba } from './ora.js';
import { S, save, today } from './save.js';
import { sfx, seq } from './audio.js';
import { el } from './ui.js';
import { CASA, inMondo } from './villa.js';
import { cuoreSu } from './tetti.js';
import { PIANO } from './interno.js';
import { stanzaIn } from './pianta.js';
import { XG } from './giardino.js';
import { villa, scatoloni } from './mobilia.js';
const PI = Math.PI, { sin, cos, abs, hypot, min } = Math, W0 = '#fffaf0', NASTRO = '#f8e2b4';
export const nuova = () => !S.sto?.ap && !S.sto?.tot && !(S.sto?.c > 0);
// ---------------------------------------------------------------- gli scatoloni del trasloco, tutti in un mucchio
function pacco(G, x, y, z, ry, w, h, d, c, aperto) {
  const bu = mixc(c, '#8a5a34', .30), Z = d / 2, X = w / 2; G.at(x, y, z, ry);
  if (!aperto) { G.box(0, 0, 0, w, h, d, c, { b: .014 }); G.box(0, h - .002, 0, .08, .006, d + .006, NASTRO); for (const s of [-1, 1]) G.box(0, h * .66, s * (Z + .001), .08, h * .34, .006, NASTRO); }
  else {
    const t = .016; G.box(0, 0, 0, w, .02, d, c); for (const s of [-1, 1]) { G.box(0, 0, s * (Z - t / 2), w, h, t, c); G.box(s * (X - t / 2), 0, 0, t, h, d, c); }
    for (const [a, l, p, r] of [[0, w, Z, d], [PI, w, Z, d], [PI / 2, d, X, w], [-PI / 2, d, X, w]]) { G.at(sin(a) * p, h, cos(a) * p, a, 1, .62); G.box(0, 0, 0, l - .02, .012, r * .46, mixc(c, '#ffffff', .12)); G.up(); G.at(sin(a) * p, h, cos(a) * p, a, 1, .62); G.up(); }
  }
  for (const s of [-1, 1]) G.box(s * (X + .001), h * .60, 0, .004, .038, .13, bu); cuoreSu(G, [0, h * .34, Z + .008], [1, 0, 0], [0, 1, 0], min(w, h) * .19, '#ff5f8f'); G.up();
}
function mucchio(G) {
  const A = '#eabf88', B = '#e2b27a', C = '#f2cc9a'; pacco(G, -1.28, 0, -1.98, .14, .74, .58, .60, A); pacco(G, -.38, 0, -2.10, -.10, .64, .46, .54, C, 1); pacco(G, -1.22, .58, -1.96, -.22, .50, .38, .42, '#ffc2d2'); pacco(G, .50, 0, -2.0, .20, .68, .52, .56, B); pacco(G, .53, .52, -1.98, -.28, .42, .30, .36, A, 1); pacco(G, -.92, 0, -1.28, .52, .46, .34, .38, '#c9ecd9');
  // da quelli aperti spunta qualcosa: il paralume, il cuscino, la papera del bagno, una piantina
  G.lathe(-.50, .34, -2.14, [[.15, 0], [.09, .24], [.001, .24]], '#ffe08a', 16); G.rod([-.50, .10, -2.14], [-.50, .36, -2.14], .014, '#c98a55', 6); G.at(-.24, .40, -2.06, .4, 1, -.5); G.box(0, 0, 0, .28, .10, .22, '#ff9fc0', { b: .045 }); G.up();
  G.shape('papera', { pelo: '#ffe07a', ala: '#ffd04a', becco: '#ff9a3f' }, .47, .70, -1.98, .30, .5); G.lathe(.66, .74, -2.02, [[.035, 0], [.05, .09], [.001, .09]], W0, 10); for (const [a, r] of [[.4, .07], [2.5, .08], [4.4, .065]]) G.ball(.66 + sin(a) * .035, .87 + r * .4, -2.02 + cos(a) * .035, r * .7, '#63c26a', 7, 1.5);
}
export function setup(g) {
  const ui = g.ui, prima = nuova(); let sveglia = null, MU = null, cosa = null, urti = [], t0 = 0; g.primaVolta = prima ? 1 : 0;
  const casa = () => { const c = g.miaCasa(), h = g.casaBea(); c.id = 'casa'; c.mole ??= 0; (g.stanze ||= new Map()).set('casa', c); c.torna = { ...h.torna, room: null, porta: h.porta }; return c; };
  const frame = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise(r => setTimeout(r, 400))]);
  // in mezzo alla stanza vuota, davanti agli scatoloni
  const nelMezzo = c => { const [x, z] = inMondo(-.35, -.35); g.p.set(x, PIANO[0], z); g.head = CASA.ry; g.tele = 1; g.tgt.set(x, PIANO[0] + 1, z); };
  // ---------------------------------------------------------------- dietro il sipario: si prepara la casa, così poi non si aspetta
  let desta = 0; g.sveglia = () => alzati().finally(() => { desta = 1; });
  const alzati = async () => {
    const o = S.gg, mattina = !prima && o?.d && o.d !== today(); if (mattina) { alba(); g.st.night(g.night()); } if (!prima && !mattina && S.pos && !S.dove) return; const c = casa(), q = c.ingresso; g.posto(c, q[0], q[1], q[2], q[3], q[4]);
    if (prima) { nelMezzo(c); scatole(1); await frame(); const [X, Z] = inMondo(XG + .15, 9.4); g.posto(null, X, .1, Z, PI / 2, -PI / 2); prepara(); await frame(); return; }
    const L = mattina && g.mobilia.L.find(m => m.p < 2 && /letto/.test(m.a?.az || '')); if (L) sveglia = aLetto(c, L); await frame();
  };
  const era = g.begun; g.begun = () => { era?.(); if (prima) volo(); else if (sveglia) sveglia(); else if (!g.inside && !g.ride) arrivo(); };
  // ogni volta che si apre: dalla copertina la telecamera scende piano fino a Bea
  function arrivo() {
    g.shot = null; g.camera(.016); const A = g.cam.position.clone(), q = g.cam.quaternion.clone(), D = A.clone().sub(g.tgt).setY(0).normalize(), B = A.clone(); for (let i = 1; i <= 12; i++) { const x = A.x + D.x * i, y = A.y + i * .55, z = A.z + D.z * i; if (g.C.hit(x, y, z, .5, true)) break; B.set(x, y, z); }
    let t = 0; const c = g.cam.clone(); c.position.copy(B); c.lookAt(g.tgt); const qb = c.quaternion.clone(), f = dt => { t += dt; const e = ss(0, 1, clamp(t / 1.7)), k = 1 - (1 - e) * (1 - e); g.cam.position.lerpVectors(B, A, k); g.cam.quaternion.slerpQuaternions(qb, q, k); if (t >= 1.7 && g.shot === f) g.shot = null; }; g.shot = f; f(0);
  }
  // ---------------------------------------------------------------- la mattina: un attimo sotto le coperte, poi giù dal letto
  function aLetto(c, m) {
    const p = m.p || 0, [X, Z] = inMondo(m.x, m.z), ry = CASA.ry + m.ry, s = sin(ry), k = cos(ry), y0 = PIANO[p], h = y0 + (m.a.s?.[0] < .62 ? .56 : .62), x = X + s * .10, z = Z + k * .10; if (c.piani[p]) c.vedi(p, 1);
    const [u0, v0] = [m.x, m.z], stanza = stanzaIn(c.f, p, u0, v0, .05), giu = [[0, 1.6], [1.05, .2], [-1.05, .2], [1.05, -.5], [-1.05, -.5], [0, 2.0]].map(([a, b]) => [X + k * a + s * b, Z - s * a + k * b, a, b]).find(([a, b]) => { const u = b - CASA.z, v = CASA.x - a; return stanzaIn(c.f, p, u, v, -.22) === stanza && !c.C.hit(a, y0 + .5, b, .24); }) || [X, Z];
    g.p.set(x, h, z); g.head = ry; g.tele = 1; g.tgt.set(x, h, z); let t = 0, via = 0, desta = 0; const R = g.hero.root;
    g.cine = dt => {
      t += via ? dt : 0; const e = 1 - ss(0, 1, clamp((t - 1.5) / .75)); g.p.set(lerp(giu[0], x, e), lerp(y0, h, e) + sin(e * PI) * .30, lerp(giu[1], z, e)); R.position.copy(g.p); R.rotation.set(-PI / 2 * e, ry, 0, 'YXZ'); g.hero.update(dt, 0, 0, 0); g.v.set(0, 0, 0); g.spd = 0; g.ground = true; g.pet.sleep = t > .8 ? 0 : 1; g.petGo = { x: X + k * .42 - s * .55, y: h - .06, z: Z - s * .42 - k * .55, ry };
      if (t > .8 && !desta) { desta = 1; sfx.squit?.(); g.pet.joy = 1.5; } if (t > 2.3) { g.cine = null; g.petGo = null; g.p.set(giu[0], y0, giu[1]); g.head = ry; g.hero.root.rotation.set(0, ry, 0); g.hero.joy = 1.3; seq([72, 76, 79, 84], .12, .16); }
    };
    return () => { via = 1; };
  }
  // ---------------------------------------------------------------- la prima volta: dalla piazza alla casetta, tutta la città sotto
  const OCCHI = new T.CatmullRomCurve3([[-176, 9.5, 84], [-134, 19, 82], [-94, 24, 83], [-52, 30, 84], [-14, 29, 80], [24, 23, 74], [58, 14, 60], [84, 6.4, 49.6], [97.5, 2.9, 46.7], [106.4, 1.95, 46.05]].map(p => new T.Vector3(...p))), MIRE = new T.CatmullRomCurve3([[-70, 17, 28], [-66, 10, 32], [-42, 9, 24], [-2, 5, 20], [36, 5, 28], [82, 3, 43], [112, 3, 47], [120, 3.2, 47], [120, 3, 47], [120, 2.5, 47]].map(p => new T.Vector3(...p))), E = new T.Vector3(), Q = new T.Vector3(), DU = 11.5; let tv = 0;
  function prepara() { g.modal++; g.shot = dt => { const k = clamp(tv / DU), u = OCCHI.getUtoTmapping(clamp(lerp(ss(0, 1, k), k, .30))); OCCHI.getPoint(u, E); MIRE.getPoint(u, Q); g.cam.position.copy(E); g.cam.lookAt(Q); }; g.cine = dt => { const R = g.hero.root; R.position.copy(g.p); R.rotation.set(0, g.head, 0); g.hero.update(dt, 0, 0, 0); }; }
  function volo() {
    let detto = 0, fine = 0; ui.bars(true, () => { tv = DU; }); const passo = dt => { tv += dt; if (tv > 1.2 && !detto) { detto = 1; g.say('pet', 'Questa è la tua città, Bea.', 2600); } if (tv > 6.6 && detto === 1) { detto = 2; g.say('pet', 'E quella laggiù, piccola piccola, è casa nostra.', 3000); } if (tv >= DU && !fine) { fine = 1; g.ups.splice(g.ups.indexOf(passo), 1); dentro(); } }; g.ups.push(passo);
  }
  async function dentro() {
    const c = g.miaCasa(), h = g.casaBea(); (g.stanze ||= new Map()).set('casa', c); c.prima = () => { delete c.prima; g.shot = null; g.cine = null; ui.bars(false); $detto(); nelMezzo(c); g.modal = Math.max(1, g.modal - 1); };
    g.busy = 0; await g.entra('casa', () => c, h.torna); if (c.torna) c.torna.porta = h.porta; g.primaVolta = 0;
  }
  const $detto = () => document.querySelector('#detto')?.classList.remove('on');
  // ---------------------------------------------------------------- il mucchio c'è finché la casa è vuota: si tocca, e si apre «Arreda»
  function scatole(si) {
    const c = g.casa; if (!c || !!si === !!MU) return; if (si) { const G = new Geo(); mucchio(G); MU = c.mesh(G.build({ k0: 0, k1: 1, tieni: false }), c.mats.both, c.piani[0].gr); MU.position.y = PIANO[0]; const [x, z] = inMondo(-.4, -1.0), [vx, vz] = inMondo(-.4, -2.0); cosa = c.cosa({ x, z, vx, vz, r: 1.5, pr: .5, icon: 'scatola', label: 'Apri gli scatoloni', fn: () => g.arredo.apri() }); urti = [[-.44, -1.99, 1.26, .34, 1.0], [-.92, -1.28, .24, .20, .4]].map(([a, b, hx, hz, h]) => { const [X, Z] = inMondo(a, b); return c.C.obox(X, Z, CASA.ry, 0, 0, hx, hz, PIANO[0] - .1, PIANO[0] + h); }); g.st.ombre?.(c); return; }
    MU.geometry.dispose(); MU.removeFromParent(); MU = null; const i = c.things.indexOf(cosa); if (i >= 0) c.things.splice(i, 1); c.C.togli(urti); urti = []; if (g.inside === c) for (const [a, b] of [[-1.25, -1.95], [-.4, -2.1], [.5, -2]]) { const [x, z] = inMondo(a, b); g.fx.burst(x, .6, z, 9, ['#ffffff', '#f2cc9a', '#ffc2d2'], 1.6, .2, .7, 1.2); } g.st.ombre?.(c);
  }
  // ---------------------------------------------------------------- come ci si muove: una cosa alla volta, e se ne va appena la si fa
  g.comandi = async f => {
    if (S.seen.comandi) return f(); document.body.classList.add('impara'); const dita = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches, una = (lato, testo, fatto, sec) => new Promise(r => { const b = el('div', 'cmd ' + lato, (!dita && lato === 'sx' ? '<i class="tasti"><b>↑</b><b>←</b><b>↓</b><b>→</b></i>' : '<i><b></b></i>') + '<span></span>'); b.querySelector('span').textContent = testo; document.body.append(b); void b.offsetWidth; b.classList.add('on'); let t = 0; const q = dt => { t += dt; if (!fatto(dt) && t < sec) return; g.ups.splice(g.ups.indexOf(q), 1); if (t < sec) { sfx.ok(); b.classList.add('ok'); } setTimeout(() => { b.classList.remove('on'); setTimeout(() => { b.remove(); r(); }, 350); }, t < sec ? 450 : 0); }; g.ups.push(q); });
    let l = 0; await una('sx', dita ? 'Cammina: trascina il pollice qui' : 'Cammina con le frecce, o con W A S D', dt => (l += (g.spd || 0) * dt) > 1.3, 14); let y = g.yaw, p = g.pitch, a = 0; await una('dx', dita ? 'Guarda intorno: trascina qui' : 'Guarda intorno trascinando col mouse', () => { a += abs(g.yaw - y) + abs(g.pitch - p); y = g.yaw; p = g.pitch; return a > .5; }, 9); S.seen.comandi = 1; save(); document.body.classList.remove('impara'); f();
  };
  g.ups.push(dt => {
    if (!desta || (t0 -= dt) > 0) return; /* prima che Bea si svegli non si tocca: dice ancora dov'era ieri */ t0 = .3; const c = g.casa, qui = c && g.inside === c ? 1 : 0; if ((S.dove || 0) !== qui) { S.dove = qui; save(); }
    if (c && !g.cine) scatole(!villa().m.length && scatoloni().length > 0 && !g.arredo?.on);
    if (!g.lavori?.qui()) document.querySelector('.ar-apri')?.classList.toggle('chiama', !!qui && S.sto?.ap === 1 && !S.sto.g);
  });
}
