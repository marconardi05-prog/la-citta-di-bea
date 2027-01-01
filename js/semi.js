// I semi dell'orto: come si chiamano, quanto costano, quanto ci mettono a crescere e che cosa danno. Niente disegno qui (le forme sono in js/piante3.js).
// m: minuti veri, anche a gioco chiuso · p: una bustina, un seme · v: quanto vale quello che si raccoglie · q: quante cose dà una pianta · a: a chi piace (salato, dolce, fiori)
// lv: da quale orto si trova la bustina dal Fioraio
export const SEMI = {
  ravanello: { n: 'Ravanelli', u: 'Ravanello', d: 'I più svelti di tutti.', m: 3, p: 1, v: 2, q: 1, a: 'salato', lv: 1 },
  margherita: { n: 'Margherite', u: 'Margherita', d: 'Bianche, col cuore giallo.', m: 5, p: 1, v: 2, q: 1, a: 'fiori', lv: 1, fi: ['margherita', '#ffffff'] },
  insalata: { n: 'Insalata', u: 'Insalata', d: 'La preferita di chi ha il guscio.', m: 8, p: 2, v: 4, q: 1, a: 'salato', lv: 1 },
  carota: { n: 'Carote', u: 'Carota', d: 'Crescono sottoterra, di nascosto.', m: 15, p: 2, v: 5, q: 1, a: 'salato', lv: 1 },
  tulipano: { n: 'Tulipani', u: 'Tulipano', d: 'Dritti, eleganti, arancioni.', m: 20, p: 3, v: 6, q: 1, a: 'fiori', lv: 1, fi: ['tulipano', '#ffb01f'] },
  fragola: { n: 'Fragole', u: 'Fragola', d: 'Una pianta, tre fragole.', m: 40, p: 5, v: 3, q: 3, a: 'dolce', lv: 1 },
  pomodoro: { n: 'Pomodori', u: 'Pomodoro', d: 'Tre per pianta, belli rossi.', m: 60, p: 6, v: 4, q: 3, a: 'salato', lv: 2 },
  lavanda: { n: 'Lavanda', u: 'Lavanda', d: 'La senti prima di vederla.', m: 50, p: 5, v: 10, q: 1, a: 'fiori', lv: 2, fi: ['lavanda', '#a06af0'] },
  patata: { n: 'Patate', u: 'Patata', d: 'Sopra le foglie, sotto la sorpresa.', m: 90, p: 6, v: 6, q: 2, a: 'salato', lv: 2 },
  girasole: { n: 'Girasoli', u: 'Girasole', d: 'Diventano più alti di te.', m: 150, p: 8, v: 16, q: 1, a: 'fiori', lv: 2, fi: ['girasole'] },
  peperone: { n: 'Peperoni', u: 'Peperone', d: 'Uno rosso e uno giallo.', m: 180, p: 9, v: 8, q: 2, a: 'salato', lv: 3 },
  mais: { n: 'Mais', u: 'Pannocchia', d: 'Alto, con i chicchi d’oro.', m: 240, p: 10, v: 9, q: 2, a: 'salato', lv: 3 },
  papavero: { n: 'Papaveri', u: 'Papavero', d: 'Rossi e leggeri.', m: 200, p: 9, v: 18, q: 1, a: 'fiori', lv: 3, fi: ['papavero', '#ff4030'] },
  melanzana: { n: 'Melanzane', u: 'Melanzana', d: 'Viola e lucidissime.', m: 300, p: 12, v: 11, q: 2, a: 'salato', lv: 3 },
  rosa: { n: 'Rose', u: 'Rosa', d: 'Ci vuole pazienza, e poi si apre.', m: 480, p: 15, v: 24, q: 1, a: 'fiori', lv: 4, fi: ['rosa', '#ff4f6f'] },
  zucca: { n: 'Zucche', u: 'Zucca', d: 'Una sola, enorme.', m: 600, p: 18, v: 29, q: 1, a: 'salato', lv: 4 },
  anguria: { n: 'Angurie', u: 'Anguria', d: 'Una sola, e basta per tutti.', m: 720, p: 20, v: 32, q: 1, a: 'dolce', lv: 4 },
  peonia: { n: 'Peonie', u: 'Peonia', d: 'Cento petali, uno sull’altro.', m: 900, p: 24, v: 39, q: 1, a: 'fiori', lv: 4, fi: ['peonia', '#ff9fc4'] },
  uva: { n: 'Uva', u: 'Grappolo d’uva', d: 'Due grappoli sul loro archetto.', m: 1080, p: 28, v: 22, q: 2, a: 'dolce', lv: 5 },
  ananas: { n: 'Ananas', u: 'Ananas', d: 'Vuole il caldo della serra.', m: 1440, p: 34, v: 52, q: 1, a: 'dolce', lv: 5 },
  lunaria: { n: 'Fiori di luna', u: 'Fiore di luna', d: 'Di notte fanno luce.', m: 1800, p: 45, v: 70, q: 1, a: 'fiori', lv: 5, raro: 1 },
  caramella: { n: 'Albero di caramelle', u: 'Caramella gigante', d: 'Nessuno sa come faccia. Tre a pianta.', m: 2160, p: 60, v: 31, q: 3, a: 'dolce', lv: 6, raro: 1 },
  arcobaleno: { n: 'Rose arcobaleno', u: 'Rosa arcobaleno', d: 'Ogni petalo è di un colore.', m: 2880, p: 80, v: 125, q: 1, a: 'fiori', lv: 6, raro: 1 },
  stella: { n: 'Pianta stella', u: 'Stella dell’orto', d: 'Tre giorni. Poi spunta una stella vera.', m: 4320, p: 120, v: 190, q: 1, a: 'fiori', lv: 6, raro: 1 },
};
for (const k in SEMI) SEMI[k].k = k;
export const FASI = ['Appena seminata', 'Germoglio', 'Piantina', 'Quasi pronta', 'Pronta'];
// le sei versioni: quanti posti, quanto costa, come si chiama
export const ORTI = [null,
  { n: 'Orticello', posti: 4, p: 0 },
  { n: 'Due aiuole', posti: 8, p: 120, d: 'Otto posti, il cancelletto con l’arco e semi nuovi dal Fioraio.' },
  { n: 'Orto grande', posti: 14, p: 420, d: 'Quattordici posti, la botte dell’acqua e lo spaventapasseri.' },
  { n: 'Orto con pergola', posti: 20, p: 1200, d: 'Venti posti, la pergola fiorita e il pozzo.' },
  { n: 'Serra di vetro', posti: 26, p: 2800, d: 'Ventisei posti e la prima serra: dentro cresce anche l’ananas.' },
  { n: 'Grande serra', posti: 36, p: 7000, d: 'Tutta di vetro, con la cupola. Trentasei posti, le luci, le farfalle e i semi più rari.' },
];
// quanto dura il tempo scritto bene
export const tempo = s => { s = Math.max(0, Math.ceil(s)); if (s < 60) return 'meno di un minuto'; const m = Math.ceil(s / 60); if (m < 60) return m === 1 ? '1 minuto' : m + ' minuti'; const h = Math.floor(m / 60), r = m % 60; if (h < 24) return h + (h === 1 ? ' ora' : ' ore') + (h < 4 && r ? ' e ' + r + ' min' : ''); const g = Math.floor(h / 24), o = h % 24; return g + (g === 1 ? ' giorno' : ' giorni') + (o ? ' e ' + o + (o === 1 ? ' ora' : ' ore') : ''); };
