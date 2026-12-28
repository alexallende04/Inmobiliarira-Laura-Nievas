-- ============================================================
-- Esquema de base de datos para Laura Nievas Servicios Inmobiliarios
-- Ejecutar en Supabase -> SQL Editor -> New query
-- ============================================================

-- 1. Tabla principal de propiedades
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  operation text not null check (operation in ('venta', 'alquiler')),
  type text not null check (type in ('casa', 'departamento', 'terreno')),
  price numeric not null check (price >= 0),
  currency text not null check (currency in ('USD', 'ARS')),
  address text not null,
  neighborhood text not null,
  city text not null default 'Córdoba',
  bedrooms integer,
  bathrooms integer,
  area_m2 integer not null check (area_m2 > 0),
  photo_count integer not null default 1,
  image_url text not null,
  images text[] not null default '{}',
  lat double precision not null,
  lng double precision not null,
  is_weekly_opportunity boolean not null default false,
  opportunity_tag text,
  description text,
  features text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 2. Seguridad por filas (Row Level Security)
alter table public.properties enable row level security;

-- Cualquier visitante (cliente) puede VER las propiedades (solo lectura)
drop policy if exists "Lectura publica de propiedades" on public.properties;
create policy "Lectura publica de propiedades"
  on public.properties
  for select
  to anon, authenticated
  using (true);

-- Solo usuarios autenticados (tu cuenta administradora) pueden crear, editar o borrar
drop policy if exists "Solo admin autenticado puede insertar" on public.properties;
create policy "Solo admin autenticado puede insertar"
  on public.properties
  for insert
  to authenticated
  with check (true);

drop policy if exists "Solo admin autenticado puede editar" on public.properties;
create policy "Solo admin autenticado puede editar"
  on public.properties
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Solo admin autenticado puede eliminar" on public.properties;
create policy "Solo admin autenticado puede eliminar"
  on public.properties
  for delete
  to authenticated
  using (true);

-- 3. Bucket para subir fotos de propiedades
insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

-- Lectura pública de imágenes
drop policy if exists "Imagenes publicas" on storage.objects;
create policy "Imagenes publicas"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'property-images');

-- Solo admin autenticado puede subir, actualizar o borrar imágenes
drop policy if exists "Admin sube imagenes" on storage.objects;
create policy "Admin sube imagenes"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'property-images');

drop policy if exists "Admin borra imagenes" on storage.objects;
create policy "Admin borra imagenes"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'property-images');
