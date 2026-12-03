-- Ejecutar una vez en Supabase → SQL Editor → New query → Run
create table if not exists public.confirmaciones_especiales (
  slug text primary key,
  asistira boolean not null,
  acompanantes smallint not null default 0 check (acompanantes between 0 and 1),
  nombre_acompanante text,
  updated_at timestamptz not null default now()
);

-- Nadie puede leer ni escribir la tabla directamente con la llave pública.
alter table public.confirmaciones_especiales enable row level security;

create or replace function public.confirmar_asistencia(
  p_slug text, p_asistira boolean, p_acompanantes int, p_nombre_acomp text
) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_slug not in ('humberto-montesinos','jose-antonio-aguilar','miriam-benitez',
                    'maria-de-lourdes-hernandez','ana-laura-romero','edna-morales') then
    raise exception 'invitado no válido';
  end if;
  insert into confirmaciones_especiales (slug, asistira, acompanantes, nombre_acompanante, updated_at)
  values (p_slug, p_asistira,
          case when p_asistira then least(greatest(p_acompanantes,0),1) else 0 end,
          case when p_asistira then left(nullif(trim(p_nombre_acomp),''),120) end,
          now())
  on conflict (slug) do update set
    asistira = excluded.asistira, acompanantes = excluded.acompanantes,
    nombre_acompanante = excluded.nombre_acompanante, updated_at = now();
end $$;

-- Cada invitado solo puede consultar su propia respuesta (conociendo su enlace).
create or replace function public.obtener_confirmacion(p_slug text)
returns table (asistira boolean, acompanantes smallint, nombre_acompanante text)
language sql security definer set search_path = public as $$
  select asistira, acompanantes, nombre_acompanante
  from confirmaciones_especiales where slug = p_slug;
$$;

grant execute on function public.confirmar_asistencia(text, boolean, int, text) to anon;
grant execute on function public.obtener_confirmacion(text) to anon;

-- Vista cómoda para el organizador (solo se ve en el panel de Supabase, no con la llave pública)
create or replace view public.resumen_especiales as
  select slug, case when asistira then 'Sí asiste' else 'No asiste' end as respuesta,
         1 + acompanantes as personas, nombre_acompanante, updated_at
  from confirmaciones_especiales order by updated_at desc;
revoke all on public.resumen_especiales from anon, authenticated;

-- ===== Lista para el organizador en /especiales (protegida con PIN) =====
create table if not exists public.config_especiales (clave text primary key, valor text not null);
alter table public.config_especiales enable row level security;
-- CAMBIE 'cambia-este-pin' por el PIN que usted quiera (también puede cambiarlo después con un UPDATE):
insert into public.config_especiales values ('pin', 'cambia-este-pin') on conflict do nothing;

create or replace function public.lista_confirmaciones(p_pin text)
returns table (slug text, asistira boolean, acompanantes smallint, nombre_acompanante text, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if p_pin is distinct from (select valor from config_especiales where clave = 'pin') then
    raise exception 'pin incorrecto';
  end if;
  return query select c.slug, c.asistira, c.acompanantes, c.nombre_acompanante, c.updated_at
               from confirmaciones_especiales c;
end $$;
grant execute on function public.lista_confirmaciones(text) to anon;
