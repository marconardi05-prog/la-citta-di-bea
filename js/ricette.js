// Le ricette di Bea: che cosa ci vuole, chi le vende, quale cucina serve e quali gesti si fanno, uno dopo l'altro.
// La dispensa: gli ingredienti stanno in S.disp, i cibi delle vetrine (mele, fragole, formaggio, baguette) in S.food, i pesci nel cesto.
import { S, save } from './save.js';
import { ING, DEC, TAGLI } from './dispensa.js';
import { CIBI } from './compra.js';
import { BASI, PANI, GLASSE, biscotto, piatto } from './piattibea.js';
import { taglia, mescola, stendi, inPadella, inPentola, inForno, forme, impila, frulla, scegli, decora, condisci } from './gesti.js';
import { peggio, comeDire } from './difetti.js';
import { diChi, NEGOZI } from './house.js';
import { PESCI } from './giochi4.js';
import { forma3 } from './pesci.js';
import { cesto } from './merce.js';
const PI = Math.PI, { max, min, round } = Math;
// ---------------------------------------------------------------- quello che ha in casa
const DOVE = { formaggio: 6, mela: 6, baguette: 0, fragola: 15 }; // i cibi che fanno anche da ingrediente, e il banco che li vende
export const reparto = k => ING[k]?.b ?? DOVE[k], nomeIng = k => k === 'pesce' ? 'Un pesce' : ({ formaggio: 'Formaggio', mela: 'Mele', baguette: 'Baguette', fragola: 'Fragole' })[k] || ING[k]?.n || k, prezzo = k => ING[k]?.p ?? CIBI[k]?.p ?? 0;
export const buoni = () => cesto().filter(m => m.t === 'pesce' && m.i !== 12 && m.i !== 13);
export const quanti = k => k === 'pesce' ? buoni().length : k === 'acqua' ? 9 : ING[k] ? S.disp?.[k] || 0 : S.food[k] || 0;
export const usa = k => { if (k === 'acqua' || k === 'pesce') return; const L = ING[k] ? S.disp ||= {} : S.food; if (L[k]) L[k]--; };
export const riponi = (k, n = 1) => { const L = ING[k] ? S.disp ||= {} : S.food; L[k] = (L[k] || 0) + n; save(); };
export const bottegaDi = k => { const b = diChi(k); return { v: 'b' + b, n: NEGOZI[b]?.n || '' }; };
// quanto sa fare ogni cucina: con una più bella si preparano anche tutte le ricette di quelle prima
export const GRADO = { cucinetta: 1, cucina: 2, forno: 2, campagna: 3, isola: 1, chef: 4, reale: 5, spaziale: 6 }, NOMEG = ['', 'L’angolo cottura', 'La cucina lunga', 'La cucina di campagna', 'L’isola dello chef', 'La cucina reale', 'La cucina spaziale'];
// ---------------------------------------------------------------- i gesti con le loro misure
const Sa = K => condisci(K), Zu = K => condisci(K, { dolce: 1 }), T = k => K => taglia(K, k), M = (L, c, cc) => K => mescola(K, { L, c, cc }), De = (tops, glassa) => K => decora(K, { tops: [...tops, ...(DOL.some(q => q !== 'cuori' && tops.includes(q)) && !tops.includes('basilico') ? MON_D : MON_S).filter(q => !tops.includes(q))].filter(q => !DEC[q].da || quanti(DEC[q].da) > (RICETTE[K.D.r].ing.includes(DEC[q].da) ? 1 : 0)), glassa }), Fo = (f, o = {}) => K => inForno(K, { f: G => f ? f(G, K.D) : piatto(G, K.D), ...o }), Pe = (L, c, acqua) => K => inPentola(K, { L: L.map(q => q === 'pesce' ? 'p:' + K.D.i : q), c, acqua });
const nuda = (R, h, c = '#ffeec4') => G => { G.lathe(0, 0, 0, [[.001, 0], [R * .97, 0], [R, .008], [R, h * .9], [R * .94, h], [R * .5, h * 1.07], [.001, h * 1.09]], c, 32); }, frolle = (G, D) => { for (const [k, x, z, a] of D.fo || []) biscotto(G, k, x, z, a, .056, 0, '#fbe3ae'); };
const quale = K => { const L = {}; for (const m of buoni()) if (!L[m.i] || L[m.i].m.q < m.q) L[m.i] = { m, n: PESCI[m.i].n, f: G => { G.at(0, .045, 0, PI / 2 + .3, .30, 0, PI / 2 - .12); forma3(G, m.i); G.up(); } }; const k = Object.keys(L), si = q => { K.D.i = +q; K.pesce = L[q].m; }; if (k.length < 2) { si(k[0]); let n = 0; return { upd: () => { if (!n++) K.fine(null); } }; } return scegli(K, { titolo: 'Quale pesce?', L, fatto: si }); };
const MON_D = ['mirtilli', 'castagna', 'acero', 'lavanda', 'stellalpina'], MON_S = ['funghi', 'castagna', 'lavanda'];
const DOL = ['fragola', 'panna', 'mirtilli', 'cuori', 'stelle', 'zuccherini', 'cioccolato', 'candela', 'miele'], SAL = ['basilico', 'olive', 'funghi', 'pomodoro', 'erbette', 'formaggio', 'limone'];
// n nome, d una frase, p prezzo della ricetta (0: la sa già), b banco che la vende, g cucina che serve, ing ingredienti, passi gesti
export const RICETTE = {
  pesce: { n: 'Pesce in padella', d: 'Lo giri al momento giusto e profuma tutta la casa.', p: 0, g: 1, ing: ['pesce'], passi: [quale, K => inPadella(K, { pesce: K.D.i }), Sa, De(['limone', 'erbette', 'pomodoro', 'basilico', 'olive'])] },
  frittata: { n: 'Frittata', d: 'Alta, soffice e lanciata in aria.', p: 0, g: 1, ing: ['uova', 'formaggio'], passi: [M(['uova', 'formaggio'], '#ffdf7a'), K => inPadella(K, { c: '#ffd95f' }), Sa, De(SAL)] },
  panino: { n: 'Panino altissimo', d: 'Sette piani. Si mangia a bocca apertissima.', p: 0, g: 1, ing: ['baguette', 'formaggio', 'pomodori', 'insalata'], passi: [T('pomodori'), T('formaggio'), K => impila(K, { L: ['sotto', 'insalata', 'formaggio', 'pomodoro', 'insalata', 'formaggio', 'sopra'] })] },
  macedonia: { n: 'Macedonia', d: 'Frutta a cubetti, fresca fresca.', p: 10, b: 6, g: 1, ing: ['mela', 'fragola'], passi: [T('mela'), T('fragola'), Zu, De(['mirtilli', 'panna', 'cuori', 'limone', 'miele', 'stelle'])] },
  cioccolata: { n: 'Cioccolata calda', d: 'Densa. Il cucchiaino sta in piedi.', p: 15, b: 2, g: 1, ing: ['latte', 'cioccolato', 'zucchero'], passi: [Pe(['latte', 'cioccolato', 'zucchero'], '#6b3a22', '#fff6ea'), Zu, De(['panna', 'cuori', 'stelle', 'zuccherini', 'cioccolato'])] },
  spaghetti: { n: 'Spaghetti al pomodoro', d: 'Il segreto è non spezzarli.', p: 20, b: 6, g: 1, ing: ['pasta', 'pomodori'], passi: [T('pomodori'), Pe(['pasta'], '#ffe9ae'), Sa, De(['basilico', 'formaggio', 'olive', 'erbette', 'pomodoro', 'funghi'])] },
  zuppa: { n: 'Zuppa dell’orto', d: 'Scalda le mani, il naso e l’umore.', p: 20, b: 6, g: 1, ing: ['carote', 'patate', 'erbette'], passi: [T('carote'), T('patate'), Pe(['carote', 'patate', 'erbette'], '#ff9a3f'), Sa, De(['basilico', 'cuori', 'formaggio', 'funghi', 'erbette'])] },
  pane: { n: 'Pane animaletto', d: 'Tartaruga, gatto, orso o coniglio: decidi tu.', p: 30, b: 0, g: 2, ing: ['farina', 'acqua', 'burro'], passi: [M(['farina', 'acqua', 'burro'], '#fff0cf'), K => scegli(K, { titolo: 'Che forma gli dai?', L: PANI, fatto: k => { K.D.fo = [k]; } }), Fo((G, D) => (PANI[D.fo[0]] || PANI.tartaruga).f(G))] },
  biscotti: { n: 'Biscotti glassati', d: 'Li ritagli, li cuoci e li colori uno per uno.', p: 35, b: 14, g: 2, ing: ['farina', 'burro', 'zucchero'], passi: [M(['farina', 'burro', 'zucchero'], '#ffeecb'), K => stendi(K), K => forme(K, {}), Fo(frolle, { cresce: .7 }), De(['cuori', 'stelle', 'zuccherini', 'cioccolato', 'mirtilli'], 1)] },
  pizza: { n: 'Pizza', d: 'Sottile, col bordo alto e quello che vuoi tu sopra.', p: 40, b: 0, g: 2, ing: ['farina', 'acqua', 'pomodori', 'formaggio'], passi: [M(['farina', 'acqua'], '#ffeecb'), K => stendi(K), De(SAL), Fo(null, { cresce: .8 })] },
  torta: { n: 'Torta', d: 'Di compleanno, anche quando non lo è.', p: 60, b: 15, g: 2, ing: ['farina', 'uova', 'zucchero', 'latte'], passi: [M(['farina', 'uova', 'zucchero', 'latte'], '#ffeebc'), Fo(nuda(.150, .115), { cresce: .4 }), De(DOL, 1)] },
  frullato: { n: 'Frullato', d: 'Rosa, freddo e con l’ombrellino.', p: 15, b: 12, g: 3, ing: ['latte', 'fragola', 'mela'], passi: [T('fragola'), K => frulla(K, { L: ['latte', 'fragola', 'mela'], c: '#ff9fb8' }), De(['panna', 'cuori', 'stelle', 'mirtilli', 'zuccherini'])] },
  pancake: { n: 'Pancake', d: 'Quattro, uno sopra l’altro, ancora caldi.', p: 25, b: 8, g: 3, ing: ['farina', 'uova', 'latte'], passi: [M(['farina', 'uova', 'latte'], '#ffeebc'), K => inPadella(K, { c: '#fff0c4', volte: 3, lati: 1 }), De(['miele', 'fragola', 'mirtilli', 'panna', 'cioccolato', 'cuori'])] },
  crostata: { n: 'Crostata di mele', d: 'Le fette in cerchio, come i petali di un fiore.', p: 50, b: 15, g: 3, ing: ['farina', 'burro', 'zucchero', 'mela'], passi: [T('mela'), M(['farina', 'burro', 'zucchero'], '#ffeecb'), K => stendi(K), Fo(null, { cresce: .7 }), De(['panna', 'mirtilli', 'cuori', 'stelle', 'miele'])] },
  zuppapesce: { n: 'Zuppa di pesce', d: 'Tutto il mare in una scodella.', p: 60, b: 6, g: 4, ing: ['pesce', 'pomodori', 'erbette'], passi: [quale, T('pomodori'), Pe(['pesce', 'pomodori', 'erbette'], '#ff7a4a'), Sa, De(['basilico', 'limone', 'erbette', 'olive', 'cuori'])] },
  ravioli: { n: 'Ravioli a cuore', d: 'Ripieni di formaggio e chiusi a mano.', p: 90, b: 6, g: 4, ing: ['farina', 'uova', 'formaggio'], passi: [M(['farina', 'uova', 'formaggio'], '#ffedb0'), K => stendi(K, { c: '#ffedb0' }), K => forme(K, { solo: 'cuore', quanti: 7, c: '#ffedb0' }), Pe(['ravioli'], '#ffe9ae'), Sa, De(['basilico', 'erbette', 'formaggio', 'pomodoro', 'funghi'])] },
  tortona: { n: 'Torta a tre piani', d: 'Per portarla in tavola serve un applauso.', p: 140, b: 15, g: 4, ing: ['farina', 'uova', 'burro', 'zucchero', 'panna'], passi: [M(['farina', 'uova', 'burro', 'zucchero', 'panna'], '#ffeebc'), Fo(nuda(.170, .100), { cresce: .4 }), K => impila(K, { L: ['piano1', 'piano2', 'piano3'], largo: .055, piatto: '#ffcf6a' }), De(DOL, 1)] },
  souffle: { n: 'Soufflé nuvola', d: 'Se apri il forno troppo presto, sospira.', p: 180, b: 5, g: 5, ing: ['uova', 'latte', 'zucchero', 'farina'], passi: [M(['uova', 'latte', 'zucchero', 'farina'], '#fff4d8'), Fo(null, { cresce: .3, stretto: .07, tempo: 9 }), De(['cuori', 'stelle', 'zuccherini', 'fragola', 'mirtilli'], 1)] },
  castello: { n: 'Torta castello', d: 'Quattro torri, le bandierine e il ponte levatoio.', p: 280, b: 15, g: 5, ing: ['farina', 'uova', 'burro', 'zucchero', 'panna', 'cioccolato'], passi: [M(['farina', 'uova', 'burro', 'zucchero', 'panna', 'cioccolato'], '#ffeebc'), Fo(nuda(.168, .080), { cresce: .4 }), K => impila(K, { L: ['base', 'torre', 'tetto'], largo: .050, piatto: '#ffcf6a' }), De(DOL, 1)] },
  cometa: { n: 'Spaghetti cometa', d: 'Viola, con la scia. Si arrotolano da soli.', p: 320, b: 6, g: 6, ing: ['pasta', 'miele', 'zuccherini'], passi: [Pe(['pasta', 'miele', 'zuccherini'], '#8f7cff', '#c9c0ff'), Zu, De(['stelle', 'zuccherini', 'cuori', 'mirtilli', 'miele'])] },
  luna: { n: 'Gelato di luna', d: 'Tre palline e uno spicchio di luna vera.', p: 380, b: 12, g: 6, ing: ['latte', 'panna', 'zucchero', 'limoni'], passi: [T('limoni'), K => frulla(K, { L: ['latte', 'panna', 'zucchero'], c: '#cdb8ff' }), De(['stelle', 'cuori', 'zuccherini', 'mirtilli', 'panna'])] },
  galassia: { n: 'Torta galassia', d: 'Lucida come il cielo di notte, con l’anello intorno.', p: 450, b: 5, g: 6, ing: ['farina', 'uova', 'zucchero', 'cioccolato', 'zuccherini'], passi: [M(['farina', 'uova', 'zucchero', 'cioccolato', 'zuccherini'], '#5a3ab8', '#5a4ad0'), Fo((G, D) => nuda(.140, .120, '#8a6ad8')(G), { cresce: .35, stretto: .05 }), De(['stelle', 'zuccherini', 'cuori', 'candela', 'mirtilli'])] },
};
for (const k in RICETTE) RICETTE[k].id = k;
export const sa = k => !RICETTE[k].p || !!S.sa?.[k], impara = k => { (S.sa ||= {})[k] = 1; save(); }, TANTE = Object.keys(RICETTE).length;
export const mancano = k => RICETTE[k].ing.filter(q => !quanti(q));
// come finisce la parola: la pizza bruciata, il pane bruciato, i biscotti bruciati
const GE = { panino: 'o', pane: 'o', frullato: 'o', souffle: 'o', luna: 'o', spaghetti: 'i', cometa: 'i', biscotti: 'i', pancake: 'i', ravioli: 'i' }, GP = 'aaooooaoaoao';
export const genere = D => D.r === 'pesce' ? GP[D.i || 0] : GE[D.r] || 'a', siDecora = r => r !== 'panino' && r !== 'pane';
// quanto vale un piatto: quello che è costato e il lavoro, moltiplicati per come è venuto. Un disastro non ripaga nemmeno gli ingredienti
const montane = D => new Set((D.dec || []).map(e => DEC[e[0]].da).filter(k => ING[k]?.mon)).size;
export const vale = (D, q) => { const R = RICETTE[D.r], c = R.ing.reduce((a, k) => a + (k === 'pesce' ? D.vp || 2 : prezzo(k)), 0), belli = new Set((D.dec || []).map(e => e[0])).size; return max(1, round((c * 1.25 + 2 + 3 * R.g) * [.15, .55, .95, 1.35][q] + (q > 1 ? min(3, belli) + 7 * min(2, montane(D)) : 0))); };
// il nome lo decide la cosa che ha messo di più, e se qualcosa è andato storto si dice: «Pizza al basilico, bruciata»
export const nome = D => { const N = {}; for (const [k] of D.dec || []) N[k] = (N[k] || 0) + 1; const L = Object.entries(N).sort((a, b) => b[1] - a[1]), b = (D.r === 'pesce' ? PESCI[D.i || 0].n : D.r === 'spaghetti' && L.length ? 'Spaghetti' : D.r === 'crostata' && L.length ? 'Crostata' : RICETTE[D.r].n), m = peggio(D); return (L.length ? b + ' ' + DEC[L[0][0]].con : b) + (m ? ', ' + comeDire(m, genere(D), D.dif[m]) : ''); };
export { BASI, GLASSE };
