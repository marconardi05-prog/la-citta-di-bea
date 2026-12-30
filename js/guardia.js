// La scatola nera: segna a che punto siamo. Se il telefono chiude il gioco di colpo (di solito perché finisce la memoria), la volta dopo si riparte più leggeri invece di ricascarci.
// Una caduta vera si riconosce perché il telefono riapre subito la pagina da solo; se invece è passato del tempo, di solito è chi gioca che ha chiuso l'app: conta solo se succede due volte di fila.
const K = globalThis.document?.documentElement?.dataset?.demo != null ? 'bea-prova-scatola' : 'bea-scatola', SUBITO = { apre: 30000, gioca: 20000 }, leggi = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
const V = document.documentElement.dataset.v || 'claude';
const GEN = 2; // da far crescere quando il gioco dimagrisce: allora tutti riprovano con la grafica piena
let ora = null, orologio = 0;
const scrivi = () => { ora.t = Date.now(); try { localStorage.setItem(K, JSON.stringify(ora)); } catch { /* pazienza */ } };
export const guardia = {
  liv: 0, // 0 come sempre, 1 più leggera, 2 leggerissima
  n: 0, // quante volte di fila è caduta mentre si apriva
  // da chiamare all'inizio: dice se l'ultima volta è finita male
  apri() {
    const p = leggi(), giu = !!p.f && !p.ok, vera = giu && (p.ferma || Date.now() - (p.t || 0) < (SUBITO[p.f] || 0)), forse = giu && !vera ? (p.forse || 0) + 1 : 0, cala = vera || forse > 1, st = (p.st || []).slice(-5), pari = p.g === GEN; let liv = pari ? p.liv || 0 : 0, alto = pari ? p.alto || 0 : 0;
    if (giu) st.push([p.v, p.f, p.dove || '', p.q || '', p.t || 0, vera ? 1 : 0]);
    // se cade mentre si apre si passa subito alla più leggera: il telefono riprova da solo una volta, poi si arrende
    if (cala && pari) { alto = Math.max(alto, Math.min(2, liv + 1)); liv = p.f === 'apre' ? 2 : Math.min(2, liv + 1); }
    // una partita lunga e finita bene: si risale di un gradino, ma mai fino a quello da cui si è caduti
    else if (liv > alto && p.ok && p.f === 'gioca' && p.dur > 60) liv--;
    this.liv = liv; this.n = vera && p.f === 'apre' ? (p.n || 0) + 1 : 0;
    ora = { v: V, g: GEN, f: 'apre', dove: '', q: '', ok: 0, liv, alto, n: this.n, forse: cala ? 0 : forse, dur: 0, st }; scrivi();
    const bene = b => { if (!ora || ora.ferma) return; ora.ok = b ? 1 : 0; scrivi(); };
    addEventListener('pagehide', () => bene(1)); addEventListener('pageshow', e => e.persisted && bene(0)); document.addEventListener('visibilitychange', () => bene(document.hidden)); if (document.hidden) bene(1); return this;
  },
  // a che punto siamo: passo del caricamento o posto della città
  passo(dove, q) { if (!ora) return; ora.dove = String(dove).slice(0, 40); if (q) ora.q = q; scrivi(); },
  // si gioca: ogni pochi secondi un segno di vita, con il posto dove siamo
  gioca(dove) { if (!ora) return; ora.f = 'gioca'; ora.dove = 'città'; scrivi(); clearInterval(orologio); let k = 0; orologio = setInterval(() => { if (document.hidden || ora.ferma) return; ora.dur += 1.5; const d = String(dove() || 'città').slice(0, 40); if (d !== ora.dove || ++k > 3) { k = 0; ora.dove = d; scrivi(); } }, 1500); },
  // la scheda grafica si è arresa: conta come una caduta, anche se poi la pagina si chiude per bene
  caduta(dove) { if (!ora) return; ora.dove = dove; ora.ok = 0; ora.ferma = 1; scrivi(); },
  // chi sceglie da sé la qualità riparte da zero
  azzera() { if (!ora) return; ora.liv = ora.alto = this.liv = 0; scrivi(); },
  get storia() { return ora?.st || []; },
};
