// La macchina di Bea in città: dove la trova quando apre il gioco, come arriva quando la chiama, la consegna col fiocco, la tettoia accanto al cancello di casa.
import * as T from 'three';
import { Geo, mixc, clamp } from './core.js';
import { S, save } from './save.js';
import { AL_RAMO, POSTO, sullaStrada } from './tracciato.js';
import { PARCO, inUso, mie } from './parco.js';
import { scritta } from './isola.js';
import { baule } from './baule.js';
import { telo } from './telo.js';
import { fuochino } from './garagefx.js';
import { sfx, seq } from './audio.js';
// dove si mette Bea per tirare il telo: davanti, dalla parte dello sportello. Le misure sono quelle di ogni macchina, mezza larghezza e muso
const DAVANTI = id => { const [l, m] = { vespa: [.85, .82], cinquecento: [.80, 1.66], maggiolino: [.85, 1.62], fuoristrada: [.92, 1.58], pulmino: [.92, 1.90], spider: [.86, 1.92], americana: [1.0, 2.24], carrozza: [.85, 1.28] }[id] || [.9, 1.9]; return [l + .95, m + .5]; };
const { sin, cos, PI, max, abs } = Math, TAU = PI * 2, W0 = '#fffaf0', GOLD = '#ffc83d', aspetta = ms => new Promise(r => setTimeout(r, ms));
// ---------------------------------------------------------------- il fiocco: due nodi gonfi, le code, e il nastro che scende sui fianchi
function fiocco(G, c = '#ff4f86') {
  const d = mixc(c, '#8a1a4a', .30), l = mixc(c, '#ffffff', .20), W = .17, nastro = (P, w, c1, c2) => { for (let i = 0; i < P.length - 1; i++) { const [x0, y0, z0 = 0, k0 = 1] = P[i], [x1, y1, z1 = 0, k1 = 1] = P[i + 1], a = [x0, y0, z0 - w * k0], b = [x1, y1, z1 - w * k1], e = [x1, y1, z1 + w * k1], f = [x0, y0, z0 + w * k0]; G.quad(a, b, e, f, c1); G.quad(f, e, b, a, c2); } };
  // le due asole: strette al nodo, larghe e gonfie in fuori; dentro il nastro è più scuro
  for (const s of [-1, 1]) for (const [R, H, a, w] of [[.52, .23, .42, 1], [.34, .15, .95, .8]]) { const P = [], n = 18; for (let i = 0; i <= n; i++) { const k = i / n * TAU, u = (1 - cos(k)) / 2, x = R * u, y = sin(k) * H * Math.pow(u, .62); P.push([s * (x * cos(a) - y * sin(a)), .06 + x * sin(a) + y * cos(a), 0, (.34 + .66 * Math.pow(u, .5)) * w]); } s > 0 ? nastro(P, W * .62, d, l) : nastro(P, W * .62, l, d); }
  // le code, che cadono sui lati con la punta a coda di rondine
  for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 8; i++) { const k = i / 8; P.push([s * (.04 + k * .46), .05 + .05 * sin(k * PI) - k * k * .10, .10 + k * .20, .5 + k * .5]); } s > 0 ? nastro(P, W * .52, d, c) : nastro(P, W * .52, c, d); }
  G.at(0, .075, 0, 0, [1, .86, 1.25]); G.ball(0, 0, 0, .092, l, 18); G.up();
}
// ---------------------------------------------------------------- la tettoia: quattro pali bianchi, il tetto viola come quello del castelletto, il glicine
function tettoia(G, F) {
  const X = 1.78, Z = 2.62, H = 2.62, VI = '#8f63d6', V2 = '#7a4fc4';
  for (const a of [-1, 1]) for (const b of [-1, 1]) { G.box(a * X, 0, b * Z, .24, .10, .24, '#efe2f3', { b: .02 }); G.lathe(a * X, .10, b * Z, [[.085, 0], [.085, .05], [.062, .08], [.056, H - .42], [.075, H - .36], [.095, H - .30], [.095, H - .24]], W0, 14); G.pipe([[a * X, H - .75, b * Z], [a * (X - .16), H - .42, b * Z], [a * (X - .50), H - .22, b * Z]], .030, W0, 6); }
  for (const a of [-1, 1]) G.box(a * X, H - .24, 0, .15, .15, Z * 2 + .46, '#fff3e6', { b: .02 }); for (const b of [-1, 0, 1]) G.box(0, H - .22, b * Z, X * 2 + .2, .13, .13, '#fff3e6', { b: .02 });
  // le due falde di tegole, sopra e sotto, col bordo d'oro e i cuori sul colmo
  const e = .34, h1 = .92, xo = X + e, zo = Z + .40, y0 = H - .10 - e * h1 / X, y1 = H - .10 + h1; G.kind(1, () => { G.quad([-xo, y0, zo], [0, y1, zo], [0, y1, -zo], [-xo, y0, -zo], VI, [.92, 1, 1, .92]); G.quad([0, y1, zo], [xo, y0, zo], [xo, y0, -zo], [0, y1, -zo], VI, [1, .92, .92, 1]); }); G.quad([0, y1 - .05, zo], [-xo, y0 - .05, zo], [-xo, y0 - .05, -zo], [0, y1 - .05, -zo], '#ffe9d6', [.8, .9, .9, .8]); G.quad([xo, y0 - .05, zo], [0, y1 - .05, zo], [0, y1 - .05, -zo], [xo, y0 - .05, -zo], '#ffe9d6', [.9, .8, .8, .9]);
  for (const z of [-zo, zo]) for (const a of [-1, 1]) G.rod([0, y1, z], [a * xo, y0, z], .050, W0, 7); for (const a of [-1, 1]) G.rod([a * xo, y0, -zo], [a * xo, y0, zo], .045, W0, 7); G.rod([0, y1 + .02, -zo], [0, y1 + .02, zo], .055, V2, 8); for (const z of [-zo, zo]) G.ball(0, y1 + .04, z, .085, GOLD, 12); for (const z of [zo - .05]) { const o = [0, H + .10, z]; G.quad([-X * .96, H - .10, z], [X * .96, H - .10, z], [.02, y1 - .10, z], [-.02, y1 - .10, z], '#fff0f6'); G.at(...o); G.shape('cuore', { rosa: '#ff7fa8' }, 0, .22, .03, .34); G.up(); } G.quad([X * .96, H - .10, -zo + .05], [-X * .96, H - .10, -zo + .05], [-.02, y1 - .10, -zo + .05], [.02, y1 - .10, -zo + .05], '#fff0f6');
  // ai pali di dietro: il secchio con la spugna, il tubo arrotolato. In fondo resta aperto: lì si carica il bagagliaio
  G.at(-.62, 0, 0); G.lathe(-1.18, 0, -Z + .36, [[.13, 0], [.17, .26], [.185, .27], [.165, .27], [.15, .23], [.001, .23]], ['#5fb6ff', '#5fb6ff', '#ffffff', '#ffffff', '#dff4ff', '#dff4ff'], 18); G.pipe([[-1.355, .25, -Z + .36], [-1.30, .42, -Z + .36], [-1.06, .42, -Z + .36], [-1.005, .25, -Z + .36]], .010, '#cfd6e6', 5); for (const [x, z, r] of [[-1.22, .32, .045], [-1.12, .40, .055], [-1.24, .42, .035]]) G.ball(x, .25, -Z + z, r, '#ffffff', 8); G.box(-1.16, .0, -Z + .66, .17, .09, .12, '#ffd34f', { b: .025 }); G.up();
  G.at(X, .74, -Z + .10, 0, 1, PI / 2); for (let i = 0; i < 3; i++) G.ring(0, .02 + i * .035, 0, .19 - i * .02, .020, '#46b87a', 26, 7); G.up(); G.pipe([[X, .55, -Z + .13], [X + .05, .12, -Z + .22], [X + .02, .03, -Z + .55], [X - .06, .03, -Z + .78]], .020, '#46b87a', 6);
  for (const a of [-1, 1]) { const x = a * (X - .20), y = H - .42, z = Z; G.rod([x, H - .24, z], [x, y, z], .008, GOLD, 4); G.lathe(x, y - .20, z, [[.055, 0], [.075, .02], [.075, .15], [.04, .20], [.012, .22]], GOLD, 8); G.lit(1, () => G.ball(x, y - .11, z, .062, '#fff3c0', 10)); }
  // il glicine su un fianco: grappoli lilla e foglie
  let k = 7; const R = () => (k = (k * 16807) % 2147483647) / 2147483647; for (const [sx, n] of [[-1, 34], [1, 16]]) for (let i = 0; i < n; i++) { const z = -Z + (i + .5) / n * Z * 2, x = sx * (X + .10 + R() * .16), y = H - .16 - R() * .05; F.ball(x, y, z, .10 + R() * .06, ['#5fae5a', '#7cc46a', '#4c9a50'][i % 3], 7, .8); if (i % 2) for (let j = 0; j < 4; j++) F.ball(x + (R() - .5) * .04, y - .10 - j * .075, z + (R() - .5) * .04, .062 - j * .011, ['#b79af0', '#cdb6f8', '#a585e6'][(i + j) % 3], 7); }
}
export function setup(g) {
  const B = g.auto, W = g.W, mo = W.motore, C = W.solids, inC = (a, b) => [POSTO.x + a * cos(POSTO.ry) + b * sin(POSTO.ry), POSTO.z - a * sin(POSTO.ry) + b * cos(POSTO.ry)]; let tet = null, fio = null;
  // il cartello c'è dal primo giorno: un posto vuoto fa venire voglia
  { const G = new Geo(), [x, z] = inC(-2.35, 2.75), ry = POSTO.ry; G.at(x, 0, z, ry); G.rod([0, 0, 0], [0, 1.18, 0], .040, W0, 8); G.ball(0, 1.22, 0, .062, GOLD, 10); G.kind(4, () => G.box(0, .72, .045, .98, .40, .055, '#f2b872', { b: .03 })); G.up(); mo.mobile(G.build(), 'both', g.world); C.cyl(x, z, .10, -.5, 1.2); scritta({ root: g.world, Q: g.st.Q, scene: g.st.scene }, 'Posto auto', { x: x + sin(ry) * .076, y: .92, z: z + cos(ry) * .076, ry, w: .90, h: .34, px: 250, c: '#6a3550', o: 'rgba(255,250,240,.55)' }); }
  function monta(fa) {
    if (tet) return; const G = new Geo(), F = new Geo(); tettoia(G, F); const o = new T.Group(); o.position.set(POSTO.x, 0, POSTO.z); o.rotation.y = POSTO.ry; g.world.add(o); mo.mobile(G.build(), 'both', o); mo.mobile(F.build(), 'both', o); o.updateMatrixWorld(true); tet = o; for (const a of [-1.78, 1.78]) for (const b of [-2.62, 2.62]) { const [x, z] = inC(a, b); C.cyl(x, z, .10, -.5, 2.5); } mo.pr = 0; mo.P.x = 1e9;
    if (fa) { let t = 0; o.scale.setScalar(.01); const f = dt => { t += dt; const k = clamp(t / .7), e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; o.scale.setScalar(max(.01, e)); if (k >= 1) { o.scale.setScalar(1); g.ups.splice(g.ups.indexOf(f), 1); } }; g.ups.push(f); fuochino(g, POSTO.x, 1.4, POSTO.z); }
  }
  const incasa = () => [...inC(0, -.12), POSTO.ry], libera = (x, z) => !C.hit(x, .7, z, .5) && abs(C.top(x, z, 3, 1, .2).h) < 1.9;
  // la macchina giusta, del colore giusto, al suo posto. Se cambia modello torna sotto la tettoia
  B.aggiorna = dove => { const u = inUso(); if (!u) return B.togli(); if (B.id === u.id && B.car?.v === u.v && B.num === u.n && !dove) return; const p = S.auto.p, stessa = B.id === u.id, q = dove || (stessa && B.car ? [B.x, B.z, B.h] : p && libera(p[0], p[1]) ? p : incasa()); togliFiocco(); B.metti(u.id, u.v, u.n, ...q); };
  B.incasa = () => { const u = inUso(); if (u) B.metti(u.id, u.v, u.n, ...incasa()); };
  g.chiamaAuto = async () => {
    const u = inUso(); if (!u) return; if (g.ride?.auto) return; if (g.inside?.id === 'maldive') return g.say('pet', 'Fin qui le macchine non arrivano.'); if (g.inside) { g.esci(); for (let i = 0; i < 90 && (g.inside || g.busy || g.cine); i++) await aspetta(80); if (g.inside) return; }
    B.aggiorna(); if (B.chiama()) sfx.fischio?.();
  };
  // sul bordo della strada, se la macchina è lontana, basta un tasto: arriva lei
  let conto = 0, vicina = 0; const fischia = g.thing({ x: 0, y: 0, z: 0, r: 2, pr: -.8, sola: 1, icon: 'auto', label: 'Chiama la macchina', when: () => vicina && !g.act && !g.ride && !B.pil, fn: () => { vicina = 0; g.chiamaAuto(); } });
  g.ups.push(dt => { if (g.inside) { vicina = 0; return; } fischia.x = g.p.x; fischia.y = g.p.y; fischia.z = g.p.z; if ((conto -= dt) > 0) return; conto = .5; vicina = !!B.car && !g.ride && !B.pil && Math.hypot(B.x - g.p.x, B.z - g.p.z) > 24 && (sullaStrada(g.p.x, g.p.z, 2)?.d ?? 99) < 6 ? 1 : 0; });
  g.bagagliaio = () => baule(g);
  // ---------------------------------------------------------------- il fiocco sopra: sta sul cofano, o sul muso del sidecar, e salta via quando lei sale
  function mettiFiocco() { togliFiocco(); const A = B.car.A, zf = B.id === 'vespa' ? .42 : B.id === 'carrozza' ? A.lungo[1] * .80 : A.lungo[1] * .56, xf = B.id === 'vespa' ? -.40 : 0, b = B.car.b, P = A.G.P?.a, n = A.G.P?.length / 3 || 0; let y = -1; if (P) for (let i = 0; i < n; i++) if (abs(P[i * 3] - xf) < .20 && abs(P[i * 3 + 2] - zf) < .22) y = max(y, P[i * 3 + 1]); if (y < 0) y = B.y0?.(xf, zf) ?? FIOCCO[B.id]; const G = new Geo(); fiocco(G); fio = mo.mobile(G.build(), 'both', b); fio.position.set(xf, y - .02, zf); fio.scale.setScalar(B.id === 'vespa' ? 1.1 : 1.75); }
  const FIOCCO = { vespa: .72, cinquecento: .89, maggiolino: .80, fuoristrada: 1.02, pulmino: 1.95, spider: .74, americana: .86, carrozza: .80 };
  function togliFiocco(festa) { if (!fio) return; if (festa) { const v = new T.Vector3(); fio.getWorldPosition(v); g.fx.burst(v.x, v.y + .2, v.z, 34, ['#ff5f8f', '#ffd76a', '#ffffff', '#ffb3cf'], 3.4, .22, 1.2, 1.4); sfx.pop(); } mo.togli(fio); fio = null; if (S.auto?.fi) { S.auto.fi = 0; save(); } }
  g.on2(k => { if (k === 'guida' && fio) togliFiocco(1); });
  // ---------------------------------------------------------------- la macchina nuova è un regalo: sta lì sotto il telo, Bea lo tira, i fari si accendono, lei sale e si parte
  g.consegnaAuto = async () => {
    const u = inUso(); if (!u) return; const i = 9, R = AL_RAMO, x = R.X[i], z = R.Z[i], h = Math.atan2(R.TX[i], R.TZ[i]), s = sin(h), c = cos(h), prima = mie().length === 1, P = PARCO[u.id], q = (di, av) => [x + s * av + c * di, z + c * av - s * di];
    for (let k = 0; k < 60 && (g.busy || g.cine || g.modal > 0); k++) await aspetta(60);
    let T0 = null, F = null, A = null, qui = null; const monta1 = () => { if (T0) return; B.metti(u.id, u.v, u.n, x, z, h); togliFiocco(); A = B.car.A; qui = [A.largo + .95, A.lungo[1] + .50]; T0 = telo(g, B.car.o, u.id, u.v, [qui[0] - .28, .62, qui[1] - .22]); const G = new Geo(); fiocco(G, '#ffc83d'); F = mo.mobile(G.build(), 'both', B.car.o); F.scale.setScalar(1.75); T0.passo(0); F.position.set(...T0.centro()); };
    const [bx, bz] = q(...DAVANTI(u.id)), ry = Math.atan2(x - bx, z - bz); if (g.busy || g.cine || g.ride || g.act) { B.aggiorna([x, z, h]); mettiFiocco(); return; }
    // il sipario si chiude in bottega e si riapre qui fuori, col pacco già davanti a lei
    g.busy = 1; g.modal++; g.ui.action(null); await g.ui.sipario(() => { monta1(); B.ricorda(); g.posto(null, bx, W.solids.top(bx, bz, 1.2, .5, .1).h, bz, ry, ry + PI); g.modal = Math.max(0, g.modal - 1); scena(); g.update(.016); }); g.busy = 0;
    function scena() { const largo = g.cam.aspect < .85 ? 1.62 : 1, cam = (a, r, k) => [x + sin(h + a) * r * largo, k, z + cos(h + a) * r * largo], H = g.hero; g.head = ry; H.root.rotation.set(0, ry, 0); H.joy = 1.1; g.pet.joy = 6; const [px, pz] = q(qui[0] + .75, qui[1] + .1); g.petGo = { x: px, y: g.p.y, z: pz, ry };
    // la scena: mezzo secondo per guardare il pacco, poi via il telo
    let t = 0, tappa = 0, volto = 0; const lampo = k => { B.luci = k; }, passo = dt => {
      t += dt; T0?.passo(dt); if (T0 && F) { F.position.set(...T0.centro()); const k = T0.via; F.rotation.z = sin(k * 14) * .35 * k; F.scale.setScalar(1.75 * (1 - .62 * k)); F.visible = T0.m.visible; }
      if (tappa === 0 && t > 1.35) { tappa = 1; H.regge = 1; sfx.velluto?.(); } if (tappa === 1 && t > 1.65) { tappa = 2; T0?.tira(); sfx.whoosh(); }
      if (tappa === 2 && t > 2.75) { tappa = 3; H.regge = 0; H.joy = 2.2; volto = 1; fuochino(g, x, 1.3, z); seq([60, 64, 67, 72, 76, 79, 84, 88], .10, .15); g.ui.big(P.n, prima ? 'La tua prima macchina' : 'È tua!', 2000); }
      if (tappa === 3 && t > 3.35) { tappa = 4; smonta(); B.clacson?.(); lampo(1); } if (tappa === 4 && t > 3.55) { tappa = 5; lampo(0); } if (tappa === 5 && t > 3.72) { tappa = 6; lampo(1); } if (tappa === 6 && t > 3.95) { tappa = 7; lampo(0); }
      if (volto && t < 5.5) { const a = Math.atan2(g.cam.position.x - g.p.x, g.cam.position.z - g.p.z); g.head += Math.atan2(sin(a - g.head), cos(a - g.head)) * Math.min(1, dt * 9); H.root.rotation.y = g.head; } /* tolto il telo si gira tutta contenta */
      if (t > 2.6 && B.car) B.car.passo(dt, t, { v: 0, st: 0, lampo: B.luci || 0 });
    }; g.ups.push(passo);
    function smonta() { if (F) { mo.togli(F); F = null; } if (T0) { T0.togli(); T0 = null; } }
    const y = B.car.A.alto * .55 + .58, L = q(largo > 1 ? 1.15 : .45, .35), me = [L[0], y, L[1]]; g.film([[0, cam(-.40, 5.9, 1.60), me], [1.6, cam(-.30, 5.4, 1.42), me], [3.4, cam(-.16, 5.2, 1.20), me], [5.2, cam(.42, 5.3, 1.15), [x, 1.15, z]]], () => { g.ups.splice(g.ups.indexOf(passo), 1); smonta(); lampo(0); H.regge = 0; g.petGo = null; g.yaw = h + PI; g.pitch = .27; g.tele = 1; if (prima) monta(1); g.busy = 0;
      // mentre sale la telecamera le gira intorno e finisce dietro: da lì si guida
      let k = 0; const giro = dt => { k = Math.min(1, k + dt / 2.3); const e = k * k * (3 - 2 * k); g.cam.position.set(...cam(.42 + 2.35 * e, 5.3 - 1.15 * sin(PI * e) + .3 * e, 1.15 + .70 * e)); g.cam.lookAt(x, 1.15 - .1 * e, z); }; g.shot = giro; giro(0); B.sali().finally(() => { const lascia = () => { if (g.shot === giro) g.shot = null; }; setTimeout(lascia, 500); }); }); }
  };
  // quando si apre il gioco
  if (inUso()) { monta(); B.aggiorna(); if (S.auto.fi) mettiFiocco(); }
}
