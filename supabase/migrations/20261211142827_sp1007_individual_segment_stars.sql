alter table public.sp1007_shadowing_events
 drop constraint sp1007_shadowing_events_kind_check,
 drop constraint sp1007_shadowing_events_check,
 add constraint sp1007_shadowing_events_kind_check check(kind in ('segment','star','self_report','segment_star')),
 add constraint sp1007_shadowing_events_check check((kind='segment' and value between 0 and 5) or (kind='star' and value in (0,1)) or (kind='self_report' and value=1) or (kind='segment_star' and value between 0 and 11));