-- Đánh giá hiệu suất: trưởng phòng (admin) chấm từng người mỗi tháng, thang 1 tới 5, kèm nhận xét nếu muốn.
-- 1 Chưa đạt yêu cầu, 2 Cần cải thiện, 3 Đạt yêu cầu, 4 Tốt, 5 Xuất sắc.
-- Người được chấm xem được điểm của mình khi tháng đó đã kết thúc. Đồng nghiệp không xem được. Admin không tự chấm mình.
-- Bảng này tách hẳn khỏi khảo sát: câu trả lời khảo sát không có người nên không ghép được với điểm này, và không được ghép.

create table public.ratings (
  person_id  uuid not null references public.people (id) on delete cascade,
  month      date not null check (extract(day from month) = 1),
  score      smallint not null check (score between 1 and 5),
  note       text check (length(note) <= 500),
  rated_by   uuid references public.people (id) on delete set null,
  rated_on   date not null default public.today(),
  primary key (person_id, month),
  check (rated_by <> person_id)
);
alter table public.ratings enable row level security;
revoke all on public.ratings from anon, authenticated;
grant select on public.ratings to authenticated;
create policy own_read on public.ratings for select to authenticated using (
  public.is_admin() or (person_id = auth.uid() and public.is_member() and month < date_trunc('month', public.today())::date));

-- p_score = null: xóa điểm đã chấm.
create function public.admin_rate(p_person uuid, p_month date, p_score smallint, p_note text default null) returns void language plpgsql security definer set search_path = ''
as $$ begin
  perform public.need_admin();
  if p_person = auth.uid() then raise exception 'Không tự chấm điểm cho mình'; end if;
  if not exists (select 1 from public.people where id = p_person) then raise exception 'Không có người này'; end if;
  if p_score is null then delete from public.ratings where person_id = p_person and month = p_month; return; end if;
  insert into public.ratings (person_id, month, score, note, rated_by) values (p_person, p_month, p_score, nullif(trim(p_note), ''), auth.uid())
    on conflict (person_id, month) do update set score = excluded.score, note = excluded.note, rated_by = excluded.rated_by, rated_on = public.today();
end $$;
revoke execute on function public.admin_rate(uuid, date, smallint, text) from public, anon;
grant execute on function public.admin_rate(uuid, date, smallint, text) to authenticated;
