# Decisioni dell'11/12/2026 (da Giuseppe)

- **Loghi delle case in "Per marca" (home):** sì, monocromatici, accanto al nome e al numero di auto.
  - Fonte: Simple Icons (`simple-icons`, licenza CC0), mappa in `lib/auto/loghi.ts`.
  - Mancano nella libreria Alfa Romeo, Lancia, Land Rover e Mercedes-Benz: per queste resta solo il nome.
  - Uso descrittivo: dicono quali marche sono in vendita. Nel footer c'è la nota "I marchi e i loghi delle case automobilistiche appartengono ai rispettivi proprietari. Progetto d'Impresa SRLS non è concessionario ufficiale."
- **Un solo numero ovunque:** telefono e WhatsApp sono lo stesso numero, letto da `NEXT_PUBLIC_TELEFONO`. Il link WhatsApp ne ricava le cifre (`lib/config.ts`).
- **Orari:** "orari di ufficio classici", tradotti in lunedì-venerdì 9:00-13:00 e 15:00-18:00, sabato e domenica chiuso. Stanno in `lib/azienda.ts` e compaiono in contatti, footer e dati strutturati (`openingHoursSpecification`). Chiude la domanda aperta 12.
  - Da far confermare ad Alessio: orario del pomeriggio e apertura del sabato, comune per chi vende auto.
- **Dominio:** il dominio giusto è `progettodimpresasrls.it` (senza punto), su Serverplan con la posta (`mail.progettodimpresasrls.it`, MX). Corretto in CLAUDE.md, README, docs e `.env.vercel`.
