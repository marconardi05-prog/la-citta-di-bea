// Il pontile dell'isola: Zio Amo sul suo sgabello con il secchio, la lavagnetta con il pesce che cerca oggi, e il posto da cui si pesca.
import * as T from 'three';
import { Abitante } from './abitanti.js';
import { PESCI } from './giochi4.js';
import { pescare } from './pescare.js';
import { pesce, fatto, PAGA } from './richieste.js';
import { cesto } from './merce.js';
import { S, save } from './save.js';
import { sfx } from './audio.js';
const PI = Math.PI, W0 = '#fffaf2', specie = () => Object.keys(S.fish || {}).length, PREMI = [[3, 10], [6, 20], [10, 35], [14, 80]], prossimo = () => PREMI[S.n.amo || 0];
export function molo(g, R, { G, mk, cosa, upd, Z1, PY }) {
  const root = R.root, C = R.C, A = { x: .60, z: Z1 - 5.0, ry: PI / 2 }, B = { x: .52, z: Z1 - 6.2 }, K = { x: -.68, z: Z1 - .40 };
  // sgabello, secchio, lavagnetta, una lenza di pesciolini di legno
  G.kind(4, () => { G.lathe(A.x - .05, PY, A.z, [[.20, 0], [.18, .05], [.10, .09], [.10, .17], [.21, .20], [.21, .25], [.001, .25]], '#c98a4f', 14); }); G.lathe(A.x - .02, PY, A.z + .58, [[.12, 0], [.165, .26], [.172, .27], [.15, .27], [.145, .20], [.001, .20]], '#6fc7d8', 16); G.disc(A.x - .02, PY + .215, A.z + .58, .146, '#2f9fd8', 16); G.pipe([[A.x - .185, PY + .26, A.z + .58], [A.x - .15, PY + .40, A.z + .60], [A.x - .02, PY + .46, A.z + .61], [A.x + .11, PY + .40, A.z + .60], [A.x + .145, PY + .26, A.z + .58]], .010, '#8a5a3a', 5);
  for (const [s, c] of [[-1, '#ff9f5a'], [1, '#ffd76a']]) { G.at(A.x - .02 + s * .05, PY + .24, A.z + .58, s, 1, .5 * s, 0); G.ball(0, .03, 0, .045, c, 8, 1.4); G.up(); }
  G.kind(4, () => { for (const s of [-1, 1]) { G.rod([B.x + .05, PY, B.z + s * .24], [B.x + .02, PY + .92, B.z + s * .20], .022, '#b8743a', 6); G.rod([B.x + .26, PY, B.z + s * .20], [B.x + .04, PY + .86, B.z + s * .16], .018, '#a5642e', 5); } G.box(B.x + .02, PY + .30, B.z, .05, .60, .56, '#c98a4f', { b: .015, skip: '' }); });
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 264; const k = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const lav = new T.Mesh(new T.PlaneGeometry(.50, .53), new T.MeshBasicMaterial({ map: tx })); lav.position.set(B.x - .012, PY + .60, B.z); lav.rotation.y = -PI / 2; root.add(lav);
  const stellina = (x, y, r) => { k.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, q = i % 2 ? r * .46 : r; k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); k.fillStyle = '#ffc93f'; k.fill(); };
  function scrivi() { const i = pesce(); k.fillStyle = '#2f5148'; k.fillRect(0, 0, 256, 264); k.strokeStyle = 'rgba(255,255,255,.14)'; k.lineWidth = 10; k.strokeRect(5, 5, 246, 254); k.textAlign = 'center'; k.fillStyle = W0; k.font = '400 38px "Grand Hotel", cursive'; if (i == null) { k.fillText('Grazie!', 128, 118); k.font = '400 32px "Grand Hotel", cursive'; k.fillText('A domani', 128, 162); } else { k.fillText('Oggi cerco', 128, 50); k.save(); k.translate(128, 122); k.scale(60, 60); PESCI[i].d(k); k.restore(); const n = PESCI[i].n; let px = 34; do k.font = `400 ${px}px "Grand Hotel", cursive`; while (k.measureText(n).width > 220 && px-- > 18); k.fillStyle = W0; k.fillText(n, 128, 202); k.font = '700 32px Fredoka, sans-serif'; k.fillText(PAGA[PESCI[i].r], 112, 244); stellina(152, 233, 17); } tx.needsUpdate = true; }
  scrivi(); document.fonts?.ready?.then(scrivi); C.box(B.x + .1, B.z, .20, .30, -3, PY + 1.0); C.cyl(A.x, A.z, .30, -3, PY + .9); C.cyl(A.x, A.z + .58, .17, -3, PY + .3);
  // la cassetta delle esche, dove la tartarughina sale a guardare
  G.kind(4, () => { G.box(K.x, PY, K.z, .42, .05, .40, '#a5642e', { b: .008, skip: '' }); for (let i = 0; i < 2; i++) for (const s of [-1, 1]) { G.box(K.x, PY + .05 + i * .115, K.z + s * .19, .42, .10, .025, i ? '#c98a4f' : '#d9a066', { b: .006, skip: '' }); G.box(K.x + s * .20, PY + .05 + i * .115, K.z, .025, .10, .36, i ? '#c98a4f' : '#d9a066', { b: .006, skip: '' }); } G.box(K.x, PY + .28, K.z, .46, .03, .44, '#e0ab72', { b: .01, skip: '' }); }); G.shape('stella', { oro: '#ff9f7a' }, K.x, PY + .16, K.z - .235, .11, PI); C.box(K.x, K.z, .23, .22, -3, PY + .31);
  // Zio Amo
  const premio = () => { const p = prossimo(); return p && specie() >= p[0]; }, haPesce = () => { const i = pesce(); return i == null ? -1 : cesto().findIndex(m => m.t === 'pesce' && m.i === i); };
  const zio = new Abitante(g, { id: 'amo', nome: 'Zio Amo', k: 'gatto', x: A.x - .05, y: PY + .24, z: A.z, ry: -PI / 2, s: 1.16, r: 1.25, seme: 2, mondo: root, opt: { coat: ['#8fa8c4', '#f6faff'] }, cap: 'paglia', capC: '#2f8fe8', muto: 1, novita: () => !S.n['ab:amo'] || premio() || haPesce() >= 0, fn: (a, n) => parla(a, n) }); R.amo = zio; cosa({ x: zio.x, z: zio.z, y: PY, r: 1.2, icon: 'pesce', label: 'Zio Amo', when: () => !S.n['ab:amo'] || premio() || pesce() != null, fn: () => zio.parla() });
  const paga = q => { const v = PAGA[PESCI[q.i].r]; S.n.zio = (S.n.zio || 0) + 1; fatto(); scrivi(); g.gain(v, zio.x, zio.y + 1, zio.z); sfx.win(); g.hero.joy = 1.4; g.pet.joy = 1.4; zio.salto = 1; g.fx.burst(zio.x, zio.y + 1.1, zio.z, 20, ['#ffd76a', '#ffb3cf', '#bff0e0', '#ffffff'], 2.4, .22, 1, 3); g.emit('zio', q.i); };
  function parla(a, n) {
    const i = pesce(), P = i == null ? null : PESCI[i], v = P && PAGA[P.r];
    if (premio()) { const p = prossimo(); S.n.amo = (S.n.amo || 0) + 1; save(); return a.dici([S.n.amo > 3 ? 'Li hai trovati tutti e quattordici. Io ci ho messo quarant’anni.' : `${specie()} specie diverse. Ti meriti un regalo.`], null, () => { g.gain(p[1], a.x, a.y + 1, a.z); sfx.win(); g.hero.joy = 1.5; g.pet.joy = 1.5; g.fx.burst(a.x, a.y + 1.2, a.z, 24, ['#ffd76a', '#ffb3cf', '#bff0e0', '#ffffff'], 2.4, .24, 1, 3); }); }
    const j = haPesce(); if (j >= 0) return a.dici([`${P.n}! È proprio il pesce che cercavo.`], [{ label: `Dallo a Zio Amo  +${v}`, fn: () => { const q = cesto().splice(j, 1)[0]; paga(q); } }, { label: 'Lo tengo io' }]);
    a.dici(!n ? ['Ciao, sono Zio Amo. Qui il mare è pieno di pesci, ma io ho le zampe corte.', `Oggi cerco questo: ${P.n}. Se lo peschi, ti do ${v} stelline.`] : [`Oggi cerco questo: ${P.n}. Se lo peschi, ti do ${v} stelline.`]);
  }
  // da qui si pesca
  const L = { root, x: .16, y: PY, z: Z1 - .50, ry: .10, lv: 0, min: 2.3, max: 6.6, ang: .80, lato: -1, pet: { x: K.x, y: PY + .31, z: K.z, ry: .2 }, consegna: paga, fine: () => { scrivi(); } }; R.pescare = () => pescare(g, L);
  cosa({ x: .1, z: Z1 - .7, y: PY, r: 1.05, icon: 'pesce', label: 'Pesca', fn: () => R.pescare() }); return zio;
}
