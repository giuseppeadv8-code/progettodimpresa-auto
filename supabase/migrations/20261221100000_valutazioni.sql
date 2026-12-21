-- Valutazione dell'auto del cliente (vendita o permuta): dati, foto e stima a ribasso.
-- Decisioni del 21/12/2026 (docs/decisioni-2026-12-21.md). Prezzi in centesimi (bigint), km interi.
-- Scrive solo il server con la chiave segreta (service_role); l'admin legge e aggiorna la pratica.

-- I lead possono essere anche richieste di valutazione.
alter table public.lead drop constraint if exists lead_tipo_check;
alter table public.lead add constraint lead_tipo_check
  check (tipo in ('informazioni', 'scheda_tecnica', 'contatto', 'valutazione'));

create table public.valutazione (
  id uuid primary key default gen_random_uuid(),
  creata_il timestamptz not null default now(),
  lead_id bigint references public.lead (id) on delete set null,

  intento text not null check (intento in ('vendita', 'permuta')),
  auto_interesse_id uuid references public.auto (id) on delete set null,

  marca text not null check (char_length(marca) between 1 and 60),
  modello text not null check (char_length(modello) between 1 and 80),
  versione text check (versione is null or char_length(versione) <= 120),
  immatricolazione_mese smallint check (immatricolazione_mese between 1 and 12),
  immatricolazione_anno smallint not null check (immatricolazione_anno between 1950 and 2100),
  km integer not null check (km >= 0),
  alimentazione text not null check (alimentazione in ('benzina', 'diesel', 'gpl', 'metano', 'ibrida', 'ibrida_plugin', 'elettrica')),
  cambio text not null check (cambio in ('manuale', 'automatico')),
  carrozzeria text check (carrozzeria in ('city_car', 'berlina', 'station_wagon', 'suv', 'monovolume', 'coupe', 'cabrio', 'commerciale')),
  condizioni text not null check (condizioni in ('ottime', 'buone', 'discrete', 'da_sistemare')),
  tagliandi_documentati boolean,
  proprietari smallint check (proprietari between 1 and 20),
  danni_note text check (danni_note is null or char_length(danni_note) <= 2000),
  targa text check (targa is null or char_length(targa) <= 12),

  -- [{ "percorso": "<bozza>/1.webp", "inquadratura": "ant_dx" }, ...] nel bucket privato foto-valutazioni
  foto jsonb not null default '[]'::jsonb check (jsonb_typeof(foto) = 'array'),

  -- Stima automatica (AI) e ribasso applicato dal sito
  stima_stato text not null default 'in_attesa'
    check (stima_stato in ('in_attesa', 'pronta', 'non_disponibile', 'errore')),
  mercato_min bigint check (mercato_min >= 0),
  mercato_max bigint check (mercato_max >= 0),
  offerta_min bigint check (offerta_min >= 0),
  offerta_max bigint check (offerta_max >= 0),
  ribasso_percentuale smallint check (ribasso_percentuale between 0 and 90),
  fiducia text check (fiducia in ('alta', 'media', 'bassa', 'nessuna')),
  motivazioni jsonb not null default '{}'::jsonb check (jsonb_typeof(motivazioni) = 'object'),
  modello_ai text,
  errore text,

  -- Lavorazione di Alessio
  stato_pratica text not null default 'nuova'
    check (stato_pratica in ('nuova', 'contattato', 'offerta_fatta', 'acquistata', 'scartata')),
  note_interne text check (note_interne is null or char_length(note_interne) <= 4000),

  -- Limite di richieste: hash dell'IP, mai l'IP in chiaro
  ip_hash text
);

create index valutazione_creata_idx on public.valutazione (creata_il desc);
create index valutazione_lead_idx on public.valutazione (lead_id);
create index valutazione_auto_interesse_idx on public.valutazione (auto_interesse_id);
create index valutazione_ip_idx on public.valutazione (ip_hash, creata_il desc);

alter table public.valutazione enable row level security;

create policy "admin legge le valutazioni" on public.valutazione
  for select to authenticated
  using ((select private.is_admin()));
create policy "admin modifica le valutazioni" on public.valutazione
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

grant select, update on public.valutazione to authenticated;
grant select, insert, update, delete on public.valutazione to service_role;

-- ---------------------------------------------------------------------------
-- Storage: foto delle auto da valutare. Bucket PRIVATO: le vede solo l'admin con link firmati.
-- Il caricamento passa dal server (app/api/valutazione/foto), che controlla tipo e dimensione.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-valutazioni', 'foto-valutazioni', false, 2097152, array['image/webp', 'image/jpeg'])
on conflict (id) do nothing;

create policy "admin legge foto-valutazioni" on storage.objects
  for select to authenticated
  using (bucket_id = 'foto-valutazioni' and (select private.is_admin()));
create policy "admin cancella foto-valutazioni" on storage.objects
  for delete to authenticated
  using (bucket_id = 'foto-valutazioni' and (select private.is_admin()));
