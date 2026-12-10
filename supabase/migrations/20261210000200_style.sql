-- Phong cách giao diện mỗi người tự chọn. null: chưa chọn, app hỏi ở lần đăng nhập đầu (mặc định chọn sẵn 'open').
alter table public.people add column style text check (style in ('calm', 'open', 'fun'));
grant update (style) on public.people to authenticated;
