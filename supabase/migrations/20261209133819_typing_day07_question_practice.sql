-- Extend the existing private practice material to SP1007 day 07.
alter table public.typing_materials
  drop constraint typing_materials_practice_day_check,
  add constraint typing_materials_practice_day_check
    check (course_code <> 'SP1007_PRACTICE' or day_no in (6,7));
