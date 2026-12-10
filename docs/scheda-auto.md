# Scheda auto: modello dati, form admin e standard foto

È l'unica fonte per la tabella `auto`, per il form dell'area admin e per la scheda pubblica.
I campi segnati **(riunione)** li ha chiesti Alessio il 16/10. Gli altri sono proposte: tenerli facoltativi finché Alessio non li conferma.

## Identità e vendita

| Campo | Tipo | Note |
|---|---|---|
| marca | testo, obbligatorio | da elenco con ricerca, per filtro e SEO |
| modello | testo, obbligatorio | |
| versione / allestimento | testo | es. "1.6 TDI Sport" |
| prezzo | intero, centesimi | **(riunione)** se cambia si aggiorna `aggiornata_il` |
| prezzo_precedente | intero, centesimi | si riempie da solo quando il prezzo scende; serve per "Prezzo ribassato" |
| stato | bozza / disponibile / prenotata / venduta | |
| in_evidenza | sì/no | per la home |
| slug | testo | generato da marca-modello-versione-anno, univoco |
| descrizione | testo lungo | **(riunione)** testo libero di Alessio |

## Dati in evidenza (riunione 18:07)

| Campo | Tipo | Valori |
|---|---|---|
| condizioni | elenco | usato, km 0, aziendale, nuovo |
| classe | elenco | classe ambientale Euro 3 … Euro 6e |
| cambio | elenco | manuale, automatico |
| carrozzeria (categoria) | elenco | city car, berlina, station wagon, SUV, monovolume, coupé, cabrio, commerciale |
| immatricolazione | mese + anno | |
| potenza | interi, kW e CV | se ne inserisci uno, l'altro si calcola |
| trazione | elenco | anteriore, posteriore, integrale |
| chilometraggio | intero, km | |
| alimentazione | elenco | benzina, diesel, GPL, metano, ibrida, ibrida plug-in, elettrica |
| numero posti | intero | |

Proposti: colore, porte, cilindrata, numero di proprietari precedenti, **adatta ai neopatentati** (sì/no).
Il flag neopatentati lo spunta Alessio. La regola vigente va verificata prima di calcolarlo da solo.

## Manutenzioni e danni (riunione 18:32)

Gli interventi principali sono schede fisse con "fatto sì/no", più km e data:

| Intervento | Campi |
|---|---|
| Ultimo tagliando | data, km |
| Distribuzione (cinghia) + pompa acqua | fatta sì/no, km, data |
| Gomme | cambiate sì/no, km, data, stato (nuove / buone / da cambiare) |
| Cambio olio | km, data |
| Prossima manutenzione prevista | descrizione, a quanti km |

Poi un elenco libero "Altri interventi" (descrizione, km, data) per tutto il resto, compresi i ripristini fatti prima della vendita (lucidatura, verniciatura, riparazioni).

**Danni** (si dichiarano anche quando ci sono):
- danni presenti: sì/no;
- per ogni danno: descrizione, zona, riparato sì/no, foto collegata.
- Se non ce ne sono, la scheda lo dice esplicitamente: "Nessun danno dichiarato".

**Carfax** (riunione 25:23): report disponibile sì/no, PDF o link. Il badge "Report Carfax" si mostra solo se c'è il report.

**Garanzia:** sì/no, durata, cosa copre. Resta nascosta finché Alessio non conferma i termini (vedi domande aperte).

## Form admin

- Un'unica pagina divisa in blocchi che si aprono: Vendita, Dati in evidenza, Manutenzioni e danni, Foto, Descrizione.
- Pensata per il telefono.
- Salvataggio automatico come bozza.
- Pulsante "Pubblica" che controlla i campi obbligatori e almeno 6 foto con copertina.
- Elenchi a scelta dove possibile, così i filtri restano puliti: niente "Diesel" scritto in tre modi diversi.

## Standard foto (proposta, quello definitivo lo imposta Tony)

Stessa prospettiva e stesso ordine per ogni auto, foto orizzontali 4:3, auto pulita e già ripristinata, luce naturale senza controluce.

1. **Copertina:** 3/4 anteriore destro (riunione: "la foto che parte da destra")
2. Frontale
3. Fiancata destra
4. 3/4 posteriore destro
5. Retro
6. 3/4 posteriore sinistro
7. Fiancata sinistra
8. 3/4 anteriore sinistro
9. Plancia e volante
10. Quadro strumenti acceso con i km
11. Sedili anteriori
12. Sedili posteriori
13. Bagagliaio
14. Vano motore
15. Gomme (battistrada)
16. Danni e dettagli: una foto per ogni danno dichiarato

Nel form admin le caselle foto sono già etichette con questo ordine, così Alessio sa cosa scattare. Si possono comunque aggiungere foto extra in fondo.
