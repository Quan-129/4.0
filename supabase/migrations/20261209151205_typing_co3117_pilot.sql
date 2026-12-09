-- CO3117 pilot: isolate practice material from original notes and typing progress.
alter table public.typing_materials
 drop constraint typing_materials_course_code_v8_check,
 add constraint typing_materials_course_code_v9_check check (course_code in ('SP1037','SP1007','IM1019','IM1025','CO3117','SP1007_MAP','SP1037_MAP','IM1019_MAP','IM1025_MAP','CO3117_MAP','SP1007_REVIEW','SP1007_PRACTICE','SP1037_PRACTICE','IM1019_PRACTICE','CO3117_PRACTICE')),
 drop constraint typing_materials_mindmap_v6_check,
 add constraint typing_materials_mindmap_v7_check check (case when course_code in ('SP1007_MAP','SP1037_MAP','IM1019_MAP','IM1025_MAP','CO3117_MAP','SP1007_REVIEW','SP1007_PRACTICE','SP1037_PRACTICE','IM1019_PRACTICE','CO3117_PRACTICE') then mindmap is not null and jsonb_typeof(mindmap)='object' and octet_length(mindmap::text)<=200000 else mindmap is null end),
 drop constraint typing_materials_practice_day_check,
 add constraint typing_materials_practice_day_check check ((course_code not in ('SP1007_PRACTICE','SP1037_PRACTICE') or day_no in (6,7,8,9,10)) and (course_code <> 'IM1019_PRACTICE' or day_no in (5,6,7,8,9,10)) and (course_code <> 'CO3117_PRACTICE' or day_no between 1 and 5));
