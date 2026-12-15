-- Khảo sát tháng: phần cố định + phần xoay vòng.
-- Cố định (tháng nào cũng hỏi, dùng để tính điểm và so giữa các tháng): 2 câu mỗi nhóm điểm, cộng câu kiểm tra 11.
--   A: 2, 3   S: 4, 5   M: 8, 9   R: 19, 20   T: 21, 22
-- Xoay vòng 3 khối, mỗi câu hỏi lại sau đúng 3 tháng. Mỗi khối có một cặp câu xuôi ngược để dò trả lời bừa.
--   {1, 6, 14, 15}  {7, 10, 18, 23}  {12, 13, 16, 17}
-- Câu 24 (chờ bên nào) và 25 (muốn đổi gì) luôn hỏi. Khảo sát đã tạo trước đây giữ đủ 23 câu.

alter table public.surveys add column items smallint[];
update public.surveys set items = array(select generate_series(1, 23));

create function public.survey_form() returns trigger language plpgsql set search_path = ''
as $$ begin
  new.items := coalesce(new.items, '{2,3,4,5,8,9,11,19,20,21,22}'::smallint[] || case (extract(year from new.month) * 12 + extract(month from new.month))::int % 3
    when 0 then '{1,6,14,15}'::smallint[] when 1 then '{7,10,18,23}'::smallint[] else '{12,13,16,17}'::smallint[] end);
  return new;
end $$;
create trigger survey_form before insert on public.surveys for each row execute function public.survey_form();
alter table public.surveys alter column items set not null;
revoke all on function public.survey_form() from public, anon, authenticated;

-- Câu không có trong phiếu tháng này để trống (null).
create or replace function public.submit_survey(p_survey uuid, p_scores smallint[], p_waiting text, p_wish text default null, p_to_kaizen boolean default false)
returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); s public.surveys; begin
  select * into s from public.surveys where id = p_survey;
  if s.id is null or public.today() not between s.month and s.closes_on then raise exception 'Khảo sát không mở'; end if;
  if cardinality(p_scores) is distinct from 23 or exists (select 1 from generate_series(1, 23) i where (p_scores[i] is null) = (i = any (s.items)) or p_scores[i] not between 1 and 5)
    then raise exception 'Phiếu thiếu câu trả lời'; end if;
  if p_scores[11] <> 4 or (select count(distinct x) from unnest(p_scores) x) = 1 then raise exception 'Phiếu trả lời bừa'; end if;
  insert into public.survey_receipts values (p_survey, me.id);       -- trùng khóa: đã nộp rồi
  p_wish := nullif(trim(p_wish), '');
  insert into public.survey_answers (survey_id, scores, waiting, wish) values (p_survey, p_scores, p_waiting, case when p_to_kaizen then null else p_wish end);
  if p_to_kaizen and p_wish is not null then insert into public.ideas (title) values (p_wish); end if;
end $$;

-- Điểm nhóm chỉ lấy câu cố định. split: số người không đồng ý (điểm dưới 3) và đồng ý (trên 3), sau khi đảo câu ngược.
create or replace function public.survey_results(p_survey uuid) returns jsonb language plpgsql stable security definer set search_path = ''
as $$ declare n int; res jsonb; begin
  if not public.is_member() then raise exception 'Tài khoản chưa được bật' using errcode = '42501'; end if;
  if not exists (select 1 from public.surveys where id = p_survey and public.today() >= results_on) then return jsonb_build_object('ready', false); end if;
  select count(*) into n from public.survey_answers where survey_id = p_survey;
  if n < 5 then return jsonb_build_object('ready', false, 'too_few', true); end if;
  with item as (
    select i, avg(case when i in (12, 13, 15, 21, 22, 23) then 6 - a.scores[i] else a.scores[i] end) as x
    from public.survey_answers a, generate_series(1, 23) i where a.survey_id = p_survey and i not in (11, 14, 18) and a.scores[i] is not null group by i),
  dim(code, items) as (values ('A', array[2, 3]), ('S', array[4, 5]), ('M', array[8, 9]), ('R', array[19, 20]), ('T', array[21, 22])),
  per as (select d.code, a.id, avg(case when i in (21, 22) then 6 - a.scores[i] else a.scores[i] end) v
    from public.survey_answers a, dim d, unnest(d.items) i where a.survey_id = p_survey group by d.code, a.id),
  tot as (select code, round(avg(v), 1) x, count(*) filter (where v < 3) lo, count(*) filter (where v > 3) hi from per group by code)
  select jsonb_build_object('ready', true, 'answered', n, 'people', (select count(*) from public.people where active),
    'dims', (select jsonb_object_agg(code, x) from tot),
    'split', (select jsonb_object_agg(code, jsonb_build_array(lo, hi)) from tot),
    'items', (select jsonb_object_agg(i, round(x, 1)) from item),
    'waiting', (select jsonb_object_agg(waiting, c) from (select waiting, count(*) c from public.survey_answers where survey_id = p_survey group by waiting) w),
    'wishes', (select coalesce(jsonb_agg(wish order by random()), '[]') from public.survey_answers where survey_id = p_survey and wish is not null)) into res;
  return res;
end $$;
