// Via Monte Napoleone vive: chi passeggia con le buste della spesa, chi si ferma davanti a una vetrina, e le panchine per sedersi a guardare.
import { VIALE } from './map.js';
import { BOTTEGHE_B } from './borgo.js';
import { Abitante } from './abitanti.js';
import { panchina } from './sedute.js';
import { giro } from './azioni.js';
import { mixc } from './core.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, X = VIALE.x, F0 = VIALE.f;
// una busta di carta col manico e un cuore: s è la mano
const busta = (G, x, y, z, c, s = 1, n = '#ffffff') => { G.box(x, y, z, .13 * s, .15 * s, .065 * s, c, { skip: '' }); G.box(x, y + .05 * s, z, .134 * s, .035 * s, .069 * s, n, { skip: 'tb' }); G.box(x, y + .145 * s, z, .10 * s, .03 * s, .04 * s, mixc(c, '#ffffff', .6)); for (const e of [-1, 1]) G.pipe([[x - .035 * s, y + .15 * s, z + e * .025 * s], [x - .02 * s, y + .22 * s, z + e * .012 * s], [x + .02 * s, y + .22 * s, z + e * .012 * s], [x + .035 * s, y + .15 * s, z + e * .025 * s]], .005, n, 4); };
const GENTE = [
  { id: 'ambrogia', nome: 'Sciura Ambrogia', k: 'gatto', seme: 1, s: 1.52, cap: 'paglia', capC: '#c9264e', v: .82, x: -2.4, extra: G => { G.ring(0, .400, .02, .098, .017, '#fff4e2', 18, 6); busta(G, .215, .04, .06, '#c9264e'); busta(G, -.215, .05, .05, '#2b2b44', .9, '#ffc83d'); }, frasi: ['Io qui ci vengo solo a guardare. Queste buste me le hanno regalate.', 'Il rosso va con tutto. Anche con altro rosso.'] },
  { id: 'risotto', nome: 'Commendator Risotto', k: 'orso', seme: 0, s: 1.55, cap: 'cilindro', capC: '#3a3f6a', v: .62, x: 2.5, extra: G => { G.rod([.24, 0, .10], [.24, .34, .10], .012, '#7a4a30', 6); G.bolla(.24, .35, .10, .026, '#ffc83d', 8); G.lathe(-.21, .06, .06, [[.001, 0], [.07, .01], [.075, .05], [.06, .07], [.001, .075]], '#ffd84a', 12); }, frasi: ['Cerco lo zafferano. Quello buono sa di sole.', 'Una passeggiata, un caffè, un’altra passeggiata. La mia agenda è pienissima.'] },
  { id: 'mirtilla', nome: 'Signorina Mirtilla', k: 'coniglio', seme: 2, s: 1.46, cap: 'fiocco', capC: '#7a5cf0', v: .95, x: -.6, extra: G => { G.lathe(.18, .13, .11, [[.02, 0], [.06, .11], [.07, .12]], '#ffd0e0', 10); for (let i = 0; i < 6; i++) { const a = i * 1.05; G.bolla(.18 + (i ? .045 * sin(a) : 0), .28 + (i % 2) * .02, .11 + (i ? .045 * cos(a) : 0), .034, ['#ff4f7a', '#ffc83d', '#ffffff', '#a558ff'][i % 4], 7); } busta(G, -.20, .05, .05, '#7a5cf0', .85); }, frasi: ['I fiori sono per me. Me li merito.', 'Hai visto le lucine la sera? Io faccio il giro due volte.'] },
  { id: 'panettone', nome: 'Gino Panettone', k: 'piccione', seme: 3, s: 1.42, cap: 'basco', capC: '#e8404c', v: .74, x: 1.1, extra: G => { G.lathe(.17, .10, .08, [[.05, 0], [.062, .02], [.056, .10]], '#c98a4a', 12); G.lathe(.17, .20, .08, [[.066, 0], [.074, .03], [.052, .07], [.001, .085]], '#9a5a30', 12); }, frasi: ['Il panettone si mangia tutto l’anno. Chi dice di no, mente.', 'Le briciole davanti al Panificio sono le migliori della città.'] },
];
export function setup(g) {
  const W = g.W; if (!W.viale) return; const FR = ['Le vetrine, viste da qui, sembrano un cinema.', 'Contiamo le buste che passano? Io sono a sette.', 'Qui si sta bene anche senza comprare niente.', 'Profumo di pane e di petali. Non mi muovo più.'];
  for (const q of W.viale.posti) panchina(g, { x: q.x, z: q.z, ry: q.ry, h: .455, get frase() { return giro('viale', FR); } }); for (const q of W.piazza?.panche || []) panchina(g, { x: q.x, z: q.z, ry: q.ry, h: .46, frase: 'La fontana canta. Ascolta.' });
  // davanti a ogni vetrina c'è un punto dove ci si ferma a guardare, fuori dalla strada della porta
  const VETRI = BOTTEGHE_B.map(b => ({ x: X + b.lato * (F0 - 2.55), z: b.z + (b.n % 2 ? 1 : -1) * .9, ry: b.lato * PI / 2 })), A = 69.6, B = 103.4;
  GENTE.forEach((o, i) => { const z0 = 74 + i * 7.6, a = new Abitante(g, { ...o, x: X + o.x, y: 0, z: z0, ry: i % 2 ? 0 : PI, r: 1.9 }); let dir = i % 2 ? 1 : -1, stop = 2 + i * 3, me = null, giroV = i * 2; const nuova = () => { if (Math.random() < .62) { const V = VETRI[(giroV += 3) % VETRI.length]; me = { ...V, guarda: 1 }; dir = V.z > a.z ? 1 : -1; } else { me = { x: X + o.x, z: dir > 0 ? B : A }; dir = -dir; } };
    a.passi = dt => { if (!me) nuova(); if (a.d < 2.9 && Math.abs(g.p.y) < 2) { a.guida = undefined; a.hop = 0; return; } if (stop > 0) { stop -= dt; a.hop = 0; if (stop <= 0) { a.guida = undefined; nuova(); } return; }
      // prima si torna in mezzo alla strada, poi ci si accosta alla vetrina: così non si passa mai dentro le fioriere
      const corsia = X + o.x, lontano = Math.abs(a.z - me.z) > .5, tx = lontano ? corsia : me.x, dx = tx - a.x, dz = lontano && Math.abs(dx) > .35 && Math.abs(a.x - X) > 3.2 ? 0 : me.z - a.z, L = Math.hypot(dx, dz); if (L < .12) { stop = me.guarda ? 4 + Math.random() * 5 : 1; a.guida = me.guarda ? me.ry : undefined; me = me.guarda ? { x: corsia, z: a.z } : null; return; }
      const v = Math.min(L, o.v * dt); a.guida = Math.atan2(dx, dz); a.sposta(a.x + dx / L * v, 0, a.z + dz / L * v); a.f = (a.f || 0) + v * 7.5; a.hop = Math.abs(sin(a.f)) * .035; }; });
}
