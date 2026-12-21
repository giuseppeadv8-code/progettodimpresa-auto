# Domande aperte per Alessio

Finché una domanda non ha risposta, il sito usa il **default** indicato, facile da cambiare. Quando arriva la risposta, spostala in `riunione-2026-10-16.md`, o in un nuovo file con la data, e cancellala da qui.

| # | Domanda | Default nel frattempo |
|---|---|---|
| 1 | Logo arrivato il 28/11, aggiornato il 30/11 ("Progettodimpresa · Automotive & servizi", senza ".it"). Mancano: SVG, versione per fondo chiaro, codici colore ufficiali | Ritagli trasparenti ricavati dal PNG su nero, colori estratti dall'immagine (`brand-asset/brand-guidelines.md`) |
| 2 | Pulsante principale della scheda: "Richiedi preventivo" o "Chiedi informazioni / Prenota una visita"? Alessio ha notato che il prezzo è già scritto | "Chiedi informazioni su questa auto" + pulsante WhatsApp |
| 3 | Scheda tecnica PDF: scaricabile libera o lasciando i dati? | Con nome e telefono (crea un lead); impostazione per renderla libera |
| 4 | Garanzia: durata, cosa copre e cosa no, per scritto | Sezione nascosta |
| 5 | Carfax: report su tutte le auto o solo su richiesta? Chi lo paga? | Badge e link solo sulle auto con report caricato |
| 7 | Siti di riferimento: nomi esatti (dalla trascrizione non si capiscono) | Nessuno |
| 8 | Recensioni: chi è sul Google Business Profile? Elenco dei vecchi clienti a cui chiederle | Nessuna sezione recensioni in home: tolta su richiesta di Giuseppe il 21/12/2026. Si rimette quando il profilo Google ha recensioni vere |
| 9 | Diamo del tu o del lei? | Tu |
| 10 | "Promozione del mese": la vuole? | No |
| 11 | Webhook dell'app TAC: endpoint e campi attesi | Lead salvati solo in Supabase, invio pronto ma spento |
| 13 | Auto vendute: restano online come "Venduta" o spariscono? | Restano con l'etichetta, fuori dalla sitemap dopo 60 giorni |
| 14 | Privacy: email per le richieste privacy, periodo di conservazione dei lead, chi verifica il testo | Bozza in `/privacy` con segnaposto gialli |
| 15 | Logo: in attesa dell'SVG, il simbolo P è un PNG trasparente ricavato dal JPG (`public/brand/`), senza ridisegnarlo | PNG ricavato; da sostituire con l'SVG ufficiale |
| 16 | Auto in evidenza in home: quale auto mostrare col suo registro nel primo schermo | La prima disponibile con "In evidenza" spuntato, altrimenti l'ultima aggiornata |
| 17 | Valutazione auto: quanto ribasso togliere dalla stima di mercato prima di mostrarla? | 20% (`VALUTAZIONE_RIBASSO_PERCENTUALE`) |
| 18 | Valutazione auto: Alessio compra anche senza permuta? | Sì: il cliente sceglie "La vendo" o "La do in permuta" |
| 19 | Valutazione auto: per quanto si tengono le foto caricate dai clienti? Chi verifica il testo del consenso e della privacy (servizio AI Anthropic)? | Foto tenute a tempo indeterminato nel bucket privato, segnaposto giallo in `/privacy` |
| 20 | Valutazione auto: budget per la stima automatica (Claude Opus, qualche centesimo a richiesta) e limiti | Spenta finché non c'è la chiave; poi 3 stime per IP e 50 in tutto nelle 24 ore |
