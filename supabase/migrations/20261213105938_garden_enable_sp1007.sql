-- Extend existing owner-isolated Garden events to the SP1007 curriculum. No row changes or RLS changes.
alter table public.garden_events drop constraint garden_events_leaf_id_check, add constraint garden_events_leaf_id_check check (leaf_id ~ '^(SP1037|SP1007):[1-9][0-9]{0,5}:[0-5]$');
