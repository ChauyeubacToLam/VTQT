-- Bình chọn người được ghi nhận trong tháng.
-- Mỗi người 1 phiếu mỗi tuần (thứ Hai tới Chủ nhật): đề cử 1 đồng nghiệp, không tự đề cử, kèm một việc cụ thể.
-- Tuần nào không bầu thì mất phiếu tuần đó. Phiếu tính vào tháng của ngày bầu; sửa phiếu trong tuần thì giữ tháng cũ.
-- Mỗi tháng 1 ngôi sao: gắn vào một phiếu thì phiếu đó nhân hệ số (mặc định 2, admin chỉnh 2 hoặc 3). Không dùng thì mất.
-- Hệ số lưu vào từng phiếu lúc bầu, nên đổi hệ số không làm đổi phiếu đã gửi.
-- Trưởng phòng xem tổng tuần, tổng tháng, lý do và cờ bầu qua lại, rồi chốt người được ghi nhận.
-- Quyền xem: người bầu chỉ thấy phiếu của mình; admin thấy cả người bầu để dò bầu qua lại. Cả Phòng thấy người được ghi nhận.

create table public.settings (
  id           boolean primary key default true check (id),
  star_weight  smallint not null default 2 check (star_weight between 2 and 3)
);
insert into public.settings default values;

create table public.kudos (
  voter_id    uuid not null references public.people (id) on delete cascade,
  week        date not null check (extract(isodow from week) = 1),
  month       date not null check (extract(day from month) = 1),
  nominee_id  uuid not null references public.people (id) on delete cascade,
  reason      text not null check (length(trim(reason)) between 20 and 500),
  star        boolean not null default false,
  weight      smallint not null default 1 check (weight between 1 and 3),
  primary key (voter_id, week),
  check (voter_id <> nominee_id),
  check (star = (weight > 1)),
  check (not star or length(trim(reason)) >= 50)
);
create unique index kudos_one_star on public.kudos (voter_id, month) where star;
create index on public.kudos (month);

create table public.kudos_awards (
  month      date primary key check (extract(day from month) = 1),
  person_id  uuid not null references public.people (id) on delete cascade,
  picked_on  date not null default public.today()
);

do $$ declare t text; begin
  foreach t in array array['settings', 'kudos', 'kudos_awards'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
grant select on public.settings, public.kudos, public.kudos_awards to authenticated;
create policy member_read on public.settings     for select to authenticated using (public.is_member());
create policy member_read on public.kudos_awards for select to authenticated using (public.is_member());
create policy own_read    on public.kudos        for select to authenticated using ((voter_id = auth.uid() and public.is_member()) or public.is_admin());

-- Bầu hoặc sửa phiếu tuần này.
create function public.vote_kudos(p_nominee uuid, p_reason text, p_star boolean default false) returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); w date := date_trunc('week', public.today())::date; m date; k smallint; begin
  p_reason := trim(coalesce(p_reason, '')); p_star := coalesce(p_star, false);
  if p_nominee is null or p_nominee = me.id or not exists (select 1 from public.people where id = p_nominee and active) then raise exception 'Chọn một đồng nghiệp đang làm trong Phòng'; end if;
  if length(p_reason) < 20 then raise exception 'Ghi rõ việc cụ thể, ít nhất 20 ký tự'; end if;
  if p_star and length(p_reason) < 50 then raise exception 'Phiếu có ngôi sao cần lý do ít nhất 50 ký tự'; end if;
  m := coalesce((select month from public.kudos where voter_id = me.id and week = w), date_trunc('month', public.today())::date);
  if p_star and exists (select 1 from public.kudos where voter_id = me.id and month = m and star and week <> w) then raise exception 'Ngôi sao tháng này đã dùng cho phiếu khác'; end if;
  select star_weight into k from public.settings;
  insert into public.kudos (voter_id, week, month, nominee_id, reason, star, weight) values (me.id, w, m, p_nominee, p_reason, p_star, case when p_star then k else 1 end)
    on conflict (voter_id, week) do update set nominee_id = excluded.nominee_id, reason = excluded.reason, star = excluded.star, weight = excluded.weight;
end $$;

create function public.admin_star_weight(p_weight smallint) returns void language plpgsql security definer set search_path = ''
as $$ begin perform public.need_admin(); update public.settings set star_weight = p_weight where id; end $$;

-- p_person = null: bỏ chọn.
create function public.admin_pick_award(p_month date, p_person uuid) returns void language plpgsql security definer set search_path = ''
as $$ begin
  perform public.need_admin();
  if p_person is null then delete from public.kudos_awards where month = p_month; return; end if;
  insert into public.kudos_awards (month, person_id) values (p_month, p_person) on conflict (month) do update set person_id = excluded.person_id, picked_on = public.today();
end $$;

revoke execute on function public.vote_kudos(uuid, text, boolean), public.admin_star_weight(smallint), public.admin_pick_award(date, uuid) from public, anon;
grant execute on function public.vote_kudos(uuid, text, boolean), public.admin_star_weight(smallint), public.admin_pick_award(date, uuid) to authenticated;
