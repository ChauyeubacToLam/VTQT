// Bấm thử trên bản dữ liệu mẫu. Có thể truyền 'Êm', 'Thoáng' hoặc 'Vui'.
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
    await fill(k + '-viec', xau); await hit(go); ok(k + ' chặn câu mẫu', has('Đó là mức') || has('tính cách'));
    await fill(k + '-viec', 'Hỏi lại báo giá cao, nhà cung cấp giảm'); await hit(go); ok(k + ' đòi ảnh', has('Thiếu ảnh'));
    const url = await photo(k + '-anh'); ok(k + ' hiện ảnh', has('Đổi ảnh'));
    if (k === 'good') ok('đổi ảnh cùng tên', url !== await photo(k + '-anh', 8));
    await hit(go); ok(k + ' đòi ngày', has('Thiếu ngày')); await fill(k + '-ngay', '2026-12-08');
    if (w) { await hit(go); ok(k + ' đòi người', has('Chưa có người')); if (w === 'Trang') { await hit('Người khác'); await fill(k + '-ai', 'tra'); } await hit(w); }
    await hit(go, 900);
  };
  await hit('Đăng nhập', 80);
  ok('chặn đăng nhập lặp', find('Đang đăng nhập')?.disabled);
  await S(820); ok('hỏi kiểu', has('Bạn thích kiểu nào'));
  if (style) { [...el.querySelectorAll('button')].find((b) => b.textContent.includes(style)).click(); await S(100); }
  await hit('Dùng kiểu này', 600); await hit('Tôi đã đọc', 900);
  for (const t of ['Tôi đã thêm', 'Để sau', 'Để sau']) if (find(t)) await hit(t, 600);
  ok('có tab Cài đặt', !!find('Cài đặt')); const theme = { 'Êm': 'A', 'Thoáng': 'B', 'Vui': 'C' }[style || 'Thoáng'];
  ok('trang chủ đúng phong cách ' + theme, el.firstElementChild.classList.contains(theme) && !!find('Tự phê'));
  ok('vùng chạm trang chủ', [...el.querySelectorAll('button')].every((b) => b.offsetWidth >= 44 && b.offsetHeight >= 44));
  await hit('Một phần'); await hit('Tự phê', 400); await hit('Tiếp', 400);
  await form('good', 'Tiếp', 'Trang', 'Hoàn thành nhiệm vụ được giao'); ok('sang nhược điểm', has('Nhược điểm của'));
  await hit('Quay lại', 350);
  const preview = el.querySelector('.shot img');
  await preview?.decode();
  ok('quay lại còn ảnh và ngày', preview?.naturalWidth === 8 && el.querySelector('#good-ngay').value === '2026-12-08');
  await hit('Tiếp', 350);
  await form('bad', 'Tiếp', 'Mai', 'Còn nể nang, chưa mạnh dạn nêu ý kiến'); ok('sang lời hứa', has('Hứa một việc'));
  await fill('neu', 'báo giá cao hơn'); await fill('thi', 'rút kinh nghiệm'); await hit('Nộp tự phê', 900); ok('chặn lời hứa sáo', has('Còn chung chung'));
  await fill('thi', 'hỏi lại trước khi trình ký'); await hit('Nộp tự phê', 1000); ok('nộp xong vào phê bình', has('Dũng và admin'));
  await hit('Chưa có ưu điểm'); await form('pb', 'Gửi góp ý', null, 'Thái độ kém với mọi người'); ok('sang người kế', has('Hà và admin'));
  for (let q = 0; q < 5; q++) await hit('Kỳ này chưa làm chung', 900); ok('xong cả nhóm', has('Xong cả nhóm'));
  const main = el.querySelector('main');
  main.scrollTop = main.scrollHeight;
  const top = main.scrollTop;
  await hit('Góp ý bạn nhận được', 350); await hit('Quay lại', 350);
  ok('giữ vị trí cuộn nhóm', Math.abs(el.querySelector('main').scrollTop - top) < 2);
  await hit('Khảo sát', 300); await hit('Tôi sẽ đọc kỹ', 300); for (let i = 0; i < 9 && !has('Khoan'); i++) await hit('Đồng ý', 350); ok('bắt bấm bừa', has('Khoan'));
  await hit('Làm lại', 300); await hit('Câu trước', 300);
  await hit('Kaizen', 300); await hit('Đề xuất', 300); await fill('kd', 'Gửi lịch lô về mỗi sáng'); await hit('Gửi đề xuất', 80);
  ok('chặn gửi Kaizen lặp', find('Đang gửi')?.disabled);
  await S(820); ok('gửi Kaizen', has('Gửi lịch lô về'));
  await hit('Cài đặt', 300); ok('Cài đặt có lời hứa', has('Lời hứa của bạn')); await hit('Phong cách', 300);
  return out;
}

// Bấm thử màn admin: mở /admin rồi chạy (await import('/tests/click.js')).admin()
export async function admin() {
  const out = (window.__out = []), S = (ms) => new Promise((r) => setTimeout(r, ms)), el = document.getElementById('root'), has = (t) => el.textContent.includes(t);
  const bad = (n) => { out.push('SAI ' + n + ' :: ' + el.innerText.slice(0, 150).replace(/\n/g, ' | ')); throw new Error(out.at(-1)); }, ok = (n, c) => (c ? out.push('OK ' + n) : bad(n));
  const hit = async (t, ms = 200) => { const b = [...el.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(t) || x.getAttribute('aria-label') === t); if (!b) return bad('thiếu nút ' + t); b.click(); await S(ms); };
  const fill = async (id, v) => { const i = el.querySelector('#' + id); if (!i) return bad('thiếu ô ' + id); Object.getOwnPropertyDescriptor((i.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement).prototype, 'value').set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); await S(60); };
  const phone = innerWidth < 900, more = async (t) => { if (phone) await hit('Cài đặt'); await hit(t); };
  ok('tổng quan', has('người chưa tự phê') && has('Sourcing')); ok('không tràn ngang', document.documentElement.scrollWidth <= innerWidth);
  await hit('Phiếu');
  if (phone) {
    await hit('Tất cả');
    const list = el.querySelector('main');
    list.scrollTop = list.scrollHeight;
    const top = list.scrollTop;
    await hit('Nhược điểm'); await hit('Quay lại');
    ok('giữ vị trí cuộn phiếu', Math.abs(el.querySelector('main').scrollTop - top) < 2);
    await hit('Cần xem'); await hit('Nhược điểm');
  } ok('đọc phiếu', has('Xác nhận') && !has('PO0000')); await hit('Nhờ viết lại'); ok('đòi lý do', has('Chọn một lý do')); await hit('Nói về tính cách'); await hit('Nhờ viết lại'); ok('trả phiếu', has('Đã trả lại'));
  await hit('Kết quả'); ok('kết quả', has('Rõ việc, biết kết quả') && has('Kế toán'));
  await hit(phone ? 'Kaizen' : 'Trả lời Kaizen'); if (phone) await hit('Có mẫu email'); await hit('Làm thử'); await fill('tl', ''); await hit('Gửi trả lời'); ok('đòi viết trả lời', has('Viết vài chữ')); await fill('tl', 'Trang làm mẫu, xong 20/12'); await hit('Gửi trả lời'); ok('trả lời Kaizen', has('Đã trả lời đề xuất'));
  await more('Chia nhóm'); await hit('Linh'); ok('sửa tên và quyền', has('Tên hiển thị') && has('Thôi làm admin')); await hit('Chuyển vào'); ok('chuyển nhóm', has('Đã chuyển Linh')); await fill('nhommoi', 'Thử'); await hit('Thêm nhóm'); ok('thêm nhóm', has('Đã thêm nhóm'));
  if (phone) await hit('Quay lại'); await hit('Kỳ và lịch nhắc'); await hit('Lưu lịch họp'); ok('đòi giờ họp', has('Chọn ngày giờ')); await fill('hop', '2026-12-17T10:00'); await hit('Lưu lịch họp'); ok('lưu lịch họp', has('Đã lưu lịch họp'));
  return out;
}
