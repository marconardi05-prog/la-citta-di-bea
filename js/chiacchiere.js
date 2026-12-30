// Quello che si dicono gli abitanti quando si incontrano per strada. Ogni discorso si sente una volta sola,
// e parecchi parlano di Bea: di quello che ha appena fatto lei.
import { S } from './save.js';
import { U } from './core.js';
const casa = n => () => (S.villa?.lv || 1) >= n, conta = (k, n) => () => (S.n?.[k] || 0) >= n, sera = () => U.uNight.value > .6, giorno = () => U.uNight.value < .3;
// se: quando ha senso dirlo · no: chi non può essere uno dei due, perché si parla di lui
export const DISCORSI = [
  // ---- quello che ha fatto Bea
  { se: casa(2), t: ['Hai visto la casa di Bea? È più grande.', 'Di questo passo ci fa una torre.'] },
  { se: casa(4), t: ['Dietro la casa di Bea adesso c’è una piscina.', 'Dici che ci invita?', 'Io il costume l’ho già in borsa.'] },
  { se: casa(6), t: ['Ma quella è una casa o un castelletto?', 'È di Bea. Quindi tutti e due.'] },
  { se: conta('venduti', 3), t: ['Dove l’hai preso, quel dolce?', 'Alla bancarella di Bea. Era l’ultimo.', 'E me lo dici adesso?'] },
  { se: conta('venduti', 25), t: ['Matteo dice che da Bea c’è la fila.', 'Matteo dice la verità. Ero io, la fila.'] },
  { se: conta('kart', 3), t: ['Chi andava così forte, ai kart?', 'Bea. Con la tartarughina che urlava.'] },
  { se: conta('sci', 3), t: ['Bea è scesa dal monte in un minuto.', 'Io ci metto un minuto ad allacciare gli sci.'] },
  { se: conta('pescati', 6), t: ['Bea ha preso un pesce grande così.', 'Così quanto?', 'Aspetta, mi si sono stancate le braccia.'] },
  { se: conta('voli', 2), t: ['Hai sentito l’idrovolante?', 'È Bea che va al mare.', 'Il mare è anche qui.', 'Sì, ma là c’è l’amaca.'] },
  { se: conta('sfide', 6), t: ['Quando mi serve una mano, chiamo Bea.', 'Anch’io. Ecco perché non la trovo mai.'] },
  { se: conta('sfide', 30), t: ['Bea le ha aiutate tutte, queste case.', 'Manca solo di aiutare noi a portare la spesa.'] },
  { se: () => S.tes?.k > 9, t: ['Il tesoro di Capitan Baffetto esisteva davvero.', 'E l’ha trovato Bea.', 'Io ci passavo sopra tutte le mattine.'] },
  // ---- la vita di tutti i giorni
  { se: giorno, t: ['Al Panificio è appena uscito il pane.', 'Ci vediamo là. Ma arrivo prima io.'] },
  { t: ['Che aria, oggi.', 'Sa di mare.', 'Abbiamo il mare, infatti.'] },
  { t: ['Stamattina il fiume era tutto verde.', 'Forse era un pesce molto grande.'] },
  { t: ['Hai dato l’acqua alle mie piante?', 'Sì. Anche a una che non era tua.'] },
  { t: ['Ho perso un guanto.', 'Il sinistro? Ce l’ho io. Ti stavo cercando.'] },
  { t: ['Da qui si vede la Torre.', 'La Torre si vede da dappertutto.', 'Da qui meglio.'] },
  { se: giorno, t: ['Domani si va sulla neve?', 'Volentieri. Io guardo, tu cadi.'] },
  { t: ['Hai assaggiato la crêpe nuova?', 'Due volte. Per sicurezza.'] },
  { t: ['Ti devo ancora un caffè.', 'Tre. Ma chi li conta.'] },
  { t: ['Bella, la sciarpa.', 'L’ha fatta Nonna Lana. E la tua?', 'Anche la mia.'] },
  { no: [18], t: ['Cerco un regalo per Mastro Tictac.', 'Tutto, ma non un orologio.'] },
  { no: [4], t: ['Stanotte ho sentito cantare.', 'Era il Maestro Crescendo. Provava gli acuti.', 'Li ha trovati.'] },
  { t: ['Ho contato i gradini della Torre.', 'E quanti sono?', 'A metà ho perso il conto. Domani ricomincio.'] },
  { t: ['Com’è l’acqua del fiume?', 'Dal ponte sembra calda.', 'Dal ponte sembra sempre calda.'] },
  { no: [14], t: ['L’Ispettor Baffo mi ha chiesto dov’ero ieri alle quattro.', 'E dov’eri?', 'Con lui. A merenda.'] },
  { t: ['Oggi niente dolci.', 'Lo dicevi anche ieri.', 'Ieri c’era la torta di mele.'] },
  { t: ['Passi da me, dopo?', 'Se ci sono i biscotti.', 'Quando mai non ci sono i biscotti?'] },
  { t: ['Ho messo in ordine la dispensa.', 'E che cos’hai trovato?', 'Un buon motivo per non farlo più.'] },
  { t: ['Vai di fretta?', 'No, ho le gambe corte. Sembra soltanto.'] },
  { t: ['Hai sentito la campana?', 'Era il vento.', 'Ha un buon orecchio, il vento.'] },
  { t: ['Mi presti un libro?', 'Me lo ridai, quello dell’altra volta?', 'Quale altra volta?'] },
  { se: giorno, t: ['I ciliegi sono ancora in fiore.', 'Qui non smettono mai.', 'Meno male.'] },
  { no: [19], t: ['Il Mago Sim mi ha fatto sparire l’ombrello.', 'E poi l’ha fatto ricomparire?', 'Sta ancora cercando la formula.'] },
  { no: [7], t: ['Chef Padella ha un piatto nuovo.', 'Com’è?', 'Ne ho preso tre volte. Poi ho chiesto cos’era.'] },
  { no: [9], t: ['Il Signor Pisolo è in giro a quest’ora?', 'Sì, ma dorme. Non svegliarlo.'] },
  { se: sera, t: ['Buonanotte.', 'Ma sono le nove.', 'Appunto. Domani voglio il pane caldo.'] },
  { se: sera, t: ['Dal mio balcone si vedono tutte le luci.', 'Anche dal mio.', 'Allora vieni dal mio, che ho la cioccolata.'] },
  { se: sera, t: ['La ruota, tutta accesa, sembra una torta.', 'A te sembra tutto una torta.', 'È un bel modo di guardare le cose.'] },
];
// quello che ognuno dice a Bea quando la incrocia
export const CIAO = {
  0: ['Ciao Bea! Resta un attimo così: hai la luce giusta.', 'Cerco un azzurro. Ieri l’ho visto sopra il ponte, stamattina non c’era più.'],
  3: ['Se vedi tre anatroccoli, sono miei. Se ne vedi quattro, pure.', 'Faccio la spesa per sei. Mangiano per dodici.'],
  4: ['Il ponte, quando ci cammini sopra, fa un sol. Provaci.', 'Io passeggio in tre quarti. Uno, due, tre.'],
  5: ['Queste aiuole le invidio un pochino. Non dirlo alle mie.', 'Alle piante parlo ogni mattina. Rispondono con calma.'],
  7: ['Ho finito il burro. È un’emergenza.', 'Mai fidarsi di chi assaggia a occhi aperti.'],
  8: ['Dal ponte al Panificio sono centosei passi. Senza pestare le righe.', 'Se cammino sul bordo vale doppio.'],
  9: ['Vado a comprare un cuscino. Poi mi riposo dal viaggio.', 'Non dormo. Penso con gli occhi chiusi.'],
  10: ['Ti guardo l’orlo, scusa. È il mestiere.', 'In vetrina c’è un blu che non ho ancora capito.'],
  14: ['Seguo una pista. Per adesso porta dritta al Panificio.', 'Qui è tutto tranquillo. Prendo nota lo stesso.'],
  18: ['Il mio orologio va avanti di quattro secondi. Così arrivo sempre prima.', 'Sei in orario. Non so per che cosa, ma lo sei.'],
  19: ['Pensa una carta. Fatto? Ottima scelta.', 'Stamattina ho fatto sparire la merenda. Senza trucchi.'],
};
// con la spesa in mano, appena fuori dalla bottega
export const SPESA = [
  ['È ancora calda. Non so se arriva a casa.', 'Una baguette per me, una per la strada.'], ['Avevo chiesto un etto. È mezzo chilo.', 'Il formaggio lo porto io. Il profumo si porta da solo.'],
  ['È per un compleanno. Il mio, tra sei mesi.', 'Una scatola così rosa non si può lasciare lì.'], ['Il gelato prima di cena non conta.', 'Fragola sotto, panna sopra. Come si deve.'],
  ['Li metto alla finestra, così li vedete anche voi.', 'Mi hanno chiesto per chi erano. Per la cucina.'], ['Un tappeto nuovo. Sotto ci nascondo quello vecchio.', 'Misurato a occhio. Speriamo bene.'],
  ['Questo lo ascolto stasera, a volume basso. Più o meno.', 'C’è una canzone sola, ma è quella giusta.'], ['Era in vetrina. Adesso è mio.', 'Un cappello per ogni umore. Me ne mancano due.'],
  ['Ne ho presi tre. Uno lo leggo.', 'L’ultima pagina l’ho già guardata. Non dirlo a nessuno.'],
];
