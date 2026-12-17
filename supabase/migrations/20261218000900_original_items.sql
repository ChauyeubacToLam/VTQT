-- Bộ câu hỏi theo thang gốc, điểm từng người cho admin, tên người gửi đề xuất.
--
-- Bộ câu mới (form 2), số câu 1 tới 29, dịch sát câu gốc, không sửa ý:
--   A  1-3    WDQ Decision-Making Autonomy (Morgeson và Humphrey, 2006), đủ 3 câu
--   S  4-7    WDQ Skill Variety, đủ 4 câu
--   M  8-10   WDQ Feedback From Others, đủ 3 câu
--   11        câu kiểm tra chú ý (Ward và Meade, 2023), phải chọn 4
--   R  12-17  WDQ Social Support, đủ 6 câu
--   18, 19    Matthews và cộng sự (2022): Resources, Unnecessary illegitimate tasks (-)
--   20-26     Edmondson (1999) an toàn tâm lý, đủ 7 câu; 20, 22, 24 tính ngược. Hỏi tháng 3, 6, 9, 12
--   T  27, 28 Matthews: Quantitative workload (-), Role conflict (-), thang mức thường xuyên
--   29        Matthews: Work frustration (-), thang mức thường xuyên
--   30, 31    chờ bộ phận nào, muốn đổi gì (không nằm trong mảng điểm)
-- Khảo sát gắn tên người nộp: admin xem điểm 5 nhóm của từng người. Đồng nghiệp chỉ xem số gộp từ 5 phiếu.
-- Khảo sát cũ (form 1, 23 câu) giữ nguyên dữ liệu nhưng không còn tính kết quả.

alter table public.surveys add column form smallint not null default 1;
alter table public.survey_answers add column person_id uuid references public.people (id) on delete set null;
create unique index survey_answers_one on public.survey_answers (survey_id, person_id);
alter table public.settings add column idea_names boolean not null default false;   -- nhân viên có thấy tên người gửi đề xuất không

create function public.survey_items(p_month date) returns smallint[] language sql immutable set search_path = ''
as $$ select array(select g from generate_series(1, 29) g where g not between 20 and 26 or extract(month from p_month)::int % 3 = 0)::smallint[] $$;

create or replace function public.survey_form() returns trigger language plpgsql set search_path = ''
as $$ begin new.form := 2; new.items := coalesce(new.items, public.survey_items(new.month)); return new; end $$;

-- Khảo sát chưa ai nộp thì chuyển sang bộ mới.
update public.surveys s set form = 2, items = public.survey_items(s.month)
where not exists (select 1 from public.survey_receipts r where r.survey_id = s.id);

-- Điểm một câu sau khi đảo câu ngược; điểm một nhóm là trung bình các câu của nhóm.
create function public.sv_item(p smallint[], i int) returns numeric language sql immutable set search_path = ''
as $$ select (case when i in (19, 20, 22, 24, 27, 28, 29) then 6 - p[i] else p[i] end)::numeric $$;
create function public.sv_dim(p smallint[], d text) returns numeric language sql immutable set search_path = ''
as $$ select round(avg(public.sv_item(p, i)), 2) from unnest(case d when 'A' then '{1,2,3}'::int[] when 'S' then '{4,5,6,7}'::int[] when 'M' then '{8,9,10}'::int[]
  when 'R' then '{12,13,14,15,16,17}'::int[] when 'T' then '{27,28}'::int[] end) i $$;

create or replace function public.submit_survey(p_survey uuid, p_scores smallint[], p_waiting text, p_wish text default null, p_to_kaizen boolean default false)
returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); s public.surveys; begin
  select * into s from public.surveys where id = p_survey;
  if s.id is null or public.today() not between s.month and s.closes_on then raise exception 'Khảo sát không mở'; end if;
  if s.form <> 2 then raise exception 'Khảo sát này dùng bộ câu cũ'; end if;
  if cardinality(p_scores) is distinct from 29 or exists (select 1 from generate_series(1, 29) i where (p_scores[i] is null) = (i = any (s.items)) or p_scores[i] not between 1 and 5)
    then raise exception 'Phiếu thiếu câu trả lời'; end if;
  if p_scores[11] <> 4 or (select count(distinct x) from unnest(p_scores) x) = 1 then raise exception 'Phiếu trả lời bừa'; end if;
  insert into public.survey_receipts values (p_survey, me.id);       -- trùng khóa: đã nộp rồi
  p_wish := nullif(trim(p_wish), '');
  insert into public.survey_answers (survey_id, person_id, scores, waiting, wish) values (p_survey, me.id, p_scores, p_waiting, case when p_to_kaizen then null else p_wish end);
  if p_to_kaizen and p_wish is not null then insert into public.ideas (title, author_id) values (p_wish, me.id); end if;
end $$;

-- Số gộp cả Phòng, từ 5 phiếu. split: số người dưới 3 và trên 3 điểm.
create or replace function public.survey_results(p_survey uuid) returns jsonb language plpgsql stable security definer set search_path = ''
as $$ declare n int; res jsonb; begin
  if not public.is_member() then raise exception 'Tài khoản chưa được bật' using errcode = '42501'; end if;
  if not exists (select 1 from public.surveys where id = p_survey and form = 2 and public.today() >= results_on) then return jsonb_build_object('ready', false); end if;
  select count(*) into n from public.survey_answers where survey_id = p_survey;
  if n < 5 then return jsonb_build_object('ready', false, 'too_few', true); end if;
  with per as (select d, public.sv_dim(a.scores, d) v from public.survey_answers a, unnest('{A,S,M,R,T}'::text[]) d where a.survey_id = p_survey),
  tot as (select d, round(avg(v), 1) x, count(*) filter (where v < 3) lo, count(*) filter (where v > 3) hi from per group by d),
  item as (select i, avg(public.sv_item(a.scores, i)) x from public.survey_answers a, generate_series(1, 29) i where a.survey_id = p_survey and i <> 11 and a.scores[i] is not null group by i)
  select jsonb_build_object('ready', true, 'answered', n, 'people', (select count(*) from public.people where active),
    'dims', (select jsonb_object_agg(d, x) from tot),
    'split', (select jsonb_object_agg(d, jsonb_build_array(lo, hi)) from tot),
    'items', (select jsonb_object_agg(i, round(x, 1)) from item),
    'waiting', (select jsonb_object_agg(waiting, c) from (select waiting, count(*) c from public.survey_answers where survey_id = p_survey group by waiting) w),
    'wishes', (select coalesce(jsonb_agg(wish order by random()), '[]') from public.survey_answers where survey_id = p_survey and wish is not null)) into res;
  return res;
end $$;

-- Điểm 5 nhóm của từng người, chỉ admin, từ ngày công bố kết quả.
create function public.admin_survey_people(p_survey uuid) returns table (person_id uuid, a numeric, s numeric, m numeric, r numeric, t numeric) language plpgsql stable security definer set search_path = ''
as $$ begin
  perform public.need_admin();
  return query select x.person_id, public.sv_dim(x.scores, 'A'), public.sv_dim(x.scores, 'S'), public.sv_dim(x.scores, 'M'), public.sv_dim(x.scores, 'R'), public.sv_dim(x.scores, 'T')
    from public.survey_answers x join public.surveys v on v.id = x.survey_id
    where x.survey_id = p_survey and v.form = 2 and x.person_id is not null and public.today() >= v.results_on;
end $$;

-- Đề xuất luôn lưu người gửi. Admin luôn thấy tên; nhân viên thấy khi admin bật idea_names.
-- Đề xuất gửi ẩn danh trước đây không có người gửi nên vẫn không có tên.
drop function public.send_idea(text, text, text, boolean);
create function public.send_idea(p_title text, p_problem text default null, p_gain text default null) returns uuid language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); r uuid; begin
  insert into public.ideas (title, problem, gain, author_id) values (trim(p_title), p_problem, p_gain, me.id) returning id into r;
  return r;
end $$;

create or replace function public.idea_board() returns table (id uuid, title text, problem text, gain text, author text, status text, reply text, sent_on date, votes bigint, voted boolean) language sql stable security definer set search_path = ''
as $$ select i.id, i.title, i.problem, i.gain, case when public.is_admin() or (select idea_names from public.settings) then p.name end, i.status, i.reply, i.sent_on,
    (select count(*) from public.idea_votes v where v.idea_id = i.id), exists (select 1 from public.idea_votes v where v.idea_id = i.id and v.person_id = auth.uid())
  from public.ideas i left join public.people p on p.id = i.author_id where public.is_member() order by i.sent_on desc $$;

create function public.admin_idea_names(p_on boolean) returns void language plpgsql security definer set search_path = ''
as $$ begin perform public.need_admin(); update public.settings set idea_names = p_on where id; end $$;

revoke execute on function public.survey_items(date), public.sv_item(smallint[], int), public.sv_dim(smallint[], text) from public, anon, authenticated;
revoke execute on function public.admin_survey_people(uuid), public.send_idea(text, text, text), public.admin_idea_names(boolean) from public, anon;
grant execute on function public.admin_survey_people(uuid), public.send_idea(text, text, text), public.admin_idea_names(boolean) to authenticated;
