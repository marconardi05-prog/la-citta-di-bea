// I vicini si ricordano di Bea. A ogni visita chi abita lì può avere una cosa sola da raccontarle, e non la ripete mai:
// il regalo dell'altra volta, la stanza che ha arredato lei, quello che ha fatto in giro, e la sua storia, che va avanti secondo le risposte di Bea.
import { S, save } from './save.js';
import { con } from './nomi.js';
import { casa } from './vicini.js';
import { io } from './voltobea.js';
import { sf } from './sfide.js';
import { CAT } from './catalogo.js';
import { passo } from './crescono.js';
import { resta, sentita, segna } from './frasi.js';
// La storia di ognuno, in tre visite. d: che cosa dice · s: le due risposte di Bea [tasto, che cosa le risponde] · r: come si ricorda la risposta dell'altra volta (prima o seconda)
const STORIE = {
  0: [
    { d: ['Sto dipingendo un quadro, ma non so decidere il cielo.'], s: [['Rosa', 'Rosa! Ci vuole coraggio. Mi piace.'], ['Celeste', 'Celeste. Non delude mai.']] },
    { r: ['Il cielo rosa che hai scelto è finito. È finito anche il rosa.', 'Il cielo celeste che hai scelto è finito. Ci ho messo tre giorni e un panino.'], d: ['Manca qualcuno, lì sotto. Ci metto te?'], s: [['Sì, con la tartarughina', 'Allora servono due pennelli: uno grande e uno piccolissimo.'], ['Meglio un albero', 'Un albero. Sta fermo e non si lamenta. Ottima idea.']] },
    { r: ['Il quadro è finito. Sotto il cielo ci siete tu e la tartarughina.', 'Il quadro è finito. L’albero è venuto così bene che ci si è posato un uccellino vero.'], d: ['L’ho intitolato «Bea». Chi lo guarda sorride, e io faccio finta di niente.'] }],
  1: [
    { d: ['Sto facendo una sciarpa, tesoro. Ma non ho ancora deciso per chi.'], s: [['Per me?', 'Speravo proprio che lo dicessi.'], ['Per la tartarughina', 'Una sciarpa piccola piccola. Farò in un attimo.']] },
    { r: ['La tua sciarpa è a metà. Ed è già più lunga di me.', 'La sciarpina è pronta. Poi ho fatto anche il berretto. E i calzini.'], d: ['E tu, sai lavorare a maglia?'], s: [['M’insegni?', 'Un dritto, un rovescio, un biscotto. Il segreto è il biscotto.'], ['Preferisco guardare', 'Allora siediti qui vicino. In compagnia viene meglio.']] },
    { r: ['Ti sei esercitata? Un dritto, un rovescio, un biscotto. Brava, il biscotto ti viene benissimo.', 'Ho messo una sedia vicino alla mia. Quella è la tua, da adesso in poi.'], d: ['Quando passi tu, la lana si aggroviglia meno. Non so come fai.'] }],
  3: [
    { d: ['I piccoli cercano un nome per la loro squadra di tuffi.'], s: [['I Fulmini', 'I Fulmini! Stanno già correndo in tondo.'], ['Le Polpette', 'Le Polpette! Ridono da cinque minuti.']] },
    { r: ['I Fulmini si allenano tutti i giorni. Ieri hanno centrato il secchio.', 'Le Polpette si allenano tutti i giorni. Più che tuffarsi, rotolano.'], d: ['Domenica c’è la gara. Che premio preparo?'], s: [['Una medaglia per tutti', 'Per tutti. Così non piange nessuno. Nemmeno io.'], ['Una merenda per tutti', 'Una merenda! Ti vogliono già come allenatrice.']] },
    { r: ['Le medaglie non se le tolgono nemmeno per dormire.', 'Dopo la gara si sono tuffati nella merenda. Dieci e lode.'], d: ['Il più piccolo dice che da grande vuole fare Bea.'] }],
  4: [
    { d: ['Ho scritto una melodia nuova. Le manca il finale.'], s: [['Allegro', 'Allegro! Allora servono più piedi che battono.'], ['Dolce', 'Dolce. Come quando fuori piove e tu sei dentro.']] },
    { r: ['Il finale allegro funziona. Ballano anche le sedie.', 'Il finale dolce funziona. Ieri si è commosso il metronomo.'], d: ['Adesso serve un titolo.'], s: [['«Passeggiata»', '«Passeggiata». Semplice, elegante, senza fiatone.'], ['«La tartaruga corre»', 'Allora la suono lentissima. Ma con grinta.']] },
    { r: ['Ieri ho suonato «Passeggiata» per tutto il quartiere.', 'Ieri ho suonato «La tartaruga corre». È durata due ore.'], d: ['Alla fine ho detto che il finale l’hai scelto tu. Applausi!'] }],
  5: [
    { d: ['È spuntata una piantina che non conosco. Dove la metto?'], s: [['Al sole', 'Al sole. Le preparo un cappellino.'], ['All’ombra', 'All’ombra. È timida, si vede.']] },
    { r: ['La piantina al sole è cresciuta di tre dita. Il cappellino le sta già stretto.', 'La piantina all’ombra è cresciuta di tre dita. Di notte, quando non guardavo.'], d: ['Con un nome crescono meglio. Come la chiamo?'], s: [['Gelsomina', 'Gelsomina! Ha mosso una foglia. Le piace.'], ['Ugo', 'Ugo. Serio, affidabile. Da oggi gli do del lei.']] },
    { r: ['Gelsomina è fiorita! Un fiore solo, ma enorme.', 'Ugo è fiorito! Fa finta di niente, ma è fierissimo.'], d: ['Ho girato il vaso verso la porta. Così, quando arrivi, ti vede.'] }],
  6: [
    { d: ['Ho trovato una stella che non c’è su nessuna carta. Mi aiuti con il nome?'], s: [['Stella Bea', 'Stella Bea. In effetti brilla proprio nel modo giusto.'], ['Stella Tartaruga', 'Stella Tartaruga. In effetti va pianissimo.']] },
    { r: ['Stanotte la Stella Bea era la più luminosa. L’ho scritto tre volte.', 'La Stella Tartaruga si è spostata di un millimetro. Che emozione!'], d: ['Lì vicino ce n’è un’altra, piccolina.'], s: [['È una sua amica', 'Un’amica! Ecco perché si fanno l’occhiolino.'], ['È la sua casa', 'Una casa tutta sua. Con vista sulla Terra.']] },
    { r: ['Ho guardato meglio: le due amiche si avvicinano un pochino ogni notte.', 'Ho guardato meglio: la casa della stella ha la luce accesa.'], d: ['Adesso sono sulla carta del cielo. Accanto ho scritto: «Trovata con Bea».'] }],
  7: [
    { d: ['Sto inventando un piatto nuovo. Lo faccio dolce o salato?'], s: [['Dolce', 'Dolce! Mi tolgo il cappello.'], ['Salato', 'Salato! La pentola grande è già felice.']] },
    { r: ['Il dolce nuovo ha sette strati. L’ottavo l’ho assaggiato.', 'Il piatto salato è pronto. Sa di mare e di domenica.'], d: ['E come lo porto in tavola?'], s: [['In un piatto enorme', 'Enorme. Così sembra poco, e si fa il bis.'], ['In tante ciotoline', 'Ciotoline! Una per ogni volta che dico «solo un assaggio».']] },
    { r: ['Il piatto enorme è un successo. Per portarlo servono due camerieri.', 'Le ciotoline sono un successo. Ne ho contate quaranta. Vuote.'], d: ['Sul menu l’ho chiamato «Come dice Bea».'] }],
  8: [
    { d: ['Costruisco una pista per le biglie! Ci metto un salto o un giro a testa in giù?'], s: [['Un salto!', 'Il salto! Poi pensiamo anche all’atterraggio.'], ['A testa in giù!', 'A testa in giù! Alla biglia blu gira già la testa.']] },
    { r: ['Il salto funziona! Una biglia è finita sul lampadario.', 'Il giro a testa in giù funziona! Al terzo tentativo e con due cuscini.'], d: ['E il traguardo, dove lo faccio?'], s: [['Sotto il letto', 'Sotto il letto! Così si vince al buio.'], ['Davanti alla porta', 'Davanti alla porta! Così chi entra vede chi ha vinto.']] },
    { r: ['Sotto il letto ho ritrovato tutte le biglie. E tre calzini.', 'La biglia rossa ha vinto proprio mentre arrivavi!'], d: ['La più veloce l’ho chiamata Bea. Non perde mai. Non so come fa.'] }],
  9: [
    { d: ['Stanotte ho fatto mezzo sogno. C’era una porta, e mi sono svegliato.'], s: [['Bisogna aprirla!', 'Va bene. Adesso torno a dormire e la apro.'], ['Prima si bussa', 'Giusto. Ci vuole educazione anche nei sogni.']] },
    { r: ['Nel sogno ho aperto la porta. C’era un prato, e tu passeggiavi.', 'Nel sogno ho bussato. Mi hai aperto tu, con il cappotto.'], d: ['Poi mi sono svegliato sul più bello. Come continua?'], s: [['Arriva un gelato', 'Un gelato! Allora dormo con il cucchiaino.'], ['Si va sulla luna', 'Sulla luna! Metto le pantofole pesanti.']] },
    { r: ['Il gelato del sogno era alla nocciola. Ne ho chiesto due volte.', 'Sulla luna si dorme benissimo. È tutto morbido.'], d: ['I sogni più belli cominciano quando passi tu.'] }],
  10: [
    { d: ['Ho una stoffa bellissima e nessuna idea. Un mantello o una gonna?'], s: [['Un mantello', 'Un mantello! Per entrare in scena anche al Panificio.'], ['Una gonna', 'Una gonna! Di quelle che girano da sole.']] },
    { r: ['Il mantello è imbastito. Si voltano anche i piccioni.', 'La gonna è imbastita. Ha già fatto due giri senza di me.'], d: ['Manca la fodera: la parte che non vede nessuno, ma tu lo sai.'], s: [['A stelline', 'Stelline nascoste. Un segreto elegante.'], ['A fiori', 'Fiori nascosti. La primavera in tasca.']] },
    { r: ['Ieri, al buio, la fodera a stelline brillava.', 'La fodera a fiori profuma. Non chiedermi come.'], d: ['Tutti la vogliono comprare. Ma non si vende: l’abbiamo pensata insieme.'] }],
  12: [
    { d: ['Quest’anno vorrei un Natale diverso. Un po’ più…'], s: [['Più luci!', 'Più luci! Da domani mi vedono fin dalla Torre.'], ['Più dolci!', 'Più dolci! Mi sacrifico io e li assaggio tutti.']] },
    { r: ['Ho aggiunto le luci. Di sera metto gli occhiali da sole.', 'Ho assaggiato undici dolci. Il dodicesimo lo tengo per te.'], d: ['E in cima all’albero? La stella è un po’ vecchiotta.'], s: [['Una tartarughina', 'Una tartarughina! Ci metterà un po’, a salire.'], ['Un cuore', 'Un cuore. Hai ragione: è quello che conta.']] },
    { r: ['La tartarughina è arrivata in cima all’albero. Con calma.', 'Il cuore in cima all’albero si accende quando qualcuno ride.'], d: ['Qui è Natale tutto l’anno. Quando passi tu, un po’ di più.'] }],
  14: [
    { d: ['Ho un caso. È sparito un biscotto. Di chi sospetti?'], s: [['Del piccione', 'Il piccione. Ha sempre quell’aria innocente.'], ['Di te, Ispettore', 'Di me?! Interessante. Mi terrò d’occhio.']] },
    { r: ['Ho interrogato il piccione. Ha detto solo «cru».', 'Mi sono interrogato. Ho risposto in modo molto vago.'], d: ['Ma ho trovato una briciola sotto la finestra.'], s: [['È un indizio!', 'Un indizio! Nessuno tocchi quella briciola.'], ['È una briciola', 'Una briciola. L’ho mangiata. Oh. Era una prova?']] },
    { r: ['L’indizio portava alla credenza. Dietro c’era il biscotto, intero.', 'Senza la prova, il caso è chiuso. Però era buonissima, la prova.'], d: ['Nel rapporto ho scritto: risolto con Bea, la migliore assistente.'] }],
  17: [
    { d: ['La mia macchina nuova fa qualcosa. Ma non ho ancora capito che cosa.'], s: [['Forse le bolle', 'Le bolle! Questo spiega il sapone.'], ['Forse il caffè', 'Il caffè! Questo spiega il profumo.']] },
    { r: ['Faceva le bolle, avevi ragione. Però quadrate.', 'Faceva il caffè, avevi ragione. Però verso l’alto.'], d: ['C’è anche un pulsante rosso che non ho mai premuto.'], s: [['Premiamolo!', 'Ecco… si è accesa la radio. Che sollievo.'], ['Meglio di no', 'Saggia decisione. Ci appoggio sopra un vasetto.']] },
    { r: ['Ho premuto ancora il pulsante rosso. Stavolta mi ha fatto ciao con la manina.', 'Il vasetto sul pulsante rosso è fiorito. La scienza non sa perché.'], d: ['L’ho chiamata BEA-1. Funziona sempre al primo colpo. Quasi.'] }],
  18: [
    { d: ['Ho un orologio che va avanti di cinque minuti. Lo aggiusto?'], s: [['Sì, che sia preciso', 'Preciso. Prendo la lente.'], ['No, è simpatico', 'Hai ragione. Arriva sempre per primo alle feste.']] },
    { r: ['Quell’orologio adesso è preciso. Si annoia un po’, ma è preciso.', 'L’orologio che va avanti sta benissimo. Stamattina ha svegliato la sveglia.'], d: ['Gli manca un suono. Che cosa gli metto?'], s: [['Un cucù', 'Un cucù. Speriamo che sia mattiniero.'], ['Un campanellino', 'Un campanellino. Discreto, come me.']] },
    { r: ['Il cucù canta ogni ora. A mezzanotte, per fortuna, sussurra.', 'Il campanellino suona ogni ora. Tutti pensano che sia il gelataio.'], d: ['Il tempo passa meglio, quando passi tu.'] }],
  19: [
    { d: ['Provo un trucco nuovo. Faccio apparire un coniglio o un mazzo di fiori?'], s: [['Un coniglio', 'Un coniglio! Abraca… no, quello c’era già.'], ['Dei fiori', 'Dei fiori! Ecco: uno. È un inizio.']] },
    { r: ['Il trucco del coniglio riesce. Adesso i conigli sono sei.', 'Il trucco dei fiori riesce. Lì sotto, da qualche parte, c’è il tavolo.'], d: ['Per il gran finale serve una parola magica.'], s: [['«Focaccia»', '«Focaccia»! Si sente che ha potere.'], ['«Tartalà»', '«Tartalà»! Mi è venuta la pelle d’oca. Anche al cappello.']] },
    { r: ['Ho detto «Focaccia» e si è accesa la luce. Che brividi.', 'Ho detto «Tartalà» e la tenda si è aperta. Che brividi.'], d: ['Un mago non svela mai i suoi segreti. Ma la parola l’hai scelta tu, quindi vale.'] }],
  20: [
    { d: ['La mia barca nuova non ha ancora un nome. Idee?'], s: [['«Conchiglia»', '«Conchiglia». Piccola, bella e non affonda.'], ['«Furia del mare»', '«Furia del mare»! Per lo stagno andrà benissimo.']] },
    { r: ['La «Conchiglia» ha fatto il primo giro. Nello stagno, ma con stile.', 'La «Furia del mare» ha fatto il primo giro. Le papere si sono spostate.'], d: ['E sulla bandiera, che cosa ci metto?'], s: [['Un cuore', 'Un cuore. I pirati si commuovono e tornano a casa.'], ['Una tartaruga', 'Una tartaruga. A bordo nessuno avrà fretta.']] },
    { r: ['La bandiera col cuore sventola che è una meraviglia.', 'La bandiera con la tartaruga sventola piano. Ma sventola.'], d: ['Nel diario di bordo c’è scritto: capitano io, ammiraglia Bea.'] }],
};
// Quello che ha fatto Bea in città. t: modi diversi di parlarne, ognuno si sente una volta sola (* = risponde lei) · v: la versione corta, per strada
const auto = () => { const k = S.auto?.on; return k && S.auto.own?.[k] ? k : ''; }, n = (k, m) => (S.n?.[k] || 0) >= m, NOMEAUTO = { vespa: 'la Vespa', cinquecento: 'la 500', maggiolino: 'il Maggiolino', fuoristrada: 'il fuoristrada', pulmino: 'il pulmino', spider: 'la spider', americana: 'la cabrio', carrozza: 'la carrozza di zucca' };
const FATTI = [
  { id: 'coppa', se: () => S.kart?.coppe?.includes(1), t: [['Hai vinto la coppa dei kart! Ho visto l’ultima curva.', '*Quella l’ho fatta a occhi chiusi.', 'Lo so. Anch’io, dallo spavento.'], ['Hai vinto la coppa! E dove la tieni?', '*A casa, dove la vedo sempre.', 'Giusto. Le coppe vanno salutate ogni mattina.'], ['Ai kart parlano solo di te. Dicono: «Arriva Bea» e si spostano.']], v: 'Ecco la campionessa dei kart!' },
  { id: 'auto', se: auto, t: [['Ho visto passare {auto}. C’eri tu al volante!', '*Le piace fare il giro largo.', 'Anche a me. Solo che io lo faccio a piedi.'], ['Bella, {auto}. E la tartarughina non soffre l’auto?', '*Lei canta per tutto il viaggio.', 'Ah, ecco che cos’era.'], ['Quando sento arrivare {auto} metto su il caffè. Così, se ti fermi, è pronto.']], v: 'Che bella macchina! La riconosco già dal rumore.' },
  { id: 'casa6', se: () => (S.villa?.lv || 1) >= 6, t: [['La tua casa adesso è una villa. La prima volta era grande come un francobollo!', '*Me la ricordo benissimo.', 'Anch’io. Ci voleva qualcuno che ci credesse.'], ['Dalla mia finestra vedo la tua villa. È la cosa che guardo più volentieri.']], v: 'La tua villa si vede da dappertutto. Che meraviglia.' },
  { id: 'casa3', se: () => (S.villa?.lv || 1) >= 3, t: [['La tua casa è cresciuta ancora.', '*Mi piace vederla cambiare.', 'Anche a me. Passo apposta di lì.'], ['Mastro Martello racconta a tutti dei lavori a casa tua. Con i gesti.'], ['Quando sei arrivata la tua casa era piccola piccola. E guarda adesso!']], v: 'Davanti a casa tua si passa sempre volentieri.' },
  { id: 'giardino', se: () => passo('giardino') >= 2, t: [['Il tuo giardino è uno spettacolo. Mi fermo sempre al cancello.', '*La prossima volta entri!'], ['Di sera il tuo giardino sembra una festa. Anche quando non c’è nessuno.']], v: 'Il tuo giardino profuma fin qui.' },
  { id: 'tarta', se: () => passo('tarta') >= 2, t: [['Dicono che la tua tartarughina abbia una casa tutta sua.', '*E anche il laghetto.', 'Quasi quasi mi trasferisco.'], ['Ho visto la tartarughina sullo scivolo. Scendeva pianissimo, ma che faccia felice!']] },
  { id: 'capanna', se: () => passo('capanna') >= 2, t: [['Hai una capanna al mare! E com’è, svegliarsi lì?', '*C’è silenzio. Solo le onde.', 'Mi è venuto sonno solo a sentirtelo dire.']] },
  { id: 'tesoro', se: () => S.tes?.k > 9, t: [['Il tesoro di Capitan Baffetto l’hai trovato tu!', '*Con la tartarughina.', 'Io avevo la mappa. La usavo come tovaglia.'], ['Da quando hai trovato il tesoro, scavano tutti in giardino.']], v: 'La cacciatrice di tesori!' },
  { id: 'sci', se: () => n('sci', 2), t: [['Ti ho vista scendere dal Monte Faloria. Un lampo!', '*Ti è piaciuta la curva?', 'Quale? Ho chiuso gli occhi.'], ['Il Maestro Spazzaneve dice che sciare con te è facile. Basta starti dietro. Da lontano.']], v: 'Com’era la neve, lassù?' },
  { id: 'pesca', se: () => n('pescati', 4), t: [['Raccontano che alle Maldive i pesci ti conoscono per nome.', '*Un paio, sì.'], ['Quanto era grande, l’ultimo pesce?', '*Così.', 'E le braccia, ti arrivano a tenerlo?']], v: 'Hai ancora la sabbia sulle scarpe!' },
  { id: 'voli', se: () => n('voli', 2), t: [['Ogni volta che sento l’idrovolante guardo su. Di solito sei tu.', '*Ti ho salutato con le ali!', 'Allora non era il vento.']], v: 'Ti ho vista volare, l’altro giorno!' },
  { id: 'banco', se: () => n('venduti', 5), t: [['Alla tua bancarella ho comprato una cosa buonissima. È durata tre passi.'], ['Matteo dice che alla tua bancarella sorridono anche quelli in fila.', '*Il trucco è salutare tutti.']], v: 'Che cosa vendi, oggi, alla bancarella?' },
  { id: 'chianti', se: () => n('chianti', 2), t: [['Al Chianti mi hai servito tu! Ti ricordi?', '*Certo. Hai fatto il bis.', 'Tris. Ma grazie.']], v: 'Anna Rita dice che in sala sei bravissima.' },
  { id: 'slurp', se: () => Object.keys(S.slurp?.turni || {}).length > 1, t: [['Cannella dice che lanci le crêpe più in alto di lei.', '*Una è rimasta su.', 'Ecco che cos’era, quella nuvola.']] },
  { id: 'sfide', se: () => n('sfide', 10), t: [['Hai aiutato mezza città. L’altra mezza aspetta il suo turno.'], ['Ieri, in piazza, parlavano bene di qualcuno. Ho pensato subito a te.', '*Ed ero io?', 'Certo che eri tu.']], v: 'Parlavamo proprio di te. Bene, s’intende!' },
  { id: 'orto', se: () => n('orto', 6), t: [['Le verdure del tuo orto le riconosco. Sono quelle contente.', '*Ci parlo un po’ ogni giorno.']] },
  { id: 'vicini', se: () => Object.values(S.vic || {}).filter(c => c > 1).length > 5, t: [['Ormai conosci tutti, in città.', '*Mi piace passare a salutare.', 'E a noi piace quando suona il campanello.']], v: 'Qui ormai ti salutano anche i gatti.' },
];
// il regalo dell'altra volta
const DONI = {
  piatto: ['Il piatto che mi hai portato era così buono che l’ho raccontato a tutti.', 'Ho provato a rifare il piatto che mi hai portato. Meglio il tuo.', 'Il piatto dell’altra volta: l’ho finito in piedi. Non arrivavo al tavolo.'],
  fiori: ['I tuoi fiori sono ancora freschi. Gli parlo di te, ogni tanto.', 'I fiori che mi hai portato li ho messi alla finestra. Si fermano a guardarli.', 'Da quando ci sono i tuoi fiori, la casa profuma di buonumore.'],
  pesce: ['Il pesce che mi hai regalato me lo ricordo ancora. Aveva uno sguardo profondo.', 'Con il tuo pesce ho fatto una cena per quattro. Eravamo in due.'],
  conch: ['Il braccialetto di conchiglie non l’ho più tolto. Fa il mare quando saluto.', 'Con il tuo braccialetto al polso mi sembra sempre estate.'],
  merenda: ['La merenda che mi hai portato l’altra volta è durata poco. Il ricordo molto di più.', 'Ho pensato alla tua merenda fino a sera.', 'Da quando mi hai portato la merenda, alle quattro guardo la porta.'],
};
// la stanza arredata da Bea: {x} è una cosa che ha scelto lei
const STANZA = ['Sai che cosa mi piace di più, della stanza che hai arredato? {X}.', 'Ieri è passato un amico. Ha visto la stanza nuova e mi ha chiesto dove ho trovato {x}. Ho detto: «Da Bea».', 'Nella stanza che hai arredato ci passo mezza giornata. L’altra mezza la guardo dalla porta.', 'Ho provato a spostare {x}. Poi l’ho rimesso com’era: avevi ragione tu.', 'Da quando hai arredato la stanza, mi chiedono tutti se Bea fa anche le altre.'];
const RIPOSO = 240, L0 = () => S.ric ||= {}, di = j => L0()[j] ||= { f: {}, p: 0, r: 0, t: -1e9 }, minu = s => s.replace(/^(Il|Lo|La|L’|I|Gli|Le|Un|Una|Uno)(?= |(?<=’))/, w => w.toLowerCase()), conAuto = q => q.replace('{auto}', NOMEAUTO[auto()] || 'la tua macchina');
const libero = j => FATTI.filter(q => !di(j).f[q.id] && q.se() && resta(q.t));
// la cosa nuova che questo vicino ha da dire, oppure niente: [righe, risposte, che cosa si segna]
function nuova(j) {
  const R = di(j), ora = sf().s; if (R.d && DONI[R.d]) { const q = DONI[R.d].find(q => !sentita(q)); if (q) return { L: [q], poi: () => { segna(q); R.d = ''; } }; }
  const l = S.lav?.[j], m = l?.i > (R.s || 0) && l.m?.length ? l.m.map(o => CAT[o[0]]?.n).filter(Boolean) : null; if (m?.length) { const q = STANZA.find(q => !sentita(q)), x = m[(j * 3 + l.i) % m.length]; if (q) return { L: [q.replace('{X}', x).replace('{x}', minu(x))], poi: () => { segna(q); R.s = l.i; } }; }
  const C = STORIE[j], c = C?.[R.p], F = libero(j), storia = c && ora - R.t > RIPOSO; if (storia && (R.u !== 1 || !F.length)) return { L: [...(c.r ? [c.r[R.r]] : []), ...c.d], s: c.s, fine: R.p === 2, poi: k => { R.r = k || 0; R.p++; R.t = ora; R.u = 1; } };
  if (!F.length) return null; const f = F[(j * 5 + Object.keys(R.f).length * 3) % F.length], q = f.t.find(q => !sentita(q)); return { L: q.map(conAuto), poi: () => { segna(q); R.f[f.id] = 1; R.u = 2; } };
}
export const regalato = (j, gen, r) => { const R = di(j); R.d = gen; r.detto = 1; r.nuova = null; save(); };
// quello che si dice per strada: una frase corta, poi le sue di sempre
export const perStrada = () => FATTI.filter(q => q.v && !sentita(q.v) && q.se()).map(q => q.v).slice(0, 2);
export function setup(g) {
  // il tasto di chi abita qui: prima una sua richiesta, poi quello che ha da raccontare. Una cosa sola per visita
  g.tastoVicino = (j, r) => {
    const q = g.tastoSfida?.('v' + j); if (q) return q; if (r.detto || r.parla) return null; if (r.nuova === undefined) r.nuova = nuova(j); return r.nuova ? { t: 'Parla ' + con('con', casa(j).nome), parla: 1, fa: () => racconta(j, r) } : null;
  };
  function racconta(j, r) {
    const N = r.nuova, a = r.capo; if (!N || !a) return; r.parla = 1; a.voce?.(); a.salto = 1; g.head = Math.atan2(a.x - g.p.x, a.z - g.p.z);
    const L = N.L.map(q => q[0] === '*' ? [io(), q.slice(1)] : [a.chi, q]), fine = k => { N.poi(k); r.detto = 1; r.parla = 0; r.nuova = null; save(); r.cuori?.(); g.hero.joy = Math.max(g.hero.joy, 1.6); g.emit('ricordo', j); if (N.fine) r.sale?.(); };
    g.ui.talk(L, N.s ? N.s.map(([t, x], k) => ({ label: t, fn: () => { a.salto = 1; g.ui.talk([[a.chi, x]], null, () => fine(k)); } })) : null, () => fine(0));
  }
}
