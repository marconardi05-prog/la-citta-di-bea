// Tiene il gioco fluido. Ogni tre quarti di secondo guarda quanti fotogrammi escono davvero: se il telefono fatica scende subito
// di tanti gradini quanti ne servono, se ha margine risale piano. In città e dentro le stanze i gradini sono separati.
export function regola(st, scala, { attivo = true, fermo = () => false, salva = () => { } } = {}) {
  const o = { fps: 60, cpu: 0, lim: 60, conta }, costo = i => { const [p, w] = scala[i], q = Math.min(globalThis.devicePixelRatio || 1, p); return q * q / Math.sqrt(w); }, ULT = scala.length - 1;
  let n = 0, acc = 0, cp = 0, salta = 2, male = 0, bene = 0, prova = null, dove = 0, tempo = 0; const tetto = [0, 0, 0], pausa = [90, 90, 90], sblocca = [0, 0, 0]; let quasi = 0;
  const va = i => { const ok = i !== st.gr; if (ok) st.gradino(i); salta = 1; male = bene = quasi = 0; return ok; };
  // il gradino che dovrebbe bastare, se a pesare è il disegno
  const giusto = r => { const c = costo(st.gr) * r * 1.04; let i = st.gr + 1; while (i < ULT && costo(i) > c) i++; return Math.min(ULT, i); };
  // q: 0 in città, 1 in una stanza, 2 sulla pista dei kart
  function conta(raw, cpu, q) {
    if (raw > .4) return; q |= 0; if (q !== dove) { dove = q; prova = null; n = acc = cp = 0; salta = 1; male = bene = quasi = 0; return; }
    n++; acc += raw; cp += cpu; if (acc < .75 || n < 10) return; const f = o.fps = n / acc, L = o.lim; o.cpu = cp / n; tempo += acc; n = 0; acc = 0; cp = 0; if (!attivo || fermo()) { salta = 1; return; } if (salta > 0) { salta--; return; }
    if (sblocca[q] && tempo > sblocca[q]) { sblocca[q] = 0; tetto[q] = 0; }
    if (L < 60 && f > L * 1.2) { o.lim = 60; prova = null; return; } // il risparmio energetico è finito
    if (prova) { const p = prova; prova = null;
      if (p.su) { if (f < L * .93) { va(p.da); tetto[q] = p.da; sblocca[q] = tempo + (pausa[q] = Math.min(900, pausa[q] * 2)); } salva(); return; }
      if (f >= L * .93 || f >= p.f * 1.10) { salva(); if (f >= L * .93) return; } // è servito: si tiene, e se non basta si continua sotto
      else if (p.volte < 2 && st.gr < ULT) { prova = { ...p, volte: p.volte + 1 }; va(Math.min(ULT, st.gr + 3)); return; }
      else { va(p.da); if (f > 26 && f < 34) o.lim = 30; else { tetto[q] = p.da; salta = 40; } salva(); return; } } // non era colpa del disegno: si torna come prima
    if (f < L * .95) { if (++quasi >= 5 && f >= L * .85 && st.gr < ULT) { const da = st.gr; if (va(da + 1)) prova = { da, f: f / 1.2, volte: 2 }; return; } } else quasi = 0; // qualche fotogramma perso di continuo: si vede, meglio un gradino in meno
    if (f < L * .85) { bene = 0; if (st.gr >= ULT) return; if (++male >= (f < L * .62 ? 1 : 2)) { const da = st.gr; if (va(giusto(f / L))) prova = { da, f, volte: 1 }; } }
    else if (f > L * .95) { male = 0; if (++bene >= 6 && L >= 60 && st.gr > tetto[q]) { const da = st.gr; if (va(da - 1)) prova = { da, f, su: 1 }; } } else male = bene = 0;
  }
  return o;
}
