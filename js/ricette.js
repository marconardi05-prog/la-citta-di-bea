// Le ricette di Bea: chi vende la scatola, quanto costa, quale cucina serve e quali gesti si fanno, al massimo tre, l'ultimo sempre per decorare.
// Una scatola è un piatto: dentro c'è già tutto (S.disp: { pizza: 2 }). Il pesce fa da sé: basta averne pescato uno.
import { S, save } from './save.js';
import { ING, DEC } from './dispensa.js';
import { BASI, PANI, GLASSE, biscotto, piatto } from './piattibea.js';
import { taglia, mescola, stendi, inPadella, inPentola, inForno, forme, impila, frulla, scegli, decora } from './gesti.js';
import { diChi, NEGOZI } from './house.js';
import { PESCI } from './giochi4.js';
import { forma3 } from './pesci.js';
import { cesto, togli } from './merce.js';
const PI = Math.PI, { max, min, round } = Math;
// ---------------------------------------------------------------- quello che ha con sé
export const buoni = () => cesto().filter(m => m.t === 'pesce' && m.i !== 12 && m.i !== 13);
// quello che cresce nell'orto vale quanto la scatola della bottega: con questi raccolti il piatto si cucina senza comprare niente
export const DALLORTO = { zuppa: ['carota', 'patata'], spaghetti: ['pomodoro', 'pomodoro'], panino: ['insalata', 'pomodoro'], macedonia: ['fragola', 'fragola'], pizza: ['pomodoro', 'peperone'], frullato: ['fragola', 'anguria'], galassia: ['caramella', 'lunaria'] };
const raccolti = k => cesto().filter(m => m.t === 'orto' && m.k === k), daOrto = k => { const L = DALLORTO[k]; if (!L) return 0; const N = {}; for (const q of L) N[q] = (N[q] || 0) + 1; return min(...Object.keys(N).map(q => Math.floor(raccolti(q).length / N[q]))); };
export const quanti = k => RICETTE[k].pesce ? buoni().length : (S.disp?.[k] || 0) + daOrto(k);
export const riponi = (k, n = 1) => { const L = S.disp ||= {}; L[k] = (L[k] || 0) + n; save(); };
export const usa = k => { if (RICETTE[k].pesce) return; if (S.disp?.[k]) S.disp[k]--; else if (daOrto(k)) for (const q of DALLORTO[k]) togli(raccolti(q)[0]); };
export const bottegaDi = k => { const b = diChi(k); return { v: 'b' + b, n: NEGOZI[b]?.n || '' }; };
// le decorazioni di montagna si comprano una volta sola, da Nonno Vischio, e restano
export const speciale = k => !!ING[k]?.mon, sbloccata = k => !speciale(k) || S.own.includes('deco:' + k);
// quanto sa fare ogni cucina: con una più bella si preparano anche tutte le ricette di quelle prima
export const GRADO = { cucinetta: 1, cucina: 2, forno: 2, campagna: 3, isola: 1, chef: 4, reale: 5, spaziale: 6 }, NOMEG = ['', 'L’angolo cottura', 'La cucina lunga', 'La cucina di campagna', 'L’isola dello chef', 'La cucina reale', 'La cucina spaziale'];
// la cucina più bella che ha, montata o ancora nella scatola
export const cucinaF = g => NOMEG[g][0].toLowerCase() + NOMEG[g].slice(1);
// la cucina che serve ce l'ha già, ma è ancora nella scatola?
export const nellaScatola = n => Object.keys(S.villa?.box || {}).some(k => S.villa.box[k] > 0 && (GRADO[k.split(':')[0]] || 0) >= n);
export const mioGrado = () => { let g = 1; for (const [id] of S.villa?.m || []) g = max(g, GRADO[id] || 0); for (const k in S.villa?.box || {}) if (S.villa.box[k] > 0) g = max(g, GRADO[k.split(':')[0]] || 0); return g; };
// ---------------------------------------------------------------- i gesti con le loro misure
const T = k => K => taglia(K, k), M = (L, c, cc) => K => mescola(K, { L, c, cc }), De = (tops, glassa) => K => decora(K, { tops: [...tops, ...(DOL.some(q => q !== 'cuori' && tops.includes(q)) && !tops.includes('basilico') ? MON_D : MON_S).filter(q => !tops.includes(q))].filter(q => !DEC[q].da || sbloccata(DEC[q].da)), glassa }), Fo = (f, o = {}) => K => inForno(K, { f: G => f ? f(G, K.D) : piatto(G, K.D), ...o }), Pe = (L, c, acqua) => K => inPentola(K, { L: L.map(q => q === 'pesce' ? 'p:' + K.D.i : q), c, acqua });
const nuda = (R, h, c = '#ffeec4') => G => { G.lathe(0, 0, 0, [[.001, 0], [R * .97, 0], [R, .008], [R, h * .9], [R * .94, h], [R * .5, h * 1.07], [.001, h * 1.09]], c, 32); }, frolle = (G, D) => { for (const [k, x, z, a] of D.fo || []) biscotto(G, k, x, z, a, .056, 0, '#fbe3ae'); };
const quale = K => { const L = {}; for (const m of buoni()) if (!L[m.i] || L[m.i].m.q < m.q) L[m.i] = { m, n: PESCI[m.i].n, f: G => { G.at(0, .045, 0, PI / 2 + .3, .30, 0, PI / 2 - .12); forma3(G, m.i); G.up(); } }; const k = Object.keys(L), si = q => { K.D.i = +q; K.pesce = L[q].m; }; if (k.length < 2) { si(k[0]); let n = 0; return { upd: () => { if (!n++) K.fine(null); } }; } return scegli(K, { titolo: 'Quale pesce?', L, fatto: si }); };
const MON_D = ['mirtilli', 'castagna', 'acero', 'lavanda', 'stellalpina'], MON_S = ['funghi', 'castagna', 'lavanda'];
const DOL = ['fragola', 'panna', 'mirtilli', 'cuori', 'stelle', 'zuccherini', 'cioccolato', 'candela', 'miele'], SAL = ['basilico', 'olive', 'funghi', 'pomodoro', 'erbette', 'formaggio', 'limone'];
// n nome, d una frase, p prezzo della scatola, b banco che la vende, g cucina che serve, pesce: al posto della scatola basta un pesce, passi gesti
export const RICETTE = {
  pesce: { n: 'Pesce in padella', d: 'Lo giri al momento giusto e profuma tutta la casa.', p: 0, g: 1, pesce: 1, passi: [quale, K => inPadella(K, { pesce: K.D.i }), De(['limone', 'erbette', 'pomodoro', 'basilico', 'olive'])] },
  frittata: { n: 'Frittata', d: 'Alta, soffice e lanciata in aria.', p: 4, b: 6, g: 1, passi: [M(['uova', 'formaggio'], '#ffdf7a'), K => inPadella(K, { c: '#ffd95f' }), De(SAL)] },
  panino: { n: 'Panino altissimo', d: 'Sette piani. Si mangia a bocca apertissima.', p: 5, b: 0, g: 1, passi: [T('pomodori'), K => impila(K, { L: ['sotto', 'insalata', 'formaggio', 'pomodoro', 'insalata', 'formaggio', 'sopra'] })] },
  macedonia: { n: 'Macedonia', d: 'Frutta a cubetti, fresca fresca.', p: 4, b: 6, g: 1, passi: [T('mela'), T('fragola'), De(['mirtilli', 'panna', 'cuori', 'limone', 'miele', 'stelle'])] },
  cioccolata: { n: 'Cioccolata calda', d: 'Densa. Il cucchiaino sta in piedi.', p: 4, b: 2, g: 1, passi: [Pe(['latte', 'cioccolato', 'zucchero'], '#6b3a22', '#fff6ea'), De(['panna', 'cuori', 'stelle', 'zuccherini', 'cioccolato'])] },
  spaghetti: { n: 'Spaghetti al pomodoro', d: 'Il segreto è non spezzarli.', p: 5, b: 6, g: 1, passi: [T('pomodori'), Pe(['pasta'], '#ffe9ae'), De(['basilico', 'formaggio', 'olive', 'erbette', 'pomodoro', 'funghi'])] },
  zuppa: { n: 'Zuppa dell’orto', d: 'Scalda le mani, il naso e l’umore.', p: 5, b: 6, g: 1, passi: [T('carote'), Pe(['carote', 'patate', 'erbette'], '#ff9a3f'), De(['basilico', 'cuori', 'formaggio', 'funghi', 'erbette'])] },
  pane: { n: 'Pane animaletto', d: 'Tartaruga, gatto, orso o coniglio: decidi tu.', p: 7, b: 0, g: 2, passi: [M(['farina', 'acqua', 'burro'], '#fff0cf'), K => scegli(K, { titolo: 'Che forma gli dai?', L: PANI, fatto: k => { K.D.fo = [k]; } }), Fo((G, D) => (PANI[D.fo[0]] || PANI.tartaruga).f(G))] },
  biscotti: { n: 'Biscotti glassati', d: 'Li ritagli, li cuoci e li colori uno per uno.', p: 8, b: 14, g: 2, passi: [K => forme(K, {}), Fo(frolle, { cresce: .7 }), De(['cuori', 'stelle', 'zuccherini', 'cioccolato', 'mirtilli'], 1)] },
  pizza: { n: 'Pizza', d: 'Sottile, col bordo alto e quello che vuoi tu sopra.', p: 8, b: 0, g: 2, passi: [K => stendi(K), De(SAL), Fo(null, { cresce: .8 })] },
  torta: { n: 'Torta', d: 'Di compleanno, anche quando non lo è.', p: 10, b: 15, g: 2, passi: [M(['farina', 'uova', 'zucchero', 'latte'], '#ffeebc'), Fo(nuda(.150, .115), { cresce: .4 }), De(DOL, 1)] },
  frullato: { n: 'Frullato', d: 'Rosa, freddo e con l’ombrellino.', p: 9, b: 12, g: 3, passi: [T('fragola'), K => frulla(K, { L: ['latte', 'fragola', 'mela'], c: '#ff9fb8' }), De(['panna', 'cuori', 'stelle', 'mirtilli', 'zuccherini'])] },
  pancake: { n: 'Pancake', d: 'Quattro, uno sopra l’altro, ancora caldi.', p: 10, b: 8, g: 3, passi: [M(['farina', 'uova', 'latte'], '#ffeebc'), K => inPadella(K, { c: '#fff0c4', volte: 3, lati: 1 }), De(['miele', 'fragola', 'mirtilli', 'panna', 'cioccolato', 'cuori'])] },
  crostata: { n: 'Crostata di mele', d: 'Le fette in cerchio, come i petali di un fiore.', p: 12, b: 15, g: 3, passi: [T('mela'), Fo(null, { cresce: .7 }), De(['panna', 'mirtilli', 'cuori', 'stelle', 'miele'])] },
  zuppapesce: { n: 'Zuppa di pesce', d: 'Tutto il mare in una scodella.', p: 0, g: 4, pesce: 1, passi: [quale, Pe(['pesce', 'pomodori', 'erbette'], '#ff7a4a'), De(['basilico', 'limone', 'erbette', 'olive', 'cuori'])] },
  ravioli: { n: 'Ravioli a cuore', d: 'Ripieni di formaggio e chiusi a mano.', p: 16, b: 6, g: 4, passi: [K => forme(K, { solo: 'cuore', quanti: 7, c: '#ffedb0' }), Pe(['ravioli'], '#ffe9ae'), De(['basilico', 'erbette', 'formaggio', 'pomodoro', 'funghi'])] },
  tortona: { n: 'Torta a tre piani', d: 'Per portarla in tavola serve un applauso.', p: 20, b: 15, g: 4, passi: [M(['farina', 'uova', 'burro', 'zucchero', 'panna'], '#ffeebc'), K => impila(K, { L: ['piano1', 'piano2', 'piano3'], largo: .055, piatto: '#ffcf6a' }), De(DOL, 1)] },
  souffle: { n: 'Soufflé nuvola', d: 'Se apri il forno troppo presto, sospira.', p: 26, b: 5, g: 5, passi: [M(['uova', 'latte', 'zucchero', 'farina'], '#fff4d8'), Fo(null, { cresce: .3, stretto: .07, tempo: 9 }), De(['cuori', 'stelle', 'zuccherini', 'fragola', 'mirtilli'], 1)] },
  castello: { n: 'Torta castello', d: 'Quattro torri, le bandierine e il ponte levatoio.', p: 34, b: 15, g: 5, passi: [M(['farina', 'uova', 'burro', 'zucchero', 'panna', 'cioccolato'], '#ffeebc'), K => impila(K, { L: ['base', 'torre', 'tetto'], largo: .050, piatto: '#ffcf6a' }), De(DOL, 1)] },
  cometa: { n: 'Spaghetti cometa', d: 'Viola, con la scia. Si arrotolano da soli.', p: 38, b: 6, g: 6, passi: [Pe(['pasta', 'miele', 'zuccherini'], '#8f7cff', '#c9c0ff'), De(['stelle', 'zuccherini', 'cuori', 'mirtilli', 'miele'])] },
  luna: { n: 'Gelato di luna', d: 'Tre palline e uno spicchio di luna vera.', p: 44, b: 12, g: 6, passi: [T('limoni'), K => frulla(K, { L: ['latte', 'panna', 'zucchero'], c: '#cdb8ff' }), De(['stelle', 'cuori', 'zuccherini', 'mirtilli', 'panna'])] },
  galassia: { n: 'Torta galassia', d: 'Lucida come il cielo di notte, con l’anello intorno.', p: 50, b: 5, g: 6, passi: [M(['farina', 'uova', 'zucchero', 'cioccolato', 'zuccherini'], '#5a3ab8', '#5a4ad0'), Fo((G, D) => nuda(.140, .120, '#8a6ad8')(G), { cresce: .35, stretto: .05 }), De(['stelle', 'zuccherini', 'cuori', 'candela', 'mirtilli'])] },
};
for (const k in RICETTE) RICETTE[k].id = k;
// i piatti che può fare: quelli della cucina che ha
export const sa = k => RICETTE[k].g <= mioGrado(), TANTE = Object.keys(RICETTE).length;
// le partite di prima avevano ricette da imparare e ingredienti sciolti: ogni ricetta comprata diventa due scatole, le cose di montagna restano, il resto torna in stelline
export function trasloca() {
  if (S.scat) return 0; const L = S.disp ||= {}; let r = 0; for (const Q of [L, S.auto?.bag?.disp || {}]) for (const k in Q) if (!RICETTE[k]) { if (speciale(k)) { if (Q[k] > 0 && !sbloccata(k)) S.own.push('deco:' + k); } else r += (ING[k]?.p || 1) * Q[k]; delete Q[k]; }
  let n = 0; for (const k in S.sa || {}) if (S.sa[k] && RICETTE[k]?.p) { L[k] = max(L[k] || 0, 2); n++; } S.sa = {}; S.scat = r || n ? 2 : 1; S.pts += r; save(); return r;
}
export const siDecora = r => r !== 'panino' && r !== 'pane';
// quanto vale un piatto: la scatola, il lavoro (di più con le cucine belle) e quanto lo ha arricchito lei
// quanto è curato un piatto, da 0 a 1: quante cose ci ha messo sopra e quanto diverse
export const ricco = D => { const L = D.dec || []; return min(1, min(1, L.length / 8) * .5 + min(1, new Set(L.map(e => e[0])).size / 3) * .5); };
const montane = D => new Set((D.dec || []).map(e => DEC[e[0]].da).filter(k => ING[k]?.mon)).size;
export const vale = D => { const R = RICETTE[D.r]; return max(1, round((R.pesce ? D.vp || 2 : R.p) + (3 + 4 * R.g) * (.5 + .5 * ricco(D)) + 7 * min(2, montane(D)))); };
// il nome lo decide la cosa che ha messo di più: «Pizza al basilico»
export const nome = D => { const N = {}; for (const [k] of D.dec || []) N[k] = (N[k] || 0) + 1; const L = Object.entries(N).sort((a, b) => b[1] - a[1]), b = (D.r === 'pesce' ? PESCI[D.i || 0].n : D.r === 'spaghetti' && L.length ? 'Spaghetti' : D.r === 'crostata' && L.length ? 'Crostata' : RICETTE[D.r].n); return L.length ? b + ' ' + DEC[L[0][0]].con : b; };
export { BASI, GLASSE };
