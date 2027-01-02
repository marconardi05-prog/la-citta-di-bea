// L'interno della casa di Bea, ricavato dalla stessa pianta dell'esterno (pianta.js): muri con lo spessore vero, archi fra le stanze,
// finestre dove si vedono da fuori, la scala, i pavimenti. Ogni pezzo di muro porta scritto il suo numero, così lo schermo può abbassarlo da solo.
import { Geo, lerp, mixc, col } from './core.js';
import { MURO, H0, H1, Y1, SCALA, stanze, muri, anello, giri, scatola, NUOVA } from './pianta.js';
import { TINTA, tela } from './villa.js';
import { CARTE, PAVI, NASCE, TENDE, parete, pavimento } from './carte.js';
import { piatto } from './interni.js';
import { soffitto } from './soffitti.js';
const PI = Math.PI, W0 = '#fffaf0', GOLD = '#ffc83d', O = MURO / 2, CIMA = '#fff1df';
// quota dei due pavimenti, quanto sono alti i muri da lì in su, quanto ne resta quando si abbassano, e il numero da cui cominciano i pezzi sopra le porte
export const PIANO = [.07, 2.83], ALTO = [H0 - .07, Y1 + H1 - 2.83], BASSO = .13, PORTE = 80; PIANO[-1] = 0; ALTO[-1] = NUOVA.h;
export const stileDi = (s, S) => { const q = S.villa?.st?.[s.id] || {}, n = NASCE[s.id] || ['rosa', 'miele']; return { c: CARTE[q.c] ? q.c : n[0], p: PAVI[q.p] ? q.p : n[1], t: TENDE[q.t] ? q.t : null }; };

// una forma in costruzione che ricorda quali vertici sono di quale muro
export const penna = () => { const G = new Geo(), R = []; return { G, R, segna(i, fn) { const a = G.n; fn(); if (G.n > a) R.push(a, G.n, i + 1); } }; };
export const fine = ({ G, R }) => { const g = G.build({ k1: 0, tieni: false }), K = g.attributes.aK.array; for (let q = 0; q < R.length; q += 3) for (let i = R[q]; i < R[q + 1]; i++) K[i * 4 + 2] = R[q + 2]; return g; };

// ---------------------------------------------------------------- le facce di una stanza: ogni parete dritta, vista da dentro.
// o centro, ry verso, x0..x1 lungo il muro, B i buchi, T i tratti {a, b, i: numero, w: muro}
export function facce(f, p, s) {
  const M = muri(f, p), R = [], ugu = (a, b) => a[0] * b[0] + a[1] * b[1] > .999, off = PIANO[p] - (p > 0 ? Y1 : 0);
  for (const q of anello(f, p, s)) { const g = R.at(-1), l = g?.at(-1); if (l && ugu(l.n, q.n)) g.push(q); else R.push([q]); }
  if (R.length > 1 && ugu(R.at(-1).at(-1).n, R[0][0].n)) R[0].unshift(...R.pop());
  return R.map(g => {
    const a = g[0].a, b = g.at(-1).b, n = g[0].n, L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], X = P => (P[0] - o[0]) * n[1] - (P[1] - o[1]) * n[0], B = [], T = [];
    for (const q of g) {
      const i = M.indexOf(q.m), b2 = q.m.ap.map(e => { const x = X([q.m.m[0] + q.m.u[0] * e.u, q.m.m[1] + q.m.u[1] * e.u]); return { ...e, x, x0: x - e.w / 2, x1: x + e.w / 2, y0: e.y - off, y1: e.y + e.h - off, i, m: q.m }; }); B.push(...b2);
      let t = X(q.b); for (const d of b2.filter(d => d.k !== 'fin').sort((c, d) => c.x - d.x)) { T.push({ a: t, b: d.x0, i, w: i }, { a: d.x0, b: d.x1, i: i + PORTE, w: i }); t = d.x1; } T.push({ a: t, b: X(q.a), i, w: i });
    }
    T.sort((c, d) => c.a - d.a); return { o, ry: Math.atan2(n[0], n[1]), n, L, x0: -L / 2, x1: L / 2, B, T, h: ALTO[p], ang: [g.at(-1).ang[1], g[0].ang[0]], vetro: g.every(q => q.m.vetro), g };
  });
}
// ---------------------------------------------------------------- porte e finestre viste da dentro
const curva = (b, r, d = 0, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = PI * i / n; return [b.x + (b.w / 2 + d) * Math.cos(t), b.y1 - r + (r + d) * Math.sin(t)]; });
function apertura({ G, segna }, b, st, tenda) {
  const due = b.m.st[1] && !b.m.st[1].aria, z0 = due ? -O : -MURO, fin = b.k === 'fin', I = b.i, J = fin ? I : I + PORTE, r = fin ? (b.tondo ? b.w / 2 : 0) : b.k === 'vetro' ? Math.min(.42, b.w * .34) : .42, y0 = Math.max(0, b.y0), yq = b.y1 - r, { x, x0, x1, w } = b, t = .09, B = (X, y, z, ww, h, d, c = W0, o = {}) => G.box(X, y, z, ww, h, d, c, { skip: 'k', b: .008, ...o });
  // lo spessore del muro
  segna(I, () => { const zf = .012; /* un filo oltre il muro: lo smusso della cornice altrimenti lascia una fessura */ G.quad([x0, y0, zf], [x0, y0, z0], [x0, yq, z0], [x0, yq, zf], W0, [.94, .78, .84, 1]); G.quad([x1, y0, z0], [x1, y0, zf], [x1, yq, zf], [x1, yq, z0], W0, [.78, .94, 1, .84]); if (fin) G.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, z0], [x0, y0, z0], W0); });
  segna(J, () => { if (!r) G.quad([x0, b.y1, z0], [x1, b.y1, z0], [x1, b.y1, 0], [x0, b.y1, 0], W0, [.72, .72, .84, .84]); else { const P = curva(b, r); for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1]; G.quad([...p, z0], [...p, 0], [...q, 0], [...q, z0], W0, [.76, .90, .90, .76]); G.quad([...q, .001], [...p, .001], [p[0], b.y1, .001], [q[0], b.y1, .001], st.c[0], .92); } } });
  // la cornice bianca
  segna(I, () => { for (const s of [-1, 1]) { const X = x + s * (w / 2 + t / 2); B(X, y0, .022, t, yq - y0, .044); if (!fin) { B(X, 0, .030, t + .03, .16, .060, W0, { b: .012 }); if (r) B(X, yq - .05, .030, t + .035, .07, .062, W0, { b: .012 }); } } });
  segna(J, () => { if (r) { const P = curva(b, r, t / 2, 12); let q; for (const p of P) { const v = [...p, .012]; if (q) G.rod(q, v, .050, W0, 6); q = v; } if (!fin) { G.box(x, b.y1 - .02, .035, .15, .20, .07, W0, { skip: 'k', b: .015 }); piatto(G, 'cuore', x, b.y1 + .085, .073, .052, '#ff8fb4'); } } else { B(x, b.y1, .022, w + t * 2, t, .044); B(x, b.y1 + t, .034, w + t * 2 + .07, .035, .070); } });
  if (fin) segna(I, () => { // il davanzale, i listelli bianchi in fondo al muro
    B(x, y0 - .048, .055, w + .28, .052, .16, W0, { b: .014 }); B(x, y0 - .105, .020, w + .16, .058, .040); const zp = -.17; for (const s of [-1, 1]) G.box(x + s * (w / 2 - .02), y0, zp, .045, yq - y0, .045, W0, { skip: 'b' }); G.box(x, y0, zp, w, .05, .045, W0, { skip: 'b' }); G.box(x, y0, zp, .038, b.y1 - y0 - (r ? .02 : 0), .038, W0, { skip: 'bt' }); G.box(x, y0 + (yq - y0) * (r ? 1 : .62), zp, w, .036, .036, W0); if (r) { let q; for (const p of curva(b, r, -.02)) { const v = [...p, zp]; if (q) G.rod(q, v, .024, W0, 5); q = v; } } else G.box(x, b.y1 - .045, zp, w, .045, .045, W0);
    if (tenda) tendaggio(G, b, r, y0, TENDE[tenda]); });
  if (b.k === 'porta') segna(J, () => { // la porta viola di casa, vista da dentro
    const c = TINTA.porta, lt = mixc(c, '#ffffff', .26), H = b.y1 - .30, zp = -.16; for (const s of [-1, 1]) { const X = x + s * w / 4; G.kind(4, () => G.box(X, 0, zp, w / 2 - .012, H, .05, c, { b: .008 })); G.box(X, .14, zp + .030, .36, .54, .026, lt, { b: .012, skip: 'k' }); G.box(X, .22, zp + .044, .24, .38, .006, mixc(c, '#ffffff', .10), { skip: 'k' }); piatto(G, 'cuore', X, 1.18, zp + .028, .205, W0); G.lit(1, () => piatto(G, 'cuore', X, 1.185, zp + .031, .158, '#fff0c4')); G.ball(x + s * .065, .86, zp + .065, .032, GOLD, 8); }
    B(x, H - .02, zp, w, .07, .075, W0, { skip: '' }); G.lit(1, () => { const P = curva(b, r); for (let i = 0; i < P.length - 1; i++) G.tri(G.v(x, H + .05, zp, 0, 0, 1, col('#fff0c4')), G.v(...P[i], zp, 0, 0, 1, col('#fff0c4')), G.v(...P[i + 1], zp, 0, 0, 1, col('#fff0c4'))); }); for (let i = 1; i < 5; i++) { const a = PI * i / 5; G.rod([x, H + .05, zp + .02], [x + Math.cos(a) * w / 2, yq + Math.sin(a) * r, zp + .02], .013, W0, 4); } });
  if (b.k === 'vetro') segna(J, () => { // le ante di vetro, aperte verso fuori
    for (const s of [-1, 1]) { G.at(x + s * (w / 2 - .03), 0, z0 - .01, s > 0 ? PI / 2 - .10 : PI / 2 + .10); const l = w / 2 - .05, h = yq + .05; for (const u of [.03, l - .03]) G.box(u, 0, 0, .055, h, .04, W0, { skip: 'b' }); for (const y of [0, .50, 1.05, h - .06]) G.box(l / 2, y, 0, l, y ? .045 : .13, .035, W0); G.ball(l - .06, .92, .035, .026, GOLD, 6); G.up(); } });
}
// ---------------------------------------------------------------- tende: bastone d'oro, stoffa a pieghe, mantovana
function tendaggio(G, b, r, y0, T) {
  const [c1, c2] = T.c, { x, w, y1 } = b, X = w / 2, dk = mixc(c1, '#401a50', .12), lt = mixc(c1, '#ffffff', .16), foglio = (a, e, pieghe, sotto) => { let q; const n = 14; for (let i = 0; i <= n; i++) { const k = i / n, z = .085 + Math.sin(k * pieghe * PI) * .026, p = [lerp(a[0], a[1], k), lerp(e[0], e[1], k), z]; if (q) { const c = Math.cos((k - .5 / n) * pieghe * PI) > 0 ? lt : dk; const A = [q[1], sotto, q[2]], B = [p[1], sotto, p[2]], C = [p[0], a[2], p[2] * .8 + .015], D = [q[0], a[2], q[2] * .8 + .015]; C[0] > D[0] ? G.quad(A, B, C, D, c, [.86, .86, 1, 1]) : G.quad(B, A, D, C, c, [.86, .86, 1, 1]); } q = p; } };
  const yt = y1 + (r ? .06 : .10); G.rod([x - X - .20, yt, .10], [x + X + .20, yt, .10], .017, GOLD, 6); for (const s of [-1, 1]) G.ball(x + s * (X + .22), yt, .10, .036, GOLD, 8);
  if (T.k === 'drappo') { const giù = .06, ym = lerp(giù, yt, .42); for (const s of [-1, 1]) { foglio([x + s * (X + .17), x + s * (X - w * .30), yt], [x + s * (X + .17), x + s * (X + .015), yt], 7, ym); { let q; const n = 10; for (let i = 0; i <= n; i++) { const k = i / n, z = .085 + Math.sin(k * 7 * PI) * .026, p = [x + s * lerp(X + .17, X + .015, k), x + s * lerp(X + .20, X - .05, k), z]; if (q) { const c = Math.cos((k - .5 / n) * 7 * PI) > 0 ? lt : dk, A = [q[1], giù, q[2]], B = [p[1], giù, p[2]], C = [p[0], ym, p[2]], D = [q[0], ym, q[2]]; C[0] > D[0] ? G.quad(A, B, C, D, c, [.80, .80, .95, .95]) : G.quad(B, A, D, C, c, [.80, .80, .95, .95]); } q = p; } } G.box(x + s * (X + .092), ym - .025, .095, .175, .05, .075, c2, { b: .015 }); G.ball(x + s * (X + .092), ym, .14, .022, GOLD, 7); } const n = Math.max(5, Math.round((w + .36) / .19)); for (let i = 0; i < n; i++) { const X0 = x - X - .18 + (i + .5) * (w + .36) / n; piatto(G, 'tondo', X0, yt - .10, .128 + (i % 2) * .003, (w + .36) / n * .56, i % 2 ? c2 : c1); } G.box(x, yt - .10, .122, w + .36, .11, .010, c1, { skip: 'k' }); }
  else { const z = .06, pz = T.k === 'pizzo', ym = lerp(y0, y1, .56), n = Math.max(6, Math.round(w / .11)); const fila = (yA, yB, largo) => { for (let i = 0; i < n; i++) { const a = x - X - largo + (w + 2 * largo) * i / n, e = a + (w + 2 * largo) / n, c = i % 2 ? c1 : c2; G.quad([a, yA, z + (i % 2) * .016], [e, yA, z + ((i + 1) % 2) * .016], [e, yB, z + .02], [a, yB, z + .02], c, [.90, .90, 1, 1]); piatto(G, 'tondo', (a + e) / 2, yA, z + .014, (e - a) * .52, c); } }; fila(yt - .26, yt, .10); if (!pz) { G.rod([x - X - .04, ym, z + .02], [x + X + .04, ym, z + .02], .010, GOLD, 5); fila(y0 + .10, ym, .02); } else for (const s of [-1, 1]) foglio([x + s * (X + .06), x + s * (X - w * .34), yt - .06], [x + s * (X + .06), x + s * (X - w * .14), yt], 5, y0 + .04); }
}
// ---------------------------------------------------------------- il guscio di una stanza: pareti e pavimento, tutto in una forma sola
export function guscio(f, s, stile) {
  const q = penna(), { G, segna } = q, p = s.p, y = PIANO[p], F = facce(f, p, s), st = CARTE[stile.c], pv = PAVI[stile.p];
  for (const w of F) { G.at(w.o[0], y, w.o[1], w.ry); if (w.vetro) vetri(q, w); else { parete(G, { x0: w.x0, x1: w.x1, h: w.h, B: w.B, st, bois: p ? .62 : .70, ang: w.ang, T: w.T, segna }); for (const b of w.B) apertura(q, b, st, stile.t); } G.up(); }
  const lati = F.map(w => [w.o[0], w.o[1], w.n[0], w.n[1], w.L / 2]), ao = (x, z) => { let d = 9; for (const [a, b, n, m, l] of lati) { const u = Math.max(0, Math.abs((x - a) * m - (z - b) * n) - l), v = (x - a) * n + (z - b) * m; d = Math.min(d, Math.hypot(u, Math.max(0, v))); } return 1 - .24 * Math.exp(-d / .20) - .10 * Math.exp(-d / .9); }, B = scatola(s), box = [[B.x0, B.z0], [B.x1, B.z1]];
  const parti = s.id === 'ballatoio' ? [[[-3.1, -2.6], [3.1, -2.6], [3.1, SCALA.z1], [-3.1, SCALA.z1]], [[-3.1, SCALA.z1], [SCALA.x1, SCALA.z1], [SCALA.x1, -6.6], [-3.1, -6.6]]] : s.parti; for (const P of parti) pavimento(G, P, pv, ao, y, 7, box);
  segna(254, () => soffitto(G, s, F, st, y, ALTO[p])); return fine(q);
}
// la serra: un muretto e i telai bianchi, il resto è vetro
function vetri({ G, segna }, w) { for (const t of w.T) segna(t.i, () => { const n = Math.max(1, Math.round((t.b - t.a) / .72)), m = (t.a + t.b) / 2, L = t.b - t.a; G.box(m, 0, -O, L, .40, MURO, '#f3ead9', { skip: 'kb', ao: .8 }); G.box(m, .40, -O, L + .04, .06, MURO + .08, W0, { b: .014 }); G.box(m, w.h - .16, -O, L, .16, .16, W0, { b: .014 }); for (let i = 0; i <= n; i++) { const x = lerp(t.a, t.b, i / n); G.box(x, .46, -O, .07, w.h - .5, .08, W0, { skip: 'bt' }); if (i < n) { const l = L / n, P = []; for (let k = 0; k <= 6; k++) { const a = PI * k / 6; P.push([x + l / 2 + Math.cos(a) * (l / 2 - .03), w.h - .52 + Math.sin(a) * .30, -O]); } G.pipe(P, .020, W0, 5); G.box(x + l / 2, 1.16, -O, l, .032, .035, W0); } } }); }

// ---------------------------------------------------------------- quello che non è di una stanza sola: la cima dei muri, le teste, la pelle di fuori, le soglie
export function struttura(f, p) {
  const q = penna(), { G, segna } = q, M = muri(f, p), y = PIANO[p], T = y + ALTO[p], lati = new Map(), fuori = new Map(giri(f, p).flatMap(g => g.lati).map(l => [l.m, [l.a, l.b]]));
  for (const s of stanze(f, p)) if (!s.aria) for (const a of anello(f, p, s)) { if (!lati.has(a.m)) lati.set(a.m, []); lati.get(a.m)[a.lato] = a.lato ? [a.b, a.a] : [a.a, a.b]; }
  M.forEach((m, i) => {
    if (m.aria) return; const A = lati.get(m)?.[0], E = lati.get(m)?.[1] || fuori.get(m); if (!A || !E) return; const P = (u, k) => [m.m[0] + m.u[0] * u + m.n[0] * O * k, m.m[1] + m.u[1] * u + m.n[1] * O * k], c0 = m.vetro ? W0 : CIMA, su = (a, b, c, d) => G.quad([a[0], T, a[1]], [b[0], T, b[1]], [c[0], T, c[1]], [d[0], T, d[1]], c0), muro = (a, b) => G.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], T, b[1]], [a[0], T, a[1]], c0, [.80, .80, .96, .96]);
    // la cima, spezzata dove c'è una porta
    const D = m.ap.filter(a => a.k !== 'fin').sort((a, b) => a.u - b.u), Q = [[-m.L / 2, m.a, A[0], E[0]]], tr = []; for (const d of D) for (const u of [d.u - d.w / 2, d.u + d.w / 2]) Q.push([u, P(u, 0), P(u, -1), P(u, 1)]); Q.push([m.L / 2, m.b, A[1], E[1]]);
    for (let k = 0; k < Q.length - 1; k++) { const a = Q[k], b = Q[k + 1], j = k % 2 ? i + PORTE : i; tr.push([a[0], b[0], j]); segna(j, () => { su(a[1], a[3], b[3], b[1]); su(a[1], b[1], b[2], a[2]); }); }
    // le teste: si vedono quando il muro accanto è abbassato
    segna(i, () => { muro(m.a, E[0]); muro(A[0], m.a); muro(E[1], m.b); muro(m.b, A[1]); });
    // la pelle di fuori
    if (m.fuori) { const [a, b] = fuori.get(m) || E, X = v => (v[0] - m.m[0]) * m.u[0] + (v[1] - m.m[1]) * m.u[1], torre = !!m.st[0].tonda, c = torre ? TINTA.torre : p ? TINTA.sopra : TINTA.muro, yb = p ? Y1 : 0, xa = X(a), xb = X(b), B = m.vetro ? [] : m.ap.map(e => [e.u - e.w / 2, e.y, e.u + e.w / 2, e.y + e.h]); G.at(m.m[0] + m.n[0] * O, yb, m.m[1] + m.n[1] * O, Math.atan2(m.n[0], m.n[1]));
      tr.forEach(([u0, u1, j], k) => segna(j, () => { const s = k ? u0 : xa, e = k === tr.length - 1 ? xb : u1; if (p) { tela(G, s, e, -.20, .04, [], W0, { a0: .8, a1: 1 }); tela(G, s, e, .04, T - yb, B, c, { a0: 1, a1: 1 }); } else { G.kind(2, () => tela(G, s, e, -.30, m.vetro ? .47 : .40, B, TINTA.zocc, { a0: .8, a1: 1 })); if (!m.vetro) G.kind(torre ? 3 : 2, () => tela(G, s, e, .40, T - yb, B, c, { a0: 1, a1: 1 })); } })); G.up(); }
    // le soglie
    for (const d of D) { const [x, z] = P(d.u, m.fuori ? .5 : 0), ry = Math.atan2(m.n[0], m.n[1]); G.at(x, y, z, ry); G.box(0, -.02, 0, d.w + .02, m.fuori ? .024 : .030, m.fuori ? O + .02 : .12, '#e6b98a', { b: .004 }); if (!m.fuori) for (const s of [-1, 1]) G.box(0, .009, s * .045, d.w, .003, .012, GOLD); G.up(); }
  });
  if (p) { // il bordo del vano della scala
    const [x0, z0, x1, z1] = SCALA.buco, a = H0 - .02, F = (P, R, c = W0) => G.quad([P[0], a, P[1]], [R[0], a, R[1]], [R[0], y, R[1]], [P[0], y, P[1]], c, [.72, .72, .95, .95]); F([x1, z1], [x0, z1]); F([x0, z1], [x0, z0]); F([x0, z0], [x1, z0]); F([x1, z0], [x1, z1]); ringhiera(G, [x0 + .03, z1], [x1, z1], y);
  }
  return fine(q);
}
const PILA = [[.030, 0], [.030, .05], [.020, .09], [.034, .26], [.018, .42], [.024, .50], [.020, .56], [.030, .66], [.030, .72]];
export function ringhiera(G, a, b, y, c = W0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / .17), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; G.at(m[0], y, m[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0])); G.box(0, 0, 0, L, .06, .11, c, { b: .01 }); for (let i = 0; i < n; i++) G.lathe(((i + .5) / n - .5) * L, .06, 0, PILA, c, 7); G.kind(4, () => G.box(0, .78, 0, L + .02, .06, .10, '#b98a5c', { b: .02 })); G.up(); for (const [x, z] of [a, b]) pilastro(G, x, y, z, c);
}
const pilastro = (G, x, y, z, c = W0, h = .92) => { G.box(x, y, z, .15, h, .15, c, { b: .015 }); G.box(x, y + h, z, .19, .035, .19, c, { b: .012 }); G.ball(x, y + h + .10, z, .078, GOLD, 10); for (const [dx, dz, r] of [[0, .076, 0], [0, -.076, PI]]) { G.at(x + dx, y + h * .72, z + dz, r); piatto(G, 'cuore', 0, 0, .002, .042, '#ff8fb4'); G.up(); } };
// ---------------------------------------------------------------- la scala: gradini di legno, la passatoia rosa coi fermi d'oro, la ringhiera, e sotto un armadietto segreto
export function scalone() {
  const G = new Geo(), S = SCALA, n = S.n, run = (S.x0 - S.x1) / n, y0 = PIANO[0], al = (PIANO[1] - PIANO[0]) / n, zm = (S.z0 + S.z1) / 2, W = S.z1 - S.z0, PA = '#ff8fb4', pa = '#ff7aa4';
  for (let i = 0; i < n; i++) {
    const x = S.x0 - (i + .5) * run, y = y0 + (i + 1) * al, f = x + run / 2; G.box(x, y0, zm - .02, run + .002, (i + 1) * al - .034, W - .04, i ? W0 : W0, { skip: 'bk', ao: .86 }); if (i === n - 1) continue; G.kind(4, () => G.box(x + .012, y - .034, zm, run + .045, .034, W + .03, i % 2 ? '#dba062' : '#d99a5a', { b: .008 }));
    G.box(x + .012, y, zm, run + .050, .009, .64, PA, { skip: 'b' }); G.box(f + .008, y - al, zm, .018, al - .02, .64, pa, { skip: 'l' }); G.rod([f + .026, y - al + .016, zm - .35], [f + .026, y - al + .016, zm + .35], .011, GOLD, 5); for (const s of [-1, 1]) { G.ball(f + .026, y - al + .016, zm + s * .355, .018, GOLD, 6); G.box(x + .012, y + .0095, zm + s * .285, run + .050, .001, .022, '#fff0b8'); }
    G.lathe(x, y, S.z1 - .055, PILA, W0, 7); if (i % 2 === 0 && i > 1) piatto(G, 'cuore', x + run / 2, y - al * 1.6, S.z1 - W / 2 + W / 2 - .038, .038, '#ffd0e0'); }
  const zr = S.z1 - .055, P = i => [S.x0 - (i + .5) * run, y0 + (i + 1) * al + .75, zr]; G.kind(4, () => { const a = P(-.15), b = P(n - 1.1); G.rod(a, b, .046, '#b98a5c', 8); }); pilastro(G, S.x0 + .10, y0, zr, W0, .98); pilastro(G, S.x1 + run * .9, PIANO[1] - .02, zr, W0, .92);
  // la porticina sotto la scala
  G.at(-.98, y0, S.z1 - .038); { const w = .62, h = 1.12, c = '#ff9fbf', K = Array.from({ length: 11 }, (_, i) => { const t = PI * i / 10; return [Math.cos(t) * w / 2, h - .24 + Math.sin(t) * .24]; }); const o = G.v(0, .5, .012, 0, 0, 1, col(c)), V = [[w / 2, 0], ...K, [-w / 2, 0]].map(q => G.v(q[0], q[1], .012, 0, 0, 1, col(c))); for (let i = 0; i < V.length - 1; i++) G.I.push(o, V[i], V[i + 1]); G.I.push(o, V.at(-1), V[0]); let q = [w / 2, 0, .016]; for (const k of [...K, [-w / 2, 0]]) { const v = [...k, .016]; G.rod(q, v, .026, W0, 6); q = v; } piatto(G, 'cuore', 0, .66, .020, .13, W0); piatto(G, 'cuore', 0, .665, .024, .095, '#ff5f8f'); G.ball(w / 2 - .09, .50, .045, .028, GOLD, 8); } G.up(); return G;
}
