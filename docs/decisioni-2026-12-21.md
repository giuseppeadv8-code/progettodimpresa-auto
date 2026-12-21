# Decisioni del 21/12/2026 (da Giuseppe): valutazione dell'auto del cliente

Nuova sezione `/valuta-la-tua-auto`, sul modello di noicompriamoauto.it. Il cliente inserisce i dati e le foto della sua auto e vede una stima a ribasso. Un esperto lo richiama per la valutazione vera.

- **Motore della stima:** Claude (`claude-opus-5-5`) legge dati e foto e stima il prezzo di vendita tra privati in Italia.
  - Il sito toglie un ribasso configurabile (`VALUTAZIONE_RIBASSO_PERCENTUALE`, default 20%) e arrotonda per difetto ai 100 €.
  - La cifra si chiama sempre "stima indicativa" e non è mai presentata come offerta (regola "nessun dato inventato").
  - Se la stima non è credibile (forbice troppo larga, cifre fuori scala, fiducia "nessuna"), non si mostra nessuna cifra.
  - Con fiducia "bassa" si mostra solo "da X €".
- **Quando si vede la cifra:** solo dopo nome, telefono e consenso. Ogni valutazione è un lead nell'app TAC.
- **Cosa si offre:** il cliente sceglie "La vendo" oppure "La do in permuta". Con la permuta può indicare un'auto della vetrina, già scelta se arriva dalla scheda (`?auto=slug`).
- **Foto:** obbligatorie le 4 di base (3/4 anteriore, 3/4 posteriore, plancia e interni, quadro acceso con i km), più fino a 6 facoltative. Si riducono nel telefono a 1600 px e finiscono nel bucket privato `foto-valutazioni`.

Dove sta il codice:
- `lib/valutazione/`;
- `app/api/valutazione/foto`;
- `app/azioni/valutazione.ts`;
- `components/valutazione/`;
- `app/admin/valutazioni`;
- migrazione `supabase/migrations/20261221100000_valutazioni.sql`.

Domande ancora aperte: 17-20 in `domande-aperte.md`.
