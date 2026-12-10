# Decisioni del 30/11/2026 (da Giuseppe)

- **Indirizzo:** Viale Italia, 15, 91011 Alcamo (TP). È in `lib/azienda.ts` e compare in footer, contatti e dati strutturati `AutoDealer`.
  - OpenStreetMap non ha il civico 15: la mappa statica indica la via.
  - Il link "Indicazioni stradali" apre Google Maps con l'indirizzo completo.
- **Telefono e WhatsApp:** 392 876 0440, lo stesso numero per i due canali. Sta in `.env.local`, e su Vercel va messo nelle Environment Variables:
  - `NEXT_PUBLIC_WHATSAPP_NUMERO=393928760440`
  - `NEXT_PUBLIC_TELEFONO=+39 392 876 0440`
  
  Chiude la domanda aperta 6 (numero WhatsApp).
- **P.IVA:** 02703950812 (`lib/azienda.ts`), compare nel footer, nella privacy e come `vatID` nei dati strutturati.
- **Primo schermo della home:** subito il claim su chi siamo e a chi vendiamo; il messaggio "tanti km non vogliono dire auto finita" scende nella fascia del contachilometri.
- **Nome del sito:** "Progetto d'Impresa Automotive" (`AZIENDA.titolo`). Nella navbar compare "Progetto d'Impresa" con sotto "Automotive". Il logo in immagine è stato aggiornato il 30/11 e ora dice "Progettodimpresa · Automotive & servizi", senza ".it". Quando arriva l'SVG, si sostituiscono i ritagli PNG.
- **Sezioni chiare** alternate alle nere, come nella reference: vedi `brand-asset/brand-guidelines.md` e `DESIGN.md`.
- **Footer:** solo il logo, senza la scritta grande.
- **Navbar:** navbar fluttuante in vetro con la pillola che scorre (`components/ui/floating-glassmorphic-navbar-with-morphing-pill-indicator.tsx`), adattata ai colori del brand.
- **Foto:** "Foto sempre dalle stesse angolazioni" non è un vantaggio per chi compra. Va tolto dai testi; lo standard foto resta come regola interna per Alessio.
