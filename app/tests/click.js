// Bấm thử trên bản dữ liệu mẫu. Có thể truyền 'Quen thuộc', 'Tối giản' hoặc 'Nhiều màu'.
// Mở app rồi chạy trong console: (await import('/tests/click.js')).default()
export default async function run(style = '') {
  const out = (window.__out = []), S = (ms) => new Promise((r) => setTimeout(r, ms)), el = document.getElementById('root');
  window.addEventListener('error', (e) => out.push('SAI lỗi JS: ' + e.message));
  const near = () => el.innerText.slice(0, 110).replace(/\n/g, ' | '), has = (t) => el.textContent.includes(t);
  const bad = (n) => { out.push('SAI ' + n + ' :: ' + near()); throw new Error(out.at(-1)); };   // dừng ở lỗi đầu tiên
  const ok = (n, c) => (c ? out.push('OK ' + n) : bad(n));
  const find = (t) => [...el.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(t) || b.getAttribute('aria-label') === t);
  const hit = async (t, ms = 150) => { const b = find(t); if (!b) return bad('thiếu nút ' + t); b.click(); await S(ms); };
  const type = async (i, v, ev) => { const P = i.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(i, v); i.dispatchEvent(new Event(ev || 'input', { bubbles: true })); await S(60); };
  const fill = async (id, v) => { const i = el.querySelector('#' + id); i ? await type(i, v) : bad('thiếu ô ' + id); };
  const photo = async (id, size = 4) => {
    const f = el.querySelector('#' + id), d = new DataTransfer();
    if (!f) return bad('thiếu ô ảnh ' + id);
    const canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = 2;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve));
    d.items.add(new File([blob], 'a.png', { type: 'image/png' }));
    f.files = d.files;
    f.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 80; i++) {
      await S(25);
      const img = f.closest('label').querySelector('img');
      if (img?.complete && img.naturalWidth === size && !f.value) return img.src;
    }
    bad('không xem được ảnh ' + id);
  };
  const form = async (k, go, w, xau) => {
    await fill(k + '-viec', xau); await hit(go); ok(k + ' chặn câu mẫu', has('yêu cầu cơ bản') || has('tính cách'));
    await fill(k + '-viec', 'Hỏi lại báo giá cao, nhà cung cấp giảm');
    const url = await photo(k + '-anh'); ok(k + ' hiện ảnh', has('Đổi ảnh'));
    if (k === 'good') ok('đổi ảnh cùng tên', url !== await photo(k + '-anh', 8));
    await hit(go); ok(k + ' đòi ngày', has('Thiếu ngày')); await fill(k + '-ngay', '2026-12-08');
    if (w) { await hit(go); ok(k + ' đòi người', has('Chưa chọn người')); if (w === 'Trang') { await hit('Người khác'); await fill(k + '-ai', 'tra'); } await hit(w); }
    await hit(go, 900);
  };
  await hit('Đăng nhập', 80);
  ok('chặn đăng nhập lặp', find('Đang đăng nhập')?.disabled);
  await S(820); ok('hỏi kiểu', has('Chọn giao diện'));
  if (style) { [...el.querySelectorAll('button')].find((b) => b.textContent.includes(style)).click(); await S(100); }
  await hit('Dùng giao diện này', 600); await hit('Tôi đã đọc', 900);
  for (const t of ['Đã thêm', 'Để sau', 'Để sau']) if (find(t)) await hit(t, 600);
  ok('có tab Cài đặt', !!find('Cài đặt')); const theme = { 'Quen thuộc': 'A', 'Tối giản': 'B', 'Nhiều màu': 'C' }[style || 'Tối giản'];
  ok('trang chủ đúng phong cách ' + theme, el.firstElementChild.classList.contains(theme) && !!find('Tự đánh giá'));
  ok('vùng chạm trang chủ', [...el.querySelectorAll('button')].every((b) => b.offsetWidth >= 44 && b.offsetHeight >= 44));
  await hit('Một phần'); await hit('Tự đánh giá', 400); await hit('Tiếp', 400);
  await form('good', 'Tiếp', 'Trang', 'Hoàn thành nhiệm vụ được giao'); ok('sang hạn chế', has('Hạn chế trong kỳ'));
  await hit('Quay lại', 350);
  const preview = el.querySelector('.shot img');
  await preview?.decode();
  ok('quay lại còn ảnh và ngày', preview?.naturalWidth === 8 && el.querySelector('#good-ngay').value === '2026-12-08');
  await hit('Tiếp', 350);
  await form('bad', 'Tiếp', 'Không có', 'Còn nể nang, chưa mạnh dạn nêu ý kiến'); ok('không cần người xác nhận, sang cam kết', has('Cam kết cho kỳ tới'));
  await fill('neu', 'báo giá cao hơn'); await fill('thi', 'rút kinh nghiệm'); await hit('Nộp tự đánh giá', 900); ok('chặn cam kết sáo', has('Chưa cụ thể'));
  await fill('thi', 'hỏi lại trước khi trình ký'); await hit('Nộp tự đánh giá', 1000); ok('nộp xong vào nhận xét', has('Dũng và quản trị viên'));
  await hit('Bỏ qua ưu điểm'); await form('pb', 'Gửi nhận xét', null, 'Thái độ kém với mọi người'); ok('sang người kế', has('Hà và quản trị viên'));
  for (let q = 0; q < 5; q++) await hit('Kỳ này không làm việc cùng', 900); ok('xong cả nhóm', has('xong cả nhóm'));
  const main = el.querySelector('main');
  main.scrollTop = main.scrollHeight;
  const top = main.scrollTop;
  await hit('Nhận xét bạn nhận được', 350); await hit('Quay lại', 350);
  ok('giữ vị trí cuộn nhóm', Math.abs(el.querySelector('main').scrollTop - top) < 2);
  await hit('Khảo sát', 300); await hit('Bắt đầu khảo sát', 300); for (let i = 0; i < 9 && !has('Làm lại') && !has('Đọc lại'); i++) await hit('Đồng ý', 350); ok('bắt bấm bừa', has('Làm lại từ') || has('Đọc lại'));
  await hit('Làm lại', 300); while (find('Câu trước')) await hit('Câu trước', 300);
  await hit('Cải tiến', 300); await hit('Đề xuất', 300); await fill('kd', 'Gửi lịch lô về mỗi sáng'); await hit('Gửi đề xuất', 80);
  ok('chặn gửi đề xuất lặp', find('Đang gửi')?.disabled);
  await S(820); ok('gửi đề xuất', has('Gửi lịch lô về'));
  await hit(theme === 'B' ? 'Hôm nay' : 'Trang chủ', 300); await hit('Bình chọn', 400); ok('mở bình chọn', has('Ghi nhận đồng nghiệp') && has('Được Phòng ghi nhận'));
  await hit('Gửi phiếu'); ok('đòi chọn người', has('Chưa chọn người'));
  await hit('Người khác'); await fill('bc-ai', 'tra'); await hit('Trang'); await fill('bc-ly-do', 'Rất nhiệt tình'); await hit('Gửi phiếu'); ok('chặn khen chung chung', has('Chưa nêu việc cụ thể'));
  await fill('bc-ly-do', 'Làm mẫu email hỏi giá chung cho nhà cung cấp mới'); await hit('Dùng ngôi sao'); await hit('Gửi phiếu'); ok('sao cần lý do dài', has('ít nhất 50'));
  await fill('bc-ly-do', 'Làm mẫu email hỏi giá chung cho nhà cung cấp mới, báo giá về so sánh được ngay'); await hit('Gửi phiếu', 900); ok('gửi phiếu', has('Đã gửi phiếu bình chọn'));
  ok('vùng chạm trang chủ có bình chọn', [...el.querySelectorAll('button')].every((b) => b.offsetWidth >= 44 && b.offsetHeight >= 44));
  await hit('Bình chọn', 400); ok('mở lại còn phiếu', has('Cập nhật phiếu tuần này') && el.querySelector('#bc-ly-do').value.includes('so sánh') && has('Tuần 15/12'));
  await hit('Cài đặt', 300); ok('Cài đặt có cam kết', has('Cam kết của bạn')); await hit('Giao diện', 300);
  return out;
}

// Bấm thử màn admin: mở /admin rồi chạy (await import('/tests/click.js')).admin()
export async function admin() {
  const out = (window.__out = []), S = (ms) => new Promise((r) => setTimeout(r, ms)), el = document.getElementById('root'), has = (t) => el.textContent.includes(t);
  const bad = (n) => { out.push('SAI ' + n + ' :: ' + el.innerText.slice(0, 150).replace(/\n/g, ' | ')); throw new Error(out.at(-1)); }, ok = (n, c) => (c ? out.push('OK ' + n) : bad(n));
  const hit = async (t, ms = 200) => { const b = [...el.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(t) || x.getAttribute('aria-label') === t); if (!b) return bad('thiếu nút ' + t); b.click(); await S(ms); };
  const fill = async (id, v) => { const i = el.querySelector('#' + id); if (!i) return bad('thiếu ô ' + id); Object.getOwnPropertyDescriptor((i.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement).prototype, 'value').set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); await S(60); };
  const phone = innerWidth < 900, more = async (t) => { if (phone) await hit('Cài đặt'); await hit(t); };
  ok('tổng quan', has('người chưa tự đánh giá') && has('Sourcing')); ok('không tràn ngang', document.documentElement.scrollWidth <= innerWidth);
  await hit('Phiếu');
  if (phone) {
    await hit('Tất cả');
    const list = el.querySelector('main');
    list.scrollTop = list.scrollHeight;
    const top = list.scrollTop;
    await hit('Hạn chế'); await hit('Quay lại');
    ok('giữ vị trí cuộn phiếu', Math.abs(el.querySelector('main').scrollTop - top) < 2);
    await hit('Cần xem'); await hit('Hạn chế');
  } ok('đọc phiếu', has('Xác nhận') && !has('PO0000')); await hit('Trả lại'); ok('đòi lý do', has('Chọn lý do')); await hit('Nhận xét về tính cách'); await hit('Trả lại'); ok('trả phiếu', has('Đã trả lại'));
  await hit('Kết quả'); ok('kết quả', has('Phản hồi về kết quả làm việc') && has('Kế toán'));
  await hit(phone ? 'Cải tiến' : 'Đề xuất cải tiến'); if (phone) await hit('Có mẫu email'); await hit('Thử nghiệm'); await fill('tl', ''); await hit('Gửi phản hồi'); ok('đòi viết trả lời', has('Nhập nội dung phản hồi')); await fill('tl', 'Trang làm mẫu, xong 20/12'); await hit('Gửi phản hồi'); ok('trả lời đề xuất', has('Đã gửi phản hồi'));
  await more('Chia nhóm'); await hit('Linh'); ok('sửa tên và quyền', has('Tên hiển thị') && has('Bỏ quyền quản trị')); await hit('Chuyển vào'); ok('chuyển nhóm', has('Đã chuyển Linh')); await fill('nhommoi', 'Thử'); await hit('Thêm nhóm'); ok('thêm nhóm', has('Đã thêm nhóm'));
  if (phone) await hit('Quay lại'); await hit('Kỳ đánh giá và lịch'); ok('kỳ và lịch', has('Đánh giá kỳ 2'));
  if (phone) { await hit('Kỳ này'); await hit('Bình chọn tháng'); } else await hit('Bình chọn');
  ok('bình chọn', has('An và Bình bầu cho nhau') && has('Lý do đề cử Hà')); ok('bình chọn không tràn ngang', document.documentElement.scrollWidth <= innerWidth);
  await hit('2. Quân'); ok('xem lý do người khác', has('Lý do đề cử Quân')); await hit('Chọn Quân'); ok('chốt người được ghi nhận', has('Đã chọn Quân') && has('Quân được ghi nhận'));
  await hit('Tháng 11'); ok('tháng trước', has('Hà được ghi nhận tháng 11')); await hit('x3'); ok('đổi hệ số', has('Ngôi sao tính x3'));
  if (phone) { await hit('Quay lại'); await hit('Đánh giá hiệu suất'); await hit('Quân'); } else { await hit('Đánh giá hiệu suất'); await hit('Quân'); }
  ok('chấm hiệu suất', has('Quân, nhóm Nhập khẩu') && has('5. Xuất sắc')); await hit('Lưu đánh giá'); ok('đòi chọn điểm', has('Chọn điểm trước'));
  await hit('4. Tốt'); await fill('nxhs', 'Gộp file theo dõi đơn hàng cho cả nhóm'); await hit('Lưu đánh giá'); ok('lưu điểm', has('Đã lưu đánh giá của Quân') && has('4, tốt'));
  ok('chấm không tràn ngang', document.documentElement.scrollWidth <= innerWidth);
  return out;
}
