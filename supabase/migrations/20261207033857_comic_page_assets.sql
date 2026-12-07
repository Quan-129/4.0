alter table public.assets drop constraint assets_kind_check;
alter table public.assets add constraint assets_kind_check check(kind in ('original_pdf','pdf_chunk','quiz_bundle','exam_bundle','comic_page'));
