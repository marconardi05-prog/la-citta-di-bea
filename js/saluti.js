// Chi abita la città saluta da solo quando Bea si avvicina: una frase in un fumetto, e ogni frase una volta sola.
import { S } from './save.js';
import { sentita, segna } from './frasi.js';
import { fumetto, parlaOra } from './fumetti.js';
let quiete = 0, orologio = 0;
const libera = g => !(g.modal > 0 || g.cine || g.shot || g.act || g.ride || g.busy || g.gioco);
// dice la prossima frase nuova. 1 detta · 0 non adesso · -1 non c'è più niente di nuovo
export function saluta(g, a, L) {
  if (orologio < quiete || !libera(g) || parlaOra(a)) return 0; const q = L.find(q => !sentita(q)); if (q === undefined) return -1;
  segna(q); const P = Array.isArray(q) ? q : [q]; let i = 0; const avanti = () => { const x = P[i++]; if (!x) return; if (Array.isArray(x)) { g.say(x[0], x[1], 2600); setTimeout(avanti, 3400); } else fumetto(g, a, x, undefined, avanti); }; avanti(); quiete = orologio + 3.2; a.voce?.(); return 1;
}
// da chiamare a ogni passo con la distanza di Bea: il primo saluto subito, il seguente se resta lì o quando torna
export function vicino(g, a, dt, d, r, L, fatto) { if (a.finite) return; if (d > r) { if (d > r + 1.2) a.att = 0; return; } if ((a.att = (a.att || 0) - dt) > 0) return; const k = saluta(g, a, L); a.att = k > 0 ? 9 : .5; if (k > 0) fatto?.(); if (k < 0) a.finite = 1; }
// una cosa che parla (un pupazzo di neve, un pezzo degli scacchi): x, y, z, h altezza della testa, r distanza, mondo la stanza
export function parlante(g, a, L, fatto) { a.s ??= 1; const f = dt => { if ((a.mondo ? g.inside?.root !== a.mondo : g.inside) || a.zitto?.()) return; vicino(g, a, dt, Math.hypot(a.x - g.p.x, a.z - g.p.z) + Math.abs(a.y - g.p.y) * .5, a.r || 2.2, L, fatto); }; (a.mondo ? a.stanza.upd : g.ups).push(f); return a; }
export function setup(g) { g.ups.push(dt => { orologio += dt; }); }
