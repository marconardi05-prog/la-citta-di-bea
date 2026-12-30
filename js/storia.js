// Le missioni di Bea. All'inizio otto passi per prendere la mano; poi la città è aperta e sceglie lei. Qui ci sono solo le parole e che cosa bisogna fare: a farle succedere pensa missioni.js.
// Una missione: { id, t: titolo, d: come si fa, ic, va: dove (vedi missioni.js), p: stelline, s: il posto che deve essere già aperto, e una di queste:
//   q: che cosa si fa arrivati lì (fra «» c'è proprio il tasto da toccare; se sono più righe vale la prima che trova il suo tasto) · chi: la persona da cui si va
//   apri: 'voce' (si apre con le stelline) · fase: n (la casa a quel livello) · st: () => [quanto, su quanto] · ev: 'evento', se: v => vale?, n: quante volte }
import { S } from './save.js';
import { aperto, VOCI } from './crescendo.js';
import { cose } from './attivita.js';
import { mie } from './parco.js';
const n = k => S.n[k] || 0, fino = (v, m = 1) => () => [Math.min(m, v()), m], V = () => S.villa || {}, lun = o => Array.isArray(o) ? o.length : Object.keys(o || {}).length, posati = () => (V().m || []).length;
const tinte = () => ['carte', 'pavi', 'tende', 'vernici'].reduce((a, k) => a + lun(V()[k]), 0), nomi = () => Object.values(V().st || {}).filter(q => q?.n).length, mieC = () => S.own.filter(q => /^(basco|cappotto|spilla|pom|scia)/.test(q)).length, podio = () => Math.min(9, ...Object.values(S.kart?.gara || {}).filter(Boolean));
const costa = L => L.sort((a, b) => VOCI[a].p - VOCI[b].p), porte = si => costa(Object.keys(VOCI).filter(k => VOCI[k].k === 'vicini' && !!aperto(k) === si)), SF = ['louvre', 'notre', 'mont', 'arc', 'cafe', 'lux', 'caro', 'tower'], unaSfida = () => SF.find((k, i) => aperto(k) && !S.hearts[i + 1]);
// che cosa c'è in casa sua, montato o ancora negli scatoloni
const ha = L => L.filter(id => (V().m || []).some(q => q[0] === id) || Object.keys(V().box || {}).some(k => k.split(':')[0] === id && V().box[k] > 0)).length, STRU = ['xilofono', 'microfono', 'chitarra', 'violino', 'sax', 'tastiera', 'piano', 'arpa', 'batteria', 'coda'], GIRA = ['giradischi', 'radio', 'jukebox'], montato = L => (V().m || []).some(q => L.includes(q[0]));
export const APRE = [['pet', 'Eccoci a casa, Bea. È piccola, ma crescerà.']];
export const GUIDA = [
  { id: 'scatole', t: 'Apri gli scatoloni', d: 'Metti le tue prime cose dove vuoi. Potrai sempre spostarle.', ora: () => posati() ? 'Tocca «Arreda» e metti le altre cose' : 'Tocca «Apri gli scatoloni»', ic: 'scatola', va: 'dentro', st: fino(posati, 7), p: 10 },
  { id: 'forno', t: 'Scopri il Panificio', d: 'È in Via Monte Napoleone. Segui la freccia.', ora: 'Tocca «Panificio»', ic: 'gnam', va: 'b0', ev: 'stanza', se: v => v === 'b0', p: 5 },
  { id: 'prima', t: 'Dai una mano a Zia Michetta', d: 'È dietro al banco del Panificio.', chi: 'k0', ic: 'stella', va: 'b0', st: fino(() => n('sfide')), p: 0, poi: [['pet', 'Con le stelline si compra tutto: mobili, posti nuovi, anche una casa più grande.']] },
  { id: 'mobile', t: 'Compra un mobile', d: 'Da Arredamenti, in Via Monte Napoleone.', ora: 'Tocca «Cosa vendi?»', ic: 'sedia', va: 'b5', st: fino(() => n('mobili')), p: 10 },
  { id: 'posto', t: 'Mettilo al suo posto', d: 'A casa, tocca «Arreda».', ora: 'Tocca «Arreda», in basso', ic: 'scatola', va: 'casa', st: fino(posati, 8), p: 10 },
  { id: 'notte', t: 'Vai a dormire', d: 'Avvicinati al letto.', ora: 'Tocca «Dormi», vicino al letto', ic: 'letto', va: 'dentro', ev: 'dormi', p: 5 },
  { id: 'toctoc', t: 'Conosci Nonna Lana', d: 'Abita vicino alla piazza.', ic: 'porta', apri: 'v1', p: 5 },
  { id: 'gomitolo', t: 'Dai una mano a Nonna Lana', d: 'Parla con lei, a casa sua.', chi: 'v1', ic: 'stella', va: 'v1', st: fino(() => (S.sf?.f?.v1 || []).length + (S.sf?.n?.v1 || 0)), p: 0 },
];
const conAuto = () => mie().length > 0;
// una volta sola ciascuna: compaiono quando il posto è aperto
export const LIBERE = [
  { id: 'colori', t: 'Cambia colore a una stanza', d: 'In «Arreda»: pareti, pavimento o tende.', ic: 'pennello', va: 'dentro', st: fino(tinte), p: 10 },
  { id: 'cavalli', s: 'giostra', t: 'Fai un giro in giostra', d: 'Prendi al volo tutto quello che luccica.', ora: 'Tocca «Sali sul cavallino»', ic: 'giostra', va: 'giostra', ev: 'giostra', p: 10 },
  { id: 'due', s: 'cannocchiale', t: 'Guarda lontano', d: 'Trova due cose con il cannocchiale.', ora: 'Tocca «Guarda lontano»', ic: 'cannocchiale', va: 'cannocchiale', st: fino(() => lun(S.avv), 2), p: 10 },
  { id: 'cuoca', t: 'Cucina il tuo primo piatto', d: 'Al fornello, a casa tua.', ora: 'Tocca «Cucina», al fornello', ic: 'gnam', va: 'dentro', ev: 'cucina', p: 15 },
  { id: 'banco', t: 'Metti in vendita tre cose', d: 'Portale a Matteo, alla tua bancarella.', ora: ['Tocca «Porta a Matteo»', 'Tocca «Incassa»'], ic: 'zaino', va: 'bea', st: fino(() => n('portate'), 3), p: 15 },
  { id: 'dieci', t: 'Dieci cose in casa', d: 'I mobili si comprano nei negozi.', ora: 'Tocca «Cosa vendi?»', ic: 'sedia', va: 'b5', st: fino(cose, 10), p: 15 },
  { id: 'costume', t: 'Compra un vestito', d: 'Un cappello, un cappotto o una spilla, in Boutique.', ora: 'Tocca «Cosa vendi?»', ic: 'abito', va: 'b7', st: fino(mieC), p: 10 },
  { id: 'bolle', t: 'Lava la tartarughina', d: 'Tocca la sua faccina, in alto a destra.', ora: 'Tocca la tartarughina, in alto a destra', ic: 'goccia', va: 'tarta', ev: 'bagno', p: 5 },
  { id: 'pop', s: 'cinema', t: 'Prepara i popcorn', d: 'Al carretto davanti al cinema.', ora: 'Tocca «Popcorn!»', ic: 'popcorn', va: 'cinema', st: fino(() => n('popcorn') + n('pop2')), p: 10 },
  { id: 'azione', s: 'cinema', t: 'Gira una scena', d: 'Tocca il ciak davanti al cinema.', ora: 'Tocca «Ciak, si gira!»', ic: 'ciak', va: 'cinema', st: fino(() => n('ciak')), p: 10 },
  { id: 'arpa', t: 'Suona una canzone', d: 'Provala all’arpa del negozio di musica.', ora: 'Tocca «Suona», all’arpa', ic: 'nota', va: 'b6', ev: 'suona', p: 10 },
  { id: 'nome', t: 'Dai un nome a una stanza', d: 'In «Arreda», tocca il nome in alto.', ic: 'matita', va: 'dentro', st: fino(nomi), p: 5 },
  { id: 'quadri', s: 'museo', t: 'Guarda cinque quadri', d: 'Al museo, uno per uno.', ora: 'Avvicinati ai quadri, uno per uno', ic: 'foto', va: 'museo', st: fino(() => Object.keys(S.visti).filter(k => k.startsWith('f:')).length, 5), p: 15 },
  { id: 'strumento', t: 'Compra uno strumento', d: 'Nel negozio di musica. Poi lo suoni a casa.', ora: 'Tocca «Cosa vendi?»', ic: 'nota', va: 'b6', st: fino(() => ha(STRU)), p: 15 },
  { id: 'incidi', s: () => ha(STRU) > 0, t: 'Incidi un disco tutto tuo', d: 'Suona a casa e tocca «Registra».', ora: () => montato(STRU) ? 'Tocca «Suona», poi «Registra»' : 'Prima monta lo strumento: tocca «Arreda»', ic: 'nota', va: 'dentro', ev: 'incide', p: 20 },
  { id: 'vinile', s: () => ha(GIRA) > 0, t: 'Metti un disco', d: 'Sul giradischi, a casa tua.', ora: () => montato(GIRA) ? 'Tocca «Metti un disco»' : 'Prima monta il giradischi: tocca «Arreda»', ic: 'nota', va: 'dentro', ev: 'disco', p: 5 },
  { id: 'cima2', s: 'ruota', t: 'Sali sulla ruota', d: 'Da lassù si vede il mare tutto intorno.', ora: 'Tocca «Sali sulla ruota»', ic: 'ruotona', va: 'ruota', ev: 'ruota', p: 15 },
  { id: 'sfida', s: unaSfida, t: 'Vinci la sfida di un quartiere', d: 'Ce n’è una in ogni quartiere.', ora: () => `Tocca «${VOCI[unaSfida()]?.n}»`, ic: 'stella', va: unaSfida, ev: 'vinta', p: 25 },
  { id: 'papere', s: 'barca', t: 'Salva cinque anatroccoli', d: 'Passa vicino a loro in barca: ti seguono.', ora: ['Tocca «Sali in barca»', 'Tocca «Chiama la barchetta»'], ic: 'papera', va: 'barca', st: fino(() => lun(S.papere?.t), 5), p: 25 },
  { id: 'tre', s: 'maldive', t: 'Pesca tre pesci diversi', d: 'Dal pontile delle Maldive Ampezzane.', ora: 'Tocca «Pesca», in fondo al pontile', ic: 'pesce', va: 'pesca', st: fino(() => lun(S.fish), 3), p: 20 },
  { id: 'cioccolata', s: 'baita', t: 'Prepara una cioccolata', d: 'Al fornello della baita.', ora: ['Chiedi una «Cioccolata calda»', 'Tocca «Entra nella baita»'], ic: 'tazza', va: 'baita', st: fino(() => n('ciocc')), p: 15 },
  { id: 'pupazzo', s: 'v12', t: 'Fai un pupazzo di neve', d: 'A casa di Nonno Vischio.', ora: 'Tocca «Fai un pupazzo di neve»', ic: 'neve', va: 'v12', ev: 'pupazzo', p: 15 },
  { id: 'pista', s: 'bilbo', t: 'Balla da Bilbò', d: 'In mezzo alla pista.', ic: 'nota', va: 'bilbo', st: fino(() => n('pista')), p: 20 },
  { id: 'falo', s: 'slurp', t: 'Arrostisci un marshmallow', d: 'Al falò di Slurp, seduta sul tronco.', ora: 'Tocca «Siediti al fuoco»', ic: 'fuoco', va: 'slurp', ev: 'marsh', p: 15 },
  { id: 'caldo', s: 'slurp', t: 'Assaggia tre specialità', d: 'Da Slurp.', ora: () => S.n['ab:cannella'] ? 'Tocca «Prendi qualcosa»' : 'Parla con Cannella', ic: 'tazza', va: 'slurp', st: fino(() => lun(S.slurp?.gus), 3), p: 15 },
  { id: 'gondola', s: 'chianti', t: 'Fai un giro in gondola', d: 'Tino aspetta davanti al ristorante.', ora: 'Tocca «Sali in gondola»', ic: 'barca', va: 'chianti', ev: 'gondola', p: 15 },
  { id: 'sera', s: 'chianti', t: 'Servi ai tavoli', d: 'Aiuta Anna Rita per una sera.', ora: ['Tocca «Il libro delle serate»', 'Tocca «Entra Al Chianti»'], ic: 'tazza', va: 'chianti', st: fino(() => n('chianti')), p: 25 },
  { id: 'gara', s: 'kart', t: 'Corri una gara', d: 'Al Kartodromo. Basta arrivare in fondo.', ora: 'Tocca «Sali sul kart»', ic: 'bandiera', va: 'kart', st: fino(() => n('kart')), p: 20 },
  { id: 'podio', s: 'kart', t: 'Arriva sul podio', d: 'Fra i primi tre, al Kartodromo.', ora: 'Tocca «Sali sul kart»', ic: 'bandiera', va: 'kart', st: () => [podio() <= 3 ? 1 : 0, 1], p: 30 },
  { id: 'vinci', s: 'kart', t: 'Vinci una gara', d: 'Quella che preferisci, al Kartodromo.', ora: 'Tocca «Sali sul kart»', ic: 'bandiera', va: 'kart', st: fino(() => n('kartv')), p: 40 },
  { id: 'discesa', s: 'monte', t: 'Scendi con gli sci', d: 'Fino in fondo alla pista.', ora: 'Tocca «Sali in seggiovia»', ic: 'scia', va: 'monte', st: fino(() => n('sci')), p: 25 },
  { id: 'sei', s: 'isola', t: 'Assaggia sei dolci', d: 'Sull’isola di cioccolata.', ora: 'Avvicinati a un dolce e assaggialo', ic: 'torta', va: 'isola', st: fino(() => lun(S.cio?.dolci), 6), p: 20 },
  { id: 'giu', s: 'isola', t: 'Scendi dallo scivolo', d: 'Parte dalla cima della montagna di cioccolata.', ora: 'Sali in cima alla montagna e tocca «Scivola!»', ic: 'scivolo', va: 'isola', st: fino(() => n('scivolo')), p: 15 },
  { id: 'fave', s: 'isola', t: 'Trova le cinque fave d’oro', d: 'Sono nascoste sull’isola di cioccolata.', ora: 'Cercale in giro: brillano', ic: 'gnam', va: 'isola', st: fino(() => lun(S.cio?.fave), 5), p: 50 },
  { id: 'gomme', t: 'Cambia le gomme', d: 'Alla Signora Marmitta serve una mano, in Officina.', ora: 'Tocca «Cambia le gomme»', ic: 'ruota', va: 'b9', ev: 'gioco', se: v => v.id === 'gomme', p: 10 },
  { id: 'macchina', s: () => conAuto() || S.pts >= 600, t: 'Compra la tua prima macchina', d: 'In Officina, da 600 stelline in su.', ora: 'Tocca «Cosa vendi?»', ic: 'auto', va: 'b9', st: fino(() => mie().length), p: 30 },
  { id: 'panoramica', s: conAuto, t: 'Fai il giro dell’isola', d: 'La Panoramica gira tutto intorno: segui la strada.', ic: 'auto', guida: 1, va: '', ev: 'giro', p: 20 },
  { id: 'passaggio', s: conAuto, t: 'Dai un passaggio', d: 'Qualcuno aspetta sul ciglio della strada.', ora: 'Tocca «Fai salire»', ic: 'auto', guida: 1, va: 'ciglio', ev: 'passaggio', p: 15 },
  { id: 'palloncini', s: conAuto, t: 'Prendi dodici palloncini', d: 'Guidando, in un giro solo. Si parte dall’arco vicino a casa tua.', ora: 'Tocca «Caccia ai palloncini»', ic: 'cuore', guida: 1, va: 'arco', ev: 'palloncini', se: v => v >= 12, p: 20 },
  { id: 'otto', t: 'Conosci otto vicini', d: 'Bussa alle porte ancora chiuse.', ora: 'Tocca «Fai amicizia»', ic: 'porta', s: () => porte(true).length > 3, va: () => porte(false)[0], st: fino(() => porte(true).length, 8), p: 40 },
  { id: 'quaranta', t: 'Quaranta cose in casa', d: 'I mobili si comprano nei negozi.', ora: 'Tocca «Cosa vendi?»', ic: 'sedia', s: () => cose() > 20, va: 'b5', st: fino(cose, 40), p: 60 },
  { id: 'cima', s: 'tower', t: 'Arriva in cima alla Torre', d: 'Sali di macaron in macaron.', ora: 'Tocca «In cima al mondo»', ic: 'stella', va: 'tower', st: fino(() => S.hearts[8] ? 1 : 0), p: 100 },
];
// quando non c'è niente di nuovo: si possono rifare quante volte si vuole
export const SEMPRE = [
  { id: 'r1', t: 'Prendi tre stelle in un gioco', d: 'Uno qualsiasi, nei negozi.', ora: 'Tocca «Inforna!»', ic: 'stella', va: 'b0', ev: 'gioco', se: v => v.stelle >= 3, p: 20 },
  { id: 'r2', t: 'Cucina due piatti', d: 'Al fornello, a casa tua.', ora: 'Tocca «Cucina», al fornello', ic: 'gnam', va: 'dentro', ev: 'cucina', n: 2, p: 15 },
  { id: 'r3', s: 'maldive', t: 'Pesca quattro pesci', d: 'Dal pontile delle Maldive Ampezzane.', ora: 'Tocca «Pesca», in fondo al pontile', ic: 'pesce', va: 'pesca', ev: 'pesca', n: 4, p: 20 },
  { id: 'r4', t: 'Vendi tre cose', d: 'Alla tua bancarella, con Matteo.', ora: ['Tocca «Porta a Matteo»', 'Tocca «Incassa»'], ic: 'zaino', va: 'bea', ev: 'vende', n: 3, p: 15 },
  { id: 'r5', s: 'kart', t: 'Corri una gara', d: 'Al Kartodromo.', ora: 'Tocca «Sali sul kart»', ic: 'bandiera', va: 'kart', ev: 'gara', p: 20 },
  { id: 'r6', t: 'Compra una cosa per la casa', d: 'Nel negozio che vuoi.', ora: 'Tocca «Cosa vendi?»', ic: 'sedia', va: 'b5', ev: 'mobile', p: 15 },
  { id: 'r10', s: () => montato(STRU), t: 'Suona due canzoni', d: 'Con uno dei tuoi strumenti.', ora: 'Tocca «Suona», a casa', ic: 'nota', va: 'dentro', ev: 'suona', n: 2, p: 15 },
  { id: 'r11', s: conAuto, t: 'Dai due passaggi', d: 'Sulla cartina vedi chi aspetta.', ora: 'Tocca «Fai salire»', ic: 'auto', guida: 1, va: 'ciglio', ev: 'passaggio', n: 2, p: 20 },
  { id: 'r12', s: conAuto, t: 'Prendi sedici palloncini', d: 'Guidando, in un giro solo.', ora: 'Tocca «Caccia ai palloncini»', ic: 'cuore', guida: 1, va: 'arco', ev: 'palloncini', se: v => v >= 16, p: 20 },
  { id: 'r7', s: 'monte', t: 'Scendi con gli sci', d: 'Sul Monte Faloria.', ora: 'Tocca «Sali in seggiovia»', ic: 'scia', va: 'monte', ev: 'sci', p: 20 },
  { id: 'r8', s: 'slurp', t: 'Fai un turno da Slurp', d: 'Aiuta Cannella dietro il bancone.', ora: () => S.n['ab:cannella'] ? 'Tocca «Lavora al bancone»' : 'Parla con Cannella', ic: 'tazza', va: 'slurp', ev: 'slurp', p: 20 },
  { id: 'r9', s: 'chianti', t: 'Servi ai tavoli', d: 'Aiuta Anna Rita, Al Chianti.', ora: ['Tocca «Il libro delle serate»', 'Tocca «Entra Al Chianti»'], ic: 'tazza', va: 'chianti', ev: 'chianti', p: 20 },
];
// ogni tanto, fra una missione e l'altra, arriva qualcosa per la casa
export const DONI = [['neonstelle', 0], ['bandierine', 0], ['t_stella', 0], ['q_mare', 0], ['globoneve', 0], ['carillon', 0], ['natale', 0], ['tartapeluche', 0], ['candelabro', 0], ['fontana', 0], ['lunalampada', 0]];
