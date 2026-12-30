// Quello che Bea prepara con le sue mani nei giochi delle botteghe se lo porta via: il pane che ha sfornato, il mazzo che ha composto.
// Si mangia, si regala, si vende. Ogni voce: come si vede (CIBI), come si chiama, a chi piace.
import { S } from './save.js';
const CREA = {
  forno: ['al Panificio', 'Inforna!', ['croissant', 'Croissant di Bea', 'dolce'], ['baguette', 'Baguette di Bea', 'salato']],
  crepe: ['al Panificio', 'Gira una crêpe', ['crepe', 'Crêpes di Bea', 'dolce']],
  formaggio: ['agli Alimentari', 'Taglia al grammo', ['formaggio', 'Formaggio scelto da Bea', 'salato']],
  torta: ['in Pasticceria', 'Decora una torta', ['tortina', 'Tortina di Bea', 'dolce']],
  torre: ['in Pasticceria', 'Costruisci la torre', ['macaron', 'Macaron di Bea', 'dolce']],
  dolci: ['in Pasticceria', 'Mescola la pentola', ['cioccolatino', 'Cioccolatini di Bea', 'dolce']],
  cappuccino: ['al Caffè', 'Disegna un cappuccino', ['latte', 'Cappuccino di Bea', 'dolce']],
  te: ['al Caffè', 'Versa il tè', ['tisana', 'Tè di Bea', 'dolce']],
  gelati: ['al Caffè', 'Servi i gelati', ['cono', 'Gelato di Bea', 'dolce']],
  fiori: ['dal Fioraio', 'Componi i mazzi', ['margherita', 'Mazzolino di Bea', 'fiori'], ['tulipano', 'Tulipani di Bea', 'fiori']],
};
export const FATTI = {}; for (const id in CREA) { const [dove, az, ...L] = CREA[id]; for (const [k, n, a] of L) FATTI[k] = { k, n, a, id, dove, az }; }
// finita una partita: con una, due o tre stelle vale di più. vuole: se qualcuno cerca proprio una di queste cose, è quella che esce
export function crea(id, stelle, vuole) {
  const L = Object.values(FATTI).filter(f => f.id === id); if (!L.length || !(stelle > 0)) return null;
  const f = L.find(f => f.k === vuole) || L[(S.n['g:' + id] || 0) % L.length], q = Math.min(3, stelle); return { t: 'fatto', k: f.k, q, v: [0, 3, 5, 8][q] };
}
