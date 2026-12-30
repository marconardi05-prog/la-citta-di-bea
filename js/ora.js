// Il giorno della città dura venti minuti, come su Minecraft: dieci di luce, uno e mezzo di tramonto, sette di notte, uno e mezzo di alba.
// Il tempo passa solo mentre si gioca. Chi dorme di notte si sveglia all'alba; chi dorme di giorno, quando è quasi buio.
import { S } from './save.js';
import { U, clamp, ss } from './core.js';
const NOTTE = .92, LUCE = 600, TRAMONTO = 90, BUIO = 420, ALBA = 90, SERA = LUCE + TRAMONTO; export const CICLO = SERA + BUIO + ALBA;
// quanto è buio al secondo s del ciclo: 0 pieno giorno, .92 notte
export const buio = s => NOTTE * (s < LUCE ? 0 : s < SERA ? ss(0, 1, (s - LUCE) / TRAMONTO) : s < SERA + BUIO ? 1 : 1 - ss(0, 1, (s - SERA - BUIO) / ALBA));
export const cielo = () => S.set.sky === 'giorno' ? 0 : S.set.sky === 'notte' ? NOTTE : buio(S.ora || 0);
// il sole tramonta a ovest, dietro la città, e sorge a est, dietro il castelletto
const lato = () => { U.uAlba.value = (S.ora || 0) > SERA + BUIO / 2 ? 1 : 0; };
export const alba = () => { S.ora = CICLO - ALBA * .42; lato(); };
export const dormito = n => { if (n < .4) S.ora = LUCE + TRAMONTO * .78; else alba(); };
export function setup(g) {
  let t = 0; g.ups.push(dt => {
    if (g.act || g.gioco) return; const q = S.sto, s = (S.ora || 0) + dt;
    // finché c'è la guida il sole aspetta: tramonta quando è ora di andare a dormire
    S.ora = q?.g > 5 ? s % CICLO : q?.g === 5 ? Math.max(s, LUCE) % CICLO : Math.min(s, LUCE - 1);
    if ((t -= dt) > 0) return; lato(); const d = g.night() - g.st.n; if (Math.abs(d) < .002 || g.magie?.sera?.() || g.cine) { t = .5; return; }
    t = Math.abs(d) > .012 ? .05 : .25; g.st.night(g.st.n + clamp(d, -.006, .006));
  });
}
