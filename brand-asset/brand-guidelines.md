# Linee guida di brand: Progetto d'Impresa · Automotive & servizi

Fonte: logo fornito da Giuseppe il 28/11/2026, aggiornato il 30/11/2026 (`logo/logo_progettodimpresa_automotive.png`).
I colori sono **estratti dall'immagine** e vanno confermati con i codici ufficiali: quando arrivano, sostituiscili qui e nella skill `progettodimpresa-brand`.

## Il logo

- **Simbolo:** una "P" bianca geometrica. L'asta è tagliata in diagonale e finisce con un tratto **giallo** che sale verso destra, come una freccia.
- **Scritta:** "Progettodimpresa", bianca, sans geometrica, peso medio (fino al 30/11/2026 era "Progettodimpresa.it").
- **Sottotitolo:** "Automotive & servizi", giallo, con lettere molto spaziate.
- **Versione verticale:** simbolo sopra, scritta e sottotitolo sotto, tutto centrato.

### File in `logo/`

| File | Uso |
|---|---|
| `logo_progettodimpresa_automotive.png` | logo aggiornato, ricevuto il 30/11/2026 (1254×1254, sfondo nero con bagliore giallo sotto la P). La scritta ora è "Progettodimpresa", senza ".it". Non usarlo così sul sito. |

**Ritagli usati dal sito** (ricavati da questo PNG il 30/11/2026, con lo sfondo e il bagliore resi trasparenti, senza ridisegnare nulla):
- `public/brand/logo-completo.png`: simbolo e scritta (footer, dati strutturati);
- `public/brand/simbolo-p.png`: solo la P (header, anteprima WhatsApp, PDF);
- `app/icon.png` (512 px) e `app/apple-icon.png` (180 px): la P su nero asfalto.

**Da fare:** servono il logo in **SVG** o **PNG con sfondo trasparente**, in due versioni (orizzontale e verticale), più il simbolo da solo. Il JPG ha la texture e il bagliore giallo sotto la P: va bene per i social, non per l'header del sito.
Finché manca l'SVG:
- nell'header si usa la scritta "Progettodimpresa" in testo, con il simbolo ritagliato accanto;
- non si ricostruisce la P a mano.

**Risolto il 30/11/2026:** il logo nuovo non dice più "Progettodimpresa.it", quindi non è più in conflitto con il dominio `progettodimpresa.srls.it`. Il `.it` scade comunque il 6/7/2027 e va recuperato.

### Regole d'uso

- Il logo vive su **fondo scuro**. Su fondo chiaro serve una versione con la P nera e la scritta nera: da chiedere, non improvvisare.
- Margine libero intorno al logo: almeno l'altezza del tratto giallo.
- Il tratto giallo della P non si ricolora, non si separa e non si usa come elemento decorativo staccato dal logo.
- Niente ombre, contorni o effetti aggiunti al logo.

## Colori

| Ruolo | Nome | HEX | Dove |
|---|---|---|---|
| Sfondo | Nero asfalto | `#0A0A0A` | sfondo principale del sito |
| Superficie | Nero carbone | `#141414` | sezioni alternate, footer |
| Card | Grafite | `#1C1C1C` | card auto, pannelli, campi dei form |
| Bordo | Linea | `#2A2A2A` | bordi sottili e separatori |
| Testo | Bianco logo | `#F2F2F2` | titoli e testi principali |
| Testo secondario | Grigio | `#A3A3A3` | etichette, dati secondari, note |
| **Accento** | **Giallo Progetto** | **`#F1BE0A`** | pulsanti principali, prezzi, parole evidenziate, icone attive |
| Accento hover | Giallo scuro | `#D9A800` | hover e pressione dei pulsanti gialli |

Colori di stato (non sono nel logo, servono all'interfaccia; tenerli spenti per non competere col giallo):
- Disponibile `#3FB27F`
- Prenotata `#F1BE0A` (contorno, non pieno)
- Venduta `#6B6B6B`
- Errore form `#E5484D`

Dal logo vengono solo nero, bianco e giallo. Grafite, bordo, grigio e hover sono derivati per l'interfaccia.

### Contrasti (WCAG)

- Giallo su nero `#F1BE0A`/`#0A0A0A`: **11,4:1**, ok anche per testo piccolo.
- Bianco su nero `#F2F2F2`/`#0A0A0A`: **17,7:1**.
- Grigio su grafite `#A3A3A3`/`#1C1C1C`: circa **6,9:1**, ok.
- **Testo nero su giallo:** 11,4:1. Il pulsante principale è giallo con testo nero.
- **Mai testo bianco su giallo:** 1,7:1, illeggibile.

### Proporzioni

Il sito è nero e bianco con il giallo **raro**: circa il 90% neutri e non più del 10% giallo.
Il giallo segna una sola cosa per schermata: l'azione principale o il prezzo. Se tutto è giallo, niente spicca.

**Sezioni chiare (decisione del 28/11/2026, su richiesta di Giuseppe):**
- il sito alterna sezioni nere e sezioni chiare, come nella reference, per non risultare monocolore;
- header, primo schermo e footer restano neri: il logo vive su fondo scuro;
- nelle sezioni chiare il giallo è solo riempimento (pulsanti, etichette) con testo nero;
- come testo il giallo diventa senape scuro `#8A6800`, perché il giallo su bianco non si legge.

Dettagli e token in `DESIGN.md`.

## Tipografia

Il logo usa una sans geometrica dal disegno simile a Google Sans / Product Sans, che non si possono usare sul web. Alternative libere su Google Fonts, da scegliere guardandole accanto al logo:

- **Titoli e testo:** `Plus Jakarta Sans` (prima scelta) oppure `DM Sans`. Pesi 400, 500, 700.
- **Etichette in stile sottotitolo** (es. "AUTO DISPONIBILI", "MANUTENZIONI"): stesso font, peso 500, `letter-spacing: 0.2em`, piccole, in giallo o grigio. Riprendono "Automotive & servizi" del logo: da usare con parsimonia.
- **Numeri** (prezzo, km, CV): stesso font con `font-variant-numeric: tabular-nums`, così le colonne restano allineate.

Un solo font per tutto il sito.

## Stile visivo

- **Carattere:** sobrio, tecnico e affidabile, da officina curata e non da salone di lusso. Le auto sono la cosa più colorata della pagina.
- **Forme:** il logo è fatto di tagli netti e diagonali, quindi raggi piccoli (6–8 px) e niente angoli molto arrotondati.
  - La diagonale della P si può riprendere con sobrietà: un taglio obliquo su un'etichetta "Prezzo ribassato" o sul bordo di una sezione, non ovunque.
- **Foto:** auto vere, su sfondi puliti, con lo standard di `docs/scheda-auto.md`. Niente foto stock di auto che non sono in vendita.
- **Bagliore:** il bagliore giallo sotto la P è un effetto del mockup. Sul sito al massimo una sfumatura molto leggera dietro l'hero, mai sui pulsanti.

## Tono di voce

- Diretto, concreto e locale: si parla a chi cerca un'auto usata in Sicilia e ha paura di prendere una fregatura.
- Fatti invece di aggettivi: "distribuzione fatta a 211.000 km" convince più di "auto in perfette condizioni".
- Default del **tu** (da confermare con Alessio).
- Niente promesse non confermate: garanzia, Carfax e "certificata" si scrivono solo quando sono vere per quell'auto.
