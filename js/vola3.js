// La tartaruga volante: vola davvero sopra la città, appesa a tre palloncini, fra le torri di zucchero e le lanterne che pendono dal cielo.
import { clamp } from './core.js';
import { gioco, vibra, num } from './gioco.js';
import { palco } from './palco.js';
import { PISTA } from './svaghi.js';
import { sfx, note } from './audio.js';
const { sin, cos, min, max, abs, random: R } = Math, PI = Math.PI, TAU = PI * 2, PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], ORO = '#ffc62e', PC = ['#ff5f7a', '#ffc21f', '#4fb0ff'];
// il giro intorno alla città: centro, raggio, altezza, e quanto corre il cielo rispetto alle torri
const C = [0, 20], RG = 100, SU = 25, CORRE = 2.4;
// i conti si fanno in centimetri, da sinistra in alto; qui diventano metri del palco
const TINTE = ['#ff9fb8', '#ffd08a', '#8fd8bc', '#b0a8ff', '#ffb08a'];
const torre = c => G => {
  G.kind(2, () => G.box(0, -9.2, 0, .68, 8.98, .68, c, { b: .03 })); G.box(0, -.27, 0, .80, .07, .80, '#fffaf0', { b: .02 }); G.kind(1, () => { G.at(0, -.20, 0, PI / 4); G.lathe(0, 0, 0, [[.545, 0], [.52, .04], [.44, .17], [.40, .19], [.001, .20]], '#6f86dc', 4); G.up(); });
  for (const [x, h] of [[-.17, .10], [.15, .06]]) { G.box(x, -.04, 0, .14, h, .16, '#f08a68', { b: .015 }); G.box(x, h - .045, 0, .18, .035, .20, '#fffaf0', { b: .01 }); }
  for (let i = 0; i < 21; i++) { const y = -.62 - i * .42; if (i % 3 === 2) G.box(0, y - .10, 0, .74, .045, .74, '#fffaf0', { b: .01 }); for (const f of [0, 1, 3]) { G.at(0, 0, 0, f * PI / 2); for (const e of [-1, 1]) { G.box(e * .155, y - .015, .338, .19, .25, .02, '#ffffff', { b: .008 }); G.lit(.85, () => G.box(e * .155, y + .012, .346, .135, .195, .02, (i * 3 + f + e) % 5 ? '#ffe7a0' : '#bfe6ff')); if ((i + f) % 2 === 0) for (const q of [-.05, 0, .05]) G.ball(e * .155 + q, y - .015, .372, .028, q ? '#ff6f9a' : '#ffffff', 6); } G.up(); } }
};
const filo = G => { G.rod([0, .42, 0], [0, 9.5, 0], .013, '#8a6fc0', 5); for (let i = 0; i < 21; i++) { const y = .72 + i * .42; G.ball(0, y, 0, .115, ['#ffd23f', '#ff8fb0', '#7fd8ff'][i % 3], 12, 1.12); G.lathe(0, y + .115, 0, [[.05, 0], [.05, .035], [.001, .035]], '#8a6fc0', 8); } };
const lanterna = c => G => { filo(G); G.lit(.35, () => { const n = 18; for (let i = 0; i < n; i++) { const a = i / n * TAU; G.at(sin(a) * .06, .24, cos(a) * .06, a, [.10, .215, .27]); G.ball(0, 0, 0, 1, i % 2 ? c : '#ffd9e4', 10); G.up(); } }); G.lathe(0, .43, 0, [[.15, 0], [.16, .02], [.13, .07], [.001, .07]], ORO, 18); G.lathe(0, -.005, 0, [[.10, 0], [.15, .025], [.15, .06], [.001, .06]], ORO, 18); };
const nuvolona = G => { filo(G); G.lit(.36, () => { for (const [x, y, z, r] of [[0, .24, 0, .25], [-.24, .18, .02, .17], [.24, .18, .02, .18], [-.11, .36, -.02, .17], [.13, .37, -.02, .16], [0, .14, .10, .14]]) G.ball(x, y, z, r, '#efeaff', 16); }); for (const e of [-1, 1]) { G.at(e * .085, .24, .245, 0, 1, 0, 0); for (let i = 0; i < 5; i++) G.ball(cos(PI + i / 4 * PI) * .030, sin(PI + i / 4 * PI) * .020, 0, .009, '#4a3a6a', 5); G.up(); G.ball(e * .15, .195, .215, .030, '#ffb0c8', 8, .7); } };
const pallone = c => G => { G.rod([0, 0, 0], [0, .52, 0], .006, '#8a7a9a', 4); G.kind(10, () => G.ball(0, .72, 0, .17, c, 20, 1.2)); G.lathe(0, .49, 0, [[.034, 0], [.010, .035]], c, 8); G.at(-.06, .80, .14, -.4, [.028, .048, .014], -.3); G.ball(0, 0, 0, 1, '#ffffff', 8); G.up(); };
const stellina = G => G.lit(.55, () => G.shape('stella', { oro: '#ffd23f' }, 0, 0, 0, .27)), nube = s => G => G.lit(.42, () => { const n = 7; for (let i = 0; i < n; i++) { const a = (i + s) * 2.4; G.ball((i / (n - 1) - .5) * 2.1, .10 + abs(sin(a)) * .22, cos(a) * .22, .34 + .16 * sin(i / (n - 1) * PI) + .05 * sin(a * 3), '#ffffff', 14); } });

export async function vola(g) {
  let ang = Math.atan2(PISTA.x - C[0], PISTA.z - C[1]), v0 = 0; const TT = [-2, 0, 0, PI / 2 - .55, 0, 0], vi = { c: [0, 0, 0], w: .1, h: 4, alza: .04, f: 48 }, tele = g.pista;
  const P = await palco(g, { vola: (dt = 0) => { ang += (.9 + v0 * CORRE) / RG * dt; return [C[0] + sin(ang) * RG, SU, C[1] + cos(ang) * RG, ang]; }, casa: [PISTA.x + 1, PISTA.z + 2], grande: 1.45, vista: { o: vi, v: vi }, tarta: { o: TT, v: TT }, bea: null, capo: null, via() { if (tele?.pal) tele.pal.visible = true; } }); if (!P) return null; if (tele?.sta) tele.pal.visible = false;
  const fatto = await gioco(g, { id: 'vola', nome: 'La tartaruga volante', palco: P, come: 'Tocca per salire. Tre palloncini, tre possibilità: ogni urto ne scoppia uno. Prendi le stelline e i palloncini nuovi.', unita: 'ostacoli', stelle: [8, 20, 40], crea(k) {
    const Q = P.scena(k), car = Q.cartello(); let y = 0, vy = 0, x = 0, pal = 3, inv = 0, O = [], IT = [], prox = 0, L = {}, n = 0, fine = 0, partito = 0, extra = 0, VW = 900, VH = 400; v0 = 0;
    const X3 = a => (a - VW / 2) / 100, Y3 = b => (VH / 2 - b) / 100, forma = (n, f) => P.forma(n, f);
    const via = q => { Q.no(q.a); Q.no(q.b); };
    const passa = () => { const gp = max(L.gap * .74, L.gap - n * 1.6), m = 44, M2 = VH - L.ter - 60, c = m + gp / 2 + R() * max(10, M2 - m - gp), X = VW + 110, tp = R() * 5 | 0, hu = R() * 3 | 0; O.push({ x: X, c, cc: c, gp, mv: n > 14 && R() < .35 ? 26 + R() * 18 : 0, f: R() * 6, a: Q.mk(forma('torre' + tp, torre(TINTE[tp])), { om: 0, x: 90 }), b: Q.mk(hu ? forma('lant' + hu, lanterna(['', '#ff6f8a', '#ffb83a'][hu])) : forma('nuvolona', nuvolona), { om: 0, x: 90 }) }); const q = R(); if (q < .55) for (let i = 0; i < 3; i++) IT.push({ t: 's', x: X + L.sp * .5 + (i - 1) * 34, y: c + (R() - .5) * 40 - abs(i - 1) * 6, a: Q.mk(forma('stellina', stellina), { om: 0, x: 90 }) }); else if (q < .68 && pal < 3) IT.push({ t: 'p', x: X + L.sp * .5, y: c + (R() - .5) * 90, a: Q.mk(forma('pal0', pallone(PC[0])), { om: 0, x: 90 }) }); };
    const palle = PC.map((c, i) => Q.mk(forma('pal' + i, pallone(c)), { om: 0 })), nubi = Array.from({ length: 5 }, (_, i) => ({ o: Q.mk(forma('nube' + i % 3, nube(i % 3)), { om: 0 }), x: i / 6, y: (i * 37 % 60) / 100 - .10, z: -8 - i % 3 * 6, s: .8 + i % 3 * .5 }));
    const muovi = (dt, t) => {
      for (const o of O) { o.a.position.set(X3(o.x), Y3(o.cc + o.gp / 2), 0); o.b.position.set(X3(o.x), Y3(o.cc - o.gp / 2), 0); o.b.rotation.z = sin(t * 1.6 + o.f) * .02; }
      for (const q of IT) { q.a.position.set(X3(q.x), Y3(q.y) + sin(t * 4 + q.x * .02) * .04 - (q.t === 'p' ? .72 : 0), 0); if (q.t === 's') q.a.rotation.y = t * 2.4 + q.x * .01; }
      for (const q of nubi) { const w = 9 + abs(q.z) * 2.2; q.x -= (.25 + v0 * .5) * dt / w / 2; if (q.x < -.2) q.x += 1.4; q.o.position.set((q.x - .5) * 2 * w, q.y * VH / 100 * 1.6, q.z); q.o.scale.setScalar(q.s); }
      TT[0] = X3(x); TT[1] = Y3(y) - .22; TT[4] = clamp(vy / 900, -.35, .45); const lamp = inv && !fine && sin(t * 28) > .2; g.pet.root.visible = !lamp;
      palle.forEach((o, i) => { o.visible = i < pal && !lamp; if (!o.visible) return; const a = i - (pal - 1) / 2; o.position.set(X3(x) - .02, Y3(y) + .12, -.04); o.rotation.z = -a * .42 + vy * .00035 + sin(t * 2.2 + i) * .05; o.rotation.x = -.05 * i; }); };
    return { misura() { const lib = 1 - k.su / k.H - k.giu / k.H, m = P.por ? k.W / 440 : k.H * lib / 400; VW = k.W / m; VH = k.H * lib / m; vi.h = VH / 100; P.guarda({ o: vi, v: vi }); L = { r: 30, gap: min(250, VH * .36), sp: max(230, min(300, VW * .62)), ter: 14 }; x = min(VW * .28, 240); if (!y) y = VH * .42; if (!partito) car('Tocca per volare'); }, get st() { return { O: O.map(o => [Math.round(o.x), Math.round(o.cc), Math.round(o.gp)]), x, y: Math.round(y), vy: Math.round(vy), pal, extra, VH: Math.round(VH) }; },
      passo(dt, t) {
        if (!partito) { y = VH * .42 + sin(t * 2.4) * 10; muovi(dt, t); return; } const v = 138 + min(110, n * 3.2); v0 = v / 100; inv = max(0, inv - dt); vy = min(vy + (560 + (3 - pal) * 130) * dt, 430); y += vy * dt; if (y < 26) { y = 26; vy = 40; } prox -= v * dt; if (prox <= 0) { passa(); prox = L.sp; }
        const urto = () => { if (inv || fine) return; pal--; inv = 1.7; P.scint(X3(x), Y3(y) + .8, .1, 16, [PC[pal], '#ffffff', '#ffe07a'], 1.4); sfx.no(); sfx.pop(); k.scuoti(9); vibra(40); vy = -230; if (pal <= 0) { fine = 1; v0 = 0; k.fine({ attesa: 1.2, punti: n, testo: extra ? `E ${extra} ${extra === 1 ? 'stellina raccolta' : 'stelline raccolte'} in volo.` : '' }); } };
        for (const o of O) { o.x -= v * dt; o.cc = o.c + (o.mv ? sin(t * 1.6 + o.f) * o.mv : 0); const w = 34, d = abs(o.x - x); if (d < w + L.r * .55 && (y - L.r * 2.7 < o.cc - o.gp / 2 - (d > w ? 14 : 0) || y + L.r * .55 > o.cc + o.gp / 2)) urto(); if (!o.ok && o.x < x - 10) { o.ok = 1; n++; k.punti = n; note(67 + PENTA[n % 11], .2, .6); k.segna(num(n)); P.gioia(.4); if (n % 10 === 0) { k.voce(k.W / 2, k.H * .3, n + '!', '#ffd23f', 44); sfx.ok(); } } }
        O = O.filter(o => o.x > -160 || (via(o), 0));
        for (const q of IT) { q.x -= v * dt; if (Math.hypot(q.x - x, q.y - y + L.r) < L.r * 2) { q.ok = 1; const a = X3(q.x), b = Y3(q.y); if (q.t === 's') { extra++; sfx.star(); P.scint(a, b, .1, 6); if (extra % 5 === 0) g.gain(1); } else { pal = min(3, pal + 1); sfx.ok(); P.voce(k, X3(x), Y3(y) + 1.1, 0, 'Un palloncino!', '#fff', 23); P.scint(a, b, .1, 14); } } } IT = IT.filter(q => !(q.ok || q.x < -80) || (via(q), 0));
        if (y > VH - L.ter - L.r * .5) { y = VH - L.ter - L.r * .5; urto(); if (!fine) vy = -330; } if (R() < dt * 8) P.part(X3(x) - .3, Y3(y) + (R() - .5) * .3, 0, -v0, .1, 0, '#ffffff', .05, .6, 0); muovi(dt, t);
      }, coda(dt, t) { vy = min(vy + 420 * dt, 300); y = min(VH + 160, y + vy * dt); muovi(dt, t); },
      giu() { if (!partito) { partito = 1; prox = 60; car(''); } vy = -(262 - (3 - pal) * 6); sfx.tick(); note(76 + (n % 3) * 2, .05, .1); }, tasto(q, d) { if (d && (q === ' ' || q === 'arrowup')) { this.giu(); return 1; } } };
  } }); g.pet.root.visible = true; await P.chiuso; return fatto;
}
