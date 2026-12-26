// Il pollice che guida: dove lo si appoggia è il centro, da lì a destra e a sinistra si sterza.
// La corsa è corta e il centro lo insegue subito: per cambiare verso basta tornare indietro, senza strada a vuoto.
const CORSA = 44, FERMO = 2.5;
export function dito() {
  let c = 0; const u = x => { const d = x - c, l = Math.abs(d); return l < FERMO ? 0 : Math.sign(d) * Math.min(1, (l - FERMO) / (CORSA - FERMO)); };
  return { giu(x) { c = x; return 0; }, su() { return 0; }, centro: () => c, muovi(x) { const d = x - c; if (Math.abs(d) > CORSA) c = x - Math.sign(d) * CORSA; return u(x); } };
}
