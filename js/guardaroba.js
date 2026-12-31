// Il guardaroba: Bea dal vivo a sinistra, che si gira con il dito; a destra tutto quello che ha comprato in città.
import * as T from 'three';
import { clamp, lerp } from './core.js';
import { SIGNS } from './house.js';
import { BASCHI, BERRETTI, LANA, CAPPOTTI, SPILLE, PROFUMI, PERTARTA, MERCE, figurina, indossa, addosso, mio, DALCHIANTI, DASLURP, MAGICI, suoi } from './compra.js';
import { angolo } from './cura.js';
import { ZAINI } from './zainetto.js';
import { GUSCI } from './gusci.js';
import { VOCI } from './crescendo.js';
import { IC, el } from './ui.js';
import { sfx, seq } from './audio.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, ss = k => k * k * (3 - 2 * k), V = new T.Vector3();
const REP = [['Baschi', 'stella', BASCHI], ['Cappotti', 'abito', CAPPOTTI], ['Lana', 'gomitolo', [...BERRETTI, ...LANA]], ['Spille', 'fiore', SPILLE], ['Zaini', 'zaino', ZAINI], ['Tarta', 'tarta', [...PERTARTA, ...GUSCI]], ['Scie', 'onde', PROFUMI], ['Magie', 'stella', MAGICI]];
const SIM = { 'cappotto:stelle': 'cappotto', 'testa:corona': 'corona', 'dorso:ali': 'ali', 'dorso:mantello': 'mantello' }, costa = a => a.p || VOCI[SIM[a.id]]?.p;
const dove = a => { if (a.k === 'tricorno') return 'Capitan Baffetto'; if (SIM[a.id]) return 'il carretto di Cometa'; if (DALCHIANTI(a)) return 'Al Chianti'; if (DASLURP(a)) return 'Slurp'; if (a.t === 'tarta' || a.t === 'guscio') return 'La Bottega della Tartarughina'; const k = MERCE.findIndex(L => L.some(x => x.id === a.id)); return k === 16 ? 'Canale d’Agordo' : k >= 0 ? SIGNS[k] : 'in bottega'; };
export function guardaroba(g, o = {}) {
  if (g.modal || g.busy || g.cine || g.act || g.ride) return; const P = g.p, In = g.inside, dir = o.dir ?? angolo(g, .5, 1.9); if (dir == null) { g.say('pet', 'Per provarsi i vestiti serve un po’ più di spazio.'); return; }
  let t = 0, giro = 0, vg = 0, spin = 0, quale = 0, chiuso = 0; const cam = g.cam, e0 = cam.position.clone(), l0 = g.tgt.clone(), E = new T.Vector3(), L = new T.Vector3(), s0 = sin(dir), c0 = cos(dir), por = () => cam.aspect < .85;
  g.modal++; g.ui.action(null); g.v.set(0, 0, 0); g.head = dir; g.petFly = 1; document.body.classList.add('guarda'); sfx.cigola?.(1);
  const w = el('div', 'armw'), A = el('section', 'arma'), nav = el('nav'), box = el('div', 'capi'), ch = el('button', 'tondo chiudi', IC.chiudi, () => via()); ch.setAttribute('aria-label', 'Chiudi l’armadio'); A.setAttribute('aria-label', 'Il guardaroba'); A.append(nav, box, ch); w.append(A); document.body.append(w); requestAnimationFrame(() => w.classList.add('on'));
  const bs = REP.map(([n, ic], i) => { const b = el('button', '', '<span></span>', () => { sfx.pop(); mostra(i); }); b.querySelector('span').textContent = n; nav.append(b); return b; });
  function mostra(i) { quale = i; bs.forEach((b, k) => b.classList.toggle('on', k === i)); box.innerHTML = ''; box.scrollTop = 0; const C = [...REP[i][2], ...(i === 2 ? suoi() : [])].sort((a, b) => mio(b.id) - mio(a.id)), cs = []; const agg = () => cs.forEach(([a, c]) => { const ho = mio(a.id), su = addosso(a); c.classList.toggle('on', ho && su); c.classList.toggle('no', !ho); c.querySelector('small').textContent = ho ? su && /tarta|scia|lana|testa|dorso/.test(a.t) ? 'tocca per togliere' : '' : costa(a) ? `${dove(a)} · ${costa(a)}` : dove(a); }); C.forEach((a, k) => { const c = el('button', 'capo', '<span></span><b></b><small></small>'); c.querySelector('b').textContent = a.n; const f = c.querySelector('span'); setTimeout(() => { if (f.isConnected) f.append(figurina(g, a)); }, 20 + k * 25); c.onclick = () => { if (!mio(a.id)) { sfx.no(); g.ui.toast(DALCHIANTI(a) ? 'Si vince servendo ai tavoli Al Chianti' : DASLURP(a) ? 'Si vince dietro al bancone di Slurp' : `Si compra da ${dove(a)}: ${costa(a)} stelline`, 'borsa'); return; } if (addosso(a) && !/tarta|scia|lana|testa|dorso/.test(a.t)) { g.hero.joy = 1; return; } indossa(g, a); sfx.velluto?.(); seq([76, 79, 84], .07, .14); spin = 1; g.fx.burst(P.x, P.y + .7, P.z, 24, ['#ffe27a', '#ffffff', '#ffb3cf'], 1.8, .13, .9, .6); agg(); }; box.append(c); cs.push([a, c]); }); agg(); }
  mostra(o.tab || 0);
  // girare Bea col dito
  let px = null; w.addEventListener('pointerdown', e => { if (e.target !== w) return; px = e.clientX; w.setPointerCapture?.(e.pointerId); }); w.addEventListener('pointermove', e => { if (px == null) return; vg = (e.clientX - px) * .012; giro += vg; px = e.clientX; }); const su = () => { px = null; }; w.addEventListener('pointerup', su); w.addEventListener('pointercancel', su);
  const vista = k => { const W = innerWidth, H = innerHeight, a = por() ? [0, .24 * H * k] : [.285 * W * k, 0]; cam.setViewOffset(W, H, a[0], a[1], W, H); };
  g.shot = dt => { t += dt; const k = ss(clamp(t / .8)); if (px == null) { giro += vg; vg *= Math.exp(-dt * 4); if (t > 1.2 && Math.abs(vg) < .002) giro += (Math.round(giro / (2 * PI)) * 2 * PI + sin(t * .5) * .35 - giro) * Math.min(1, dt * .8); } if (spin > 0) spin = Math.max(0, spin - dt * 1.25); const D = por() ? 2.35 : 1.72; E.set(P.x + s0 * D, P.y + .62, P.z + c0 * D); L.set(P.x, P.y + .50, P.z); cam.position.lerpVectors(e0, E, k); V.lerpVectors(l0, L, k); vista(k); cam.lookAt(V); const R = g.hero.root; R.visible = true; R.rotation.y = dir + giro + ss(1 - spin) * 2 * PI * (spin > 0 ? 1 : 0); if (REP[quale][0] === 'Tarta') { pg.x = P.x + s0 * .58 - c0 * .20; pg.z = P.z + c0 * .58 + s0 * .20; pg.y = P.y + .16; } else { pg.x = P.x - c0 * .42 - s0 * .05; pg.z = P.z + s0 * .42 - c0 * .05; pg.y = P.y + .66; } }; const pg = g.petGo = { x: P.x - c0 * .56, y: P.y + .62, z: P.z + s0 * .56, ry: dir };
  function via() { if (chiuso) return; chiuso = 1; cam.clearViewOffset(); g.shot = null; g.petGo = null; g.hero.root.rotation.y = g.head; w.classList.remove('on'); setTimeout(() => w.remove(), 320); document.body.classList.remove('guarda'); g.modal = Math.max(0, g.modal - 1); g.tgt.set(P.x, P.y + 1, P.z); g.hero.joy = 1; o.dopo?.(); }
  return { via };
}
export function setup(g) { g.guardaroba = o => guardaroba(g, o); }
