# Minicooper

App khảo sát, phê và tự phê, Kaizen của Phòng. `app/` là web app cài được lên iPhone, `supabase/` là database.

## Bật lần đầu

1. **Supabase, SQL Editor:** chạy lần lượt các file trong `supabase/migrations/` (bỏ qua file đã chạy).
2. **Supabase, Authentication:** tắt tự đăng ký (Allow new users to sign up), rồi tạo tài khoản cho từng người ở mục Users.
3. **SQL Editor:** bật admin đầu tiên và mở kỳ hiện tại, thay email của bạn vào:
   ```sql
   update public.people set active = true, is_admin = true where id = (select id from auth.users where email = 'EMAIL_CUA_BAN');
   select public.open_periods();
   ```
4. **Tự mở kỳ mới:** bật extension `pg_cron`, rồi chạy
   ```sql
   select cron.schedule('mo-ky', '5 17 * * *', 'select public.open_periods()');
   ```
5. **App:** chép `app/.env.example` thành `app/.env.local`, điền Project URL và Publishable key. Không dùng secret key hay service_role key: key đó đọc được ai viết phê bình.
6. Vào `/admin`, mục Chia nhóm: tạo nhóm, sửa tên, chạm vào từng người để chuyển vào nhóm. Ai chưa vào nhóm thì chưa dùng được app.

Chưa có `.env.local` thì app chạy với dữ liệu mẫu.

## Đưa lên Vercel

1. Import repo này, giữ nguyên Root Directory là thư mục gốc. `vercel.json` đã lo phần build và header bảo mật.
2. Thêm hai Environment Variables: `VITE_SUPABASE_URL` và `VITE_SUPABASE_KEY` (Publishable key). Thiếu, hoặc lỡ dán key bí mật, thì build dừng lại.
3. Đổi sang project Supabase khác thì sửa cả địa chỉ trong `Content-Security-Policy` ở `vercel.json`.

## Chạy và kiểm tra

```
cd app
npm install
npm run dev
npm test            # quyền xem, các kiểu gọi thẳng API, và app với SQL
npm run build && npm run preview     # chạy với đúng header như trên Vercel
```
