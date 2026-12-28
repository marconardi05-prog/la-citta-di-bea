// Carte da parati e pavimenti della casa di Bea: li sceglie lei, stanza per stanza. Le pareti hanno i buchi veri di porte e finestre
// (pianta.js) e i pavimenti seguono la forma della stanza, anche quella rotonda delle torri.
import { rng, lerp, clamp, mixc, col } from './core.js';
import { SAG, piatto } from './interni.js';
const PI = Math.PI, TAU = PI * 2, W0 = '#fffaf0', GOLD = '#ffc83d';

// k: il disegno; c: [fondo, disegno, secondo disegno]; b: colore della zoccolatura (0 = niente), bk: come è fatta; s: quante stelline; f: da che fase della casa si trova
export const CARTE = {
  rosa: { n: 'Rosa confetto', k: 'tinta', c: ['#ffcfdc', '#fff3e6', '#ff8fb0'], b: W0, s: 0, f: 1 },
  panna: { n: 'Crema e burro', k: 'tinta', c: ['#ffeecb', '#fff8ea', '#ffc86a'], b: W0, s: 20, f: 1 },
  menta: { n: 'Menta fresca', k: 'tinta', c: ['#c4efdc', '#f2fff8', '#6fd0a4'], b: W0, s: 20, f: 1 },
  cielo: { n: 'Cielo di mattina', k: 'nuvole', c: ['#b4e0ff', '#ffffff', '#ffd76a'], b: W0, s: 45, f: 1 },
  righe: { n: 'Righe da sartoria', k: 'righe', c: ['#ffd0de', '#fff4ea', '#ff8fb0'], b: W0, s: 35, f: 1 },
  righeblu: { n: 'Righe marinare', k: 'righe', c: ['#a9cdf6', '#fdf8ff', '#5f8fe0'], b: W0, s: 35, f: 1 },
  cuori: { n: 'Pioggia di cuori', k: 'cuore', c: ['#ffdbe8', '#ffffff', '#ff7fa8'], b: W0, s: 40, f: 1 },
  stelline: { n: 'Stelline', k: 'stella', c: ['#d6c6ff', '#fff6d8', '#ffd45a'], b: W0, s: 40, f: 1 },
  quadretti: { n: 'Quadretti da picnic', k: 'quadri', c: ['#ffffff', '#ffb0b8', '#ff7f8c'], b: W0, s: 45, f: 1 },
  fiorellini: { n: 'Prato fiorito', k: 'fiore', c: ['#fff0d6', '#ff9fc0', '#8fc4ff'], b: '#d8f0d8', s: 45, f: 1 },
  foglie: { n: 'Foglie di bosco', k: 'foglia', c: ['#d9f2cf', '#7fca86', '#4fa866'], b: W0, s: 45, f: 2 },
  legno: { n: 'Baita di legno', k: 'legno', c: ['#e8b67c', '#d9a064', '#b07a44'], b: 0, s: 60, f: 2 },
  piastrelle: { n: 'Piastrelle lucide', k: 'piastrelle', c: ['#c8f2ee', '#ffffff', '#8adcd2'], b: 0, s: 60, f: 2 },
  bolle: { n: 'Bolle di sapone', k: 'bolle', c: ['#bfe9f6', '#ffffff', '#ffb8dc'], b: W0, s: 55, f: 2 },
  lune: { n: 'Notte di luna', k: 'luna', c: ['#7a74cc', '#ffe9a0', '#cfc4ff'], b: '#e6dcff', s: 70, f: 2 },
  mattoni: { n: 'Mattoncini', k: 'mattoni', c: ['#f0a08a', '#e08a74', '#c8705c'], b: 0, s: 60, f: 2 },
  rombi: { n: 'Rombi di arlecchino', k: 'rombo', c: ['#fff0c8', '#ffb45a', '#6fd0c4'], b: W0, s: 55, f: 2 },
  coralline: { n: 'Onde del mare', k: 'mare', c: ['#d8f3ff', '#7fd0ea', '#4fb0dc'], b: 0, s: 90, f: 3 },
  colline: { n: 'Colline incantate', k: 'colline', c: ['#cfeaff', '#a8e0a0', '#7cc886'], b: 0, s: 90, f: 3 },
  arcobaleno: { n: 'Arcobaleni', k: 'arcobaleno', c: ['#fff4fa', '#ff9fc0', '#8fd0ff'], b: W0, s: 80, f: 3 },
  damasco: { n: 'Damasco di velluto', k: 'damasco', c: ['#f3b6cf', '#ffd6e4', '#e88fb4'], b: W0, bk: 'oro', s: 120, f: 4 },
  damascoblu: { n: 'Damasco della notte', k: 'damasco', c: ['#8f9ae8', '#b4bcff', '#ffd76a'], b: W0, bk: 'oro', s: 120, f: 4 },
  oro: { n: 'Sala degli specchi', k: 'righine', c: ['#fff6e0', '#ffd86a', '#ffb93d'], b: W0, bk: 'oro', s: 150, f: 5 },
  castello: { n: 'Pietre di castello', k: 'pietra', c: ['#e8dcec', '#d8c8e0', '#c0a8d0'], b: 0, s: 100, f: 5 }
};
export const PAVI = {
  miele: { n: 'Assi color miele', k: 'assi', c: ['#e2a868', '#cf9150'], s: 0, f: 1 },
  betulla: { n: 'Assi di betulla', k: 'assi', c: ['#f3d9b0', '#e6c596'], s: 25, f: 1 },
  noce: { n: 'Assi di noce', k: 'assi', c: ['#b9794a', '#a2653a'], s: 25, f: 1 },
  bianche: { n: 'Assi sbiancate', k: 'assi', c: ['#fbf1ea', '#efdfd8'], s: 35, f: 1 },
  scacchirosa: { n: 'Scacchi rosa', k: 'scacchi', c: ['#fff6f0', '#ffb8cc'], s: 40, f: 1 },
  scacchimenta: { n: 'Scacchi alla menta', k: 'scacchi', c: ['#fffaf2', '#a8e4cc'], s: 40, f: 1 },
  parquet: { n: 'Parquet a riquadri', k: 'parquet', c: ['#dda463', '#c98a4c'], s: 50, f: 2 },
  spina: { n: 'Parquet a spina', k: 'spina', c: ['#d99a5a', '#c07f44'], s: 70, f: 2 },
  esagoni: { n: 'Esagoni di panna', k: 'esagoni', c: ['#fffaf4', '#d9f0f4', '#ffdbe6'], s: 60, f: 2 },
  cotto: { n: 'Cotto di campagna', k: 'cotto', c: ['#e8946a', '#d97f56'], s: 45, f: 2 },
  moquette: { n: 'Moquette morbida', k: 'moquette', c: ['#ffc4d8', '#ff9fc0'], s: 45, f: 2 },
  moquetteblu: { n: 'Moquette di stelle', k: 'moquette', c: ['#8c8fe0', '#ffe27a'], s: 60, f: 3 },
  rombi: { n: 'Marmo a rombi', k: 'rombi', c: ['#fffaf6', '#e3cfe8'], s: 90, f: 4 },
  marmo: { n: 'Marmo rosa', k: 'lastre', c: ['#ffe0e6', '#f6c8d6'], s: 110, f: 4 },
  scacchinotte: { n: 'Gran ballo', k: 'scacchi', c: ['#fffaf6', '#6a62b8'], s: 100, f: 5 },
  pietra: { n: 'Pietra di giardino', k: 'lastre', c: ['#efe2d4', '#dfcdbd'], s: 50, f: 3 }
};
// le tende: di queste si riempiono tutte le finestre della stanza. k: drappo (fino a terra), corta (al davanzale), pizzo, rullo
export const TENDE = {
  nuvola: { n: 'Tendine di pizzo', k: 'pizzo', c: ['#ffffff', '#ffe3ee'], s: 25, f: 1 },
  rosa: { n: 'Tendoni rosa', k: 'drappo', c: ['#ff9fbc', '#ffd0de'], s: 40, f: 1 },
  quadri: { n: 'Tendine a quadretti', k: 'corta', c: ['#ff8f9c', '#ffffff'], s: 30, f: 1 },
  menta: { n: 'Tendine alla menta', k: 'corta', c: ['#8fdcc0', '#ffffff'], s: 30, f: 1 },
  cielo: { n: 'Tendoni celesti', k: 'drappo', c: ['#8fc4f6', '#d8ecff'], s: 40, f: 1 },
  sole: { n: 'Tendoni color sole', k: 'drappo', c: ['#ffc94a', '#fff0c0'], s: 40, f: 2 },
  lilla: { n: 'Tendoni di lavanda', k: 'drappo', c: ['#b79cf4', '#e6dcff'], s: 45, f: 2 },
  rosso: { n: 'Velluto da teatro', k: 'drappo', c: ['#d8325a', '#ffc83d'], s: 90, f: 4 },
  notte: { n: 'Velluto della notte', k: 'drappo', c: ['#5a58b8', '#ffd76a'], s: 90, f: 5 }
};
// come nasce ogni stanza: [carta, pavimento]
export const NASCE = { casa: ['rosa', 'miele'], camera: ['stelline', 'betulla'], cucina: ['quadretti', 'scacchimenta'], scala: ['righe', 'rombi'], su: ['cielo', 'betulla'], ballatoio: ['righe', 'miele'], torre: ['cuori', 'spina'], serra: ['menta', 'pietra'], su2: ['arcobaleno', 'moquette'], torresu: ['lune', 'moquetteblu'], bagno: ['bolle', 'esagoni'], torre2: ['damascoblu', 'spina'], su3: ['oro', 'scacchinotte'], su4: ['fiorellini', 'parquet'], torresu2: ['damasco', 'marmo'] };

// ---------------------------------------------------------------- pareti. x lungo il muro, y su, z verso la stanza. B: i buchi [{x0,x1,y0,y1}]
const dentroB = (B, x, y, m = 0) => B.some(b => x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m);
function griglia(G, a, b, y0, y1, B, z, c, ao, tx = [], ty = []) {
  const X = [a, b], Y = [y0, y1], più = (L, v, p, q) => { if (v > p + .004 && v < q - .004 && !L.some(w => Math.abs(w - v) < .004)) L.push(v); }; for (const q of B) { più(X, q.x0, a, b); più(X, q.x1, a, b); più(Y, q.y0, y0, y1); più(Y, q.y1, y0, y1); } for (const v of tx) più(X, v, a, b); for (const v of ty) più(Y, v, y0, y1); X.sort((p, q) => p - q); Y.sort((p, q) => p - q);
  for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { const p = X[i], q = X[i + 1], s = Y[j], t = Y[j + 1], mx = (p + q) / 2, my = (s + t) / 2; if (dentroB(B, mx, my)) continue; G.quad([p, s, z], [q, s, z], [q, t, z], [p, t, z], typeof c === 'function' ? c(mx, my) : c, [ao(p, s), ao(q, s), ao(q, t), ao(p, t)]); }
}
// una parete intera. T: tratti [{a, b, i}] (i: il numero del pezzo di muro, chiama segna(i, fn)); ang: se ai due capi c'è un angolo
export function parete(G, { x0, x1, h, B, st, bois = .72, ang = [1, 1], T, segna }) {
  const [c1, c2, c3] = st.c, k = st.k, bc = st.b, yb = bc ? bois : 0, yt = h - .16, dor = st.bk === 'oro', mod = W0;
  const ao = (x, y) => 1 - .20 * ((ang[0] ? Math.exp(-(x - x0) / .32) : 0) + (ang[1] ? Math.exp(-(x1 - x) / .32) : 0)) - .15 * Math.exp(-y / .30) - .10 * Math.exp(-(h - y) / .3), AX = [x0 + .14, x0 + .42, x1 - .42, x1 - .14], AY = [yb + .28, lerp(yb, yt, .5), yt - .22], tr = x => T.find(t => x >= t.a - 1e-6 && x <= t.b + 1e-6) || T[0], pat = (x, y, m, fn) => { if (x - m < x0 || x + m > x1 || y - m < yb + .02 || y + m > yt || dentroB(B, x, y, m + .085)) return; const t = tr(x); if (T.some(q => q.w !== t.w && q.a < x + m && q.b > x - m)) return; segna(t.i, fn); };
  for (const t of T) segna(t.i, () => {
    if (k === 'righe' || k === 'righine') { const n = Math.max(2, Math.round((x1 - x0) / (k === 'righe' ? .30 : .34))), w = (x1 - x0) / n, X = []; if (k === 'righe') { for (let i = 1; i < n; i++) X.push(x0 + i * w); griglia(G, t.a, t.b, yb, yt, B, 0, x => Math.floor((x - x0) / w) % 2 ? c1 : c2, ao, [...X, ...AX], AY); } else { for (let i = 0; i < n; i++) { const m = x0 + (i + .5) * w; X.push(m - .045, m - .030, m + .030, m + .045); } griglia(G, t.a, t.b, yb, yt, B, 0, x => { const d = Math.abs(((x - x0) / w % 1) - .5) * w; return d < .030 ? c2 : d < .045 ? c3 : c1; }, ao, [...X, ...AX], AY); } }
    else if (k === 'quadri') { const s = .21, X = [], Y = []; for (let x = x0 + s; x < x1; x += s) X.push(x); for (let y = yb + s; y < yt; y += s) Y.push(y); griglia(G, t.a, t.b, yb, yt, B, 0, (x, y) => { const q = (Math.floor((x - x0) / s) % 2) + (Math.floor((y - yb) / s) % 2); return q === 2 ? c3 : q ? c2 : c1; }, ao, X, Y); }
    else if (k === 'piastrelle') { griglia(G, t.a, t.b, 0, yt, B, 0, mixc(c1, '#8aa8b8', .35), ao, AX, AY); const n = Math.round((x1 - x0) / .235), w = (x1 - x0) / n, m = Math.round(yt / .235), v = yt / m; G.kind(10, () => { for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = x0 + i * w + .006, b = a + w - .012, s = j * v + .006, u = s + v - .012, mx = (a + b) / 2, my = (s + u) / 2; if (mx < t.a || mx > t.b || B.some(q => b > q.x0 && a < q.x1 && u > q.y0 && s < q.y1)) continue; const g = j === Math.round(m * .55); G.quad([a, s, .006], [b, s, .006], [b, u, .006], [a, u, .006], g ? c3 : (i * 7 + j * 5) % 11 === 0 ? c2 : mixc(c1, c2, ((i * 13 + j * 29) % 7) / 16), [ao(a, s), ao(b, s), ao(b, u), ao(a, u)]); } }); }
    else G.kind(k === 'legno' ? 4 : k === 'mattoni' ? 3 : k === 'pietra' ? 2 : 0, () => griglia(G, t.a, t.b, yb, yt, B, 0, c1, ao, AX, AY));
  });
  const L = x1 - x0;
  if (SAG[k] || k === 'bolle' || k === 'arcobaleno') { const s = k === 'arcobaleno' ? .72 : .46, nx = Math.max(1, Math.round(L / s)), ny = Math.max(1, Math.round((yt - yb - .06) / (s * .92))); for (let j = 0; j < ny; j++) for (let i = 0; i < nx + (j % 2 ? 0 : 1); i++) { const x = x0 + (i + (j % 2 ? .5 : 0)) * L / nx, y = yb + .03 + (j + .5) * (yt - yb - .06) / ny, g = (i + j) % 2; if (k === 'bolle') pat(x + ((i * 7 + j * 3) % 5 - 2) * .02, y, .10, () => { const r = g ? .058 : .088; piatto(G, 'tondo', x, y, .004, r, c2); piatto(G, 'tondo', x, y, .0055, r * .82, mixc(c1, g ? c3 : c2, .38)); piatto(G, 'tondo', x - r * .34, y + r * .36, .007, r * .20, '#ffffff'); }); else if (k === 'arcobaleno') pat(x, y, .20, () => { const cs = ['#ff8fae', '#ffd06a', '#8fe0b0', '#8fc4ff']; cs.forEach((c, q) => { const r1 = .19 - q * .032, r0 = r1 - .032, n = 10; for (let e = 0; e < n; e++) { const a = PI * e / n, b = PI * (e + 1) / n, P = (r, t) => [x + Math.cos(t) * r, y - .06 + Math.sin(t) * r, .004]; G.quad(P(r0, b), P(r0, a), P(r1, a), P(r1, b), c); } }); for (const s of [-1, 1]) for (const [u, w, r] of [[-.03, 0, .035], [.03, 0, .035], [0, .022, .042]]) piatto(G, 'tondo', x + s * .14 + u, y - .07 + w, .006, r, '#ffffff'); }); else pat(x, y, .09, () => piatto(G, k, x, y, .004, g ? .062 : .082, g ? c3 : c2, k === 'foglia' ? (i % 2 ? .6 : -.6) : 0)); } }
  if (k === 'nuvole') for (let i = 0; i < L * 1.6; i++) { const x = x0 + .3 + (i * .77 % 1) * (L - .6), y = yb + .20 + (i * .618 % 1) * (yt - yb - .34), s = .09 + (i % 3) * .025; pat(x, y, s * 2, () => { for (const [a, b, r] of [[-1, 0, .8], [0, .35, 1.05], [1, 0, .85], [.1, -.25, .9]]) piatto(G, 'tondo', x + a * s, y + b * s, .004 + i * .0002, r * s, c2); }); }
  if (k === 'damasco') { const s = .52, nx = Math.max(1, Math.round(L / s)), ny = Math.max(1, Math.round((yt - yb) / (s * .80))); for (let j = 0; j < ny; j++) for (let i = 0; i < nx + (j % 2 ? 0 : 1); i++) { const x = x0 + (i + (j % 2 ? .5 : 0)) * L / nx, y = yb + (j + .5) * (yt - yb) / ny; pat(x, y, .15, () => { piatto(G, 'rombo', x, y, .003, .17, c2); piatto(G, 'rombo', x, y, .0042, .13, c1); piatto(G, 'fiore', x, y, .0055, .062, c3); for (const q of [-1, 1]) { piatto(G, 'foglia', x + q * .058, y + .085, .0055, .050, c3, -q * .7); piatto(G, 'foglia', x + q * .058, y - .085, .0055, .050, c3, q * .7 + PI); } }); } }
  if (k === 'mare' || k === 'colline') { const onda = (f, c, z) => { const n = Math.max(6, Math.round(L / .11)); for (let i = 0; i < n; i++) { const a = x0 + L * i / n, b = x0 + L * (i + 1) / n, mx = (a + b) / 2, t = tr(mx), q = B.find(q => b > q.x0 + .001 && a < q.x1 - .001); if (q && q.y0 < .2) continue; const y = v => Math.min(f(v), q ? q.y0 : 9); segna(t.i, () => G.quad([a, 0, z], [b, 0, z], [b, y(b), z], [a, y(a), z], c, [ao(a, 0), ao(b, 0), ao(b, 1), ao(a, 1)])); } };
    if (k === 'mare') { onda(x => 1.12 + .05 * Math.sin(x * 5.2) + .03 * Math.sin(x * 2.1), '#b4e6f6', .003); onda(x => .86 + .06 * Math.sin(x * 4.3 + 1.4), c2, .005); onda(x => .58 + .06 * Math.sin(x * 4.9 + .4), c3, .007); for (let i = 0; i < L * 2.2; i++) { const x = x0 + .2 + (i * .618 % 1) * (L - .4), y = .22 + (i * .37 % 1) * .62; if (!dentroB(B, x, y, .1)) segna(tr(x).i, () => i % 3 ? piatto(G, 'tondo', x, y, .009, .022, '#ffffff') : (piatto(G, 'rombo', x, y, .009, .075, ['#ffb45a', '#ff8fb4', '#ffe27a'][i % 9 / 3 | 0], PI / 2), piatto(G, 'cuore', x + .085, y, .0095, .035, ['#ffb45a', '#ff8fb4', '#ffe27a'][i % 9 / 3 | 0], PI / 2))); } }
    else { onda(x => 1.05 + .16 * Math.sin(x * 1.3 + .6), '#cdeec0', .003); onda(x => .78 + .14 * Math.sin(x * 1.7 + 2.2), c2, .005); onda(x => .46 + .10 * Math.sin(x * 1.5), c3, .007); for (let i = 0; i < L * 1.5; i++) { const x = x0 + .25 + (i * .618 % 1) * (L - .5), y = .55 + .30 * (i * .37 % 1); if (dentroB(B, x, y + .15, .16)) continue; segna(tr(x).i, () => { G.quad([x - .012, y, .009], [x + .012, y, .009], [x + .012, y + .12, .009], [x - .012, y + .12, .009], '#a8784a'); piatto(G, 'tondo', x, y + .20, .010, .085, i % 3 ? '#5fb878' : '#ff9fc0'); piatto(G, 'tondo', x - .025, y + .225, .0115, .045, i % 3 ? '#8ad89a' : '#ffc4d8'); }); } } for (let i = 0; i < L * .9; i++) { const x = x0 + .3 + (i * .77 % 1) * (L - .6), y = 1.45 + (i * .618 % 1) * (yt - 1.6), s = .08; pat(x, y, .17, () => { for (const [a, b, r] of [[-1, 0, .8], [0, .35, 1.05], [1, 0, .85]]) piatto(G, 'tondo', x + a * s, y + b * s, .004, r * s, '#ffffff'); }); } }
  // la zoccolatura coi pannelli, il battiscopa e la cornice del soffitto: a tratti, dove non ci sono porte
  const liberi = (y) => { let I = T.map(t => [t.a, t.b, t.i]); for (const q of B) if (q.y0 < y) I = I.flatMap(([a, b, i]) => q.x1 <= a || q.x0 >= b ? [[a, b, i]] : [[a, q.x0, i], [q.x1, b, i]].filter(s => s[1] - s[0] > .03)); return I; };
  if (bc) for (const [a, b, i] of liberi(yb)) segna(i, () => { griglia(G, a, b, 0, yb, [], .010, bc, ao, AX, [.30]); const n = Math.max(1, Math.round((b - a) / .78)), w = (b - a) / n; if (w > .30) for (let e = 0; e < n; e++) { const x = a + (e + .5) * w, p = w / 2 - .085, v = yb * .30, y = yb * .55, cp = dor ? GOLD : mixc(bc, '#ffffff', .35); for (const [dx, dy, ww, hh] of [[0, v, 2 * p + .028, .026], [0, -v, 2 * p + .028, .026], [-p, 0, .026, 2 * v], [p, 0, .026, 2 * v]]) G.box(x + dx, y + dy - hh / 2, .018, ww, hh, .020, cp, { skip: 'k', ao: .9 }); if (w > .45) piatto(G, 'cuore', x, y, .018, .05, mixc(bc, c3, .55)); } G.box((a + b) / 2, yb - .02, .024, b - a, .052, .058, mod, { skip: 'kb', ao: .85 }); G.box((a + b) / 2, yb + .032, .018, b - a, .016, .042, GOLD, { skip: 'kb' }); });
  for (const [a, b, i] of liberi(.14)) segna(i, () => G.box((a + b) / 2, 0, .024, b - a, .14, .048, W0, { skip: 'kb', ao: .7 }));
  for (const t of T) segna(t.i, () => { const m = (t.a + t.b) / 2, w = t.b - t.a; G.box(m, h - .16, .034, w, .06, .068, mod, { skip: 'k', ao: .85 }); G.box(m, h - .10, .055, w, .10, .11, mod, { skip: 'k', ao: .9 }); G.box(m, h - .188, .018, w, .020, .036, GOLD, { skip: 'k' }); });
}

// ---------------------------------------------------------------- pavimenti: ogni assicella e ogni piastrella è tagliata sulla forma della stanza
const taglia = (Q, P) => { let R = Q; for (let i = 0; i < P.length && R.length; i++) { const a = P[i], b = P[(i + 1) % P.length], d = q => (q[0] - a[0]) * -(b[1] - a[1]) + (q[1] - a[1]) * (b[0] - a[0]), O = []; for (let j = 0; j < R.length; j++) { const p = R[j], q = R[(j + 1) % R.length], e = d(p), f = d(q); if (e <= 1e-9) O.push(p); if (e < -1e-9 && f > 1e-9 || e > 1e-9 && f < -1e-9) { const t = e / (e - f); O.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } R = O; } return R; };
// P: poligono convesso; ao(x, z): quanto è in ombra un punto; y: a che altezza
export function pavimento(G, P, st, ao, y = 0, seed = 5, B = P) {
  const [c1, c2, c3 = '#ffffff'] = st.c, r = rng(seed), xs = B.map(p => p[0]), zs = B.map(p => p[1]), X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs), k = st.k;
  const poli = (Q, c, dy = 0) => { const R = taglia(Q, P); if (R.length < 3) return; c = col(c); const v = R.map(p => G.v(p[0], y + dy, p[1], 0, 1, 0, c, ao(p[0], p[1]))); for (let i = 1; i < v.length - 1; i++) G.I.push(v[0], v[i], v[i + 1]); }, R4 = (a, b, x, z, c, dy) => poli([[a, z], [x, z], [x, b], [a, b]], c, dy), base = (c, dy = -.012) => { const n = 5; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) R4(lerp(X0, X1, i / n), lerp(Z0, Z1, j / n), lerp(X0, X1, (i + 1) / n), lerp(Z0, Z1, (j + 1) / n), c, dy); };
  if (k === 'assi') { const n = Math.max(1, Math.round((Z1 - Z0) / .30)), d = (Z1 - Z0) / n; base(mixc(c2, '#3a1a20', .5)); for (let j = 0; j < n; j++) { let x = X0 - r() * .8; while (x < X1) { const l = .9 + r() * .7, c = mixc(c1, c2, r()), a = Math.max(x, X0) + .005, b = Math.min(x + l, X1) - .005, T = [a, ...[X0 + .20, X0 + .55, X1 - .55, X1 - .20].filter(v => v > a + .02 && v < b - .02), b]; for (let i = 0; i < T.length - 1; i++) if (T[i + 1] > T[i]) R4(T[i], Z0 + j * d + .005, T[i + 1], Z0 + (j + 1) * d - .005, c); x += l; } } }
  else if (k === 'scacchi' || k === 'cotto') { const s = k === 'cotto' ? .40 : .52, nx = Math.max(1, Math.round((X1 - X0) / s)), nz = Math.max(1, Math.round((Z1 - Z0) / s)), a = (X1 - X0) / nx, b = (Z1 - Z0) / nz, e = k === 'cotto' ? .010 : 0; if (e) base('#f6dcc4'); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) R4(X0 + i * a + e, Z0 + j * b + e, X0 + (i + 1) * a - e, Z0 + (j + 1) * b - e, k === 'cotto' ? mixc(c1, c2, r()) : (i + j) % 2 ? c1 : c2); }
  else if (k === 'rombi') { const s = .60, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, n = Math.ceil((X1 - X0 + Z1 - Z0) / s / 1.4) + 2; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = cx + (i - j) * s * .5, z = cz + (i + j) * s * .5; if (x < X0 - s || x > X1 + s || z < Z0 - s || z > Z1 + s) continue; poli([[x, z + s / 2], [x + s / 2, z], [x, z - s / 2], [x - s / 2, z]], Math.abs(i + j) % 2 ? c1 : c2); if (Math.abs(i + j) % 2) poli([[x, z + .055], [x + .055, z], [x, z - .055], [x - .055, z]], GOLD, .003); } }
  else if (k === 'parquet') { const nx = Math.max(1, Math.round((X1 - X0) / .72)), nz = Math.max(1, Math.round((Z1 - Z0) / .72)), a = (X1 - X0) / nx, b = (Z1 - Z0) / nz; base(mixc(c2, '#3a1a20', .45)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let e = 0; e < 4; e++) { const x = X0 + i * a, z = Z0 + j * b, c = mixc(c1, c2, r()); (i + j) % 2 ? R4(x + e * a / 4 + .004, z + .004, x + (e + 1) * a / 4 - .004, z + b - .004, c) : R4(x + .004, z + e * b / 4 + .004, x + a - .004, z + (e + 1) * b / 4 - .004, c); } }
  else if (k === 'spina') { const w = .15, l = .60, g = .0035; base(mixc(c2, '#3a1a20', .45)); const q = Math.SQRT1_2, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, n = Math.ceil(Math.hypot(X1 - X0, Z1 - Z0) / 2 / w) + 6, ru = (u, v) => [cx + (u - v) * q, cz + (u + v) * q], pz = (u0, v0, u1, v1, c) => { const p = [ru(u0 + g, v1 - g), ru(u1 - g, v1 - g), ru(u1 - g, v0 + g), ru(u0 + g, v0 + g)]; const mx = (p[0][0] + p[2][0]) / 2, mz = (p[0][1] + p[2][1]) / 2; if (mx < X0 - l || mx > X1 + l || mz < Z0 - l || mz > Z1 + l) return; poli(p, c); }; for (let i = -n; i <= n; i++) for (let j = -Math.ceil(n / 4); j <= Math.ceil(n / 4); j++) { const u = i * w + j * l * 2, v = i * w; if (Math.abs(u) > n * w * 1.6) continue; pz(u, v, u + l, v + w, mixc(c1, c2, r())); pz(u + l, v + w - l, u + l + w, v + w, mixc(c1, c2, r())); } }
  else if (k === 'esagoni') { const s = .24, hx = s * 1.732, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2; base('#e8dcd8'); for (let j = -Math.ceil((Z1 - Z0) / s / 3) - 1; j <= Math.ceil((Z1 - Z0) / s / 3) + 1; j++) for (let i = -Math.ceil((X1 - X0) / hx / 2) - 1; i <= Math.ceil((X1 - X0) / hx / 2) + 1; i++) { const x = cx + (i + (j & 1) * .5) * hx, z = cz + j * s * 1.5, e = ((i * 2 + (j & 1) + j * 2) % 3 + 3) % 3; poli(Array.from({ length: 6 }, (_, t) => [x + Math.sin(t * PI / 3) * s * .96, z + Math.cos(t * PI / 3) * s * .96]), [c1, c2, c3][e]); } }
  else if (k === 'lastre') { const n = Math.max(1, Math.round((Z1 - Z0) / .62)), d = (Z1 - Z0) / n; base(mixc(c2, '#a08a90', .35)); for (let j = 0; j < n; j++) { let x = X0 - (j % 2) * .45; while (x < X1) { const l = .74 + r() * .34, c = mixc(c1, c2, r()); R4(x + .007, Z0 + j * d + .007, x + l - .007, Z0 + (j + 1) * d - .007, c); x += l; } } }
  else { const n = Math.ceil((X1 - X0) / .42), m = Math.ceil((Z1 - Z0) / .42); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) R4(X0 + i * .42, Z0 + j * .42, X0 + (i + 1) * .42, Z0 + (j + 1) * .42, c1); const st5 = (x, z, s, a) => { const Q = []; for (let i = 0; i < 10; i++) { const t = a + i / 10 * TAU, e = i % 2 ? s * .46 : s; Q.push([x + Math.sin(t) * e, z + Math.cos(t) * e]); } const C = col(c2), o = [x, z]; if (taglia(Q.filter((_, i) => i % 2 === 0), P).length !== 5) return; for (let i = 0; i < 10; i++) { const p = Q[i], q = Q[(i + 1) % 10], v = [o, p, q].map(p => G.v(p[0], y + .003, p[1], 0, 1, 0, C, ao(p[0], p[1]))); G.I.push(v[0], v[1], v[2]); } }; for (let i = 0; i < (X1 - X0) * (Z1 - Z0) * .9; i++) { const x = lerp(X0, X1, (i * .618 + .13) % 1), z = lerp(Z0, Z1, (i * .377 + .41) % 1); st5(x, z, .045 + (i % 3) * .018, i); } }
}
