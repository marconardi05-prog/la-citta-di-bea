// Le undici case del Palazzo degli Specchi, attorno alla piramide: nessuna è uguale a un'altra. Colore, tetto, finestre e quello che c'è sui muri cambiano sempre.
// Quella di mezzo è il museo: è l'unica con la porta, perché è l'unica che si apre.
import { mixc } from './core.js';
import { cassetta } from './facciate.js';
import { applique, pluviale, spigoli, graticcio, tenda, vasi, botte } from './retri.js';
const W0 = '#fffaf0', FIORI = [['#ff7fb0', '#ff4f8a', '#ffc0d8'], ['#ffc21f', '#fff0a0', '#ff9a3a'], ['#ffffff', '#ffe0ee', '#ffb0cf'], ['#b28cff', '#d0b4ff', '#8a5fe8']];
const a = (style, roof, c, rf, su, giu, co, q = {}) => ({ style, roof, c, rf, su, giu, co, ...q });
export const ALI = [
  null,
  a('mattoni', 'gradoni', '#f59a7a', '#1fae9f', { top: 1, flor: 1 }, { arch: 1, flor: 1, h: .92 }, '#1fae9f'),
  a('righe', 'frontone', '#ffd45c', '#ff5f5a', { shut: 1, cuo: 1 }, { shut: 1, cuo: 1, flor: 1 }, '#ff5f5a'),
  a('pietra', 'campana', '#c9b4ff', '#6a4fd8', { arch: 1, h: .92 }, { top: 2, flor: 1 }, '#8a5fe8'),
  a('intonaco', 'mansarda', '#8fd8f0', '#2f5fd8', { top: 2, flor: 1 }, { shut: 1, flor: 1 }, '#2f9fff', { rail: true }),
  a('legno', 'falde', '#fff2d8', '#e8734a', { shut: 1, flor: 1 }, { top: 1, flor: 1 }, '#e8734a'),
  a('mattoni', 'mansarda', '#e8788a', '#3f6fd8', { top: 2 }, { arch: 1, h: .92, flor: 1 }, '#3f6fd8'),
  a('righe', 'palazzo', '#8fdcb4', '#2f9e55', { arch: 1, h: .92, flor: 1 }, { shut: 1, flor: 1 }, '#2f9e55'),
  a('pietra', 'gradoni', '#ffd9a0', '#d8344f', { shut: 1, top: 1 }, { flor: 1, top: 2 }, '#d8344f'),
  a('intonaco', 'mansarda', '#ffb3cf', '#a35fdc', { shut: 1, cuo: 1, flor: 1 }, { arch: 1, h: .92, flor: 1 }, '#ff5f9a', { rail: true }),
  a('legno', 'campana', '#a9c4ff', '#19b0a0', { flor: 1, top: 0 }, { shut: 1, flor: 1 }, '#19b0a0'),
];
const posti = (w, n) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (w - .5) / n), quante = w => Math.max(2, Math.round((w - .6) / 2.0));
// i tre lati che non danno sulla corte. q.lato: 0 il retro, -1 e 1 i fianchi
export function lati(G, D, F, o, q) {
  const i = o.ala, A = ALI[i] || { su: { top: 2 }, giu: { arch: 1, h: .92, flor: 1 }, co: '#3f7fe6' }, K = { ...q, G, D, F, k: i, co: A.co, fr: -q.lato || 1 }, X = posti(K.w, quante(K.w)), chiaro = mixc(A.co, '#ffffff', .3), zg = q.zg;
  for (let f = 0; f < K.fl; f++) for (const x of X) K.win(x, K.gh + .54 + f * K.fh, .78, A.su.h || 1.10, K.z, A.su);
  const T = { ...K, z: zg }, fin = (x, k = {}) => K.win(x, 1.02, .88, A.giu.h || 1.04, zg, { ...A.giu, ...k }); if (o.style === 'pietra' || o.style === 'mattoni') spigoli(T);
  if (q.lato) { X.forEach((x, n) => (n + i) % 2 && i ? graticcio(T, x, .46, 1.30, 1.72, FIORI[(i + n) % 4], i * 7 + n, 32) : fin(x)); vasi(T, [[0, .32, 1.0, chiaro, i % 4]]); return; }
  pluviale(K, -K.w / 2 + .16, mixc(A.co, '#b8743a', .6));
  const n = X.length, m = i % 5; X.forEach((x, j) => {
    if (m === 0 || j !== (i % n)) { fin(x); if (m === 1 || (m === 3 && j % 2)) tenda(T, x, 2.24, 1.44, .56, A.co); }
    else if (m === 1 || m === 3) graticcio(T, x, .46, 1.40, 1.74, FIORI[i % 4], i * 5, 32);
    else if (m === 2) { cassetta(G, D, F, x - .44, .52, zg + .42, 0, .80, .52, i % 8, { gambe: 1, seme: i }); cassetta(G, D, F, x + .44, .52, zg + .42, 0, .80, .52, (i + 3) % 8, { gambe: 1, seme: i + 1 }); tenda(T, x, 2.10, 2.0, .72, A.co); }
    else { graticcio(T, x, .46, 1.40, 1.74, FIORI[(i + 1) % 4], i * 3, 32); }
  });
  X.slice(1).forEach((x, j) => { const u = x - (K.w - .5) / n / 2; if ((j + i) % 2) applique(T, u, 2.10); vasi(T, [[u, .32, .95 + (j % 2) * .15, j % 2 ? chiaro : W0, (i + j) % 4]]); });
  if (m === 4) botte(T, K.w / 2 - .42, .42, 1.0);
}
// il pianterreno sulla corte: finestre con i fiori al posto delle porte che non si aprivano
export function corte(G, D, F, o, q) {
  const A = ALI[o.ala], T = { ...q, G, D, F, k: o.ala, co: A.co, fr: 1 }, n = quante(q.w), X = posti(q.w, n), chiaro = mixc(A.co, '#ffffff', .3);
  X.forEach((x, j) => { q.win(x, .98, .92, A.giu.h || 1.08, q.z, { ...A.giu, flor: 1 }); if (o.ala % 3 === 1 || (o.ala % 3 === 2 && j % 2 === 0)) tenda(T, x, 2.26, 1.50, .60, A.co); });
  X.slice(1).forEach((x, j) => { const u = x - (q.w - .5) / n / 2; applique(T, u, 2.10); vasi(T, [[u, .34, 1.15, j % 2 ? W0 : chiaro, (o.ala + j) % 4]]); });
}
