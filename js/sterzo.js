// Il pollice che guida: dove lo si appoggia è il centro, da lì a destra e a sinistra si sterza.
// Il centro insegue subito il dito che va oltre la corsa: per cambiare verso basta tornare indietro, senza strada a vuoto.
// curva > 1: vicino al centro la mano è delicata, e solo spingendo fino in fondo si sterza forte.
const FERMO = 2.5;
export function dito(CORSA = 44, curva = 1) {
  let c = 0, q = 0; const u = () => { const l = Math.abs(q); return l < FERMO ? 0 : Math.sign(q) * Math.min(1, (l - FERMO) / (CORSA - FERMO)) ** curva; };
  return { giu(x) { c = x; q = 0; return 0; }, su() { q = 0; return 0; }, centro: () => c, scarto: () => q, lineare: () => Math.abs(q) < FERMO ? 0 : Math.max(-1, Math.min(1, (q - Math.sign(q) * FERMO) / (44 - FERMO))), corsa(n) { CORSA = n; return this.muovi(c + q); }, muovi(x) { q = x - c; if (Math.abs(q) > CORSA) { q = Math.sign(q) * CORSA; c = x - q; } return u(); } };
}
// quanto è pronto lo sterzo di sci e kart: lo sceglie chi gioca, dalla pausa o dalle impostazioni
export const MANO = [['dolce', 'Dolce', .76], ['', 'Normale', 1], ['pronto', 'Pronto', 1.3]];
export const mano = set => (MANO.find(m => m[0] === (set.ster || '')) || MANO[1])[2];
