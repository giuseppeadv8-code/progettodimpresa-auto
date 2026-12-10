# Progettodimpresa · Automotive & servizi

Sito vetrina delle auto usate di Alessio Iovino (Progetto d'Impresa SRLS, Alcamo). Next.js 16 + Supabase, deploy su Vercel.
Regole del progetto in [CLAUDE.md](CLAUDE.md), contesto in [PRODUCT.md](PRODUCT.md) e [docs/](docs/).

## Avvio in locale

```bash
npm install
cp .env.example .env.local   # poi compila i valori
npm run dev                  # http://localhost:3000
```

Senza Supabase il sito funziona in **modalità prova**: mostra le auto di `lib/auto/demo.ts` con una fascia "Sito in prova" ben visibile. I contatti inviati dai moduli finiscono in `.data/lead-prova.jsonl` (solo in sviluppo). L'area admin resta spenta.

## Collegare Supabase

1. Crea un progetto su supabase.com (regione UE).
2. Copia in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API Keys);
   - `SUPABASE_SECRET_KEY`, la chiave segreta. Solo server: mai con prefisso `NEXT_PUBLIC_`.
3. Applica lo schema: `npx supabase login`, `npm run db:link`, `npm run db:push`.
   La migrazione è in `supabase/migrations/` e crea tabelle, RLS, trigger del prezzo e bucket `foto-auto`.
4. Crea l'utente di Alessio: `npm run crea-admin -- email@dominio.it "password-lunga"`.
5. Per provare con dati finti, `npm run seed` carica le auto di prova come **bozze**, visibili solo in `/admin`.
6. In Supabase, Authentication → URL Configuration: imposta come Site URL il dominio del sito.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | server di sviluppo |
| `npm run build` | build di produzione |
| `npm run lint` | ESLint |
| `npm test` | test Vitest (`tests/`) |
| `npm run typecheck` | controllo TypeScript |
| `npm run db:push` | applica le migrazioni al progetto Supabase collegato |
| `npm run seed` | auto di prova nel database, come bozze (`-- --pubblica` solo su un progetto di prova) |
| `npm run crea-admin -- email "password"` | crea o abilita l'amministratore |
| `npm run screenshot -- /percorso nome` | screenshot 390 px e 1440 px dal server locale in `.impeccable/review/` |
| `node scripts/prova-flusso.mjs` | prova completa: UTM → form scheda tecnica → PDF → lead con provenienza |

## Come funziona

- **Auto**: tabella `auto` (campi di `docs/scheda-auto.md`, prezzi in centesimi). Il trigger `auto_prima_di_aggiornare`:
  - quando il prezzo cambia, aggiorna `aggiornata_il` (l'auto torna in cima);
  - se il prezzo scende, salva il vecchio in `prezzo_precedente` ("Prezzo ribassato").
- **Foto**: il telefono di Alessio le riduce a 2000 px in WebP prima di caricarle nel bucket `foto-auto`. L'ordine segue lo standard delle 15 inquadrature; `next/image` le serve in AVIF/WebP alla misura giusta.
- **Contatti (lead)**:
  - ogni modulo salva prima in `lead`, con la provenienza (pagina, UTM, fbclid/gclid, referrer, tenuti per tutta la visita);
  - poi li invia all'app TAC via `TAC_WEBHOOK_URL`, se `TAC_WEBHOOK_ATTIVO=true`;
  - se l'invio fallisce, il lead resta `errore` e si riprova a ogni nuovo contatto e col cron giornaliero (`vercel.json`, serve `CRON_SECRET`).
- **Scheda tecnica PDF**: `SCHEDA_PDF_MODALITA=con_dati` (default) chiede nome e telefono e crea un lead; `libera` la scarica subito.
- **Anteprima WhatsApp**: `app/(sito)/auto/[slug]/opengraph-image.tsx` genera l'immagine con copertina, nome e prezzo.
- **SEO**: dati strutturati `Car` + `Offer` sulle schede e `AutoDealer` in home; sitemap dinamica senza bozze; le vendute ne escono dopo 60 giorni.

## Deploy su Vercel

Importa il repository e copia le variabili di `.env.example` nelle Environment Variables del progetto. `NEXT_PUBLIC_SITE_URL` va impostata al dominio attivo (oggi `https://progettodimpresa.srls.it`).
