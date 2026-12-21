---
name: Progetto d'Impresa · Automotive & servizi
description: Vetrina di auto usate ad Alcamo raccontate come una bolla di lavoro d'officina.
colors:
  nero-asfalto: "#0a0a0a"
  nero-carbone: "#141414"
  grafite: "#1c1c1c"
  linea: "#2a2a2a"
  linea-forte: "#3a3a3a"
  bianco-logo: "#f2f2f2"
  grigio: "#a3a3a3"
  giallo-progetto: "#f1be0a"
  giallo-scuro: "#d9a800"
  verde-disponibile: "#3fb27f"
  grigio-venduta: "#6b6b6b"
  rosso-errore: "#e5484d"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 6.4vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline-lg:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 4.4vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 3.6vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.02em"
  title-auto:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.25
  prezzo:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\""
  body-lead:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    letterSpacing: "0.2em"
  body-sm:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
  field:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label-dato:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    letterSpacing: "0.2em"
  firma:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 9.2vw, 10.5rem)"
    fontWeight: 700
    lineHeight: 0.85
    letterSpacing: "-0.04em"
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  gutter-mobile: "1.25rem"
  gutter-desktop: "2.5rem"
  card: "1rem"
  card-sm: "1.25rem"
  pannello: "1.5rem"
  griglia: "1.25rem"
  sezione: "4rem"
  sezione-lg: "6rem"
components:
  button-primary:
    backgroundColor: "{colors.giallo-progetto}"
    textColor: "{colors.nero-asfalto}"
    rounded: "{rounded.md}"
    padding: "0 1.25rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.giallo-scuro}"
    textColor: "{colors.nero-asfalto}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.bianco-logo}"
    rounded: "{rounded.md}"
    padding: "0 1.25rem"
    height: "3rem"
  button-secondary-hover:
    backgroundColor: "{colors.nero-carbone}"
  input:
    backgroundColor: "{colors.grafite}"
    textColor: "{colors.bianco-logo}"
    rounded: "{rounded.md}"
    padding: "0.75rem 0.875rem"
    height: "3rem"
  card-auto:
    backgroundColor: "{colors.nero-carbone}"
    textColor: "{colors.bianco-logo}"
    rounded: "{rounded.lg}"
    padding: "1rem"
  pannello:
    backgroundColor: "{colors.nero-carbone}"
    rounded: "{rounded.lg}"
    padding: "1.25rem"
  badge-prenotata:
    backgroundColor: "{colors.nero-asfalto}"
    textColor: "{colors.giallo-progetto}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  badge-venduta:
    backgroundColor: "{colors.grigio-venduta}"
    textColor: "{colors.bianco-logo}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  etichetta-ribasso:
    backgroundColor: "{colors.giallo-progetto}"
    textColor: "{colors.nero-asfalto}"
    padding: "4px 16px 4px 8px"
---

# Design System: Progetto d'Impresa · Automotive & servizi

> **Precedenza.** Questo sistema segue il brand: `brand-asset/brand-guidelines.md` e la skill `.claude/skills/progettodimpresa-brand/`. Quando una regola generica di Impeccable o di frontend-design dice altro, **vince il brand** (insieme a `docs/riunione-2026-10-16.md`). In particolare: Plus Jakarta Sans è fissato dal brand; le etichette spaziate in maiuscolo servono solo per i dati, mai come occhiello sopra un titolo; il giallo `#F1BE0A` segna un solo elemento dominante per schermata; la P del logo è un PNG ritagliato dal JPG originale e non si ridisegna.

## Overview

**Creative North Star: "La bolla di lavoro d'officina"**

Ogni auto è presentata come un foglio di officina compilato bene: righe sottili come i quadretti di un modulo, cifre tabellari allineate, puntini guida tra la voce e i km, e un righello dei km che mostra dove sono stati fatti gli interventi. Il tono è sobrio e tecnico, da officina curata e non da salone di lusso: il fondo è nero asfalto, il testo bianco logo, e le foto delle auto sono l'unica cosa colorata della pagina.

La densità è media e ordinata. Le superfici sono piatte; la profondità si ottiene con tre neri a gradini (sfondo, superficie, grafite) e con bordi da 1 px. Il giallo Progetto è raro: una sola massa gialla per schermata, l'azione principale oppure il prezzo nelle card della vetrina. Il movimento è un solo momento nella home (la hero a scorrimento: la foto si allarga e compare il titolo) più il righello che si traccia; altrove solo il righello.

Il sito rifiuta il salone patinato: la foto della hero è in bianco e nero e subito sotto c'è un'auto vera in vendita con i suoi dati e il suo registro; niente slogan, niente card fatte solo di foto e prezzo. Ogni card porta anno, km, motore e il fatto di manutenzione più importante.

**Key Characteristics:**
- Fondo scuro a tre livelli, bordi sottili `#2A2A2A`, nessuna ombra.
- Un solo font (Plus Jakarta Sans 400/500/700), titoli stretti con tracking negativo, cifre sempre tabellari.
- Giallo come segnale unico: azione principale o prezzo, più piccoli indicatori di stato attivo.
- Raggi piccoli (4–8 px), come i tagli netti del logo; la diagonale della P solo in due punti: l'etichetta "Prezzo ribassato" e il bordo inferiore della foto della hero.
- Il registro degli interventi (righello dei km + righe della bolla) è il componente firma.
- Mobile first: barra fissa in basso con prezzo e azione sulla scheda, campi da 48 px, admin pensata per il telefono.

## Colors

Neri e bianco del logo per circa il 90% della superficie, giallo Progetto al massimo il 10%, colori di stato spenti per non competere col giallo.

### Primary
- **Giallo Progetto** (`giallo-progetto`): fondo del pulsante principale (con testo nero), prezzo nelle card della vetrina, selezione del testo, anello di focus, indicatori di stato attivo (tacca selezionata del righello, km della riga attiva, miniatura corrente della galleria, conteggio dei filtri attivi). Estratto dal logo, da confermare con il codice ufficiale.
- **Giallo scuro** (`giallo-scuro`): solo hover e pressione del pulsante giallo.

### Neutral
- **Nero asfalto** (`nero-asfalto`): sfondo della pagina, header, barra fissa in basso, testo sul giallo.
- **Nero carbone** (`nero-carbone`): sezioni alternate, footer, card auto, pannelli (ricerca, riquadro prezzo, registro, form), hover delle righe.
- **Grafite** (`grafite`): campi dei form, sfondo delle foto e dei segnaposto foto, riga attiva della bolla, voce attiva della navigazione admin.
- **Linea** (`linea`): tutti i bordi e i separatori da 1 px, linea d'orizzonte nei segnaposto foto.
- **Linea forte** (`linea-forte`): asse del righello, tacche, puntini guida, bordo del pulsante secondario, hover delle card e dei campi, tratto delle sagome nei segnaposto.
- **Bianco logo** (`bianco-logo`): titoli, testo principale, tratto "strada fatta" del righello, prezzo nel riquadro della scheda (lì il giallo è già sul pulsante).
- **Grigio** (`grigio`): testo secondario, etichette, date, conteggi, placeholder.

### Stato
- **Verde disponibile** (`verde-disponibile`): stato "Disponibile" nell'admin (testo verde su fondo verde al 15%), icona del report Carfax. Sul sito pubblico "disponibile" non si mostra: è la normalità.
- **Grigio venduta** (`grigio-venduta`): badge "Venduta" pieno; la foto dell'auto venduta va al 50% di opacità in scala di grigi.
- **Rosso errore** (`rosso-errore`): bordo dei campi non validi e messaggi d'errore.

### Sezioni chiare (`.chiaro`)
Richiesta di Giuseppe del 28/11/2026, come nella reference: le sezioni nere si alternano a sezioni chiare, così la pagina non è monocolore. La classe `.chiaro` in `app/globals.css` ridefinisce i token dentro la sezione, quindi i componenti non cambiano.
- **Fondo** `#f4f4f2`, **superfici e card** `#ffffff`, **grafite chiara** `#ebebe8`, **linee** `#dcdcd8` e `#c4c4bf`.
- **Testo** `#0a0a0a`, **testo secondario** `#55554f`.
- **Giallo come testo** (`accent-testo`): `#8a6800` senape scuro (5,2:1 sul bianco). Il giallo pieno `#f1be0a` su bianco ha contrasto 1,7:1 e come testo non si usa.
- **Prezzi nelle card** (`prezzo`): neri sul chiaro, gialli sul nero.
- **Restano su nero**: header (il logo vive su fondo scuro), primo schermo, fascia del contachilometri, contatti, footer, galleria e riquadro della scheda.
- **Diventano chiari**:
  - in home: scelta per carrozzeria e marca, ultime arrivate, "Cosa trovi su ogni scheda";
  - tutta la vetrina `/auto`;
  - "auto simili" in fondo alla scheda;
  - privacy e cookie.
- Il giallo pieno resta solo come riempimento (pulsanti, "Prezzo ribassato") e il testo sopra è sempre nero: si usa il token `nero`, costante, non `bg`.

### Named Rules
**The Un Solo Giallo Rule.** Per schermata c'è una sola massa gialla: il pulsante principale oppure il prezzo nelle card. Dove il pulsante è giallo (riquadro della scheda, barra fissa), il prezzo è bianco. Gli indicatori di stato attivo (una tacca, una cifra, un bordo di 2 px) possono essere gialli perché il brand prevede "icone attive", ma non diventano mai superfici.

**The Mai Bianco sul Giallo Rule.** Sul giallo il testo è sempre nero asfalto (11,4:1). Bianco su giallo è 1,7:1 ed è vietato.

**The Segnaposto Visibile Rule.** Un contenuto che manca (indirizzo, P.IVA, numero WhatsApp, recensioni Google) si mostra con un bordo tratteggiato giallo al 50–60% e il testo giallo, così si vede subito cosa va sostituito. È un segnale temporaneo e sparisce quando arriva il dato vero.

## Typography

**Display Font:** Plus Jakarta Sans (con ui-sans-serif, system-ui, sans-serif)
**Body Font:** Plus Jakarta Sans
**Label/Mono Font:** Plus Jakarta Sans con `tabular-nums` per le cifre

**Character:** Una sola sans geometrica, scelta dal brand perché vicina al disegno della scritta del logo. I titoli sono in grassetto 700 con tracking negativo, compatti; il testo corre in 400 con interlinea ampia; il 500 serve a etichette, voci di menu e cifre nelle tabelle.

### Hierarchy
- **Display** (700, `clamp(2.125rem, 6.4vw, 3.75rem)`, 1.02): solo il titolo della home.
- **Headline grande** (700, `clamp(1.75rem, 4.4vw, 2.75rem)`, 1.05): titoli di sezione che portano il messaggio di fondo (i km, i contatti). I titoli di pagina di vetrina e contatti usano `clamp(2rem, 5vw, 3rem)` con lo stesso interlinea.
- **Headline** (700, `clamp(1.5rem, 3.6vw, 2.25rem)`): titoli delle altre sezioni della home.
- **Title** (700, 1.5rem, tracking -0.02em): sezioni della scheda auto e dell'admin. Il nome dell'auto nel riquadro della scheda è 1.75rem, interlinea 1.1.
- **Title auto** (700, 1.125rem, interlinea stretta): nome dell'auto nelle card e nel registro d'esempio.
- **Prezzo** (700, 2.25rem, interlinea 1, tabellare): prezzo nel riquadro della scheda. Nelle card il prezzo è 1.25rem 700.
- **Body lead** (400, 1.0625rem, 1.625): paragrafi introduttivi e descrizione dell'auto, massimo 46–68 caratteri per riga.
- **Body** (400, 0.9375rem–1rem, 1.5): righe della bolla, navigazione, liste. Testo secondario 0.875rem in grigio.
- **Label** (500, 0.6875rem, tracking 0.2em, maiuscolo, grigio): nomi dei dati (Anno, Km, Motore), etichette dei campi, intestazioni di gruppo nel footer e sopra le griglie di filtro. Anche nelle card resta a 0.6875rem: nessun testo del sito scende sotto gli 11 px (revisione unslop del 09/12/2026).
- **Firma** (700, `clamp(2rem, 9.2vw, 10.5rem)`, 0.85, tracking -0.04em): il marchio in testo a tutta larghezza in fondo al footer, bianco al 90%.

### Named Rules
**The Etichetta Solo per i Dati Rule.** Il maiuscolo spaziato (stile "Automotive & servizi") dà il nome a un dato, a un campo o a un gruppo di voci. Non sta mai sopra un titolo come occhiello e non introduce una sezione.

**The Cifre Tabellari Rule.** Prezzi, km, anni, conteggi e date usano sempre `tabular-nums`, così le colonne restano allineate come su un modulo. I numeri si formattano solo nell'interfaccia (`12.900 €`, `148.000 km`).

**The Un Solo Font Rule.** Plus Jakarta Sans è fissata dal brand e non si sostituisce né si affianca a un secondo carattere, anche se una guida generica suggerisce un font display diverso.

## Layout

Contenitore unico largo al massimo 80rem, centrato, con margini laterali di 1.25rem su telefono e 2.5rem da 64rem in su. Le pagine si disegnano prima a 390 px e poi a 1440 px.

- **Griglia:** a 12 colonne da `lg` (64rem). Home, primo schermo: foto a tutta larghezza con titolo in basso a sinistra, poi la fascia dell'auto (dati in 24rem, righello nel resto). Scheda auto: contenuto in 8 colonne, riquadro prezzo e contatti fisso in 4. Vetrina: colonna filtri da 17rem + griglia.
- **Card:** griglia a 1, 2 (`sm`, 40rem) e 3 colonne (`lg`), spazio 1.25rem. Le card hanno tutte la stessa altezza e gli stessi dati nello stesso posto.
- **Ritmo verticale:** sezioni separate da un bordo superiore di 1 px e da 4rem di respiro su telefono, 5–6rem su desktop. Dentro la scheda le sezioni distano 3rem.
- **Superfici interne:** card 1rem (1.25rem da `sm`), pannelli 1.25rem (1.5rem da `sm`).
- **Telefono:** sulla scheda il riquadro prezzo segue subito la galleria e una barra fissa in basso porta nome, prezzo, WhatsApp e "Chiedi informazioni". La barra compare solo quando il riquadro prezzo non è sullo schermo, così i due pulsanti gialli non si vedono mai insieme; la pagina riserva lo spazio con `scroll-padding-bottom: 5.5rem`. I filtri della vetrina si aprono in un pannello richiudibile. Un breakpoint extra `xs` (26rem) mostra le date nelle righe della bolla e la voce "Contatti" nell'header.
- **Admin:** stesso contenitore, header compatto da 56 px con navigazione a schede sotto, bersagli tattili di almeno 44 px, elenco auto a righe con miniatura.

## Elevation & Depth

Il sistema è piatto. Nessuna ombra: la profondità viene dai tre neri a gradini (nero asfalto sotto, nero carbone per sezioni e card, grafite per campi e stati attivi) e dai bordi da 1 px. L'hover non solleva: cambia il colore del bordo o del fondo di un gradino. Le sovrapposizioni sulle foto (contatore, pulsanti della galleria) usano il nero asfalto all'85%.

### Named Rules
**The Piatto con i Gradini Rule.** Niente `box-shadow` né bagliori: per staccare un elemento si sale di un gradino di nero o si rinforza il bordo. Il bagliore giallo del logo originale non entra nel sito.

## Shapes

Raggi piccoli, perché il logo è fatto di tagli netti: 4 px per badge, miniature e link della navigazione; 6 px per pulsanti e campi; 8 px per card, pannelli e galleria. Mai oltre 8 px. Il tondo pieno esiste solo nei segni del righello (tacche degli interventi e punto "oggi").

I bordi sono da 1 px, pieni. Il tratteggio ha due soli significati: punteggiato fine per i puntini guida della bolla, tratteggiato per un intervento previsto sul righello e per i segnaposto dei contenuti mancanti.

### Named Rules
**The Due Sole Diagonali Rule.** Il taglio obliquo della P compare solo in due punti: l'etichetta "Prezzo ribassato" (lato destro tagliato di 0.6rem, `.taglio-p`) e il bordo inferiore della foto della hero, che sale verso destra come il tratto giallo (`.taglio-sezione`, alto `--taglio`: 2.25rem su telefono, 4.5rem da 64rem). Non si ripete su altri elementi.

**The P Non Si Ridisegna Rule.** Il simbolo è un PNG trasparente ritagliato dal logo ufficiale (`public/brand/simbolo-p.png`, aggiornato il 30/11/2026), affiancato dalla scritta "Progettodimpresa" in testo. Non si ricostruisce la P in SVG o CSS e il tratto giallo non si stacca dal simbolo. Il marchio grande del footer è testo, non un disegno del logo.

## Components

### Buttons
Pieni, corti, da toccare col pollice.
- **Shape:** angoli leggermente smussati (6 px), altezza minima 48 px (44 px nella barra fissa e nell'admin, 40 px nell'header).
- **Primary:** fondo giallo Progetto, testo nero asfalto, 700 a 0.9375rem, padding orizzontale 1.25rem; a tutta larghezza nei pannelli. Uno per schermata.
- **Hover / Focus:** il fondo passa al giallo scuro in 160 ms ease-out; il focus è un anello giallo da 2 px staccato di 3 px. Disabilitato al 50% di opacità.
- **Secondary:** fondo trasparente, bordo 1 px linea forte, testo bianco; in hover il bordo diventa grigio e il fondo nero carbone. WhatsApp è sempre un pulsante secondario con l'icona, mai verde pieno.
- **Link d'azione:** testo 500 con freccia, giallo solo in hover.

### Chips / Badge
- **Prenotata:** contorno giallo, testo giallo su nero asfalto, 4 px.
- **Venduta:** fondo grigio venduta pieno, testo bianco.
- **Bozza (admin):** contorno linea forte, testo grigio. **Disponibile (admin):** verde su verde al 15%.
- **Prezzo ribassato:** fondo giallo, testo nero, taglio diagonale a destra, appoggiato al bordo sinistro della foto.
- I badge di stato stanno in alto a sinistra sulla foto; "disponibile" non si mostra sul sito pubblico.

### Cards / Containers
- **Corner Style:** 8 px.
- **Background:** nero carbone su sfondo nero asfalto; i pannelli dentro sezioni in nero carbone usano il nero asfalto.
- **Shadow Strategy:** nessuna (vedi Elevation & Depth).
- **Border:** 1 px linea; in hover linea forte.
- **Internal Padding:** 1rem / 1.25rem.
- **Card auto:** foto 4:3, nome, versione, una fascia di tre dati (Anno, Km, Motore) divisa da bordi verticali come le caselle di un modulo, il fatto di manutenzione più importante con l'icona della chiave, e il prezzo in giallo in fondo. Tutta la card è cliccabile. L'auto venduta mostra "Venduta" in grigio al posto del prezzo.

### Inputs / Fields
- **Style:** fondo grafite, bordo 1 px linea, 6 px, altezza minima 48 px, testo a 16 px (niente zoom su iPhone), cursore giallo. Le select hanno una freccia grigia disegnata a destra.
- **Focus:** anello giallo 2 px staccato di 1 px, il bordo sparisce. Hover: bordo linea forte.
- **Error / Disabled:** bordo rosso errore e messaggio rosso sotto il campo. Le etichette sopra il campo usano lo stile Label sul sito e 0.875rem 500 nell'admin.

### Navigation
- **Header pubblico (navbar):** barra staccata dal bordo (`components/ui/floating-glassmorphic-navbar-with-morphing-pill-indicator.tsx`, adattata il 30/11), sticky a 12-16 px dall'alto.
  - Rettangolo con angoli da 8 px e fondo pieno: nero asfalto, che diventa nero carbone con il bordo più marcato quando la pagina scorre. Niente vetro, ombre o filo di luce.
  - Al passaggio del mouse una pillola grafite con angoli da 6 px scorre sulla voce indicata; la voce attiva ha un puntino giallo.
  - Simbolo P più "Progettodimpresa", con il sottotitolo in giallo a 0.625rem.
  - Il pulsante della navbar è **"Valuta la tua auto"**, giallo (Giuseppe 21/12/2026); su telefono resta nella barra come "Valuta auto". Diventa secondario sulla scheda auto e sulla valutazione, dove il giallo è già dell'azione della pagina.
  - Quando è giallo ha l'effetto **avvio motore** (`components/ui/link-avvio.tsx`, blocco `.avvio-motore` in `globals.css`, 21/12/2026): la spia sfarfalla e si accende, il pulsante ha uno scossone e un lampo, e una linea chiara fa il giro del bordo come la lancetta del contagiri. Dura circa 1,1 s. Parte una volta poco dopo l'apertura e di nuovo al passaggio del mouse o al focus; il clic non aspetta l'animazione. Con il movimento ridotto la spia è accesa e non si muove nulla. È l'unico movimento che parte da solo nella barra.
  - WhatsApp non è più nella navbar: è un **widget fisso in basso a destra** (`components/sito/WidgetWhatsapp.tsx`), grafite con bordo linea forte e mai verde pieno. Il messaggio già scritto contiene il link della pagina. Sulla scheda auto da telefono non compare, perché c'è la barra fissa con il suo WhatsApp.
  - Su telefono il menu si apre in un pannello nero carbone con angoli da 8 px.
- **Header admin:** 56 px, logo compatto senza sottotitolo, schede "Auto" e "Contatti ricevuti" con la voce attiva su fondo grafite.
- **Footer:** nero carbone, tre colonne (azienda con indirizzo e P.IVA, contatti, sito) con intestazioni in stile Label. Sotto c'è il logo completo (PNG ritagliato dal JPG), poi un filo con © e i link "Crediti foto" (solo in modalità prova) e "Area riservata".
- **Hero della home** (`components/sito/HeroHome.tsx` + `components/ui/hero-scrub.tsx`), "a scorrimento" (scelta da Giuseppe l'11/12/2026, sostituisce "Foto + righello"):
  - Una foto fissa che **non è un'auto in vendita** (`public/hero/berlina-nera.webp`, berlina nera su nero, Unsplash License): in bianco e nero, così non fa concorrenza alle foto delle auto vere.
  - All'apertura, su fondo nero carbone, la foto è un riquadro (metà misura su desktop; su telefono largo quasi quanto lo schermo e tagliato sopra e sotto) tra "Auto usate" sopra e "Controllate e verificate" sotto, bianche e maiuscole: su una riga in orizzontale (fino a 5.6vw), più grandi e su due righe sotto in verticale (12.5vw). Sono decorative (`aria-hidden`).
  - Scorrendo, la foto si allarga a tutto schermo e le parole escono ai lati; poi compare tutto il testo sopra la foto. Su telefono titolo (H1, una frase per riga) e sottotitolo in alto sotto l'intestazione, pulsanti uno sotto l'altro in basso, con l'auto in mezzo; sfumature dall'alto e dal basso. Da 64rem titolo, sottotitolo e pulsanti insieme in basso a sinistra, con la sfumatura da sinistra.
  - Il palco resta fermo per 140svh di scorrimento, poi **non torna piccolo**: scende con il taglio diagonale della P e lascia il posto alla fascia dell'auto in evidenza.
  - Niente GSAP: lo script scrive solo `--e1` e `--e2` (da 0 a 1), il resto è CSS (`.hero-scrub` in `globals.css`).
  - Con `prefers-reduced-motion` la hero è ferma, già a tutto schermo e con il titolo visibile.
  - Sotto la hero, la fascia dell'auto in evidenza: "In evidenza", nome e versione, caselle Anno | Km | Motore, prezzo con "Vedi la scheda"; accanto, il righello dei km a tutta larghezza (`soloRighello`).
  - Vietati: bagliori, vetro, ombre, pulsanti a capsula.

### Registro interventi (componente firma)
Il righello dei km e la bolla di lavoro, sempre insieme.
- **Righello:** asse orizzontale 1 px linea forte, tacche ogni passo con l'etichetta in migliaia (`120k`) in grigio 0.6875rem tabellare. Se la scala non parte da zero, un segno di interruzione a doppia barra apre l'asse. Il tratto "strada fatta" è una barra bianca di 3 px fino ai km di oggi. Gli interventi sono asticelle bianche di 3 px (gialle quando selezionate o in hover), il punto "oggi" è un tondo bianco cerchiato, gli interventi previsti sono una linea tratteggiata. Sopra l'asse una riga di stato dice voce, km (in giallo), data e "km fa".
- **Bolla:** righe separate da bordi 1 px; voce a sinistra, puntini guida, km tabellari a destra, data in grigio in una colonna da 4.5rem. La riga attiva ha fondo grafite e i km gialli; le voci previste sono in grigio con l'etichetta "Previsto".
- **Interazione:** toccare una tacca evidenzia la riga e viceversa. All'apertura è selezionata la distribuzione, altrimenti l'intervento più recente.
- **Movimento:** l'unico momento animato del sito. L'asse si traccia in 900 ms (`cubic-bezier(0.16, 1, 0.3, 1)`), le tacche compaiono salendo di 4 px in 400 ms, una ogni 70 ms dopo 300 ms. Con `prefers-reduced-motion` tutto è immediato.

### Foto e segnaposto
- Le foto sono sempre 4:3 su fondo grafite (16:9 solo per l'auto in evidenza su desktop). La galleria scorre a scatto, con contatore `1/15` e nome dell'inquadratura su pastiglie nere all'85%, miniature con bordo giallo da 2 px per quella corrente e apertura a schermo intero.
- Se la foto manca, il segnaposto è un disegno d'officina: una linea d'orizzonte al 66% e la sagoma laterale della carrozzeria a tratto (linea forte), specchiata per le inquadrature dal lato sinistro; per gli interni un'icona fotocamera. Sotto, la didascalia "Foto in arrivo · nome dell'inquadratura". La sagoma serve solo da segnaposto e non rappresenta l'auto in vendita.

## Do's and Don'ts

### Do:
- **Do** usare solo i token di `app/globals.css` nei componenti: niente hex scritti a mano.
- **Do** tenere il giallo su una sola massa per schermata: pulsante principale, oppure prezzo nelle card della vetrina.
- **Do** mettere testo nero asfalto su ogni fondo giallo.
- **Do** scrivere ogni cifra con `tabular-nums` e allinearla a destra nelle righe della bolla.
- **Do** separare con bordi da 1 px `#2A2A2A` e staccare con i gradini di nero, mai con le ombre.
- **Do** tenere i raggi tra 4 e 8 px.
- **Do** mostrare i contenuti mancanti con il segnaposto tratteggiato giallo, mai con dati inventati.
- **Do** dare ai bersagli tattili almeno 44 px e ai campi 48 px con testo a 16 px.

### Don't:
- **Don't** usare le etichette spaziate in maiuscolo come occhiello sopra un titolo: servono solo a nominare dati, campi e gruppi.
- **Don't** sostituire o affiancare Plus Jakarta Sans con un altro font.
- **Don't** ridisegnare la P del logo, staccarne il tratto giallo o aggiungere al logo ombre, contorni e bagliori.
- **Don't** usare il taglio diagonale fuori dall'etichetta "Prezzo ribassato" e dal bordo della foto della hero.
- **Don't** mettere testo bianco sul giallo.
- **Don't** colorare sfondi o usare foto stock: le auto sono l'unica cosa colorata della pagina.
- **Don't** fare il pulsante WhatsApp verde pieno: è un pulsante secondario con l'icona.
- **Don't** aggiungere animazioni oltre alla hero a scorrimento della home, alla comparsa del righello e alle transizioni di colore da 150–200 ms.
