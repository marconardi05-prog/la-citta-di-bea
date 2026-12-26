// Il saluto di ogni giorno: sette caselle, una per ogni giorno in cui si torna (saltarne uno non fa perdere niente), i tre desideri e quanto manca al prossimo pacco.
import { S, save, today } from './save.js';
import { sfx, seq } from './audio.js';
import { IC, FACES, el } from './ui.js';
import { MERCE, figurina } from './compra.js';
import { righe, fatti } from './desideri.js';
import { NOI } from './noi.js';
const CASE = [{ s: 10 }, { c: 'macaron', q: 2 }, { s: 15 }, { c: 'tortina', q: 2 }, { s: 20 }, { c: 'crepe', q: 2 }, { s: 60 }];
const FRASI = ['Ogni giorno che torni ti metto da parte una cosa. Se ne salti uno, la casella ti aspetta.', 'Eccoti! Ho già scelto i tre desideri di oggi.', 'Stanotte ho contato le stelle. Una era sicuramente tua.', 'Ho sognato che vincevamo ai kart. Facciamo che è vero?', 'Sul Monte Faloria stanotte ha nevicato: la pista è tutta nuova.', 'Mi sono lucidata il guscio per l’occasione.', 'Sette caselle: questa è la più grande di tutte. Aprila!', 'Le finestre dei vicini erano già accese. Aspettavano te.', 'Oggi la Senna luccica più del solito. Ci hai messo mano tu?', 'Ho messo in ordine le nuvole. Una è venuta a forma di cuore.', 'Sai qual è la parte che preferisco del giorno? Questa.', 'Ho una fame che mangerei un lampione. Uno piccolo.', 'I gattini chiedono se passi a salutarli.'];
const FESTE = { '12-25': ['Buon Natale', 'Il regalo più bello è che sei qui. Dopo guarda in su!'], '12-31': ['Buon ultimo dell’anno', 'Stasera si fa festa. Dopo guarda in su: è una prova!'], '01-01': ['Buon anno', 'Il primo giorno dell’anno, e lo passi con me. Dopo guarda in su!'], '02-14': ['Buon San Valentino', 'Oggi in città si parla solo di una cosa. Dopo guarda in su!'] };
export const casella = n => { const c = CASE[n % 7], w = Math.min(4, n / 7 | 0); return c.s ? { s: Math.round(c.s * (1 + w * .25) / 5) * 5 } : c; };
export function setup(g) {
  const ui = g.ui, o = S.gg ||= { d: '', n: 0 }; let t = 0, ok = 0, aperto = null;
  // chi comincia oggi ha già tanto da scoprire: il primo saluto arriva il giorno dopo
  if (!o.d && !S.tot && !S.hearts.slice(1).some(Boolean)) { o.d = today(); save(); }
  function saluto() {
    const n = o.n, i = n % 7, c = casella(n), h = new Date().getHours(), f = FESTE[today().slice(5)], V = g.livelli, B = el('div', 'gio'); let dato = 0;
    const testa = el('p', 'gsa', `<i>${FACES.pet}</i><span></span>`); testa.querySelector('span').textContent = f ? f[1] : FRASI[n % FRASI.length];
    const R = el('div', 'gset'); let mia; for (let k = 0; k < 7; k++) { const q = casella(n - i + k), b = el(k === i ? 'button' : 'div', 'gca' + (k < i ? ' fatta' : k === i ? ' oggi' : ' poi') + (k === 6 ? ' gra' : ''), `<small><u>Giorno </u>${n - i + k + 1}</small><span>${k < i ? IC.ok : k === 6 ? IC.dono : q.s ? IC.stella : IC.gnam}</span><b>${q.s ? '+' + q.s : '× ' + q.q}</b>`); if (k >= i && q.c) setTimeout(() => { if (b.isConnected) { const e = b.querySelector('span'); e.textContent = ''; e.append(figurina(g, MERCE.flat().find(a => a.t === 'cibo' && a.k === q.c))); } }, 160 + k * 40); if (k === i) { mia = b; b.setAttribute('aria-label', 'Apri la casella di oggi'); } R.append(b); }
    const dai = () => { if (dato) return; dato = 1; o.d = today(); o.n++; S.days = o.n; if (c.c) S.food[c.c] = (S.food[c.c] || 0) + c.q; mia.className = 'gca presa' + (i === 6 ? ' gra' : ''); mia.querySelector('b').textContent = c.s ? '+' + c.s : 'Presi!'; sfx.star(); if (i === 6) { sfx.win(); seq([72, 76, 79, 84, 88, 91], .09, .18); } else seq([76, 81, 88], .08, .16); g.hero.joy = 3; g.pet.joy = 3; if (c.s) g.gain(c.s, g.p.x, g.p.y + 1, g.p.z); save(true); pros(); vai.textContent = 'Si gioca!'; };
    mia.onclick = dai;
    // sotto: i desideri a sinistra, il prossimo pacco a destra
    const D = el('div', 'gdue'), P = el('div', 'gpro', '<span class="lic"></span><div><b></b><div class="barra"><i></i></div><small></small></div>'), dx = el('div', 'gdx'), vai = el('button', 'bt', 'Apri la casella', () => { if (!dato) { dai(); return; } sfx.pop(); pan.off(); });
    const pros = () => { if (!V) { P.hidden = true; return; } const q = V.prossimo(), a = V.attesa(); P.querySelector('b').textContent = a > 0 ? a > 1 ? `Hai ${a} pacchi da aprire!` : 'Hai un pacco da aprire!' : q.d.n; P.querySelector('.barra i').style.width = q.q * 100 + '%'; P.querySelector('small').textContent = (q.manca === 1 ? 'Manca 1 stellina' : `Mancano ${q.manca} stelline`) + (a > 0 ? ' al livello dopo' : ''); if (a > 0) P.querySelector('.lic').innerHTML = IC.dono; else V.piccola(q.d, P.querySelector('.lic')); };
    pros(); dx.append(P, vai); D.append(righe(), dx); B.append(testa, R, D);
    const saluta = f ? f[0] : h < 5 ? 'Ancora sveglia' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
    const pan = ui.panel(`${saluta}, ${NOI.lei}!`, B, { wide: 1, cls: 'lgio', close: () => { dai(); aperto = null; const via = f && !g.inside; if (via) setTimeout(() => g.magie?.usa?.('fuochi'), 500); setTimeout(() => V?.apri(), via ? 17000 : 200); } }); aperto = pan; sfx.pop(); seq([67, 72, 76, 79], .11, .12);
  }
  // si guarda ogni secondo: sul telefono il gioco resta in memoria anche di notte, e il giorno cambia senza riaprirlo
  g.ups.push(dt => { if ((t += dt) < .8) return; t = 0; if (aperto || o.d === today()) return; ok = g.libera?.() ? ok + 1 : 0; if (ok > 1) { ok = 0; saluto(); } });
  g.giorno = { saluto, fatti };
}
