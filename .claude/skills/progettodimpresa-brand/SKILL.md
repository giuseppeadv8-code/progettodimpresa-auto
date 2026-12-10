---
name: progettodimpresa-brand
description: Brand di Progetto d'Impresa Automotive & servizi (Alessio Iovino). Usala prima di scrivere o modificare qualsiasi interfaccia, testo, colore, componente o immagine del sito vetrina auto. Vince su frontend-design e impeccable quando dicono cose diverse.
---

# Brand Progetto d'Impresa · Automotive & servizi

La fonte completa è `brand-asset/brand-guidelines.md`. Leggila per intero la prima volta in ogni sessione. Qui sotto c'è il riassunto operativo.

## Token (da mettere in Tailwind / CSS variables con questi nomi)

```css
--bg: #0A0A0A;          /* nero asfalto, sfondo */
--surface: #141414;     /* sezioni alternate, footer */
--card: #1C1C1C;        /* card auto, pannelli, input */
--border: #2A2A2A;
--text: #F2F2F2;        /* bianco logo */
--text-muted: #A3A3A3;
--accent: #F1BE0A;      /* giallo Progetto: estratto dal logo, da confermare */
--accent-hover: #D9A800;
--ok: #3FB27F; --sold: #6B6B6B; --error: #E5484D;
--radius: 6px;          /* max 8px: il logo è fatto di tagli netti */
```

Font unico: `Plus Jakarta Sans` (400/500/700). Numeri con `tabular-nums`.

## Regole

1. Sito su **fondo scuro**. Neutri circa al 90%, giallo al massimo al 10%: un solo elemento giallo dominante per schermata (azione principale o prezzo).
2. Pulsante principale: **fondo giallo, testo nero**. Mai testo bianco su giallo (contrasto 1,7:1).
3. Pulsante secondario: contorno `--border`, testo `--text`. Pulsante WhatsApp: secondario con icona, non verde pieno.
4. Etichette di sezione nello stile del sottotitolo "Automotive & servizi": piccole, peso 500, `letter-spacing: 0.2em`, gialle o grigie. Con parsimonia.
5. Il logo è un PNG su nero (aggiornato il 30/11/2026) finché non arriva l'SVG:
   - nell'header usa il ritaglio trasparente `public/brand/simbolo-p.png` + la scritta in testo;
   - non ridisegnare la P e non staccare il tratto giallo.
6. La diagonale della P può tornare come dettaglio (etichetta "Prezzo ribassato", taglio di una sezione), non come decorazione ripetuta.
7. Testi: diretti, concreti, con i fatti dell'auto (km, interventi, date) al posto degli aggettivi. Del tu. Niente garanzia, Carfax o "certificata" se non sono veri per quell'auto.
8. Le auto sono l'unica cosa colorata della pagina: niente sfondi colorati o immagini stock in competizione con le foto.

## Prima di consegnare

- Screenshot mobile (390 px) e desktop (1440 px): il giallo è usato una sola volta per schermata? Il testo è leggibile sul grafite?
- I colori nel codice sono tutti token, senza hex scritti a mano nei componenti.
