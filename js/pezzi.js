// I pezzi fini della città: la forma semplice di ogni casa resta sempre sulla scheda grafica, quella piena di dettagli dorme sul telefono e sale solo quando ci si avvicina.
// Sul telefono: Cache, fuori dalla memoria della pagina. Se non c'è (o si rifiuta) la forma resta intera, come una volta.
import * as T from 'three';
import { ridai } from './core.js';
const DEMO = document.documentElement.dataset.demo != null, CASSA = DEMO ? 'bea-prova-pezzi' : 'bea-pezzi';
export const KG = 3; // da questa versione in poi basta la forma semplice
const MINIMO = 48e3, peso = g => { let n = g.index.array.byteLength; for (const k in g.attributes) n += g.attributes[k].array.byteLength; return n; };
const firma = b => { const a = new Uint32Array(b, 0, b.byteLength >> 2); let h = 2166136261; for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a[i], 16777619); return (h >>> 0).toString(36) + b.byteLength.toString(36); };
let cassa = null, su = null, usati = new Set(), rotta = false;
const url = k => new URL('pezzi/' + k, location.href.split(/[?#]/)[0]).href;
export async function apri() { if (cassa || rotta) return !!cassa; try { cassa = await caches.open(CASSA); su = new Set((await cassa.keys()).map(r => r.url)); } catch { rotta = true; cassa = null; } return !!cassa; }
// quello che è rimasto di una città di prima non serve più
export async function riordina() { if (!cassa) return; for (const u of su) if (!usati.has(u)) { try { await cassa.delete(u); } catch { /* pazienza */ } } su = null; }
// la forma g diventa semplice (gli stessi attributi, meno punti); quella intera finisce sul telefono. I colori e i punti devono essere già stretti
export async function spacca(g) {
  const L = g.userData.L, I = g.index?.array, A = g.attributes; if (rotta || !L || !I?.length || g.userData.fi || L[1] <= L[KG * 2 + 1] * 1.25 || peso(g) < MINIMO || !await apri()) return false;
  // la forma intera, tutta in fila in un blocco solo
  const P = []; let n = 0; for (const [k, a] of [...Object.entries(A), ['', g.index]]) { P.push([k, a.array.constructor, n, a.array.length, a.itemSize, a.normalized, !!a.isFloat16BufferAttribute]); n += a.array.byteLength + 3 & ~3; }
  const b = new ArrayBuffer(n); for (const [k, Tipo, o, l] of P) new Tipo(b, o, l).set(k ? A[k].array : I); const u = url(firma(b)); try { if (!su?.has(u)) { await cassa.put(u, new Response(b)); su?.add(u); } usati.add(u); } catch { rotta = true; return false; }
  // la forma semplice: solo i punti che servono dalla versione KG in poi
  const nv = A.position.count, map = new Int32Array(nv).fill(-1), da = [], M = []; let m = 0; const N = new Int32Array(L.length), fatti = new Map(); for (let k = KG; k < L.length / 2; k++) { const s = L[k * 2], q = L[k * 2 + 1], id = s + '|' + q; if (!fatti.has(id)) { fatti.set(id, da.length); for (let i = s; i < s + q; i++) { const v = I[i]; if (map[v] < 0) { map[v] = m; M[m++] = v; } da.push(map[v]); } if (da.length & 1) da.push(0); } N[k * 2] = fatti.get(id); N[k * 2 + 1] = q; }
  for (let k = 0; k < KG; k++) { N[k * 2] = N[KG * 2]; N[k * 2 + 1] = N[KG * 2 + 1]; }
  const pre = g.userData.pre; delete g.userData.pre; for (const k in A) { const a = A[k], s = a.itemSize, q = a.array, o = new q.constructor(m * s); for (let i = 0; i < m; i++) for (let e = 0, v = M[i] * s; e < s; e++) o[i * s + e] = q[v + e]; const h = new T.BufferAttribute(o, s, a.normalized); if (a.isFloat16BufferAttribute) h.isFloat16BufferAttribute = true; g.setAttribute(k, h); if (pre) ridai(q); }
  g.setIndex(new T.BufferAttribute(new (m > 65535 ? Uint32Array : Uint16Array)(da), 1)); if (pre) ridai(I); g.userData.L = N; g.userData.fi = { u, P, L, n, s: g.boundingSphere, b: g.boundingBox }; return true;
}
// la forma intera torna dal telefono, pronta da disegnare
export async function prendi(f) {
  const r = await cassa.match(f.u); if (!r) throw Error('pezzo perso'); const b = await r.arrayBuffer(), g = new T.BufferGeometry(); if (b.byteLength !== f.n) throw Error('pezzo rotto');
  for (const [k, Tipo, o, l, s, no, mz] of f.P) { const a = new T.BufferAttribute(new Tipo(b, o, l), s, no); if (mz) a.isFloat16BufferAttribute = true; a.onUpload(function () { this.array = new Tipo(0); }); k ? g.setAttribute(k, a) : g.setIndex(a); }
  g.userData.L = f.L; g.boundingSphere = f.s; g.boundingBox = f.b; return g;
}
