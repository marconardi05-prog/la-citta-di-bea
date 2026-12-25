// Tutto quello che è solo vostro sta qui: nomi, ricordi, oggetti, lettere. Il gioco lo legge e lo nasconde per la città.
// Le voci vuote non compaiono da nessuna parte.
export const NOI = {
  lei: 'Bea', lui: '', tarta: '',
  finale: [],        // righe che legge in cima alla Torre, dopo l'ultimo cuore
  ricordi: {},       // { louvre: '...', notre: '...', mont: '...', arc: '...', cafe: '...', lux: '...', caro: '...', tower: '...' } — uno per quartiere
  tesori: [],        // [{ nome, testo, icona }] — oggetti vostri da dissotterrare
  battute: [],       // frasi che possono dire gli abitanti
  parole: [],        // parole vostre da nascondere nel gioco della Librairie: ['SOPRANNOME', 'LUOGO', ...]
  lettere: [],       // [{ giorno: '2027-01-01', titolo, testo }] — una lettera al giorno
};

// Il Museo dei Ricordi. Una sala per ogni voce; le foto sono { f: 'nome.webp', p: larghezza/altezza, t: 'titolo', d: 'quando', x: 'racconto' }.
// { q: 'nome' } è un quadro dipinto: fa da segnaposto finché non arriva la foto vera.
export const MUSEO = {
  sale: [
    { id: 'inizio', nome: 'Come è iniziata', tema: 'rosa', foto: ['torre', 'luna', 'pioggia', 'giostra', 'senna', 'picnic', 'torta'].map(q => ({ q })) },
    { id: 'montagna', nome: 'In montagna', tema: 'monti', foto: ['baita', 'monti', 'natale', 'baita', 'monti', 'natale', 'monti'].map((q, i) => ({ q, id: 'mo' + i })) },
    { id: 'capolavori', nome: 'Capolavori', tema: 'verde', foto: ['gioconda', 'notte', 'perla', 'onda', 'girasoli', 'bacio', 'urlo', 'ninfee', 'venere', 'viandante', 'gotico'].map(q => ({ q, fisso: 1 })) },
    { id: 'grande', nome: 'Noi due', tema: 'rosso', foto: ['mongolfiera', 'torre', 'mare', 'senna', 'luna', 'picnic', 'giostra', 'torta', 'natale'].map((q, i) => ({ q, id: 'no' + i })) },
    { id: 'viaggio', nome: 'In viaggio', tema: 'blu', foto: [{ q: 'presto', fisso: 1 }, ...['senna', 'mongolfiera', 'torre', 'mare', 'monti', 'pioggia'].map((q, i) => ({ q, id: 'vi' + i }))] },
    { id: 'estate', nome: 'D\'estate', tema: 'mare', foto: ['mare', 'picnic', 'giostra', 'mare', 'luna', 'picnic', 'mare'].map((q, i) => ({ q, id: 'es' + i })) },
    { id: 'laboratorio', nome: 'Sala giochi', tema: 'viola', foto: [] },
  ],
};

// Il Cinema dei Ricordi. Un video per riga: { f: 'nome.mp4', t: 'titolo', d: 'quando', p: larghezza/altezza, s: secondi }.
// I file stanno nella cartella video; la locandina ha lo stesso nome con .webp.
export const CINEMA = { video: [] };

// La caccia al tesoro. dal: da che giorno compare la bottiglia ('' = subito, oppure '2027-01-03').
// versi: per cambiare le rime, una per tappa: { 1: 'riga\nriga', ... 9: '...' }.
// Nel forziere: la tua lettera e i biglietti [{ t: 'titolo', r: ['riga', 'riga'], f: 'foto.webp' }]. Quello che è vuoto non compare.
export const TESORO = { dal: '', versi: {}, lettera: { titolo: '', testo: [], firma: '' }, biglietti: [] };
