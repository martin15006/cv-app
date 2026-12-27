-- ============================================================
-- CV App — 03: «Dónde he trabajado», logros y textos en inglés
-- Ejecutar en Supabase: SQL Editor -> pegar -> Run
-- Se puede correr más de una vez sin dañar nada. Córralo ANTES de publicar el código.
-- ============================================================

-- ===== Trabajos =====
create table if not exists experiencia (
  id bigint generated always as identity primary key,
  cargo text not null,
  empresa text not null,
  ciudad text,
  desde date not null,
  hasta date,                          -- vacío = sigue ahí («Actualidad»)
  logros text[] not null default '{}',
  cargo_en text,
  logros_en text[] default '{}',
  orden int default 0,
  constraint experiencia_fechas check (hasta is null or hasta >= desde)
);

-- Cualquiera lee; solo quien inició sesión escribe (igual que las demás tablas).
alter table experiencia enable row level security;
drop policy if exists "lectura publica" on experiencia;
create policy "lectura publica" on experiencia for select using (true);
drop policy if exists "escritura autenticada" on experiencia;
create policy "escritura autenticada" on experiencia for all to authenticated using (true) with check (true);

-- Permisos explícitos para la API (Supabase ya no los da solos a las tablas nuevas).
grant select on table experiencia to anon, authenticated;
grant insert, update, delete on table experiencia to authenticated;

-- ===== Logros destacados (uno por línea) =====
alter table perfil
  add column if not exists logros text[] default '{}',
  add column if not exists logros_en text[] default '{}';

-- ===== Textos en inglés =====
alter table perfil
  add column if not exists titulo_en text,
  add column if not exists tagline_en text,
  add column if not exists perfil_texto_en text;

alter table habilidades
  add column if not exists categoria_en text,
  add column if not exists items_en text[] default '{}';

alter table proyectos
  add column if not exists titulo_en text,
  add column if not exists subtitulo_en text,
  add column if not exists stack_en text[] default '{}',
  add column if not exists bullets_en text[] default '{}';

alter table educacion
  add column if not exists titulo_en text,
  add column if not exists detalle_en text;

alter table cursos
  add column if not exists nombre_en text,
  add column if not exists detalle_en text;

alter table idiomas
  add column if not exists idioma_en text,
  add column if not exists nivel_en text;
