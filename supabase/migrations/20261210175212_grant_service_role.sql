-- Accesso lato server con la chiave segreta (ruolo service_role).
-- Sul progetto di produzione "Automatically expose new tables" è spento, quindi le tabelle create
-- dalla prima migrazione non danno permessi a service_role: il salvataggio dei lead, il cron,
-- crea-admin e seed ricevevano "42501 permission denied".
-- service_role ignora già le policy RLS; questi grant lo fanno solo arrivare alle tabelle.
-- anon e authenticated restano con i soli permessi della prima migrazione.

grant select, insert, update, delete on table
  public.admin_utenti,
  public.auto,
  public.foto,
  public.lead
to service_role;

-- La chiave di lead è un'identity: la sequenza serve per gli inserimenti.
grant usage, select on all sequences in schema public to service_role;
