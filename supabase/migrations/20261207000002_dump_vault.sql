-- Dump vault: fixed-deposit details live in collection 'vault'. Only an admin may write it;
-- only an admin, or an owner (ceo) with perm.dumpView, may read it.
create or replace function public._coll_ok(c text) returns boolean language sql immutable as $$ select c in ('config','ent','txns','audit','props','vault') $$;

create or replace function public.doc_changes(p_token text, p_coll text, p_since bigint default 0, p_limit integer default 5000)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u public.app_users; r jsonb; m bigint;
begin
  u:=_sess(p_token);
  if not _coll_ok(p_coll) then raise exception 'bad_collection'; end if;
  if p_coll='audit' and u.role not in ('admin','moderator') then raise exception 'admins_only'; end if;
  if p_coll='vault' and not (u.role='admin' or (u.role='ceo' and coalesce(u.perm->>'dumpView','')<>'' and (u.perm->>'dumpView') not in ('0','false'))) then raise exception 'vault_denied'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'seq',seq,'deleted',deleted,'data',data) order by seq),'[]'::jsonb),coalesce(max(seq),p_since)
    into r,m from (select * from app_docs where collection=p_coll and seq>p_since and (p_since>0 or not deleted) order by seq limit greatest(1,least(p_limit,5000))) x;
  return jsonb_build_object('rows',r,'max',m);
end $$;

create or replace function public.doc_set(p_token text, p_coll text, p_id text, p_data jsonb)
returns void language plpgsql security definer set search_path to 'public' as $$
declare u public.app_users;
begin
  u:=_sess(p_token); if u.role='rep' and p_coll not in ('props','audit') then raise exception 'view_only'; end if; if u.role='ceo' and p_coll<>'audit' then raise exception 'view_only'; end if;
  if not _coll_ok(p_coll) then raise exception 'bad_collection'; end if;
  if p_coll='vault' and u.role<>'admin' then raise exception 'vault_denied'; end if;
  if coalesce(p_id,'')='' or length(p_id)>200 then raise exception 'bad_id'; end if;
  if pg_column_size(p_data)>1000000 then raise exception 'too_large'; end if;
  if p_coll='audit' and u.role not in ('admin','moderator') and exists(select 1 from app_docs where collection='audit' and id=p_id) then raise exception 'admins_only'; end if;
  insert into app_docs(collection,id,data,deleted,seq,updated_at) values(p_coll,p_id,coalesce(p_data,'{}'::jsonb),false,nextval('public.app_seq'),now())
  on conflict(collection,id) do update set data=excluded.data,deleted=false,seq=excluded.seq,updated_at=now();
end $$;
