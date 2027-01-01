// La scatola nera: segna a che punto siamo. Se il telefono chiude il gioco di colpo (di solito perché finisce la memoria), la volta dopo si riparte più leggeri invece di ricascarci.
// Una caduta vera si riconosce perché il telefono riapre subito la pagina da solo; se invece è passato del tempo, di solito è chi gioca che ha chiuso l'app: conta solo se succede due volte di fila.
const K = globalThis.document?.documentElement?.dataset?.demo != null ? 'bea-prova-scatola' : 'bea-scatola', SUBITO = { apre: 30000, gioca: 20000 }, leggi = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
const V = document.documentElement.dataset.v || 'claude';
const GEN = 5; // da far crescere quando il gioco dimagrisce: allora tutti riprovano con la grafica piena
let ora = null, orologio = 0;
const scrivi = () => { ora.t = Date.now(); try { localStorage.setItem(K, JSON.stringify(ora)); } catch { /* pazienza */ } };
export const guardia = {
  liv: 0, // 0 come sempre, 1 più leggera, 2 leggerissima
  n: 0, // quante volte di fila è caduta mentre si apriva
  // da chiamare all'inizio: dice se l'ultima volta è finita male
  apri() {
    const p = leggi(), giu = !!p.f && !p.ok, vera = giu && (p.ferma || Date.now() - (p.t || 0) < (SUBITO[p.f] || 0)), forse = giu && !vera ? (p.forse || 0) + 1 : 0, cala = vera || forse > 1, st = (p.st || []).slice(-5), pari = p.g === GEN; let liv = pari ? p.liv || 0 : 0, alto = pari ? p.alto || 0 : 0;
    if (giu) st.push([p.v, p.f, p.dove || '', p.q || '', p.t || 0, vera ? 1 : 0, Math.round(p.dur || 0), p.info || '', (p.fatti || []).join(' · ')]);
    // se cade mentre si apre si passa subito alla più leggera: il telefono riprova da solo una volta, poi si arrende
    if (cala && pari) { alto = Math.max(alto, Math.min(2, liv + 1)); liv = p.f === 'apre' && !/^alta/.test(p.q || '') ? 2 : Math.min(2, liv + 1); }
    // ha appena scelto un'altra grafica e non è partita: si rimette quella di prima, e questa caduta non conta
    const prova = p.prova && (p.prova.k || 0) < 45 ? p.prova : null; this.torna = prova && giu && prova.da !== prova.a ? prova.da : ''; this.tolta = prova?.a; this.rientra = vera && !this.torna && p.f === 'gioca'; /* stava giocando: si torna dritti nel gioco, senza la copertina da toccare */ if (this.torna) liv = alto = 0;
    // una partita lunga e finita bene: si risale di un gradino, ma mai fino a quello da cui si è caduti
    else if (liv > alto && p.ok && p.f === 'gioca' && p.dur > 60) liv--;
    this.liv = liv; this.n = vera && !this.torna && p.f === 'apre' ? (p.n || 0) + 1 : 0;
    ora = { v: V, g: GEN, f: 'apre', dove: '', q: '', ok: 0, liv, alto, n: this.n, forse: cala ? 0 : forse, dur: 0, st, ...(prova && !this.torna ? { prova } : {}) }; scrivi();
    const bene = b => { if (!ora || ora.ferma) return; ora.ok = b ? 1 : 0; scrivi(); };
    addEventListener('pagehide', () => bene(1)); addEventListener('pageshow', e => e.persisted && bene(0)); document.addEventListener('visibilitychange', () => bene(document.hidden)); if (document.hidden) bene(1); return this;
  },
  // a che punto siamo: passo del caricamento o posto della città
  passo(dove, q) { if (!ora) return; ora.dove = String(dove).slice(0, 40); if (q) ora.q = q; scrivi(); },
  // le ultime cose successe, con il minuto di gioco: se il gioco si chiude si sa che cosa stava facendo
  segna(t) { if (!ora) return; const L = ora.fatti ||= [], q = Math.round(ora.dur) + 's ' + String(t).slice(0, 60); if (L.at(-1)?.replace(/^\d+s /, '') === String(t).slice(0, 60)) return; L.push(q); if (L.length > 8) L.shift(); scrivi(); },
  // si gioca: ogni pochi secondi un segno di vita, con il posto dove siamo
  gioca(dove, info) { if (!ora) return; ora.f = 'gioca'; ora.dove = 'città'; scrivi(); clearInterval(orologio); let k = 0; orologio = setInterval(() => { if (document.hidden || ora.ferma) return; ora.dur += 1.5; if (ora.prova && (ora.prova.k = ora.dur) >= 45) { delete ora.prova; scrivi(); } const d = String(dove() || 'città').slice(0, 40), cambia = d !== ora.dove; if (cambia || ++k > 3) { k = 0; ora.dove = d; try { if (info) ora.info = String(info()).slice(0, 120); } catch { /* pazienza */ } if (cambia) this.segna(d); scrivi(); } }, 1500); },
  // la scheda grafica si è arresa: conta come una caduta, anche se poi la pagina si chiude per bene
  caduta(dove, perche) { if (!ora) return; if (perche) this.segna(perche); ora.dove = dove; ora.ok = 0; ora.ferma = 1; scrivi(); },
  // da qui in poi, se il gioco si chiude, lo abbiamo voluto noi
  pace() { if (!ora) return; ora.ok = 1; ora.ferma = 1; scrivi(); clearInterval(orologio); },
  // chi sceglie da sé la qualità riparte da zero
  azzera() { if (!ora) return; ora.liv = ora.alto = this.liv = 0; scrivi(); },
  // riaprire il gioco: prima si restituisce la memoria della scheda grafica, se no per un momento il telefono si trova con due città aperte insieme e chiude tutto
  async riapri(r, da, a) {
    if (this.chiude) return; this.chiude = 1; if (ora) { if (da && a && da !== a) ora.prova = { da, a, k: 0 }; ora.ok = 1; scrivi(); }
    const v = document.createElement('div'); v.className = 'riapro'; v.textContent = 'Un attimo, riapro la città'; document.body.append(v); await new Promise(f => setTimeout(f, 260));
    try { r.setAnimationLoop?.(null); r.renderLists?.dispose(); const c = r.domElement; r.dispose(); r.forceContextLoss(); c.width = c.height = 1; c.remove(); } catch (e) { console.warn(e); } window.G = null;
    await new Promise(f => setTimeout(f, 700)); location.reload();
  },
  get storia() { return ora?.st || []; },
};
