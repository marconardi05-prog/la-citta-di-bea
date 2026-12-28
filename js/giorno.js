// Il saluto di ogni giorno: si apre il quaderno, con la missione, le tre cose di oggi e le stelle. Niente regali: le stelline si guadagnano.
import { S, save, today } from './save.js';
import { sfx, seq } from './audio.js';
import { fatti } from './desideri.js';
import { NOI } from './noi.js';
const FRASI = ['Eccoti! Ho già scelto le tre cose di oggi.', 'Stanotte ho contato le stelle. Una era sicuramente tua.', 'Ho sognato che la casa era cresciuta. Cominciamo?', 'Mi sono lucidata il guscio per l’occasione.', 'Le finestre dei vicini erano già accese. Aspettavano te.', 'Oggi la Senna luccica più del solito. Ci hai messo mano tu?', 'Ho messo in ordine le nuvole. Una è venuta a forma di cuore.', 'Sai qual è la parte che preferisco del giorno? Questa.', 'Ho una fame che mangerei un lampione. Uno piccolo.', 'In piazza profuma già di pane. Io lo dico e basta.', 'I gattini chiedono se passi a salutarli.', 'Oggi mi sento veloce. Diciamo: meno lenta.', 'Zia Michetta ha chiesto di te. E anche di me, ma soprattutto di te.'];
const FESTE = { '12-25': ['Buon Natale', 'Il regalo più bello è che sei qui. Dopo guarda in su!'], '12-31': ['Buon ultimo dell’anno', 'Stasera si fa festa. Dopo guarda in su: è una prova!'], '01-01': ['Buon anno', 'Il primo giorno dell’anno, e lo passi con me. Dopo guarda in su!'], '02-14': ['Buon San Valentino', 'Oggi in città si parla solo di una cosa. Dopo guarda in su!'] };
export function setup(g) {
  const o = S.gg ||= { d: '', n: 0 }; let t = 0, ok = 0, aperto = 0;
  // chi comincia oggi ha già tanto da scoprire: il primo saluto arriva il giorno dopo
  if (!o.d) { o.d = today(); o.n = 1; S.days = 1; save(); }
  function saluto() {
    const n = o.n, h = new Date().getHours(), f = FESTE[today().slice(5)], ora = h < 5 ? 'Ancora sveglia' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera'; o.d = today(); o.n++; S.days = o.n; save(true); aperto = 1; seq([67, 72, 76, 79], .11, .12); g.hero.joy = 2; g.pet.joy = 2;
    g.quaderno({ titolo: `${f ? f[0] : ora}, ${NOI.lei}!`, frase: f ? f[1] : FRASI[n % FRASI.length], poi: () => { aperto = 0; if (f && !g.inside) setTimeout(() => g.magie?.usa?.('fuochi'), 500); } });
  }
  // si guarda ogni secondo: sul telefono il gioco resta in memoria anche di notte, e il giorno cambia senza riaprirlo
  g.ups.push(dt => { if ((t += dt) < .8) return; t = 0; if (aperto || o.d === today() || g.missioni?.preso || !S.sto?.ap) return; ok = g.libera?.() ? ok + 1 : 0; if (ok > 1) { ok = 0; saluto(); } });
  g.giorno = { saluto, fatti };
}
