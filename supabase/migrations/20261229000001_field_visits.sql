-- Field visits (party visit roster, outcomes, payment commitments): new collection 'visits'.
-- Sales reps / collectors may write 'visits' (like 'props'); only admin/moderator may delete.
create or replace function public._coll_ok(c text) returns boolean language sql immutable set search_path to 'public' as $$ select c in ('config','ent','txns','audit','props','vault','visits') $$;
-- doc_set: reps may write props, audit and visits (see live function; only the rep rule changed).
