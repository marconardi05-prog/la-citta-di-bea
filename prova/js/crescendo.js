// Il crescendo: le botteghe sono aperte da subito, e si paga quello che c'è dentro. Tutto il resto della città
// si apre con le stelline, un pezzo alla volta, per sempre.
// Qui ci sono solo l'elenco e lo stato, niente disegno: lo leggono il gioco, la mappa, il menu e la prova dei prezzi.
import { S, save } from './save.js';
import { casa } from './vicini.js';
// k: il gruppo; p: quanto costa; n: come si chiama; ic: la figura; c: il colore; d: che cosa ci trova
const v = (k, p, n, ic, c, d) => ({ k, p, n, ic, c, d });
export const VOCI = {
  // ------------------------------ i posti della città
  cannocchiale: v('citta', 20, 'I cannocchiali', 'cannocchiale', '#5f7fd0', 'Guarda lontano e scopri che cosa c’è in giro.'),
  giostra: v('citta', 30, 'La giostra', 'giostra', '#ff7fb0', 'I cavalli che volano, e gli anelli da prendere al volo.'),
  volante: v('citta', 70, 'La pista di volo', 'pallone', '#ff8a5a', 'La tartarughina decolla con tre palloncini, e la guidi tu.'),
  cinema: v('citta', 95, 'Il Cinema', 'film', '#ff4f86', 'Una poltrona in fila due, i popcorn e si spengono le luci.'),
  museo: v('citta', 130, 'Il Museo', 'foto', '#2f6fd0', 'Quadri da guardare, da ricomporre e da ricordare.'),
  ruota: v('citta', 150, 'La ruota panoramica', 'ruotona', '#8f6fd8', 'Fino in cima, dove si vede tutta la città.'),
  barca: v('citta', 200, 'La barchetta', 'barca', '#2f9fff', 'Giri sul fiume, regate, e cinque paperini da ritrovare.'),
  maldive: v('citta', 230, 'L’idrovolante', 'aereo', '#1fb8d0', 'Vola alle Maldive Ampezzane: sabbia bianca, bagno e pesca.'),
  baita: v('citta', 260, 'La baita', 'neve', '#a8703a', 'La polenta, la stufa accesa e la neve quando la vuoi tu.'),
  bilbo: v('citta', 310, 'Il Bilbò', 'nota', '#c23af0', 'Luci, musica e una pista da ballo tutta per te.'),
  slurp: v('citta', 350, 'Slurp', 'tazza', '#e8663a', 'Cioccolata calda, il falò, e un turno dietro il bancone.'),
  chianti: v('citta', 390, 'Al Chianti', 'gnam', '#c2263f', 'I tavoli da servire, il menu da provare e la gondola.'),
  kart: v('citta', 460, 'Il Kartodromo', 'kart', '#ff5a4f', 'Due piste, sei gare e il tuo giro migliore da battere.'),
  monte: v('citta', 580, 'Il Monte Faloria', 'scia', '#6fb6ff', 'La seggiovia, tre piste e un paio di sci.'),
  isola: v('citta', 720, 'L’isola di cioccolata', 'scivolo', '#7a4326', 'Oltre il ponte di cialda: lo scivolo, la fontana e i dolci da assaggiare.'),
  // ------------------------------ le sfide dei quartieri
  louvre: v('sfide', 60, 'Il raggio di luna', 'stella', '#5fa8ff', 'Gira gli specchi e porta il raggio fino alla piramide.'),
  caro: v('sfide', 90, 'Le lanterne sulla Senna', 'stella', '#ff9a3f', 'Salta di ninfea in ninfea e raccogli le lanterne.'),
  lux: v('sfide', 125, 'Il labirinto delle lucciole', 'stella', '#5fbf5f', 'Otto lucciole si sono perse fra le siepi.'),
  arc: v('sfide', 160, 'La stella birichina', 'stella', '#ffb52e', 'Prendila tre volte. Quando si ferma, scatta!'),
  notre: v('sfide', 190, 'La melodia delle campane', 'stella', '#8f7fe8', 'Ascolta, e poi suonala tu con i fiori.'),
  cafe: v('sfide', 220, 'Colazione al volo', 'stella', '#ff7fa8', 'A ogni gattino il dolce che ha in testa.'),
  mont: v('sfide', 320, 'Il volo della collina', 'stella', '#6fc6ff', 'Plana dentro gli anelli, giù dalla collina.'),
  tower: v('sfide', 520, 'In cima al mondo', 'stella', '#ffc83d', 'Di macaron in macaron, fino alla lanterna più alta.'),
  // ------------------------------ le magie della bacchetta
  fuochi: v('magie', 60, 'Fuochi d’artificio', 'stella', '#ff5f8f', 'Accendi il cielo quando vuoi tu, anche di giorno.'),
  cappotto: v('magie', 70, 'Cappottino di stelle', 'abito', '#3f4fb0', 'Blu come la sera, con le stelline cucite a mano.'),
  molle: v('magie', 80, 'Scarpette a molla', 'salto', '#ff8a2a', 'Salta, e in aria salta ancora: adesso arrivi sui tetti.'),
  corona: v('magie', 90, 'Coroncina', 'abito', '#ffc83d', 'Una per te, e una piccola per la tartarughina.'),
  neve: v('magie', 95, 'Nevicata', 'neve', '#8fd3ff', 'Un soffio, e tutta la città diventa bianca.'),
  groppa: v('magie', 105, 'In groppa!', 'tarta', '#4fb86a', 'La tartarughina diventa grande e ti porta in giro.'),
  bolla: v('magie', 115, 'Bolla di sapone', 'goccia', '#9fdcff', 'Ti porta su, sopra i tetti. Poi scoppia, e tu plani.'),
  fiori: v('magie', 125, 'Passi fioriti', 'fiore', '#ff7fb0', 'Dove cammini, sbocciano i fiori.'),
  arcobaleno: v('magie', 130, 'Kart Arcobaleno', 'kart', '#ff5a7a', 'Sei colori, dalla coda al muso. Ti aspetta in pista.'),
  gigante: v('magie', 145, 'Tartarugona', 'tarta', '#3f9f5a', 'Grande come una casa. Salta sul guscio: rimbalza!'),
  zucchero: v('magie', 165, 'Kart Zucchero filato', 'kart', '#ff9fd0', 'Rosa, lilla e celeste. Non si mangia. Forse.'),
  ali: v('magie', 185, 'Ali da fatina', 'abito', '#b8a0ff', 'Trasparenti e piene di luce. Quando plani, sbattono.'),
  mantello: v('magie', 210, 'Mantello della regina', 'abito', '#d8263f', 'Rosso, col bordo d’oro. Corri, e vola dietro di te.'),
  nuvola: v('magie', 230, 'La tua nuvoletta', 'salto', '#9fb8ff', 'Sali, e vola dove vuoi sopra tutta la città.'),
  auroraK: v('magie', 240, 'Kart Aurora', 'kart', '#4fd8b0', 'I colori del cielo del Nord, a tutta velocità.'),
  pioggia: v('magie', 260, 'Pioggia di stelle', 'stella', '#ffd23f', 'Una volta al giorno cadono stelle vere, da prendere al volo.'),
  lanterne: v('magie', 300, 'Mille lanterne', 'stella', '#ff9a5a', 'Partono in tre, poi sono centinaia. Salgono piano, tutte accese.'),
  balena: v('magie', 320, 'Volo sulla balena', 'balena', '#5f8cff', 'Un giro intorno a tutta la città, seduta sulla sua schiena.'),
  statua: v('magie', 400, 'La tua statua d’oro', 'stella', '#ffb52e', 'Tu e la tartarughina, in piazza. Per sempre.'),
  aurora: v('magie', 480, 'Aurora boreale', 'stella', '#3fc8a8', 'Tende di luce alte come montagne. Ogni volta di un colore diverso.'),
  cometa: v('magie', 650, 'La cometa', 'stella', '#5fb0ff', 'Passa una volta ogni mille anni. Tu la chiami quando vuoi.'),
  vialattea: v('magie', 900, 'La Via Lattea', 'stella', '#8a90ff', 'Duecento miliardi di stelle, da un orizzonte all’altro.'),
  pianeta: v('magie', 1400, 'Il pianeta con gli anelli', 'stella', '#c79aff', 'Sorge dal mare, enorme, con le sue lune che gli girano intorno.'),
  cuorestelle: v('magie', 2000, 'La nebulosa a cuore', 'stella', '#ff7fb8', 'Una nuvola dove nascono le stelle. Ha la forma giusta.'),
  galassia: v('magie', 2800, 'Una galassia intera', 'stella', '#7f9cff', 'Così vicina che la vedi girare.'),
  balenaluce: v('magie', 3600, 'La balena di stelle', 'balena', '#6fa8ff', 'Nuota nel cielo sopra la città, e canta.'),
  eclissi: v('magie', 5000, 'L’eclissi', 'stella', '#ffb84a', 'La luna copre il sole. Per un momento si vede la sua corona.'),
  supernova: v('magie', 7000, 'La supernova', 'stella', '#ff7f9a', 'Una stella esplode davanti a te. Quello che lascia è ancora più bello.'),
  buconero: v('magie', 9500, 'Il buco nero', 'stella', '#ff9a4a', 'Piega la luce, le stelle e tutto il cielo intorno.'),
  notte: v('magie', 15000, 'La notte di Bea', 'stella', '#6f5fd8', 'Le stelle si spostano, una per una. Guarda che cosa scrivono.'),
};
// i sedici vicini: un dolcetto alla porta, e da quel giorno è sempre aperta. I più lontani costano un po' di più
const VICINI = { 1: 8, 9: 8, 7: 10, 19: 10, 10: 12, 8: 12, 14: 14, 18: 15, 20: 16, 3: 18, 5: 20, 4: 22, 12: 25, 17: 28, 0: 35, 6: 40 };
for (const j in VICINI) VOCI['v' + j] = v('vicini', VICINI[j], casa(+j).nome, 'porta', '#ffd3a8', casa(+j).so + '. Con un dolcetto in regalo, la sua porta resta aperta per sempre.');
for (const id in VOCI) VOCI[id].id = id;
export const GRUPPI = [['tutto', 'Tutto'], ['citta', 'Città'], ['sfide', 'Sfide'], ['vicini', 'Vicini']];
// quello che si può aprire solo dopo un'altra cosa: la torre dopo le altre sfide, i kart speciali dopo la pista
export const DOPO = { tower: ['louvre', 'caro', 'lux', 'arc', 'notre', 'cafe', 'mont'], arcobaleno: ['kart'], zucchero: ['kart'], auroraK: ['kart'] };

const A = () => S.ap ||= {};
export const aperto = id => !id || !VOCI[id] || !!A()[id];
export const pronta = id => (DOPO[id] || []).every(aperto);
export const prezzo = id => VOCI[id]?.p ?? 0;
export const quante = () => Object.keys(VOCI).filter(aperto).length;
// quello che manca, dal meno caro al più caro
// le magie non stanno nell'elenco: le vende la Professoressa Cometa, al suo carretto in piazza
export const mancano = (k = 'tutto') => Object.values(VOCI).filter(o => (k === 'tutto' ? o.k !== 'magie' : o.k === k) && !aperto(o.id) && pronta(o.id)).sort((a, b) => a.p - b.p);
export function segnaAperto(id) { A()[id] = Date.now(); if (S.meta === id) S.meta = ''; save(true); }
// il traguardo: quello che ha scelto lei, se no la cosa meno cara della città
export const traguardo = () => { const m = S.meta && VOCI[S.meta]; if (m && !aperto(m.id)) return m; return Object.values(VOCI).filter(o => (o.k === 'citta' || o.k === 'sfide') && !aperto(o.id) && pronta(o.id)).sort((a, b) => a.p - b.p)[0] || null; };

// ---------------------------------------------------------------- i guadagni
// più un posto costa, più fa guadagnare: è il crescendo
const GIOCHI = { coppa: 'kart', forno: '', crepe: 'crepe', fiori: 'fioraio', formaggio: 'alimentari', cappuccino: 'caffe', te: 'te', gelati: 'gelati', torta: 'pasticceria', torre: 'macaron', dolci: 'dolci', parole: 'libreria', artiglio: 'artiglio', cappelli: 'boutique', gemme: 'gemme', profumi: 'profumi', piano: 'musica', vola: 'volante', pesca: 'maldive', puzzle: 'museo', memory: 'museo', mosaico: 'museo', bolle: '', stelle: '', film: 'cinema', kart: 'kart', sci: 'monte', chianti: 'chianti', slurp: 'slurp' };
export const postoDi = gioco => GIOCHI[gioco];
export const grado = id => 1 + Math.min(2, prezzo(id) / 230);
const VOLTE = [1, .6, .35, .15];
// quanto vale una partita: b stelline di base, per il grado del posto, meno se oggi l'ha già rifatta tante volte
export function vale(b, gioco, volte = 0) { return b <= 0 ? 0 : Math.max(1, Math.round(b * grado(GIOCHI[gioco] ?? gioco) * VOLTE[Math.min(VOLTE.length - 1, volte)])); }
// le cose da poco restano da poco; più una cosa è bella, più ci vuole. Vale anche per quanto danno i vicini per le loro stanze (lavori.js)
export const sale = p => { const v = p <= 45 ? p : 45 + (p - 45) * 1.6, d = v <= 45 ? 1 : v < 300 ? 5 : 10; return Math.round(v / d) * d; };
// PREMI: una partita con zero, una, due, tre stelle · OGGI: ognuna delle tre cose del giorno, e in più se si fanno tutte · ATTIVITA: facile, media, difficile, difficilissima
export const PREMI = [3, 7, 12, 20], OGGI = [10, 20], ATTIVITA = [3, 8, 20, 50];
// ---------------------------------------------------------------- la casa: cinque progetti già pronti, uno dopo l'altro. Li costruisce Mastro Martello (cantiere.js)
// n nome, p stelline, d che cosa arriva, doni: quello che compare in giardino, già al suo posto e da spostare quando si vuole [id, colore, x, z, ry]
export const CASE = [null, null,
  { n: 'Una camera tutta tua', p: 250, d: 'Una stanza in più, solo per dormire. E il giardino si allarga: arriva l’altalena.', doni: [['g_altalena', 0, -8.4, 8.8, .55]] },
  { n: 'La cucina grande', p: 600, d: 'Una cucina vera, con la finestra sui fiori. Fuori, un melo e il tavolino per la merenda.', doni: [['g_melo', 0, 9.2, 9.6, 0], ['g_tavolino', 0, 8.4, 5.8, .4]] },
  { n: 'Il piano di sopra', p: 1050, d: 'La scala, il balcone sopra la porta e la fontana davanti. Dietro casa, una piscina a forma di cuore.', doni: [['g_sdraio', 1, -4.6, -13.6, 1.35], ['g_ombrellone', 1, -5.8, -12.0, 0], ['g_sdraio', 3, -4.6, -11.2, 1.75]] },
  { n: 'La torre e la veranda', p: 1800, d: 'Una torre rotonda, la veranda tutta di vetro, e una piscina più grande con la ciambella.', doni: [['g_gazebo', 0, 11.4, 11.0, -.6], ['g_amaca', 0, -11.8, 7.4, .5]] },
  { n: 'La villa', p: 2900, d: 'Tre torri, la galleria e la terrazza sul cielo. La piscina ha lo scivolo e il trampolino.', doni: [['g_statua', 0, 9.4, 9.0, -.5], ['g_pozzo', 0, -12.2, 9.8, .5]] }];
