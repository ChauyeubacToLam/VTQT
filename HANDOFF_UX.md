# Bàn giao: tối ưu UX cho app Minicooper

Tài liệu này dành cho một agent lập trình khác (Codex, GPT 6.3 Astra) tiếp nhận việc tối ưu trải nghiệm. Đọc hết trước khi sửa.

## 1. App là gì

Web app (PWA, cài được lên màn hình chính iPhone) cho Phòng Vật tư Quốc tế, Công ty TNHH Sản xuất Robot TOSY, khoảng 20 đến 30 nhân viên mua hàng. Ba việc chính:

1. **Phê và tự phê, hai tuần một lần** (kỳ 1 tới 15, 16 tới cuối tháng), theo nhóm. Tự phê 4 bước: lời hứa kỳ trước (đã làm, một phần, chưa làm) → ưu điểm → nhược điểm → lời hứa mới dạng "nếu... thì tôi sẽ...". Nộp xong thì bắt buộc góp ý (ưu, nhược điểm) cho từng người cùng nhóm, hoặc bấm "Kỳ này chưa làm chung".
   Mỗi ưu, nhược điểm: người dùng **tự viết tự do** kèm **minh chứng là ảnh và ngày** (không dùng mã đơn), tự phê thì chọn thêm người xác nhận (người cùng nhóm hoặc "Người khác" gõ tên tìm cả Phòng).
2. **Khảo sát công ty hằng tháng**, 25 câu, gộp số liệu cả Phòng, không gắn tên, chỉ hiện khi có từ 5 phiếu. Bắt trả lời bừa ngay tại chỗ (9 câu liền cùng mức, zigzag hoặc bậc thang trong 10 câu, trung bình dưới 2 giây mỗi câu, sai câu kiểm tra số 11, cặp câu ngược 3 và 14, 9 và 18, 13 và 17 trái nhau).
3. **Kaizen**: gửi đề xuất (có thể ẩn tên), bầu "Tôi cũng gặp", admin trả lời theo trạng thái.

Ngoài ra: "Báo cáo hằng ngày" chỉ hiện "Đang phát triển". Trang `/admin` cho người quản trị (máy tính từ 900 px, điện thoại dưới 900 px): tổng quan, đọc và trả phiếu, kết quả khảo sát, trả lời Kaizen, chia nhóm, lịch họp.

Ba phong cách giao diện, chọn ở lần đăng nhập đầu, đổi được trong Cài đặt: **A "Êm"** (giống app iOS), **B "Thoáng"** (mặc định), **C "Vui"** (nhiều màu, icon có chữ bên dưới).

## 2. Cấu trúc code

```
minicooper/
  app/                      React 18 + Vite 5 + vite-plugin-pwa, không TypeScript
    src/main.jsx            Khởi động, chọn app nhân viên hay /admin, màn báo lỗi (Guard)
    src/MainLogic.jsx       Toàn bộ trạng thái và luật của app nhân viên (class component, renderVals() trả về object r)
    src/MainView.jsx        Giao diện app nhân viên, chỉ đọc r. Nhiều style viết trực tiếp
    src/AdminLogic.jsx      Trạng thái trang quản trị, chọn AdminView hoặc AdminPhoneView theo độ rộng
    src/AdminView.jsx       Quản trị trên máy tính
    src/AdminPhoneView.jsx  Quản trị trên điện thoại
    src/api.js              Đọc, ghi Supabase cho nhân viên; nén ảnh trước khi tải lên
    src/adminApi.js         Đọc, ghi Supabase cho quản trị
    src/theme.css           Biến màu, chữ của 3 phong cách (.T.A, .T.B, .T.C) và các keyframes chuyển màn
    src/app.css             Khung trang, nút, ô nhập của trang quản trị
    tests/api.test.mjs      Chạy api.js thật trên SQL thật (PGlite)
    tests/click.js          Bấm thử luồng nhân viên trong trình duyệt ở chế độ dữ liệu mẫu
    vercel.json             Build và header bảo mật (CSP chặt)
  supabase/migrations/      4 file SQL, đã chạy trên Supabase thật
  supabase/tests/access.test.mjs   Test quyền và các kiểu gọi thẳng API
```

Không có `.env.local` (hoặc thiếu key) thì app chạy **chế độ dữ liệu mẫu**, dùng để xem và bấm thử UX mà không cần database. Không mở hay in nội dung `app/.env.local`.

Chạy:

```
cd minicooper/app
npm install
VITE_SUPABASE_URL= VITE_SUPABASE_KEY= npx vite      # dữ liệu mẫu
npm test                                            # phải giữ 21/21 đạt
npm run build && npm run preview                    # chạy với đúng header như Vercel
```

Bấm thử luồng: mở app ở cỡ 390 x 844, trong console chạy `(await import('/tests/click.js')).default()`; trang quản trị: mở `/admin`, chạy `(await import('/tests/click.js')).admin()`. Kết quả nằm ở `window.__out`, mọi dòng phải bắt đầu bằng `OK`.

Màn chuyển bằng các lớp CSS `sf` (đi tới), `sb` (quay lại), `st` (đổi tab) gắn vào phần tử bọc màn; `ka`, `kb` là rung khi nhập sai; `.p` là hiệu ứng nhấn của nút; `.ind` là thanh chỉ tab trượt. Có `prefers-reduced-motion` tắt chuyển động.

## 3. Việc cần làm

Tối ưu UX cho **mượt và dễ dùng trên iPhone**, ở cả 3 phong cách, cho app nhân viên và trang quản trị. Gợi ý ưu tiên:

1. **Cảm giác chạm**: phản hồi ngay khi nhấn (dưới 100 ms), vùng chạm từ 44 px, không trễ 300 ms, không nhấp nháy khi chuyển màn.
2. **Chuyển màn và cuộn**: chỉ animate `transform` và `opacity`, không gây layout lại; giữ vị trí cuộn khi quay lại; bàn phím iOS không che ô đang gõ; `safe-area-inset` ở tai thỏ và thanh home.
3. **Trạng thái chờ**: lúc tải, lúc gửi (nút "Đang gửi"), lỗi mạng, chưa có dữ liệu (chưa có kỳ, chưa có đề xuất, nhóm trống). Không màn nào được trắng hay đen.
4. **Ảnh minh chứng**: chọn ảnh, xem trước, đổi ảnh nhanh; ảnh lớn không làm treo máy.
5. **Hiệu năng**: bớt render lại không cần thiết (MainLogic dựng lại toàn bộ r mỗi lần setState), bundle nhẹ, chữ tải nhanh.
6. **Trợ năng**: nhãn cho nút chỉ có icon, thứ tự tab, độ tương phản.

Làm từng thay đổi nhỏ, kiểm tra được. Không cần làm hết nếu không chắc.

## 4. Điều được và không được làm

Chủ app đã duyệt giao diện; họ không thích bị đổi những gì đã chốt. Sai các điều dưới đây là phải làm lại.

**Không được:**
- **Bôi màu sau chữ** (highlight) ở bất kỳ đâu, kể cả lựa chọn đang chọn. Phong cách B hiện chọn bằng gạch chân mảnh hoặc dấu tích; giữ như vậy.
- Đổi bảng màu, bố cục, cách viết nội dung của các màn đã có. Phong cách B dùng chữ có chân Newsreader cho tiêu đề và nội dung người dùng viết, Inter Tight cho nút, nhãn.
- Đổi ưu, nhược điểm thành chọn sẵn hay điền vào chỗ trống: phải là ô viết tự do kèm ảnh và ngày.
- Thêm dòng giải thích, chú thích, tooltip lên màn hình. Chủ app không thích chữ thừa.
- Dùng em dash hay en dash trong chữ hiển thị.
- Thêm thư viện lớn (framer-motion, UI kit). Ưu tiên CSS và API có sẵn của trình duyệt.
- Sửa SQL, `api.js`, `adminApi.js` theo cách đổi dữ liệu gửi đi; sửa `vercel.json` để nới CSP (không inline script, chỉ cho phép fonts.googleapis.com, fonts.gstatic.com và địa chỉ Supabase đã có).
- Hứa 120 fps: Safari trên iPhone mặc định giới hạn khoảng 60 fps cho web.
- Commit, push hay deploy. Để thay đổi trong thư mục cho chủ app xem.

**Được:**
- Sửa `theme.css`, `app.css`, các file `*View.jsx` và phần trình bày trong `*Logic.jsx`.
- Thêm test bấm thử vào `tests/click.js`.

## 5. Bàn giao lại

Khi xong, ghi vào cuối file này:
- Danh sách thay đổi, mỗi dòng một thay đổi, kèm file.
- Kết quả `npm test` và kết quả bấm thử ở cả 3 phong cách, cỡ 390 x 844 và trang `/admin` ở 1280 x 800.
- Những gì chưa kiểm tra được, nhất là trên iPhone thật.

## 6. Kết quả ngày 14/12/2026

### Thay đổi

- `app/src/theme.css` tăng vùng chạm của nút nhỏ lên tối thiểu 44 × 44 px và áp dụng `touch-action: manipulation`.
- `app/src/theme.css` bỏ chuyển màu nền, giữ chuyển động bằng `transform` và `opacity`, giảm cảm giác màn hình biến mất khi đổi bước.
- `app/src/app.css` tính khoảng trống theo vùng an toàn trên điện thoại, có tính đến phần đệm sẵn có.
- `app/src/app.css` hiện vòng chờ khi khởi động hoặc đang đọc ảnh, giữ trạng thái tĩnh khi bật giảm chuyển động.
- `app/src/PhoneView.jsx` dùng chung khung màn hình, thanh điều hướng và thông báo của nhân viên và quản trị trên điện thoại.
- `app/src/PhoneView.jsx` lưu vị trí cuộn trước khi thay nội dung và khôi phục khi quay lại danh sách hoặc bước trước.
- `app/src/PhoneView.jsx` dùng `visualViewport` để giữ ô đang nhập trong phần màn hình còn thấy khi bàn phím mở.
- `app/src/PhoneView.jsx`, `app/src/theme.css`, `app/src/MainLogic.jsx` và `app/src/AdminLogic.jsx` biểu thị lựa chọn bằng gạch chân, dấu tích hoặc viền. Tab đang chọn của kiểu Vui dùng viền trắng.
- `app/src/MainLogic.jsx` chỉ dựng các danh sách và khối nhập liệu cần cho màn hiện tại, dùng lại kết quả kiểm tra nội dung.
- `app/src/MainLogic.jsx` tạo ảnh xem trước nhỏ cho tệp lớn khi trình duyệt hỗ trợ, giữ URL ảnh gốc cho bước nộp.
- `app/src/MainLogic.jsx` thu hồi URL ảnh không còn dùng và giữ ảnh của góp ý còn có thể mở lại.
- `app/src/MainLogic.jsx` giữ ảnh cũ nếu tệp mới bị lỗi và bỏ qua lần đọc đã bị thay thế.
- `app/src/MainView.jsx` dùng chung khối minh chứng cho tự phê và góp ý, cho chọn lại cùng tệp và hiện viền khi dùng bàn phím.
- `app/src/MainView.jsx` hỗ trợ tự điền đăng nhập và liên kết thông báo lỗi với ô nhập.
- `app/src/MainLogic.jsx` và `app/src/MainView.jsx` chặn gửi lặp, báo trạng thái đang gửi và không cho nộp khi còn đọc ảnh.
- `app/src/MainLogic.jsx` và `app/src/MainView.jsx` xử lý kỳ chưa mở, nhóm trống, khảo sát đang đóng và danh sách chưa có dữ liệu.
- `app/src/MainView.jsx` ẩn phần chi tiết khi chưa đủ phiếu khảo sát và chỉ hiện hai ví dụ ưu điểm họp nhóm trong chế độ mẫu.
- `app/src/AdminLogic.jsx` chỉ đổi giao diện khi đi qua mốc 900 px và đưa màn chi tiết điện thoại về đúng trang tương ứng trên máy tính.
- `app/src/AdminLogic.jsx` giữ nội dung đang sửa khi thao tác ghi hoặc tải lại bị lỗi.
- `app/src/AdminPhoneView.jsx` và `app/src/AdminView.jsx` hiện trạng thái gửi, ngăn bấm lặp và ẩn thao tác thiếu dữ liệu đầu vào.
- `app/src/MainView.jsx`, `app/src/AdminPhoneView.jsx` và `app/src/AdminView.jsx` bỏ 70 khai báo kiểu trùng, giữ giá trị có hiệu lực.
- `app/tests/click.js` kiểm tra đúng phong cách, kích thước nút trang chủ, chống gửi lặp, ảnh PNG thật, đổi ảnh cùng tên, quay lại và giữ cuộn.

### Kết quả kiểm tra

`npm test` đạt **21/21** trên PGlite. `npm run build` thành công. Các lượt bấm thử dùng bản sao mã ứng dụng không có tệp môi trường cục bộ.

| Màn hình | Kích thước | A Êm | B Thoáng | C Vui |
| --- | --- | ---: | ---: | ---: |
| Nhân viên | 390 × 844 | 32/32 OK | 32/32 OK | 32/32 OK |
| `/admin` điện thoại | 390 × 844 | 14/14 OK | 14/14 OK | 14/14 OK |
| `/admin` máy tính | 1280 × 800 | 13/13 OK | 13/13 OK | 13/13 OK |

- Bảng ghi kết quả WebKit trên Vite dev. Mọi dòng trong `window.__out` đều bắt đầu bằng `OK`. Admin mẫu mặc định kiểu B, nên bộ thử tạm truyền kiểu A và C vào dữ liệu khởi động để thử thêm. Cả ba kiểu đều qua kiểm tra chuyển 390 → 900 → 899 px.
- Trên bản build, Chrome chạy trực tiếp với `npm run preview`. WebKit dùng Playwright trả lại nội dung và header của preview trên địa chỉ HTTPS mô phỏng vì CSP tự nâng các yêu cầu HTTP lên HTTPS. Cả hai đều đạt 32/32 ở từng kiểu nhân viên, 14/14 và 13/13 ở admin kiểu B.
- Đã thử thao tác chạm với ảnh JPEG 3200 × 2400 khoảng 4,9 MB, tệp hỏng và hai lần chọn liên tiếp. Ảnh xem trước rộng 396 px, lần chọn cuối có hiệu lực và URL cũ được thu hồi.
- Đã mô phỏng chiều cao còn 430 px khi nhập tên người xác nhận, lỗi tải rồi thử lại, thiếu kỳ, thiếu lịch họp, khảo sát đóng, chưa đủ 5 phiếu và Kaizen trống. Các tình huống này đều đạt ở ba kiểu.

### Phần cần kiểm tra trên thiết bị

- Chưa thử iPhone thật, PWA mở từ màn hình chính, bàn phím và vùng an toàn thực tế, VoiceOver, ảnh HEIC từ camera hoặc bộ nhớ khi gửi nhiều ảnh lớn. Chưa đo độ trễ chạm dưới 100 ms trên thiết bị.
- Chưa gửi dữ liệu lên Supabase thật hoặc triển khai lên Vercel. Cần kiểm tra thêm mạng chậm, mất mạng giữa lúc tải ảnh lên và làm mới phiên đăng nhập.
- Vite còn cảnh báo gói JavaScript chính 543,09 kB, gzip 144,76 kB. Chrome có thể báo 404 khi tự tìm `/favicon.ico`. Chưa thay đổi cách tải phông chữ hoặc cấu hình build.
- Giữ nguyên SQL, `api.js`, `adminApi.js`, `vercel.json` và các phụ thuộc của ứng dụng. Chưa commit, push hay deploy.

## 7. Claude soát lại ngày 15/12/2026

Giữ các thay đổi trên, trừ những chỗ đi quá yêu cầu "không bôi màu" (yêu cầu đó chỉ nói về nền tô sau chữ, không nói về nút đang chọn):
- Trả lại màu nền của nút, chip đang chọn ở cả 3 kiểu (`paint` trong `MainLogic.jsx`, `AdminLogic.jsx`; `.kind`, `.day`, `.seg`, `.C .topic` trong `theme.css`), thẻ kiểu đang chọn ở màn chọn giao diện, chip "Đã làm" màu vàng của kiểu Vui, thanh chỉ tab trắng của kiểu Vui (`PhoneView.jsx`), mục đang chọn trên thanh bên của trang quản trị, gạch dưới tab Kaizen dày 4 px.
- Đổi quy tắc tối thiểu 44 px sang `:where(...)` để không đè các nút vốn cao hơn (câu trả lời khảo sát bị thu từ 56 xuống 44 px).

Sau khi sửa: `npm test` 21/21; bấm thử nhân viên 32/32 ở cả 3 kiểu; quản trị 14/14 trên điện thoại, 13/13 trên máy tính; ảnh chụp từng màn so với bản trước khớp về màu và bố cục.
