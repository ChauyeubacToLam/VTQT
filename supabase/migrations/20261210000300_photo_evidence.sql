-- Minh chứng là ảnh và ngày, không theo mã đơn. Người xác nhận có thể là bất kỳ ai trong Phòng.
-- Tên file ảnh là chuỗi ngẫu nhiên, không chứa người gửi. App phải nén lại ảnh trước khi gửi để bỏ vị trí và tên máy.

drop function public.group_digest(uuid);
alter table public.entries drop column order_code, drop column measure, drop column amount;
alter table public.entries add column photo text not null check (photo ~ '^[0-9a-f-]{36}\.jpg$');

create or replace function public.put_entry(p_cycle uuid, p_self boolean, p_good boolean, p_subject uuid, p_responder uuid, p jsonb)
returns void language plpgsql security definer set search_path = ''
as $$ declare c public.cycles; old uuid; d date := (p ->> 'happened_on')::date; begin
  select * into c from public.cycles where id = p_cycle;
  select entry_id into old from public.entry_authors where author_id = auth.uid() and cycle_id = p_cycle and subject_id = p_subject and is_good = p_good;
  if p is null or p = 'null'::jsonb then delete from public.entries where id = old; return; end if;
  if d is null or d not between c.starts_on and c.ends_on then raise exception 'Ngày nằm ngoài kỳ'; end if;
  if p ->> 'photo' is null then raise exception 'Thiếu ảnh minh chứng'; end if;
  if old is null then
    insert into public.entries (cycle_id, is_self, is_good, subject_id, happened_on, what, photo, responder_id)
    values (p_cycle, p_self, p_good, p_subject, d, trim(p ->> 'what'), p ->> 'photo', p_responder) returning id into old;
    insert into public.entry_authors values (old, auth.uid(), p_cycle, p_subject, p_good);
  else
    update public.entries set happened_on = d, what = trim(p ->> 'what'), photo = p ->> 'photo', responder_id = p_responder,
      answer = null, answer_note = null, review = 'new', review_reason = null where id = old;
  end if;
end $$;

create or replace function public.submit_self(p_cycle uuid, p_good jsonb, p_bad jsonb, p_if text, p_then text, p_outcome text default null, p_reason text default null)
returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); c public.cycles := public.need_open(p_cycle); x jsonb; w uuid; begin
  if length(trim(coalesce(p_if, ''))) < 5 or length(trim(coalesce(p_then, ''))) < 10 then raise exception 'Lời hứa cần đủ phần "nếu" và phần "thì tôi sẽ"'; end if;
  foreach x in array array[p_good, p_bad] loop
    continue when x is null or x = 'null'::jsonb;
    w := (x ->> 'witness')::uuid;
    if w is null or w = me.id or not exists (select 1 from public.people where id = w and active) then raise exception 'Chọn một người khác trong Phòng để xác nhận'; end if;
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

create function public.group_digest(p_cycle uuid) returns table (is_good boolean, what text) language sql stable security definer set search_path = ''
as $$ select e.is_good, e.what from public.entries e join public.people p on p.id = e.subject_id
  where e.cycle_id = p_cycle and e.is_self and public.is_member() and public.cycle_over(p_cycle) and p.group_id = public.my_group() order by random() $$;
revoke execute on function public.group_digest(uuid) from public, anon;
grant execute on function public.group_digest(uuid) to authenticated;

-- Phê bình người khác là bắt buộc: chỉ tính xong kỳ khi mỗi người cùng nhóm đều đã được góp ý hoặc bấm "chưa làm chung".
create function public.peers_left(p_cycle uuid) returns setof uuid language sql stable security definer set search_path = ''
as $$ select p.id from public.people p where public.is_member() and p.active and p.id <> auth.uid() and p.group_id = public.my_group()
  and not exists (select 1 from public.entry_authors a where a.author_id = auth.uid() and a.cycle_id = p_cycle and a.subject_id = p.id)
  and not exists (select 1 from public.peer_skips s where s.author_id = auth.uid() and s.cycle_id = p_cycle and s.subject_id = p.id) order by p.name $$;
revoke execute on function public.peers_left(uuid) from public, anon;
grant execute on function public.peers_left(uuid) to authenticated;

-- Kho ảnh riêng tư. Ai đọc được phiếu thì mở được ảnh của phiếu đó.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('evidence', 'evidence', false, 2097152, array['image/jpeg']) on conflict (id) do nothing;
create policy evidence_add  on storage.objects for insert to authenticated with check (bucket_id = 'evidence' and public.is_member() and name ~ '^[0-9a-f-]{36}\.jpg$');
create policy evidence_read on storage.objects for select to authenticated using (bucket_id = 'evidence' and exists (select 1 from public.entries e where e.photo = name));
