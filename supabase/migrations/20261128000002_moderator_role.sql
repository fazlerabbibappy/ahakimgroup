-- Moderator role: everything an admin can do except manage users and access (that stays main-admin only).
alter table public.app_users drop constraint if exists app_users_role_check;
alter table public.app_users add constraint app_users_role_check check (role in ('admin','moderator','staff'));
do $m$
declare f text; d text;
begin
  foreach f in array array['_juser','app_users','app_user_save','doc_changes','doc_top','doc_set','doc_delete'] loop
    select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=f limit 1;
    d:=replace(d,'u.role<>''admin''','u.role not in (''admin'',''moderator'')');
    d:=replace(d,'case when u.role=''admin'' then null','case when u.role in (''admin'',''moderator'') then null');
    d:=replace(d,'case when p->>''role''=''admin'' then ''admin'' else ''staff'' end','case p->>''role'' when ''admin'' then ''admin'' when ''moderator'' then ''moderator'' else ''staff'' end');
    execute d;
  end loop;
end $m$;
