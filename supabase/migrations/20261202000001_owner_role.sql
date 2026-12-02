-- Owner / CEO role: can read and print everything, can never write entries or settings (audit log lines still allowed).
alter table public.app_users drop constraint if exists app_users_role_check;
alter table public.app_users add constraint app_users_role_check check (role in ('admin','moderator','ceo','staff'));
do $m$
declare f text; d text;
begin
  foreach f in array array['app_user_save','doc_set','doc_delete'] loop
    select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=f limit 1;
    d:=replace(d,'case p->>''role'' when ''admin'' then ''admin'' when ''moderator'' then ''moderator'' else ''staff'' end','case p->>''role'' when ''admin'' then ''admin'' when ''moderator'' then ''moderator'' when ''ceo'' then ''ceo'' else ''staff'' end');
    if f='doc_set' then d:=replace(d,'u:=_sess(p_token);','u:=_sess(p_token); if u.role=''ceo'' and p_coll<>''audit'' then raise exception ''view_only''; end if;'); end if;
    if f='doc_delete' then d:=replace(d,'u:=_sess(p_token);','u:=_sess(p_token); if u.role=''ceo'' then raise exception ''view_only''; end if;'); end if;
    execute d;
  end loop;
end $m$;
