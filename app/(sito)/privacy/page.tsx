import type { Metadata } from "next";
import { PaginaTesto } from "@/components/sito/PaginaTesto";
import { BloccoSegnaposto, DaConfermare } from "@/components/sito/Segnaposto";
import { AZIENDA } from "@/lib/azienda";

export const metadata: Metadata = {
  title: "Informativa privacy",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <PaginaTesto titolo="Informativa privacy" aggiornata="28/11/2026">
      <BloccoSegnaposto titolo="testo da far verificare">
        Questa è una bozza basata su come funziona il sito. Prima della pubblicazione va controllata da chi segue
        gli adempimenti privacy dell&apos;azienda, e vanno inseriti i dati mancanti segnati in giallo.
      </BloccoSegnaposto>

      <h2>Chi tratta i dati</h2>
      <p>
        Titolare del trattamento è {AZIENDA.ragioneSociale}, {AZIENDA.indirizzo.via},{" "}
        {`${AZIENDA.cap} ${AZIENDA.citta} (${AZIENDA.provincia})`}, P.IVA {AZIENDA.partitaIva.valore}, email{" "}
        <DaConfermare>da inserire</DaConfermare>.
      </p>

      <h2>Quali dati raccogliamo</h2>
      <ul>
        <li>Nome, telefono, email (se la lasci) e messaggio, quando compili un modulo del sito.</li>
        <li>L&apos;auto per cui scrivi, se il modulo è nella scheda di un&apos;auto.</li>
        <li>
          Da dove sei arrivato sul sito: la pagina d&apos;ingresso, il sito di provenienza e i parametri della
          campagna nel link (per esempio utm_source, fbclid, gclid). Servono a capire quali annunci e messaggi
          funzionano.
        </li>
      </ul>

      <h2>Valutazione della tua auto</h2>
      <p>
        Se chiedi una valutazione dalla pagina &quot;Valuta la tua auto&quot;, raccogliamo anche i dati
        dell&apos;auto (marca, modello, anno, chilometri, condizioni, targa se la scrivi, note su danni e difetti)
        e le foto che carichi. Le foto restano in un archivio privato, visibile solo a noi.
      </p>
      <p>
        Per darti subito una stima indicativa, dati e foto vengono letti da un servizio automatico di intelligenza
        artificiale (Anthropic), che li tratta per nostro conto solo per calcolare la stima. La stima non è
        un&apos;offerta e non decide nulla da sola: la proposta te la fa una persona dopo aver visto l&apos;auto.
        Le foto sono conservate per <DaConfermare>periodo da definire</DaConfermare>.
      </p>

      <h2>Perché e su quale base</h2>
      <p>
        Usiamo questi dati per richiamarti e rispondere alla tua richiesta su un&apos;auto (misure precontrattuali
        richieste da te) e, con il tuo consenso, per ricontattarti. Non vendiamo i dati a nessuno.
      </p>

      <h2>Dove finiscono</h2>
      <p>
        Le richieste sono salvate nel database del sito (Supabase) e inviate al gestionale che usiamo per seguire i
        contatti. Il sito è ospitato da Vercel. Questi fornitori trattano i dati per nostro conto.
      </p>

      <h2>Per quanto tempo</h2>
      <p>
        Conserviamo i dati per il tempo necessario a seguire la tua richiesta e comunque non oltre{" "}
        <DaConfermare>periodo da definire</DaConfermare>.
      </p>

      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere di vedere, correggere o cancellare i tuoi dati, o opporti al trattamento, scrivendo
        all&apos;indirizzo sopra. Puoi anche presentare reclamo al Garante per la protezione dei dati personali.
      </p>
    </PaginaTesto>
  );
}
