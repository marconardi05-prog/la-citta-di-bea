// Il salone di Arredamenti: tre stanze già pronte da girare. Tutto quello che si vede si tocca e si compra, e ogni giorno la mostra cambia.
import * as T from 'three';
import { CAT } from './catalogo.js';
import { colore, prezzoDi, occasione } from './bottega.js';
import { TELA } from './interni.js';
import { villa } from './mobilia.js';
import { today } from './save.js';
const PI = Math.PI, { sin, cos } = Math, GOLD = '#ffc83d', W0 = '#fffaf0', semi = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0;
const LETTI = ['letto', 'baldacchino', 'castelletto', 'nuvoletto', 'conchiglia', 'letto'], SEDUTE = ['divano', 'divanocuore', 'chaise', 'divano'], ANGOLO = ['uovo', 'sediadondolo', 'poltronatoppe', 'poltrona'], ALTI = ['vetrina', 'camino', 'credenza', 'stube', 'pendola'], CUCINA = ['cucinetta', 'lavello', 'cucina', 'credenza'], BAGNO = ['lavandino', 'vasca', 'doccia', 'tinozza', 'vascadoro'], BASSI = ['tavolino', 'scatolone', 'comosalotto'], VICINO = ['comodino', 'cestone', 'como'], TAPPETI = ['t_cuore', 't_tondo', 't_stella', 't_nuvola', 't_persiano', 't_scacchi', 't_righe'], LUMI = ['l_nuvola', 'l_paralume', 'l_mongolfiera', 'l_stelle', 'l_ruota'], TERRA = ['lampada', 'candelabro'];
export function salone(r, s, g) {
  const q = semi(today()), lv = villa().lv + 1, C = [], W = r.w / 2, D = r.d / 2, scegli = (L, i) => { const A = L.filter(id => CAT[id] && (CAT[id].liv || 1) <= lv); return CAT[A[(q + i) % A.length]]; };
  // una cosa in mostra: il modello, il cartellino col prezzo, e la carta quando la si tocca
  const metti = (a, x, z, ry, { muto } = {}) => { const v = colore(a), G = r.M; x *= s; ry *= s; G.at(x, 0, z, ry); a.f(G, v, r.r); G.up(); if (a.h) r.C.obox(x, z, ry, 0, 0, a.s[0], a.s[1], -.5, a.h); if (muto) return a; const f = a.s[1] + .42, u = a.s[0] + .17, S = sin(ry), K = cos(ry), w = a.s[1] - .02; C.push([x + K * u + S * w, z - S * u + K * w, prezzoDi(a), occasione(17) === a.id]); r.cosa({ x: x + S * f, z: z + K * f, vx: x, vz: z, r: 1.05, pr: .05, icon: 'stella', label: `${a.n} · ${prezzoDi(a)}`, fn: () => g.vetrina(a.id, v) }); return a; };
  const stendi = (a, x, z) => { const G = r.M; G.at(x * s, 0, z); a.f(G, colore(a), r.r); G.up(); }, appendi = (a, x, z) => { const G = r.M; G.at(x * s, r.h - 1.0, z); a.f(G, colore(a), r.r); G.up(); r.luce(x * s, r.h - 1.05, z, .62, 3.0); };
  // a sinistra la camera, a destra il salotto, in fondo cucina e bagno, davanti la tavola
  const letto = scegli(LETTI, 0), zl = .20; metti(letto, -W + .05 + letto.s[1], zl, PI / 2); const com = scegli(VICINO, 1); metti(com, -W + .06 + com.s[1], zl - letto.s[0] - .26 - com.s[0], PI / 2, { muto: com.id === 'como' && letto.s[0] > .9 }); stendi(scegli(TAPPETI, 2), -W + 2.75, zl + .15); const an = scegli(ANGOLO, 3); metti(an, -W + .95, D - .95, 1.05);
  const div = scegli(SEDUTE, 1); metti(div, W - .06 - div.s[1], zl, -PI / 2); const ta = scegli(BASSI, 0); metti(ta, W - .06 - div.s[1] * 2 - .62 - Math.min(ta.s[0], ta.s[1]), zl, ta.s[0] > ta.s[1] * 1.5 ? -PI / 2 : 0); stendi(scegli(TAPPETI, 5), W - 2.0, zl); metti(scegli(TERRA, 0), W - .36, zl - div.s[0] - .42, -PI / 2);
  const al = scegli(ALTI, 2); metti(al, -2.15, -D + .05 + al.s[1], 0); const ba = scegli(BAGNO, 1); metti(ba, -W + .35 + ba.s[0], -D + .05 + ba.s[1], 0); const cu = scegli(CUCINA, 0); metti(cu, 2.75, -D + .05 + cu.s[1], 0);
  metti(CAT.tavolo, W - 2.45, D - .95, 0); for (const k of [-1, 1]) metti(CAT.sedia, W - 2.45 + k * .92, D - .95, -k * PI / 2, { muto: k > 0 }); appendi(scegli(LUMI, 1), -W + 2.6, .1); appendi(scegli(LUMI, 3), W - 2.4, .2);
  cartellini(r, C);
}
// i cartellini: un bastoncino d'oro e una targhetta. Stanno tutti su un disegno solo
function cartellini(r, L) {
  const k = document.createElement('canvas'), c = k.getContext('2d'), N = 4, R = Math.ceil(L.length / N), w = 224, h = 128; k.width = N * w; k.height = R * h; const P = [], U = [], I = [];
  L.forEach(([x, z, p, oc], i) => {
    const X = i % N * w, Y = (i / N | 0) * h; c.fillStyle = oc ? '#ffd34f' : '#ff8fab'; c.fillRect(X, Y, w, h); c.fillStyle = oc ? '#fff3c8' : W0; c.beginPath(); c.roundRect(X + 9, Y + 9, w - 18, h - 18, 22); c.fill(); c.save(); c.translate(X + 58, Y + 66); c.fillStyle = '#ffb92e'; c.strokeStyle = '#ffb92e'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = -PI / 2 + j * PI / 5, q = j % 2 ? 13 : 28; c.lineTo(cos(a) * q, sin(a) * q); } c.closePath(); c.fill(); c.stroke(); c.restore(); c.fillStyle = '#5a2f5a'; c.font = '600 68px Fredoka, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(p, X + 146, Y + 69, 116);
    r.M.lathe(x, 0, z, [[.075, 0], [.078, .012], [.014, .030]], GOLD, 12); r.M.rod([x, .02, z], [x, .43, z], .011, GOLD, 6); const a = .30, hw = .165, hh = .094, y = .47, dy = hh * cos(a), dz = hh * sin(a), n = i * 4; P.push(x - hw, y - dy, z + .02 + dz, x + hw, y - dy, z + .02 + dz, x + hw, y + dy, z + .02 - dz, x - hw, y + dy, z + .02 - dz); const u0 = X / k.width, u1 = (X + w) / k.width, v1 = 1 - Y / k.height, v0 = 1 - (Y + h) / k.height; U.push(u0, v0, u1, v0, u1, v1, u0, v1); I.push(n, n + 1, n + 2, n, n + 2, n + 3); r.M.box(x, y - dy - .006, z - .010, hw * 2 + .02, .012, .03, GOLD, { b: .003 });
  });
  const g = new T.BufferGeometry(), t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = r.g.Q?.aniso || 4; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, TELA(t)); r.root.add(m); r.tex.push(t); return m;
}
