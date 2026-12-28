// La pianta della casa di Bea: una sola, per fuori e per dentro. Da qui nascono le facciate, le stanze, le porte e le finestre:
// quello che si vede da fuori è esattamente lo spazio che c'è dentro.
// Misure in metri, sulle mezzerie dei muri. +z è il cancello, +x è la destra di chi guarda la casa. p: 0 a terra, 1 di sopra. f: la fase da cui c'è, t: l'ultima in cui c'è.
export const MURO = .28, H0 = 2.55, Y1 = 2.80, H1 = 2.35, FASI = 6;
const ret = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
export const LATO8 = 2.0 * Math.tan(Math.PI / 8) * 2;
const otto = (cx, cz, a = 2.0) => { const l = a * Math.tan(Math.PI / 8); return [[cx - l, cz + a], [cx + l, cz + a], [cx + a, cz + l], [cx + a, cz - l], [cx + l, cz - a], [cx - l, cz - a], [cx - a, cz - l], [cx - a, cz + l]]; };
export const TORRE = [9.1, -.6], TORRE2 = [-9.3, -.5];
export const STANZE = [
  { id: 'casa', n: 'Soggiorno', f: 1, p: 0, parti: [ret(-3.1, -2.6, 3.1, 2.6)] },
  { id: 'camera', n: 'Cameretta', f: 2, p: 0, parti: [ret(3.1, -2.6, 7.1, 1.4)] },
  { id: 'cucina', n: 'Cucina', f: 3, p: 0, parti: [ret(-7.3, -2.6, -3.1, 1.6), [[-6.5, 1.6], [-6.0, 2.4], [-4.4, 2.4], [-3.9, 1.6]]] },
  { id: 'scala', n: 'Sala della scala', f: 4, p: 0, parti: [ret(-3.1, -6.6, 3.1, -2.6)] },
  { id: 'su', n: 'Stanza dei sogni', f: 4, p: 1, parti: [ret(-3.1, -2.6, 3.1, 2.6)] },
  { id: 'ballatoio', n: 'Ballatoio', f: 4, p: 1, parti: [ret(-3.1, -6.6, 3.1, -2.6)] },
  { id: 'balcone', n: 'Balcone fiorito', f: 4, p: 1, aria: 1, parti: [ret(-1.8, 2.6, 1.8, 3.9)] },
  { id: 'torre', n: 'Torretta', f: 5, p: 0, parti: [otto(...TORRE)] },
  { id: 'serra', n: 'Serra', f: 5, p: 0, vetro: 1, parti: [ret(-7.3, -6.6, -3.1, -2.6)] },
  { id: 'su2', n: 'Stanza dei giochi', f: 5, p: 1, parti: [ret(3.1, -2.6, 7.1, 1.4)] },
  { id: 'torresu', n: 'In cima alla torre', f: 5, p: 1, parti: [otto(...TORRE)] },
  { id: 'bagno', n: 'Bagno delle bolle', f: 6, p: 0, parti: [ret(3.1, -6.6, 7.1, -2.6)] },
  { id: 'torre2', n: 'Torre della musica', f: 6, p: 0, parti: [otto(...TORRE2)] },
  { id: 'su3', n: 'Stanza delle feste', f: 6, p: 1, parti: [ret(-7.3, -2.6, -3.1, 1.6)] },
  { id: 'su4', n: 'Stanza degli ospiti', f: 6, p: 1, parti: [ret(3.1, -6.6, 7.1, -2.6)] },
  { id: 'terrazza', n: 'Terrazza', f: 6, p: 1, aria: 1, parti: [ret(-7.3, -6.6, -3.1, -2.6)] },
  { id: 'torresu2', n: 'Torre delle stelle', f: 6, p: 1, parti: [otto(...TORRE2)] }
];
// la scala: lungo il muro di fondo, si sale da destra a sinistra
export const SCALA = { f: 4, x0: 2.02, x1: -1.76, z0: -6.46, z1: -5.30, n: 14, buco: [-1.76, -6.46, 2.96, -5.30] };
// porte, archi e finestre: k porta | arco | vetro (portafinestra) | fin. y è il davanzale. Dove c'era una finestra e arriva una stanza nuova, si apre un arco
const L8 = .7071, lati = ([cx, cz], p, f, sx) => [[0, 2], [2 * L8 * sx, 2 * L8], [2 * sx, 0], [0, -2]].map(([a, b]) => ({ k: 'fin', x: cx + a, z: cz + b, p, f, w: .84, h: p ? 1.30 : 1.35, y: p ? .72 : .82, tondo: 1 }));
export const APERTURE = [
  { k: 'porta', x: 0, z: 2.6, p: 0, f: 1, w: 1.10, h: 2.02 },
  { k: 'fin', x: -1.95, z: 2.6, p: 0, f: 1, w: 1.15, h: 1.25, y: .84, fiori: 1 }, { k: 'fin', x: 1.95, z: 2.6, p: 0, f: 1, w: 1.15, h: 1.25, y: .84, fiori: 1 },
  { k: 'fin', x: -3.1, z: -.5, p: 0, f: 1, t: 2, w: 1.10, h: 1.25, y: .84 }, { k: 'fin', x: 3.1, z: -.6, p: 0, f: 1, t: 1, w: 1.10, h: 1.25, y: .84 }, { k: 'fin', x: 0, z: -2.6, p: 0, f: 1, t: 3, w: 1.50, h: 1.25, y: .84 },
  { k: 'arco', x: 3.1, z: -.6, p: 0, f: 2, w: 1.16, h: 2.06 }, { k: 'fin', x: 5.1, z: 1.4, p: 0, f: 2, w: 1.30, h: 1.25, y: .84, fiori: 1 }, { k: 'fin', x: 7.1, z: -.6, p: 0, f: 2, t: 4, w: 1.10, h: 1.25, y: .84 }, { k: 'fin', x: 5.1, z: -2.6, p: 0, f: 2, t: 5, w: 1.10, h: 1.25, y: .84 },
  { k: 'arco', x: -3.1, z: -.5, p: 0, f: 3, w: 1.16, h: 2.06 }, { k: 'fin', x: -5.2, z: 2.4, p: 0, f: 3, w: 1.24, h: 1.35, y: .84, fiori: 1 }, { k: 'fin', x: -6.25, z: 2.0, p: 0, f: 3, w: .56, h: 1.35, y: .84 }, { k: 'fin', x: -4.15, z: 2.0, p: 0, f: 3, w: .56, h: 1.35, y: .84 },
  { k: 'fin', x: -7.3, z: -.5, p: 0, f: 3, t: 5, w: 1.10, h: 1.25, y: .84 }, { k: 'fin', x: -5.2, z: -2.6, p: 0, f: 3, t: 4, w: 1.10, h: 1.25, y: .84 },
  { k: 'arco', x: 0, z: -2.6, p: 0, f: 4, w: 1.70, h: 2.10 }, { k: 'fin', x: -3.1, z: -4.0, p: 0, f: 4, t: 4, w: 1.10, h: 1.25, y: .84 }, { k: 'fin', x: 3.1, z: -4.0, p: 0, f: 4, t: 5, w: 1.10, h: 1.25, y: .84 },
  { k: 'vetro', x: 0, z: 2.6, p: 1, f: 4, w: 1.50, h: 1.98 }, { k: 'fin', x: -2.42, z: 2.6, p: 1, f: 4, w: .82, h: 1.20, y: .74, fiori: 1 }, { k: 'fin', x: 2.42, z: 2.6, p: 1, f: 4, w: .82, h: 1.20, y: .74, fiori: 1 },
  { k: 'arco', x: 0, z: -2.6, p: 1, f: 4, w: 1.40, h: 1.98 },
  { k: 'fin', x: .4, z: -6.6, p: 1, f: 4, w: 1.60, h: 1.30, y: .70 }, { k: 'fin', x: -3.1, z: -4.0, p: 1, f: 4, t: 5, w: 1.10, h: 1.20, y: .74 }, { k: 'fin', x: 3.1, z: -4.0, p: 1, f: 4, t: 5, w: 1.10, h: 1.20, y: .74 },
  { k: 'arco', x: 7.1, z: -.6, p: 0, f: 5, w: 1.06, h: 2.04 }, ...lati(TORRE, 0, 5, 1), { k: 'arco', x: -5.2, z: -2.6, p: 0, f: 5, w: 1.16, h: 2.06 }, { k: 'arco', x: -3.1, z: -4.0, p: 0, f: 5, w: 1.16, h: 2.06 },
  { k: 'arco', x: 3.1, z: -.6, p: 1, f: 5, w: 1.16, h: 1.98 }, { k: 'fin', x: 5.1, z: 1.4, p: 1, f: 5, w: 1.30, h: 1.20, y: .74, fiori: 1 }, { k: 'fin', x: 5.1, z: -2.6, p: 1, f: 5, t: 5, w: 1.10, h: 1.20, y: .74 }, { k: 'arco', x: 7.1, z: -.6, p: 1, f: 5, w: 1.06, h: 1.96 }, ...lati(TORRE, 1, 5, 1),
  { k: 'arco', x: 5.1, z: -2.6, p: 0, f: 6, w: 1.16, h: 2.06 }, { k: 'arco', x: 3.1, z: -4.0, p: 0, f: 6, w: 1.16, h: 2.06 }, { k: 'fin', x: 7.1, z: -4.6, p: 0, f: 6, w: 1.0, h: 1.10, y: 1.00, tondo: 1 }, { k: 'fin', x: 5.1, z: -6.6, p: 0, f: 6, w: 1.10, h: 1.10, y: 1.00 },
  { k: 'arco', x: -7.3, z: -.5, p: 0, f: 6, w: 1.06, h: 2.04 }, ...lati(TORRE2, 0, 6, -1),
  { k: 'arco', x: -3.1, z: -.5, p: 1, f: 6, w: 1.16, h: 1.98 }, { k: 'fin', x: -5.2, z: 1.6, p: 1, f: 6, w: 1.30, h: 1.20, y: .74, fiori: 1 }, { k: 'arco', x: -7.3, z: -.5, p: 1, f: 6, w: 1.06, h: 1.96 }, ...lati(TORRE2, 1, 6, -1),
  { k: 'arco', x: 5.1, z: -2.6, p: 1, f: 6, w: 1.16, h: 1.98 }, { k: 'arco', x: 3.1, z: -4.0, p: 1, f: 6, w: 1.16, h: 1.98 }, { k: 'fin', x: 7.1, z: -4.6, p: 1, f: 6, w: 1.10, h: 1.20, y: .74 }, { k: 'fin', x: 5.1, z: -6.6, p: 1, f: 6, w: 1.10, h: 1.20, y: .74 },
  { k: 'vetro', x: -3.1, z: -4.0, p: 1, f: 6, w: 1.20, h: 1.98 }, { k: 'vetro', x: -5.2, z: -2.6, p: 1, f: 6, w: 1.30, h: 1.98 }
];
export const stanze = (f, p) => STANZE.filter(s => s.f <= f && (p == null || s.p === p));
export const aperture = (f, p) => APERTURE.filter(a => a.f <= f && (a.t ?? 9) >= f && a.p === p);
const ME = new Map();
// i muri di un piano: ogni spigolo dei poligoni, spezzato dove tocca un'altra stanza.
// a → b col fuori (o la stanza st[1]) a destra di chi va da a verso b: normale n = (-dz, dx). fuori: 1 se dall'altra parte non c'è una stanza chiusa
export function muri(f, p) {
  const id = f + '/' + p; if (ME.has(id)) return ME.get(id); const S = stanze(f, p), E = []; S.forEach((s, i) => s.parti.forEach(P => P.forEach((a, k) => { const b = P[(k + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); E.push({ s, i, a, b, L, u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }); }))); const M = [];
  for (const e of E) {
    const T = q => (q[0] - e.a[0]) * e.u[0] + (q[1] - e.a[1]) * e.u[1], D = q => Math.abs((q[0] - e.a[0]) * -e.u[1] + (q[1] - e.a[1]) * e.u[0]), I = [];
    for (const g of E) { if (g === e || e.u[0] * g.u[0] + e.u[1] * g.u[1] > -.999 || D(g.a) > .002 || D(g.b) > .002) continue; const t0 = Math.max(0, T(g.b)), t1 = Math.min(e.L, T(g.a)); if (t1 - t0 > .02) I.push([t0, t1, g]); }
    I.sort((a, b) => a[0] - b[0]); const metti = (t0, t1, o) => { if (t1 - t0 < .02) return; const P = t => [e.a[0] + e.u[0] * t, e.a[1] + e.u[1] * t], a = P(t0), b = P(t1); M.push({ a, b, L: t1 - t0, u: e.u, n: [-e.u[1], e.u[0]], m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], st: [e.s, o], fuori: !o || !!o.aria !== !!e.s.aria, aria: !!e.s.aria && (!o || !!o.aria), vetro: !!(e.s.vetro || o?.vetro) && (!o || !!(e.s.vetro && o.vetro)), p, h: p ? H1 : H0, ap: [] }); };
    let t = 0; for (const [t0, t1, g] of I) { metti(t, t0, null); if (g.s !== e.s && (e.s.aria && !g.s.aria ? 0 : g.s.aria && !e.s.aria ? 1 : e.i < g.i)) metti(t0, t1, g.s); t = Math.max(t, t1); } metti(t, e.L, null);
  }
  for (const q of aperture(f, p)) { let B = null, d0 = .06; for (const m of M) { if (m.aria) continue; const u = (q.x - m.a[0]) * m.u[0] + (q.z - m.a[1]) * m.u[1], d = Math.abs((q.x - m.a[0]) * m.n[0] + (q.z - m.a[1]) * m.n[1]); if (d < d0 && u > q.w / 2 && u < m.L - q.w / 2) { B = m; d0 = d; } } if (B) B.ap.push({ ...q, y: q.y || 0, u: (q.x - B.m[0]) * B.u[0] + (q.z - B.m[1]) * B.u[1] }); else (M.persi ||= []).push(q); }
  ME.set(id, M); return M;
}
export const dentroP = (P, x, z, m = 0) => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (((x - a[0]) * -(b[1] - a[1]) + (z - a[1]) * (b[0] - a[0])) / L > -m) return false; } return true; };
// in che stanza è un punto (m: quanto deve stare lontano dai muri)
export const stanzaIn = (f, p, x, z, m = 0) => stanze(f, p).find(s => s.parti.some(P => dentroP(P, x, z, m)));
export const scatola = s => { let x0 = 99, z0 = 99, x1 = -99, z1 = -99; for (const P of s.parti) for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x0, z0, x1, z1, w: x1 - x0, d: z1 - z0, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 }; };
// il giro esterno di un piano, spostato in fuori di o: serve alle facciate. Lista di giri chiusi, ognuno coi suoi muri
export function giri(f, p, o = MURO / 2, solo) {
  const M = muri(f, p).filter(m => m.fuori && !m.aria && (!solo || solo(m))), vicino = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .01, usati = new Set(), G = [];
  for (const m0 of M) { if (usati.has(m0)) continue; const g = [m0]; usati.add(m0); for (let k = 0; k < 99; k++) { const u = g.at(-1), n = M.find(m => !usati.has(m) && vicino(m.a, u.b)); if (!n) break; g.push(n); usati.add(n); } G.push(g); }
  return G.map(g => { const chiuso = vicino(g.at(-1).b, g[0].a), n = g.length, V = g.map((m, i) => { const q = i || chiuso ? g[(i + n - 1) % n] : null; if (!q) return [m.a[0] + m.n[0] * o, m.a[1] + m.n[1] * o]; const c = 1 + q.n[0] * m.n[0] + q.n[1] * m.n[1]; return c < .1 ? [m.a[0] + m.n[0] * o, m.a[1] + m.n[1] * o] : [m.a[0] + (q.n[0] + m.n[0]) / c * o, m.a[1] + (q.n[1] + m.n[1]) / c * o]; }); return { chiuso, lati: g.map((m, i) => ({ m, a: V[i], b: i + 1 < n ? V[i + 1] : chiuso ? V[0] : [m.b[0] + m.n[0] * o, m.b[1] + m.n[1] * o] })) }; });
}
// il giro interno di una stanza: ogni muro visto da dentro. a → b come si cammina col muro a destra, già spostati di o verso l'interno; n guarda la stanza; ang: a ognuno dei due capi c'è un angolo che rientra
export function anello(f, p, s, o = MURO / 2) {
  const L = muri(f, p).filter(m => !m.aria && (m.st[0] === s || m.st[1] === s)).map(m => m.st[0] === s ? { m, lato: 0, a: m.a, b: m.b, n: [-m.n[0], -m.n[1]] } : { m, lato: 1, a: m.b, b: m.a, n: m.n }), vic = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .01, g = [L[0]], usati = new Set(g);
  for (;;) { const n = L.find(q => !usati.has(q) && vic(q.a, g.at(-1).b)); if (!n) break; g.push(n); usati.add(n); }
  const N = g.length, V = g.map((q, i) => { const r = g[(i + N - 1) % N], c = 1 + r.n[0] * q.n[0] + r.n[1] * q.n[1], d1 = [r.b[0] - r.a[0], r.b[1] - r.a[1]], d2 = [q.b[0] - q.a[0], q.b[1] - q.a[1]], x = (d1[0] * d2[1] - d1[1] * d2[0]) / Math.hypot(...d1) / Math.hypot(...d2); return { p: [q.a[0] + (r.n[0] + q.n[0]) / c * o, q.a[1] + (r.n[1] + q.n[1]) / c * o], x }; });
  return g.map((q, i) => ({ ...q, a: V[i].p, b: V[(i + 1) % N].p, ang: [V[i].x < -.05, V[(i + 1) % N].x < -.05] }));
}
export const area = f => stanze(f).reduce((s, q) => s + q.parti.reduce((t, P) => t + Math.abs(P.reduce((u, a, i) => { const b = P[(i + 1) % P.length]; return u + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, 0), 0);
