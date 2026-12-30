// Attrezzi per arredare le case: mobili alle pareti, tele, animazioni brevi, cose nascoste da ritrovare.
import * as T from 'three';
import { mixc, lerp } from './core.js';
import { quadroTex } from './quadri.js';
import { unaAlGiorno, giro } from './azioni.js';
import { sfx } from './audio.js';
export const PI = Math.PI, TAU = PI * 2, W0 = '#fffaf0', GOLD = '#ffc83d', LEAF = ['#2f9e44', '#46b84f', '#6fcf4a', '#2b8a55'], FL = ['#ff3f66', '#ffc21f', '#ffffff', '#a558ff', '#ff7a2a', '#ff7fb0', '#4f9cff'], { sin, cos } = Math;
export const eio = k => k * k * (3 - 2 * k);
// ================================================================ attrezzi per arredare
// un mobile sulla parete di fianco: q = -1 sinistra, 1 destra; f da -2.4 (in fondo) a 2.4 (davanti)
export const L = (r, q, n, f, o) => r.alla(q > 0 ? 2 : 1, n, q * f, o);
export const QD = (r, k, u, y, w, q, st = 1) => r.quadro(k, u, y, w, w, quadroTex(q, 256), { stile: st });
export const QL = (r, q, f, y, w, n, st = 1) => QD(r, q > 0 ? 2 : 1, q * f, y, w, n, st);
export const tela = (r, px, py, f) => { const k = document.createElement('canvas'); k.width = px; k.height = py; f(k.getContext('2d'), px, py); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; r.tex.push(t); return t; };
export const lastra = (r, t, w, h, x, y, z, ry = 0, { tra, rx = 0, p, m = {} } = {}) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !!tra, depthWrite: !tra, ...m })); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); (p || r.root).add(o); return o; };
// una cosa che dura un po' e poi finisce
export const anima = (r, sec, f, fine) => { let t = 0; const q = dt => { t += dt; const k = Math.min(1, t / sec); f(k, t); if (k >= 1) { const i = r.upd.indexOf(q); if (i >= 0) r.upd.splice(i, 1); fine?.(); } }; r.upd.push(q); return q; };
export const tra = (r, ms, f) => setTimeout(() => { if (r.g.inside === r) f(); }, ms);
export const dice = (r, k, L) => r.g.say('pet', giro(k, L));
// un premio al giorno per casa, poi solo gioia
export const premio = (r, k, n) => { const g = r.g; g.hero.joy = 2; g.pet.joy = 2; if (unaAlGiorno(k + r.j)) { g.gain(n, g.p.x, g.p.y + 1, g.p.z); return true; } sfx.star(); return false; };
export const scoppio = (g, x, y, z, n = 14, c = ['#ffe9a0', '#ffd0e0', '#ffffff'], v = 1.7, s = .12, l = .9, gr = 2) => g.fx.burst(x, y, z, n, c, v, s, l, gr);
// un materiale che si accende (luci di scena, cerchi sul pavimento)
export const luminoso = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false });
const DISCO = new T.CircleGeometry(1, 28); DISCO.keep = true; export const cerchio = (r, x, y, z, R, c, o = .5) => { const m = new T.Mesh(DISCO, luminoso(c, o)); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.scale.setScalar(R); m.renderOrder = 1; r.root.add(m); return m; };
// cose sparse per la stanza da ritrovare: posti = [[x, y, z, ry]], forma(G, i), fine() quando ci sono tutte
export function cerca(r, { nome, posti, forma, label, icon = 'occhio', voce, fine, subito = true, ev }) {
  const g = r.g, Q = { k: 0, on: subito, L: [] }; Q.L = posti.map(([x, y, z, ry = 0, px = x, pz = z], i) => { const m = r.pezzo(G => forma(G, i), x, y, z, ry), e = { m, ok: 0, y }; e.t = r.cosa({ x: px, z: pz, r: .92, pr: .35, icon, label: Array.isArray(label) ? label[i] : label, off: !subito, fn: () => { if (e.ok) return; e.ok = 1; e.t.off = true; Q.k++; Q.da = performance.now(); sfx.star(); g.hero.joy = 1; const q = [m.position.x, m.position.y, m.position.z]; anima(r, .55, k => { const u = eio(k); m.position.set(lerp(q[0], g.p.x, u), lerp(q[1], g.p.y + 1.0, u) + sin(k * PI) * .5, lerp(q[2], g.p.z, u)); m.scale.setScalar(1 - k * .85); m.rotation.y += .2; }, () => { m.visible = false; }); scoppio(g, x, y + .2, z, 10); if (nome) g.ui.toast(`${nome}: ${Q.k} di ${posti.length}`, icon, 1900); voce?.(i, Q.k); if (Q.k >= posti.length) tra(r, 900, fine); } }); return e; });
  const zero = () => { Q.k = 0; Q.L.forEach((e, i) => { e.ok = 0; e.t.off = !Q.on; e.m.visible = Q.on; Q.da = performance.now(); e.m.scale.setScalar(1); e.m.position.set(posti[i][0], posti[i][1], posti[i][2]); }); }; Q.via = () => { Q.on = true; zero(); }; /* a che punto è: lo legge la riga della missione. Dopo mezzo minuto senza trovare niente, la freccia ne indica uno */ if (nome && ev) (r.passi ||= {})[ev] = () => { if (!Q.on || Q.k >= posti.length) return null; const e = performance.now() - (Q.da || 0) > 3e4 ? Q.L.filter(e => !e.ok).sort((a, b) => Math.hypot(a.t.x - g.p.x, a.t.z - g.p.z) - Math.hypot(b.t.x - g.p.x, b.t.z - g.p.z))[0] : null; return { t: `${nome} trovati: ${Q.k} su ${posti.length}`, p: e ? [e.m.position.x, e.m.position.y + .9, e.m.position.z] : null }; }; if (!subito) for (const e of Q.L) e.m.visible = false; r.entra.push(() => { if (Q.k >= posti.length) zero(); });
  r.upd.push((dt, t) => Q.L.forEach((e, i) => { if (!e.ok && Q.on) { e.m.rotation.z = sin(t * 5 + i * 2) * .10 * Math.max(0, sin(t * .9 + i * 2.1)); } })); return Q;
}
// un alone morbido e tondo, per far notare una cosa
let BG = null; export const bagliore = () => { if (BG) return BG; const k = document.createElement('canvas'); k.width = k.height = 128; const c = k.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 63); for (const [t, a] of [[0, .95], [.18, .74], [.38, .40], [.62, .14], [.82, .035], [1, 0]]) g.addColorStop(t, `rgba(255,250,222,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.keep = true; BG = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }); return BG; };
// una scritta che galleggia sopra un punto della stanza per qualche istante
const VP = new T.Vector3(); let nF = 0;
export function fumo(r, testo, x, y, z, ms = 900, id = 'fumo' + (nF++ % 3)) { const g = r.g; let t = ms / 1000; const via = () => { const i = r.upd.indexOf(q); if (i >= 0) r.upd.splice(i, 1); g.ui.bubble(id, ''); }, q = dt => { VP.set(x, y + (ms / 1000 - t) * .35, z).project(g.cam); g.ui.bubble(id, testo, (VP.x * .5 + .5) * innerWidth, (.5 - VP.y * .5) * innerHeight); if ((t -= dt) < 0) via(); }; r.upd.push(q); setTimeout(via, ms + 700); }
// chi sta seduto o a letto non si gira come gli altri: lo si mette in posa a ogni passo
export const inPosa = (a, x, y, z, rx, ry, rz = 0) => { a.passi = (dt, t) => { a.o.position.set(x, y, z); a.o.rotation.set(rx, ry, rz, 'YXZ'); a.posa?.(dt, t); }; };
// ---- davanti: una fioriera lunga quanto la casa
export function davanti(r, c, j) { const G = r.F, W = r.w + .5, z = r.d / 2 + .30, n = 44; G.box(0, -.34, z, W, .26, .30, mixc(c, '#ffffff', .20), { b: .03 }); G.box(0, -.13, z, W + .06, .05, .36, W0, { b: .015 }); G.box(0, -.10, z, W - .04, .05, .30, '#2f8f44', { b: .02 }); for (let i = 0; i < 9; i++) { G.at((i - 4) * W / 9, -.21, z + .155); const k = (j + i) % 2; G.shape(k ? 'cuore' : 'stella', k ? { rosa: W0 } : { oro: '#ffe08a' }, 0, 0, 0, .14); G.up(); } for (let i = 0; i < n * 2; i++) { const x = ((i + .5) / n / 2 - .5) * (W - .1), h = sin(i * 2.7 + j) * .018; G.ball(x, -.052 + h, z + (i % 2 ? .075 : -.06) + sin(i * 5.1) * .025, .088, LEAF[(i * 3 + j) % 4], 6, .72); } for (let i = 0; i < n; i++) { const f = FL[(i * 3 + j) % 7], x = ((i + .5) / n - .5) * (W - .14), y = .018 + sin(i * 2.7 + j) * .018, Z = z + (i % 2 ? .085 : -.05), R = .036 + (i % 3) * .005; for (let e = 0; e < 5; e++) { const a = e / 5 * TAU + i; G.ball(x + cos(a) * R * 1.2, y, Z + sin(a) * R * 1.2, R, f, 6, .7); } G.ball(x, y + .018, Z, R * .85, f === '#ffc21f' ? '#ff7a2a' : GOLD, 6); } }
