// Tiene il gioco fluido. Ogni tre quarti di secondo guarda quanti fotogrammi escono davvero: se il telefono fatica scende di tanti gradini
// quanti ne servono, se ha margine risale piano. Un inciampo non conta (una porta che si apre, una stanza che si costruisce): i pochi
// fotogrammi molto più lunghi degli altri si scartano, e per scendere la fatica deve durare. Dopo una discesa si riprova presto a risalire,
// così un momento storto non lascia il gioco sgranato. In città, nelle stanze e sulla pista i gradini sono separati.
// Se non basta nemmeno l'ultimo gradino si passa a trenta fotogrammi regolari, e più nitidi: si gioca meglio che con quaranta a singhiozzo.
export function regola(st, scala, { attivo = true, fermo = () => false, salva = () => { }, cima = [0, 0, 0] } = {}) {
  const o = { fps: 60, cpu: 0, lim: 60, meta: 0, conta, storia: [] }, ULT = scala.length - 1, costo = i => { const [p, w] = scala[i], q = Math.min(globalThis.devicePixelRatio || 1, p); return q * q / Math.sqrt(w); };
  let V = [], acc = 0, cp = 0, salta = 3, grave = 0, male = 0, quasi = 0, bene = 0, prova = null, dove = 0, tempo = 0, tardi = 0, inutili = 0;
  // tetto: più su di così per ora non si prova. brutto: l'ultimo gradino che non ce la faceva. svelto: appena scesi, si risale in fretta
  const tetto = cima.slice(), pausa = [45, 45, 45], sblocca = [0, 0, 0], brutto = [-1, -1, -1], svelto = [0, 0, 0], salito = [-1e9, -1e9, -1e9], trenta = [0, 0, 0], riposo = [90, 90, 90], riprova = [0, 0, 0];
  const giu = (n, si) => si ? n + 1 : Math.max(0, n - 1), zero = () => { grave = male = quasi = bene = 0; };
  const va = (i, perche) => { i = Math.max(0, Math.min(ULT, i)); if (i !== st.gr) { o.storia.push([Math.round(tempo), dove, st.gr, i, perche, Math.round(o.fps)]); if (o.storia.length > 12) o.storia.shift(); st.gradino(i); } salta = 1; zero(); };
  const chiude = (q, i) => { brutto[q] = i; tetto[q] = Math.max(cima[q], Math.min(ULT, i + 1)); sblocca[q] = tempo + (pausa[q] = Math.min(480, pausa[q] * 2)); };
  // fotogrammi al secondo, senza gli inciampi
  const misura = () => { const a = V.slice().sort((x, y) => x - y), lim = Math.max(.046, a[a.length >> 1] * 2.4); let s = 0, k = 0; for (const v of a) if (v <= lim) { s += v; k++; } return k / s; };
  // il gradino che dovrebbe bastare, se a pesare è il disegno
  const giusto = r => { const c = costo(st.gr) * r * 1.04; let i = st.gr + 1; while (i < ULT && costo(i) > c) i++; return Math.min(ULT, i); };
  const scendi = (i, f, q) => { const da = st.gr; if (tempo - salito[q] < 25) chiude(q, da); brutto[q] = da; va(i, 'giù'); prova = { da, f, volte: 1, max: 0, k: 0 }; };
  // a trenta: con il doppio del tempo per ogni fotogramma si può anche risalire di qualche gradino. Ogni tanto si riprova a sessanta
  const aTrenta = (f, q) => { const c = costo(st.gr) * f / 30 * .82; let i = st.gr; while (i > 0 && costo(i - 1) <= c) i--; o.meta = trenta[q] = 1; o.lim = 30; riposo[q] = Math.min(1440, riposo[q] * 2); riprova[q] = tempo + riposo[q]; prova = null; if (i === st.gr) { salta = 2; zero(); } else va(i, 'a trenta'); };
  // q: 0 in città, 1 in una stanza, 2 sulla pista dei kart
  function conta(raw, cpu, q) {
    if (raw > .4) return; q |= 0; if (q !== dove) { dove = q; if (o.meta !== trenta[q]) { o.meta = trenta[q]; o.lim = o.meta ? 30 : 60; } prova = null; V = []; acc = cp = 0; salta = 3; zero(); return; }
    V.push(raw); acc += raw; cp += cpu; if (acc < .75 || V.length < 10) return; const n = V.length, f = o.fps = misura(); o.cpu = cp / n; tempo += acc; V = []; acc = cp = 0;
    // sipario chiuso, tela piccolissima: se anche così ne escono trenta, è il telefono che risparmia batteria
    if (!attivo || fermo()) { if (st.giu) { tardi = giu(tardi, f > 26 && f < 34 && o.cpu < .014); if (tardi > 2) o.lim = 30; } salta = 3; prova = null; zero(); return; } if (salta > 0) { salta--; return; }
    if (o.meta && tempo > riprova[q]) { o.meta = trenta[q] = 0; o.lim = 60; salta = 1; prova = null; zero(); return; } if (o.lim < 60 && f > o.lim * 1.2) { o.lim = 60; prova = null; zero(); return; } const L = o.lim; // il risparmio energetico è finito
    if (sblocca[q] && tempo > sblocca[q]) { sblocca[q] = 0; tetto[q] = cima[q]; }
    if (prova) { const p = prova; p.max = Math.max(p.max, f); if (p.max < L * .94 && ++p.k < 2) return; prova = null;
      if (p.su) { if (p.max >= L * .93) { salito[q] = tempo; if (!svelto[q]) salva(); return; } // si tiene
        chiude(q, st.gr); if (st.gr + 1 < p.da) { va(st.gr + 1, 'no'); prova = { ...p, max: 0, k: 0 }; } else { svelto[q] = 0; va(p.da, 'no'); } return; }
      if (p.max >= L * .93) { svelto[q] = 1; return; } if (p.max >= p.f * 1.12) { brutto[q] = st.gr; return; } // è servito, del tutto o in parte
      if (p.volte < 2 && st.gr < ULT) { brutto[q] = st.gr; va(st.gr + 3, 'giù'); prova = { ...p, volte: 2, max: 0, k: 0 }; return; }
      va(p.da, 'non era il disegno'); if (p.max > 26 && p.max < 34) o.lim = 30; else if (++inutili > 1) { inutili = 0; o.lim = Math.min(60, Math.max(30, p.max * .97)); /* lo schermo va a un passo suo, regolare: va bene così */ } else salta = 40; return; }
    grave = giu(grave, f < L * .62); male = giu(male, f < L * .85); quasi = giu(quasi, f < L * .95); bene = f > L * .95 ? bene + 1 : 0;
    if (st.gr < ULT) { if (grave >= 3 || male >= 4) return scendi(giusto(Math.min(.95, f / L)), f, q); if (quasi >= 7) return scendi(st.gr + 1, f, q); } else if (L === 60 && f < 47 && (grave >= 3 || male >= 4)) return aTrenta(f, q);
    if (L < 60) return; if (st.gr <= tetto[q]) { if (svelto[q] && bene > 5) { svelto[q] = 0; salva(); } return; }
    if (bene >= (svelto[q] ? 3 : 6)) { const da = st.gr, i = Math.max(tetto[q], svelto[q] && brutto[q] >= 0 && brutto[q] + 1 < da ? brutto[q] + 1 : da - 1); va(i, 'su'); prova = { da, f, su: 1, max: 0, k: 0 }; }
  }
  return o;
}
