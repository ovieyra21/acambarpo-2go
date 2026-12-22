create type public.app_role as enum ('local', 'repartidor');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  address text not null default '',
  created_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.locales (
  id text primary key,
  name text not null,
  kind text not null,
  hours text not null default '',
  sort integer not null default 0
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  local_id text not null references public.locales(id) on delete cascade,
  name text not null,
  price integer not null check (price >= 0),
  sort integer not null default 0,
  available boolean not null default true
);
create index products_local_id_idx on public.products (local_id, sort);
grant select on public.locales, public.products to anon, authenticated;
grant all on public.locales, public.products to service_role;
alter table public.locales enable row level security;
alter table public.products enable row level security;
create policy "Anyone can read locales" on public.locales for select to anon, authenticated using (true);
create policy "Anyone can read products" on public.products for select to anon, authenticated using (true);

create table public.local_staff (
  user_id uuid not null references public.profiles(id) on delete cascade,
  local_id text not null references public.locales(id) on delete cascade,
  primary key (user_id, local_id)
);
create index local_staff_local_id_idx on public.local_staff (local_id);
grant select on public.local_staff to authenticated;
grant all on public.local_staff to service_role;
alter table public.local_staff enable row level security;
create policy "Staff read own locales" on public.local_staff for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.my_local_ids()
returns setof text language sql stable security definer set search_path = public
as $$ select local_id from public.local_staff where user_id = auth.uid() $$;
revoke execute on function public.my_local_ids() from public, anon;
grant execute on function public.my_local_ids() to authenticated, service_role;

create sequence public.order_folio_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  folio bigint not null unique default nextval('public.order_folio_seq'),
  kind text not null check (kind in ('mandado', 'local')),
  local_id text references public.locales(id),
  title text not null,
  detail text,
  pickup text,
  address text not null,
  lines jsonb not null default '[]'::jsonb,
  envio integer not null default 30,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  customer_name text not null default '',
  customer_phone text not null default '',
  status text not null default 'recibido' check (status in ('recibido', 'preparando', 'en_camino', 'entregado', 'cancelado')),
  repartidor_id uuid references public.profiles(id) on delete set null,
  repartidor_name text,
  created_at timestamptz not null default now()
);
create index orders_customer_idx on public.orders (customer_id, created_at desc);
create index orders_local_idx on public.orders (local_id, created_at desc);
create index orders_repartidor_idx on public.orders (repartidor_id, created_at desc);
create index orders_free_errands_idx on public.orders (created_at desc) where kind = 'mandado' and repartidor_id is null and status = 'recibido';
grant select on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Orders visible to their people" on public.orders for select to authenticated using (
  customer_id = (select auth.uid())
  or repartidor_id = (select auth.uid())
  or local_id in (select public.my_local_ids())
  or (kind = 'mandado' and repartidor_id is null and status = 'recibido'
      and (select public.has_role((select auth.uid()), 'repartidor')))
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, phone)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'name', ''), 80), left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 30))
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.place_local_order(_local_id text, _items jsonb, _address text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _lines jsonb;
  _title text;
  _name text;
  _phone text;
  _id uuid;
begin
  if _uid is null or length(trim(coalesce(_address, ''))) < 3 then return null; end if;
  select name into _title from public.locales where id = _local_id;
  if _title is null then return null; end if;
  select jsonb_agg(jsonb_build_object('name', p.name, 'qty', i.qty, 'price', p.price) order by p.sort)
    into _lines
  from jsonb_to_recordset(_items) as i(product_id uuid, qty integer)
  join public.products p on p.id = i.product_id and p.local_id = _local_id and p.available
  where i.qty between 1 and 20;
  if _lines is null then return null; end if;
  select name, phone into _name, _phone from public.profiles where id = _uid;
  if not found then return null; end if;
  insert into public.orders (kind, local_id, title, address, lines, customer_id, customer_name, customer_phone)
  values ('local', _local_id, _title, trim(_address), _lines, _uid, _name, _phone)
  returning id into _id;
  update public.profiles set address = trim(_address) where id = _uid;
  return _id;
end $$;

create or replace function public.place_errand(_detail text, _pickup text, _address text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _name text;
  _phone text;
  _id uuid;
begin
  if _uid is null or length(trim(coalesce(_address, ''))) < 3 or length(trim(coalesce(_detail, ''))) < 3 then return null; end if;
  select name, phone into _name, _phone from public.profiles where id = _uid;
  if not found then return null; end if;
  insert into public.orders (kind, title, detail, pickup, address, customer_id, customer_name, customer_phone)
  values ('mandado', 'Mandado', trim(_detail), nullif(trim(coalesce(_pickup, '')), ''), trim(_address), _uid, _name, _phone)
  returning id into _id;
  update public.profiles set address = trim(_address) where id = _uid;
  return _id;
end $$;

create or replace function public.accept_order(_id uuid)
returns boolean language plpgsql security definer set search_path = public
as $$
begin
  update public.orders set status = 'preparando'
  where id = _id and kind = 'local' and status = 'recibido' and local_id in (select public.my_local_ids());
  return found;
end $$;

create or replace function public.assign_order(_id uuid, _repartidor uuid)
returns boolean language plpgsql security definer set search_path = public
as $$
declare _name text;
begin
  select p.name into _name from public.profiles p
  join public.user_roles r on r.user_id = p.id and r.role = 'repartidor'
  where p.id = _repartidor;
  if not found then return false; end if;
  update public.orders set repartidor_id = _repartidor, repartidor_name = _name
  where id = _id and kind = 'local' and status in ('recibido', 'preparando') and local_id in (select public.my_local_ids());
  return found;
end $$;

create or replace function public.take_errand(_id uuid)
returns boolean language plpgsql security definer set search_path = public
as $$
declare
  _uid uuid := auth.uid();
  _name text;
begin
  if _uid is null or not public.has_role(_uid, 'repartidor') then return false; end if;
  select name into _name from public.profiles where id = _uid;
  update public.orders set repartidor_id = _uid, repartidor_name = _name, status = 'preparando'
  where id = _id and kind = 'mandado' and repartidor_id is null and status = 'recibido';
  return found;
end $$;

create or replace function public.courier_advance(_id uuid)
returns boolean language plpgsql security definer set search_path = public
as $$
begin
  update public.orders
  set status = case status when 'preparando' then 'en_camino' else 'entregado' end
  where id = _id and repartidor_id = auth.uid() and status in ('preparando', 'en_camino');
  return found;
end $$;

create or replace function public.cancel_order(_id uuid)
returns boolean language plpgsql security definer set search_path = public
as $$
begin
  update public.orders set status = 'cancelado'
  where id = _id and customer_id = auth.uid() and status = 'recibido';
  return found;
end $$;

create or replace function public.list_repartidores()
returns table (id uuid, name text) language sql stable security definer set search_path = public
as $$
  select p.id, p.name from public.profiles p
  join public.user_roles r on r.user_id = p.id and r.role = 'repartidor'
  where exists (select 1 from public.local_staff s where s.user_id = auth.uid())
  order by p.name
$$;

revoke execute on function public.place_local_order(text, jsonb, text), public.place_errand(text, text, text),
  public.accept_order(uuid), public.assign_order(uuid, uuid), public.take_errand(uuid), public.courier_advance(uuid),
  public.cancel_order(uuid), public.list_repartidores() from public, anon;
grant execute on function public.place_local_order(text, jsonb, text), public.place_errand(text, text, text),
  public.accept_order(uuid), public.assign_order(uuid, uuid), public.take_errand(uuid), public.courier_advance(uuid),
  public.cancel_order(uuid), public.list_repartidores() to authenticated, service_role;

insert into public.locales (id, name, kind, hours, sort) values
  ('tacos', 'Tacos El Güero', 'Taquería', 'Abre de 6 pm a 12 am', 1),
  ('pan', 'Panadería La Tradicional', 'Pan de Acámbaro', 'Abre de 7 am a 9 pm', 2),
  ('abarrotes', 'Abarrotes Doña Mary', 'Tienda', 'Abre de 8 am a 10 pm', 3),
  ('farmacia', 'Farmacia San Francisco', 'Farmacia', 'Abre de 8 am a 11 pm', 4);
insert into public.products (local_id, name, price, sort) values
  ('tacos', 'Taco al pastor', 18, 1), ('tacos', 'Taco de bistec', 20, 2), ('tacos', 'Gringa', 55, 3),
  ('tacos', 'Quesadilla con carne', 45, 4), ('tacos', 'Agua de horchata', 25, 5),
  ('pan', 'Acambarita', 35, 1), ('pan', 'Pan de leche', 40, 2), ('pan', 'Pan tallado', 45, 3),
  ('pan', 'Concha', 12, 4), ('pan', 'Pan ranchero', 38, 5),
  ('abarrotes', 'Tortillas, 1 kg', 24, 1), ('abarrotes', 'Huevo, 12 piezas', 42, 2), ('abarrotes', 'Leche, 1 litro', 28, 3),
  ('abarrotes', 'Jitomate, 1 kg', 30, 4), ('abarrotes', 'Refresco, 2 litros', 38, 5),
  ('farmacia', 'Paracetamol, 10 tabletas', 22, 1), ('farmacia', 'Suero oral', 26, 2), ('farmacia', 'Curitas, caja', 30, 3),
  ('farmacia', 'Alcohol, 250 ml', 28, 4), ('farmacia', 'Cubrebocas, 10 piezas', 35, 5);