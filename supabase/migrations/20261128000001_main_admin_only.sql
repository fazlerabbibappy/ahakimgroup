-- Only the main admin (earliest-created admin) may create, change or delete users and make recovery keys.
create or replace function public._mainid() returns text language sql stable security definer set search_path=public as $$ select id from app_users where role='admin' order by created_at, id limit 1 $$;
revoke all on function public._mainid() from public, anon, authenticated;

create or replace function public.app_user_save(p_token text,p jsonb) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare me public.app_users; t public.app_users; nm text; pw text; rl text; key text; isnew boolean:=false;
begin
  me:=_sess(p_token);
  if me.role<>'admin' or me.id<>_mainid() then raise exception 'main_admin_only'; end if;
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
  if me.role<>'admin' or me.id<>_mainid() then raise exception 'main_admin_only'; end if;
  if p_id=me.id then raise exception 'cannot_delete_self'; end if;
  delete from app_users where id=p_id;
  if not exists(select 1 from app_users where role='admin' and on_) then raise exception 'need_admin'; end if;
end $$;

create or replace function public.app_newkey(p_token text,p_id text) returns text language plpgsql security definer set search_path=public,extensions as $$
declare me public.app_users; k text;
begin
  me:=_sess(p_token);
  if me.role<>'admin' or me.id<>_mainid() then raise exception 'main_admin_only'; end if;
  if not exists(select 1 from app_users where id=p_id and role='admin') then raise exception 'not_found'; end if;
  k:=_newkey(); update app_users set rk_hash=crypt(_normkey(k),gen_salt('bf',10)) where id=p_id; return k;
end $$;
