-- Extend the existing CO3117 private practice key to days 01–10.
alter table public.typing_materials
 drop constraint typing_materials_practice_day_check,
 add constraint typing_materials_practice_day_check check ((course_code not in ('SP1007_PRACTICE','SP1037_PRACTICE') or day_no in (6,7,8,9,10)) and (course_code <> 'IM1019_PRACTICE' or day_no in (5,6,7,8,9,10)) and (course_code <> 'CO3117_PRACTICE' or day_no between 1 and 10));
