# CLAUDE.md — Sito vetrina auto di Alessio Iovino (Progetto d'Impresa SRLS)

Sito vetrina di auto usate per **Alessio Iovino**, Progetto d'Impresa SRLS, Alcamo (TP).
Progetto privato una tantum: non è un cliente Tac e non va su Tac Task.

**Obiettivo:** invece di mandare foto sparse su WhatsApp, Alessio manda il link dell'auto. Chi guarda deve trovare un'auto spiegata bene e fidarsi, anche se è a Catania e non l'ha mai vista: foto curate, storia delle manutenzioni, danni dichiarati e un modo semplice per contattarlo. Ogni contatto arriva nell'app TAC, insieme alla sua provenienza.

**Dominio:** `progettodimpresasrls.it`, comprato il 16/10/2026 e gestito su Serverplan, dove c'è anche la posta (`mail.progettodimpresasrls.it`). Nella trascrizione della riunione sembrava "progettodimpresa.srls.it": il nome giusto è senza punto, precisato da Giuseppe l'11/12/2026. Il dominio storico `progettodimpresa.it` non è accessibile e scade il 6/7/2027. Quando lo recuperiamo, uno dei due fa redirect sull'altro (come tacagency → tacstudio). Per questo i domini non vanno mai scritti nel codice: si leggono da `NEXT_PUBLIC_SITE_URL`.

## Documenti di riferimento

- @docs/riunione-2026-10-16.md: decisioni e richieste della riunione con Alessio. **Leggerlo sempre.**
- @docs/scheda-auto.md: tutti i campi della scheda auto, il form dell'area admin e lo standard delle foto. È l'unica fonte per il modello dati.
- `docs/domande-aperte.md`: cose non ancora decise. Non inventare le risposte: usa il comportamento di default indicato lì, rendilo facile da cambiare e segnalalo.
- `brand-asset/`: logo (per ora solo JPG su nero, manca l'SVG) e `brand-guidelines.md`.
- `reference/`: screenshot dei siti di riferimento, da usare solo come ispirazione.

## Sempre, prima di tutto

1. Usa la skill **`frontend-design`** (`.claude/skills/frontend-design/`) prima di scrivere codice frontend.
2. Usa la skill **`impeccable`** (`.claude/skills/impeccable/`):
   - all'inizio, `init` per creare `PRODUCT.md` e `DESIGN.md`;
   - durante il lavoro, `critique`, `audit` e `polish` sulle pagine.
   - prima di una consegna, **`unslop`** (`.claude/skills/unslop/`) per togliere i segni da interfaccia "fatta con l'AI". Usala in modalità rifinitura: la direzione la danno il brand e `DESIGN.md`, non va inventata da capo.
3. Usa la skill di progetto **`progettodimpresa-brand`** (`.claude/skills/progettodimpresa-brand/`) e leggi `brand-asset/brand-guidelines.md`: colori, font, logo e tono. **Se le skill dicono cose diverse, vince `progettodimpresa-brand`** insieme a `docs/riunione-2026-10-16.md`.
4. Database: skill **`supabase`** e **`supabase-postgres-best-practices`** per schema, RLS e migrazioni.
5. React e Next.js:
   - **`vercel-react-best-practices`** mentre scrivi i componenti;
   - **`web-design-guidelines`** come audit finale prima di ogni consegna.

## Stack

- Next.js (App Router) + TypeScript in modalità strict
- Tailwind CSS
- Supabase:
  - Postgres per auto, foto e lead
  - Auth solo per l'area admin
  - Storage per le foto delle auto
- `next/image` per le foto, che vanno sempre ridimensionate e in WebP/AVIF
- `@react-pdf/renderer` per la scheda tecnica scaricabile in PDF
- Vitest per i test
- Deploy su Vercel

**Avvio del progetto:** la cartella non è vuota, quindi `create-next-app` non si lancia qui dentro.
1. Crea l'app in `_scaffold/`.
2. Sposta il contenuto nella radice senza sovrascrivere `CLAUDE.md`, `docs/`, `.claude/`, `brand-asset/` e `reference/`.
3. Elimina `_scaffold/`.
4. Aggiorna la sezione Comandi qui sotto.

## Comandi

- `npm run dev`: server locale su http://localhost:3000. Senza Supabase mostra le auto di prova di `lib/auto/demo.ts`.
- `npm test`: Vitest. `npm run lint`: ESLint. `npm run build`: build. `npm run typecheck`: controllo TypeScript.
- `npm run db:link` e poi `npm run db:push`: applica `supabase/migrations/` al progetto Supabase.
- `npm run seed`: carica le auto di prova come bozze.
- `npm run crea-admin -- email "password"`: crea l'utente di Alessio.
- `npm run screenshot -- /percorso nome`: screenshot a 390 e 1440 px in `.impeccable/review/`. Da Git Bash va anteposto `MSYS_NO_PATHCONV=1`.
- `node scripts/prova-flusso.mjs`: prova end-to-end, dall'UTM al lead e al PDF.
- `node scripts/prova-valutazione.mjs`: prova end-to-end della valutazione (4 passi, foto, lead) con screenshot a 390 e 1440 px. Per provarla senza toccare il Supabase vero: avvia `next dev` con `NEXT_PUBLIC_SUPABASE_URL=` vuota (modalità prova, tutto in `.data/`).

Note su Next 16 (vedi `AGENTS.md`):
- `cacheComponents` è attivo: le letture pubbliche stanno in `lib/auto/repository.ts` con `'use cache'` e `cacheTag('auto')`, e le azioni admin chiamano `updateTag('auto')`;
- `middleware` si chiama `proxy.ts`;
- se `next dev` serve CSS vecchio o resta su "Compiling": ferma il server, cancella `.next/dev` (la cache di Turbopack) e riavvia.
- `params` è asincrono.

## Pagine

**Pubbliche** (italiano, mobile first):
- `/` Home:
  - promessa di fiducia;
  - auto in evidenza;
  - perché comprare qui: manutenzioni documentate, danni dichiarati, report Carfax quando disponibile, garanzia se confermata;
  - recensioni Google;
  - contatti.
- `/auto` Vetrina:
  - griglia di card tutte uguali;
  - filtri per marchio e categoria/carrozzeria, più prezzo, alimentazione, cambio e adatta ai neopatentati;
  - ordinamento.
  - Le auto sono circa 10, quindi i filtri devono essere leggeri: nascondi un filtro quando c'è un solo valore.
  - Ordine di default: ultime aggiornate in cima.
- `/auto/[slug]` Scheda auto:
  - galleria che segue lo standard delle foto;
  - dati in evidenza;
  - descrizione;
  - sezione "Manutenzioni e danni";
  - report Carfax, se c'è;
  - pulsanti di contatto: richiesta su questa auto, WhatsApp con messaggio già scritto, scarica la scheda tecnica;
  - auto simili.
  - Le auto vendute restano online con l'etichetta "Venduta" e il contatto porta alle auto simili.
- `/valuta-la-tua-auto`: il cliente valuta la sua auto per venderla o darla in permuta (decisioni del 21/12/2026, `docs/decisioni-2026-12-21.md`).
  - Form in 4 passi: dati dell'auto, condizioni, almeno 4 foto, contatti.
  - Dopo nome e telefono mostra una stima indicativa a ribasso calcolata con Claude (`lib/valutazione/`), mai presentata come offerta. Senza AI o con stima poco affidabile: nessuna cifra, Alessio richiama.
  - Ogni richiesta è un lead `valutazione` (con il blocco `valutazione` nel webhook) e una riga in `valutazione`, visibile in `/admin/valutazioni`.
- `/contatti`: telefono, WhatsApp, indirizzo e mappa di Alcamo, form breve.
- Privacy policy e cookie.

**Area admin** `/admin` (accesso con Supabase Auth, solo Alessio). Deve funzionare bene **dal telefono**: è da lì che Alessio caricherà le auto.
- Elenco auto con stato: bozza, disponibile, prenotata, venduta.
- Form "Nuova auto" che segue `docs/scheda-auto.md`. Compili il form e la scheda pubblica si crea da sola.
- Caricamento foto dal telefono:
  - più foto insieme, riordinabili trascinandole;
  - scelta della copertina;
  - ridimensionamento e compressione automatici;
  - nessuna foto originale da 10 MB servita al pubblico.
- Cambio prezzo:
  - aggiorna `aggiornata_il`, così l'auto torna in cima alla vetrina;
  - se il prezzo scende, la card mostra "Prezzo ribassato".
- Elenco lead con auto, provenienza e data.

## Contatti (lead)

- Ogni form salva: nome, telefono, email (facoltativa), auto, messaggio, consenso privacy, provenienza.
- La provenienza comprende: pagina, `utm_*`, `fbclid`/`gclid` e referrer. Gli UTM vanno conservati per tutta la visita.
- Ogni lead si salva prima in Supabase (`lead`) e poi si invia all'**app TAC** via webhook (`TAC_WEBHOOK_URL` in env). Se il webhook fallisce, il lead resta salvato e si riprova: nessun contatto va perso.
- Il pulsante WhatsApp apre la chat con un messaggio già scritto che contiene nome dell'auto e link. Il numero sta in env.
- La scheda tecnica scaricabile si può aprire libera o chiedendo i dati (vedi `docs/domande-aperte.md`). Fai tutte e due le versioni, scegliendo con un'impostazione.

## Condivisione e SEO

- Il link condiviso su WhatsApp è il modo principale con cui il sito viene usato. Ogni scheda auto deve avere un'**immagine di anteprima** (Open Graph) generata con la copertina, il nome dell'auto e il prezzo, più titolo e descrizione chiari.
- Dati strutturati Schema.org:
  - `Car` + `Offer` su ogni scheda;
  - `AutoDealer` con l'indirizzo sul sito.
- Sitemap dinamica con le auto disponibili; le bozze non vanno in sitemap.

## Regole non negoziabili

1. **Nessun dato inventato.** Niente recensioni finte, niente scritta "certificata Carfax" su un'auto senza report, niente garanzia finché Alessio non ne conferma i termini. Dove manca un contenuto, metti un segnaposto ben visibile da sostituire.
2. Prezzi in centesimi di euro interi, km e potenza in numeri interi. I numeri si formattano solo nell'interfaccia (`12.900 €`, `148.000 km`).
3. Le foto seguono lo standard di `docs/scheda-auto.md`: stessa prospettiva e stesso ordine su tutte le auto. Chi guarda deve fare sempre lo stesso percorso.
4. Il messaggio di fondo: un'auto con tanti km ma tenuta bene, con manutenzioni fatte e documentate, non è un'auto da buttare. I testi lo spiegano con i fatti di ogni auto, senza slogan vuoti.
5. Ogni modifica visiva va controllata con gli screenshot:
   - almeno 2 giri screenshot → correzione → screenshot;
   - **prima mobile (390 px), poi desktop (1440 px)**;
   - mai screenshot di un `file:///`, sempre dal server locale.
6. Prestazioni: la scheda auto deve caricarsi in fretta anche col 4G. Prima foto con priorità, le altre caricate pigramente.
7. Segreti solo in `.env.local`, mai nel repository.
8. Prima di dire che un lavoro è finito devono passare `lint`, `build` e i test.

## Fuori perimetro (per ora)

- Le automazioni su commenti e DM di Facebook e Instagram, l'agente WhatsApp che fissa gli appuntamenti e i messaggi WhatsApp ogni due mesi al database clienti vivono nell'**app TAC**, non nel sito. Il sito deve solo passare i lead con la provenienza giusta.
- La generazione automatica con AI delle immagini di copertina è una fase 2. Alessio deve comunque poter caricare le sue foto.
