// Le mille cose di Bea: ogni gradino raggiunto vale stelline. Si contano da sole, da quello che fa: qui non c'è niente da premere.
// Una riga: [id, gruppo, icona, testo per uno, testo per tanti (# è il numero), quanto si è fatto, gradini, difficoltà del gradino più alto, lucchetto che deve essere aperto]
import { con } from './nomi.js';
import { S } from './save.js';
import { VOCI, aperto, ATTIVITA } from './crescendo.js';
export const unVicino = () => Object.keys(VOCI).some(k => VOCI[k].k === 'vicini' && aperto(k));
import { casa } from './vicini.js';
export const GRUPPI_A = [['botteghe', 'Botteghe', 'borsa'], ['casa', 'Casa', 'giraCasa'], ['vicini', 'Vicini', 'cuore'], ['citta', 'Città', 'mappa'], ['tarta', 'Tartarughina', 'tarta'], ['imprese', 'Imprese', 'stella']];
const n = k => () => S.n[k] || 0, lun = f => () => { const o = f(); return Array.isArray(o) ? o.length : o ? Object.keys(o).length : 0; }, roba = p => () => S.own.filter(q => q.startsWith(p)).length, som = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), V = () => S.villa || { lv: 1, m: [], box: {}, st: {} };
export const cose = () => V().m.length + som(V().box), quadri = () => Object.keys(S.visti).filter(k => k.startsWith('f:')).length, chiacchiere = () => Object.keys(S.n).filter(k => k.startsWith('ab:'));
const L = [], A = (id, g, ic, uno, tanti, v, gradini, dif = 2, k = '') => L.push({ id, g, ic, uno, tanti, v, gradini, dif, k });
const FINO = m => Array.from({ length: m }, (_, i) => i + 1);
// ---------------------------------------------------------------- botteghe: per ogni banco le sfide vinte e le stelle del gioco
export const BANCHI = [['forno', 'al forno', 'Il forno di mezzanotte', 'Zia Michetta'], ['crepe', 'alla crêperie', 'Crêpes al volo', 'Signor Giravolta'], ['formaggio', 'agli Alimentari', 'Al grammo', 'Monsieur Brie'], ['torta', 'al banco delle torte', 'La torta di Bea', 'Madame Ciliegina'], ['torre', 'al banco dei macaron', 'La torre di macaron', 'Monsieur Lampone'], ['dolci', 'al banco dei cioccolatini', 'La pentola dei dolci', 'Madame Gianduia'], ['cappuccino', 'al Caffè', 'Il cappuccino disegnato', 'Signor Schiumetta'], ['te', 'in sala da tè', 'Il tè delle cinque', 'Signora Teiera'], ['gelati', 'in gelateria', 'La gelateria', 'Signor Stracciatella'], ['fiori', 'dal Fioraio', 'Mazzi al volo', 'Mademoiselle Petunia'], ['parole', 'in Libreria', 'Parole nascoste', 'Madame Parentesi'], ['artiglio', 'ai Giocattoli', 'Pesca il peluche', 'Madame Bottoncino'], ['cappelli', 'al banco dei cappelli', 'La pila di cappelli', 'Madame Chapeau'], ['gemme', 'al banco delle gemme', 'La collana di Madame Perla', 'Madame Perla'], ['profumi', 'al banco dei profumi', 'Il profumo segreto', 'Mademoiselle Essenza'], ['piano', 'alla Musica', 'Il pianoforte', 'Signor Diesis'], ['gomme', 'in Officina', 'Cambio gomme', 'Signora Marmitta']];
for (const [id, , gioco, chi] of BANCHI) {
  A('o:' + id, 'botteghe', 'borsa', `Vinci la sfida ${con('di', chi)}`, `Vinci # sfide ${con('di', chi)}`, () => (S.ord || {})[id] || 0, [1, 3, 6, 10, 15, 20, 28, 36], 3);
  A('s:' + id, 'botteghe', 'stella', `Una stella a «${gioco}»`, `# stelle a «${gioco}»`, () => (S.gst || {})[id] || 0, [1, 2, 3], 2);
}
A('ordini', 'botteghe', 'borsa', '', 'Vinci # sfide nelle botteghe', () => som(S.ord), [5, 10, 20, 35, 50, 75, 100, 150, 200, 300], 3);
A('banchi', 'botteghe', 'borsa', '', 'Lavora a # banchi diversi', lun(() => S.ord), [3, 6, 10, 16], 2);
A('buone', 'botteghe', 'gnam', 'Compra una cosa buona', 'Compra # cose buone', n('buone'), [1, 5, 10, 20, 40, 70], 2);
// ---------------------------------------------------------------- casa
A('livello', 'casa', 'giraCasa', '', 'Fai crescere la casa fino al livello #', () => V().lv || 1, [2, 3, 4, 5, 6], 3);
A('cose', 'casa', 'sedia', '', 'Arriva a # cose tue in casa', cose, [8, 10, 13, 16, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160], 3);
A('giardino', 'casa', 'fiore', 'Metti una cosa in giardino', 'Metti # cose in giardino', () => V().m.filter(q => q[5] === 2).length, [1, 3, 6, 10, 15, 20, 30, 40], 2);
A('carte', 'casa', 'pennello', 'Una carta da parati tutta tua', '# carte da parati', lun(() => V().carte), [1, 3, 5, 8, 12, 16, 20], 2);
A('pavi', 'casa', 'pavimento', 'Un pavimento nuovo', '# pavimenti', lun(() => V().pavi), [1, 3, 5, 8, 12], 2);
A('tende', 'casa', 'tendina', 'Le prime tende', '# tende diverse', lun(() => V().tende), [1, 3, 5, 8], 2);
A('vernici', 'casa', 'pennello', 'Dipingi la casa fuori', '# colori per la casa fuori', lun(() => V().vernici), [1, 3, 6, 10], 2);
A('nomi', 'casa', 'matita', 'Dai un nome a una stanza', 'Dai un nome a # stanze', () => Object.values(V().st || {}).filter(q => q?.n).length, [1, 3, 5, 8], 1);
A('sonni', 'casa', 'letto', 'Dormi nel tuo letto', 'Dormi # volte nel tuo letto', n('dormite'), [1, 5, 15, 30, 60], 2);
A('libri', 'casa', 'libro', 'Leggi un libro', 'Leggi # libri', n('libri'), [1, 5, 15, 30], 2);
A('piante', 'casa', 'goccia', 'Innaffia una pianta', 'Innaffia # piante', n('piante'), [1, 10, 30, 60, 100], 2);
A('dondola', 'casa', 'altalena', 'Un giro in altalena', '# giri in altalena', n('dondola'), [1, 10, 30], 1);
A('siede', 'casa', 'panca', 'Siediti a guardare il mondo', 'Siediti # volte a guardare il mondo', n('siede'), [1, 10, 30, 60], 2);
A('picnic', 'casa', 'gnam', 'Fai un picnic', 'Fai # picnic', n('picnic'), [1, 5, 15], 2);
A('elastico', 'casa', 'salto', 'Salta sul tappeto elastico', 'Salta # volte sul tappeto elastico', n('elastico'), [1, 10], 1);
// ---------------------------------------------------------------- vicini
const CIV = [1, 9, 19, 8, 7, 10, 14, 18, 0, 6, 20, 3, 17, 5, 12, 4];
for (const j of CIV) {
  const c = casa(j).nome; A('a:' + j, 'vicini', 'cuore', `Un cuore di amicizia con ${c}`, `# cuori di amicizia con ${c}`, () => (S.vic || {})[j] || 0, FINO(5), 2, 'v' + j);
  A('h:' + j, 'vicini', 'stella', `La stellina nascosta in casa di ${c}`, '', () => S.visti['cs' + j] ? 1 : 0, [1], 1, 'v' + j);
}
A('sfide', 'vicini', 'stella', 'Finisci una sfida', 'Finisci # sfide in città', n('sfide'), [1, 5, 10, 20, 30, 45, 60, 80, 100, 130, 160, 200, 250, 300], 3);
A('voglie', 'vicini', 'dono', 'Fai un regalo a un vicino', 'Fai # regali ai vicini', n('regali'), [1, 3, 6, 10, 15, 20, 30, 40], 3, unVicino);
A('ritratti', 'vicini', 'pennello', 'Fatti fare un ritratto', 'Fatti fare # ritratti', n('ritratti'), [1, 5, 15], 2, 'v0');
A('brani', 'vicini', 'nota', 'Suona un brano dal Maestro Crescendo', 'Suona # brani dal Maestro Crescendo', n('brani'), [1, 5, 15], 2, 'v4');
A('fiorite', 'vicini', 'fiore', 'Fai sbocciare un fiore da Madame Glicine', 'Fai sbocciare # fiori da Madame Glicine', n('fiori'), [1, 5, 15], 2, 'v5');
A('razzo', 'vicini', 'stella', 'Parti con il razzo di cartone', 'Parti # volte con il razzo di cartone', n('razzo'), [1, 5, 15], 2, 'v6');
A('pancake', 'vicini', 'gnam', '', 'Una pila di # pancake dallo Chef Padella', () => S.best.pancake || 0, [5, 10, 15], 2, 'v7');
A('molla', 'vicini', 'salto', 'Prova la molla di Pippo Biglia', 'Rimbalza # volte da Pippo Biglia', n('molla'), [1, 10], 1, 'v8');
A('sfilate', 'vicini', 'abito', 'Sfila da Madame Asola', 'Sfila # volte da Madame Asola', n('sfilate'), [1, 5, 15], 2, 'v10');
A('alberi', 'vicini', 'stella', 'Addobba l’albero di Nonno Vischio', 'Addobba # volte l’albero di Nonno Vischio', n('alberi'), [1, 3], 1, 'v12');
A('casi', 'vicini', 'occhio', 'Risolvi un caso con l’Ispettor Baffo', 'Risolvi # casi con l’Ispettor Baffo', n('casi'), [1, 3, 6, 10], 3, 'v14');
A('invenzioni', 'vicini', 'ruota', 'Scopri un’invenzione del Professor Bullone', 'Scopri # invenzioni del Professor Bullone', lun(() => S.inv), [1, 3, 6, 9, 12], 3, 'v17');
A('lancette', 'vicini', 'orologio', 'Ferma le lancette di Mastro Tictac', 'Ferma # volte le lancette di Mastro Tictac', n('lancetta'), [1, 5], 2, 'v18');
A('magie', 'vicini', 'bacchetta', 'Una magia con il Mago Sim', '# magie con il Mago Sim', n('volamago'), [1, 3, 8], 2, 'v19');
A('timone', 'vicini', 'timone', 'Tieni la rotta con Capitan Tempesta', 'Tieni la rotta # volte con Capitan Tempesta', n('timone'), [1, 5], 2, 'v20');
// ---------------------------------------------------------------- città: quello che si apre con le stelline, e quello che ci si fa
for (const [id, o] of Object.entries(VOCI)) if (o.k !== 'magie') A('n:' + id, o.k === 'vicini' ? 'vicini' : 'citta', 'lucchetto', `${o.k === 'vicini' ? 'Fai amicizia con ' : 'Taglia il nastro: '}${o.n}`, '', () => aperto(id) ? 1 : 0, [1], o.p > 200 ? 3 : o.p > 90 ? 2 : o.p > 30 ? 1 : 0);
A('incanti', 'vicini', 'bacchetta', 'La prima magia', 'Impara # magie', () => Object.entries(VOCI).filter(([id, o]) => o.k === 'magie' && aperto(id)).length, [1, 3, 5, 8, 11, 14, 17, 20], 3, 'v19');
for (const [i, k, t] of [[1, 'louvre', 'Il raggio di luna'], [2, 'notre', 'La melodia delle campane'], [3, 'mont', 'Il volo della collina'], [4, 'arc', 'La stella birichina'], [5, 'cafe', 'Colazione al volo'], [6, 'lux', 'Il labirinto delle lucciole'], [7, 'caro', 'Le lanterne sulla Senna'], [8, 'tower', 'In cima al mondo']]) A('v:' + k, 'citta', 'stella', `Vinci «${t}»`, '', () => S.hearts[i] ? 1 : 0, [1], i === 8 ? 3 : 2, k);
A('venduti', 'citta', 'stella', 'Vendi la prima cosa alla tua bancarella', 'Vendi # cose alla tua bancarella', n('venduti'), [1, 5, 15, 30, 60, 100, 160, 250], 1, 'piazza');
A('incassi', 'citta', 'stella', '', 'Guadagna # stelline con la bancarella', n('incassi'), [50, 200, 500, 1000, 2500, 5000], 2, 'piazza');
A('chieste', 'citta', 'parla', 'Porta a Matteo quello che cercano', 'Accontenta # richieste al mercato', n('richieste'), [1, 3, 7, 15, 30, 60], 2, 'piazza');
A('abitanti', 'citta', 'parla', '', 'Conosci # abitanti', () => chiacchiere().length, [3, 6, 9, 12, 15], 2);
A('parole', 'citta', 'parla', '', 'Fai # chiacchierate', () => chiacchiere().reduce((a, k) => a + S.n[k], 0), [10, 30, 60, 100, 200], 2);
A('funghi', 'citta', 'salto', 'Salta su un fungo', 'Salta # volte sui funghi', n('boing'), [1, 10, 30, 60, 100, 200], 2);
A('giostra', 'citta', 'giostra', 'Un giro sulla giostra', '# giri sulla giostra', n('giostra'), [1, 3, 10, 20], 2, 'giostra');
A('ruota', 'citta', 'ruotona', 'Un giro sulla ruota', '# giri sulla ruota', n('ruota'), [1, 3, 10], 2, 'ruota');
A('avvista', 'citta', 'cannocchiale', 'Avvista una cosa col cannocchiale', 'Avvista # cose col cannocchiale', lun(() => S.avv), [1, 3, 6, 9, 12], 3, 'cannocchiale');
A('vola', 'citta', 'tarta', 'Una stella alla tartaruga volante', '# stelle alla tartaruga volante', () => (S.gst || {}).vola || 0, [1, 2, 3], 2, 'volante');
A('popcorn', 'citta', 'popcorn', 'Popcorn al cinema', 'Popcorn # volte', () => (S.n.popcorn || 0) + (S.n.pop2 || 0), [1, 5, 15], 1, 'cinema');
A('ciak', 'citta', 'ciak', 'Ciak, si gira!', '# ciak davanti al cinema', n('ciak'), [1, 3, 8], 1, 'cinema');
A('quadri', 'citta', 'foto', 'Guarda da vicino un quadro', 'Guarda da vicino # quadri', quadri, [1, 5, 10, 20, 30, 40], 2, 'museo');
for (const [k, t, dove = 'museo'] of [['puzzle', 'il puzzle'], ['memory', 'il memory'], ['mosaico', 'il mosaico'], ['bolle', 'le bolle di sapone', 'v3'], ['stelle', 'le costellazioni', 'v6']]) A('m:' + k, 'citta', 'puzzle', `Una stella con ${t}`, `# stelle con ${t}`, () => Math.max(0, ...Object.entries(S.gst || {}).filter(([q]) => q === k || q.startsWith(k + ':')).map(q => q[1])), [1, 2, 3], 2, dove);
A('costella', 'citta', 'stella', 'Disegna una costellazione', 'Disegna # costellazioni', lun(() => S.cost), [1, 3, 6, 9, 12], 3, 'v6');
A('pesci', 'citta', 'pesce', 'Pesca un pesce', '# pesci diversi', lun(() => S.fish), [1, 3, 5, 7, 9, 11, 12, 13, 14], 3, 'maldive');
A('pescati', 'citta', 'pesce', 'Tira su un pesce', 'Tira su # pesci', n('pescati'), [1, 5, 10, 20, 35, 50, 75, 100], 2, 'maldive');
A('amo', 'citta', 'pesce', 'Porta a Zio Amo il pesce che cerca', 'Porta a Zio Amo # pesci che cerca', n('zio'), [1, 3, 7, 15, 30], 3, 'maldive');
A('voli', 'citta', 'aereo', 'Vola alle Maldive Ampezzane', 'Vola # volte alle Maldive Ampezzane', n('voli'), [1, 3, 7, 15, 30], 2, 'maldive');
A('nuota', 'citta', 'goccia', 'Fai il bagno nel mare', 'Fai # bagni nel mare', n('nuota'), [1, 3, 7, 15, 30], 2, 'maldive');
A('tuffi', 'citta', 'goccia', 'Tuffati dal trampolino', 'Fai # tuffi dal trampolino', n('tuffi'), [1, 3, 10, 25, 50], 2, 'maldive');
A('conchiglie', 'citta', 'stella', 'Raccogli una conchiglia', 'Raccogli # conchiglie', n('conchiglie'), [1, 5, 12, 30, 60], 2, 'maldive');
A('papere', 'citta', 'papera', 'Riporta a casa un anatroccolo', 'Riporta a casa # anatroccoli', lun(() => S.papere?.t), FINO(5), 2, 'barca');
A('smarriti', 'citta', 'pala', 'Ritrova una cosa persa da Capitan Baffetto', 'Ritrova # cose perse da Capitan Baffetto', () => S.tes?.rit?.length || 0, [1, 3, 5, 7, 10], 4, 'lux');
A('ciocc', 'citta', 'tazza', 'Una cioccolata in baita', '# cioccolate in baita', n('ciocc'), [1, 5, 15], 2, 'baita');
A('enrosa', 'citta', 'cuore', 'Guarda le montagne diventare rosa', 'Guarda # volte le montagne diventare rosa', n('enrosa'), [1, 5], 2, 'baita');
A('pupazzo', 'citta', 'neve', 'Fai un pupazzo di neve', 'Fai # pupazzi di neve', n('pupazzo'), [1, 5], 1, 'baita');
A('ballo', 'citta', 'nota', 'Una serata in pista da Bilbò', '# serate in pista da Bilbò', n('pista'), [1, 5, 15], 2, 'bilbo');
A('piatti', 'citta', 'gnam', 'Assaggia un piatto Al Chianti', 'Assaggia # piatti Al Chianti', lun(() => S.chianti?.gus), [1, 3, 6, 9, 13], 3, 'chianti');
A('sere', 'citta', 'tazza', 'Una stella ai tavoli Al Chianti', '# stelle ai tavoli Al Chianti', () => som(S.chianti?.sere), [1, 3, 6, 10, 15, 20, 25, 30], 3, 'chianti');
A('gusti', 'citta', 'tazza', 'Assaggia una specialità da Slurp', 'Assaggia # specialità da Slurp', lun(() => S.slurp?.gus), [1, 3, 5, 7], 2, 'slurp');
A('turni', 'citta', 'tazza', 'Una stella al bancone di Slurp', '# stelle al bancone di Slurp', () => som(S.slurp?.turni), [1, 3, 6, 10, 15, 20, 25, 30], 3, 'slurp');
// in macchina
const conAuto = () => Object.keys(S.auto?.own || {}).length > 0;
A('auto', 'imprese', 'auto', 'Compra una macchina', 'Compra # macchine', lun(() => S.auto?.own), FINO(8), 3);
A('gomme', 'botteghe', 'ruota', '', 'Cambia # gomme di fila in Officina', () => S.best.gomme || 0, [3, 6, 9, 12, 15], 2);
A('giri', 'citta', 'auto', 'Fai il giro dell’isola in macchina', 'Fai # giri dell’isola in macchina', n('giri'), [1, 5, 10, 25, 50], 2, conAuto);
A('passaggi', 'vicini', 'auto', 'Dai un passaggio a qualcuno', 'Dai # passaggi in macchina', n('passaggi'), [1, 5, 10, 20, 30, 50, 75, 100], 3, conAuto);
A('palloncini', 'citta', 'cuore', '', 'Prendi # palloncini in macchina', n('palloncini'), [10, 50, 100, 200, 400, 800], 3, conAuto);
A('unGiro', 'citta', 'cuore', '', 'Prendi # palloncini in un giro solo', () => S.best.palloncini || 0, [8, 12, 16, 20, 24], 3, conAuto);
A('trombe', 'citta', 'clacson', 'Compra un clacson nuovo', 'Compra # clacson nuovi', lun(() => S.auto?.tr), [1, 3, 6], 2, conAuto);
A('gare', 'citta', 'bandiera', 'Finisci una gara ai kart', 'Finisci # gare ai kart', n('kart'), [1, 3, 6, 10, 20, 30, 50], 3, 'kart');
A('vinte', 'citta', 'bandiera', 'Vinci una gara ai kart', 'Vinci # gare ai kart', n('kartv'), [1, 3, 6, 10, 20], 3, 'kart');
A('discese', 'citta', 'scia', 'Una discesa con gli sci', '# discese con gli sci', n('sci'), [1, 3, 6, 10, 20, 30], 3, 'monte');
A('obiettivi', 'citta', 'neve', 'Un obiettivo sulla neve', '# obiettivi sulla neve', () => (S.sci?.st || []).reduce((a, b) => a + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), 0), [1, 3, 5, 7, 9], 3, 'monte');
A('fave', 'citta', 'gnam', 'Trova una fava d’oro', 'Trova # fave d’oro', lun(() => S.cio?.fave), FINO(5), 2, 'isola');
A('dolci', 'citta', 'torta', '', 'Assaggia # dolci dell’isola', lun(() => S.cio?.dolci), [3, 6, 9, 12], 2, 'isola');
A('scivolo', 'citta', 'scivolo', 'Lo scivolo di cioccolato', '# volte sullo scivolo di cioccolato', n('scivolo'), [1, 5, 15], 2, 'isola');
A('caramelle', 'citta', 'scivolo', '', '# caramelle in una scivolata', () => S.best.scivolo || 0, [5, 10, 15], 2, 'isola');
A('tesoro', 'citta', 'pergamena', 'La prima tappa del tesoro', 'Il tesoro: tappa #', () => S.tes?.k || 0, [1, 2, 3, 4, 5, 6, 7, 8, 9], 3, 'isola');
// ---------------------------------------------------------------- tartarughina
A('merende', 'tarta', 'gnam', 'Una merenda per la tartarughina', '# merende per la tartarughina', n('merende'), [1, 5, 15, 30, 60, 100], 2);
A('bagni', 'tarta', 'goccia', 'Un bagnetto con le bolle', '# bagnetti con le bolle', n('bagni'), [1, 5, 15, 30], 2);
A('nanne', 'tarta', 'letto', 'Una ninna nanna', '# ninne nanne', n('nanne'), [1, 5, 15, 30], 2);
A('coccole', 'tarta', 'cuore', 'Una coccola', '# coccole', n('coccole'), [1, 10, 30, 60, 100], 2);
A('abbracci', 'tarta', 'cuore', 'Un abbraccio', '# abbracci', n('abbracci'), [1, 10, 30, 60, 100], 2);
A('trucchi', 'tarta', 'stella', 'Un trucco della tartarughina', '# trucchi della tartarughina', n('trucchi'), [1, 5, 15, 30], 2);
A('palleggi', 'tarta', 'palla', '', '# palleggi di fila', () => S.best.palleggi || 0, [5, 10, 15, 20, 30], 3);
A('cappellini', 'tarta', 'tarta', 'Un cappellino per la tartarughina', '# cappellini per la tartarughina', () => roba('tarta:')() + roba('lana:')(), [1, 3, 5, 8], 2);
// ---------------------------------------------------------------- imprese
A('baschi', 'imprese', 'abito', 'Un cappello nuovo per Bea', '# cappelli per Bea', () => roba('basco:')() + roba('pom:')(), [1, 3, 6, 10], 2);
A('cappotti', 'imprese', 'abito', 'Un cappotto nuovo', '# cappotti', roba('cappotto:'), [1, 3, 5, 8, 11], 2);
A('spille', 'imprese', 'stella', 'La prima spilla', '# spille', roba('spilla:'), [1, 3], 1);
A('scie', 'imprese', 'goccia', 'Il primo profumo', '# profumi', roba('scia:'), [1, 4], 2);
A('dischi', 'imprese', 'nota', 'Il primo disco', '# dischi', roba('disco:'), [1, 2, 4, 7, 10, 14], 2, 'b6');
A('canzoni', 'imprese', 'nota', 'Suona una canzone', 'Suona # canzoni', n('canzoni'), [1, 3, 6, 10, 16, 25, 40, 60, 100], 3, 'b6');
A('repertorio', 'imprese', 'libro', 'Impara una canzone', 'Impara # canzoni diverse', lun(() => S.suo), [1, 4, 8, 12, 16, 20], 3, 'b6');
A('incisi', 'imprese', 'nota', 'Incidi un disco tuo', 'Incidi # dischi tuoi', n('incisi'), [1, 3, 6, 10], 2);
A('ascolti', 'imprese', 'nota', 'Metti un disco a casa', 'Metti # dischi a casa', n('dischi'), [1, 5, 15, 30], 2);
A('storie', 'imprese', 'libro', 'Un libro tutto tuo', '# libri tuoi', roba('storia:'), [1, 2, 3], 1);
A('giorni', 'imprese', 'giu', '', 'Torna in città per # giorni', () => S.days || 0, [2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90], 3);
A('giornate', 'imprese', 'ok', 'Fai tutte e tre le cose del giorno', 'Fai tutte le cose del giorno per # giorni', n('giornate'), [1, 3, 7, 14, 21, 30, 45], 3);
A('guadagni', 'imprese', 'stella', '', 'Guadagna # stelline', () => S.tot || 0, [100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000, 15000, 20000, 30000], 3);
A('spese', 'imprese', 'borsa', '', 'Spendi # stelline', n('spese'), [50, 200, 500, 1000, 2000, 4000, 7000, 10000, 15000, 20000, 30000], 3);
export const MILLE = L, PER = Object.fromEntries(L.map(a => [a.id, a]));
// le missioni della storia sono stelle anche loro: quante ce ne sono in tutto lo dice storia.js
export function conStoria(quante) { if (PER.storia) return; A('storia', 'imprese', 'libro', 'La prima missione', 'Fai # missioni', () => S.sto?.tot || 0, [1, 3, 6, 10, 15, 20, 26, 33, 40, 50, 60, 75, 90, 110, 130, 160, 200, 250, 300, 400], 2); PER.storia = L.at(-1); }
export const totale = () => L.reduce((a, o) => a + o.gradini.length, 0);
export const libera = a => !a.k || (typeof a.k === 'function' ? a.k() : aperto(a.k));
export const premioDi = (a, i) => ATTIVITA[a.gradini.length < 2 ? a.dif : Math.round(i / (a.gradini.length - 1) * a.dif)];
export const testo = (a, i) => { const q = a.gradini[i]; return q === 1 && a.uno ? a.uno : (a.tanti || a.uno).replace('#', q >= 1000 ? String(q).replace(/(\d)(?=(\d{3})+$)/g, '$1.') : q); };
// quanti gradini sono stati raggiunti adesso, e quante stelle sono già tornate su
const arrivata = a => { const v = a.v(); let i = 0; while (i < a.gradini.length && v >= a.gradini[i]) i++; return i; };
export const fatte = () => som(S.att);
export function nuove() { const N = [], T = S.att ||= {}; for (const a of L) for (let i = T[a.id] || 0, m = arrivata(a); i < m; i++) N.push({ a, i, premio: premioDi(a, i) }); return N; }
export function raccogli(N) { const T = S.att ||= {}; let p = 0; for (const { a, i, premio } of N) if ((T[a.id] || 0) === i) { T[a.id] = i + 1; p += premio; } return p; }
// le più vicine da finire: una per gruppo, solo di cose già aperte
export function vicine(m = 3, gruppo) {
  const T = S.att || {}, R = []; for (const a of L) { if (!libera(a) || gruppo && a.g !== gruppo) continue; const i = Math.max(T[a.id] || 0, arrivata(a)); if (i >= a.gradini.length) continue; const v = a.v(), z = i ? a.gradini[i - 1] : 0; R.push({ a, i, v, q: a.gradini[i], k: (v - z) / (a.gradini[i] - z) * .8 + (v > 0 ? .1 : 0) + .1 / (1 + a.gradini[i] - v) }); }
  R.sort((x, y) => y.k - x.k); if (gruppo) return R.slice(0, m); const u = {}, O = []; for (const r of R) { if (u[r.a.g]) continue; u[r.a.g] = 1; O.push(r); if (O.length >= m) break; } return O;
}
