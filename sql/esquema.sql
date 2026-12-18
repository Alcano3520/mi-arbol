-- =====================================================================
-- Mi Árbol · Esquema completo de Supabase (Postgres)
-- Exportado el 2026-12-18 desde el proyecto de producción.
-- Para recrear en un proyecto nuevo: pega todo en Supabase → SQL Editor → Run.
-- Requiere la extensión pgcrypto en el esquema "extensions" (viene activa en Supabase).
-- =====================================================================

create schema if not exists arbol;
revoke all on schema arbol from public, anon, authenticated;

create table if not exists arbol.trees(
  id text primary key,
  owner_name text not null check (char_length(owner_name) between 1 and 40),
  code_hash text not null,
  occasion text not null default 'navidad' check (occasion in ('navidad','anioviejo','capsula','cumple')),
  color text not null default 'rosa' check (color in ('rosa','verde','azul','dorado','rojo','morado','blanco','negro','turquesa','plata','menta','coral')),
  model text not null default 'clasico' check (model ~ '^[a-z0-9]{2,12}$'),
  deco text not null default 'bolas' check (deco ~ '^[a-z0-9]{2,12}$'),
  open_at timestamptz not null,
  premium boolean not null default false,
  premium_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists arbol.gifts(
  id uuid primary key default gen_random_uuid(),
  tree_id text not null references arbol.trees(id) on delete cascade,
  from_name text not null check (char_length(from_name) between 1 and 40),
  message text not null check (char_length(message) between 1 and 500),
  wrap text not null default 'rojo' check (wrap in ('rojo','azul','dorado','verde','morado','rosa','plata','negro','turquesa','naranja')),
  shape text not null default 'caja' check (shape in ('caja','alta','cubo','plana')),
  created_at timestamptz not null default now()
);
create index if not exists gifts_tree_id_idx on arbol.gifts(tree_id);

create table if not exists arbol.hits(
  ip text not null, action text not null, tree_id text, ok boolean not null default true, at timestamptz not null default now()
);
create index if not exists hits_ip_idx on arbol.hits(ip, action, at);
create index if not exists hits_tree_idx on arbol.hits(tree_id, action, at);

alter table arbol.trees enable row level security;
alter table arbol.gifts enable row level security;
alter table arbol.hits  enable row level security;

-- ===================== FUNCIONES =====================
CREATE OR REPLACE FUNCTION arbol.activar_premium(p_id text)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  update arbol.trees set premium = true, premium_at = now() where id = lower(p_id);
  if not found then return 'No existe el árbol ' || p_id; end if;
  return 'Premium activado para ' || p_id;
end $function$
;

CREATE OR REPLACE FUNCTION arbol.allowed(p_occ text, p_kind text, p_val text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select p_val = any (case p_occ||':'||p_kind
    when 'navidad:model'   then array['clasico','nevado','anillos','espiral','pino','lowpoly']
    when 'navidad:deco'    then array['bolas','luces','estrellas','dulces']
    when 'anioviejo:model' then array['sombrero','gorra','peluca','corona']
    when 'anioviejo:deco'  then array['feliz','bravo','picaro','asustado']
    when 'capsula:model'   then array['capsula','cofre','botella','reloj']
    when 'capsula:deco'    then array['estrellas','confeti','luces']
    when 'cumple:model'    then array['p1','p2','p3','cupcake']
    when 'cumple:deco'     then array['velas','chispas','fresas','corazones']
    else array[]::text[] end);
$function$
;

CREATE OR REPLACE FUNCTION arbol.clean_text(p text, p_max integer)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare v text := trim(regexp_replace(coalesce(p,''), '[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u200B-\u200F\u202A-\u202E\u2066-\u2069]', '', 'g'));
begin
  if char_length(v) < 1 or char_length(v) > p_max then raise exception 'Texto vacío o demasiado largo'; end if;
  if v ~* '(https?://|www\.|\m[a-z0-9-]+\.(com|net|org|xyz|link|ly|io|app|me|site|top|info|ru|cn|ec)\M)' then
    raise exception 'No se permiten links en los mensajes';
  end if;
  return v;
end $function$
;

CREATE OR REPLACE FUNCTION arbol.client_ip()
 RETURNS text
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select coalesce(
    nullif(split_part(coalesce((current_setting('request.headers', true)::json)->>'x-forwarded-for',''),',',1),''),
    (current_setting('request.headers', true)::json)->>'cf-connecting-ip',
    'desconocida');
$function$
;

CREATE OR REPLACE FUNCTION arbol.limit_ip(p_action text, p_max integer, p_window interval, p_only_fail boolean DEFAULT false)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v_ip text := arbol.client_ip();
begin
  if (select count(*) from arbol.hits where ip=v_ip and action=p_action and at > now()-p_window and (not p_only_fail or not ok)) >= p_max then
    raise exception 'Demasiados intentos. Espera un rato y vuelve a intentar.';
  end if;
  if random() < 0.02 then delete from arbol.hits where at < now()-interval '2 days'; end if;
  return v_ip;
end $function$
;

CREATE OR REPLACE FUNCTION arbol.open_for(p_occ text, p_date date)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare tz constant text := 'America/Guayaquil'; y int := extract(year from (now() at time zone tz))::int; v timestamptz;
begin
  if p_occ = 'navidad' then
    v := make_timestamptz(y,12,25,0,0,0,tz); if v <= now() then v := make_timestamptz(y+1,12,25,0,0,0,tz); end if;
  elsif p_occ = 'anioviejo' then
    v := make_timestamptz(y+1,1,1,0,0,0,tz);
  elsif p_occ = 'capsula' then
    v := make_timestamptz(y+1,1,1,0,0,0,tz); if v < now() + interval '6 months' then v := make_timestamptz(y+2,1,1,0,0,0,tz); end if;
  elsif p_occ = 'cumple' then
    if p_date is null then raise exception 'Elige la fecha del cumpleaños'; end if;
    v := make_timestamptz(extract(year from p_date)::int, extract(month from p_date)::int, extract(day from p_date)::int,0,0,0,tz);
    if v <= now() + interval '1 hour' or v > now() + interval '367 days' then raise exception 'La fecha debe estar dentro del próximo año'; end if;
  else raise exception 'Ocasión inválida'; end if;
  return v;
end $function$
;

CREATE OR REPLACE FUNCTION arbol.premium_model(p_occ text, p_val text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select (p_occ||':'||p_val) = any (array['navidad:cristal','anioviejo:charro','capsula:cohete','cumple:p5']);
$function$
;

CREATE OR REPLACE FUNCTION public.arbol_add_gift(p_tree text, p_from text, p_message text, p_wrap text, p_shape text, p_hp text DEFAULT ''::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_tree text := lower(left(coalesce(p_tree,''),12)); v_ip text; t arbol.trees;
begin
  if coalesce(p_hp,'') <> '' then raise exception 'Solicitud inválida'; end if;
  select * into t from arbol.trees where id=v_tree;
  if t.id is null then raise exception 'Árbol no existe'; end if;
  if now() >= t.open_at then raise exception 'Este árbol ya se abrió'; end if;
  v_ip := arbol.limit_ip('gift', 20, interval '1 hour');
  if (select count(*) from arbol.hits where ip=v_ip and action='gift' and tree_id=v_tree and at > now()-interval '1 day') >= 5 then
    raise exception 'Ya dejaste varios mensajes aquí';
  end if;
  if (select count(*) from arbol.gifts where tree_id=v_tree) >= (case when t.premium then 1000 else 200 end) then raise exception 'Ya está lleno'; end if;
  if (select count(*) from arbol.gifts where tree_id=v_tree and created_at > now()-interval '1 minute') >= 10 then raise exception 'Muchos mensajes seguidos, espera un minuto'; end if;
  insert into arbol.gifts(tree_id,from_name,message,wrap,shape) values (v_tree, arbol.clean_text(p_from,40), arbol.clean_text(p_message,500), p_wrap, p_shape);
  insert into arbol.hits(ip,action,tree_id) values (v_ip,'gift',v_tree);
  return json_build_object('ok',true);
end $function$
;

CREATE OR REPLACE FUNCTION public.arbol_create_tree(p_name text, p_occasion text, p_color text, p_model text, p_deco text, p_date date DEFAULT NULL::date, p_hp text DEFAULT ''::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_id text; v_code text; v_ip text; v_name text;
  alpha constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  calpha constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  b bytea;
begin
  if coalesce(p_hp,'') <> '' then raise exception 'Solicitud inválida'; end if;
  if not arbol.allowed(p_occasion,'model',p_model) or not arbol.allowed(p_occasion,'deco',p_deco) then raise exception 'Opciones inválidas'; end if;
  if p_color not in ('rosa','verde','azul','dorado','rojo','morado','blanco','negro','turquesa','plata','menta','coral') then raise exception 'Color inválido'; end if;
  v_ip := arbol.limit_ip('create', 5, interval '1 hour');
  if (select count(*) from arbol.trees where created_at > now()-interval '1 minute') > 60 then raise exception 'Mucho tráfico, intenta en un minuto'; end if;
  v_name := arbol.clean_text(p_name, 40);
  loop
    b := extensions.gen_random_bytes(7); v_id := '';
    for i in 0..6 loop v_id := v_id || substr(alpha, 1 + get_byte(b,i) % length(alpha), 1); end loop;
    exit when not exists(select 1 from arbol.trees where id=v_id);
  end loop;
  b := extensions.gen_random_bytes(10); v_code := '';
  for i in 0..9 loop v_code := v_code || substr(calpha, 1 + get_byte(b,i) % length(calpha), 1); end loop;
  insert into arbol.trees(id,owner_name,code_hash,occasion,color,model,deco,open_at)
  values (v_id, v_name, encode(extensions.digest(v_id||':'||v_code,'sha256'),'hex'), p_occasion, p_color, p_model, p_deco, arbol.open_for(p_occasion, p_date));
  insert into arbol.hits(ip,action,tree_id) values (v_ip,'create',v_id);
  return json_build_object('id',v_id,'code',v_code);
end $function$
;

CREATE OR REPLACE FUNCTION public.arbol_get_tree(p_id text)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select json_build_object(
    'id',t.id,'name',t.owner_name,'occasion',t.occasion,'color',t.color,'model',t.model,'deco',t.deco,'premium',t.premium,'open_at',t.open_at,'now',now(),
    'gifts',coalesce((select json_agg(json_build_object('wrap',g.wrap,'shape',g.shape) order by g.created_at) from arbol.gifts g where g.tree_id=t.id),'[]'::json))
  from arbol.trees t where t.id=lower(left(coalesce(p_id,''),12));
$function$
;

CREATE OR REPLACE FUNCTION public.arbol_open(p_id text, p_code text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_id text := lower(left(coalesce(p_id,''),12)); t arbol.trees; v_ip text;
begin
  v_ip := arbol.limit_ip('open', 10, interval '1 hour', true);
  if (select count(*) from arbol.hits where tree_id=v_id and action='open' and not ok and at > now()-interval '1 hour') >= 20 then
    return json_build_object('error','Árbol bloqueado temporalmente por muchos intentos');
  end if;
  select * into t from arbol.trees where id=v_id;
  if t.id is null or t.code_hash <> encode(extensions.digest(v_id||':'||upper(trim(coalesce(p_code,''))),'sha256'),'hex') then
    insert into arbol.hits(ip,action,tree_id,ok) values (v_ip,'open',v_id,false);
    return json_build_object('error','Código incorrecto');
  end if;
  if now() < t.open_at then
    return json_build_object('owner',true,'locked',true,'count',(select count(*) from arbol.gifts where tree_id=t.id));
  end if;
  return json_build_object('owner',true,'locked',false,'gifts',
    coalesce((select json_agg(json_build_object('from',g.from_name,'message',g.message,'wrap',g.wrap) order by g.created_at) from arbol.gifts g where g.tree_id=t.id),'[]'::json));
end $function$
;

CREATE OR REPLACE FUNCTION public.arbol_update_style(p_id text, p_code text, p_color text, p_model text, p_deco text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_id text := lower(left(coalesce(p_id,''),12)); t arbol.trees; v_ip text;
begin
  v_ip := arbol.limit_ip('open', 10, interval '1 hour', true);
  select * into t from arbol.trees where id=v_id;
  if t.id is null or t.code_hash <> encode(extensions.digest(v_id||':'||upper(trim(coalesce(p_code,''))),'sha256'),'hex') then
    insert into arbol.hits(ip,action,tree_id,ok) values (v_ip,'open',v_id,false);
    return json_build_object('error','Código incorrecto');
  end if;
  if not (arbol.allowed(t.occasion,'model',p_model) or (arbol.premium_model(t.occasion,p_model) and t.premium)) then
    return json_build_object('error', case when arbol.premium_model(t.occasion,p_model) then 'Ese modelo es Premium' else 'Modelo inválido' end);
  end if;
  if not arbol.allowed(t.occasion,'deco',p_deco) then return json_build_object('error','Decoración inválida'); end if;
  if p_color not in ('rosa','verde','azul','dorado','rojo','morado','blanco','negro','turquesa','plata','menta','coral') then return json_build_object('error','Color inválido'); end if;
  update arbol.trees set color=p_color, model=p_model, deco=p_deco where id=v_id;
  return json_build_object('ok',true);
end $function$
;

-- ===================== PERMISOS =====================
-- Internas: nadie del público puede llamarlas
revoke all on function arbol.client_ip(), arbol.limit_ip(text,int,interval,boolean), arbol.clean_text(text,int),
  arbol.allowed(text,text,text), arbol.open_for(text,date), arbol.premium_model(text,text), arbol.activar_premium(text)
  from public, anon, authenticated;
-- Públicas (las usa la página)
revoke all on function public.arbol_create_tree(text,text,text,text,text,date,text), public.arbol_get_tree(text),
  public.arbol_add_gift(text,text,text,text,text,text), public.arbol_open(text,text),
  public.arbol_update_style(text,text,text,text,text) from public;
grant execute on function public.arbol_create_tree(text,text,text,text,text,date,text), public.arbol_get_tree(text),
  public.arbol_add_gift(text,text,text,text,text,text), public.arbol_open(text,text),
  public.arbol_update_style(text,text,text,text,text) to anon;

-- ===================== ADMIN =====================
-- Activar premium de un árbol (pegar en SQL Editor):
--   select arbol.activar_premium('codigo_del_arbol');
