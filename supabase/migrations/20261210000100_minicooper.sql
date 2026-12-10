-- Minicooper: khảo sát tháng, phê và tự phê hai tuần một lần, Kaizen.
-- Luật nghiệp vụ: research/work-design/01_BO_CAU_HOI_VA_TU_PHE_BINH.md
-- Nguyên tắc: app chỉ ĐỌC bảng qua RLS; mọi thao tác GHI đi qua hàm ở cuối file.
-- Ẩn danh: người viết phê bình nằm ở bảng riêng entry_authors, admin không đọc được;
--          câu trả lời khảo sát không có cột người, tách khỏi danh sách đã nộp.
-- Giới hạn: người giữ mật khẩu database (service_role, SQL Editor) vẫn xem được entry_authors.

-- ───────────── Bảng ─────────────
create table public.groups (
  id    uuid primary key default gen_random_uuid(),
  name  text not null unique check (length(trim(name)) > 0)
);

create table public.people (
  id        uuid primary key references auth.users (id) on delete cascade,
  name      text not null,
  group_id  uuid references public.groups (id) on delete set null,
  is_admin  boolean not null default false,
  active    boolean not null default false,          -- tự đăng ký thì chưa vào được, admin bật
  notify    jsonb   not null default '{"cycle":true,"promise":true,"feedback":true,"idea":true}'
);

create table public.consents (
  person_id  uuid not null references public.people (id) on delete cascade,
  version    text not null,
  agreed_at  timestamptz not null default now(),
  primary key (person_id, version)
);

create table public.push_subscriptions (
  endpoint   text primary key,
  person_id  uuid not null default auth.uid() references public.people (id) on delete cascade,
  keys       jsonb not null
);

create table public.cycles (                          -- kỳ phê và tự phê
  id         uuid primary key default gen_random_uuid(),
  starts_on  date not null unique,
  ends_on    date not null,
  check (ends_on >= starts_on)
);

create table public.promises (
  person_id  uuid not null references public.people (id) on delete cascade,
  cycle_id   uuid not null references public.cycles (id),
  if_text    text not null,
  then_text  text not null,
  outcome    text check (outcome in ('done', 'part', 'no')),
  reason     text,
  primary key (person_id, cycle_id)
);

create table public.self_reviews (                    -- ai đã nộp tự phê
  person_id  uuid not null references public.people (id) on delete cascade,
  cycle_id   uuid not null references public.cycles (id),
  primary key (person_id, cycle_id)
);

create table public.entries (                         -- một ưu điểm hoặc nhược điểm
  id            uuid primary key default gen_random_uuid(),
  cycle_id      uuid not null references public.cycles (id),
  is_self       boolean not null,
  is_good       boolean not null,
  subject_id    uuid not null references public.people (id) on delete cascade,   -- nói về ai
  order_code    text check (order_code ~ '^(PO[0-9]{8}|NMP[0-9]{5})$'),          -- null: việc không có mã đơn
  happened_on   date not null,
  what          text not null check (length(trim(what)) >= 20),
  measure       text not null check (measure in ('day', 'money', 'times', 'none')),
  amount        text not null default '',
  responder_id  uuid not null references public.people (id) on delete cascade,   -- tự phê: người làm chứng; phê bình: người nhận
  answer        text check (answer in ('yes', 'no', 'unknown')),
  answer_note   text,
  review        text not null default 'new' check (review in ('new', 'ok', 'rewrite')),
  review_reason text,
  check (measure = 'none' or amount ~ '[0-9]'),
  check (review <> 'rewrite' or coalesce(length(review_reason), 0) > 0),
  check (is_self = (responder_id <> subject_id))
);
create index on public.entries (cycle_id, subject_id);
create index on public.entries (responder_id) where answer is null;

create table public.entry_authors (                   -- KHÔNG ai đọc được dòng của người khác, kể cả admin
  entry_id    uuid primary key references public.entries (id) on delete cascade,
  author_id   uuid not null references public.people (id) on delete cascade,
  cycle_id    uuid not null,
  subject_id  uuid not null,
  is_good     boolean not null,
  unique (author_id, cycle_id, subject_id, is_good)
);

create table public.peer_skips (
  author_id   uuid not null references public.people (id) on delete cascade,
  cycle_id    uuid not null references public.cycles (id),
  subject_id  uuid not null references public.people (id) on delete cascade,
  primary key (author_id, cycle_id, subject_id)
);

create table public.meetings (
  cycle_id  uuid not null references public.cycles (id),
  group_id  uuid not null references public.groups (id) on delete cascade,
  meets_at  timestamptz not null,
  actions   text[] not null default '{}' check (cardinality(actions) <= 3),
  primary key (cycle_id, group_id)
);

create table public.surveys (
  id          uuid primary key default gen_random_uuid(),
  month       date not null unique check (extract(day from month) = 1),
  closes_on   date not null,
  results_on  date not null,
  check (closes_on >= month and results_on > closes_on)
);

create table public.survey_receipts (                 -- ai đã nộp, không có câu trả lời
  survey_id  uuid not null references public.surveys (id),
  person_id  uuid not null references public.people (id) on delete cascade,
  primary key (survey_id, person_id)
);

create table public.survey_answers (                  -- câu trả lời, không có người, không có giờ
  id         uuid primary key default gen_random_uuid(),
  survey_id  uuid not null references public.surveys (id),
  scores     smallint[] not null,                     -- câu 1 tới 23
  waiting    text not null,                           -- câu 24
  wish       text                                     -- câu 25
);

create table public.ideas (                           -- Kaizen
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(trim(title)) > 0),
  problem    text,
  gain       text,
  author_id  uuid references public.people (id) on delete set null,   -- null: không ghi tên, không lần lại được
  status     text not null default 'new' check (status in ('new', 'looking', 'trying', 'done', 'no')),
  reply      text,
  sent_on    date not null default (now() at time zone 'Asia/Ho_Chi_Minh')::date,
  check (status in ('new', 'looking') or coalesce(length(trim(reply)), 0) > 0)
);

create table public.idea_votes (
  idea_id    uuid not null references public.ideas (id) on delete cascade,
  person_id  uuid not null default auth.uid() references public.people (id) on delete cascade,
  primary key (idea_id, person_id)
);

-- ───────────── Hàm kiểm quyền ─────────────
create function public.today() returns date language sql stable set search_path = ''
as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

create function public.is_member() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.people where id = auth.uid() and active) $$;

create function public.is_admin() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.people where id = auth.uid() and active and is_admin) $$;

create function public.my_group() returns uuid language sql stable security definer set search_path = ''
as $$ select group_id from public.people where id = auth.uid() and active $$;

create function public.wrote(p_entry uuid) returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.entry_authors where entry_id = p_entry and author_id = auth.uid()) $$;

create function public.cycle_over(p_cycle uuid) returns boolean language sql stable security definer set search_path = ''
as $$ select public.today() > ends_on from public.cycles where id = p_cycle $$;

-- ───────────── RLS: mặc định không ai đọc, không ai ghi ─────────────
do $$ declare t text; begin
  foreach t in array array['groups','people','consents','push_subscriptions','cycles','promises','self_reviews','entries',
    'entry_authors','peer_skips','meetings','surveys','survey_receipts','survey_answers','ideas','idea_votes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

grant select on public.groups, public.people, public.consents, public.cycles, public.promises, public.self_reviews, public.entries,
  public.entry_authors, public.peer_skips, public.meetings, public.surveys, public.survey_receipts, public.idea_votes to authenticated;
grant select, insert, delete on public.push_subscriptions to authenticated;
grant insert, delete on public.idea_votes to authenticated;
grant update (notify) on public.people to authenticated;
-- survey_answers và ideas không cấp quyền đọc: chỉ lấy qua survey_results() và idea_board().

create policy member_read on public.groups   for select to authenticated using (public.is_member());
create policy member_read on public.cycles   for select to authenticated using (public.is_member());
create policy member_read on public.surveys  for select to authenticated using (public.is_member());
create policy member_read on public.people   for select to authenticated using (id = auth.uid() or public.is_member());
create policy own_notify  on public.people   for update to authenticated using (id = auth.uid() and active) with check (id = auth.uid());
create policy own_read    on public.consents for select to authenticated using (person_id = auth.uid() or public.is_admin());
create policy own_all     on public.push_subscriptions for all to authenticated using (person_id = auth.uid() and public.is_member()) with check (person_id = auth.uid() and public.is_member());
create policy own_read    on public.promises     for select to authenticated using ((person_id = auth.uid() and public.is_member()) or public.is_admin());
create policy own_read    on public.self_reviews for select to authenticated using ((person_id = auth.uid() and public.is_member()) or public.is_admin());
create policy own_read    on public.survey_receipts for select to authenticated using ((person_id = auth.uid() and public.is_member()) or public.is_admin());
create policy own_read    on public.entry_authors for select to authenticated using (author_id = auth.uid() and public.is_member());
create policy own_read    on public.peer_skips    for select to authenticated using (author_id = auth.uid() and public.is_member());
create policy group_read  on public.meetings for select to authenticated using (public.is_admin() or group_id = public.my_group());
create policy own_all     on public.idea_votes for all to authenticated using (person_id = auth.uid() and public.is_member()) with check (person_id = auth.uid() and public.is_member());

-- Người nhận chỉ thấy phê bình sau khi kỳ đóng: thấy ngay lúc vừa gửi thì dễ đoán ra ai viết.
create policy entry_read on public.entries for select to authenticated using (
  public.is_admin()
  or (public.is_member() and (
        public.wrote(id)
     or (is_self and responder_id = auth.uid())
     or (not is_self and subject_id = auth.uid() and public.cycle_over(cycle_id))))
);

-- ───────────── Hàm ghi ─────────────
create function public.need_member() returns public.people language plpgsql stable security definer set search_path = ''
as $$ declare me public.people; begin
  select * into me from public.people where id = auth.uid() and active;
  if me.id is null then raise exception 'Tài khoản chưa được bật' using errcode = '42501'; end if;
  if not exists (select 1 from public.consents where person_id = me.id) then raise exception 'Cần đọc và đồng ý trước khi dùng' using errcode = '42501'; end if;
  return me;
end $$;

create function public.need_admin() returns void language plpgsql stable security definer set search_path = ''
as $$ begin if not public.is_admin() then raise exception 'Chỉ admin làm được việc này' using errcode = '42501'; end if; end $$;

create function public.need_open(p_cycle uuid) returns public.cycles language plpgsql stable security definer set search_path = ''
as $$ declare c public.cycles; begin
  select * into c from public.cycles where id = p_cycle;
  if c.id is null or public.today() not between c.starts_on and c.ends_on then raise exception 'Kỳ này không mở'; end if;
  return c;
end $$;

create function public.agree(p_version text) returns void language sql security definer set search_path = ''
as $$ insert into public.consents (person_id, version) select id, p_version from public.people where id = auth.uid() and active on conflict do nothing $$;

-- Ghi một ưu hoặc nhược điểm. p = null: kỳ này không có. Sửa thì phải xác nhận và xem lại từ đầu.
create function public.put_entry(p_cycle uuid, p_self boolean, p_good boolean, p_subject uuid, p_responder uuid, p jsonb)
returns void language plpgsql security definer set search_path = ''
as $$ declare c public.cycles; old uuid; d date := (p ->> 'happened_on')::date; begin
  select * into c from public.cycles where id = p_cycle;
  select entry_id into old from public.entry_authors where author_id = auth.uid() and cycle_id = p_cycle and subject_id = p_subject and is_good = p_good;
  if p is null or p = 'null'::jsonb then delete from public.entries where id = old; return; end if;
  if d is null or d not between c.starts_on and c.ends_on then raise exception 'Ngày nằm ngoài kỳ'; end if;
  if old is null then
    insert into public.entries (cycle_id, is_self, is_good, subject_id, order_code, happened_on, what, measure, amount, responder_id)
    values (p_cycle, p_self, p_good, p_subject, nullif(upper(trim(p ->> 'order_code')), ''), d, trim(p ->> 'what'), p ->> 'measure', coalesce(p ->> 'amount', ''), p_responder)
    returning id into old;
    insert into public.entry_authors values (old, auth.uid(), p_cycle, p_subject, p_good);
  else
    update public.entries set order_code = nullif(upper(trim(p ->> 'order_code')), ''), happened_on = d, what = trim(p ->> 'what'), measure = p ->> 'measure',
      amount = coalesce(p ->> 'amount', ''), responder_id = p_responder, answer = null, answer_note = null, review = 'new', review_reason = null where id = old;
  end if;
end $$;

create function public.submit_self(p_cycle uuid, p_good jsonb, p_bad jsonb, p_if text, p_then text, p_outcome text default null, p_reason text default null)
returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); c public.cycles := public.need_open(p_cycle); x jsonb; w uuid; begin
  if length(trim(coalesce(p_if, ''))) < 5 or length(trim(coalesce(p_then, ''))) < 10 then raise exception 'Lời hứa cần đủ phần "nếu" và phần "thì tôi sẽ"'; end if;
  foreach x in array array[p_good, p_bad] loop
    continue when x is null or x = 'null'::jsonb;
    w := (x ->> 'witness')::uuid;
    if w is null or w = me.id or not exists (select 1 from public.people where id = w and active and group_id = me.group_id) then raise exception 'Người xác nhận phải là đồng nghiệp cùng nhóm'; end if;
  end loop;
  perform public.put_entry(p_cycle, true, true,  me.id, (p_good ->> 'witness')::uuid, p_good);
  perform public.put_entry(p_cycle, true, false, me.id, (p_bad  ->> 'witness')::uuid, p_bad);
  insert into public.promises (person_id, cycle_id, if_text, then_text) values (me.id, p_cycle, trim(p_if), trim(p_then))
    on conflict (person_id, cycle_id) do update set if_text = excluded.if_text, then_text = excluded.then_text;
  if p_outcome is not null then
    update public.promises set outcome = p_outcome, reason = p_reason where person_id = me.id
      and cycle_id = (select pr.cycle_id from public.promises pr join public.cycles k on k.id = pr.cycle_id where pr.person_id = me.id and k.ends_on < c.starts_on order by k.ends_on desc limit 1);
  end if;
  insert into public.self_reviews values (me.id, p_cycle) on conflict do nothing;
end $$;

create function public.submit_peer(p_cycle uuid, p_subject uuid, p_good jsonb, p_bad jsonb)
returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); begin
  perform public.need_open(p_cycle);
  if not exists (select 1 from public.self_reviews where person_id = me.id and cycle_id = p_cycle) then raise exception 'Nộp tự phê trước rồi mới phê bình người khác'; end if;
  if p_subject = me.id or not exists (select 1 from public.people where id = p_subject and active and group_id = me.group_id) then raise exception 'Chỉ phê bình người cùng nhóm'; end if;
  if coalesce(p_good, 'null'::jsonb) = 'null'::jsonb and coalesce(p_bad, 'null'::jsonb) = 'null'::jsonb then raise exception 'Cần ít nhất một ưu điểm hoặc nhược điểm'; end if;
  perform public.put_entry(p_cycle, false, true,  p_subject, p_subject, p_good);
  perform public.put_entry(p_cycle, false, false, p_subject, p_subject, p_bad);
  delete from public.peer_skips where author_id = me.id and cycle_id = p_cycle and subject_id = p_subject;
end $$;

create function public.skip_peer(p_cycle uuid, p_subject uuid) returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); begin
  perform public.need_open(p_cycle);
  if not exists (select 1 from public.people where id = p_subject and id <> me.id and group_id = me.group_id) then raise exception 'Chỉ bỏ qua người cùng nhóm'; end if;
  insert into public.peer_skips values (me.id, p_cycle, p_subject) on conflict do nothing;
end $$;

-- Viết lại phiếu bị admin trả, kể cả khi kỳ đã đóng.
create function public.rewrite_entry(p_entry uuid, p jsonb) returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); e public.entries; begin
  select * into e from public.entries where id = p_entry and review = 'rewrite';
  if e.id is null or not public.wrote(p_entry) then raise exception 'Phiếu này không chờ bạn viết lại' using errcode = '42501'; end if;
  if p is null or p = 'null'::jsonb then raise exception 'Cần nội dung viết lại'; end if;
  perform public.put_entry(e.cycle_id, e.is_self, e.is_good, e.subject_id, e.responder_id, p);
end $$;

create function public.answer_entry(p_entry uuid, p_answer text, p_note text default null) returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); begin
  if p_answer is null then raise exception 'Chọn một câu trả lời'; end if;
  update public.entries set answer = p_answer, answer_note = p_note
    where id = p_entry and responder_id = me.id and (is_self or public.cycle_over(cycle_id));
  if not found then raise exception 'Phiếu này không chờ bạn trả lời' using errcode = '42501'; end if;
end $$;

-- ponytail: phiếu và biên nhận ghi trong cùng giao dịch, người giữ mật khẩu database có thể ghép lại qua xmin.
--           Cần chặn cả người đó thì gom phiếu vào hàng chờ rồi trộn thứ tự mỗi đêm.
create function public.submit_survey(p_survey uuid, p_scores smallint[], p_waiting text, p_wish text default null, p_to_kaizen boolean default false)
returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); s public.surveys; begin
  select * into s from public.surveys where id = p_survey;
  if s.id is null or public.today() not between s.month and s.closes_on then raise exception 'Khảo sát không mở'; end if;
  if cardinality(p_scores) is distinct from 23 or exists (select 1 from unnest(p_scores) x where x is null or x not between 1 and 5) then raise exception 'Phiếu thiếu câu trả lời'; end if;
  if p_scores[11] <> 4 or (select count(distinct x) from unnest(p_scores) x) = 1 then raise exception 'Phiếu trả lời bừa'; end if;
  insert into public.survey_receipts values (p_survey, me.id);       -- trùng khóa: đã nộp rồi
  p_wish := nullif(trim(p_wish), '');
  insert into public.survey_answers (survey_id, scores, waiting, wish) values (p_survey, p_scores, p_waiting, case when p_to_kaizen then null else p_wish end);
  if p_to_kaizen and p_wish is not null then insert into public.ideas (title) values (p_wish); end if;
end $$;

create function public.send_idea(p_title text, p_problem text default null, p_gain text default null, p_anonymous boolean default false) returns uuid language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); r uuid; begin
  insert into public.ideas (title, problem, gain, author_id) values (trim(p_title), p_problem, p_gain, case when p_anonymous then null else me.id end) returning id into r;
  return r;
end $$;

-- ───────────── Hàm đọc số liệu gộp ─────────────
create function public.survey_results(p_survey uuid) returns jsonb language plpgsql stable security definer set search_path = ''
as $$ declare n int; res jsonb; begin
  if not public.is_member() then raise exception 'Tài khoản chưa được bật' using errcode = '42501'; end if;
  if not exists (select 1 from public.surveys where id = p_survey and public.today() >= results_on) then return jsonb_build_object('ready', false); end if;
  select count(*) into n from public.survey_answers where survey_id = p_survey;
  if n < 5 then return jsonb_build_object('ready', false, 'too_few', true); end if;
  with item as (
    select i, avg(case when i in (12, 13, 15, 21, 22, 23) then 6 - a.scores[i] else a.scores[i] end) as x
    from public.survey_answers a, generate_series(1, 23) i where a.survey_id = p_survey and i not in (11, 14, 18) group by i),
  dim(code, items) as (values ('A', array[1, 2, 3]), ('S', array[4, 5, 6]), ('M', array[7, 8, 9]), ('R', array[10, 19, 20]), ('T', array[12, 21, 22]))
  select jsonb_build_object('ready', true, 'answered', n, 'people', (select count(*) from public.people where active),
    'dims', (select jsonb_object_agg(code, round((select avg(x) from item where i = any (items)), 1)) from dim),
    'items', (select jsonb_object_agg(i, round(x, 1)) from item),
    'waiting', (select jsonb_object_agg(waiting, c) from (select waiting, count(*) c from public.survey_answers where survey_id = p_survey group by waiting) w),
    'wishes', (select coalesce(jsonb_agg(wish order by random()), '[]') from public.survey_answers where survey_id = p_survey and wish is not null)) into res;
  return res;
end $$;

-- Bản gộp cho buổi họp nhóm: không có tên, không có mã đơn (mã đơn chỉ ra ngay ai phụ trách).
create function public.group_digest(p_cycle uuid) returns table (is_good boolean, what text, measure text, amount text) language sql stable security definer set search_path = ''
as $$ select e.is_good, e.what, e.measure, e.amount from public.entries e join public.people p on p.id = e.subject_id
  where e.cycle_id = p_cycle and e.is_self and public.is_member() and public.cycle_over(p_cycle) and p.group_id = public.my_group() order by random() $$;

create function public.idea_board() returns table (id uuid, title text, problem text, gain text, author text, status text, reply text, sent_on date, votes bigint, voted boolean) language sql stable security definer set search_path = ''
as $$ select i.id, i.title, i.problem, i.gain, p.name, i.status, i.reply, i.sent_on, (select count(*) from public.idea_votes v where v.idea_id = i.id),
    exists (select 1 from public.idea_votes v where v.idea_id = i.id and v.person_id = auth.uid())
  from public.ideas i left join public.people p on p.id = i.author_id where public.is_member() order by i.sent_on desc $$;

-- ───────────── Admin ─────────────
create function public.admin_review(p_entry uuid, p_ok boolean, p_reason text default null) returns void language plpgsql security definer set search_path = ''
as $$ begin
  perform public.need_admin();
  if p_ok is not true and length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'Chọn lý do trả lại'; end if;
  update public.entries set review = case when p_ok then 'ok' else 'rewrite' end, review_reason = case when p_ok then null else p_reason end where id = p_entry;
end $$;

create function public.admin_progress(p_cycle uuid) returns table (group_name text, people bigint, self_done bigint, peer_done bigint, peer_total bigint, confirmed bigint, asked bigint, missing text[]) language plpgsql stable security definer set search_path = ''
as $$ begin
  perform public.need_admin();
  return query select g.name, count(p.id), count(r.person_id),
    (select count(*) from (select a.author_id, a.subject_id from public.entry_authors a join public.people q on q.id = a.author_id where a.cycle_id = p_cycle and q.group_id = g.id and a.author_id <> a.subject_id group by 1, 2) z),
    count(p.id) * greatest(count(p.id) - 1, 0),
    (select count(*) from public.entries e join public.people q on q.id = e.subject_id where e.cycle_id = p_cycle and e.is_self and q.group_id = g.id and e.answer = 'yes'),
    (select count(*) from public.entries e join public.people q on q.id = e.subject_id where e.cycle_id = p_cycle and e.is_self and q.group_id = g.id),
    coalesce(array_agg(p.name order by p.name) filter (where r.person_id is null and p.id is not null), '{}')
  from public.groups g left join public.people p on p.group_id = g.id and p.active left join public.self_reviews r on r.person_id = p.id and r.cycle_id = p_cycle
  group by g.id, g.name order by g.name;
end $$;

create function public.admin_save_person(p_id uuid, p_name text, p_group uuid, p_active boolean, p_admin boolean) returns void language plpgsql security definer set search_path = ''
as $$ begin
  perform public.need_admin();
  update public.people set name = trim(p_name), group_id = p_group, active = p_active, is_admin = p_admin where id = p_id;
  if not exists (select 1 from public.people where is_admin and active) then raise exception 'Phải còn ít nhất một admin'; end if;
end $$;

create function public.admin_save_group(p_name text, p_id uuid default null) returns uuid language plpgsql security definer set search_path = ''
as $$ declare r uuid; begin
  perform public.need_admin();
  if p_id is null then insert into public.groups (name) values (trim(p_name)) returning id into r; else update public.groups set name = trim(p_name) where id = p_id returning id into r; end if;
  return r;
end $$;

create function public.admin_save_meeting(p_cycle uuid, p_group uuid, p_at timestamptz) returns void language plpgsql security definer set search_path = ''
as $$ begin perform public.need_admin(); insert into public.meetings (cycle_id, group_id, meets_at) values (p_cycle, p_group, p_at) on conflict (cycle_id, group_id) do update set meets_at = excluded.meets_at; end $$;

create function public.close_meeting(p_cycle uuid, p_actions text[]) returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); begin
  update public.meetings set actions = p_actions where cycle_id = p_cycle and group_id = me.group_id;
  if not found then raise exception 'Nhóm chưa có lịch họp'; end if;
end $$;

create function public.admin_answer_idea(p_idea uuid, p_status text, p_reply text) returns void language plpgsql security definer set search_path = ''
as $$ begin perform public.need_admin(); update public.ideas set status = p_status, reply = p_reply where id = p_idea; end $$;

-- ───────────── Chạy tự động ─────────────
-- Mở kỳ 1-15 và 16-cuối tháng, khảo sát tháng. Chạy lại nhiều lần không sao.
-- Trên Supabase: bật pg_cron rồi: select cron.schedule('mo-ky', '5 17 * * *', 'select public.open_periods()');  -- 00:05 giờ Việt Nam
create function public.open_periods(p_day date default public.today()) returns void language plpgsql security definer set search_path = ''
as $$ declare m date := date_trunc('month', p_day)::date; m_end date := (date_trunc('month', p_day) + interval '1 month - 1 day')::date; begin
  insert into public.cycles (starts_on, ends_on) select v.a, v.b from (values (m, m + 14), (m + 15, m_end)) v(a, b) where v.a <= p_day on conflict do nothing;
  insert into public.surveys (month, closes_on, results_on) values (m, m + 19, m + 21) on conflict do nothing;
end $$;

create function public.new_person() returns trigger language plpgsql security definer set search_path = ''
as $$ begin insert into public.people (id, name) values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1))); return new; end $$;
create trigger new_person after insert on auth.users for each row execute function public.new_person();

-- Khóa hàm: khách không gọi được gì, người dùng không gọi được hàm nội bộ.
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
revoke execute on function public.put_entry(uuid, boolean, boolean, uuid, uuid, jsonb), public.open_periods(date), public.new_person() from authenticated;
