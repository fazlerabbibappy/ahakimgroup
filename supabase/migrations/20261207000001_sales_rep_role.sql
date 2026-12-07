-- Sales representative role: can only send sales-order / payment proposals (collection 'props'); Head Office approves them.
alter table public.app_users drop constraint if exists app_users_role_check;
alter table public.app_users add constraint app_users_role_check check (role in ('admin','moderator','ceo','rep','staff'));
create or replace function public._coll_ok(c text) returns boolean language sql immutable as $$ select c in ('config','ent','txns','audit','props') $$;
do $m$
declare f text; d text;
begin
  foreach f in array array['app_user_save','doc_set','doc_delete'] loop
    select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=f limit 1;
    d:=replace(d,'when ''ceo'' then ''ceo'' else ''staff'' end','when ''ceo'' then ''ceo'' when ''rep'' then ''rep'' else ''staff'' end');
    if f='doc_set' then d:=replace(d,'u:=_sess(p_token);','u:=_sess(p_token); if u.role=''rep'' and p_coll not in (''props'',''audit'') then raise exception ''view_only''; end if;'); end if;
    if f='doc_delete' then d:=replace(d,'u:=_sess(p_token);','u:=_sess(p_token); if u.role=''rep'' then raise exception ''view_only''; end if;'); end if;
    execute d;
  end loop;
end $m$;
