// Un piatto può venire bene o male. Qui stanno gli sbagli: come si chiamano, quanto pesano sull'aspetto e sul gusto, e come si vedono.
// D.dif = { bru: .6, sal: .3, … }: ogni gesto segna quello che è andato storto, da 0 a 1. Niente segnato = venuto perfetto.
import { clamp, ss } from './core.js';
const { sin, cos, max, min, abs } = Math, AG = ge => s => s + ge;
// n come si dice (con la fine giusta: a, o, i), a quanto rovina l'aspetto, g quanto rovina il gusto, t che cosa dice la tartarughina quando lo assaggia
export const DIF = {
  bru: { n: q => q('bruciat'), a: .95, g: 1, t: ['Croccante. Fino in fondo.', 'Sa di camino. Di camino acceso.'] },
  cru: { n: q => q('crud'), a: .30, g: .95, t: ['Dentro dorme ancora.', 'Un altro minuto di fuoco, la prossima volta.'] },
  sal: { n: q => 'troppo ' + q('salat'), a: 0, g: 1, t: ['Acqua. Acqua. Acqua!', 'Ho nuotato in mari meno salati.'] },
  dol: { n: q => q('', 'troppo dolce', 'troppo dolci'), a: 0, g: .85, t: ['Mi si sono incollate le guance.', 'Dolcissimo. Anche troppo.'] },
  sci: { n: q => q('sciap'), a: 0, g: .70, t: ['Non sa di niente. Neanche di poco.', 'Manca il sale. Tutto il sale.'] },
  pol: { n: q => q('', 'poco dolce', 'poco dolci'), a: 0, g: .60, t: ['Un po’ di zucchero in più e ci siamo.', 'È… sobrio.'] },
  sco: { n: q => q('scott'), a: .25, g: .80, t: ['Si è sciolto prima di arrivare in bocca.', 'Troppo fuoco sotto la pentola.'] },
  gru: { n: q => 'con i grumi', a: .40, g: .65, t: ['Ho trovato una sorpresa. Farina.', 'Ogni morso, un grumo.'] },
  sto: { n: q => q('stort'), a: .85, g: 0, t: ['Pende, ma è buono.', 'L’ho mangiato con la testa di lato.'] },
  tag: { n: q => q('tagliat') + ' male', a: .55, g: .10, t: ['Una fetta alta così e una trasparente.', 'Il pezzo grosso l’ho preso io.'] },
  gro: { n: q => q('gommos'), a: .35, g: .55, t: ['Sto ancora masticando.', 'La pasta andava stesa di più.'] },
  sot: { n: q => q('bucat'), a: .60, g: .25, t: ['Un bel panorama, attraverso i buchi.', 'La pasta era sottile come un’idea.'] },
  sgo: { n: q => q('sgonfi'), a: .65, g: .20, t: ['Si è seduto. Succede.', 'Il forno aperto troppo presto non perdona.'] },
  smo: { n: q => q('smontat'), a: .35, g: .45, t: ['Più schiuma che frutta.', 'Frullato fino a domani.'] },
};
// segna uno sbaglio (tiene il peggiore)
export const segna = (D, k, v) => { v = clamp(v); if (v < .06) return; const L = D.dif ||= {}; L[k] = +max(L[k] || 0, v).toFixed(2); };
export const peggio = D => { let b = null, m = .27; for (const k in D.dif || {}) { const v = D.dif[k] * max(DIF[k].a, DIF[k].g); if (v > m) { m = v; b = k; } } return b; };
export const comeDire = (k, ge = 'a', v = 1) => { if (k === 'bru' && v < .5) return 'bruciacchiat' + ge; const q = (s, uno, tanti) => uno ? (ge === 'i' ? tanti : uno) : s === 'sgonfi' && ge === 'i' ? 'sgonfi' : s + ge; return DIF[k].n(q); };
const stelle = v => v >= .82 ? 3 : v >= .55 ? 2 : v >= .25 ? 1 : 0;
// aspetto e gusto, da 0 a 3 stelle; q è il voto intero. deco: 1 se è un piatto che si decora
export function voto(D, deco = 1) {
  let a = 1, g = 1; for (const k in D.dif || {}) { a -= D.dif[k] * DIF[k].a; g -= D.dif[k] * DIF[k].g; } const L = D.dec || [], tipi = new Set(L.map(e => e[0])).size;
  a = clamp(a) * (deco ? .50 + .30 * min(1, L.length / 5) + .20 * min(1, tipi / 2) : 1); g = clamp(g); return { a: stelle(a), g: stelle(g), q: stelle(min(.45 * a + .55 * g, min(a, g) + .35)) };
}
// quanto resta alto: chi ha preso freddo troppo presto si siede
export const alto = D => 1 - .42 * (D.dif?.sgo || 0) - .10 * (D.dif?.gro || 0);
// ---------------------------------------------------------------- come si vede: colora e schiaccia quello che è stato disegnato da n0 in poi (il piatto sotto resta pulito)
export function rovina(G, D, n0, y0 = .014, vetro = 0) {
  const L = D.dif; if (!L) return; const C = G.C.a, P = G.P.a, n = G.n, { bru = 0, cru = 0, sco = 0, tag = 0 } = L, sy = alto(D); let y1 = y0; for (let i = n0; i < n; i++) y1 = max(y1, P[i * 3 + 1]);
  for (let i = n0; i < n; i++) {
    const j = i * 3, x = P[j], y = P[j + 1], z = P[j + 2]; if (sy !== 1 && y > y0) P[j + 1] = y0 + (y - y0) * sy; if (tag && y > y0) { P[j] += tag * .007 * sin(z * 90 + y * 60); P[j + 2] += tag * .007 * cos(x * 80 - y * 70); }
    if (!(bru || cru || sco)) continue; const r = C[j] / 65535, g = C[j + 1] / 65535, b = C[j + 2] / 65535, l = r * .3 + g * .5 + b * .2; let R = r, V = g, B = b;
    if (cru) { const k = cru * .62; R += (.90 - R) * k; V += (.80 - V) * k; B += (.62 - B) * k; } if (sco) { const k = sco * .45; R += (l * .72 - R) * k; V += (l * .56 - V) * k; B += (l * .38 - B) * k; }
    if (bru) { const q = .5 + .28 * sin(x * 61 + z * 37 + 1) + .22 * cos(z * 83 - x * 29 + y * 40), giu = vetro ? 1 - .92 * ss(.35, .75, (y - y0) / max(.001, y1 - y0)) : 1, k = clamp(bru * 1.75 - q * .75) * giu * .94; R += (.030 - R) * k; V += (.016 - V) * k; B += (.011 - B) * k; }
    C[j] = min(65535, max(0, R * 65535)); C[j + 1] = min(65535, max(0, V * 65535)); C[j + 2] = min(65535, max(0, B * 65535));
  }
}
