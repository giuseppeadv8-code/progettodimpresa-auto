# Product

<!-- impeccable:product-schema 1 -->

> Scritto il 28/11/2026 senza intervista: l'utente ha chiesto di procedere in sua assenza. I fatti vengono da `CLAUDE.md`, `docs/riunione-2026-10-16.md`, `docs/scheda-auto.md` e `brand-asset/brand-guidelines.md`. Le righe marcate **(dedotto)** vanno confermate.

## Platform

web

## Stack

Fissato in `CLAUDE.md`: Next.js (App Router) + TypeScript strict, Tailwind CSS, Supabase (Postgres, Auth solo admin, Storage foto), `next/image`, `@react-pdf/renderer`, Vitest, deploy su Vercel.

## Users

- **Chi compra un'auto usata in Sicilia**, spesso lontano da Alcamo (es. Catania). Riceve da Alessio un link su WhatsApp e lo apre dal telefono. Vuole capire se vale il viaggio: com'è l'auto davvero, che manutenzioni ha, se ha danni. Teme la fregatura e si fida dei pochi km perché non conosce la materia.
- **Chi non compra subito** e torna a guardare il sito più avanti, anche grazie ai messaggi WhatsApp periodici dell'app TAC.
- **Alessio Iovino** (Progetto d'Impresa SRLS), unico admin. Carica le auto e le foto **dal telefono**, cambia i prezzi, legge i contatti.

## Product Purpose

Sostituire le foto sparse su WhatsApp con un link per ogni auto: una scheda curata, con foto sempre nello stesso ordine, storia delle manutenzioni e danni dichiarati, che porta a un contatto. Ogni contatto finisce nell'app TAC con la sua provenienza. Successo = chi apre il link si fida abbastanza da scrivere o venire ad Alcamo.

## Positioning

Un rivenditore piccolo (circa 10 auto alla volta) che rimette a posto le auto prima di venderle e lo documenta: interventi con km e data, danni dichiarati anche quando ci sono, report Carfax quando c'è. Il messaggio: un'auto con tanti km ma con la manutenzione fatta ha ancora tanta vita (esempio di Alessio: Audi A1 a circa 250.000 km con distribuzione fatta a 211.000).

## Operating Context

- Il link si apre quasi sempre su telefono, da WhatsApp, spesso con il 4G: l'anteprima del link (Open Graph) conta quanto la pagina.
- Alessio fotografa le auto dopo i lavori, seguendo uno standard fisso di 15+ inquadrature (`docs/scheda-auto.md`).
- I contatti arrivano nell'app TAC via webhook; le automazioni social e WhatsApp vivono lì, non nel sito.

## Capabilities and Constraints

- Vetrina con filtri leggeri (marchio, carrozzeria, prezzo, alimentazione, cambio, neopatentati), ordine "ultime aggiornate".
- Scheda auto con galleria, dati in evidenza, manutenzioni e danni, Carfax se c'è, contatto, WhatsApp, scheda tecnica PDF, auto simili.
- Auto vendute restano online come "Venduta".
- Area admin mobile per auto, foto e lead.
- Domande aperte con default in `docs/domande-aperte.md` (CTA principale, PDF libero o con dati, garanzia nascosta, numero WhatsApp, indirizzo, recensioni).
- Prezzi in centesimi, km e potenza interi; formattazione solo in interfaccia.

## Brand Commitments

- Brand: **Progetto d'Impresa · Automotive & servizi**. Logo con "P" bianca e tratto giallo, solo JPG su nero per ora (`brand-asset/logo/`). Non ridisegnare la P.
- Palette, font e regole in `brand-asset/brand-guidelines.md` e nella skill `progettodimpresa-brand`, che vince sulle altre skill: fondo scuro, giallo `#F1BE0A` raro, Plus Jakarta Sans, raggi 6–8 px.
- Tono: diretto, concreto, locale, fatti invece di aggettivi, del **tu** (dedotto, domanda aperta 9).
- Reference di layout fornita dall'utente: `reference/reference_iovino_auto.png` (grande salone: hero con auto, ricerca, griglia marchi, griglia arrivi con schede, fascia scura, testimonianza, footer con wordmark grande). Da usare come ispirazione per impaginazione e filtri, non per la quantità di sezioni.

## Evidence on Hand

- Logo JPG (3 ritagli). Nessun SVG.
- **Nessuna foto reale delle auto, nessuna recensione, nessun report Carfax, nessun termine di garanzia, nessun indirizzo/telefono/P.IVA confermati.** Il sito mostra segnaposto visibili e auto di prova marcate come tali, mai dati inventati presentati come veri.

## Product Principles

1. Fatti al posto degli aggettivi: km, date, interventi, danni.
2. Stesso percorso per ogni auto: stesse foto nello stesso ordine, stessa struttura di scheda.
3. Ogni scheda finisce in un contatto facile (modulo breve o WhatsApp), e ogni contatto porta con sé da dove arriva.
4. Il telefono prima di tutto, per chi guarda e per chi carica.
5. Niente promesse non vere per quella specifica auto.

## Accessibility & Inclusion

WCAG AA (contrasti già verificati nelle linee guida del brand). Utenti poco esperti di auto e di tecnologia: etichette chiare, niente gergo senza spiegazione.
