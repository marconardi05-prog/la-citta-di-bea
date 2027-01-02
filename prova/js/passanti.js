// Chi passa dal mercato: i vicini di casa di Bea arrivano dalle strade, girano tra i banchi, comprano o no, scambiano due parole e se ne vanno.
import * as T from 'three';
import { Abitante } from './abitanti.js';
import { TUTTE } from './dimore.js';
import { casa } from './vicini.js';
import { BANCHI, nel } from './bancarelle.js';
import { PIAZZA } from './map.js';
import { U } from './core.js';
import { GENTE, stato, voglia, mancia, vendi, diceSi, diceNo, richiesta, chiede, accontenta, adesso, passa } from './banchetto.js';
import { fumetto } from './fumetti.js';
import { CIAO } from './chiacchiere.js';
import { perStrada } from './ricordi.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, hypot, atan2, min, max, abs, random } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, V = new T.Vector3();
// l'aspetto di un vicino, lo stesso che ha dentro casa sua
export const aspetto = j => { const A = casa(j), [k, cap, manti] = TUTTE[A.k].chi, mt = manti[A.v % manti.length], c = TUTTE[A.k].pal[A.v % TUTTE[A.k].pal.length][8]; return { nome: A.nome, k, cap, seme: [1, 3, 5, 7, 2, 4][A.v], s: k === 'papera' ? 1.85 : 1.62, opt: { hat: false, coat: mt, scarf: true, scarfC: c, hatC: c }, extra: TUTTE[A.k].extra }; };
const ANELLO = 7.4, FUORI = 27, lungo = q => q === 0 ? 23.5 : FUORI, VIE = [0, PI / 2, PI], punto = (a, r, s = 0) => [PIAZZA.x + sin(a) * r + cos(a) * s, PIAZZA.z + cos(a) * r - sin(a) * s];
// i discorsi davanti agli altri banchi: [chi passa, chi vende]. Ognuno torna solo quando sono finiti tutti
const DISCORSI = {
  vischio: [['Le castagne di quest’anno?', 'Più dolci dell’anno scorso.'], ['La lavanda fa dormire davvero?', 'Io qui dietro sbadiglio da stamattina.'], ['Quei mirtilli macchiano?', 'Solo i colpevoli.'], ['Nevica ancora, lassù?', 'Lassù nevica per abitudine.']],
  tempesta: [['Abboccano, con questa esca?', 'Finché non leggono il cartello.'], ['Domani com’è il mare?', 'Bagnato.'], ['Hai mai visto una balena?', 'Una volta. Mi ha salutato lei.'], ['Serve una canna nuova?', 'Serve pazienza. Quella non la vendo.']],
  lana: [['Pizzica, questa sciarpa?', 'Solo chi non la compra.'], ['Quanto ci vuole per un maglione?', 'Un inverno e due teiere.'], ['Che bel viola!', 'Me lo copiano tutti, il mio pelo.'], ['La fa anche a righe?', 'Le righe le faccio a occhi chiusi.']],
  cometa: [['Che cos’è quella sfera?', 'Se te lo dico, poi lo sai.'], ['Domani che cosa porti?', 'Domani lo decide stanotte.'], ['È caro?', 'È raro. Suona meglio.'], ['Quel pianeta gira da solo?', 'Anche il nostro, eppure nessuno si stupisce.']],
  bullone: [['Accetti anche un ombrello?', 'Se funziona, no. Se è rotto, sì.'], ['A che serve quell’ingranaggio?', 'A tenere fermi gli altri.'], ['Pesa giusto, quella bilancia?', 'Pesa giusto. Ma si commuove.'], ['Facciamo cambio?', 'Dipende. Con che cosa?']],
};
const mazzo = {}, prossimo = k => { const M = mazzo[k]?.length ? mazzo[k] : mazzo[k] = DISCORSI[k].map((_, i) => i).sort(() => random() - .5); return DISCORSI[k][M.pop()]; };

export class Passanti {
  constructor(g, M) {
    this.g = g; this.M = M; this.tutti = Object.keys(GENTE).map(Number).map((j, i) => { const a = new Abitante(g, { ...aspetto(j), id: 'pass' + j, x: PIAZZA.x, y: 0, z: PIAZZA.z, muto: 1 }); g.W.ombrosi.splice(g.W.ombrosi.indexOf(a.o), 1); a.o.visible = false; a.j = j; a.v = .82 + (i * 7 % 5) * .07; Object.defineProperty(a, 'saluti', { get: () => [...perStrada(), ...CIAO[j]] }); a.passi = dt => a.giro ? a.giro.muovi(a, dt) : this.muovi(a, dt); return a; });
    this.fuori = []; this.t = 0; this.visita = 6; g.ups.push(dt => this.passo(dt));
  }
  // quanti ce ne sono in giro: di giorno di più, la sera pochi
  quanti() { return U.uNight.value > .6 ? 2 : 4; }
  vicina() { const p = this.g.p; return !this.g.inside && hypot(p.x - PIAZZA.x, p.z - PIAZZA.z) < 46; }
  visto(x, z) { const c = this.g.cam; if (hypot(x - c.position.x, z - c.position.z) > 38) return false; V.set(x, .6, z).project(c); return V.z < 1 && abs(V.x) < 1.15 && abs(V.y) < 1.3; }
  entra(a, giaDentro) { const L = VIE.filter(q => !this.visto(...punto(q, lungo(q)))), q = L[random() * L.length | 0]; if (q == null && !giaDentro) return false; const da = q ?? VIE[random() * 3 | 0], r = giaDentro ? 9 + random() * 13 : lungo(da), [x, z] = punto(da, r, (random() - .5) * 2.4); a.sposta(x, 0, z); a.ry0 = da + PI; a.o.rotation.y = da + PI; a.o.visible = true; a.finite = 0; a.st = 'via'; a.giri = 1 + (random() * 2.4 | 0); a.visti = []; a.att = 0; a.hop = 0; a.meta = null; this.fuori.push(a); this.decide(a); return true; }
  // dove va adesso: prima chi ha chiesto qualcosa a Matteo, poi il banco di Bea se c'è roba, poi gli altri
  decide(a) {
    const B = stato(), r = richiesta(), suo = r && r.j === a.j && B.L.some(chiede), occ = k => this.fuori.some(b => b !== a && b.meta === k); let k = null;
    if (suo && !occ('bea')) k = 'bea'; else if (a.giri-- > 0) { const L = BANCHI.map(b => b.k).filter(q => !a.visti.includes(q) && !occ(q)); if (L.includes('bea') && B.L.length && random() < .9) k = 'bea'; else { const A = L.filter(q => q !== 'bea'); k = A[random() * A.length | 0]; } }
    a.meta = k || 'esce'; if (k) a.visti.push(k); const qui = [a.x - PIAZZA.x, a.z - PIAZZA.z], a0 = atan2(qui[0], qui[1]), r0 = hypot(...qui); let fine, a1, lato = 0;
    if (k) { const b = BANCHI.find(q => q.k === k); a1 = b.g * PI / 180; const p = this.g.p, [ux, uz] = nel(b, .85, 1.95), [wx, wz] = nel(b, -.85, 1.95); lato = hypot(p.x - ux, p.z - uz) > hypot(p.x - wx, p.z - wz) ? .85 : -.85; fine = nel(b, lato, 1.95); a.banco = b; } else { const u = VIE.map(q => [abs(dAng(a0, q)) + random() * 1.6, q]).sort((x, y) => x[0] - y[0])[0][1]; a1 = u; fine = punto(u, lungo(u), -1.1); }
    const P = []; if (r0 > ANELLO + .6) P.push(punto(a0, ANELLO)); const d = dAng(a0, a1), n = Math.ceil(abs(d) / .30); for (let i = 1; i <= n; i++) P.push(punto(a0 + d * i / n, ANELLO)); P.push(fine); a.via = P; a.st = 'via';
  }
  muovi(a, dt) {
    if (!a.o.visible) return; const p = this.g.p; if (a.st === 'sta') { a.hop = 0; a.guida = atan2(a.banco.x - a.x, a.banco.z - a.z); a.att -= dt; if (a.att <= 0) this.scena(a); return; }
    const m = a.via?.[0]; if (!m) return; const dx = m[0] - a.x, dz = m[1] - a.z, L = hypot(dx, dz); if (L < .16) { a.via.shift(); if (!a.via.length) { if (a.meta === 'esce') { a.st = 'fuori'; a.hop = 0; } else { a.st = 'sta'; a.att = .9; a.atto = 0; } } return; }
    // se Bea è proprio davanti, si ferma a guardarla; se lei non si sposta, le gira intorno
    const bx = p.x - a.x, bz = p.z - a.z, bd = hypot(bx, bz); let ux = dx / L, uz = dz / L; if (abs(p.y) < 1.5 && bd < 1.5 && (bx * ux + bz * uz) / (bd || 1) > .35) { a.asp = (a.asp || 0) + dt; if (a.asp < 1.4) { a.hop = 0; a.guida = undefined; return; } const s = bx * uz - bz * ux > 0 ? -1 : 1, k = 1.5 - bd; ux += uz * s * k * 1.3; uz += -dx / L * s * k * 1.3; const q = hypot(ux, uz) || 1; ux /= q; uz /= q; } else a.asp = max(0, (a.asp || 0) - dt);
    const v = min(L, a.v * dt); a.guida = atan2(ux, uz); a.sposta(a.x + ux * v, 0, a.z + uz * v); a.f = (a.f || 0) + v * 7.5; a.hop = abs(sin(a.f)) * .035;
  }
  // davanti al banco: un'occhiata, una frase, e poi si vede
  scena(a) {
    const g = this.g, k = a.banco.k, chi = this.M.chi[k]; a.atto++;
    if (k !== 'bea') { if (a.atto === 1) { a.dis = random() < .8 ? prossimo(k) : null; if (a.dis) { fumetto(g, a, a.dis[0]); a.att = 2.5; } else a.att = 3; } else if (a.atto === 2 && a.dis) { fumetto(g, chi, a.dis[1]); chi.salto = .5; a.att = 3; } else this.decide(a); return; }
    const L = stato().L; if (a.atto === 1) { if (!L.length) { a.att = 1.4; a.atto = 8; return; } const r = richiesta(), mio = r && r.j === a.j && L.find(chiede); a.vuole = mio || L.map(m => [voglia(m, a.j) + random() * .5, m]).sort((x, y) => y[0] - x[0])[random() < .75 ? 0 : min(1, L.length - 1)]?.[1] || L[0]; a.sua = !!mio; a.att = 1.3; this.M.indica?.(a.vuole); return; }
    if (a.atto === 2) { const m = a.vuole; if (!L.includes(m)) { a.att = .4; a.atto = 8; return; } if (a.sua || random() < voglia(m, a.j)) { fumetto(g, a, a.sua ? 'È proprio quello che cercavo!' : diceSi(m)); a.salto = 1; const piu = a.sua ? richiesta().piu : mancia(m, a.j); if (a.sua) { accontenta(); g.emit('richiesta', a.j); } this.M.venduto(m, a, piu, a.sua ? casa(a.j).nome : ''); a.att = 2.6; } else { fumetto(g, a, diceNo(m)); a.att = 2.8; } a.atto = 8; return; }
    this.decide(a);
  }
  passo(dt) {
    this.t += dt; if (!this.vicina()) { for (const a of this.fuori) a.o.visible = false; this.fuori.length = 0; if (this.t > 5) { this.t = 0; this.M.venduti(passa()); } return; } adesso();
    for (let i = this.fuori.length - 1; i >= 0; i--) { const a = this.fuori[i]; if (a.st === 'fuori' && !this.visto(a.x, a.z)) { a.o.visible = false; this.fuori.splice(i, 1); } }
    const primo = !this.fuori.length; if (this.fuori.length < this.quanti() && (primo || (this.visita -= dt) < 0)) { this.visita = 5 + random() * 6; const L = this.tutti.filter(a => !this.fuori.includes(a) && !a.giro); if (!L.length) return; const r = richiesta(), su = r && stato().L.some(chiede) && L.find(a => a.j === r.j); if (primo) for (let n = 0; n < 3; n++) this.entra(L.splice(random() * L.length | 0, 1)[0], 1); else this.entra(su || L[random() * L.length | 0]); }
  }
}
