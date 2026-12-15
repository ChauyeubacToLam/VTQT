-- Tự phê không bắt buộc người xác nhận: có việc không ai khác chứng kiến. Khi đó chỉ còn ảnh minh chứng, admin kiểm.
-- Phê bình người khác vẫn phải có người nhận.

alter table public.entries alter column responder_id drop not null;
do $$ declare c text; begin
  select conname into c from pg_constraint where conrelid = 'public.entries'::regclass and pg_get_constraintdef(oid) like '%responder_id <> subject_id%';
  execute format('alter table public.entries drop constraint %I', c);
end $$;
alter table public.entries add constraint entries_responder_check
  check (case when responder_id is null then is_self else is_self = (responder_id <> subject_id) end);

create or replace function public.submit_self(p_cycle uuid, p_good jsonb, p_bad jsonb, p_if text, p_then text, p_outcome text default null, p_reason text default null)
returns void language plpgsql security definer set search_path = ''
as $$ declare me public.people := public.need_member(); c public.cycles := public.need_open(p_cycle); x jsonb; w uuid; begin
  if length(trim(coalesce(p_if, ''))) < 5 or length(trim(coalesce(p_then, ''))) < 10 then raise exception 'Lời hứa cần đủ phần "nếu" và phần "thì tôi sẽ"'; end if;
  foreach x in array array[p_good, p_bad] loop
    continue when x is null or x = 'null'::jsonb;
    w := (x ->> 'witness')::uuid;
    if w is not null and (w = me.id or not exists (select 1 from public.people where id = w and active)) then raise exception 'Người xác nhận phải là người khác trong Phòng'; end if;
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

-- Cột "đã nhờ xác nhận" chỉ đếm việc có người xác nhận.
create or replace function public.admin_progress(p_cycle uuid) returns table (group_name text, people bigint, self_done bigint, peer_done bigint, peer_total bigint, confirmed bigint, asked bigint, missing text[]) language plpgsql stable security definer set search_path = ''
as $$ begin
  perform public.need_admin();
  return query select g.name, count(p.id), count(r.person_id),
    (select count(*) from (select a.author_id, a.subject_id from public.entry_authors a join public.people q on q.id = a.author_id where a.cycle_id = p_cycle and q.group_id = g.id and a.author_id <> a.subject_id group by 1, 2) z),
    count(p.id) * greatest(count(p.id) - 1, 0),
    (select count(*) from public.entries e join public.people q on q.id = e.subject_id where e.cycle_id = p_cycle and e.is_self and q.group_id = g.id and e.answer = 'yes'),
    (select count(*) from public.entries e join public.people q on q.id = e.subject_id where e.cycle_id = p_cycle and e.is_self and q.group_id = g.id and e.responder_id is not null),
    coalesce(array_agg(p.name order by p.name) filter (where r.person_id is null and p.id is not null), '{}')
  from public.groups g left join public.people p on p.group_id = g.id and p.active left join public.self_reviews r on r.person_id = p.id and r.cycle_id = p_cycle
  group by g.id, g.name order by g.name;
end $$;

-- Ảnh minh chứng không bắt buộc. Phiếu không ảnh thì admin kiểm qua người xác nhận.
alter table public.entries alter column photo drop not null;
create or replace function public.put_entry(p_cycle uuid, p_self boolean, p_good boolean, p_subject uuid, p_responder uuid, p jsonb)
returns void language plpgsql security definer set search_path = ''
as $$ declare c public.cycles; old uuid; d date := (p ->> 'happened_on')::date; begin
  select * into c from public.cycles where id = p_cycle;
  select entry_id into old from public.entry_authors where author_id = auth.uid() and cycle_id = p_cycle and subject_id = p_subject and is_good = p_good;
  if p is null or p = 'null'::jsonb then delete from public.entries where id = old; return; end if;
  if d is null or d not between c.starts_on and c.ends_on then raise exception 'Ngày nằm ngoài kỳ'; end if;
  if old is null then
    insert into public.entries (cycle_id, is_self, is_good, subject_id, happened_on, what, photo, responder_id)
    values (p_cycle, p_self, p_good, p_subject, d, trim(p ->> 'what'), p ->> 'photo', p_responder) returning id into old;
    insert into public.entry_authors values (old, auth.uid(), p_cycle, p_subject, p_good);
  else
    update public.entries set happened_on = d, what = trim(p ->> 'what'), photo = p ->> 'photo', responder_id = p_responder,
      answer = null, answer_note = null, review = 'new', review_reason = null where id = old;
  end if;
end $$;
create or replace function public.claim_photo() returns trigger language plpgsql security definer set search_path = ''
as $$ begin
  if new.photo is not null and (tg_op = 'INSERT' or new.photo is distinct from old.photo) then insert into public.used_photos values (new.photo); end if;
  return new;
end $$;
