// Tre posti che crescono un passo alla volta, come la casa e l'orto: il giardino, l'angolo della tartaruga e la capanna alle Maldive.
// Qui ci sono solo nomi e prezzi. Le forme: js/angoliforme.js e js/capanna.js. Dove si montano e che cosa ci si fa: js/angoli.js.
import { S } from './save.js';
import { clamp } from './core.js';
export const CRE = {
  giardino: { t: 'Giardino', adesso: 'Il tuo giardino adesso', c: '#8fd46a', ic: 'fiore', L: [null,
    { n: 'Il prato', p: 0 },
    { n: 'Le lucine', p: 150, d: 'Fili di lampadine sopra il vialetto. La sera fanno festa da sole.' },
    { n: 'L’arco di rose', p: 480, d: 'Per arrivare a casa si passa in mezzo alle rose.' },
    { n: 'Le farfalle', p: 1300, d: 'Di giorno le farfalle, di notte le lucciole. Hanno scelto proprio casa tua.' },
    { n: 'Il giardino incantato', p: 3200, d: 'Fiori grandi come ombrelli, che si accendono quando fa buio.' }] },
  tarta: { t: 'Tartaruga', adesso: 'L’angolo della tartaruga adesso', c: '#6fd0b0', ic: 'tarta', L: [null,
    { n: 'Il cuscino', p: 0 },
    { n: 'La casetta a guscio', p: 90, d: 'Una casa a forma di guscio, dentro la casa che ha già addosso.' },
    { n: 'Il laghetto', p: 320, d: 'Acqua tiepida, ninfee e il bordo di sassi lisci.' },
    { n: 'Lo scivolo', p: 950, d: 'Su per la scaletta, giù nell’acqua. E poi da capo.' },
    { n: 'Il castello della tartaruga', p: 2400, d: 'Due torri, le bandierine e una finestra per salutare. Regna con dolcezza.' }] },
  capanna: { t: 'Capanna', adesso: 'La tua capanna adesso', c: '#f0c070', ic: 'onde', L: [null,
    { n: 'L’ombra di paglia', p: 0 },
    { n: 'La capanna', p: 260, d: 'Le pareti di bambù, il letto coi cuscini e la tenda che si muove.' },
    { n: 'La veranda', p: 1100, d: 'Due poltrone davanti al mare, le lucine e le tavole da surf.' },
    { n: 'La terrazza sul mare', p: 3600, d: 'Una scala porta in alto: da lassù si vede tutta l’isola.' }] },
};
export const passo = k => { const s = S.cre ||= {}; return s[k] = clamp(s[k] || 1, 1, CRE[k].L.length - 1); };
export const ultimo = k => CRE[k].L.length - 1;
// quello che viene dopo, pronto da mettere su una carta
export const dopo = k => { const n = passo(k) + 1, q = CRE[k].L[n]; return q ? { id: k + ':' + n, lv: n, n: q.n, p: q.p, d: q.d, ic: CRE[k].ic, c: CRE[k].c, foto: k + n } : null; };
