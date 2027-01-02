// Le case degli abitanti. In ognuna: qualcuno da conoscere, una cosa buffa da fare (sotto la stella che gira) e una stellina nascosta.
import { con } from './nomi.js';
import { ricco } from './ricette.js';
import * as T from 'three';
import { U, mixc } from './core.js';
import { Stanza, sfumato } from './interni.js';
import { attrezzi } from './negozi.js';
import { CIBI } from './compra.js';
import { unaAlGiorno, giro } from './azioni.js';
import { unaVolta } from './sfide.js';
import { PI, TAU, W0, GOLD, LEAF, FL, sin, cos, anima, tra, scoppio, bagliore, davanti } from './arredi.js';
import { casa, CASE, amico, amicizia, cuoricini } from './vicini.js';
import { S, save } from './save.js';
import { consegna } from './dono.js';
import { regalato } from './ricordi.js';
import { viso } from './abitanti.js';
import { manto } from './animals.js';
import { sfx, seq } from './audio.js';
// ================================================================ la casa
import { STANZE as A1 } from './stanze1.js';
import { STANZE as A2 } from './stanze2.js';
import { STANZE as A3 } from './stanze3.js';
import { STANZE as A4 } from './stanze4.js';
export const TUTTE = { ...A1, ...A2, ...A3, ...A4 };
// la faccina di chi ci abita, uguale a com'è in casa sua
export function faccia(j) { const A = casa(j), [k, cap, manti] = TUTTE[A.k].chi, mt = manti[A.v % manti.length]; return viso(k, manto(k, [1, 3, 5, 7, 2, 4][A.v], { hat: false, scarf: true, hatC: 1, ...(mt ? { coat: mt } : {}) }), cap); }
export function dimora(g, d, j) {
  const A = casa(j), B = TUTTE[A.k], v = A.v, s = (j * 7 + v) % 2 ? -1 : 1, notte = U.uNight.value > .45 || !!B.notte, [c1, c2, c3, bc, zoc, p1, p2, p3, tinta] = B.pal[v % B.pal.length], ce = B.cielo || ['#8fd0ff', '#ffe9d0'];
  const r = new Stanza(g, { nome: 'Casa ' + con('di', A.nome), sotto: A.so, w: 8.8, d: 5.8, h: 3.1, seed: j * 13 + 5, dist: 5.2, pitch: .43, centro: .36, sp: 4.6, porta: 0, amb: notte ? .76 : .86, luci: { hi: notte ? 2.0 : 2.25, si: notte ? 1.25 : 1.7, cielo: notte ? '#dcd8ff' : '#ffffff', terra: notte ? '#b79cff' : '#ffe2ea', sole: notte ? '#ffe6c8' : '#fff8ee', bloom: .24, ...(B.luci || {}) }, sfondo: notte ? sfumato('#20246a', '#6a58b8', '#b08ad0') : sfumato(ce[0], ce[1]) }); if (!B.notte) r.ora = +notte;
  Object.assign(r, attrezzi(r), { j, entra: [], casa: A, tinta, notte }); r.guscio({ carta: B.carta, c1, c2, c3, bc, zoc, mod: B.mod, ...(B.muro || {}) }, { tipo: B.pav, c1: p1, c2: p2, c3: p3 || undefined, seed: j });
  const o = B.m(r, s, g, { v, tinta, notte, A }) || {};
  // chi ci abita
  const [k, cap, manti] = B.chi, mt = manti[v % manti.length], fai = o.fai, sp = o.sta || {}, nome = A.nome; const a = r.capo = r.abita({ id: 'casa' + j, k, cap, nome, x: 1.4 * s, z: -1.0, ry: 0, s: 1.7, seme: [1, 3, 5, 7, 2, 4][v], ...sp, opt: { hat: false, ...(mt ? { coat: mt } : {}), scarf: true, scarfC: tinta, hatC: tinta, ...(sp.opt || {}) }, r: sp.r || 1.35, fn: a => g.tastoVicino(j, r)?.fa(r, a) }); r.chi = 'v' + j; r.fai = fai; r.cuori = () => cuori(g, r, a); r.sale = () => sale(g, r, a); unaVolta(a); Object.defineProperty(a.t, 'label', { get: () => { const q = g.tastoVicino(j, r); return q ? q.parla && a.verbo ? a.verbo + nome : q.t : ''; } }); a.t.when = () => !!g.tastoVicino(j, r); const chi0 = a.chi.name; r.entra.push(() => { a.chi.name = chi0 + (amico(j) ? ' ' + cuoricini(j) : ''); }); a.chi.name = chi0 + (amico(j) ? ' ' + cuoricini(j) : ''); o.capo?.(a);
  // la cosa da fare, sotto la stella
  if (fai) { const q = r.cosa({ x: fai.x, z: fai.z, r: fai.r || 1.15, pr: fai.pr ?? .12, icon: fai.icon, label: fai.label, when: () => (!fai.when || !!fai.when()) && !g.sfidaCasa?.('v' + j), fn: () => fai.fn() }); fai.t = q; if (fai.sy) { const st = r.pezzo(G => G.lit(1, () => G.shape('stella', { oro: '#ffd23f' }, 0, 0, 0, .38)), fai.sx ?? fai.x, fai.sy, fai.sz ?? fai.z, 0, null, false); r.stella = st; const al = bagliore(), ax = new T.Mesh(new T.PlaneGeometry(1.05, 1.05), al); ax.position.set(st.position.x, fai.sy, st.position.z - .06); ax.renderOrder = 1; r.root.add(ax); st.alone = ax; r.upd.push((dt, t) => { st.rotation.y = t * 1.6; st.position.y = fai.sy + sin(t * 2.4) * .06; st.scale.setScalar(1 + sin(t * 4) * .06); ax.visible = st.visible; ax.position.copy(st.position); ax.position.z -= .06; ax.quaternion.copy(g.cam.quaternion); }); } }
  // la stellina nascosta: una sola per casa, per sempre
  if (!S.visti['cs' + j] && o.st) nascosta(r, j, o.st);
  // finestre di fianco, bandierine, bordo fiorito, luci
  if (!o.senza) { r.finestra(1, .75, { t: tinta, w: 1.2, vista: o.vista || 'parigi' }); r.finestra(2, -.75, { t: tinta, w: 1.2, vista: o.vista || 'parigi' }); }
  g.lavori?.porta(r, j, tinta); davanti(r, tinta, j); r.luce(-2.8, 2.3, .6, .38, 2.6); r.luce(2.8, 2.3, .6, .38, 2.6); r.luce(0, 2.4, -1.6, .40, 2.4); r.portaUscita(3, 0, { c: tinta }); r.nuvole(8, notte ? '#8f84d8' : '#ffffff'); r.fatto();
  r.prima = () => { r.detto = r.parla = 0; r.nuova = undefined; for (const f of r.entra) f(); }; r.dopo = n => { S.vic ||= {}; if (n === 1 && o.ciao) g.say('pet', o.ciao); }; return r;
}
// ---- un regalo preso dallo zainetto: ognuno risponde per quello che riceve, e la prima volta del giorno ricambia
const GRAZIE = {
  piatto3: ['L’hai cucinato tu? Ma è perfetto! Non so se mangiarlo o appenderlo.', 'Zitti tutti. Sto assaggiando. … Ne esiste altro?', 'Se apri un ristorante, io abito lì.'],
  piatto2: ['Che profumo! Lo finisco prima che si raffreddi.', 'Buono! Si sente che non hai avuto fretta.', 'Lo mangio adesso, qui, in piedi. Non ce la faccio ad aspettare.'],
  piatto1: ['Cucinato da te? Allora lo mangio subito.', 'Semplice e buono. Grazie, Bea.', 'Stasera non accendo il fornello. Che bello.'],
  pesce: ['Un pesce! Mi sta guardando. Ci guardiamo.', 'Freschissimo! Stasera ho ospiti: lui.', 'L’hai pescato tu? Raccontami tutto, anche le parti inventate.'],
  bottiglia: ['Una bottiglia col messaggio dentro! Non lo apro subito: me lo godo.'],
  conch: ['Un braccialetto! Senti: se scuoto la zampa fa il mare.', 'Lo metto subito. E non lo tolgo più.', 'Ma sono conchiglie vere? Adesso ho il mare al polso.'],
  fiori: ['Dei fiori! Li metto dove li vede anche chi passa.', 'Che belli! Adesso profuma anche la tenda.', 'Per me? Allora oggi è festa.'],
  merenda: ['Per me? Arrivi proprio all’ora giusta: quella della merenda.', 'Ne mangio metà adesso. L’altra metà tra un minuto.', 'Come facevi a saperlo? Ce l’ho scritto in faccia, vero?'],
};
export function dona(g, r, v, m, forma, lungo) {
  const j = r.j, a = r.capo; if (!a) return; regalato(j, v.gen, r); S.n.regali = (S.n.regali || 0) + 1; save(); g.emit('regala');
  const premio = (n, L) => consegna(g, r, a, forma, lungo, via => a.dici(L, null, () => { via(); cuori(g, r, a); if (n) { g.gain(n, a.x, 1.5, a.z + .5); sale(g, r, a); } }));
  if (v.gen === 'scarpa') return premio(12, ['La mia scarpetta! La cercavo da una vita. Da martedì.', 'E pensare che stavo imparando a saltellare.']);
  const p = g.cercato?.(m, j); if (p) return premio(p, ['È proprio quello che cercavo!']);
  const k = v.gen === 'piatto' ? 'piatto' + (ricco(m) > .66 ? 3 : ricco(m) > .3 ? 2 : 1) : v.gen, primo = unaAlGiorno('dono' + j), val = m?.v || v.p || 3; premio(primo ? Math.max(1, Math.round(val * .8)) : 0, [giro('do' + k, GRAZIE[k] || GRAZIE.merenda)]);
}
function sale(g, r, a) { const j = r.j, n = amicizia(j); a.chi.name = r.casa.nome + ' ' + cuoricini(j); if (!n) return; if (n === 3) tra(r, 1700, () => a.dici(['Aspetta. Questo è per te: lo tenevo per un’occasione speciale. E questa lo è.'], null, () => { g.gain(15, a.x, 1.5, a.z + .4); })); if (n === 5) tra(r, 1700, () => a.dici(['Cinque cuori. Sai che cosa vuol dire?', 'Che questa è anche casa tua. Per sempre. C’è scritto anche sullo zerbino, sotto.'], null, () => { g.gain(30, a.x, 1.5, a.z + .4); g.ui.big('Amici per sempre', r.casa.nome, 3000); seq([72, 76, 79, 84, 88], .12, .2); })); }
function cuori(g, r, a) { a.salto = 1; for (let i = 0; i < 14; i++) g.fx.add(a.x + (Math.random() - .5) * .7, 1 + Math.random() * .5, a.z + .3, (Math.random() - .5) * .5, .7 + Math.random() * .7, .2, ['#ff7f9d', '#ffb3c8', '#ff5f83'][i % 3], .15, 1.4, -.1); sfx.heart(); g.hero.joy = 2; g.pet.joy = 2; }
// ---- la stellina nascosta
function nascosta(r, j, [x, y, z]) { const g = r.g, m = r.pezzo(G => G.lit(1, () => G.shape('stella', { oro: '#ffe27a' }, 0, 0, 0, .20)), x, y, z, 0, null, false); let via = 0, w = 1; r.nascosta = m; r.upd.push((dt, t) => { if (via) return; m.rotation.y = t * 2.2; m.position.y = y + sin(t * 2) * .03; if ((w -= dt) < 0) { w = 1.6 + Math.random() * 1.6; g.fx.add(x, y + .1, z, 0, .35, 0, '#fff3b0', .11, .8, -.1); } const p = g.p; if (Math.hypot(p.x - x, p.z - z) < .85 && y - p.y < 1.75) { via = 1; S.visti['cs' + j] = 1; const n = S.n.csa = (S.n.csa || 0) + 1; save(); sfx.win?.(); g.hero.joy = 2; g.pet.joy = 2; scoppio(g, x, y + .1, z, 26, ['#ffe27a', '#ffffff', '#ffc83d'], 2.2, .15, 1.2, 1.4); g.gain(5, x, y + .3, z); anima(r, .5, k => { m.scale.setScalar(1 + k * 1.4); m.position.y = y + k * .8; m.rotation.y += .5; }, () => { m.visible = false; }); g.ui.toast(`Stellina nascosta: ${n} di ${CASE.n}`, 'stella', 3200); g.emit('nascosta', n); const P = { 5: 15, 10: 25, 25: 50, 50: 100, 75: 150 }[n] || (n === CASE.n ? 500 : 0); if (P) tra(r, 1500, () => { g.gain(P, g.p.x, g.p.y + 1, g.p.z); g.ui.big(n + ' stelline nascoste', 'Che occhio! ' + P + ' stelline in regalo', 3400); }); } }); }
