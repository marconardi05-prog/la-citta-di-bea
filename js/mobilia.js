// Le cose di Bea al loro posto. Dentro casa ogni stanza è un disegno solo (così il telefono fatica poco), in giardino uno per riquadro.
// Quando si arreda si sciolgono: ogni pezzo torna un disegno suo, che si prende e si sposta (js/arreda.js).
// Coordinate della casa: x verso destra e z verso il cancello, visti da fuori. p: 0 piano terra, 1 di sopra, 2 giardino.
import * as T from 'three';
import { Geo, rng, liv, NL, OCCHIO, clamp } from './core.js';
import { CASA, inMondo, inCasa } from './villa.js';
import { MURO, SCALA, stanze, muri, dentroP, stanzaIn, scatola } from './pianta.js';
import { PIANO, ALTO, PORTE, facce } from './interno.js';
import { CAT, DOTE } from './catalogo.js';
import { AZIONI } from './interni.js';
import { LARGO, XG, ZG, dentroG, curvaV } from './giardino.js';
import { VASCHE, dentroV } from './vasca.js';
import { S, save } from './save.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math, r3 = n => Math.round(n * 1000) / 1000;
// ---------------------------------------------------------------- quello che si ricorda
export const nascita = () => ({ v: 1, arm: 1, lv: 1, col: {}, st: {}, m: [], box: DOTE.reduce((b, [id, v]) => { const k = id + ':' + v; b[k] = (b[k] || 0) + 1; return b; }, {}), carte: [], pavi: [], tende: [], vernici: [] });
// chi aveva già cominciato trova l'armadietto fra gli scatoloni, se in casa non ha niente dove tenere i vestiti
const armadi = V => { V.arm = 1; const L = [...(V.m || []).map(q => q[0]), ...Object.keys(V.box || {}).map(k => k.split(':')[0])]; if (!L.some(id => id === 'armadio' || CAT[id]?.az === 'guardaroba')) { V.box ||= {}; V.box['armadietto:0'] = 1; } };
export const villa = () => { const n = nascita(); if (!S.villa || typeof S.villa !== 'object') S.villa = n; else { if (!S.villa.arm) armadi(S.villa); for (const k in n) S.villa[k] ??= Array.isArray(n[k]) ? [] : k === 'box' ? {} : n[k]; } return S.villa; };
export const nelBox = (id, v = 0, n = 1) => { const b = villa().box, k = id + ':' + v; b[k] = (b[k] || 0) + n; if (b[k] <= 0) delete b[k]; };
// una cosa appena arrivata: va fra le sue, e in «Arreda» è la prima della fila finché Bea non l'ha vista
export const arriva = (id, v = 0) => { nelBox(id, v, 1); const V = villa(), k = id + ':' + v; V.nu = [k, ...(V.nu || []).filter(q => q !== k)].slice(0, 60); V.nv = [k, ...(V.nv || []).filter(q => q !== k)].slice(0, 60); };
export const scatoloni = () => Object.entries(villa().box).map(([k, n]) => { const [id, v] = k.split(':'); return { id, v: +v || 0, n, a: CAT[id] }; }).filter(q => q.a && q.n > 0);
// quante ne ha in tutto, fra casa, giardino e scatoloni
export const possiede = id => { const V = villa(); let n = 0; for (const q of V.m) if (q[0] === id) n++; for (const k in V.box) if (k.split(':')[0] === id) n += V.box[k]; return n; };

// ---------------------------------------------------------------- le forme: una per oggetto e colore, le ultime usate restano pronte
const FO = new Map(); let K0 = 0; const seme = id => { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973; return h; };
export function forma(id, v = 0) {
  const k = id + ':' + v; let g = FO.get(k); if (g) { FO.delete(k); FO.set(k, g); return g; } const a = CAT[id], G = new Geo(a.fg ? 1 : 0); (a.fg || a.f)(G, v, rng(seme(id))); g = G.build({ k0: K0, tieni: false }); g.userData.fg = !!a.fg; FO.set(k, g); return g;
}
const sfoltisci = n => { for (const k of FO.keys()) { if (FO.size <= n) break; FO.delete(k); } };
// tante forme in una sola, con tutte le versioni per la distanza. q: { g, x, y, z, ry, w } (w: il muro a cui è appesa)
export function fondi(L, foglie = 0, k1 = NL - 1) {
  let nv = 0, ni = 0; for (const q of L) nv += q.g.attributes.position.count; const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint16Array(nv * 4), K = new Uint8Array(nv * 4), V = foglie ? new Uint16Array(nv * 2) : null, U = [];
  for (let k = 0; k < NL; k++) { const j = Math.min(k, k1); if (j && L.every(({ g: { userData: { L: l } } }) => l[j * 2] === l[j * 2 - 2] && l[j * 2 + 1] === l[j * 2 - 1]) || k > k1) { U.push([...U.at(-1), 1]); continue; } let n = 0; for (const q of L) n += q.g.userData.L[j * 2 + 1]; U.push([ni, n]); ni += n; }
  const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let b = 0; const w = U.map(u => u[0]);
  for (const q of L) {
    const A = q.g.attributes, n = A.position.count, p = A.position.array, o = A.normal.array, c = Math.cos(q.ry || 0), s = Math.sin(q.ry || 0), X = q.x || 0, Y = q.y || 0, Z = q.z || 0;
    for (let i = 0, a = b * 3, e = b * 4, j = 0, t = 0; i < n; i++, a += 3, e += 4, j += 3, t += 4) { const x = p[j], z = p[j + 2], u = o[t], v = o[t + 2]; P[a] = x * c + z * s + X; P[a + 1] = p[j + 1] + Y; P[a + 2] = z * c - x * s + Z; N[e] = u * c + v * s; N[e + 1] = o[t + 1]; N[e + 2] = v * c - u * s; }
    C.set(A.color.array, b * 4); K.set(A.aK.array, b * 4); if (q.w) for (let i = b * 4 + 2; i < (b + n) * 4; i += 4) K[i] = q.w; if (V) { if (A.uv) V.set(A.uv.array, b * 2); else for (let i = b; i < b + n; i++) { V[i * 2] = 1300; V[i * 2 + 1] = 64200; K[i * 4 + 3] = 255; } }
    const J = q.g.index.array, l = q.g.userData.L; for (let k = 0; k < NL; k++) { if (U[k][2]) continue; const a = l[k * 2], m = l[k * 2 + 1]; let d = w[k]; for (let i = a; i < a + m; i++) I[d++] = J[i] + b; w[k] = d; } b += n;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setAttribute('aK', new T.BufferAttribute(K, 4, true)); if (V) g.setAttribute('uv', new T.BufferAttribute(V, 2, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere()); g.userData.L = Int32Array.from(U.flatMap(u => [u[0], u[1]])); g.setDrawRange(U[0][0], U[0][1]);
  for (const a of [...Object.values(g.attributes), g.index]) a.onUpload(function () { this.array = new this.array.constructor(0); }); return g;
}
// dentro casa il dettaglio si sceglie guardando la distanza dal pezzo più vicino
const V3 = new T.Vector3(); export const conLivelli = (o, r0 = .55) => { const g = o.geometry, L = g.userData.L, s = g.boundingSphere; o.onBeforeRender = (r, sc, cam) => { const d = Math.max(.1, V3.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(cam.position) - s.radius * r0), k = liv(d * OCCHIO.n); g.setDrawRange(L[k * 2], L[k * 2 + 1]); }; return o; };

// ---------------------------------------------------------------- rettangoli girati: l'asse x di un pezzo è (cos, -sin), l'asse z (sin, cos)
export const rett = (x, z, hx, hz, ry = 0) => ({ x, z, hx, hz, c: cos(ry), s: sin(ry) });
export const tocca = (a, b, m = 0) => { const dx = b.x - a.x, dz = b.z - a.z; if (b.r != null) { const u = Math.max(0, Math.abs(dx * a.c - dz * a.s) - a.hx), v = Math.max(0, Math.abs(dx * a.s + dz * a.c) - a.hz), R = b.r + m; return R > 0 && u * u + v * v < R * R; } const k = Math.abs(a.c * b.c + a.s * b.s), q = Math.abs(a.c * b.s - a.s * b.c); return Math.abs(dx * a.c - dz * a.s) < a.hx + b.hx * k + b.hz * q + m && Math.abs(dx * a.s + dz * a.c) < a.hz + b.hx * q + b.hz * k + m && Math.abs(dx * b.c - dz * b.s) < b.hx + a.hx * k + a.hz * q + m && Math.abs(dx * b.s + dz * b.c) < b.hz + a.hx * q + a.hz * k + m; };
const PT = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]], punti = R => PT.map(([a, b]) => [R.x + R.c * R.hx * a + R.s * R.hz * b, R.z - R.s * R.hx * a + R.c * R.hz * b]);
// quello che c'è già su un piano: i muri, e i passaggi da lasciare liberi (davanti alle porte e ai capi della scala)
const OS = new Map();
export function ostacoli(f, p) {
  const id = f + '/' + p; if (OS.has(id)) return OS.get(id); const M = [], V = []; for (const m of muri(f, p)) {
    const ry = Math.atan2(-m.u[1], m.u[0]); if (m.aria && m.st[1]) continue; M.push(rett(m.m[0], m.m[1], m.L / 2, m.aria ? .10 : MURO / 2, ry));
    for (const a of m.ap) if (a.k !== 'fin') { const x = m.m[0] + m.u[0] * a.u, z = m.m[1] + m.u[1] * a.u; if (a.k === 'porta') V.push(rett(x - m.n[0] * .72, z - m.n[1] * .72, a.w / 2 - .06, .66, ry)); else V.push(rett(x, z, a.w / 2 - .08, MURO / 2 + .52, ry)); }
  }
  if (f >= SCALA.f && p >= 0) { const { x0, x1, z0, z1, buco: b } = SCALA, R = (a, c, d, e) => rett((a + d) / 2, (c + e) / 2, (d - a) / 2, (e - c) / 2); if (!p) { V.push(R(x1, z0, b[2], z1)); V.push(R(x0 + .1, z0, b[2], z1 + .5)); } else { V.push(R(b[0], b[1], b[2], b[3])); V.push(R(x1 - .8, z0, x1, z1 + .5)); } }
  const o = { M, V }; OS.set(id, o); return o;
}
const FA = new Map(); export const pareti = (f, p, s) => { const k = f + '/' + s.id; let q = FA.get(k); if (!q) FA.set(k, q = facce(f, p, s)); return q; };
// a che strato appartiene: due cose dello stesso strato non possono stare una dentro l'altra
export const strato = a => a.muro ? 'muro' : a.soffitto ? 'alto' : a.tap ? 'tappeto' : a.su ? 'su' : 'terra';
const MEZZO = new Set('tavolino isola tavolo tondo puf mappamondo telescopio cavallino trenino tenda cannone scacchi gomitoli pufmaggio fontana torre batteria coda pattinasfera natale uovo sediadondolo carrello sedia sgabello'.split(' ')), TAVOLI = { tondo: 1, tavolo: 1, isola: 1, scrittoio: 2, scacchi: 1 }; // chi sta in mezzo alla stanza, e dove si accostano le sedie (2: solo davanti)
const SEDIE = new Set(['sedia', 'sgabello', 'puf']), stretta = (a, b) => (SEDIE.has(a.id) && (b.a.piano || b.id === 'tondo' || b.id === 'tavolo')) || (SEDIE.has(b.id) && (a.a.piano || a.id === 'tondo' || a.id === 'tavolo')) ? .16 : .012;

export class Mobilia {
  constructor(g) { this.g = g; this.L = []; this.U = []; this.pz = []; this.cambiate = new Set(); K0 = g.W.motore.k0 || 0; this.leggi(); }
  get f() { return this.finto || villa().lv; } /* finto: il progetto che si sta solo guardando (js/progetti.js) */
  leggi() { this.L = villa().m.filter(q => CAT[q[0]]).map(([id, v, x, z, ry, p, y, n]) => ({ id, a: CAT[id], v: v || 0, x, z, ry: ry || 0, p: p || 0, y: y || 0, n: n || 0 })); return this; }
  scrivi(ora) { villa().m = this.L.map(o => { const q = [o.id, o.v, r3(o.x), r3(o.z), r3(o.ry), o.p]; if (o.y || o.n) q.push(r3(o.y)); if (o.n) q.push(o.n); /* la foto nella cornice */ return q; }); save(ora); }
  qui(p) { return this.L.filter(o => o.p === p); }
  // in che stanza sta (le cose appese guardano verso la loro)
  stanza(o) { const k = o.a.muro ? .12 : 0, x = o.x + sin(o.ry) * k, z = o.z + cos(o.ry) * k; return stanzaIn(this.f, o.p, x, z, 0) || stanzaIn(this.f, o.p, x, z, -.2); }
  // la parete a cui è appesa: { q: faccia, u: quanto lungo il muro, w: numero del muro }
  parete(o) { let B = null, d0 = .16; for (const s of stanze(this.f, o.p)) { if (s.aria) continue; for (const q of pareti(this.f, o.p, s)) { if (cos(q.ry - o.ry) < .995) continue; const dx = o.x - q.o[0], dz = o.z - q.o[1], d = Math.abs(dx * q.n[0] + dz * q.n[1]), u = dx * q.n[1] - dz * q.n[0]; if (d < d0 && u > q.x0 - .05 && u < q.x1 + .05) { const t = q.T.find(t => u >= t.a - .01 && u <= t.b + .01) || q.T[0]; B = { q, u, w: t.w, s }; d0 = d; } } } return B; }
  // ================================================================ si può mettere lì?
  va(o, x, z, ry, p = o.p, y = o.y, salta) {
    const a = o.a, f = this.f, tipo = strato(a), R = rett(x, z, a.s[0], a.s[1], ry); if (tipo === 'muro') return this.vaMuro(o, x, z, ry, p, y, salta);
    if (p < 2) { if (a.fg) return false; const S1 = stanze(f, p), O = ostacoli(f, p); for (const [u, v] of punti(R)) if (!S1.some(s => s.parti.some(P => dentroP(P, u, v, 0)))) return false; for (const w of O.M) if (tocca(R, w, -.012)) return false; if (tipo === 'alto') { const s = stanzaIn(f, p, x, z); if (!s || s.aria) return false; } if (tipo === 'terra' || tipo === 'su' && !(y > 0)) for (const w of O.V) if (tocca(R, w, -.02)) return false; } if (tipo === 'su' && y > 0) { const q = this.ripiano(x, z, p, Math.min(a.s[0], a.s[1]), o); if (!q || Math.abs(q.y - y) > .03) return false; } if (p < 2) { /* fatto */ }
    else { if (tipo === 'alto') return false; for (const [u, v] of punti(R)) if (!dentroG(f, u, v, .10)) return false; const V = VASCHE[f]; if (V) for (const [u, v] of punti(R)) if (dentroV(V, u, v) > -V.b - .05) return false; for (const w of this.fissiG()) if (!(a.tap && w.basso) && tocca(R, w, -.02)) return false; if (tipo !== 'tappeto' && tocca(R, rett(XG, (ZG + 3) / 2, LARGO[f] / 2 - .05, (ZG - 3) / 2 + .6))) return false; }
    for (const q of this.L) { if (q === o || q.p !== p || salta?.includes(q)) continue; const t = strato(q.a); if (t !== tipo) { if (tipo === 'su' && t === 'terra' && !(y > 0) && !q.a.passa || t === 'su' && tipo === 'terra' && !q.y && !a.passa) { if (tocca(R, rett(q.x, q.z, q.a.s[0], q.a.s[1], q.ry), -.02)) return false; } continue; } if (tipo === 'su' && Math.abs(q.y - y) > .1) continue; if (tocca(R, rett(q.x, q.z, q.a.s[0], q.a.s[1], q.ry), tipo === 'tappeto' ? -.02 : -stretta(o, q))) return false; }
    return true;
  }
  vaMuro(o, x, z, ry, p, y, salta) {
    const P = this.parete({ x, z, ry, p }); if (!P) return false; const b = forma(o.id, o.v).boundingBox, { q, u } = P, x0 = u + b.min.x, x1 = u + b.max.x, y0 = y + b.min.y, y1 = y + b.max.y; if (x0 < q.x0 + .02 || x1 > q.x1 - .02 || y0 < .12 || y1 > q.h - .02 || q.vetro) return false;
    for (const e of q.B) if (x1 > e.x0 - .11 && x0 < e.x1 + .11 && y1 > e.y0 - .12 && y0 < e.y1 + .10) return false;
    for (const w of this.L) { if (w === o || !w.a.muro || w.p !== p || salta?.includes(w)) continue; const Q = this.parete(w); if (!Q || Q.q !== q) continue; const c = forma(w.id, w.v).boundingBox; if (x1 > Q.u + c.min.x + .01 && x0 < Q.u + c.max.x - .01 && y1 > w.y + c.min.y + .01 && y0 < w.y + (w.a.piano ? Math.max(c.max.y, w.a.piano + .42) : c.max.y) - .01 && !(o.a.piano && y + o.a.piano + .42 < w.y + c.min.y)) return false; if (o.a.piano && x1 > Q.u + c.min.x + .01 && x0 < Q.u + c.max.x - .01 && w.y > y && y + o.a.piano + .42 > w.y + c.min.y + .01) return false; } return true;
  }
  // quello che nel giardino c'è da prima: casa, alberi, siepi, fontana
  fissiG() { const pod = this.g.W.podere; if (this._fg?.k === pod.ms + '/' + pod.f && this._fg.n === pod.urti.length + (pod.angU || []).length && this._fg.a === pod.angU) return this._fg.L; const L = [...pod.urti, ...(pod.angU || [])].map(u => { const [x, z] = inCasa(u.x, u.z), basso = u.y1 < .12; return u.r != null ? { x, z, r: u.r, basso } : { ...rett(x, z, u.hx, u.hz, (u.ry ?? Math.atan2(u.s, u.c)) - CASA.ry), basso }; }); this._fg = { k: pod.ms + '/' + pod.f, n: pod.urti.length + (pod.angU || []).length, a: pod.angU, L }; return L; }
  // il punto libero più vicino a quello chiesto
  vicino(o, x, z, ry, p = o.p, y = o.y, R = .6, salta) { if (this.va(o, x, z, ry, p, y, salta)) return [x, z]; for (let r = .05; r <= R; r += r < .3 ? .05 : .11) { const n = r < .2 ? 8 : 14; for (let i = 0; i < n; i++) { const a = i / n * TAU + r * 7, X = x + sin(a) * r, Z = z + cos(a) * r; if (this.va(o, X, Z, ry, p, y, salta)) return [X, Z]; } } return null; }
  // vicino a un muro il pezzo ci si appoggia con la schiena; libero: l'ha girato lei, si accosta soltanto
  accosta(o, x, z, ry, p, libero) {
    if (p > 1 || o.a.tap || o.a.soffitto || o.a.su) return { x, z, ry }; const s = stanzaIn(this.f, p, x, z, -.35); if (!s || s.aria) return { x, z, ry }; const [hx, hz] = o.a.s, L = pareti(this.f, p, s).map(q => { const dx = x - q.o[0], dz = z - q.o[1]; return { q, d: dx * q.n[0] + dz * q.n[1], u: dx * q.n[1] - dz * q.n[0] }; }).filter(e => e.u > e.q.x0 - .3 && e.u < e.q.x1 + .3).sort((a, b) => a.d - b.d), A = L[0]; if (!A) return { x, z, ry };
    const mez = (q, r) => { const d = r - q.ry; return Math.abs(sin(d)) * hx + Math.abs(cos(d)) * hz; }; const lontano = libero ? mez(A.q, ry) : hz; if (A.d > lontano + .34) return { x, z, ry }; if (!libero) ry = A.q.ry; const k = lontano + .035, d = k - A.d; x += A.q.n[0] * d; z += A.q.n[1] * d;
    // e se c'è anche l'angolo, ci entra
    for (const B of L.slice(1)) { if (Math.abs(A.q.n[0] * B.q.n[0] + A.q.n[1] * B.q.n[1]) > .3) continue; const m = mez(B.q, ry), e = (x - B.q.o[0]) * B.q.n[0] + (z - B.q.o[1]) * B.q.n[1]; if (e < m + .20) { x += B.q.n[0] * (m + .035 - e); z += B.q.n[1] * (m + .035 - e); break; } }
    return { x, z, ry, muro: A.q };
  }
  // un posto qualunque in una stanza, il più vicino a (x, z): prima contro i muri per chi ha una schiena, poi in mezzo
  trova(o, x, z, p, R = 4.5) {
    const ry0 = o.ry || 0; for (let r = 0; r <= R; r += .22) { const n = r ? Math.ceil(r * 14) : 1; for (let i = 0; i < n; i++) { const a = i / n * TAU + r, X = x + sin(a) * r, Z = z + cos(a) * r; if (o.a.muro) continue; const q = this.accosta(o, X, Z, ry0, p); if (this.va(o, q.x, q.z, q.ry, p, 0)) return q; if (this.va(o, X, Z, ry0, p, 0)) return { x: X, z: Z, ry: ry0 }; } } return null;
  }
  // il posto che gli sta bene: le sedie intorno al tavolo, quello che ha una schiena contro il muro, il resto in mezzo. c: dove si sta guardando
  ideale(o, c, vis) {
    const p = o.p, f = this.f, [hx, hz] = o.a.s; if (p === 2) return this.idealeG(o, c); if (o.a.tap) return this.stendi(o, c) || this.trova(o, c.x, c.z, p, 5); if (o.a.soffitto) return this.trova(o, c.x, c.z, p, 5); const s = stanzaIn(f, p, c.x, c.z, -.3) || stanze(f, p)[0], b = scatola(s), qui = this.L.filter(q => q.p === p && this.stanza(q) === s);
    if (SEDIE.has(o.id)) { let B = null; for (const t of qui) { const T1 = TAVOLI[t.id]; if (!T1) continue; const [u, v] = t.a.s, k = cos(t.ry), n = sin(t.ry), L = T1 > 1 ? [[0, 1]] : u > .55 ? [[-.5, 1], [.5, 1], [-.5, -1], [.5, -1], [1, 0], [-1, 0]] : [[-1, 0], [1, 0], [0, 1], [0, -1]]; for (const [a, e] of L) { const lx = Math.abs(a) === 1 ? a * (u + hz - .13) : a * u, lz = e * (v + hz - .13), x = t.x + lx * k + lz * n, z = t.z - lx * n + lz * k, tx = e ? t.x + lx * k : t.x, tz = e ? t.z - lx * n : t.z, ry = Math.atan2(tx - x, tz - z); if (!this.va(o, x, z, ry, p, 0)) continue; const m = Math.min(9, ...qui.filter(q => SEDIE.has(q.id)).map(q => Math.hypot(q.x - x, q.z - z))) + (vis && !vis(null, p, x, z) ? -.1 : 0); if (!B || m > B.m + .01) B = { m, x, z, ry }; } } if (B) return { x: B.x, z: B.z, ry: B.ry }; }
    if (!MEZZO.has(o.id)) { let B = null; const alto = (o.a.alt || o.a.h || 0) > .95; for (const q of pareti(f, p, s)) { if (q.vetro) continue; const a = q.x0 + hx + .035, e = q.x1 - hx - .035; if (e < a) continue; const n = Math.max(1, Math.ceil((e - a) / .12)), vede = vis ? vis(q, p) : 0; for (let i = 0; i <= n; i++) { const u = a + (e - a) * i / n, d = hz + .035, x = q.o[0] + q.n[1] * u + q.n[0] * d, z = q.o[1] - q.n[0] * u + q.n[1] * d; if (!this.va(o, x, z, q.ry, p, 0)) continue; let v = vede * 1.2 + (i === 0 || i === n ? 1 : 0) - Math.hypot(x - c.x, z - c.z) * .05; for (const w of q.B) { const m = Math.min(u + hx, w.x1) - Math.max(u - hx, w.x0); if (w.k === 'fin' || w.y0 > .3) { if (m > .02) v -= alto ? 4 : .4; } else if (m > -.35) v -= 1.2; } for (const w of qui) if (Math.abs(sin(w.ry - q.ry)) < .1 && !w.a.muro) { const D = Math.hypot(w.x - x, w.z - z) - w.a.s[0] - hx; if (D < .16) v += .5; } if (!B || v > B.v) B = { v, x, z, ry: q.ry }; } } if (B) return { x: B.x, z: B.z, ry: B.ry }; }
    return this.trova(o, b.cx, b.cz, p, 5);
  }
  // un tappeto si stende dove si vede: poco coperto dai mobili, i grandi in mezzo alla stanza, lo zerbino davanti alla porta di casa
  stendi(o, c) {
    const p = o.p, [hx, hz] = o.a.s, s = stanzaIn(this.f, p, c.x, c.z, -.3) || stanze(this.f, p)[0], b = scatola(s), T = this.L.filter(q => q.p === p && !q.a.tap && !q.a.muro && !q.a.soffitto && !(q.y > 0)), grande = hx * hz > .42; let zp = 4.6, B = null; while (zp > 0 && !stanzaIn(this.f, 0, XG, zp, 0)) zp -= .1; const porta = o.id === 'zerbino' && !p && stanzaIn(this.f, 0, XG, zp, 0) === s, m = porta ? [XG, zp - hz - .28] : [b.cx, b.cz];
    const coperto = (x, z, ry) => { const k = cos(ry), n = sin(ry); let t = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const a = (i / 3 - 1) * hx * .95, e = (j / 3 - 1) * hz * .95, X = x + a * k + e * n, Z = z - a * n + e * k; if (T.some(q => { const dx = X - q.x, dz = Z - q.z, K = cos(q.ry), N = sin(q.ry); return Math.abs(dx * K - dz * N) < q.a.s[0] && Math.abs(dx * N + dz * K) < q.a.s[1]; })) t++; } return t / 49; };
    for (let r = 0; r <= 4.6; r += .2) { const n = r ? Math.ceil(r * 12) : 1; for (let i = 0; i < n; i++) { const a = i / n * TAU + r, x = m[0] + sin(a) * r, z = m[1] + cos(a) * r; for (const ry of porta ? [0] : [0, PI / 2]) { if (!this.va(o, x, z, ry, p, 0)) continue; const v = -coperto(x, z, ry) * (grande ? 1.6 : 6) - r * .3 - (ry ? .05 : 0); if (!B || v > B.v) B = { v, x, z, ry }; } } if (B && B.v > -(r + .2) * .3) break; }
    return B && { x: B.x, z: B.z, ry: B.ry };
  }
  // in giardino ogni cosa vuole il suo respiro: lontano dalle altre, dalle aiuole e dal viale
  idealeG(o, c) {
    const ampia = q => /ciliegio|melo/.test(q.id) ? 1.35 : q.id === 'g_ombrellone' ? 1.05 : Math.max(q.a.s[0], q.a.s[1]), R = ampia(o), qui = this.L.filter(q => q.p === 2 && q !== o).map(q => [q.x, q.z, ampia(q)]).concat(this.g.W.podere.posti.verde || []), f = this.f, viale = LARGO[f] / 2 + .25, muri = this.fissiG().filter(w => !w.basso);
    for (const m of [.7, .3, .05]) for (let r = .8; r < 15; r += .45) for (let i = 0, n = Math.ceil(r * 5); i < n; i++) { const a = i / n * TAU + r * 2.4, x = c.x + sin(a) * r, z = c.z + cos(a) * r; if (z > 2.6 && Math.abs(x - (f > 1 ? XG : curvaV(z))) < viale + R + m * .5 || !dentroG(f, x, z, R + m * .5)) continue; if (qui.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + R + m) || muri.some(w => tocca(rett(x, z, R + m * .4, R + m * .4), w))) continue; if (this.va(o, x, z, o.ry, 2, 0)) return { x, z, ry: o.ry }; }
    return this.trova(o, c.x, c.z, 2, 12);
  }
  // una parete libera per una cosa da appendere, a partire da quelle che si vedono (vis)
  trovaMuro(o, x, z, p, vis) { const s = stanzaIn(this.f, p, x, z, -.2) || stanze(this.f, p)[0], Q = pareti(this.f, p, s).filter(q => !q.vetro).sort((a, b) => (vis ? vis(b, p) - vis(a, p) : 0) || b.L - a.L), y0 = o.y || 1.5; for (const q of Q) for (const y of [y0, 1.35, 1.7, 1.05, 1.95]) for (let k = 0; k < 40; k++) { const u = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .16, X = q.o[0] + q.n[1] * u + q.n[0] * .008, Z = q.o[1] - q.n[0] * u + q.n[1] * .008; if (u < q.x0 || u > q.x1) continue; if (this.vaMuro(o, X, Z, q.ry, p, y)) return { x: X, z: Z, ry: q.ry, y }; } return null; }
  // il ripiano sotto (x, z): { o, y } del mobile più alto che lì può reggere qualcosa
  ripiano(x, z, p, r = .08, tranne) { let B = null; for (const q of this.L) { if (q.p !== p || q === tranne || !q.a.piano) continue; const dx = x - q.x, dz = z - q.z, c = cos(q.ry), s = sin(q.ry), y = (q.a.muro ? q.y : 0) + q.a.piano; if (Math.abs(dx * c - dz * s) > q.a.s[0] - r * .7 || Math.abs(dx * s + dz * c - (q.a.muro ? q.a.s[1] : 0)) > q.a.s[1] - r * .55) continue; if (!B || y > B.y) B = { o: q, y }; } return B; }
  // le cosine appoggiate sopra un mobile: se lui si sposta vanno con lui
  sopra(o) { if (!o.a.piano) return []; const y = (o.a.muro ? o.y : 0) + o.a.piano, c = cos(o.ry), s = sin(o.ry); return this.L.filter(q => q.a.su && q.p === o.p && Math.abs(q.y - y) < .03 && Math.abs((q.x - o.x) * c - (q.z - o.z) * s) < o.a.s[0] + .04 && Math.abs((q.x - o.x) * s + (q.z - o.z) * c - (o.a.muro ? o.a.s[1] : 0)) < o.a.s[1] + .04); }
  // ================================================================ dentro casa
  dentro(casa = this.casa) { this.casa = casa; if (!casa) return; for (const p of [0, 1]) if (casa.piani[p]) for (const s of casa.piani[p].stanze) this.rifai(p, s); this.legami(); sfoltisci(60); }
  // la forma unica di una stanza: una per quello che sta per terra, una per quello che è appeso
  rifai(p, s) {
    const { casa } = this, q = casa.piani[p], v = q.ch.get(s.id); if (v) for (const o of v) { o.geometry.dispose(); o.removeFromParent(); } const L = this.L.filter(o => o.p === p && !o.vivo && this.stanza(o) === s), A = [], B = [], y0 = PIANO[p]; for (const o of L) { const e = { g: forma(o.id, o.v), x: o.x, y: y0 + o.y, z: o.z, ry: o.ry }; if (o.a.muro) { const w = this.parete(o); if (w) { e.w = w.w + PORTE + 1; B.push(e); continue; } } A.push(e); }
    const M = []; for (const [l, m] of [[A, casa.mats.both], [B, casa.appesi[p]]]) if (l.length) { const o = conLivelli(casa.mesh(fondi(l, 0, 3), m, q.gr)); if (!p && s.id === 'scala') o.userData.pozzo = 1; if (m !== casa.mats.both) { o.castShadow = false; } M.push(o); } q.ch.set(s.id, M); for (const o of M) o.visible = !casa.aperta || !casa.piano || p === 1 || !!o.userData.pozzo;
  }
  // quello che ferma, quello che si può fare e le luci: si rifà tutto insieme, costa pochissimo
  luci() { this.casa.finestre(this.L.filter(o => o.p < 2 && o.a.luce).map(o => ({ p: o.p, x: o.x, z: o.z, r: o.a.luce[2], f: o.a.luce[1] }))); }
  legami() {
    const { casa } = this, C = casa.C; C.togli(this.U); this.U = []; casa.things.splice(0, casa.things.length, ...casa.things.filter(t => !t.mob));
    for (const o of this.L) {
      if (o.p > 1) continue; const a = o.a, [X, Z] = inMondo(o.x, o.z), y = PIANO[o.p]; if (strato(a) === 'terra' && !a.passa && a.h) { const u = C.obox(X, Z, CASA.ry + o.ry, 0, 0, a.s[0], a.s[1], y - .2, y + a.h); u.mob = 1; this.U.push(u); }
      this.azione(o, casa, y);
    }
    this.luci();
  }
  azione(o, r, y) {
    const a = o.a, k = a.az || o.id, A = AZIONI[k]; if (!A || k === 'niente') return; const [X, Z] = inMondo(o.x, o.z), ry = CASA.ry + o.ry, g = this.g, w = a.muro ? .1 : 0;
    r.things.push({ mob: 1, x: X, z: Z, y: y + (a.soffitto ? 0 : Math.min(1, a.muro ? 0 : o.y)), box: [X, Z, ry, Math.max(.05, a.s[0] - .04), a.muro ? .05 : Math.max(.05, a.s[1] - .04)], vx: X + sin(ry) * w, vz: Z + cos(ry) * w, r: A.box ?? .62, pr: A.pr || 0, icon: A.icon, label: typeof A.label === 'function' ? () => A.label(o) : A.label, when: A.when && (() => A.when(o)), fn: () => A.fn(g, r, { n: o.id, x: X, z: Z, ry, v: o.v, y, h: o.y || 0, px: g.p.x, pz: g.p.z, o }) });
  }
  // ================================================================ in giardino: riquadri di otto metri
  fuori() {
    const { g } = this, W = g.W, mo = W.motore, pod = W.podere; for (const o of this.pz) mo.togli(o); this.pz = []; W.solids.togli(this.Ug || []); this.Ug = []; const v = W.podere.cose ||= { things: [], pitch: .5, id: 'giardino' }; for (const t of v.things) { const i = g.fuori.indexOf(t); if (i >= 0) g.fuori.splice(i, 1); } v.things = []; const Q = new Map();
    for (const o of this.L) {
      if (o.p !== 2) continue; const a = o.a, k = Math.floor(o.x / 8) + '/' + Math.floor(o.z / 8) + (a.fg ? 'f' : ''); let l = Q.get(k); if (!l) Q.set(k, l = []); if (!o.vivo) l.push({ g: forma(o.id, o.v), x: o.x, y: this.suolo(o), z: o.z, ry: o.ry });
      const [X, Z] = inMondo(o.x, o.z); if (strato(a) === 'terra' && !a.passa && a.h) this.Ug.push(W.solids.obox(X, Z, CASA.ry + o.ry, 0, 0, a.s[0] * .92, a.s[1] * .92, -.5, a.h)); this.azione(o, v, 0);
    }
    for (const u of this.Ug) u.mob = 1; for (const [k, l] of Q) if (l.length) { const o = mo.mobile(fondi(l, k.endsWith('f')), k.endsWith('f') ? 'foglie' : 'both', pod.root); o.updateMatrixWorld(true); this.pz.push(o); } for (const t of v.things) g.fuori.push(t); pod.lampioni?.(this.L.filter(o => o.p === 2 && o.a.luce).map(o => [o.x, o.a.luce[0], o.z, o.a.luce[2], o.a.luce[1]])); mo.pr = 0; mo.P.x = 1e9; sfoltisci(60);
  }
  suolo(o) { return .02 + (o.y || 0); }
  // ================================================================ sciolti: mentre si arreda ogni pezzo è un disegno suo
  sciogli(p) {
    this.raccogli(); this.p = p; const { casa } = this; if (p < 2) { for (const M of casa.piani[p].ch.values()) for (const o of M) o.visible = false; this.gr = new T.Group(); casa.piani[p].gr.add(this.gr); } else { for (const o of this.pz) o.visible = false; this.gr = new T.Group(); this.g.W.podere.root.add(this.gr); }
    for (const o of this.L) if (o.p === p) this.disegna(o);
  }
  disegna(o) {
    if (o.m) { o.m.removeFromParent(); o.m = null; } if (!this.gr || o.p !== this.p) return null; const G = forma(o.id, o.v), W = this.g.W, m = this.p < 2 ? this.casa.mats.both : G.userData.fg ? W.motore.M.foglie : W.motore.M.both; o.m = conLivelli(new T.Mesh(G, m), .8); o.m.castShadow = !o.a.muro; this.gr.add(o.m); this.posa(o); return o.m;
  }
  posa(o, su = 0) { if (!o.m) return; o.m.position.set(o.x, (o.p < 2 ? PIANO[o.p] + o.y : this.suolo(o)) + su, o.z); o.m.rotation.y = o.ry; o.m.updateMatrixWorld(true); if (o.a.muro) o.par = this.parete(o); }
  raccogli() { if (!this.gr) return; const p = this.p, { casa } = this; for (const o of this.L) o.m = null; this.gr.removeFromParent(); this.gr = null; this.p = null; if (p < 2) { for (const s of casa.piani[p].stanze) this.rifai(p, s); this.legami(); this.g.st.ombre(casa); } else this.fuori(); sfoltisci(60); }
  // ================================================================ un pezzo che si muove davvero (l'altalena, l'amaca, il cavallino): esce dalla forma unica finché serve, poi ci rientra. test(x, y, z): la parte che si muove; vuoto = tutto
  vivo(o, test) {
    const { g, casa } = this, dentro = o.p < 2, W = g.W, gr = new T.Group(), su = new T.Group(), G = forma(o.id, o.v), lv = Math.min(NL - 1, (W.motore.k0 || 0) + 1) * 2, a = G.userData.L[lv], n = G.userData.L[lv + 1], I = G.index.array, P = G.attributes.position.array, X = [], Y = [], m = dentro ? casa.mats.both : W.motore.M.both; o.vivo = 1; if (dentro) this.rifai(o.p, this.stanza(o)); else this.fuori();
    for (let i = a; i < a + n; i += 3) { const [p, q, r] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; (!test || test((P[p] + P[q] + P[r]) / 3, (P[p + 1] + P[q + 1] + P[r + 1]) / 3, (P[p + 2] + P[q + 2] + P[r + 2]) / 3) ? X : Y).push(I[i], I[i + 1], I[i + 2]); }
    const L = [[X, su], [Y, gr]].filter(q => q[0].length).map(([J, dove]) => { const h = new T.BufferGeometry(); for (const k in G.attributes) h.setAttribute(k, G.attributes[k].clone()); h.setIndex(J); h.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 3); const M = new T.Mesh(h, m); M.castShadow = M.receiveShadow = true; dove.add(M); return M; });
    gr.position.set(o.x, dentro ? PIANO[o.p] + o.y : .02, o.z); gr.rotation.y = o.ry; gr.add(su); (dentro ? casa.piani[o.p].gr : W.podere.root).add(gr);
    return { gr, su, fine: () => { if (!o.vivo) return; o.vivo = 0; gr.removeFromParent(); for (const M of L) M.geometry.dispose(); if (!this.L.includes(o)) return; if (dentro) { if (casa.piani[o.p]) this.rifai(o.p, this.stanza(o)); } else this.fuori(); } };
  }
  // ================================================================ dopo che la casa è cresciuta: chi non ci sta più scivola lì accanto, o torna negli scatoloni
  controlla() {
    const via = []; for (const o of [...this.L]) { if (o.a.su && o.y) continue; if (this.va(o, o.x, o.z, o.ry)) continue; const C = this.sopra(o), q = o.a.muro ? this.trovaMuro(o, o.x + sin(o.ry) * .3, o.z + cos(o.ry) * .3, o.p) : (() => { const n = this.vicino(o, o.x, o.z, o.ry, o.p, o.y, 1.2); return n && { x: n[0], z: n[1], ry: o.ry }; })(); if (q) { const dx = q.x - o.x, dz = q.z - o.z; Object.assign(o, q); for (const c of C) { c.x += dx; c.z += dz; } } else { for (const c of [o, ...C]) { this.L.splice(this.L.indexOf(c), 1); nelBox(c.id, c.v); via.push(c); } } }
    if (via.length) this.scrivi(); return via;
  }
}
export function setup(g) {
  villa(); g.mobilia = new Mobilia(g); g.mobilia.fuori();
}
export { inCasa, inMondo, scatola, clamp };
