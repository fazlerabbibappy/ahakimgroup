-- Activity log (audit collection) can be read by the admin only (moderators no longer).
create or replace function public.doc_changes(p_token text, p_coll text, p_since bigint default 0, p_limit integer default 5000)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u public.app_users; r jsonb; m bigint;
begin
  u:=_sess(p_token);
  if not _coll_ok(p_coll) then raise exception 'bad_collection'; end if;
  if p_coll='audit' and u.role<>'admin' then raise exception 'admins_only'; end if;
  if p_coll='vault' and not (u.role='admin' or (u.role='ceo' and coalesce(u.perm->>'dumpView','')<>'' and (u.perm->>'dumpView') not in ('0','false'))) then raise exception 'vault_denied'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'seq',seq,'deleted',deleted,'data',data) order by seq),'[]'::jsonb),coalesce(max(seq),p_since)
    into r,m from (select * from app_docs where collection=p_coll and seq>p_since and (p_since>0 or not deleted) order by seq limit greatest(1,least(p_limit,5000))) x;
  return jsonb_build_object('rows',r,'max',m);
end $$;
