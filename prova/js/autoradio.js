// La musica in macchina: un tasto solo, acceso o spento. I pezzi si danno il cambio da soli, e in memoria ne resta sempre uno.
import { disco, durata } from './bilbosuono.js';
import { S, save } from './save.js';
import { mood } from './audio.js';
import { IC } from './ui.js';
const PEZZI = ['viaggio', 'bilbo']; let n = 0;
export function autoradio() {
  const b = document.querySelector('#bmusica'), r = {}; disco(r, () => PEZZI[n % PEZZI.length], .74); let dentro = 0, suona = 0, cambio = 0;
  const via = () => { suona = 1; r.suona(); cambio = setTimeout(() => { ferma(); n++; cambio = setTimeout(() => dentro && S.auto?.mus && via(), 700); }, durata * 3000); }, ferma = () => { clearTimeout(cambio); if (suona) { suona = 0; r.ferma(); } };
  const mostra = () => { const su = !!S.auto?.mus; b.classList.toggle('su', su); b.setAttribute('aria-label', su ? 'Spegni la musica' : 'Accendi la musica'); };
  b.innerHTML = IC.nota; b.onclick = () => { if (!S.auto) return; S.auto.mus = S.auto.mus ? 0 : 1; save(); mostra(); ferma(); if (S.auto.mus) via(); else n++; };
  return { sali() { dentro = 1; mostra(); if (S.auto?.mus && !mood.brano) via(); }, scendi() { dentro = 0; if (suona) n++; ferma(); } };
}
