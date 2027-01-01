// Il pollice che guida: dove lo si appoggia è il centro, e il centro resta lì. A destra si va a destra, a sinistra a sinistra,
// e quando il dito torna dov'era si va dritti, anche dopo una curva presa a tutta: la levetta non si sposta mai da sola.
// Se il dito è andato oltre la corsa, tornando indietro lo sterzo si scioglie subito: niente strada a vuoto.
// Spingendo avanti il pollice fa un piccolo arco: quel po' di lato non conta (storto), altrimenti il kart partirebbe di lato senza volerlo.
// curva > 1: vicino al centro la mano è delicata, e solo spingendo fino in fondo si sterza forte.
const FERMO = 3, STORTO = .17;
export function dito(CORSA = 44, curva = 1) {
  let c = 0, x = 0, su = 0, d = 0, q = 0, p = 0; const f = () => Math.min(CORSA * .3, FERMO + su * STORTO), u = () => { const l = Math.abs(q), z = f(); return l < z ? 0 : Math.sign(q) * Math.min(1, (l - z) / (CORSA - z)) ** curva; };
  const conta = () => { const n = x - c, l = Math.abs(n), l0 = Math.abs(d); if (n * d <= 0) p = 0; else if (l > l0) p -= (l - l0) * 1.2; p = Math.min(CORSA * 1.9, Math.max(p, l)); d = n; q = Math.sign(n) * Math.min(1, l / Math.max(CORSA, p)) * CORSA; };
  return { giu(a) { c = x = a; su = d = q = p = 0; return 0; }, su() { d = q = p = 0; return 0; }, centro: () => c, scarto: () => q, lineare: () => { const l = Math.abs(q), z = f(); return l < z ? 0 : Math.sign(q) * Math.min(1, (l - z) / (44 - z)); }, corsa(n) { CORSA = n; conta(); return u(); }, /* dy: quanto il dito è spinto avanti o indietro */ muovi(a, dy = 0) { x = a; su = Math.abs(dy); conta(); return u(); } };
}
// quanto è pronto lo sterzo di sci e kart: lo sceglie chi gioca, dalla pausa o dalle impostazioni
export const MANO = [['dolce', 'Dolce', .76], ['', 'Normale', 1], ['pronto', 'Pronto', 1.3]];
export const mano = set => (MANO.find(m => m[0] === (set.ster || '')) || MANO[1])[2];
