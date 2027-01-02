// Il diario di bordo: salvato sul dispositivo e, se disponibile, nello spazio privato di chi gioca.
// ver 2 = la città nuova: si riparte da zero, una volta sola. Il diario di prima resta intero in una copia a parte
// la versione di prova (cartella prova/) scrive in un diario tutto suo
export const DEMO = globalThis.document?.documentElement?.dataset?.demo != null;
// nella prova non c'è niente di chiuso, a meno che non si sia scelto di partire dall'inizio come Bea
export const libera = () => DEMO && S.demo === 1;
export const KEY = DEMO ? 'bea-prova-1' : 'citta-della-luce-1'; const PRIMA = KEY + '-prima', VER = 2;
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const START = () => ({ v: 1, ver: VER, t: 0, name: '', pet: '', hearts: [1, 0, 0, 0, 0, 0, 0, 0, 0], pts: 0, tot: 0, day: '', stars: [], cats: [], dig: [], fish: {}, best: {}, songs: {}, plots: [], look: null, own: [], wishes: [], streak: 0, days: 0, read: [], care: { fame: .8, gioia: .8, energia: 1, amore: 0, t: 0 }, food: { macaron: 3, croissant: 1, fragola: 0 }, pos: null, preferite: [], visti: {}, stanze: {}, seen: {}, n: {}, set: { music: .7, sfx: 1, q: '' } });
export const S = START();
const merge = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') merge(a[k], b[k]); else a[k] = b[k]; };
let tm = 0, db = null, me = null, busy = false, dirty = false; export const cloud = { db: null, me: null, ready: null, on: null };
// due copie: se la prima è rovinata si riparte dalla seconda, che è quella dell'ultima apertura riuscita
const leggi = k => { try { const s = localStorage.getItem(k), v = s && JSON.parse(s); return v && v.v ? [v, s] : null; } catch { return null; } };
function rinasci([v, s]) { try { if (!localStorage.getItem(PRIMA)) localStorage.setItem(PRIMA, s); } catch { /* pieno o vietato */ } for (const k of ['name', 'pet', 'read', 'preferite', 'set']) if (v[k] != null) S[k] = v[k]; delete S.set.sky; S.prima = 1; try { localStorage.removeItem(KEY + '-copia'); localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* pieno o vietato */ } return S; }
export function load() { const a = leggi(KEY) || leggi(KEY + '-copia'); if (a && (a[0].ver || 1) < VER) return rinasci(a); if (a) { merge(S, a[0]); try { localStorage.setItem(KEY + '-copia', a[1]); } catch { /* pieno o vietato */ } } return S; }
async function push() { if (!db || !me) return; if (busy) { dirty = true; return; } busy = true; try { await db.doc(`data/users/${me}/diario`).set({ json: JSON.stringify(S), t: S.t }); } catch { /* riproveremo al prossimo salvataggio */ } busy = false; if (dirty) { dirty = false; setTimeout(push, 4000); } }
let pt = 0, chiuso = 0, dopo = null; export const suSalva = f => { dopo = f; }, blocca = () => { chiuso = 1; }; /* si sta riaprendo con un'altra partita: da qui non si scrive più */
export function save(now) { if (chiuso) return; S.t = Date.now(); clearTimeout(tm); tm = setTimeout(() => { if (chiuso) return; dopo?.(now); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* pieno o vietato */ } if (Date.now() - pt > 15000 || now) { pt = Date.now(); push(); } }, now ? 0 : 500); }
// un'altra partita al posto di questa: le impostazioni restano quelle di questo dispositivo
export function sostituisci(o) { const set = S.set, demo = S.demo, f = START(); for (const k in S) delete S[k]; Object.assign(S, f); merge(S, JSON.parse(JSON.stringify(o))); S.set = set; if (demo != null) S.demo = demo; try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.removeItem(KEY + '-copia'); } catch { /* pieno o vietato */ } }
export function wipe() { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-copia'); } catch { /* niente */ } const f = START(); for (const k in S) delete S[k]; Object.assign(S, f); }
// collega lo spazio condiviso della pagina, se c'è; restituisce true se ha trovato un salvataggio più recente
export async function link() { try { if (!window.claude?.use) return false; const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]); if (!d) return false; db = cloud.db = d; cloud.user = u; me = cloud.me = u ? await u.id() : null; if (!me) return false; const s = await d.doc(`data/users/${me}/diario`).get(); if (s?.exists) { const v = s.data(); const j = v?.t > (S.t || 0) && JSON.parse(v.json); if (j && (j.ver || 1) >= VER) { merge(S, j); return true; } } } catch { /* si gioca comunque, salvando sul dispositivo */ } return false; }
