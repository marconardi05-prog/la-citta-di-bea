// Il vicinato: chi abita dove, quanto siamo amici, che cosa desidera oggi e quali pacchetti ci sono da consegnare.
import { S, save, today } from './save.js';
import { P } from './map.js';
import { SIGNS } from './house.js';
// [chiave, sottotitolo, sei nomi]: una casa ogni ventuno ha lo stesso mestiere, mai lo stesso nome
export const TEMI = [
  ['pittore', 'Attenzione: vernice fresca', ['Monsieur Pennello', 'Madame Acquerella', 'Signor Tempera', 'Signora Vermiglia', 'Monsieur Chiaroscuro', 'Mademoiselle Pastella']],
  ['nonna', 'Profumo di lana e biscotti', ['Nonna Lana', 'Nonna Uncinetta', 'Nonno Filo', 'Nonna Merina', 'Nonno Gomitolo', 'Nonna Trapunta']],
  ['esploratore', 'Il mondo intero in una stanza', ['Capitan Bussola', 'Miss Atlante', 'Dottor Equatore', 'Madame Longitudine', 'Signor Altrove', 'Professor Laggiù']],
  ['papere', 'Permesso? Qui si fa il bagnetto', ['Mamma Quaqquà', 'Papà Paperotto', 'Mamma Sguazzella', 'Papà Pantano', 'Mamma Bollicina', 'Papà Tuffetto']],
  ['musicista', 'Vietato camminare in silenzio', ['Maestro Crescendo', 'Madame Semibreve', 'Signor Bemolle', 'Maestra Arpeggia', 'Monsieur Fagotto', 'Signorina Trilla']],
  ['giardiniera', 'Fuori è primavera. Dentro anche', ['Madame Glicine', 'Signor Rastrello', 'Mademoiselle Primula', 'Zia Ortensia', 'Monsieur Germoglio', 'Signora Pervinca']],
  ['astronoma', 'Le stelle, viste da vicino', ['Professoressa Cometa', 'Signor Eclissi', 'Madame Nebulosa', 'Dottor Satellite', 'Signorina Galassia', 'Monsieur Orione']],
  ['cuoco', 'Si mangia. Sempre', ['Chef Padella', 'Madame Soufflé', 'Zio Pentolino', 'Chef Prezzemolo', 'Signora Ratatouille', 'Monsieur Cucchiaio']],
  ['giochi', 'Il pavimento è lava, passa parola', ['Pippo Biglia', 'Mimì Capriola', 'Totò Birillo', 'Lilli Trottola', 'Gigi Aquilone', 'Fifì Saltarello']],
  ['dormiglione', 'Sssh… qui si sogna', ['Signor Pisolo', 'Madame Sbadiglia', 'Barone Cuscino', 'Contessa Piumona', 'Signor Lenzuolo', 'Zia Ninnananna']],
  ['sarta', 'Un punto dopo l’altro', ['Madame Asola', 'Signor Ditale', 'Mademoiselle Organza', 'Monsieur Spillo', 'Signora Imbastita', 'Zia Taffetà']],
  ['bibliotecario', 'Più libri che pareti', ['Dottor Segnalibro', 'Madame Prefazione', 'Signor Indice', 'Professoressa Nota', 'Conte Capitolo', 'Signorina Rilegata']],
  ['natale', 'Qui è Natale tutto l’anno', ['Nonno Vischio', 'Madame Ghirlanda', 'Signor Campanello', 'Zia Cannella', 'Monsieur Fiocco', 'Nonna Zenzera']],
  ['acquario', 'Il mare al primo piano', ['Signor Corallo', 'Madame Medusa', 'Dottor Branchia', 'Signorina Conchiglia', 'Capitan Plancton', 'Signora Marea']],
  ['detective', 'Nessun biscotto resterà impunito', ['Ispettor Baffo', 'Madame Indizio', 'Detective Lente', 'Commissaria Orma', 'Monsieur Sospetto', 'Agente Briciola']],
  ['festa', 'Oggi si festeggia. Anche domani', ['DJ Coriandolo', 'Madame Confetti', 'Signor Stelladisco', 'Zia Piñata', 'Monsieur Cotillon', 'Signorina Girotondo']],
  ['scacchista', 'La Regina è in cucina', ['Conte Arrocco', 'Madame Alfiera', 'Signor Scaccomatto', 'Baronessa Torre', 'Monsieur Pedone', 'Donna Mossa']],
  ['inventore', 'Non toccare la leva. Anzi, toccala', ['Professor Bullone', 'Madame Ingranaggia', 'Dottor Molla', 'Signorina Scintilla', 'Zio Ruotino', 'Ingegner Trabiccolo']],
  ['orologiaio', 'Tic. Tac. Entra pure', ['Mastro Tictac', 'Madame Lancetta', 'Signor Quadrante', 'Zia Clessidra', 'Monsieur Minuto', 'Nonna Pendola']],
  ['mago', 'Qualcosa sparirà. Non i biscotti', ['Mago Sim', 'Madame Abracada', 'Mago Salabim', 'Fata Bacchetta', 'Gran Coniglione', 'Maga Magona']],
  ['marinaio', 'Reggetevi: oggi c’è mare', ['Capitan Tempesta', 'Nostromo Alghetta', 'Capitan Zattera', 'Madame Àncora', 'Mozzo Spruzzo', 'Ammiraglio Pinna']],
];
export const NT = TEMI.length;
export let CASE = [];
// numera le case: porta -> numero civico
export function elenco(W) { let n = 0; CASE = []; for (const d of W.doors) { const j = d.spec?.j; if (typeof j !== 'number' || d.museo || d.muro) continue; d.j = j; CASE[j] = d; n++; } CASE.n = n; /* il numero lo decide borgo.js: è chi ci abita, e non cambia anche se la casa si sposta */ if (S.pacco && !(CASE[S.pacco.a] && CASE[S.pacco.da])) S.pacco = null; return CASE; }
export const casa = j => { const t = j % NT, v = (j / NT | 0) % 6, [k, so, N] = TEMI[t]; return { j, t, v, k, so, nome: N[v] }; };
// ---- dove si trova: il monumento più vicino
const DOVE = { troc: 'dalle parti del Trocadéro', tower: 'ai piedi della Torre', arc: 'vicino all’Arco', wheel: 'vicino alla ruota', louvre: 'accanto al museo', cafe: 'nella piazza dei caffè', notre: 'sull’isola di Notre-Dame', lux: 'vicino ai giardini', caro: 'vicino alla giostra', home: 'proprio accanto a casa tua', piazza: 'a due passi dalla fontana', viale: 'dietro Via Monte Napoleone', stagno: 'vicino al laghetto', frutteto: 'vicino al frutteto', mont: 'sulla collina', mill: 'davanti al Bilbò', canale: 'vicino a Canale d’Agordo', cine: 'vicino al cinema' };
export const dove = d => { let b = 1e9, k = 'tower'; for (const q in DOVE) { const p = q === 'viale' ? { x: -78, z: 86 } : P[q]; if (!p) continue; const e = Math.hypot(p.x - d.x, p.z - d.z); if (e < b) { b = e; k = q; } } return DOVE[k]; };
// ---- amicizia: da zero a cinque cuori
export const amico = j => (S.vic ||= {})[j] || 0;
export function amicizia(j, n = 1) { const V = S.vic ||= {}, a = V[j] || 0; V[j] = Math.min(5, a + n); save(); return V[j] > a ? V[j] : 0; }
export const cuoricini = j => '♥\uFE0E'.repeat(amico(j));
// ---- la voglia del giorno: qualcosa che si compra nelle botteghe
const VOGLIE = [['baguette', 'una baguette calda', 0], ['croissant', 'un croissant', 0], ['margherita', 'un mazzolino di margherite', 1], ['caffelatte', 'una cioccolata calda', 2], ['macaron', 'una torretta di macaron', 3], ['cioccolatino', 'dei cioccolatini', 5], ['formaggio', 'un po’ di formaggio', 6], ['crepe', 'una pila di crêpes', 8], ['cono', 'un gelato', 12], ['frolla', 'dei biscottini da tè', 14], ['tortina', 'una tortina con la ciliegina', 15], ['fragola', 'un cestino di fragole', 15]];
const mischia = (a, b) => { let h = 2166136261; for (const c of a + ':' + b) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h ^ h >>> 13) >>> 0); };
export function voglia(j) { const h = mischia(today(), j); if (h % 5 > 2) return null; const g = S.giorni || {}; if (g.d === today() && g['vog' + j]) return null; const [k, n, b] = VOGLIE[(h >>> 4) % VOGLIE.length]; return { k, n, b, dove: SIGNS[b] }; }
// ---- i pacchetti: uno alla volta, da una casa all'altra
export function nuovoPacco(j) { const a = CASE[j], V = CASE.filter(d => d.j !== j), L0 = V.filter(d => { const e = Math.hypot(d.x - a.x, d.z - a.z); return e > 22 && e < 95; }), L = L0.length > 2 ? L0 : V, d = L[mischia(today(), j * 31 + (S.n.pacchi || 0)) % L.length]; S.pacco = { da: j, a: d.j }; save(); return d; }
export const DENTRO = ['un barattolo di risate, chiuso bene', 'una sciarpa per lampioni freddolosi', 'tre bottoni dispari', 'una nuvola in scatola', 'un biscotto a forma di biscotto', 'un sassolino che sembra una luna', 'delle lettere d’amore di una vite', 'un calzino in cerca del fratello', 'un cucchiaino che sa di festa', 'il rumore del mare, da scartare piano'];
