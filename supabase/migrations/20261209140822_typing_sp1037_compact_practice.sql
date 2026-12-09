-- Extend account-private compact practice to Tư tưởng Hồ Chí Minh (SP1037).
alter table public.typing_materials
 drop constraint typing_materials_course_code_v6_check,
 add constraint typing_materials_course_code_v7_check check (course_code in ('SP1037','SP1007','IM1019','IM1025','CO3117','SP1007_MAP','SP1037_MAP','IM1019_MAP','IM1025_MAP','CO3117_MAP','SP1007_REVIEW','SP1007_PRACTICE','SP1037_PRACTICE')),
 drop constraint typing_materials_mindmap_v4_check,
 add constraint typing_materials_mindmap_v5_check check (case when course_code in ('SP1007_MAP','SP1037_MAP','IM1019_MAP','IM1025_MAP','CO3117_MAP','SP1007_REVIEW','SP1007_PRACTICE','SP1037_PRACTICE') then mindmap is not null and jsonb_typeof(mindmap)='object' and octet_length(mindmap::text)<=200000 else mindmap is null end),
 drop constraint typing_materials_practice_day_check,
 add constraint typing_materials_practice_day_check check (course_code not in ('SP1007_PRACTICE','SP1037_PRACTICE') or day_no in (6,7,8,9,10));
