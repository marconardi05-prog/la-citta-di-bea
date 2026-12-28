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
import { regola } from './ritmo.js';
import { guardia } from './guardia.js';
const $ = s => document.querySelector(s), qs = new URLSearchParams(location.search), nap = ms => new Promise(r => setTimeout(r, ms));
// da dove si guarda la città dietro il sipario, prima di cominciare: [x, altezza, z, verso]
const GIRO = [[-66, 2.2, -21, 3.14], [-57, 2.2, 23, 0], [-57, 1.4, 19, 1.4], [20, 2.2, -40, -1.4], [84, 2.2, -31, 2.2], [8, 2.2, -8, 0], [48, 2.6, 30, 2.4], [58, 2.4, 78, .6], [-10, 2.4, 40, -.4], [-119.5, 2.2, 46, 1.57], [-112, 2.4, 36, 0], [-96, 2.4, -28, -2.4], [14, 9, -86, 3.1], [-84, 2.2, -24, 1.2], [-66, 3, 150, 3.14], [-60, 26, 10, -.9]];
// se il telefono si riprende la scheda grafica (per esempio dopo tanto tempo in un'altra app) si salva e si ricomincia da qui
function custode(tela) { tela.addEventListener('webglcontextlost', e => { e.preventDefault(); guardia.caduta('scheda grafica'); save(true); let u = 0; try { u = +sessionStorage.getItem('bea-persa') || 0; sessionStorage.setItem('bea-persa', Date.now()); } catch { /* pazienza */ } if (Date.now() - u < 30000) return; const via = () => location.reload(); document.hidden ? document.addEventListener('visibilitychange', () => document.hidden || via()) : via(); }, true); }
async function boot() {
  guardia.apri(); if (guardia.n > 1 && !window.insisti) return stanco(); load(); $('#ic2').innerHTML = IC.stella; $('#bpet').innerHTML = IC.tarta; $('#bmenu').innerHTML = IC.menu; const bar = $('#carica .barra i'), da = +window.daQui || 0, tick = async (t, k) => { guardia.passo(t); $('#cpasso').textContent = t; bar.style.width = (da + (1 - da) * k) * 100 + '%'; await nap(guardia.liv && t !== ora ? 240 : 0); ora = t; }; let ora = ''; // dopo una caduta si va più piano: fra un passo e l'altro il telefono ha il tempo di liberare la memoria
 
  const Q = { ...(TIERS[qs.get('q')] || guardia.liv && TIERS.leggera || TIERS[S.set.q] || TIERS[pickTier()]) }; if (guardia.liv > 1) Object.assign(Q, { ombra: 1024, stanza: 512, liscio: false, corto: true, da: 4 }); guardia.passo('apro la scheda grafica', Q.name + guardia.liv); const st = new Stage(Q, $('#gioco'), qs.has('gr') ? +qs.get('gr') : Q.corto ? null : S.set.gr?.[Q.name + 2]); await tick('Pettino la tartarughina', .06); const ln = cloud.ready = link(); await Promise.all([loadFigures('', Q.name !== 'alta'), loadProps(''), document.fonts.load('40px "Grand Hotel"').catch(() => 0), document.fonts.load('600 16px Fredoka').catch(() => 0)]);
  Q.r = st.r; const W = await buildWorld(st.scene, Q, '', tick), ui = new UI(); await Promise.race([ln, new Promise(r => setTimeout(r, 2500))]); const g = new Game(st, W, ui, Q); ui.wire(g); ui.baseMap(W.H1); window.G = g;
  const mods = await Promise.all(['./borsellino.js', './acts.js', './interni.js', './azioni.js', './azioni2.js', './museo.js', './giochifoto.js', './case.js', './casa.js', './mobilia.js', './arreda.js', './life.js', './parchi.js', './barca.js', './cinema.js', './giochi1.js', './giochi2.js', './giochi3.js', './giochi4.js', './isolagioco.js', './giostre.js', './svaghi.js', './baita.js', './ristorante.js', './chiosco.js', './bilbo.js', './kart.js', './sci.js', './magie.js', './bacchetta.js', './cannocchiale.js', './tesoro.js', './cura.js', './guardaroba.js', './viaggio.js', './bottega.js', './traguardi.js', './desideri.js', './giorno.js', './mappa.js', './posta.js', './firmamento.js', './missioni.js', './menu.js', './bordo.js', './extra.js', './panels.js'].map(m => import(m).catch(e => { console.error(m, e); return {}; }))); for (const m of mods) m.setup?.(g); g.lights?.(); ui.pts(S.pts); ui.hearts(S.hearts.slice(1).filter(Boolean).length);
  custode(st.r.domElement); st.citta(W.motore, [...W.ruota, W.caroG, ...(W.ombrosi || [])]); W.galle = [...(W.galle || []), ...(W.boats || []), ...(W.anatre || [])]; st.acqua = new Specchio(W.motore, W, Q); if (st.r.compileAsync && !Q.corto) { g.update(.016); W.motore.run(st.cam, st.r.domElement.height); await tick('Lucido le stelle', .84); await Promise.race([st.r.compileAsync(st.scene, st.cam), new Promise(r => setTimeout(r, 6000))]); } g.fx.burst(g.p.x, g.p.y + 1, g.p.z - 2, 6, ['#ffffff'], 1, .1, .4, 0); await st.riscalda(Q.corto ? GIRO.slice(0, 2) : GIRO, k => { bar.style.width = (da + (1 - da) * (.86 + .13 * k)) * 100 + '%'; }); st.giu = false; st.resize(); g.camera(.016);
  const ritmo = regola(st, Q.scala, { attivo: !qs.has('fermo'), cima: Q.cima, fermo: () => document.body.classList.contains('inizio') || !!ui.tenda || !!g.cine, salva: () => { const G = S.set.gr ||= {}; delete G[Q.name]; G[Q.name + 2] = st.grs.slice(); save(); } }); g.ritmo = ritmo;
  let last = performance.now(), mt = 0; const loop = now => { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (document.hidden) return; if (g.ferma) { AU.tickMusic(); return; } const dt = Math.min(.05, raw), c0 = performance.now(); g.update(dt); mt += dt; if (mt > .08 && !g.inside && !g.corsa) { mt = 0; ui.mini(g.p, g.head, g.yaw, g.pins?.() || [], U.uLit.value); } st.draw(); AU.tickMusic(); ritmo.conta(raw, performance.now() - c0, g.corsa ? 2 : g.inside ? g.inside.ritmo ?? 1 : 0); }; requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) save(true); });
  await tick('Tutto pronto', 1); guardia.gioca(() => g.corsa ? g.corsa.sci ? 'sci' : 'kart' : g.gioco ? 'minigioco' : g.inside ? 'stanza ' + (g.inside.id ?? '') : 'città'); $('#carica .barra').style.display = 'none'; g.start ? g.start($('#via'), $('#cpasso')) : begin($('#via')); window.ready = 1;
  function begin(v) { v.append(el('button', 'bt', 'Entra', () => go())); } g.go = go;
  function go() { AU.start(); AU.vol(S.set.music, S.set.sfx); $('#carica').classList.add('via'); document.body.classList.remove('inizio'); g.begun?.(); }
}
// due aperture finite male di fila: meglio fermarsi e dirlo che girare in tondo
function stanco() { $('#cpasso').textContent = 'Il telefono ha poca memoria libera. Chiudi le altre app e le altre pagine aperte, poi tocca Riprova.'; $('#carica .barra').style.display = 'none'; $('#via').textContent = ''; $('#via').append(el('button', 'bt', 'Riprova', () => { window.insisti = 1; $('#via').textContent = ''; $('#carica .barra').style.display = ''; boot().catch(guaio); })); const u = guardia.storia.at(-1); if (u) $('#via').append(el('small', 'cnota', `${u[0]} · ${u[2]} · ${u[3]}`)); window.ready = 1; }
const guaio = e => { console.error(e); $('#cpasso').textContent = 'Qualcosa non è partito. Ricarica la pagina; se succede ancora, prova da un altro browser.'; };
boot().catch(guaio);