-- A. Hakim Group: login + data backend (final state). No passwords or setup codes are stored in this file.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.app_users(
  id text primary key default substr(md5(random()::text||clock_timestamp()::text),1,12),
  name text not null,
  role text not null default 'staff' check (role in ('admin','staff')),
  on_ boolean not null default true,
  perm jsonb,
  pw_hash text not null,
  rk_hash text,
  fails int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now());
create unique index if not exists app_users_name_uq on public.app_users (lower(name));
create table if not exists public.app_sessions(
  token_hash text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null);
create index if not exists app_sessions_user on public.app_sessions(user_id);
create sequence if not exists public.app_seq;
create table if not exists public.app_docs(
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  deleted boolean not null default false,
  seq bigint not null default nextval('public.app_seq'),
  updated_at timestamptz not null default now(),
  primary key(collection,id));
create index if not exists app_docs_seq on public.app_docs(collection,seq);
create table if not exists public.app_settings(key text primary key, value text not null);
alter table public.app_users enable row level security;
alter table public.app_sessions enable row level security;
alter table public.app_docs enable row level security;
alter table public.app_settings enable row level security;
revoke all on public.app_users, public.app_sessions, public.app_docs, public.app_settings from anon, authenticated;
revoke all on sequence public.app_seq from anon, authenticated;

create or replace function public._sess(p_token text) returns public.app_users language plpgsql security definer set search_path=public,extensions as $$
declare u public.app_users; h text;
begin
  h:=encode(digest(coalesce(p_token,''),'sha256'),'hex');
  select au.* into u from app_sessions s join app_users au on au.id=s.user_id where s.token_hash=h and s.expires_at>now() and au.on_;
  if not found then raise exception 'not_signed_in' using errcode='28000'; end if;
  return u;
end $$;

create or replace function public._juser(u public.app_users) returns jsonb language sql immutable set search_path=public as $$
  select jsonb_build_object('id',u.id,'name',u.name,'role',u.role,'on',u.on_,'perm',case when u.role='admin' then null else u.perm end,'hasKey',u.rk_hash is not null) $$;

create or replace function public._newkey() returns text language plpgsql security definer set search_path=public,extensions as $$
declare a text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea:=gen_random_bytes(16); o text:=''; i int;
begin
  for i in 0..15 loop o:=o||substr(a,(get_byte(b,i)%32)+1,1); if i%4=3 and i<15 then o:=o||'-'; end if; end loop;
  return o;
end $$;

create or replace function public._normkey(k text) returns text language sql immutable as $$ select upper(regexp_replace(coalesce(k,''),'[^A-Za-z0-9]','','g')) $$;

create or replace function public._mktoken(p_uid text) returns text language plpgsql security definer set search_path=public,extensions as $$
declare t text:=encode(gen_random_bytes(32),'hex');
begin
  delete from app_sessions where expires_at<now();
  insert into app_sessions(token_hash,user_id,expires_at) values(encode(digest(t,'sha256'),'hex'),p_uid,now()+interval '30 days');
  return t;
end $$;

create or replace function public.app_state() returns jsonb language sql security definer set search_path=public as $$
  select jsonb_build_object(
    'users',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'role',role,'on',on_) order by created_at,name) from app_users where pw_hash<>'!'),'[]'::jsonb),
    'hasAdmin',exists(select 1 from app_users where role='admin' and pw_hash<>'!'),
    'pendingName',(select name from app_users where role='admin' and pw_hash='!' order by created_at limit 1)) $$;

create or replace function public.app_login(p_uid text,p_pw text) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare u public.app_users;
begin
  select * into u from app_users where id=p_uid;
  if not found or u.pw_hash='!' then return jsonb_build_object('ok',false,'error','wrong_password'); end if;
  if not u.on_ then return jsonb_build_object('ok',false,'error','off'); end if;
  if u.locked_until is not null and u.locked_until>now() then return jsonb_build_object('ok',false,'error','locked'); end if;
  if u.pw_hash<>crypt(coalesce(p_pw,''),u.pw_hash) then
    update app_users set fails=fails+1,locked_until=case when fails+1>=8 then now()+interval '5 minutes' else null end where id=u.id;
    insert into app_docs(collection,id,data) values('audit',substr(md5(random()::text||clock_timestamp()::text),1,20),
      jsonb_build_object('action','loginfail','detail',case when u.fails+1>=8 then 'Wrong password (account locked 5 min)' else 'Wrong password' end,'name',u.name,'ts',(extract(epoch from clock_timestamp())*1000)::bigint,'uid',''));
    return jsonb_build_object('ok',false,'error',case when u.fails+1>=8 then 'locked' else 'wrong_password' end);
  end if;
  update app_users set fails=0,locked_until=null where id=u.id;
  return jsonb_build_object('ok',true,'token',_mktoken(u.id),'user',_juser(u));
end $$;

create or replace function public.app_me(p_token text) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare u public.app_users;
begin
  u:=_sess(p_token);
  update app_sessions set expires_at=now()+interval '30 days' where token_hash=encode(digest(p_token,'sha256'),'hex') and expires_at<now()+interval '29 days';
  return _juser(u);
end $$;

create or replace function public.app_logout(p_token text) returns void language sql security definer set search_path=public,extensions as $$
  delete from app_sessions where token_hash=encode(digest(coalesce(p_token,''),'sha256'),'hex') $$;

create or replace function public.app_users(p_token text) returns jsonb language plpgsql security definer set search_path=public as $$
declare u public.app_users;
begin
  u:=_sess(p_token);
  if u.role<>'admin' then return jsonb_build_array(_juser(u)); end if;
  return coalesce((select jsonb_agg(_juser(x) order by x.created_at) from app_users x),'[]'::jsonb);
end $$;

create or replace function public.app_user_save(p_token text,p jsonb) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare me public.app_users; t public.app_users; nm text; pw text; rl text; key text; isnew boolean:=false;
begin
  me:=_sess(p_token);
  if me.role<>'admin' then raise exception 'admins_only'; end if;
  nm:=btrim(coalesce(p->>'name','')); pw:=coalesce(p->>'password',''); rl:=case when p->>'role'='admin' then 'admin' else 'staff' end;
  if nm='' then raise exception 'name_required'; end if;
  if (p->>'id') is not null and (p->>'id')<>'' then select * into t from app_users where id=p->>'id'; if not found then raise exception 'not_found'; end if;
  else isnew:=true; end if;
  if exists(select 1 from app_users where lower(name)=lower(nm) and (isnew or id<>t.id)) then raise exception 'name_taken'; end if;
  if (isnew or pw<>'') and length(pw)<4 then raise exception 'password_short'; end if;
  if isnew then
    insert into app_users(name,role,on_,perm,pw_hash) values(nm,rl,coalesce((p->>'on')::boolean,true),p->'perm',crypt(pw,gen_salt('bf',10))) returning * into t;
  else
    update app_users set name=nm,role=rl,on_=coalesce((p->>'on')::boolean,true),perm=p->'perm' where id=t.id;
    if pw<>'' then update app_users set pw_hash=crypt(pw,gen_salt('bf',10)),fails=0,locked_until=null where id=t.id; end if;
    select * into t from app_users where id=t.id;
  end if;
  if not exists(select 1 from app_users where role='admin' and on_) then raise exception 'need_admin'; end if;
  if t.role='admin' and t.rk_hash is null then key:=_newkey(); update app_users set rk_hash=crypt(_normkey(key),gen_salt('bf',10)) where id=t.id; select * into t from app_users where id=t.id; end if;
  if not t.on_ then delete from app_sessions where user_id=t.id; end if;
  return jsonb_build_object('user',_juser(t),'key',key);
end $$;

create or replace function public.app_user_delete(p_token text,p_id text) returns void language plpgsql security definer set search_path=public as $$
declare me public.app_users;
begin
  me:=_sess(p_token);
  if me.role<>'admin' then raise exception 'admins_only'; end if;
  if p_id=me.id then raise exception 'cannot_delete_self'; end if;
  delete from app_users where id=p_id;
  if not exists(select 1 from app_users where role='admin' and on_) then raise exception 'need_admin'; end if;
end $$;

create or replace function public.app_newkey(p_token text,p_id text) returns text language plpgsql security definer set search_path=public,extensions as $$
declare me public.app_users; k text;
begin
  me:=_sess(p_token);
  if me.role<>'admin' then raise exception 'admins_only'; end if;
  if not exists(select 1 from app_users where id=p_id and role='admin') then raise exception 'not_found'; end if;
  k:=_newkey(); update app_users set rk_hash=crypt(_normkey(k),gen_salt('bf',10)) where id=p_id; return k;
end $$;

create or replace function public.app_recover(p_uid text,p_key text,p_pw text) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare u public.app_users; k text;
begin
  select * into u from app_users where id=p_uid and role='admin' and on_ and rk_hash is not null;
  if not found then return jsonb_build_object('ok',false,'error','bad_key'); end if;
  if u.locked_until is not null and u.locked_until>now() then return jsonb_build_object('ok',false,'error','locked'); end if;
  if u.rk_hash<>crypt(_normkey(p_key),u.rk_hash) then
    update app_users set fails=fails+1,locked_until=case when fails+1>=8 then now()+interval '5 minutes' else null end where id=u.id;
    return jsonb_build_object('ok',false,'error','bad_key');
  end if;
  if length(coalesce(p_pw,''))<4 then return jsonb_build_object('ok',false,'error','password_short'); end if;
  k:=_newkey();
  update app_users set pw_hash=crypt(p_pw,gen_salt('bf',10)),rk_hash=crypt(_normkey(k),gen_salt('bf',10)),fails=0,locked_until=null where id=u.id;
  delete from app_sessions where user_id=u.id;
  return jsonb_build_object('ok',true,'key',k);
end $$;

create or replace function public.app_setup(p_code text,p_name text,p_pw text) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare c text; u public.app_users; k text; pend public.app_users;
begin
  if exists(select 1 from app_users where role='admin' and pw_hash<>'!') then return jsonb_build_object('ok',false,'error','already_setup'); end if;
  select value into c from app_settings where key='setup_code';
  if c is null or c<>crypt(upper(btrim(coalesce(p_code,''))),c) then return jsonb_build_object('ok',false,'error','bad_code'); end if;
  if length(coalesce(p_pw,''))<4 then return jsonb_build_object('ok',false,'error','password_short'); end if;
  select * into pend from app_users where role='admin' and pw_hash='!' order by created_at limit 1;
  k:=_newkey();
  if found then
    update app_users set pw_hash=crypt(p_pw,gen_salt('bf',10)),rk_hash=crypt(_normkey(k),gen_salt('bf',10)) where id=pend.id returning * into u;
  else
    if btrim(coalesce(p_name,''))='' then return jsonb_build_object('ok',false,'error','name_required'); end if;
    if exists(select 1 from app_users where lower(name)=lower(btrim(p_name))) then return jsonb_build_object('ok',false,'error','name_taken'); end if;
    insert into app_users(name,role,on_,perm,pw_hash,rk_hash) values(btrim(p_name),'admin',true,null,crypt(p_pw,gen_salt('bf',10)),crypt(_normkey(k),gen_salt('bf',10))) returning * into u;
  end if;
  delete from app_settings where key='setup_code';
  return jsonb_build_object('ok',true,'token',_mktoken(u.id),'user',_juser(u),'key',k);
end $$;

create or replace function public._coll_ok(c text) returns boolean language sql immutable as $$ select c in ('config','ent','txns','audit') $$;

create or replace function public.doc_changes(p_token text,p_coll text,p_since bigint default 0,p_limit int default 5000) returns jsonb language plpgsql security definer set search_path=public as $$
declare u public.app_users; r jsonb; m bigint;
begin
  u:=_sess(p_token);
  if not _coll_ok(p_coll) then raise exception 'bad_collection'; end if;
  if p_coll='audit' and u.role<>'admin' then raise exception 'admins_only'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'seq',seq,'deleted',deleted,'data',data) order by seq),'[]'::jsonb),coalesce(max(seq),p_since)
    into r,m from (select * from app_docs where collection=p_coll and seq>p_since and (p_since>0 or not deleted) order by seq limit greatest(1,least(p_limit,5000))) x;
  return jsonb_build_object('rows',r,'max',m);
end $$;

create or replace function public.doc_top(p_token text,p_coll text,p_limit int default 400) returns jsonb language plpgsql security definer set search_path=public as $$
declare u public.app_users;
begin
  u:=_sess(p_token);
  if p_coll<>'audit' or u.role<>'admin' then raise exception 'admins_only'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'data',data)) from (select id,data from app_docs where collection='audit' and not deleted order by (data->>'ts')::numeric desc nulls last limit greatest(1,least(p_limit,1000))) x),'[]'::jsonb);
end $$;

create or replace function public.doc_set(p_token text,p_coll text,p_id text,p_data jsonb) returns void language plpgsql security definer set search_path=public as $$
declare u public.app_users;
begin
  u:=_sess(p_token);
  if not _coll_ok(p_coll) then raise exception 'bad_collection'; end if;
  if coalesce(p_id,'')='' or length(p_id)>200 then raise exception 'bad_id'; end if;
  if pg_column_size(p_data)>1000000 then raise exception 'too_large'; end if;
  if p_coll='audit' and u.role<>'admin' and exists(select 1 from app_docs where collection='audit' and id=p_id) then raise exception 'admins_only'; end if;
  insert into app_docs(collection,id,data,deleted,seq,updated_at) values(p_coll,p_id,coalesce(p_data,'{}'::jsonb),false,nextval('public.app_seq'),now())
  on conflict(collection,id) do update set data=excluded.data,deleted=false,seq=excluded.seq,updated_at=now();
end $$;

create or replace function public.doc_delete(p_token text,p_coll text,p_id text) returns void language plpgsql security definer set search_path=public as $$
declare u public.app_users;
begin
  u:=_sess(p_token);
  if u.role<>'admin' then raise exception 'admins_only'; end if;
  if not _coll_ok(p_coll) then raise exception 'bad_collection'; end if;
  update app_docs set data='{}'::jsonb,deleted=true,seq=nextval('public.app_seq'),updated_at=now() where collection=p_coll and id=p_id;
end $$;

-- only the public RPCs are callable from the browser
revoke all on function public._sess(text),public._juser(public.app_users),public._newkey(),public._normkey(text),public._mktoken(text),public._coll_ok(text) from public,anon,authenticated;
revoke all on function public.app_state(),public.app_login(text,text),public.app_me(text),public.app_logout(text),public.app_users(text),public.app_user_save(text,jsonb),public.app_user_delete(text,text),public.app_newkey(text,text),public.app_recover(text,text,text),public.app_setup(text,text,text),public.doc_changes(text,text,bigint,int),public.doc_top(text,text,int),public.doc_set(text,text,text,jsonb),public.doc_delete(text,text,text) from public;
grant execute on function public.app_state(),public.app_login(text,text),public.app_me(text),public.app_logout(text),public.app_users(text),public.app_user_save(text,jsonb),public.app_user_delete(text,text),public.app_newkey(text,text),public.app_recover(text,text,text),public.app_setup(text,text,text),public.doc_changes(text,text,bigint,int),public.doc_top(text,text,int),public.doc_set(text,text,text,jsonb),public.doc_delete(text,text,text) to anon;
