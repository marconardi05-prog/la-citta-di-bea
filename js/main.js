// Si alza il sipario.
import * as T from 'three';
import { U, loadProps, clamp, lerp } from './core.js';
import { loadFigures } from './figure.js';
import { buildWorld } from './world.js';
import { Stage, TIERS, pickTier } from './stage.js';
import { Game } from './game.js';
import { UI, IC, el } from './ui.js';
import { S, load, save, link, today, cloud } from './save.js';
import * as AU from './audio.js';
import { P } from './map.js';
import { Specchio } from './acqua.js';
const $ = s => document.querySelector(s), qs = new URLSearchParams(location.search), nap = () => new Promise(r => setTimeout(r, 0));
// da dove si guarda la città dietro il sipario, prima di cominciare: [x, altezza, z, verso]
const GIRO = [[-66, 2.2, -21, 3.14], [-57, 2.2, 23, 0], [-57, 1.4, 19, 1.4], [20, 2.2, -40, -1.4], [84, 2.2, -31, 2.2], [8, 2.2, -8, 0], [48, 2.6, 30, 2.4], [58, 2.4, 78, .6], [-10, 2.4, 40, -.4], [-104, 2.4, -52, -.6], [14, 9, -86, 3.1], [-84, 2.2, -24, 1.2], [-66, 3, 150, 3.14], [-60, 26, 10, -.9]];
// se il telefono si riprende la scheda grafica (per esempio dopo tanto tempo in un'altra app) si salva e si ricomincia da qui
function custode(tela) { tela.addEventListener('webglcontextlost', e => { e.preventDefault(); save(true); let u = 0; try { u = +sessionStorage.getItem('bea-persa') || 0; sessionStorage.setItem('bea-persa', Date.now()); } catch { /* pazienza */ } if (Date.now() - u < 30000) return; const via = () => location.reload(); document.hidden ? document.addEventListener('visibilitychange', () => document.hidden || via()) : via(); }, true); }
async function boot() {
  load(); $('#ic1').innerHTML = IC.cuore; $('#ic2').innerHTML = IC.stella; $('#bpet').innerHTML = IC.tarta; $('#bmenu').innerHTML = IC.menu; const bar = $('#carica .barra i'), da = +window.daQui || 0, tick = async (t, k) => { $('#cpasso').textContent = t; bar.style.width = (da + (1 - da) * k) * 100 + '%'; await nap(); };
  const Q = { ...(TIERS[qs.get('q')] || TIERS[S.set.q] || TIERS[pickTier()]) }, st = new Stage(Q, $('#gioco'), qs.has('gr') ? +qs.get('gr') : S.set.gr?.[Q.name]); await tick('Pettino la tartarughina', .06); const ln = cloud.ready = link(); await Promise.all([loadFigures('', Q.name !== 'alta'), loadProps(''), document.fonts.load('40px "Grand Hotel"').catch(() => 0), document.fonts.load('600 16px Fredoka').catch(() => 0)]);
  const W = await buildWorld(st.scene, Q, '', tick), ui = new UI(); await Promise.race([ln, new Promise(r => setTimeout(r, 2500))]); const g = new Game(st, W, ui, Q); ui.wire(g); ui.baseMap(W.H1); window.G = g;
  const mods = await Promise.all(['./acts.js', './interni.js', './azioni.js', './museo.js', './giochifoto.js', './case.js', './life.js', './barca.js', './cinema.js', './giochi1.js', './giochi2.js', './giochi3.js', './giochi4.js', './isolagioco.js', './giostre.js', './svaghi.js', './baita.js', './cannocchiale.js', './tesoro.js', './cura.js', './guardaroba.js', './viaggio.js', './desideri.js', './mappa.js', './posta.js', './menu.js', './bordo.js', './extra.js', './panels.js'].map(m => import(m).catch(e => { console.error(m, e); return {}; }))); for (const m of mods) m.setup?.(g); g.lights?.(); ui.pts(S.pts); ui.hearts(S.hearts.slice(1).filter(Boolean).length);
  custode(st.r.domElement); st.citta(W.motore, [...W.ruota, W.caroG, W.sail, ...(W.ombrosi || [])]); W.galle = [...(W.galle || []), ...(W.boats || []), ...(W.anatre || [])]; st.acqua = new Specchio(W.motore, W, Q); if (st.r.compileAsync) { g.update(.016); W.motore.run(st.cam, st.r.domElement.height); await tick('Lucido le stelle', .84); await Promise.race([st.r.compileAsync(st.scene, st.cam), new Promise(r => setTimeout(r, 6000))]); } g.fx.burst(g.p.x, g.p.y + 1, g.p.z - 2, 6, ['#ffffff'], 1, .1, .4, 0); await st.riscalda(GIRO, k => { bar.style.width = (da + (1 - da) * (.86 + .13 * k)) * 100 + '%'; }); g.camera(.016);
  const ritmo = regola(st, Q, !qs.has('fermo')); g.ritmo = ritmo;
  let last = performance.now(), mt = 0; const loop = now => { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (document.hidden) return; if (g.ferma) { AU.tickMusic(); return; } const dt = Math.min(.05, raw), c0 = performance.now(); g.update(dt); mt += dt; if (mt > .08 && !g.inside) { mt = 0; ui.mini(g.p, g.head, g.yaw, g.pins?.() || [], U.uLit.value); } st.draw(); AU.tickMusic(); ritmo.conta(raw, performance.now() - c0, g.inside); }; requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) save(true); });
  await tick('Tutto pronto', 1); $('#carica .barra').style.display = 'none'; g.start ? g.start($('#via'), $('#cpasso')) : begin($('#via')); window.ready = 1;
  function begin(v) { v.append(el('button', 'bt', 'Entra', () => go())); } g.go = go;
  function go() { AU.start(); AU.vol(S.set.music, S.set.sfx); $('#carica').classList.add('via'); document.body.classList.remove('inizio'); g.begun?.(); }
}
// tiene il gioco fluido: se il telefono fatica scende di un gradino, se ha margine sale; se scendere non serve (per esempio col risparmio energetico) torna su
function regola(st, Q, attivo) {
  const o = { fps: 60, cpu: 0, conta }, fin = 60; let n = 0, acc = 0, cp = 0, buone = 0, brutte = 0, prova = null, tetto = 0, att = 2; const salva = () => { (S.set.gr ||= {})[Q.name] = st.gr; save(); };
  function conta(raw, cpu, dentro) { if (raw > .4) return; n++; acc += raw; cp += cpu; if (n < fin) return; const f = o.fps = n / acc; o.cpu = cp / n; n = 0; acc = 0; cp = 0; if (!attivo || dentro) return; if (att > 0) { att--; return; }
    if (prova) { const su = prova.v < 0; if (su ? f < 54 : f < prova.f * 1.07 && f < 54) { st.gradino(prova.da); if (su) tetto = prova.da; else att = 40; } salva(); prova = null; att = Math.max(att, 1); buone = brutte = 0; return; }
    if (f < 50) { buone = 0; if (++brutte >= 2) { const da = st.gr; if (st.gradino(da + 1)) prova = { da, f, v: 1 }; brutte = 0; att = 1; } } else if (f > 57) { brutte = 0; if (++buone >= 4 && st.gr > tetto) { const da = st.gr; if (st.gradino(da - 1)) prova = { da, f, v: -1 }; buone = 0; att = 1; } } else buone = brutte = 0; }
  return o;
}
boot().catch(e => { console.error(e); $('#cpasso').textContent = 'Qualcosa non è partito. Ricarica la pagina; se succede ancora, prova da un altro browser.'; });