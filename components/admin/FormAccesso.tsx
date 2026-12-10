"use client";

import { useActionState } from "react";
import { accedi } from "@/app/admin/azioni";

export function FormAccesso() {
  const [stato, azione, inCorso] = useActionState(accedi, { errore: null });
  return (
    <form action={azione} className="grid gap-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" spellCheck={false} required className="campo" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="campo" />
      </div>
      {stato.errore && (
        <p role="alert" className="text-sm text-error">
          {stato.errore}
        </p>
      )}
      <button type="submit" className="pulsante pulsante-primario w-full" disabled={inCorso}>
        {inCorso ? "Accesso in corso…" : "Accedi"}
      </button>
    </form>
  );
}
