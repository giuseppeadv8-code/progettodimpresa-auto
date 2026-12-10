-- Schema iniziale: auto, foto, lead, amministratori, storage foto.
-- Fonte dei campi: docs/scheda-auto.md. Prezzi in centesimi (bigint), km/kW/CV interi.

create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Amministratori (solo Alessio). Si popola a mano dopo aver creato l'utente:
--   insert into public.admin_utenti (user_id) values ('<uuid da auth.users>');
-- ---------------------------------------------------------------------------
create table public.admin_utenti (
  user_id uuid primary key references auth.users (id) on delete cascade,
  creato_il timestamptz not null default now()
);
alter table public.admin_utenti enable row level security;

create policy "admin vede la propria riga" on public.admin_utenti
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.admin_utenti to authenticated;

-- Controllo amministratore: security definer in schema non esposto, con controllo su auth.uid().
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_utenti where user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Auto
-- ---------------------------------------------------------------------------
create table public.auto (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  stato text not null default 'bozza'
    check (stato in ('bozza', 'disponibile', 'prenotata', 'venduta')),
  in_evidenza boolean not null default false,

  marca text,
  modello text,
  versione text,
  descrizione text,

  prezzo bigint check (prezzo >= 0),
  prezzo_precedente bigint check (prezzo_precedente >= 0),

  condizioni text check (condizioni in ('usato', 'km0', 'aziendale', 'nuovo')),
  classe text check (classe in ('euro3', 'euro4', 'euro5', 'euro6', 'euro6b', 'euro6c', 'euro6d_temp', 'euro6d', 'euro6e')),
  cambio text check (cambio in ('manuale', 'automatico')),
  carrozzeria text check (carrozzeria in ('city_car', 'berlina', 'station_wagon', 'suv', 'monovolume', 'coupe', 'cabrio', 'commerciale')),
  immatricolazione_mese smallint check (immatricolazione_mese between 1 and 12),
  immatricolazione_anno smallint check (immatricolazione_anno between 1950 and 2100),
  potenza_kw integer check (potenza_kw > 0),
  potenza_cv integer check (potenza_cv > 0),
  trazione text check (trazione in ('anteriore', 'posteriore', 'integrale')),
  km integer check (km >= 0),
  alimentazione text check (alimentazione in ('benzina', 'diesel', 'gpl', 'metano', 'ibrida', 'ibrida_plugin', 'elettrica')),
  posti smallint check (posti between 1 and 9),

  colore text,
  porte smallint check (porte between 1 and 6),
  cilindrata integer check (cilindrata > 0),
  proprietari smallint check (proprietari >= 0),
  neopatentati boolean,

  -- Manutenzioni fisse (tagliando, distribuzione, gomme, olio, prossima): forma validata dall'app (zod).
  manutenzioni jsonb not null default '{}'::jsonb check (jsonb_typeof(manutenzioni) = 'object'),
  altri_interventi jsonb not null default '[]'::jsonb check (jsonb_typeof(altri_interventi) = 'array'),
  danni_presenti boolean,
  danni jsonb not null default '[]'::jsonb check (jsonb_typeof(danni) = 'array'),

  carfax_disponibile boolean not null default false,
  carfax_url text,

  -- Garanzia: nascosta sul sito finché Alessio non conferma i termini (domande aperte, 4).
  garanzia_attiva boolean not null default false,
  garanzia_durata text,
  garanzia_copertura text,

  copertina_foto_id uuid,

  creata_il timestamptz not null default now(),
  aggiornata_il timestamptz not null default now(), -- ordine vetrina: cambia con prezzo e pubblicazione
  modificata_il timestamptz not null default now(), -- qualsiasi modifica (sitemap lastmod)
  pubblicata_il timestamptz,
  venduta_il timestamptz,

  -- Pubblicare richiede i campi obbligatori.
  constraint auto_pubblicabile check (
    stato = 'bozza' or (marca is not null and modello is not null and prezzo is not null)
  ),
  constraint auto_carfax_coerente check (not carfax_disponibile or carfax_url is not null)
);

create index auto_stato_aggiornata_idx on public.auto (stato, aggiornata_il desc);
create index auto_in_evidenza_idx on public.auto (aggiornata_il desc) where in_evidenza and stato <> 'bozza';

-- ---------------------------------------------------------------------------
-- Foto (file già ridimensionati in WebP nel bucket foto-auto)
-- ---------------------------------------------------------------------------
create table public.foto (
  id uuid primary key default gen_random_uuid(),
  auto_id uuid not null references public.auto (id) on delete cascade,
  percorso text not null unique,
  larghezza integer not null check (larghezza > 0),
  altezza integer not null check (altezza > 0),
  ordine integer not null default 0,
  inquadratura text,
  didascalia text,
  creata_il timestamptz not null default now()
);

create index foto_auto_ordine_idx on public.foto (auto_id, ordine);

alter table public.auto
  add constraint auto_copertina_fk foreign key (copertina_foto_id)
  references public.foto (id) on delete set null;
create index auto_copertina_idx on public.auto (copertina_foto_id);

-- ---------------------------------------------------------------------------
-- Lead: salvati sempre qui prima dell'invio all'app TAC.
-- Inseriti solo dal server (chiave segreta): nessuna policy di insert per anon.
-- ---------------------------------------------------------------------------
create table public.lead (
  id bigint generated always as identity primary key,
  creato_il timestamptz not null default now(),
  tipo text not null default 'informazioni'
    check (tipo in ('informazioni', 'scheda_tecnica', 'contatto')),
  nome text not null check (char_length(nome) between 1 and 120),
  telefono text not null check (char_length(telefono) between 5 and 30),
  email text check (email is null or char_length(email) <= 200),
  messaggio text check (messaggio is null or char_length(messaggio) <= 2000),
  auto_id uuid references public.auto (id) on delete set null,
  auto_nome text, -- copia del nome, resta leggibile anche se l'auto viene cancellata
  consenso_privacy boolean not null check (consenso_privacy),
  consenso_testo text not null,

  -- Provenienza
  pagina text,
  pagina_ingresso text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  fbclid text,
  gclid text,

  -- Invio all'app TAC
  stato_invio text not null default 'in_attesa'
    check (stato_invio in ('in_attesa', 'inviato', 'errore', 'disattivato')),
  tentativi integer not null default 0,
  ultimo_errore text,
  inviato_il timestamptz,
  prossimo_tentativo_il timestamptz
);

create index lead_creato_idx on public.lead (creato_il desc);
create index lead_auto_idx on public.lead (auto_id);
create index lead_da_inviare_idx on public.lead (prossimo_tentativo_il)
  where stato_invio in ('in_attesa', 'errore');

-- ---------------------------------------------------------------------------
-- Trigger: regole su prezzo, pubblicazione e vendita (rispecchiate da lib/auto/logica.ts)
-- ---------------------------------------------------------------------------
create or replace function public.auto_prima_di_aggiornare()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.modificata_il := now();

  if new.prezzo is distinct from old.prezzo then
    new.aggiornata_il := now();
    if old.prezzo is not null and new.prezzo is not null and new.prezzo < old.prezzo then
      new.prezzo_precedente := old.prezzo;
    else
      new.prezzo_precedente := null;
    end if;
  end if;

  if new.stato is distinct from old.stato then
    if old.stato = 'bozza' and new.stato <> 'bozza' and new.pubblicata_il is null then
      new.pubblicata_il := now();
      new.aggiornata_il := now();
    end if;
    if new.stato = 'venduta' then
      new.venduta_il := coalesce(new.venduta_il, now());
    else
      new.venduta_il := null;
    end if;
  end if;

  return new;
end;
$$;

create trigger auto_prima_di_aggiornare
  before update on public.auto
  for each row execute function public.auto_prima_di_aggiornare();

revoke execute on function public.auto_prima_di_aggiornare() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.auto enable row level security;
alter table public.foto enable row level security;
alter table public.lead enable row level security;

-- Pubblico: tutte le auto tranne le bozze (le vendute restano online con l'etichetta).
create policy "auto pubbliche" on public.auto
  for select to anon, authenticated
  using (stato <> 'bozza');

create policy "admin legge tutte le auto" on public.auto
  for select to authenticated
  using ((select private.is_admin()));
create policy "admin crea auto" on public.auto
  for insert to authenticated
  with check ((select private.is_admin()));
create policy "admin modifica auto" on public.auto
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "admin cancella auto" on public.auto
  for delete to authenticated
  using ((select private.is_admin()));

create policy "foto delle auto pubbliche" on public.foto
  for select to anon, authenticated
  using (exists (
    select 1 from public.auto a where a.id = foto.auto_id and a.stato <> 'bozza'
  ));
create policy "admin legge tutte le foto" on public.foto
  for select to authenticated
  using ((select private.is_admin()));
create policy "admin crea foto" on public.foto
  for insert to authenticated
  with check ((select private.is_admin()));
create policy "admin modifica foto" on public.foto
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "admin cancella foto" on public.foto
  for delete to authenticated
  using ((select private.is_admin()));

create policy "admin legge i lead" on public.lead
  for select to authenticated
  using ((select private.is_admin()));
create policy "admin modifica i lead" on public.lead
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Accesso alla Data API (separato da RLS: le righe restano filtrate dalle policy sopra).
grant select on public.auto, public.foto to anon, authenticated;
grant insert, update, delete on public.auto, public.foto to authenticated;
grant select, update on public.lead to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: bucket pubblico in lettura per le foto già ridimensionate.
-- Il telefono di Alessio carica solo WebP compressi, mai l'originale.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-auto', 'foto-auto', true, 3145728, array['image/webp', 'image/jpeg'])
on conflict (id) do nothing;

create policy "admin legge foto-auto" on storage.objects
  for select to authenticated
  using (bucket_id = 'foto-auto' and (select private.is_admin()));
create policy "admin carica foto-auto" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'foto-auto' and (select private.is_admin()));
create policy "admin aggiorna foto-auto" on storage.objects
  for update to authenticated
  using (bucket_id = 'foto-auto' and (select private.is_admin()))
  with check (bucket_id = 'foto-auto' and (select private.is_admin()));
create policy "admin cancella foto-auto" on storage.objects
  for delete to authenticated
  using (bucket_id = 'foto-auto' and (select private.is_admin()));
