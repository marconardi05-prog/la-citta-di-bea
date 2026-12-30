// Le lettere: quelle scritte in noi.js e quelle spedite da dentro il gioco. Ognuna arriva il giorno che decide chi la scrive.
import { S, save, today, cloud } from './save.js';
import { NOI } from './noi.js';
import { IC, el } from './ui.js';
import { sfx, seq, note } from './audio.js';
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const data = g => { const [a, m, d] = String(g).split('-').map(Number); return d && MESI[m - 1] ? `${d} ${MESI[m - 1]}${a !== new Date().getFullYear() ? ' ' + a : ''}` : ''; };
let mio = null, D = [], stato = 'attesa', G = null; // D: le lettere spedite dal gioco
const base = () => (NOI.lettere || []).map((l, i) => ({ id: 'n' + i + (l.giorno || ''), g: l.giorno || '2000-01-01', t: l.titolo || 'Una lettera', x: l.testo || '', f: l.firma || NOI.lui || '' }));
export const tutteLettere = () => [...base(), ...D].filter(l => l.g <= today() || l.da && l.da === mio).sort((a, b) => a.g < b.g ? 1 : a.g > b.g ? -1 : (b.ts || 0) - (a.ts || 0));
const letta = l => S.read.includes(l.id) || l.da && l.da === mio;
export const nuove = () => tutteLettere().filter(l => !letta(l) && l.g <= today());
export const puoScrivere = () => !!cloud.db && stato === 'ok';
const segnala = () => { const n = nuove().length, b = document.querySelector('#bmenu'); if (b) { let p = b.querySelector('.pallino'); if (!p) { p = el('i', 'pallino'); b.append(p); } p.style.display = n ? 'block' : 'none'; } G?.cassetta?.(n); };
// si ascolta la cassetta condivisa: se una lettera arriva mentre si gioca, la porta la tartarughina
async function ascolta(g) {
  await cloud.ready; if (!cloud.db) { stato = 'no'; return; } mio = cloud.me; let prima = true; const ok = async () => { try { const c = await cloud.user?.can?.('data.write'); return c !== false; } catch { return true; } }; stato = await ok() ? 'ok' : 'leggi';
  try { cloud.db.collection('posta').onSnapshot(s => { const v = new Set(D.map(l => l.id)); D = s.docs.map(d => { const o = d.data() || {}; return { id: 'p' + d.id, k: d.id, g: String(o.g || '').slice(0, 10), t: String(o.t || 'Una lettera').slice(0, 120), x: String(o.x || '').slice(0, 20000), f: String(o.f || '').slice(0, 60), da: o.da, ts: +o.ts || 0 }; }); const N = nuove().filter(l => !v.has(l.id)); segnala(); if (!prima && N.length && !g.modal) { sfx.star(); g.say('pet', 'C’è posta per te! L’ho appena vista scivolare nella cassetta.', 5200); g.ui.toast('È arrivata una lettera', 'nota', 3600); } prima = false; }, () => { stato = 'no'; }); } catch { stato = 'no'; }
}
// la busta si apre, il foglio sale
export function apriLettera(g, l, dopo) {
  const w = el('div', 'velo lett'), b = el('button', 'busta', '<i class="lembo"></i><i class="foglietto"></i><i class="tasca"></i><i class="sigillo"></i>'); b.setAttribute('aria-label', 'Apri la lettera'); b.querySelector('.sigillo').innerHTML = IC.cuore; const s = el('p', 'suglia', l.t); w.append(b, s); document.querySelector('#pannelli').append(w); g.modal++; requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('on'))); sfx.pop(); let fatto = 0;
  const via = () => { if (w.via) return; w.via = 1; w.classList.remove('on'); setTimeout(() => { w.remove(); g.modal = Math.max(0, g.modal - 1); dopo?.(); }, 220); }; const apri = () => { if (fatto) return; fatto = 1; w.classList.add('aperta'); sfx.petal?.(); seq([72, 76, 79, 84], .11, .13); if (!S.read.includes(l.id)) { S.read.push(l.id); save(true); segnala(); g.hero.joy = 2; g.pet.joy = 2; g.emit('lettera', l.id); }
    setTimeout(() => { const f = el('section', 'cartal', '<small></small><h2></h2><p></p><em></em>'); f.querySelector('small').textContent = data(l.g); f.querySelector('h2').textContent = l.t; f.querySelector('p').textContent = l.x; f.querySelector('em').textContent = l.f || ''; const c = el('button', 'tondo', IC.chiudi, () => { sfx.pop(); via(); }); c.setAttribute('aria-label', 'Chiudi la lettera'); b.remove(); s.remove(); w.append(f, c); requestAnimationFrame(() => f.classList.add('su')); }, 980); }; b.addEventListener('click', apri); w.addEventListener('click', e => { if (e.target === w) fatto ? via() : apri(); });
}
// il tavolino della posta: le buste ricevute e, per chi può, carta e penna
export function posta(g, corpo, ridai) {
  const L = tutteLettere(), b = el('div', 'posta'); if (!L.length) { const v = el('div', 'vuoto', '<div class="cassv"></div><p>La cassetta è ancora vuota.<br>Quando arriva una lettera, la tartarughina se ne accorge subito.</p>'); b.append(v); }
  const gr = el('div', 'buste'); for (const l of L) { const fut = l.g > today(), q = el('button', 'bustina' + (letta(l) ? '' : ' nuova') + (fut ? ' futura' : ''), '<i></i><span><b></b><small></small></span>', () => { sfx.pop(); apriLettera(g, l, ridai); }); q.querySelector('i').innerHTML = IC.cuore; q.querySelector('b').textContent = l.t; q.querySelector('small').textContent = l.da && l.da === mio ? fut ? 'Spedita: arriva il ' + data(l.g) : 'Spedita da te' : data(l.g); gr.append(q); } b.append(gr);
  if (puoScrivere()) b.append(el('button', 'bt', 'Scrivi una lettera', () => { sfx.pop(); scrivi(g, ridai); })); corpo.append(b); return b;
}
function scrivi(g, dopo) {
  const f = el('form', 'scrivi', '<label>Come comincia<input name="t" maxlength="80" placeholder="Il titolo sulla busta" required></label><label>La lettera<textarea name="x" maxlength="12000" placeholder="Scrivi qui. Andando a capo si va a capo anche sul foglio." required></textarea></label><div class="due"><label>Firma<input name="f" maxlength="50" placeholder="Come vuoi firmare"></label><label>Quando arriva<input name="g" type="date" required></label></div><p class="nota"></p><button class="bt">Imbusta e spedisci</button>'); f.g.value = today(); f.g.min = today(); f.f.value = S.firma || ''; const n = f.querySelector('.nota'); n.textContent = 'La vedranno le persone con cui è condiviso il gioco, dal giorno che scegli.'; const P = g.ui.panel('Carta e penna', f, { cls: 'fermo' });
  f.addEventListener('submit', async e => { e.preventDefault(); const b = f.querySelector('.bt'); if (b.disabled) return; b.disabled = true; n.textContent = 'La affranco…'; S.firma = f.f.value.trim(); try { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await cloud.db.doc('posta/' + id).set({ t: f.t.value.trim(), x: f.x.value, f: S.firma, g: f.g.value || today(), da: mio, ts: Date.now() }); save(); sfx.ok(); P.off(); g.ui.toast(f.g.value > today() ? 'Spedita! Arriva il ' + data(f.g.value) : 'Spedita! È già nella cassetta', 'cuore', 3400); setTimeout(() => dopo?.(), 250); } catch { b.disabled = false; n.textContent = 'La busta non è partita: controlla la connessione e riprova.'; } });
}
export function setup(g) { G = g; g.posta = { tutte: tutteLettere, nuove, apri: l => apriLettera(g, l) }; segnala(); ascolta(g); }
