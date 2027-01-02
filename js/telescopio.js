// Il telescopio di casa: si avvicina l'occhio, si trascina il dito e si gira per il cielo. La luna e una stella con le lentiggini ci sono sempre; gli altri astri arrivano quando Bea li compra dalla Professoressa Cometa.
import * as T from 'three';
import { U, clamp, lerp } from './core.js';
import { S, save } from './save.js';
import { AZIONI } from './interni.js';
import { aperto, VOCI } from './crescendo.js';
import { Astro } from './astri.js';
import { el, IC } from './ui.js';
import { sfx, note } from './audio.js';
const { sin, cos, tan, min, max, PI, hypot, abs, exp, acos } = Math, TAU = PI * 2, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
// chi, astro, verso, altezza, grandezza, a che punto è, nome, che cosa dire
const CIELO = [
  ['', 'luna', 0, .46, .25, 0, 'La luna', 'Uno dei crateri ha la forma giusta. Cercalo.'],
  ['', 'lentiggini', .92, .72, .17, 0, 'Una stella con le lentiggini', 'Le vengono quando prende troppo sole. Cioè sempre.'],
  ['cometa', 'cometa', -.85, .62, .19, 0, 'La cometa', 'La coda è lunga come tutta la strada che ha fatto.'],
  ['pianeta', 'pianeta', 1.75, .42, .30, 0, 'Il pianeta con gli anelli', 'Gli anelli sono di ghiaccio. Le lune ci pattinano intorno.'],
  ['cuorestelle', 'cuore', -1.75, .50, .30, 0, 'La nebulosa a cuore', 'Ogni puntino è una stella appena nata.'],
  ['galassia', 'galassia', 2.62, .68, .30, 0, 'La galassia', 'Per attraversarla la luce ci mette centomila anni.'],
  ['eclissi', 'eclissi', -2.62, .40, .27, 0, 'L’eclissi', 'La corona del sole si vede solo adesso.'],
  ['supernova', 'supernova', 2.2, 1.12, .27, 46, 'La supernova', 'Quello che resta di una stella. Niente male.'],
  ['buconero', 'buconero', -2.1, 1.12, .28, 0, 'Il buco nero', 'Da qui dentro non esce niente. Neanche i calzini.']];
// chi si sta ancora preparando si butta appena ha finito
const butta = A => { A.o.removeFromParent(); if (A.si) A.via(); else A.pr.then(() => A.via()); };
export function setup(g) {
  const st = g.st, M = g.magie; AZIONI.telescopio = { icon: 'cannocchiale', label: 'Guarda le stelle', pr: .1, r: 1.0, fn: () => guarda() }; g.telescopio = () => guarda();
  async function guarda() {
    if (g.ride || g.act || g.cine || g.shot || g.modal > 0 || !M?.voltaPer) return; g.modal++; sfx.whoosh?.(); document.body.classList.add('spia'); g.v.set(0, 0, 0); g.cine = dt => { g.hero.update(dt, 0, 0, 0); g.spd = 0; };
    const mio = CIELO.filter(c => !c[0] || aperto(c[0])), v = S.tele ||= { y: 0, p: .40 }, q = { y: v.y, p: v.p, f: 46, F: 40, vy: 0, vp: 0, t: 0 }; let chiuso = 0, ora = null, detto = null; const aspetta = S.seen.tele ? 0 : 4.5;
    const w = el('div', 'canno tele'); w.innerHTML = `<div class="cbuco"></div><div class="telag"></div><div class="cnome" role="status"><b></b><span></span></div><button class="tondo cesci" aria-label="Smetti di guardare">${IC.chiudi}</button><div class="czoom"><button class="tondo" aria-label="Ingrandisci">${IC.piu || '+'}</button><button class="tondo" aria-label="Allontana">${IC.meno || '−'}</button></div>`; document.body.append(w);
    const $ = s => w.querySelector(s), nome = $('.cnome'), nb = nome.querySelector('b'), ns = nome.querySelector('span'), dico = (a, b) => { nb.textContent = a; ns.textContent = b || ''; nome.classList.toggle('on', !!a); };
    // sul bordo della lente una lucina per ogni cosa da vedere: dice da che parte girarsi
    const segni = mio.map(() => { const i = el('i'); $('.telag').append(i); return i; });
    const zoom = k => { q.F = clamp(q.F * k, 15, 46); note(k < 1 ? 79 : 74, .06, .2); }, [zp, zm] = w.querySelectorAll('.czoom button'); zp.onclick = () => zoom(.66); zm.onclick = () => zoom(1.5); $('.cesci').onclick = () => esci();
    const dita = new Map(); let d0 = 1, f0 = 40; w.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); w.setPointerCapture?.(e.pointerId); dita.set(e.pointerId, [e.clientX, e.clientY]); if (dita.size === 2) { const [a, b] = [...dita.values()]; d0 = max(20, hypot(a[0] - b[0], a[1] - b[1])); f0 = q.F; } q.vy = q.vp = 0; });
    w.addEventListener('pointermove', e => { const o = dita.get(e.pointerId); if (!o) return; if (dita.size === 1) { const k = q.f * PI / 180 / innerHeight, dx = (e.clientX - o[0]) * k / max(.35, cos(q.p)), dy = (e.clientY - o[1]) * k; q.y += dx; q.p += dy; q.vy = lerp(q.vy, dx * 60, .3); q.vp = lerp(q.vp, dy * 60, .3); } dita.set(e.pointerId, [e.clientX, e.clientY]); if (dita.size === 2) { const [a, b] = [...dita.values()]; q.F = clamp(f0 * d0 / max(20, hypot(a[0] - b[0], a[1] - b[1])), 15, 46); } });
    const su = e => dita.delete(e.pointerId); w.addEventListener('pointerup', su); w.addEventListener('pointercancel', su); w.addEventListener('wheel', e => { e.preventDefault(); q.F = clamp(q.F * exp(e.deltaY * .0016), 15, 46); }, { passive: false }); const tasto = e => { if (e.key === 'Escape') esci(); }; addEventListener('keydown', tasto);
    // il cielo sta in una scena sua: la stanza intanto non si disegna
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(q.f, innerWidth / innerHeight, .1, 10), D = new T.Vector3(), G2 = { st, world: sc }; sc.background = new T.Color('#0d0a2c'); M.occhio = 1; const V = M.voltaPer(), k0 = { ...V.k }, padre = V.o.parent, vivi = new Map(); sc.add(V.o); Object.assign(V.k, { st: 1, buio: 1, vi: aperto('vialattea') ? .5 : .16, au: aperto('aurora') ? .34 : 0 }); V.tinta('smeraldo'); const pronta = V.pronta(); let t0 = performance.now();
    const angolo = c => { const D2 = [sin(c[2]) * cos(c[3]), sin(c[3]), cos(c[2]) * cos(c[3])]; return acos(clamp(D.x * D2[0] + D.y * D2[1] + D.z * D2[2], -1, 1)); };
    st.altro = () => { const n = performance.now(), dt = min(.05, (n - t0) / 1000), r = st.r; t0 = n; q.t += dt; U.uTime.value += dt; const [ix, iy] = g.stick(); q.y -= ix * dt * q.f * .035; q.p += iy * dt * q.f * .03; if (!dita.size) { q.y += q.vy * dt; q.p += q.vp * dt; const k = exp(-dt * 5); q.vy *= k; q.vp *= k; } q.p = clamp(q.p, .10, 1.36); q.f = lerp(q.f, q.F, 1 - exp(-dt * 8));
      const C = r.domElement; cam.aspect = C.width / C.height; cam.fov = cam.aspect < 1 ? 2 * Math.atan(tan(q.f * PI / 360) / max(.62, cam.aspect)) * 180 / PI : q.f; cam.updateProjectionMatrix(); D.set(sin(q.y) * cos(q.p), sin(q.p), cos(q.y) * cos(q.p)); cam.lookAt(D.x, D.y, D.z); V.passo(dt);
      // solo quello che è vicino allo sguardo resta acceso: il resto si butta e si rifà quando serve
      let b = null, m = 9; mio.forEach((c, i) => { const a = angolo(c), dentro = c[4] + q.f * PI / 360 * 1.4; let A = vivi.get(c); if (a < dentro && !A) { A = new Astro(G2, c[1]); A.metti(c[2], c[3], c[4], c[1] === 'cometa' ? -.3 : 0); A.f.value = c[5]; A.k = 0; vivi.set(c, A); A.pr = A.pronto().then(() => { A.si = 1; }); } else if (A && a > dentro + .10) { butta(A); vivi.delete(c); A = null; } if (A) { if (A.si) A.k = min(1, A.k + dt * 2.2); A.passo(dt, A.k); } if (a < m) { m = a; b = c; }
        const e = segni[i], h = dAng(q.y, c[2]), x = -h * cos(c[3]), y = c[3] - q.p, L = hypot(x, y) || 1, su2 = a > q.f * PI / 360 * .95; e.className = su2 ? 'on' : ''; if (su2) e.style.transform = `rotate(${Math.atan2(x, y)}rad) translateY(calc(var(--d) * -.385)) scale(${clamp(1.5 - a * .45, .6, 1.3)})`; });
      ora = b && m < max(.10, b[4] * .55) ? b : null; if (ora !== detto && q.t > aspetta) { detto = ora; if (ora) { dico(ora[6], ora[7]); note(81, .06, .5); note(88, .05, .7); } else dico(''); }
      r.setRenderTarget(null); r.render(sc, cam); };
    if (!S.seen.tele) { S.seen.tele = 1; dico('Trascina per girare nel cielo', 'Le lucine sul bordo dicono dove guardare'); }
    else if (mio.length < 4) dico('Nel cielo c’è posto', 'Altri astri li vende la Professoressa Cometa');
    function esci() { if (chiuso) return; chiuso = 1; v.y = q.y % TAU; v.p = q.p; save(); st.altro = null; for (const A of vivi.values()) butta(A); vivi.clear(); padre?.add(V.o); Object.assign(V.k, k0); V.o.visible = false; M.occhio = 0; w.remove(); removeEventListener('keydown', tasto); document.body.classList.remove('spia'); g.cine = null; setTimeout(() => { g.modal = max(0, g.modal - 1); }, 60); sfx.pop(); }
    await pronta; return { q, esci, vivi, mio };
  }
}
