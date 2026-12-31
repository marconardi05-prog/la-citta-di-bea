// Gli svaghi all'aperto: la zatterina in fondo ai pontili, dove ci si siede con i piedi nell'acqua, e la pista di decollo della tartaruga volante.
import * as T from 'three';
import { Geo, clamp, lerp, mixc } from './core.js';
import { PONTILI, P } from './map.js';
import { LIV } from './acqua.js';
import { S, save } from './save.js';
import { sfx, note } from './audio.js';
import { siediti } from './sedute.js';
import { Abitante } from './abitanti.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, W0 = '#fffaf0', ORO = '#ffc83d', LEG = '#9a5a30', YP = -.85;
export const PISTA = { x: P.wheel.x + 5.0, z: P.wheel.z + 6.3, ry: -.95 };
const giorno = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), scelta = L => L[Math.random() * L.length | 0], specie = () => Object.keys(S.fish || {}).length;

// ---------------------------------------------------------------- la zatterina in fondo a ogni pontile (coordinate del pontile: +x lungo la riva, +z verso l'acqua)
export function zatterina(G, sol, c, k) {
  const c2 = ['#ffd24a', '#ff7fa8', '#5fc8f0', '#ffb52e', '#ff8ab4', '#7fd86a'][k % 6]; for (let i = 0; i < 5; i++) G.kind(4, () => G.box(6.80 + i * .37, -.98, .88, .35, .13, 1.46, i % 2 ? '#e6ab69' : '#efba7c', { b: .015 })); sol(7.54, .88, .94, .73, -1.4, YP);
  for (const x of [6.95, 7.95]) { G.at(x, -1.20, .88, 0, 1, PI / 2); G.lathe(0, -.62, 0, [[.12, 0], [.17, .3], [.17, .94], [.12, 1.24]], c, 10); G.up(); }
  // paletti, corda e l'insegna a forma di pesce, che si vede anche dalla strada
  for (const [x, z, h] of [[8.30, .24, 2.62], [8.30, 1.52, .74]]) { G.kind(4, () => G.cyl(x, -.86, z, .055, h, LEG, 7)); G.ball(x, -.86 + h + .03, z, .075, c, 8); } { const q = []; for (let i = 0; i <= 6; i++) { const t = i / 6; q.push([8.30, -.16 - sin(t * PI) * .10, lerp(.24, 1.52, t)]); } G.pipe(q, .020, '#fff0d8', 5); }
  G.kind(4, () => { G.rod([8.30, 1.58, .24], [7.12, 1.58, .24], .038, LEG, 6); G.rod([8.30, 1.18, .24], [7.96, 1.56, .24], .026, LEG, 5); }); G.ball(7.12, 1.58, .24, .055, ORO, 8); for (const x of [7.36, 7.88]) G.rod([x, 1.56, .24], [x, 1.32, .24], .010, '#8a7aa8', 4);
  for (const s of [0, PI]) G.at(7.62, 1.10, .24, s), G.shape('stella', { oro: c }, 0, 0, .03, .42), G.up(); G.lit(1, () => { for (const s of [0, PI]) { G.at(7.62, 1.10, .24, s); G.shape('stella', { oro: '#ffe9a0' }, 0, 0, .075, .26); G.up(); } });
  G.lit(1, () => { for (let i = 0; i < 6; i++) G.ball(7.22 + i * .19, 1.51 - sin((i + .5) / 6 * PI) * .05, .30, .034, ['#fff2b0', '#ffc0d8', '#bfe8ff'][i % 3], 6); });
  // il secchiello con l'inquilino curioso, la scatola delle esche (sono briciole), il cuscino
  G.at(8.02, YP, .56, .3); G.lathe(0, 0, 0, [[.001, .004], [.125, 0], [.165, .245], [.178, .250], [.178, .275], [.155, .275], [.14, .20]], c2, 18); G.ring(0, .13, 0, .148, .012, W0, 20, 5); G.disc(0, .215, 0, .143, '#7fd8f4', 16); G.at(.02, .25, .01, 0, [.072, .095, .060], -.25); G.ball(0, 0, 0, 1, '#ff9a4a', 12); G.up(); for (const s of [-1, 1]) { G.ball(.02 + s * .036, .285, .055, .017, '#2b2440', 7); G.ball(.024 + s * .036, .291, .069, .006, '#ffffff', 4); } G.ball(.02, .258, .070, .012, '#e8553a', 6); { const q = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; q.push([cos(a) * .172, .26 + sin(a) * .15, -.06 - sin(a) * .06]); } G.pipe(q, .009, '#c9c2d8', 5); } G.up();
  G.at(7.06, YP, 1.30); G.lathe(0, 0, 0, [[.001, .002], [.20, .004], [.235, .035], [.20, .068], [.001, .078]], '#ff8ab4', 20); G.ring(0, .036, 0, .232, .012, W0, 24, 5); G.up();
}
export const galleggiante = () => { const G = new Geo(); G.ball(0, 0, 0, .060, W0, 12); G.lathe(0, .008, 0, [[.061, 0], [.052, .030], [.030, .052], [.001, .060]], '#ff4f6a', 12); G.rod([0, .05, 0], [0, .14, 0], .009, '#ffb52e', 5); G.ball(0, .145, 0, .016, '#ff4f6a', 6); return G.build(); };
export const canna = ([c1, c2, c3] = ['#ff5f83', '#ff8ab4', '#ffd0e0'], G0) => { const G = G0 || new Geo(); G.rod([0, -.02, -.10], [0, .05, .12], .021, '#e8c090', 7); G.ball(0, -.022, -.105, .026, c1, 7); G.rod([0, .05, .12], [0, .38, 1.02], .012, c2, 6); G.rod([0, .38, 1.02], [0, .62, 1.56], .007, c3, 5); G.ring(.03, .015, .05, .040, .013, ORO, 14, 6, true); G.ball(.03, .015, .05, .016, W0, 6); for (const [y, z] of [[.17, .42], [.29, .76], [.42, 1.10], [.62, 1.56]]) G.ring(0, y + .022, z, .017, .004, ORO, 8, 4, true); return G0 ? G : G.build(); };

// ---------------------------------------------------------------- la pista di decollo
export function pista(F, C) {
  const { x, z, ry } = PISTA, COR = '#ff7a70'; F.at(x, 0, z, ry); F.kind(2, () => F.lathe(0, 0, 0, [[1.42, 0], [1.42, .09], [1.36, .10]], '#ffe6da', 40)); F.lathe(0, .09, 0, [[1.28, 0], [1.28, .10], [1.24, .115]], W0, 40); C.cyl(x, z, 1.28, 0, .20);
  const giro = (r0, r1, y, f, n = 40) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (t, r) => [sin(t) * r, y, cos(t) * r]; F.quad(p(a, r1), p(b, r1), p(b, r0), p(a, r0), f(i)); } }; giro(1.02, 1.24, .206, i => i % 4 < 2 ? COR : W0); giro(.98, 1.02, .206, () => ORO); giro(.62, .98, .206, () => '#8fd8f0'); giro(.58, .62, .206, () => W0); F.disc(0, .206, 0, .58, '#ffd24a', 32); F.at(0, .212, .02, 0, 1, -PI / 2); F.shape('stella', { oro: '#ffffff' }, 0, 0, 0, .92); F.up();
  F.lit(1, () => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; F.ball(sin(a) * 1.335, .115, cos(a) * 1.335, .042, ['#ffe08a', '#ff9fc0', '#a9d8ff'][i % 3], 7); } });
  // freccette di pista, cartello ad arco, palo della manica a vento
  for (let i = 0; i < 3; i++) { const q = 1.62 + i * .26; F.quad([-.17, .024, q + .02], [0, .024, q - .12], [0, .024, q - .03], [-.17, .024, q + .11], COR); F.quad([0, .024, q - .12], [.17, .024, q + .02], [.17, .024, q + .11], [0, .024, q - .03], COR); }
  for (const s of [-1, 1]) { F.lathe(s * .98, 0, -1.30, [[.13, 0], [.12, .10], [.055, .17], [.050, 1.50], [.09, 1.56], [.09, 1.63]], W0, 12); F.ball(s * .98, 1.72, -1.30, .10, COR, 10); for (let i = 0; i < 4; i++) F.ring(s * .98, .36 + i * .30, -1.30, .055, .017, i % 2 ? ORO : COR, 12, 5); } { const n = 14, f = t => [lerp(-.98, .98, t), 1.50 + sin(t * PI) * .40, -1.30]; for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + 1) / n), y0 = 1.18; F.quad([a[0], y0, -1.27], [b[0], y0, -1.27], [b[0], b[1], -1.27], [a[0], a[1], -1.27], '#ff6f7a'); F.quad([b[0], y0, -1.33], [a[0], y0, -1.33], [a[0], a[1], -1.33], [b[0], b[1], -1.33], '#ff6f7a'); } F.pipe(Array.from({ length: n + 1 }, (_, i) => f(i / n)), .05, ORO, 7); F.rod([-.98, 1.18, -1.30], [.98, 1.18, -1.30], .04, ORO, 7); F.lit(1, () => { for (let i = 0; i <= 14; i++) { const q = f(i / 14); F.ball(q[0], q[1] + .075, q[2] + .03, .036, ['#ffe08a', '#ffffff', '#a9d8ff'][i % 3], 6); } }); C.cyl(x + cos(ry) * .98 - sin(ry) * 1.30, z - sin(ry) * .98 - cos(ry) * 1.30, .13, 0, 1.7); C.cyl(x - cos(ry) * .98 - sin(ry) * 1.30, z + sin(ry) * .98 - cos(ry) * 1.30, .13, 0, 1.7); }
  F.lathe(1.52, 0, -.55, [[.14, 0], [.13, .08], [.045, .15], [.035, 2.62]], W0, 10); F.ball(1.52, 2.68, -.55, .07, ORO, 9); for (let i = 0; i < 6; i++) F.lathe(1.52, .30 + i * .36, -.55, [[.047, 0], [.045, .18]], COR, 10); F.up(); const [mx, mz] = locale(1.52, -.55); C.cyl(mx, mz, .12, 0, 2.6);
}
const locale = (u, v) => [PISTA.x + cos(PISTA.ry) * u + sin(PISTA.ry) * v, PISTA.z - sin(PISTA.ry) * u + cos(PISTA.ry) * v];
export const cartelloPista = () => { const [x, z] = locale(0, -1.262); return { x, y: 1.43, z, ry: PISTA.ry, w: 1.66, h: .36, px: 170 }; };
const manica = () => { const G = new Geo(), n = 6; G.at(0, 0, 0, 0, 1, PI / 2); for (let i = 0; i < n; i++) G.lathe(0, i * .17, 0, [[lerp(.17, .085, i / n), 0], [lerp(.17, .085, (i + 1) / n), .17]], i % 2 ? W0 : '#ff7a70', 16); G.ring(0, 0, 0, .172, .014, ORO, 20, 5); G.up(); return G.build(); };
const palloni = () => { const G = new Geo(); for (const [i, c, x, y, z, s] of [[0, '#ff6f8f', -.27, 1.02, .02, 1], [1, '#ffd24a', .25, 1.12, -.10, .96], [2, '#5fd0c0', .03, 1.36, .10, 1.04]]) { G.rod([x * .12, .10, z * .12], [x, y - .30 * s, z], .006, '#ffffff', 3); G.at(x, y, z, i, [.245 * s, .30 * s, .245 * s]); G.ball(0, 0, 0, 1, c, 18); G.up(); G.lathe(x, y - .335 * s, z, [[.036, 0], [.010, .045]], c, 7); G.at(x - .09 * s, y + .12 * s, z + .175 * s, -.4, [.040, .070, .020], -.4); G.ball(0, 0, 0, 1, mixc(c, '#ffffff', .8), 8); G.up(); } G.ball(0, .10, 0, .028, ORO, 7); return G.build(); };

// ================================================================ si gioca
export function setup(g) { fiume(g); volo(g); }
function fiume(g) {
  // ci si siede sul bordo della zatterina, con i piedi nell'acqua
  const FRASI = ['Metti i piedi in acqua. Io faccio finta di essere una boa.', 'Se passa una papera, salutala tu. Io e lei abbiamo litigato.', 'Senti che silenzio. A parte me.', 'Una foglia! Va al mare anche lei.'];
  const siedi = k => { const p = PONTILI[k], q = p.w(7.06, 1.30), b = p.w(6.98, .78), pt = p.w(6.70, 1.22); siediti(g, { x: q[0], z: q[1], y: YP, ry: p.ry, h: .05, lato: 0, vista: 1.10, alto: .20, d: .86, pet: { x: pt[0], y: YP + .02, z: pt[1], ry: p.ry }, frase: scelta(FRASI) }); const r = g.ride; if (!r) return; const giu = r.off; r.off = () => { giu(); g.p.set(b[0], YP, b[1]); }; };
  PONTILI.forEach((p, k) => { const a = p.w(7.02, 1.0); g.thing({ x: a[0], z: a[1], y: YP, r: .92, icon: 'panca', label: 'Siediti sul bordo', fn: () => siedi(k) }); });
}
function volo(g) {
  const W = g.W, mo = W.motore, { x, z, ry } = PISTA, L = (u, v) => locale(u, v), pal = mo.mobile(palloni(), 'both', g.world), man = mo.mobile(manica(), 'both', g.world); { const [a, b] = L(1.52, -.55); man.position.set(a, 2.46, b); } (W.ombrosi ||= []).push(pal); let sta = null;
  W.upd.push((dt, t) => { const v = sin(t * .5) * .5 + sin(t * 1.27) * .2; man.rotation.set(.16 + sin(t * 2.3) * .07, .9 + v, sin(t * 3.1) * .05, 'YXZ'); if (!sta) { pal.position.set(x, .22 + Math.max(0, sin(t * 1.3)) * .05, z); pal.rotation.set(sin(t * .9) * .06, t * .15, cos(t * .7) * .06); } });
  g.ups.push((dt, t) => { if (!sta) return; const q = g.pp; pal.position.set(q.x, q.y + .20, q.z); pal.rotation.set(sin(t * 2.1) * .07, ry + sin(t * .8) * .2, cos(t * 1.7) * .07); });
  const [cx, cz] = L(-1.72, .35), com = new Abitante(g, { id: 'piuma', nome: 'Comandante Piuma', k: 'papera', x: cx, y: 0, z: cz, ry: ry + .5, s: 1.34, seme: 4, opt: { coat: ['#fff6e4', '#ffe3bf'], hat: false }, cap: 'aviatore', novita: () => !S.n['g:vola'], frasi: [['Torre di controllo a tartaruga: cielo libero, qualche nuvola di traverso.', 'Quando siete pronti, la pista è vostra!'], ['Regola numero uno: salire. Regola numero due: non scendere troppo.'], ['Io so volare da sola. Ma con i palloncini è molto più elegante.'], ['Il mio record era lunghissimo. Poi mi sono addormentata in volo.'], ['Vento da ovest, profumo di crêpe da est. Condizioni perfette.']] }); W.solids.cyl(cx, cz, .32, -1, .8);
  function decolla() {
    if (g.ride || g.act || g.cine || sta) return; const [hx, hz] = L(.95, 1.80), E0 = L(-1.5, 3.9), E1 = L(-1.9, 4.3), n0 = S.gst?.vola || 0, Y0 = .34; let t = 0, su = 0, b = 0; g.v.set(0, 0, 0); g.p.set(hx, 0, hz); g.head = Math.atan2(x - hx, z - hz); g.petGo = { x, y: Y0, z, ry }; g.say('pet', scelta(['Cintura allacciata. Guscio chiuso. Pronta!', 'Se mi vedi passare sulla luna, salutami.', 'Io sono una tartaruga d’aria, lo sai?']), 2600);
    const f = dt => { t += dt; if (t > 1.0 && !sta) { sta = 1; sfx.pop(); g.pet.joy = 2; } for (; b < 3 && t > 1.35 + b * .42; b++) note(b < 2 ? 72 : 84, .3, .5); if (t > 2.45) { if (!su) { su = 1; sfx.whoosh(); g.fx.burst(x, .4, z, 26, ['#ffffff', '#ffd76a', '#ffb3cf', '#a9d8ff'], 2.6, .24, .9, 2); g.hero.joy = 2; } const k = (t - 2.45) / 1.9; g.petGo.y = Y0 + 4.6 * k * k; } }; g.ups.push(f);
    g.film([[0, [E0[0], .95, E0[1]], [x, .75, z]], [2.4, [E0[0], .85, E0[1]], [x, .85, z]], [4.3, [E1[0], .55, E1[1]], () => [x, Math.max(.9, g.pp.y + .3), z]]], () => { g.ups.splice(g.ups.indexOf(f), 1); sta = 1; g.giochi.vola().then(k => atterra(k, n0)); });
  }
  function atterra(k, n0) {
    let t = 0; g.petGo = { x, y: 3.4, z, ry }; g.pp.set(x, 3.6, z); g.tele = 0; g.head = Math.atan2(x - g.p.x, z - g.p.z); const n = S.gst?.vola || 0, f = dt => { t += dt; g.petGo && (g.petGo.y = lerp(3.4, .34, clamp(t / 1.7) ** .7)); if (t < 1.8) return; g.ups.splice(g.ups.indexOf(f), 1); sta = null; g.petGo = null; sfx.land(); g.fx.burst(x, .5, z, 14, ['#ffd76a', '#ffb3cf', '#ffffff'], 1.8, .2, .7, 4); g.pet.joy = 1.6; g.say('pet', !k?.finito ? 'Ho fatto un giretto. L’aria sa di zucchero.' : n > n0 ? 'Hai visto? Hai visto?! Dillo alla Comandante!' : scelta(['Di sotto sembrate tutti biscotti.', 'Atterraggio morbidissimo. Voto: undici.', 'Ho salutato tre nuvole. Una ha risposto.']), 3400); }; g.ups.push(f);
  }
  { const [a, b] = L(.1, 1.95); g.thing({ x: a, z: b, vx: x, vz: z, r: 1.15, pr: .2, icon: 'pallone', serra: 'volante', label: 'Fai volare la tartarughina', when: () => !sta, fn: decolla }); } g.pista = { decolla, com, pal, get sta() { return sta; } };
}
