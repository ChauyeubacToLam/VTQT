-- Chặn người đã đăng nhập gọi thẳng API (F12) để gửi dữ liệu app không cho gửi.

-- Giới hạn độ dài: không nhét được chữ rác hay file lớn vào database.
alter table public.people             add check (length(name) between 1 and 80), add check (pg_column_size(notify) < 400);
alter table public.consents           add check (length(version) <= 20);
alter table public.push_subscriptions add check (endpoint like 'https://%' and length(endpoint) <= 1000), add check (pg_column_size(keys) < 1000);
alter table public.promises           add check (length(if_text) <= 500 and length(then_text) <= 500 and length(reason) <= 200);
alter table public.entries            add check (length(what) <= 1000), add check (length(answer_note) <= 500), add check (length(review_reason) <= 300);
alter table public.ideas              add check (length(title) <= 500), add check (length(problem) <= 1000), add check (length(gain) <= 50), add check (length(reply) <= 1000);
alter table public.meetings           add check (length(array_to_string(actions, '')) <= 3000);

-- Câu 24 hiện cho cả Phòng xem, nên chỉ nhận đúng các lựa chọn có sẵn.
alter table public.survey_answers add check (length(wish) <= 500),
  add check (waiting in ('Planning', 'Log', 'Kho', 'IQC', 'Kế toán', 'ERP', 'Người duyệt', 'Nhà cung cấp', 'Không chờ ai'));

-- Ảnh của phiếu phê bình chỉ admin và người viết mở được. Tên ảnh đã gắn vào một phiếu thì không dùng lại được, kể cả sau khi
-- phiếu đó đổi ảnh: nếu không, người nhận chép tên ảnh vào phiếu của mình là mở được ảnh.
create table public.used_photos (photo text primary key);
alter table public.used_photos enable row level security;
revoke all on public.used_photos from anon, authenticated;
insert into public.used_photos select distinct photo from public.entries;
create function public.claim_photo() returns trigger language plpgsql security definer set search_path = ''
as $$ begin
  if tg_op = 'INSERT' or new.photo is distinct from old.photo then insert into public.used_photos values (new.photo); end if;
  return new;
end $$;
revoke execute on function public.claim_photo() from public, anon, authenticated;
create trigger claim_photo before insert or update of photo on public.entries for each row execute function public.claim_photo();
drop policy evidence_read on storage.objects;
create policy evidence_read on storage.objects for select to authenticated using (bucket_id = 'evidence'
  and exists (select 1 from public.entries e where e.photo = name and (e.is_self or public.is_admin() or public.wrote(e.id))));
