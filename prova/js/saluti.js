// Chi abita la città saluta da solo quando Bea si avvicina: una frase in un fumetto, e ogni frase una volta sola.
import { S, save } from './save.js';
import { LOOK0 } from './figure.js';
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
export function vicino(g, a, dt, d, r, L, fatto) { if (a.finite) return; if (d > r) { if (d > r + 1.2) a.sal = 0; return; } if ((a.sal = (a.sal || 0) - dt) > 0) return; const k = saluta(g, a, L); a.sal = k > 0 ? 9 : .5; if (k > 0) fatto?.(); if (k < 0) a.finite = 1; }
// una cosa che parla (un pupazzo di neve, un pezzo degli scacchi): x, y, z, h altezza della testa, r distanza, mondo la stanza
export function parlante(g, a, L, fatto) { a.s ??= 1; const f = dt => { if ((a.mondo ? g.inside?.root !== a.mondo : g.inside) || a.zitto?.()) return; vicino(g, a, dt, Math.hypot(a.x - g.p.x, a.z - g.p.z) + Math.abs(a.y - g.p.y) * .5, a.r || 2.2, L, fatto); }; (a.mondo ? a.stanza.upd : g.ups).push(f); return a; }
// se Bea ha addosso qualcosa di nuovo, il primo che incontra se ne accorge: una volta sola per ogni cosa, e mai con le stesse parole
const BELLO = {
  testa: ['Bel cappello. È nuovo?', 'Quel cappello ti sta proprio bene.', 'Dove l’hai preso, quel cappello?', 'Un altro cappello! Hai buon gusto.'],
  coat: ['Che bel cappotto!', 'Quel colore ti dona.', 'Nuovo, il cappotto? Ottima scelta.', 'Con quel cappotto ti si riconosce da lontano.'],
  sciarpa: ['Quella sciarpa sembra caldissima.', 'Bella sciarpa. Fatta a mano, si vede.'], spilla: ['Carina, la spilla.', 'Quella spilla brilla da qui.'], polso: ['Che bel braccialetto. Sono conchiglie vere?'],
};
const nuovo = () => { const l = S.look; if (!l) return null; const t = l.testa || 'basco:' + (l.basco || LOOK0.basco), K = { testa: l.testa === 'pom' ? 'pom:' + l.pom : t, coat: l.coat, sciarpa: l.sciarpa, spilla: l.spilla, polso: l.polso ? 'conch' : '' }; if (K.testa === 'basco:' + (LOOK0.basco || 'rosso')) K.testa = ''; if (K.coat === (LOOK0.coat || 'panna')) K.coat = ''; if (K.spilla === 'stella') K.spilla = ''; for (const k in K) if (K[k] && !S.visti['look:' + k + K[k]]) return [k, 'look:' + k + K[k]]; return null; };
export function setup(g) {
  let w = 2; g.ups.push(dt => {
    orologio += dt; if ((w -= dt) > 0) return; w = .6; if (g.inside || orologio < quiete || !libera(g)) return; const n = nuovo(); if (!n) return;
    const a = (g.abitanti || []).filter(a => !a.mondo && a.o?.visible && !parlaOra(a)).map(a => [Math.hypot(a.x - g.p.x, a.z - g.p.z), a]).sort((p, q) => p[0] - q[0])[0]; if (!a || a[0] > 3) return;
    const q = BELLO[n[0]].find(q => !sentita(q)); S.visti[n[1]] = 1; save(); if (!q) return; segna(q); quiete = orologio + 3.2; a[1].voce?.(); fumetto(g, a[1], q); g.hero.joy = Math.max(g.hero.joy, 1.4);
  });
}
