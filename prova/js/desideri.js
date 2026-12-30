// Tre cose al giorno, scelte dalla tartarughina fra quelle che si possono fare davvero: 10 stelline l'una, e un premio se si fanno tutte.
import { rng } from './core.js';
import { S, save, today } from './save.js';
import { sfx, seq } from './audio.js';
import { IC, el } from './ui.js';
import { aperto, OGGI } from './crescendo.js';
import { unVicino } from './attivita.js';
import { richiesta, nomeR, doveR, perChi, siVende, chiede } from './banchetto.js';
const TUTTI = [
  { k: 'richiesta', a: () => 0, t: 'Accontentare chi cerca qualcosa', d: 'Poi vai da Matteo, in piazza.', ic: 'cuore', n: 1 }, /* sempre la prima: che cosa e per chi lo dice la richiesta di quel giorno */
  { k: 'libro', t: 'Leggere un libro insieme', d: 'In Libreria, o dove vedi dei libri.', ic: 'libro', n: 1 },
  { k: 'merenda', t: 'Due merende con la tartarughina', d: 'Tocca la faccina in alto a destra.', ic: 'gnam', n: 2 },
  { k: 'innaffia', a: () => unVicino() || (S.n.piante || 0) > 0, t: 'Innaffiare tre piante', d: 'In casa tua o dai vicini.', ic: 'goccia', n: 3 },
  { k: 'siede', t: 'Sedersi a guardare il mondo', d: 'Su una panchina.', ic: 'panca', n: 1 },
  { k: 'gioco', t: 'Giocare in due botteghe', d: 'In Via Monte Napoleone.', ic: 'borsa', n: 2 },
  { k: 'sfida', t: 'Finire due sfide', d: 'Da chi ha una stella sopra la porta.', ic: 'stella', n: 2 },
  { k: 'sfida', x: 1, t: 'Finire tre sfide', d: 'Da chi ha una stella sopra la porta.', ic: 'stella', n: 3 },
  { k: 'tristelle', t: 'Prendere tre stelle in un gioco', d: 'Va bene uno qualsiasi.', ic: 'stella', n: 1 },
  { k: 'dormi', t: 'Fare un sogno', d: 'Nel tuo letto.', ic: 'letto', n: 1 },
  { k: 'carezze', t: 'Coccolare la tartarughina', d: 'Tocca la faccina in alto a destra e accarezzala.', ic: 'cuore', n: 1 },
  { k: 'apri', a: () => Object.keys(S.ap || {}).length > 0, t: 'Aprire un posto nuovo', d: 'Un nastro, una porta o una magia.', ic: 'lucchetto', n: 1 },
  { k: 'posa', t: 'Spostare tre cose in casa', d: 'Con «Arreda».', ic: 'scatola', n: 3 },
  { k: 'stanza', t: 'Entrare in tre posti diversi', d: 'Botteghe o case.', ic: 'porta', n: 3, set: 1 },
  { k: 'cucina', t: 'Cucinare un piatto', d: 'Al fornello, in casa tua.', ic: 'gnam', n: 1 },
  { k: 'bagno', t: 'Un bagnetto con le bolle', d: 'Tocca la faccina in alto a destra.', ic: 'goccia', n: 1 },
  { k: 'palleggi', a: () => (S.n.trucchi || 0) > 2, t: 'Otto palleggi di fila', d: 'Tocca la faccina e scegli «Palleggi».', ic: 'palla', n: 1, se: v => v >= 8 },
  { k: 'boing', t: 'Sei salti sui funghi', d: 'Quelli rossi a pois, in giro per la città.', ic: 'salto', n: 6 },
  { k: 'nanna', t: 'Un pisolino della tartarughina', d: 'Tocca la faccina in alto a destra.', ic: 'letto', n: 1 },
  { k: 'compra', t: 'Comprare qualcosa in un negozio', d: 'Da mangiare, da indossare o per la casa.', ic: 'borsa', n: 1 },
  { k: 'trucco', t: 'Tre trucchi della tartarughina', d: 'Tocca la faccina in alto a destra.', ic: 'stella', n: 3 },
  { k: 'vende', t: 'Vendere due cose', d: 'Alla tua bancarella, con Matteo.', ic: 'zaino', n: 2 },
  { k: 'nascosta', a: unVicino, t: 'Trovare una stellina nascosta', d: 'Ce n’è una in casa di ogni vicino.', ic: 'stella', n: 1 },
  { k: 'regala', a: unVicino, t: 'Fare un regalo a un vicino', d: 'Una cosa buona dal tuo zainetto.', ic: 'dono', n: 1 },
  { k: 'foto', a: 'museo', t: 'Guardare tre quadri al museo', d: 'Sotto la piramide.', ic: 'foto', n: 3 },
  { k: 'giostra', a: 'giostra', t: 'Un giro sulla giostra', d: 'Accanto alla Senna.', ic: 'giostra', n: 1 },
  { k: 'ruota', a: 'ruota', t: 'Salire sulla ruota panoramica', d: 'Accanto alla Senna.', ic: 'ruotona', n: 1 },
  { k: 'kart', a: 'kart', t: 'Un giro sui kart', d: 'Al Kartodromo.', ic: 'kart', n: 1 }, { k: 'sci', a: 'monte', t: 'Una discesa con gli sci', d: 'Sul Monte Faloria, dietro la chiesa.', ic: 'scia', n: 1 },
  { k: 'chianti', a: 'chianti', t: 'Una serata ai tavoli', d: 'Aiuta Anna Rita, Al Chianti.', ic: 'gnam', n: 1 },
  { k: 'slurp', a: 'slurp', t: 'Un turno dietro il bancone', d: 'Aiuta Cannella, da Slurp.', ic: 'tazza', n: 1 },
  { k: 'slurpato', a: 'slurp', t: 'Qualcosa di caldo in mano', d: 'Da Slurp.', ic: 'tazza', n: 1 },
  { k: 'marsh', a: 'slurp', t: 'Un marshmallow dorato', d: 'Al falò di Slurp.', ic: 'fuoco', n: 1 },
  { k: 'gondola', a: 'chianti', t: 'Farsi cantare una canzone in gondola', d: 'Davanti al ristorante Al Chianti.', ic: 'barca', n: 1 },
  { k: 'scivolo', a: 'isola', t: 'Lo scivolo di cioccolato', d: 'Oltre il ponte di cialda.', ic: 'scivolo', n: 1 },
];
const vale = w => !w.a || (typeof w.a === 'function' ? w.a() : aperto(w.a)), chiave = w => w.k + (w.x || '');
export function oggi() {
  const o = S.wish ||= {}; if (o.d !== today() || !o.l || o.l.some(w => !TUTTI.some(t => chiave(t) === w.k))) {
    const q = rng([...today()].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 11)), prima = (o.l || []).map(w => w.k), P = TUTTI.filter(w => vale(w) && !prima.includes(chiave(w))), L = []; const R = richiesta(); if (R) L.push(TUTTI[0]); while (L.length < 3 && P.length) { const w = P.splice(q() * P.length | 0, 1)[0]; if (!L.some(l => l.k === w.k)) L.push(w); }
    if (o.fin && o.d) { if ((new Date(today()) - new Date(o.d)) / 864e5 > 1.5) S.streak = 0; } else if (o.d) S.streak = 0; o.d = today(); o.l = L.map(w => ({ k: chiave(w), v: 0, u: [] })); if (R) { o.l[0].t = `${nomeR(R)} ${perChi(R)}`; o.l[0].q = R.n; } o.fin = 0; save();
  } return o.l.map(w => { const q = { ...TUTTI.find(t => chiave(t) === w.k), w }; if (w.t) { q.t = w.t; const R = !w.v && richiesta(); if (R && R.n === w.q) q.d = (S.merce || []).some(m => siVende(m) && chiede(m)) ? 'Ce l’hai già: vai da Matteo, in piazza.' : doveR(R) + ' Poi vai da Matteo, in piazza.'; } return q; });
}
export const fatti = () => oggi().filter(o => o.w.v >= o.n).length;
export function setup(g) {
  oggi(); g.desideri = { oggi, fatti }; g.on2((k, v) => {
    if (k === 'gioco') { if (v.stelle >= 3) g.emit('tristelle', v.id); }
    const o = oggi().find(o => o.k === k); if (!o || o.w.v >= o.n || o.se && !o.se(v)) return; if (o.set) { const id = String(v); if (o.w.u.includes(id)) return; o.w.u.push(id); } o.w.v++; save(); if (o.w.v < o.n) { if (o.n > 1) setTimeout(() => g.ui.toast(`Oggi: ${o.w.v} di ${o.n}`, o.ic, 1800), 700); return; }
    setTimeout(() => { sfx.star(); g.pet.joy = 2; g.gain(OGGI[0]); g.ui.toast('Fatto: ' + (o.w.t || o.t.toLowerCase()), 'cuore', 3400); g.emit('desiderio', k); const w = S.wish; if (fatti() === 3 && !w.fin) { w.fin = 1; S.streak = (S.streak || 0) + 1; S.n.giornate = (S.n.giornate || 0) + 1; save(true); setTimeout(() => regalo(g), 1800); } else save(); }, 900);
  });
}
const REGALI = ['macaronV', 'tortina', 'fragola', 'crepe', 'cioccolatino', 'macaron'];
function regalo(g) { const f = REGALI[(S.n.giornate || 0) % REGALI.length], k = Math.min(7, S.streak), pr = OGGI[1] + (k - 1) * 2; g.gain(pr, g.p.x, g.p.y + 1, g.p.z); S.food[f] = (S.food[f] || 0) + 1; save(); sfx.win(); seq([72, 76, 79, 84, 88, 91], .1, .2); g.hero.joy = 3; g.pet.joy = 3; g.ui.big('Tre su tre!', `${pr} stelline e una merenda${S.streak > 1 ? ` · ${S.streak} giorni di fila` : ''}`, 3600); }
// le tre righe, da mettere nel menu e a casa
export function righe(premio) { const b = el('div', 'des3'); for (const o of oggi()) { const si = o.w.v >= o.n, r = el('div', 'desi' + (si ? ' si' : '') + (o.k === 'richiesta' ? ' rich' : ''), `<i>${IC[si ? 'ok' : o.ic]}</i><p><b></b><small></small></p><em></em>`); r.querySelector('b').textContent = o.t; r.querySelector('small').textContent = si ? 'Fatto' : o.d; r.querySelector('em').textContent = si ? '' : o.n > 1 ? `${o.w.v}/${o.n}` : ''; if (premio && !si) r.append(el('u', '', `+${OGGI[0]} ${IC.stella}`)); b.append(r); } return b; }
