// Il bordo dello schermo. Nell'app, sopra il gioco resta la striscia con la ✕: prende il colore di sfondo della pagina.
// Qui ci facciamo continuare quello che si vede in cima al gioco: il cielo, la stanza, la schermata aperta.
import * as T from 'three';
import { clamp } from './core.js';
import { S } from './save.js';
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), C = new T.Color(), D = new T.Vector3();
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// lo stesso cielo disegnato in world.js: y = altezza della direzione (0 orizzonte, 1 in alto), n = notte
export function cielo(d, n) {
  const y = d.y; let a = mix([1, .80, .56], [1, .66, .68], ss(-.05, .07, y)); a = mix(a, [.52, .82, 1], ss(.05, .23, y)); a = mix(a, [.10, .44, .95], ss(.20, .85, y));
  let b = mix([.98, .58, .68], [.52, .38, .80], ss(-.05, .16, y)); b = mix(b, [.20, .20, .56], ss(.12, .42, y)); b = mix(b, [.075, .085, .30], ss(.36, .9, y));
  let c = mix(a, b, n); const s = Math.max(0, d.x * -.8056 + y * .1119 + d.z * .5818), k = (s ** 9 * .30 + s ** 90 * .55) * (1 - n * .8); c = [c[0] + k, c[1] + k * .66, c[2] + k * .30];
  c = mix(c, mix([1, .97, .96], [.62, .50, .86], n), .10 * ss(0, .10, y) * (1 - ss(.18, .55, y))); C.setRGB(Math.min(1, c[0]), Math.min(1, c[1]), Math.min(1, c[2])); return rgb('#' + C.getHexString());
}
// le schermate che coprono il gioco: [colore in cima, quanto coprono]
const STRATI = { velo: ['#4a2860', .34], vedi: ['#421a48', .90], proiez: ['#160a18', 1], tes: ['#4a2338', .80], sonno: ['#261854', .62], mappa: ['#cfd0fa', 1], curaw: ['#78326e', .16], nube: ['#ffeef6', 1], orol: ['#3a2350', .75], canno: ['#1a1030', 1] };
export const puo = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), pieno = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
// schermo intero vero, dove il telefono o il computer lo permettono (va chiesto con un tocco)
export async function intero(on = !pieno()) { const d = document.documentElement; try { if (on) await (d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen?.()); else await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen?.()); } catch { /* qui non si può: pazienza */ } }
export function setup(g) {
  const root = document.documentElement, orlo = document.createElement('div'); orlo.id = 'orlo'; document.querySelector('#gioco').append(orlo); const pan = document.querySelector('#pannelli'); let ora = null; const tocco = matchMedia('(pointer: coarse)').matches;
  // c'è una striscia sopra di noi? (la pagina è più bassa dello schermo)
  const striscia = () => { const w = screen.width, h = screen.height, L = innerWidth > innerHeight ? Math.min(w, h) : Math.max(w, h); return tocco && !pieno() && L - innerHeight > 24; }, mis = () => orlo.classList.toggle('on', striscia()); mis(); addEventListener('resize', mis); document.addEventListener('fullscreenchange', mis);
  const stanza = r => { if (r.bordo) return rgb(r.bordo); const s = r.sfondo; if (!s) return [42, 28, 52]; if (s.isColor) return rgb('#' + s.getHexString()); if (!s.userData.su) { try { s.userData.su = [...s.image.getContext('2d').getImageData(0, 0, 1, 1).data].slice(0, 3); } catch { s.userData.su = [42, 28, 52]; } } return s.userData.su; };
  function scelta() {
    if (g.ui.tenda) return rgb('#ff9dba'); let c; const e = g.cam.matrixWorld.elements, t = Math.tan(g.cam.fov * Math.PI / 360) * 1.06;
    if (g.inside) c = stanza(g.inside); else { D.set(-e[8] + e[4] * t, -e[9] + e[5] * t, -e[10] + e[6] * t).normalize(); c = cielo(D, g.st.n); }
    for (const q of [...document.body.children, ...pan.children]) { const k = q.classList[0]; if (!k || !q.classList.contains('on')) continue; if (k === 'gioco') { if (q.dataset.su) c = rgb(q.dataset.su); } else if (STRATI[k]) c = mix(c, rgb(STRATI[k][0]), STRATI[k][1]); }
    return c;
  }
  const dipingi = () => { if (document.hidden) return; const c = scelta(); if (ora && Math.max(...c.map((v, i) => Math.abs(v - ora[i]))) < 2.5) return; ora = c; const h = hex(c); root.style.backgroundColor = h; if (orlo.classList.contains('on')) orlo.style.background = `linear-gradient(${h},${h}b8 26%,${h}48 62%,${h}00)`; };
  g.bordo = { dipingi, cielo, get colore() { return ora && hex(ora); } }; addEventListener('resize', () => { ora = null; });
  const via = g.begun; g.begun = () => { via?.(); if (tocco && puo() && S.set.pieno !== 'no') intero(true); dipingi(); setInterval(dipingi, 250); };
}
