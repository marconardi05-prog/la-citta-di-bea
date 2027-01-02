// Bea arreda le case degli altri: chi chiede, che cosa vuole, quanto può spendere. Qui ci sono solo le richieste e lo stato, niente disegno.
// La stanza resta come l'ha fatta lei, e dopo un po' chi ci abita chiede qualcosa di nuovo.
import { S, save } from './save.js';
import { con } from './nomi.js';
import { sale } from './crescendo.js';
import { casa } from './vicini.js';
const LETTI = 'lettino|letto|castelletto|baldacchino|nuvoletto|conchiglia', SEDUTE = 'puf|panca|pufmaggio|poltrona|divano|chaise|uovo|divanocuore|sediadondolo|poltronatoppe|sedia|sgabello|sgabellozoppo', TAVOLI = 'tavolino|tondo|tavolo|isola|scrittoio';
// v: [che cosa, quale, quante]  quale: una lista di pezzi, @reparto, 'carta' o 'pav'
// s il nome della stanza · b quanto può spendere · p quanto dà a Bea · d che cosa dice prima · f che cosa dice dopo
const v = (t, q, n = 1) => ({ t, q, n });
export const PORTE = { 0: -1.9, 1: 1.9, 3: 1.9, 4: 2.0, 5: 1.8, 7: -2.7, 8: -2.2, 9: 1.8, 10: 2.4, 12: 2.0, 14: -2.0, 17: 2.0, 18: 1.8, 19: 1.9, 20: 1.8 };
export const RICHIESTE = {
  1: { s: 'La stanza degli ospiti', c: ['fiorellini', 'miele'], L: [
    { b: 320, p: 40, v: [v('Un letto', LETTI), v('Una poltrona o un dondolo', 'poltrona|sediadondolo|poltronatoppe|uovo|chaise'), v('Due luci', '@luci', 2)], d: ['Arriva mia sorella, e la stanza degli ospiti è vuota.', '*La arredo io! Che cosa le piace?', 'Un letto comodo, e una poltrona per lavorare a maglia.'], f: 'Mia sorella non vorrà più andare via. E nemmeno io, da qui.' },
    { b: 90, p: 20, v: [v('Un tappeto', '@tappeti'), v('Due piante', '@verde', 2)], d: ['Mia sorella ha i piedi freddi. E dice che manca un po’ di verde.'], f: 'Adesso cammina scalza e parla con le piante. Tutto normale.' },
    { b: 140, p: 24, v: [v('Un caminetto o una stufa', 'camino|stube')], d: ['Mia sorella resta anche per l’inverno. Servirebbe qualcosa che scaldi.'], f: 'Che calduccio! Metto subito le castagne.' }] },
  9: { s: 'La stanza dei pisolini', c: ['lune', 'moquetteblu'], L: [
    { b: 420, p: 45, v: [v('Un letto', LETTI), v('Due luci', '@luci', 2), v('Un tappeto', '@tappeti')], d: ['Ho un letto per la notte. Me ne serve uno per il pomeriggio.', '*Una stanza solo per i pisolini?', 'Finalmente qualcuno che mi capisce.'], f: 'È così bella che mi si chiudono gli occhi. È un complimento.' },
    { b: 70, p: 20, v: [v('Due peluche', 'peluche|tartapeluche|orso', 2)], d: ['Dormire da solo va bene. Dormire in compagnia va meglio.'], f: 'Hanno già scelto il loro lato del letto.' },
    { b: 110, p: 22, v: [v('Un carillon', 'carillon'), v('Una lampada luna o le stelle', 'lunalampada|l_stelle|neonstelle')], d: ['Mi addormento meglio con un po’ di musica e un po’ di luna.'], f: 'Zzz. Scusa. Grazie. Zzz.' }] },
  3: { s: 'La cameretta dei piccoli', c: ['cielo', 'bianche'], L: [
    { b: 480, p: 45, v: [v('Due letti', LETTI, 2), v('Due giochi', '@giochi', 2), v('Un tappeto', '@tappeti')], d: ['I piccoli dormono ancora tutti con me. Tutti. Anche sopra di me.', '*Ci penso io: una cameretta tutta per loro.', 'Sei un tesoro. E stanotte dormo.'], f: 'Hanno già litigato per il letto più bello. Vuol dire che è perfetta.' },
    { b: 90, p: 20, v: [v('Una tinozza o una vasca', 'tinozza|vasca|vascadoro')], d: ['Tornano sempre pieni di fango. Un bagnetto vicino ai letti sarebbe comodo.'], f: 'Splash! Ecco, l’hanno già trovata.' },
    { b: 120, p: 22, v: [v('Un altro gioco', '@giochi'), v('Le bandierine o le lucine', 'bandierine|lucine|ghirlanda')], d: ['Domani è il compleanno del più piccolo!'], f: 'Ha spento la candelina al terzo tentativo. Evviva!' }] },
  5: { s: 'Il giardino d’inverno', c: ['foglie', 'cotto'], L: [
    { b: 300, p: 40, v: [v('Quattro piante', '@verde', 4), v('Un posto per sedersi', SEDUTE), v('Un tavolino', TAVOLI)], d: ['D’inverno le mie piante hanno freddo, e io ho nostalgia.', '*Facciamo un giardino dentro casa!', 'Con una sedia, così posso leggere a loro il giornale.'], f: 'Le foglie si sono girate tutte verso di te. Lo fanno solo con chi amano.' },
    { b: 60, p: 18, v: [v('Tre fiori o vasetti', 'vasetto|rosa|cactus|bonsai|vasocrepato', 3)], d: ['Le piante grandi si annoiano. Vorrebbero qualcuno di piccolo.'], f: 'Il cactus fa finta di niente, ma è contento.' },
    { b: 100, p: 22, v: [v('Due luci', '@luci', 2), v('Un tappeto', '@tappeti')], d: ['Di sera non le vedo più. Le piante, dico. Loro mi vedono benissimo.'], f: 'Adesso leggiamo anche dopo cena.' }] },
  7: { s: 'La cucina dei clienti speciali', c: ['piastrelle', 'esagoni'], L: [
    { b: 520, p: 50, v: [v('Un posto per cucinare', 'cucinetta|cucina|forno|campagna|chef'), v('Un tavolo', 'tondo|tavolo|isola'), v('Due sedute', SEDUTE, 2)], d: ['Voglio cucinare davanti ai miei ospiti. Così vedono la magia.', '*E se si brucia qualcosa?', 'Fumo di scena.'], f: 'Magnifica! Stasera inaugurazione: lasagne.' },
    { b: 60, p: 18, v: [v('Tre cose sui ripiani', '@piccole', 3)], d: ['È bellissima, ma sembra che non ci viva nessuno. Manca un po’ di disordine bello.'], f: 'Ecco! Adesso ha appetito anche la stanza.' },
    { b: 110, p: 22, v: [v('Un frigo o una credenza', 'frigo|credenza|scaffale')], d: ['Le lasagne sono avanzate. Tutte. Dove le metto?'], f: 'Ci stanno giuste giuste. Non aprire lo sportello di colpo.' }] },
  4: { s: 'La sala prove', c: ['damasco', 'parquet'], L: [
    { b: 560, p: 50, v: [v('Due strumenti', '@musica', 2), v('Un posto per sedersi', SEDUTE), v('Un lampadario', 'l_paralume|l_ruota|l_stelle|l_mongolfiera|l_nuvola|l_disco|l_cristallo')], d: ['Ho un concerto fra poco, e nessun posto dove provare.', '*La sala prove la faccio io.', 'Piano. No, non “piano” lo strumento. Anche quello, però.'], f: 'Senti che acustica! Bravissima. Anzi: bravissimo, bis!' },
    { b: 130, p: 22, v: [v('Un altro strumento', '@musica')], d: ['Il mio amico Fagotto vuole suonare con me. Ma non ha con che cosa.'], f: 'Adesso siamo un duo. I vicini sono avvisati.' },
    { b: 100, p: 20, v: [v('Un tappeto', '@tappeti'), v('Altri due posti a sedere', SEDUTE, 2)], d: ['È venuto il pubblico! Due persone. Sono rimaste in piedi.'], f: 'Tutto esaurito. Che emozione.' }] },
  8: { s: 'La stanza dei giochi', c: ['stelline', 'scacchirosa'], L: [
    { b: 520, p: 45, v: [v('Tre giochi', '@giochi', 3), v('Un tappeto', '@tappeti'), v('Tre luci', '@luci', 3)], d: ['Mi hanno detto che sono grande per una stanza dei giochi.', '*Chi l’ha detto?', 'Uno senza stanza dei giochi.'], f: 'Il pavimento è ancora lava, ma adesso è una lava bellissima.' },
    { b: 140, p: 22, v: [v('Il flipper o i popcorn', 'flipper|popcorn|distributore')], d: ['Stasera vengono gli amici. Serve qualcosa che li lasci a bocca aperta.'], f: 'Sono entrati e nessuno ha più parlato. Missione compiuta.' },
    { b: 80, p: 20, v: [v('Tre posti a sedere', SEDUTE, 3)], d: ['Gli amici sono tornati. Con altri amici.'], f: 'Ora ci stiamo tutti. Quasi.' }] },
  10: { s: 'L’atelier', c: ['righe', 'betulla'], L: [
    { b: 420, p: 45, v: [v('La macchina da cucire', 'cucire'), v('Uno specchio', 'specchio|specchiomuro|toletta'), v('Un manichino', 'manichino')], d: ['Le clienti si provano gli abiti in corridoio. Non è elegante.', '*Le serve un atelier vero.', 'Con uno specchio che dica la verità, ma con gentilezza.'], f: 'Che stile. Hai mai pensato di vestire le stanze di mestiere?' },
    { b: 110, p: 22, v: [v('Un armadio o un appendiabiti', 'armadio|fiorito|parigino|armadione|appendi|baule|como'), v('Un paravento', 'paravento')], d: ['Ho sette abiti nuovi e nemmeno un gancio.'], f: 'Tutti in ordine di colore. Mi commuovo.' },
    { b: 120, p: 22, v: [v('Un divano', 'divano|chaise|divanocuore')], d: ['Chi aspetta fuori dal camerino si annoia. Di solito è un marito.'], f: 'Il marito si è addormentato. Perfetto.' }] },
  12: { s: 'La stanza di Natale', c: ['legno', 'noce'], L: [
    { b: 420, p: 45, v: [v('L’albero di Natale', 'natale'), v('Il caminetto o la stufa', 'camino|stube'), v('Le lucine o la ghirlanda', 'lucine|ghirlanda|bandierine')], d: ['Mancano solo pochi mesi a Natale. Sono in ritardissimo.', '*Allora la arrediamo subito.', 'Con l’albero, il fuoco e le luci. Il resto è contorno.'], f: 'Ho già sentito un campanello. Tu no?' },
    { b: 90, p: 20, v: [v('Tre peluche o giochi', 'peluche|tartapeluche|orso|trenino|cavallino|casadibambole', 3)], d: ['Sotto l’albero è vuoto. Un albero così si offende.'], f: 'Adesso sì. Non scuotere i pacchetti!' },
    { b: 100, p: 20, v: [v('Una poltrona', 'poltrona|poltronatoppe|uovo|sediadondolo'), v('Un tappeto', '@tappeti')], d: ['Mi serve un posto dove leggere le letterine.'], f: 'Ne ho lette dodici. Una era tua, vero?' }] },
  14: { s: 'L’ufficio segreto', c: ['righeblu', 'spina'], L: [
    { b: 440, p: 45, v: [v('Una scrivania', 'scrittoio'), v('Una libreria', 'libreria'), v('Due luci', '@luci', 2)], d: ['Mi serve un ufficio. Segreto. Non dirlo a nessuno.', '*A chi dovrei non dirlo?', 'Esatto. Impari in fretta.'], f: 'Ottimo lavoro. Ufficialmente, però, qui non c’è niente.' },
    { b: 90, p: 20, v: [v('Una lavagna', 'lavagna'), v('Un orologio', 'orologio|cucu|pendola')], d: ['Ho un caso difficile. Mi servono una lavagna e l’ora esatta.'], f: 'Il colpevole era il gatto. È sempre il gatto.' },
    { b: 90, p: 20, v: [v('Una poltrona o un divano', 'poltrona|divano|poltronatoppe|chaise')], d: ['Gli indiziati vogliono stare comodi. Dicono che confessano meglio.'], f: 'Hanno confessato tutti. Anche uno che non c’entrava.' }] },
  17: { s: 'Il laboratorio', c: ['mattoni', 'cotto'], L: [
    { b: 460, p: 45, v: [v('Un tavolo o una scrivania', 'tavolo|tondo|scrittoio|isola'), v('Una lavagna', 'lavagna'), v('Tre luci', '@luci', 3)], d: ['Il mio laboratorio è esploso. Un pochino.', '*Un pochino quanto?', 'Il tetto è tornato giù quasi subito.'], f: 'Fantastico! Resisterà almeno fino a giovedì.' },
    { b: 110, p: 22, v: [v('Il cannone di coriandoli o il trenino', 'cannone|trenino')], d: ['Mi manca un pezzo per un’invenzione. Un pezzo divertente.'], f: 'L’ho collegato alla caffettiera. Stai indietro.' },
    { b: 80, p: 20, v: [v('Due sedute', SEDUTE, 2)], d: ['Vengono a vedere l’invenzione. Meglio se stanno seduti.'], f: 'Hanno applaudito! Dopo aver smesso di tossire.' }] },
  18: { s: 'Il salottino del tempo', c: ['damascoblu', 'parquet'], L: [
    { b: 480, p: 45, v: [v('Tre orologi', 'orologio|cucu|pendola', 3), v('Un divano o una poltrona', 'divano|poltrona|chaise|divanocuore|uovo'), v('Un tavolino', TAVOLI)], d: ['Aggiusto il tempo degli altri e non ho mai tempo per me.', '*Ti serve un salottino. Con gli orologi?', 'Naturalmente. Mi rilassano.'], f: 'Tre orologi, tre ore diverse. Scelgo quella della merenda.' },
    { b: 80, p: 20, v: [v('Una teiera e altre due cose piccole', '@piccole', 3)], d: ['È l’ora del tè. Su uno degli orologi, almeno.'], f: 'Un tè alle cinque meno un quarto e tre secondi. Perfetto.' },
    { b: 100, p: 20, v: [v('Un tappeto', '@tappeti'), v('Una luce', '@luci')], d: ['Quando suonano tutti insieme, il pavimento trema.'], f: 'Il tappeto li ha calmati. Adesso fanno solo tic.' }] },
  19: { s: 'La stanza degli incantesimi', c: ['stelline', 'moquetteblu'], L: [
    { b: 480, p: 45, v: [v('Due luci', '@luci', 2), v('Una libreria', 'libreria|pilalibri|librini'), v('Un tappeto', '@tappeti')], d: ['Avevo una stanza bellissima. Poi ho provato un incantesimo di pulizia.', '*E ha pulito?', 'Ha pulito via tutto. Anche i muri, per un attimo.'], f: 'Magico! E non ho nemmeno usato la bacchetta.' },
    { b: 110, p: 22, v: [v('Un baule', 'baule'), v('Uno specchio', 'specchio|specchiomuro')], d: ['Il coniglio chiede un camerino suo. E un baule per i cappelli.'], f: 'È entrato nel baule ed è uscito dallo specchio. Che professionista.' },
    { b: 100, p: 20, v: [v('Una tenda dei segreti', 'tenda')], d: ['Mi serve un posto dove sparire. Per lavoro.'], f: 'Sono qui. Non mi vedi? Benissimo!' }] },
  20: { s: 'La cabina del capitano', c: ['coralline', 'noce'], L: [
    { b: 460, p: 45, v: [v('Un letto', LETTI), v('Un mappamondo o un telescopio', 'mappamondo|telescopio'), v('Un baule', 'baule')], d: ['A terra dormo male. Non si muove niente.', '*Ti faccio una cabina come in mare.', 'E un baule per il tesoro. Cioè, per i calzini.'], f: 'Manca solo il mal di mare. Grazie, ammiraglia!' },
    { b: 110, p: 22, v: [v('Un acquario', 'acquario')], d: ['Mi mancano i pesci. Loro sì che sanno ascoltare.'], f: 'Gli ho raccontato della tempesta del ’72. Sono rimasti a bocca aperta.' },
    { b: 80, p: 20, v: [v('Due luci', '@luci', 2), v('Un quadro o qualcosa alle pareti', '@muro')], d: ['Di notte sbatto contro il baule. Ogni notte.'], f: 'Terra in vista! Era il comodino.' }] },
  0: { s: 'Lo studio', c: ['panna', 'betulla'], L: [
    { b: 420, p: 45, v: [v('Un cavalletto', 'cavalletto'), v('Due luci', '@luci', 2), v('Un posto per chi posa', SEDUTE)], d: ['Dipingo in cucina. Ieri ho mescolato il blu col sugo.', '*E com’era?', 'Il quadro, buono. Il sugo, astratto.'], f: 'Che colori! Se fosse un quadro, lo firmerei. Ma lo firmi tu.' },
    { b: 90, p: 20, v: [v('Tre cose alle pareti', '@muro', 3)], d: ['Un muro vuoto mi guarda. E io non so che cosa dirgli.'], f: 'Adesso chiacchierano fra loro. Io dipingo in pace.' },
    { b: 90, p: 20, v: [v('Due piante', '@verde', 2), v('Un tavolino', TAVOLI)], d: ['Vorrei dipingere una natura morta. Però viva.'], f: 'Le ho fatte ferme ferme. Hanno talento.' }] },
};
// quando ha finito le sue, ognuno ogni tanto ha voglia di cambiare qualcosa
const ANCORA = [
  { b: 60, p: 18, v: [v('Pareti nuove', 'carta')], d: ['Mi sono stufato di questo colore. Scegli tu quello nuovo?'], f: 'Sembra un’altra stanza. E invece è sempre la mia!' },
  { b: 90, p: 18, v: [v('Due luci in più', '@luci', 2)], d: ['La sera qui è un po’ buio. Che cosa si può fare?'], f: 'Che atmosfera! Quasi quasi resto sveglio.' },
  { b: 60, p: 18, v: [v('Un pavimento nuovo', 'pav')], d: ['Il pavimento fa cric. Lo cambiamo?'], f: 'Non fa più cric. Un po’ mi manca.' },
  { b: 90, p: 18, v: [v('Tre cose piccole', '@piccole', 3)], d: ['È bella, ma i ripiani mi sembrano un po’ tristi.'], f: 'Bastava poco. Bastavi tu.' },
  { b: 100, p: 18, v: [v('Due piante in più', '@verde', 2)], d: ['Mi hanno detto che le piante fanno respirare meglio. Proviamo?'], f: 'Respiro benissimo. Anche le piante, credo.' },
  { b: 120, p: 20, v: [v('Un altro posto per sedersi', SEDUTE), v('Un tappeto in più', '@tappeti')], d: ['Aspetto un ospite importante. Dove lo faccio sedere?'], f: 'L’ospite importante eri tu. Accomodati!' },
];
const L0 = () => S.lav ||= {};
export const haStanza = j => L0()[j], puo = j => !!RICHIESTE[j];
export const stanza = j => { const l = L0()[j] ||= { i: 0, b: -1, m: [], c: RICHIESTE[j].c[0], p: RICHIESTE[j].c[1], bg: 0, q: null, x: 1 }; if (!l.x) { l.x = 1; l.bg = Math.round(l.bg * .14) * 10; } /* stanze cominciate con i prezzi di prima */ return l; };
export const quale = (j, i) => { const L = RICHIESTE[j].L; return i < L.length ? L[i] : ANCORA[(i - L.length + j) % ANCORA.length]; };
export const prossimo = j => L0()[j]?.i || 0;
// come la vedono le sfide
export function sfidaLavoro(j, i) { const q = quale(j, i), n = casa(j).nome; return { t: i ? `Cambia la stanza ${con('di', n)}` : `Arreda una stanza ${con('a', n)}`, p: q.p, d: q.d, f: q.f, ev: 'arredata', se: v => +v === j, via: 'lav', lav: 1 }; }
// quante ce ne sono, di quello che chiede
export const conta = (l, w, CAT) => w.q === 'carta' ? +(l.c !== l.q?.c) : w.q === 'pav' ? +(l.p !== l.q?.p) : l.m.filter(o => w.q[0] === '@' ? CAT[o[0]]?.r === w.q.slice(1) : w.q.split('|').includes(o[0])).length;
export const piace = (w, id, a) => w.q[0] === '@' ? a.r === w.q.slice(1) : w.q.split('|').includes(id);
// si comincia: da qui in poi si contano le cose nuove, e chi ci abita tira fuori altre stelline
export function comincia(j, i, CAT) { const l = stanza(j); if (l.b === i) return l; l.b = i; const q = quale(j, i); l.bg += q.b > 200 ? Math.round(q.b * .14) * 10 : sale(q.b); l.q = { c: l.c, p: l.p, n: i ? q.v.map(w => conta({ ...l, q: null }, w, CAT)) : [] }; for (const [k, w] of q.v.entries()) if (w.q === 'carta' || w.q === 'pav') l.q.n[k] = 0; save(true); return l; }
export function voglie(j, CAT) { const l = stanza(j); if (l.b < 0) return []; return quale(j, l.b).v.map((w, k) => { const n = conta(l, w, CAT) - (l.q?.n?.[k] || 0); return { ...w, ora: Math.max(0, Math.min(w.n, n)), ok: n >= w.n }; }); }
export function finita(j) { const l = stanza(j); l.i = Math.max(l.i, l.b + 1); l.b = -1; l.q = null; S.n.stanzefatte = (S.n.stanzefatte || 0) + 1; save(true); }
