import type { Metadata } from "next";
import { PaginaTesto } from "@/components/sito/PaginaTesto";

export const metadata: Metadata = {
  title: "Cookie",
  alternates: { canonical: "/cookie" },
};

export default function Cookie() {
  return (
    <PaginaTesto titolo="Cookie e memoria del browser" aggiornata="28/11/2026">
      <p>
        Il sito non usa cookie di profilazione o di pubblicità e non mostra banner perché non ne ha bisogno. Usa
        solo strumenti tecnici:
      </p>
      <ul>
        <li>
          <strong>Memoria di sessione del browser</strong> (sessionStorage): ricorda da quale link sei arrivato
          (pagina d&apos;ingresso e parametri della campagna) finché non chiudi la scheda. Viene inviata solo se
          compili un modulo.
        </li>
        <li>
          <strong>Cookie di accesso all&apos;area riservata</strong>: solo per l&apos;amministratore del sito,
          servono a restare collegati.
        </li>
        <li>
          <strong>Mappa</strong> nella pagina Contatti: è un&apos;immagine statica servita dal sito (dati ©
          OpenStreetMap). Il sito di OpenStreetMap si apre solo se tocchi la mappa.
        </li>
      </ul>
      <p>
        Se in futuro aggiungeremo strumenti di statistica o pubblicità (per esempio il pixel di Meta), questa pagina
        verrà aggiornata e ti chiederemo il consenso prima di attivarli.
      </p>
    </PaginaTesto>
  );
}
