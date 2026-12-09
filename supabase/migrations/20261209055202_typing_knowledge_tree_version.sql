alter table public.typing_materials add column mindmap jsonb;
alter table public.typing_materials add constraint typing_materials_course_code_v3_check check(course_code in ('SP1037','SP1007','IM1019','IM1025','CO3117','SP1007_MAP'));
alter table public.typing_materials add constraint typing_materials_mindmap_check check(case when course_code='SP1007_MAP' then mindmap is not null and jsonb_typeof(mindmap)='object' and octet_length(mindmap::text)<=200000 else mindmap is null end);
alter table public.typing_materials drop constraint typing_materials_course_code_v2_check;