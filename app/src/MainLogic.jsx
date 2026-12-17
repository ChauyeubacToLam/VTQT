import React from 'react';
import View from './MainView.jsx';
import { act } from './api.js';
const INK = 'var(--fg)', NAVY = 'var(--ac)', SOFT = 'var(--soft)', WARN = 'var(--warn)', OK = 'var(--ok)', GREEN = 'var(--good)', RED = 'var(--bad)', GREY = 'var(--mut)';
const AGREE = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Phân vân', 'Đồng ý', 'Hoàn toàn đồng ý'];
const OFTEN = ['Không bao giờ', 'Hiếm khi', 'Thỉnh thoảng', 'Thường xuyên', 'Luôn luôn'];
const WAIT = ['Planning', 'Log', 'Kho', 'IQC', 'Kế toán', 'ERP', 'Người duyệt', 'Nhà cung cấp', 'Không chờ ai'];
// Câu 1 tới 31, dịch sát câu gốc. Nguồn và cách tính ở supabase/migrations/20261218000900_original_items.sql.
const Q = [
  'Công việc cho tôi cơ hội dùng sáng kiến hoặc óc phán đoán của riêng mình khi thực hiện công việc.',
  'Công việc cho phép tôi tự đưa ra nhiều quyết định.',
  'Công việc cho tôi quyền tự chủ đáng kể khi ra quyết định.',
  'Công việc đòi hỏi nhiều kỹ năng khác nhau.',
  'Công việc đòi hỏi tôi sử dụng nhiều kỹ năng khác nhau để hoàn thành.',
  'Công việc đòi hỏi tôi sử dụng một số kỹ năng phức tạp hoặc trình độ cao.',
  'Công việc đòi hỏi sử dụng một số kỹ năng.',
  'Tôi nhận được nhiều thông tin từ quản lý và đồng nghiệp về kết quả công việc của mình.',
  'Những người khác trong tổ chức, như quản lý và đồng nghiệp, cung cấp thông tin về hiệu quả (ví dụ: chất lượng và số lượng) công việc của tôi.',
  'Tôi nhận được phản hồi về kết quả làm việc từ những người khác trong tổ chức (như quản lý hoặc đồng nghiệp).',
  'Để xác nhận bạn đang đọc câu hỏi, hãy chọn "Đồng ý".',
  'Công việc cho tôi cơ hội xây dựng tình bạn thân thiết.',
  'Trong công việc, tôi có dịp làm quen với người khác.',
  'Trong công việc, tôi có cơ hội gặp gỡ người khác.',
  'Cấp trên của tôi quan tâm tới đời sống của những người làm việc dưới quyền.',
  'Những người làm cùng tôi quan tâm tới cá nhân tôi.',
  'Những người làm cùng tôi thân thiện.',
  'Tôi có đủ nguồn lực cần thiết để làm việc hiệu quả (ví dụ: thiết bị, đào tạo, thông tin, hỗ trợ kỹ thuật).',
  'Tôi phải làm những việc không cần thiết, hoặc lẽ ra làm dễ hơn nếu mọi thứ được sắp xếp tốt hơn.',
  'Trong nhóm này, nếu bạn mắc lỗi thì lỗi đó thường bị dùng để chống lại bạn.',
  'Các thành viên trong nhóm này có thể nêu ra vấn đề và những chuyện khó nói.',
  'Người trong nhóm này đôi khi gạt bỏ người khác vì họ khác biệt.',
  'Trong nhóm này, chấp nhận rủi ro là an toàn.',
  'Rất khó nhờ các thành viên khác trong nhóm này giúp đỡ.',
  'Không ai trong nhóm này cố ý làm điều gì phá hỏng nỗ lực của tôi.',
  'Khi làm việc với các thành viên trong nhóm này, kỹ năng và tài năng riêng của tôi được coi trọng và sử dụng.',
  'Bạn có cảm thấy khối lượng công việc nặng, có rất nhiều việc phải làm không?',
  'Bạn có gặp những kỳ vọng trái ngược nhau về việc mình cần làm ở nơi làm việc không?',
  'Bạn có cảm thấy bực bội khi đang làm việc không?',
  'Công việc của bạn thường phải chờ bộ phận nào nhất?',
  'Nếu được thay đổi một điều trong cách làm việc của Phòng, bạn sẽ đổi gì?'
];
// Câu kiểm tra; cặp câu cùng nghĩa trong một thang gốc, trả lời cách nhau từ 3 mức là chưa đọc kỹ.
const AG = 25, OF = 28, PICK = 29, OPEN = 30, CHECK = 10, PAIRS = [[1, 2], [3, 6], [7, 9]];
// Phiếu tháng: đảo thứ tự trong từng thang (đồng ý rồi tới tần suất), câu 24, 25 luôn ở cuối. Trả về chỉ số câu theo vị trí hiện.
const mix = (a) => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
const deal = (form) => { const q = form.map((x) => x - 1); return [...mix(q.filter((k) => k <= AG)), ...mix(q.filter((k) => k > AG)), PICK, OPEN]; };
const ALL = Array.from({ length: 31 }, (_, k) => k);
// Vị trí câu kiểm tra, câu cuối có thang điểm, các cặp xuôi ngược có trong phiếu.
const shape = (O) => ({ check: O.indexOf(CHECK), last: O.length - 3, pairs: PAIRS.filter((p) => p.every((k) => O.includes(k))).map((p) => p.map((k) => O.indexOf(k))) });
// Dò trả lời bừa. ans: {chỉ số câu: 0..4}, ms: thời gian từng câu. Trả về null nếu ổn.
function inspect(ans, ms, upto, f) {
  const ids = []; for (let k = 0; k <= upto; k++) if (k !== f.check && ans[k] !== undefined) ids.push(k);
  const a = ids.map((k) => ans[k]), n = a.length;
  let run = 1; for (let k = n - 1; k > 0 && a[k] === a[k - 1]; k--) run++;
  if (run >= 9) return { why: 'run', from: ids[n - 9] };
  if (n >= 10) {
    const t = a.slice(-10), w = { from: ids[n - 10] };
    if (new Set(t).size > 1 && [2, 3, 4].some((p) => t.every((x, k) => k < p || x === t[k - p]))) return { why: 'loop', ...w };
    if (t.every((x, k) => !k || Math.abs(x - t[k - 1]) === 1)) return { why: 'loop', ...w };
  }
  const q = ids.slice(-8).map((k) => ms[k]).filter((x) => x !== undefined);
  if (q.length === 8 && q.reduce((x, y) => x + y, 0) / 8 < 2000) return { why: 'fast', from: ids[n - 8] };
  if (upto >= f.last) {
    if (ans[f.check] !== 3) return { why: 'check', fix: [f.check - 2, f.check - 1, f.check, f.check + 1].filter((k) => k >= 0 && k <= f.last) };
    const bad = f.pairs.find(([x, y]) => Math.abs(ans[x] - ans[y]) >= 3);
    if (bad) return { why: 'pair', fix: bad };
  }
  return null;
}
const PLAIN = /(hoàn thành (tốt |xuất sắc )?(các |mọi |những )?(nhiệm vụ|công việc)|được giao|đúng giờ|chấp hành|đi làm đầy đủ)/i;
const TRAIT = /(lười|thái độ|vô trách nhiệm|ích kỷ|bảo thủ|khó chịu|kém cỏi|tính cách|nể nang|mạnh dạn|rụt rè|nhút nhát|nóng tính|thiếu tự tin|chủ quan)/i;
const PRAISE = /(nhiệt tình|chăm chỉ|hoàn thành tốt|có trách nhiệm|vui vẻ|hòa đồng|tận tâm|nỗ lực|cố gắng)/i;
const VAGUE = /(cố gắng|rút kinh nghiệm|cần cải thiện|chú ý hơn|cẩn thận hơn|nỗ lực|nhiệt tình|chăm chỉ|hoàn thành tốt|có trách nhiệm)/i;
const CODE = /^(PO\d{8}|NMP\d{5})$/i, KINDS = ['Ngày', 'Tiền', 'Số lần', 'Không đo được'], UNITS = ['ngày', 'đồng', 'lần'];
let PHONG = ['An', 'Bình', 'Cường', 'Giang', 'Hải', 'Khánh', 'Lan', 'Minh', 'Nam', 'Oanh', 'Phúc', 'Sơn', 'Trang', 'Tú', 'Uyên', 'Việt', 'Xuân', 'Yến', 'Đức'], MATES = ['Dũng', 'Hà', 'Mai', 'Quân', 'Thảo', 'Vinh'];
let IDEAS = [
  { id: 'a', title: 'Planning ghi luôn đơn này cho chuyền nào khi gửi yêu cầu mua', st: 1, note: 'còn 3 ngày để phản hồi', n: 9, why: 'Không biết đơn nào gấp thật nên đơn nào cũng giục như nhau.', gain: 'Nhanh hơn', reply: 'Đang hỏi Planning xem thêm cột này vào kế hoạch tháng 1 được không.' },
  { id: 'b', title: 'Gửi Kho danh sách lô về trong ngày trước 8 giờ 30', st: 2, note: 'tới 31/12, Hà theo dõi', n: 7, why: 'Kho không xếp được người nhận hàng.', gain: 'Nhanh hơn, bớt căng thẳng', reply: 'Làm thử ở nhóm Nhập khẩu trước. Cuối tháng xem số lô phải chờ dỡ.' },
  { id: 'c', title: 'Một danh mục hồ sơ thanh toán dùng chung với Kế toán', st: 3, note: 'từ 01/12', n: 12, why: 'Mỗi bên giữ một danh mục nên hồ sơ hay bị trả.', gain: 'Ít sai sót', reply: 'Đã thống nhất với Kế toán. File nằm trong thư mục hồ sơ của Phòng.' },
  { id: 'd', title: 'Bỏ bản cứng khi trình PO giá trị nhỏ', st: -1, note: 'Kế toán cần chữ ký gốc để quyết toán', n: 5, why: 'In và chờ ký mất nửa ngày cho đơn vài trăm nghìn.', gain: 'Nhanh hơn', reply: 'Chưa làm được vì Kế toán cần chữ ký gốc. Sẽ hỏi lại khi có chữ ký số.' }
];
const STAGES = ['Mới gửi', 'Đang xem xét', 'Thử nghiệm', 'Đã áp dụng'];
let INBOX = [
  { good: true, text: 'Báo Kho trước một ngày nên dỡ hàng xong ngay trong sáng.', ev: '26/11. Dỡ xong sớm 1 ngày' },
  { good: false, text: 'Gửi bộ chứng từ cho Log thiếu packing list.', ev: '21/11. Log hỏi lại 2 lần' },
  { good: true, text: 'Chỉ cách tính trọng lượng tính cước cho người mới.', ev: '18/11' },
  { good: false, text: 'Trả lời tin nhắn của Kho sau hơn một ngày.', ev: '25/11. Trễ 1 ngày' }
];
let ASKS = [
  { who: 'Hà', kind: 'ưu điểm', text: 'Hỏi lại báo giá cao hơn lần trước, nhà cung cấp giảm về giá cũ.', fact: '04/12. Giảm 2.800.000 đồng' },
  { who: 'Quân', kind: 'hạn chế', text: 'Nộp hồ sơ thanh toán thiếu C/O.', fact: '08/12. Bị trả 2 lần' },
  { who: 'Thảo', kind: 'ưu điểm', text: 'Gọi hãng tàu đổi lịch, lô không phải lưu bãi.', fact: '05/12. Sớm 2 ngày' }
];
let ISSUES = [['Hồ sơ nộp Kế toán thiếu C/O', '4 người nêu, 6 lần bị trả'], ['Báo IQC muộn sau khi hàng về', '3 người nêu'], ['Không báo bên cần hàng khi lô bị trễ', '2 người nêu'], ['PO chờ duyệt quá 5 ngày', '2 người nêu']];
const D_ICON = { me: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', home: 'M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z', survey: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', hub: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', vote: 'M12 3.5l2.6 5.3 5.9.9-4.250 4.100 1 5.800L12 16.900 6.750 19.600l1-5.800L3.500 9.700l5.900-.9z', kaizen: 'M9.5 18h5M10.500 21h3M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z' };
const TAB_OF = { vote: 'home', home: 'home', me: 'me', daily: 'home', survey: 'survey', results: 'survey', hub: 'hub', inbox: 'hub', confirm: 'hub', kaizen: 'kaizen', kview: 'kaizen' };
const BACK = { vote: 'home', daily: 'home', results: 'survey', self: 'hub', peer: 'hub', inbox: 'hub', confirm: 'hub', kform: 'kaizen', kview: 'kaizen' };
const TOPICS = [[{ t: 'Phát hiện sai sót', v: 'phát hiện sai sót', q: 'Sai ở đâu, xử lý thế nào?', e: 'Hóa đơn lệch số lượng, báo nhà cung cấp sửa trước khi nộp Kế toán', k: 0 }, { t: 'Thương lượng được giá', v: 'thương lượng được giá', q: 'Nói gì mà họ giảm?', e: 'So với giá lần trước, họ giảm về mức cũ', k: 1 }, { t: 'Đưa hàng về sớm', v: 'đưa hàng về sớm', q: 'Làm gì để sớm hơn?', e: 'Gửi label trước khi họ đóng hàng', k: 0 }, { t: 'Giúp đồng nghiệp', v: 'giúp đồng nghiệp', q: 'Giúp ai, việc gì?', e: 'Chỉ Vinh cách tính trọng lượng tính cước', k: 2 }, { t: 'Đổi cách làm', v: 'đổi cách làm cho gọn', q: 'Trước làm sao, giờ làm sao?', e: 'Gộp hai file theo dõi thành một', k: 2 }], [{ t: 'Hồ sơ bị trả lại', v: 'để hồ sơ bị trả lại', q: 'Thiếu gì, vì sao sót?', e: 'Thiếu C/O vì không kiểm trước khi nộp', k: 2 }, { t: 'Báo trễ cho bên khác', v: 'báo trễ cho bên khác', q: 'Báo trễ cho ai, chuyện gì?', e: 'Gửi Kho lịch dỡ hàng trễ, Kho không xếp được người', k: 0 }, { t: 'Mua giá cao hơn', v: 'mua giá cao hơn lần trước', q: 'Vì sao không hỏi lại?', e: 'Thấy giá cao mà ngại hỏi, vẫn trình ký', k: 1 }, { t: 'Phải làm lại PO', v: 'phải làm lại PO', q: 'Sai chỗ nào?', e: 'Nhập nhầm đơn vị tính', k: 2 }, { t: 'Thiếu hồ sơ lưu', v: 'lưu thiếu hồ sơ', q: 'Thiếu file gì?', e: 'Chưa lưu biên bản giao nhận lên OneDrive', k: 2 }]];
const LOOKS = { B: { name: 'Tối giản', note: 'Chữ lớn, nhiều khoảng trống', bg: '#FFFFFF', c1: 'none', c1t: '#0E1230', c2: '#F1F2F9', c3: '#0E1230', h1: '40px', h3: '16px', r: '8px', ff: 'Newsreader, Georgia, serif', fw: 500 }, A: { name: 'Quen thuộc', note: 'Giống các ứng dụng có sẵn trên iPhone', bg: '#F2F3F8', c1: '#FFFFFF', c1t: '#11131F', c2: '#FFFFFF', c3: '#2233CC', h1: '34px', h3: '18px', r: '9px', ff: 'Inter, system-ui, sans-serif', fw: 700 }, C: { name: 'Nhiều màu', note: 'Khối màu lớn, chữ đậm', bg: '#FFFFFF', c1: '#3340F0', c1t: '#FFFFFF', c2: '#FFD447', c3: '#16123A', h1: '40px', h3: '18px', r: '14px', ff: 'Bricolage Grotesque, system-ui, sans-serif', fw: 800 } };
let RATINGS = [{ m: 'Tháng 11/2026', text: '4 trên 5, tốt', note: 'Đưa lô hàng gấp về sớm hai ngày, chứng từ gửi Log đầy đủ.' }, { m: 'Tháng 10/2026', text: '3 trên 5, đạt yêu cầu', note: '' }];
let KUDOS = { now: 'Tuần 15/12', week: 'Tuần 15/12 tới 21/12', month: 'Tháng 12', weight: 2, starUsed: false, award: { m: 'Tháng 11', who: 'Hà' }, list: [{ when: 'Tuần 01/12', who: 'Thảo', star: false }, { when: 'Tuần 08/12', who: 'Quân', star: false }] };
let LAST_PROMISE = 'Nếu còn 3 ngày tới ngày tàu chạy mà chưa có C/O, tôi sẽ gọi thẳng nhà cung cấp.';
const BASE = { sub: 0, scr: 'home', enter: '', toast: '', busy: '', kept: null, why: null, i: 0, ans: {}, flip: 0, wish: '', wishOn: true, surveyDone: false, step: 1, selfDone: false, good: {}, bad: {}, iff: '', then: '', mate: 'Dũng', mates: {}, pg: {}, pb: {}, shake: 0, shakeAt: '', rate: {}, asks: {}, side: 0, returned: false, strikes: 0, caught: null, fix: [], ms: {}, picks: [], kTab: 0, votes: {}, mine: [], kid: 'b', problem: '', idea: '', gain: null, ideaMissing: false, email: '', pass: '', waiting: false, off: {}, vote: {}, voted: false };
const PIC = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 132 118%22%3E%3Crect width=%22132%22 height=%22118%22 fill=%22%23D9DCE8%22/%3E%3Cg fill=%22%23fff%22%3E%3Crect x=%2230%22 y=%2214%22 width=%2272%22 height=%2296%22/%3E%3C/g%3E%3Cg fill=%22%239AA0BC%22%3E%3Crect x=%2240%22 y=%2226%22 width=%2240%22 height=%225%22/%3E%3Crect x=%2240%22 y=%2240%22 width=%2252%22 height=%224%22/%3E%3Crect x=%2240%22 y=%2250%22 width=%2252%22 height=%224%22/%3E%3Crect x=%2240%22 y=%2260%22 width=%2234%22 height=%224%22/%3E%3C/g%3E%3C/svg%3E';
const GOOD1 = { topic: 0, day: '2026-12-04', photo: PIC, text: 'Thấy hóa đơn lệch số lượng, báo nhà cung cấp sửa trước khi nộp Kế toán.', wit: 'Hà' };
const BAD1 = { topic: 2, day: '2026-12-08', photo: PIC, text: 'Thấy báo giá cao hơn lần trước mà không hỏi lại, vẫn trình ký.', wit: 'Mai' };
const ZIG = {}; for (let k = 0; k < 12; k++) ZIG[k] = k === 10 ? 3 : (k < 10 ? k : k - 1) % 2 ? 4 : 0;
const DEMOS = {
  pick: { step: 2, kept: 1 }, day: { step: 2, kept: 1, sub: 1, good: { topic: 0, kind: 0, day: '04/12', code: 'PO00001234' } },
  q: { i: 14, ans: { 14: 3 } }, sent: { surveyDone: true },
  zig: { ans: ZIG, i: 11, strikes: 1, caught: { why: 'loop', from: 0 } }, pair: { ans: { ...ZIG, 1: 0, 2: 4 }, i: 22, strikes: 1, caught: { why: 'pair', fix: [1, 2] } },
  good: { step: 2, kept: 1, sub: 3, good: GOOD1 },
  bad: { step: 3, kept: 1, good: GOOD1, bad: { text: 'Còn nể nang trong công việc, chưa mạnh dạn nêu ý kiến', day: '2026-12-08' } },
  badok: { step: 3, kept: 1, sub: 4, good: GOOD1, bad: BAD1 },
  promise: { step: 4, good: GOOD1, bad: BAD1, iff: 'báo giá cao hơn lần mua trước', then: 'hỏi lại nhà cung cấp trước khi trình ký' },
  peers: { selfDone: true, good: GOOD1, bad: BAD1, mates: { 'Hà': 'Đã gửi', 'Mai': 'Bỏ qua' } },
  returned: { selfDone: true, returned: true, good: GOOD1, bad: BAD1 },
  peer: { selfDone: true, side: 1, sub: 2, pb: { day: '2026-12-03', photo: PIC, text: 'Gửi Kho lịch dỡ hàng trễ, Kho không xếp được người.' } }
};

let FORM = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 27, 28, 29], DRAFT = {}, RET = [{ id: 0, self: true, good: false, name: 'Linh', why: 'Không rõ việc cụ thể', days: ['2026-12-01', '2026-12-15'], span: '1 tới 15/12', form: BAD1 }], HAS_PROMISE = true, DAYS = ['2026-12-01', '2026-12-15'], PROMISES = null, SCORES = null, ITEM = 6, L = { cyc: '1 tới 15/12', left: 5, end: '15/12', month: 'Tháng 12, mở tới 20/12', svEnd: '20/12', opens: '22/12', past: 'tháng 11', prev: 'Kỳ 16 tới 30/11', who: 'Linh', whoGroup: 'Linh, nhóm Nhập khẩu', head: 'Phòng đang thiếu phản hồi về kết quả làm việc', count: '22 trên 26 người trả lời, gộp cả Phòng. Thang điểm 1 tới 5.', item: 'Câu thấp nhất, 2,3 điểm', wait: 'Kế toán, rồi tới người duyệt.', meet: '16/12 lúc 14:00', got: '4 nhận xét', back: '', backBad: true };
export const setData = (d) => { ({ FORM, DRAFT, RET, MATES, PHONG, LAST_PROMISE, HAS_PROMISE, DAYS, INBOX, ASKS, ISSUES, PROMISES, IDEAS, SCORES, ITEM, L, KUDOS, RATINGS } = d); };

// Giữ URL gốc cho api.js. Khung xem trước chỉ rộng 132px, kể cả khi chọn ảnh nhiều megapixel.
async function thumbnail(file, url) {
  if (file.size > 512 * 1024 && window.createImageBitmap) {
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { resizeWidth: 396, resizeQuality: 'medium' });
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve));
      if (blob) return blob;
    } catch {
      // Một số phiên bản Safari đọc được qua Image nhưng không qua createImageBitmap.
    } finally { bitmap?.close(); }
  }
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  await image.decode();
}

export default class Employee extends React.Component {
  state = { ...this.props.init };
  render() { return <View r={this.renderVals()} />; }
  run(p) { if (!this.props.demo) Promise.resolve(p()).catch((e) => this.say(e.message)); }
  photos = new Map();
  releasePhoto(url) {
    const preview = this.photos.get(url);
    if (preview && preview !== url) URL.revokeObjectURL(preview);
    URL.revokeObjectURL(url);
    this.photos.delete(url);
  }
  async pickPhoto(key, input) {
    const file = input.files?.[0];
    if (!file || this.state.busy) return;
    input.value = '';
    const url = URL.createObjectURL(file);
    this.photos.set(url, url);
    this.setState({ reading: url });
    try {
      const blob = await thumbnail(file, url);
      if (this.state.reading !== url || !this.photos.has(url)) return;
      if (blob) this.photos.set(url, URL.createObjectURL(blob));
      this.setState((s) => ({ [key]: { ...s[key], photo: url }, reading: '' }));
    } catch {
      if (this.state.reading !== url || !this.photos.has(url)) return;
      this.setState({ reading: '' });
      this.say('Không đọc được ảnh. Vui lòng chọn ảnh khác.');
    }
  }
  componentDidUpdate(prevProps, prev) {
    const s = this.state;
    if (!this.photos.size || s.busy || (prevProps === this.props && prev.reading === s.reading && prev.busy === s.busy &&
        ['good','bad','pg','pb'].every((key) => prev[key]?.photo === s[key]?.photo))) return;
    // Vẫn có thể mở lại và sửa góp ý đã gửi cho một người khác.
    const used = new Set([s.reading, s.good?.photo, s.bad?.photo, s.pg?.photo, s.pb?.photo]);
    for (const draft of Object.values(DRAFT)) {
      used.add(draft.pg?.photo);
      used.add(draft.pb?.photo);
    }
    for (const url of this.photos.keys()) if (!used.has(url)) this.releasePhoto(url);
  }
  componentWillUnmount() {
    clearTimeout(this.tt);
    clearTimeout(this.advance);
    for (const url of this.photos.keys()) this.releasePhoto(url);
  }
  later(fn, ms) { this.advance = setTimeout(fn, ms); }
  now() {
    const p = this.props || {};
    return { ...BASE, ...(p.startScreen ? { scr: p.startScreen } : {}), ...(DEMOS[p.demo] || {}), ...this.state };
  }
  goto(scr, enter, extra) { this.setState({ scr, enter, reading: '', ...(scr === 'peer' ? {} : { redo: null }), ...(extra || {}) }); }
  say(toast) { this.setState({ toast }); clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: '' }), 2400); }
  async send(key, done) {
    if (this.sending || this.state.reading) return;
    const s = this.now();
    const write = {
      login: () => act.login(s), self: () => act.self(s), peer: () => act.peer(s),
      fix: () => act.fix(s), skip: () => act.skip(s), survey: () => act.survey(s, WAIT),
      vote: () => act.kudos(s),
      idea: () => act.idea(s, ['Nhanh hơn', 'Ít sai sót', 'Tiết kiệm chi phí', 'Bớt căng thẳng'][s.gain])
    }[key];
    this.sending = true;
    this.setState({ busy: key, toast: '' });
    try {
      if (this.props.demo) await new Promise((resolve) => setTimeout(resolve, 500));
      else await write();
      done();
      if (!this.props.demo && ['login', 'idea', 'self', 'fix', 'vote'].includes(key)) await this.props.reload();
    } catch (e) {
      this.say(e.message || 'Không gửi được.');
    } finally {
      this.sending = false;
      this.setState({ busy: '' });
    }
  }
  look(s, T) { s.picked ? this.goto('me', 'sb') : this.goto('consent', 'sf', { theme: T, picked: true }); }
  next(mates, msg) { const nx = MATES.find((m) => !mates[m]); this.goto(nx ? 'peer' : 'hub', nx ? 'sf' : 'sb', { mates, ...(nx ? { mate: nx, pg: {}, pb: {}, side: 0, pDir: '', shakeAt: '' } : {}) }); this.say(nx ? msg : 'Đã nhận xét xong cả nhóm.'); }
  renderVals() {
    const s = this.now(), set = (o) => this.setState(o), type = (k) => (e) => set({ [k]: e.target.value });
    const paint = (on) => ({ on, bg: on ? 'var(--pick)' : SOFT, fg: on ? 'var(--pickfg)' : INK });
    const list = (key, labels, extra) => labels.map((label, k) => ({ label, ...paint(s[key] === k), pick: () => set({ [key]: k, ...(key === 'kept' ? { keptAt: s.scr } : {}) }) }));
    const nudge = (at) => set({ shake: s.shake + 1, shakeAt: at });
    const shakeCls = (at) => (s.shakeAt === at ? (s.shake % 2 ? 'ka' : 'kb') : '');
    const T = s.theme || (this.props && this.props.theme) || 'B', isC = T === 'C', go = {};
    ['login', 'style', 'consent', 'install', 'notify', 'home', 'me', 'daily', 'vote', 'survey', 'results', 'hub', 'inbox', 'confirm', 'kaizen', 'kform'].forEach((k) => { go[k] = () => this.goto(k, TAB_OF[k] && TAB_OF[s.scr] && TAB_OF[k] !== TAB_OF[s.scr] ? 'st' : 'sf'); });
    go.kform = () => this.goto('kform', 'sf', { fromResults: s.scr === 'results' });
    const cycleOpen = !!DAYS[0], surveyActive = !!L.opens;
    const inst = go.install; go.install = () => { this.run(act.agree); inst(); }; const out = go.login; go.login = () => { this.run(async () => { await act.logout(); this.props.reload(); }); out(); };
    go.self = () => !cycleOpen ? go.hub() : this.goto('self', 'sf', !s.selfDone && (s.kept === 0 || !HAS_PROMISE) ? { step: 2, sub: 0, shakeAt: '' } : s.selfDone ? { step: 2, sub: 0, shakeAt: '' } : { sub: 0, shakeAt: '' });
    const v = {}; ['login', 'style', 'consent', 'install', 'notify', 'home', 'me', 'daily', 'survey', 'question', 'results', 'hub', 'self', 'peer', 'inbox', 'confirm', 'caught', 'void', 'kaizen', 'kform', 'kview', 'vote'].forEach((k) => { v[k] = s.scr === k; });

    const WARNED = (head, body, at) => ({ at: at === undefined ? 2 : at, ok: false, bg: WARN, head, body });
    const judge = (x, good, mate) => {
      const t = (x.text || '').trim(), d = x.day || '';
      if (!t) return WARNED('Chưa có nội dung', 'Mô tả một việc cụ thể trong kỳ.');
      if (good && PLAIN.test(t)) return WARNED('Đây là yêu cầu cơ bản', 'Ưu điểm là phần làm tốt hơn yêu cầu. Nêu một việc cụ thể trong kỳ.');
      if (TRAIT.test(t)) return WARNED('Nội dung đang nói về tính cách', 'Nêu một lần cụ thể: đã làm gì, ảnh hưởng tới việc nào.');
      if (t.length < 20) return WARNED('Nội dung quá ngắn', 'Ghi rõ đã làm gì, với ai.');
      if (!d) return WARNED('Thiếu ngày', 'Chọn ngày việc đó xảy ra.');
      const D = s.redo ? s.redo.days : DAYS;
      if (d < D[0] || d > D[1]) return WARNED('Ngày nằm ngoài kỳ', 'Kỳ này gồm các ngày ' + (s.redo ? s.redo.span : L.cyc) + '.');
      if (!mate && !x.wit && !x.none) return WARNED('Chưa chọn người xác nhận', 'Chọn người biết việc này, hoặc chọn "Không có".');
      return { ok: true, bg: OK, head: '', body: '' };
    };
    const block = (key, o) => { const x = s[key], j = judge(x, o.good, o.mate), put = (o2) => set({ [key]: { ...x, ...o2 } }), out = !!x.other, q = (x.find || '').trim().toLowerCase(); return { ...o, id: key, head: o.head || (o.good ? 'Ưu điểm của ' : 'Hạn chế của ') + o.mate,
      text: x.text || '', setText: (e) => put({ text: e.target.value }), day: x.day || '', setDay: (e) => put({ day: e.target.value }), photo: this.photos.get(x.photo) || x.photo, reading: !!s.reading, setPhoto: (e) => this.pickPhoto(key, e.target),
      needWit: !o.mate, other: out, find: x.find || '', setFind: (e) => put({ find: e.target.value }),
      people: [...MATES.map((label) => ({ label, ...paint(!out && x.wit === label), pick: () => put({ wit: label, other: false, none: false }) })), { label: out && x.wit ? x.wit : 'Người khác', ...paint(out), pick: () => put({ other: true, wit: '', find: '', none: false }) }, { label: 'Không có', ...paint(!!x.none), pick: () => put({ none: true, other: false, wit: '' }) }],
      found: out && q ? PHONG.filter((p) => p.toLowerCase().includes(q)).slice(0, 6).map((label) => ({ label, ...paint(x.wit === label), pick: () => put({ wit: label, none: false }) })) : [],
      j, tell: s.shakeAt === key && !j.ok, shake: shakeCls(key) }; };

    const O = s.ord || ALL, f = shape(O), LAST = f.last, N = O.length, q = O[s.i], n = s.i + 1, opts = q <= AG ? AGREE : q <= OF ? OFTEN : WAIT;
    const step = s.step, anim = (p) => p + (s.flip % 2 ? 'a' : 'b');
    const gate = (key, good, mate, done) => { const j = judge(s[key], good, mate), max = mate ? 3 : 4; return j.ok ? done() : nudge(key); };
    const move = (to) => set({ reading: '', sub: 0, shakeAt: '', step: to, flip: s.flip + 1, sDir: to > step ? 'f' : 'b' });
    const then = s.then.trim();
    const pj = !then ? { ok: false, bg: 'var(--trk)', head: 'Một cam kết là đủ', body: 'Chọn việc bạn tự làm được, không phụ thuộc người khác.' }
      : VAGUE.test(then) ? { ok: false, bg: WARN, head: 'Chưa cụ thể', body: 'Ghi rõ sẽ làm gì: liên hệ ai, gửi gì, trước bao nhiêu ngày.' }
      : s.iff.trim().length < 5 ? { ok: false, bg: WARN, head: 'Thiếu điều kiện', body: 'Ghi rõ khi nào bạn sẽ làm việc này.' }
      : { ok: true, bg: OK, head: 'Đã đủ cụ thể', body: 'Cuối kỳ có thể trả lời ngay là đã làm hay chưa.' };
    const selfBlock = !v.self || (step !== 2 && step !== 3) ? null : step === 2
      ? block('good', { good: true, head: 'Ưu điểm trong kỳ', ph: 'Hỏi lại báo giá cao hơn lần trước, nhà cung cấp giảm về giá cũ', noneLabel: 'Kỳ này không có ưu điểm nổi bật', none: () => move(3) })
      : block('bad', { head: 'Hạn chế trong kỳ', ph: 'Nộp hồ sơ thanh toán mà quên kiểm C/O', noneLabel: 'Kỳ này không có hạn chế đáng kể', none: () => move(4) });
    const nextSelf = () => {
      if (step === 1) return s.kept === null && HAS_PROMISE ? nudge('kept') : move(2);
      if (step === 2) return gate('good', true, '', () => move(3));
      if (step === 3) return gate('bad', false, '', () => move(4));
      if (!pj.ok) return nudge('promise');
      this.send('self', () => { const nx = MATES.find((m) => !s.mates[m]); this.goto(nx && !s.selfDone ? 'peer' : 'hub', 'sf', { selfDone: true, returned: false, mate: nx || s.mate, pg: {}, pb: {}, side: 0, pDir: '', shakeAt: '' }); this.say(nx && !s.selfDone ? 'Đã nộp tự đánh giá. Tiếp theo là nhận xét đồng nghiệp.' : 'Đã lưu.'); });
    };
    const filled = (x) => !!((x.text || '').trim() || x.photo || x.day);
    const turn = (side) => set({ reading: '', sub: 0, shakeAt: '', side, flip: s.flip + 1, pDir: side ? 'f' : 'b' });
    const sendPeer = () => {
      const m = s.mate, key = s.side ? 'pb' : 'pg', send = () => {
        if (s.redo) return this.send('fix', () => { RET = RET.slice(1); this.goto('hub', 'sb', { redo: null, pg: {}, pb: {}, returned: RET.length > 0 }); this.say('Đã gửi bản viết lại.'); });
        if (!s.side) return turn(1);
        if (!filled(s.pg) && !filled(s.pb)) return nudge('pb');
        if (filled(s.pg) && !judge(s.pg, true, m).ok) return turn(0);
      this.send('peer', () => { DRAFT = { ...DRAFT, [m]: { pg: s.pg, pb: s.pb } }; this.next({ ...this.now().mates, [m]: 'Đã gửi' }, 'Đã gửi nhận xét cho ' + m + '.'); });
      };
      return filled(s[key]) || s.redo ? gate(key, !s.side, m, send) : send();
    };
    // Sau mỗi câu trả lời: dò mẫu bừa, đi tiếp hoặc dừng lại nhắc.
    const step2 = (ans, ms, fix) => {
      const at = fix.length ? fix[fix.length - 1] : s.i, rest = fix.length ? fix.slice(fix.indexOf(s.i) + 1) : [];
      if (rest.length) return set({ ans, ms, i: rest[0], flip: s.flip + 1, qDir: 'f' });
      const hit = s.i > LAST ? null : inspect(ans, ms, fix.length ? LAST : Math.min(at, LAST), f);
      if (hit && s.i <= LAST) return s.strikes ? this.goto('void', 'st', { i: 0, ans: {}, ms: {}, fix: [], strikes: 0, caught: null }) : this.goto('caught', 'st', { ans, ms, fix: [], strikes: 1, caught: hit });
      set({ ans, ms, fix: [], i: fix.length ? LAST + 1 : s.i + 1, flip: s.flip + 1, qDir: 'f' });
    };
    const c = s.caught || {}, shown = Object.keys(s.ans).map(Number).filter((k) => k !== f.check && k <= LAST).sort((x, y) => x - y).slice(-14);
    const redo = () => { this.t0 = Date.now(); if (c.fix) return this.goto('question', 'sf', { fix: c.fix, i: c.fix[0] });
      const keep = {}, kms = {}; Object.keys(s.ans).forEach((k) => { if (+k < c.from) { keep[k] = s.ans[k]; kms[k] = s.ms[k]; } }); this.goto('question', 'sf', { ans: keep, ms: kms, i: c.from }); };
    const left = MATES.length - Object.keys(s.mates).length;

    const look = (x) => { const no = x.st === -1, done = x.st === 3, on = !!s.votes[x.id]; return { ...x, ...paint(on), status: (no ? 'Không thực hiện' : STAGES[x.st]) + (no ? ':' : ','), aria: 'Trạng thái: ' + (no ? 'Không thực hiện' : STAGES[x.st]), tone: no ? RED : done ? GREEN : NAVY,
      bars: [0, 1, 2, 3].map((k) => ({ bg: no ? 'var(--trk)' : k <= x.st ? (done ? GREEN : NAVY) : 'var(--trk)' })), canVote: !no && !done,
      voteLabel: on ? (x.n ? 'Bạn và ' + x.n + ' người cũng gặp' : 'Bạn cũng gặp') : 'Tôi cũng gặp (' + x.n + ')', vote: () => { set({ votes: { ...s.votes, [x.id]: !on } }); this.run(() => act.vote(x.id, !on)); }, open: () => this.goto('kview', 'sf', { kid: x.id }) }; };
    const allIdeas = v.kaizen || v.kview ? [...s.mine, ...IDEAS] : [];
    const keep = [() => true, (x) => x.st >= 0 && x.st < 3, (x) => x.st === 3 || x.st === -1][s.kTab];
    // Bình chọn: chọn người, ghi việc cụ thể, có thể gắn ngôi sao tháng này.
    const vt = s.vote || {}, vtx = (vt.text || '').trim(), vOther = !!vt.other, vq = (vt.find || '').trim().toLowerCase(), putV = (o) => set({ vote: { ...vt, ...o } });
    const vj = !vt.who ? WARNED('Chưa chọn người', 'Chọn một đồng nghiệp trong Phòng.')
      : !vtx ? WARNED('Chưa có lý do', 'Ghi một việc cụ thể người đó đã làm trong tuần.')
      : (PLAIN.test(vtx) || PRAISE.test(vtx)) && vtx.length < 60 ? WARNED('Chưa nêu việc cụ thể', 'Ghi rõ người đó đã làm gì, giúp được việc nào.')
      : vtx.length < (vt.star ? 50 : 20) ? WARNED('Lý do quá ngắn', vt.star ? 'Phiếu có ngôi sao cần ghi rõ hơn, ít nhất 50 ký tự.' : 'Ghi rõ đã làm gì, với ai.')
      : { ok: true, bg: OK, head: '', body: '' };
    const sendVote = () => !vj.ok ? nudge('vote') : this.send('vote', () => {
      KUDOS = { ...KUDOS, list: [...KUDOS.list.filter((x) => x.when !== KUDOS.now), { when: KUDOS.now, who: vt.who, star: !!vt.star }] };
      this.goto('home', 'sb', { voted: true, shakeAt: '' }); this.say(s.voted ? 'Đã cập nhật phiếu tuần này.' : 'Đã gửi phiếu bình chọn.'); });
    const tab = TAB_OF[s.scr], order = ['home', 'survey', 'hub', 'kaizen', 'me'];

    return {
      v, go, shake: s.shake, busy: s.busy, reading: !!s.reading,
      scrollKey: v.self ? 'self:' + step : v.peer ? 'peer:' + s.mate + ':' + s.side : v.question ? 'question:' + s.i : v.kaizen ? 'kaizen:' + s.kTab : s.scr,
      restoreScroll: s.enter === 'sb' || s.enter === 'st' || v.kaizen || (v.self && s.sDir === 'b') || (v.peer && !!s.pDir),
      enter: s.enter, th: { A: T === 'A', B: T === 'B', C: isC, AB: !isC }, cls: T + ' ' + (isC ? (s.scr === 'self' ? ['', '', 'yel', 'pin', ''][step] : s.scr === 'peer' ? (s.side ? 'pin' : 'min') : s.scr === 'question' ? 'sky' : s.scr === 'caught' ? 'yel' : '') : ''),
      lastPromise: LAST_PROMISE, lookName: LOOKS[T].name, keepLook: () => { this.run(() => act.style(T)); this.look(s, T); }, oldLook: () => s.picked ? this.goto('me', 'sb') : this.goto('consent', 'sf', { theme: T, picked: true }),
      looks: v.style && ['B', 'A', 'C'].map((k) => ({ ...LOOKS[k], on: T === k, back: T === k ? 'var(--sel)' : '#F5F6FA', ring: T === k ? 'inset 0 0 0 3px ' + NAVY : 'none', pick: () => set({ theme: k, enter: '' }) })),
      sub0: true, sub1: s.sub === 1, sub2: s.sub === 2, sub3: s.sub === 3, sub4: s.sub === 4, askKept: s.keptAt !== 'home' || s.kept === null, subAnim: s.sDir ? anim(s.sDir) : '', pTell: s.shakeAt === 'promise' && !pj.ok, navCols: 'repeat(5, minmax(0, 1fr))', navW: '20%', toast: s.toast,
      back: () => this.hold || this.sending ? undefined : s.scr === 'question' ? (s.i ? set({ i: s.i - 1, flip: s.flip + 1, qDir: 'b' }) : this.goto('survey', 'sb')) : s.sub > 0 && (s.scr === 'self' || s.scr === 'peer') ? set({ sub: s.sub - 1, flip: s.flip + 1, sDir: 'b', shakeAt: '' }) : s.scr === 'self' && step > (HAS_PROMISE ? 1 : 2) ? move(step - 1) : this.goto(s.scr === 'kform' && s.fromResults ? 'results' : BACK[s.scr] || 'home', 'sb'),
      email: s.email, setEmail: type('email'), pass: s.pass, setPass: type('pass'),
      login: () => this.send('login', () => this.props.demo && this.goto('style', 'sf', { picked: false })), loginLabel: s.busy === 'login' ? 'Đang đăng nhập' : 'Đăng nhập',
      allow: () => { this.goto('home', 'sf'); this.say('Thông báo sẽ có ở phiên bản sau.'); },
      rules: [{ a: 'Khảo sát tháng', b: 'Gắn tên bạn. Quản trị viên xem được điểm từng nhóm câu hỏi của bạn. Đồng nghiệp chỉ xem kết quả gộp cả Phòng, từ 5 phiếu trở lên.' }, { a: 'Đề xuất cải tiến', b: 'Quản trị viên xem được tên người gửi. Đồng nghiệp xem được tên hay không do quản trị viên cài đặt.' }, { a: 'Tự đánh giá', b: 'Quản trị viên và người được nhờ xác nhận xem được, kèm tên bạn. Buổi họp nhóm chỉ xem bản tổng hợp, không kèm tên.' }, { a: 'Nhận xét đồng nghiệp', b: 'Người được nhận xét và quản trị viên xem được nội dung. Không hiện tên người viết.' }, { a: 'Đánh giá hiệu suất', b: 'Trưởng phòng chấm mỗi tháng theo thang 1 đến 5. Bạn xem được điểm của mình khi tháng kết thúc. Đồng nghiệp không xem được.' }, { a: 'Bình chọn', b: 'Quản trị viên xem được người bầu, người được bầu và lý do. Đồng nghiệp không xem được phiếu của bạn.' }, { a: 'Yêu cầu viết lại', b: 'Quản trị viên trả lại nội dung không rõ việc, thiếu minh chứng hoặc nhận xét về tính cách.' }],

      asking: s.kept === null, answered: s.kept !== null,
      kept: (cycleOpen && HAS_PROMISE ? list('kept', ['Đã làm', 'Một phần', 'Chưa làm']) : []).map((x) => ({ ...x, mark: x.on ? 'inset 0 -2px 0 #0E1230' : 'none', tone: s.kept === null || x.on ? '#0E1230' : GREY, cbg: x.on ? '#FFD447' : '#FFFFFF' })), unkeep: () => set({ kept: null, why: null }),
      keptReply: ['Đã ghi nhận.', 'Đã ghi nhận. Phần tự đánh giá sẽ hỏi lý do.', 'Đã ghi nhận. Phần tự đánh giá sẽ hỏi lý do.'][s.kept] || '',
      cycleOpen, surveyActive, demo: this.props.demo,
      todo: v.home && [
        { title: 'Tự đánh giá', short: !cycleOpen ? L.cyc : s.selfDone ? 'Đã nộp' : 'còn ' + L.left + ' ngày', done: s.selfDone, open: go.self, ic: D_ICON.hub, col: '#D9480F', tile: '#FFD447', span: 'span 2', big: !cycleOpen ? '' : s.selfDone ? 'Xong' : String(L.left), bigs: s.selfDone ? '48px' : '88px', small: !cycleOpen ? L.cyc : s.selfDone ? 'chạm để sửa' : 'ngày còn lại' },
        { title: 'Nhận xét nhóm', short: !cycleOpen ? L.cyc : !MATES.length ? 'Nhóm chưa có ai' : (MATES.length - left) + ' trên ' + MATES.length, done: !left, open: go.hub, ic: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6M3 19c.5-3 2.5-4.5 5-4.5s4.5 1.5 5 4.5M16 14.5c2.3 0 4.2 1.5 4.7 4.5', col: '#0B8A5F', tile: '#9BE8C8', span: 'auto', big: !cycleOpen || !MATES.length ? '' : (MATES.length - left) + '/' + MATES.length, bigs: '40px', small: !cycleOpen ? L.cyc : !MATES.length ? 'Nhóm chưa có ai' : 'người' },
        { title: 'Khảo sát', short: !surveyActive ? L.svEnd : s.surveyDone ? 'Đã nộp' : 'hạn ' + L.svEnd, done: s.surveyDone, open: go.survey, ic: D_ICON.survey, col: '#D9760A', tile: '#FFB7CB', span: 'auto', big: !surveyActive ? '' : s.surveyDone ? 'Xong' : '3', bigs: '40px', small: !surveyActive ? L.svEnd : s.surveyDone ? 'đã nộp' : 'phút' },
        { title: 'Bình chọn', short: s.voted ? 'Đã bầu tuần này' : 'Chưa bầu tuần này', done: s.voted, open: go.vote, ic: D_ICON.vote, col: '#5B3FD1', tile: '#C9D3FF', span: 'auto', wide: 'span 2', big: s.voted ? 'Xong' : '1', bigs: '40px', small: s.voted ? 'đã bầu tuần này' : 'phiếu tuần này' }
      ].map((t) => ({ ...t, sc: t.done ? GREEN : GREY })),
      ratings: RATINGS || [], promises: PROMISES || [], L, min: (s.redo ? s.redo.days : DAYS)[0], max: (s.redo ? s.redo.days : DAYS)[1], isRedo: !!s.redo, peerTitle: s.redo ? 'Viết lại, kỳ ' + s.redo.span : 'Nhận xét, kỳ ' + L.cyc, back1: RET[0] ? { t: 'Quản trị viên đề nghị viết lại ' + (RET[0].good ? 'ưu điểm' : 'hạn chế') + (RET[0].self ? ' của bạn' : ' viết cho ' + RET[0].name), why: RET[0].why } : {}, isAdmin: s.isAdmin, itemText: Q[ITEM],
      toggles: v.me && ['Mở kỳ và sắp hết hạn', 'Nhắc cam kết giữa kỳ', 'Có nhận xét mới', 'Đề xuất được phản hồi'].map((label, k) => { const on = !s.off[k]; return { label, on, bg: on ? NAVY : 'var(--line2)', x: on ? 'translateX(22px)' : 'translateX(0px)', flip: () => { const off = { ...s.off, [k]: on }; set({ off }); this.run(() => act.notify(off)); } }; }),
      waiting: s.waiting, wait: () => set({ waiting: !s.waiting }), waitBg: s.waiting ? OK : SOFT, waitFg: INK, waitLabel: s.waiting ? 'Sẽ báo khi có tính năng này' : 'Báo tôi khi có tính năng này',

      surveyOpen: !s.surveyDone, surveyDone: s.surveyDone, startSurvey: () => { this.t0 = Date.now(); this.goto('question', 'sf', { i: 0, ans: {}, ms: {}, fix: [], strikes: 0, ord: deal(FORM) }); },
      qNum: n, qTotal: N, qLabel: 'Câu ' + n + ' trên ' + N, qBar: 'scaleX(' + n / N + ')', qAnim: s.qDir ? anim(s.qDir) : '',
      qLead: q === OPEN ? 'Câu cuối' : s.fix.length ? 'Đọc lại câu này' : 'Trong tháng vừa qua', qText: Q[q] || '', qScale: q <= OF, qPick: q === PICK, qOpen: q === OPEN,
      qOpts: v.question && (q <= PICK ? opts : []).map((label, k) => ({ label, ...paint(s.ans[s.i] === k), w: (isC ? 80 + k * 5 : 68 + k * 8) + '%', pick: () => {
        if (this.hold) return; this.hold = true; const ans = { ...s.ans, [s.i]: k }, ms = { ...s.ms, [s.i]: s.fix.length ? 9999 : Date.now() - (this.t0 || 0) }; set({ ans });
        this.later(() => { this.hold = false; this.t0 = Date.now(); step2(ans, ms, s.fix); }, 240); } })),
      dots: shown.map((k, x) => ({ x: (7 + x * 86 / Math.max(1, shown.length - 1)) + '%', y: (74 - s.ans[k] * 14) + '%' })),
      caughtHead: { run: 'Bạn chọn cùng một mức cho 9 câu liên tiếp', loop: 'Câu trả lời đang lặp theo một mẫu', fast: 'Bạn trả lời nhanh hơn tốc độ đọc', check: 'Câu ' + (f.check + 1) + ' chưa được trả lời đúng', pair: 'Hai câu trả lời mâu thuẫn nhau' }[c.why] || '',
      caughtBody: { run: 'Bộ câu hỏi có cả câu thuận và câu nghịch, nên khi đọc kỹ hiếm khi ra cùng một mức.', loop: 'Các điểm phía trên lên xuống đều theo một mẫu. Hãy đọc lại và trả lời theo thực tế công việc.', fast: 'Trung bình dưới 2 giây mỗi câu. Hãy đọc lại và trả lời theo thực tế công việc.', check: 'Câu đó yêu cầu chọn "Đồng ý". Trả lời lại ' + (c.fix || []).length + ' câu xung quanh để tiếp tục.', pair: 'Câu ' + ((c.fix || [0])[0] + 1) + ' và câu ' + ((c.fix || [0, 0])[1] + 1) + ' hỏi cùng một nội dung nhưng câu trả lời cách nhau xa. Đọc lại hai câu này để tiếp tục.' }[c.why] || '',
      showDots: !c.fix, clash: (c.why === 'pair' ? c.fix : c.why === 'check' ? [f.check] : []).map((k) => ({ no: 'Câu ' + (k + 1), text: Q[O[k]], pick: AGREE[s.ans[k]] || '' })),
      redo, redoLabel: c.fix ? 'Đọc lại ' + c.fix.length + ' câu' : 'Làm lại từ câu ' + ((c.from || 0) + 1),
      wish: s.wish, setWish: type('wish'), wishOn: s.wishOn, wishBg: s.wishOn ? NAVY : 'var(--card)', flipWish: () => set({ wishOn: !s.wishOn }),
      sendLabel: s.busy === 'survey' ? 'Đang nộp' : 'Nộp khảo sát', sendSurvey: () => this.send('survey', () => this.goto('survey', 'sf', { surveyDone: true })),
      scores: v.results && (SCORES || [['Tính đa dạng của công việc', 3.5], ['Mức độ tự chủ', 3.7], ['Hỗ trợ từ cấp trên và đồng nghiệp', 3.6], ['Khối lượng công việc', 3.2], ['Phản hồi về kết quả làm việc', 2.8]]).map(([label, x]) => ({ label, text: String(x).replace('.', ','), width: (x / 5 * 100) + '%', bg: x < 3 ? 'var(--amb)' : NAVY, w: x < 3 ? 600 : 400 })),

      selfTodo: cycleOpen && !s.selfDone, selfDone: cycleOpen && s.selfDone, peerHint: !cycleOpen ? 'Kỳ chưa mở' : !MATES.length ? 'Nhóm chưa có ai' : s.selfDone ? 'Mỗi người một ưu điểm và một hạn chế, nêu việc cụ thể.' : 'Hoàn thành tự đánh giá trước, sau đó chọn từng người để nhận xét.',
      mates: v.hub && cycleOpen && MATES.map((name) => { const st = s.mates[name]; return { name, initial: name[0], bg: st ? OK : SOFT, fg: st ? GREEN : NAVY, tone: st === 'Đã gửi' ? GREEN : s.selfDone && !st ? NAVY : GREY, note: st || (s.selfDone ? 'Nhận xét' : 'Chưa mở'),
        open: () => s.selfDone ? this.goto('peer', 'sf', { mate: name, redo: null, pg: {}, pb: {}, ...DRAFT[name], side: 0, pDir: '', shakeAt: '' }) : this.say('Cần nộp tự đánh giá trước.') }; }),
      stepLabel: 'Bước ' + step + ' trên 4', marks: [1, 2, 3, 4].map((k) => ({ x: k <= step ? 'scaleX(1)' : 'scaleX(0)' })), sAnim: s.sDir ? anim(s.sDir) : '',
      step1: step === 1, stepPoint: step === 2 || step === 3, step4: step === 4, askWhy: s.kept === 1 || s.kept === 2, whys: list('why', ['Quên', 'Không phát sinh tình huống', 'Phụ thuộc bộ phận khác']),
      selfBlocks: selfBlock ? [selfBlock] : [], iff: s.iff, setIf: type('iff'), then: s.then, setThen: type('then'), pj, pShake: shakeCls('promise'),
      nextSelf, selfLabel: s.busy === 'self' ? 'Đang nộp' : step === 4 ? 'Nộp tự đánh giá' : step === 1 && s.kept === null ? 'Chọn một câu trả lời' : 'Tiếp',
      mate: s.mate, peerBlocks: v.peer && [s.side ? block('pb', { mate: s.mate, ph: 'Gửi Kho lịch dỡ hàng trễ, Kho không xếp được người' }) : block('pg', { mate: s.mate, good: true, ph: 'Gọi lại hãng tàu ngay khi lịch đổi, lô không bị lưu bãi' })],
      sides: ['Ưu điểm', 'Hạn chế'].map((label, k) => ({ label, ...paint(s.side === k), pick: () => turn(k) })), pAnim: s.pDir ? anim(s.pDir) : '',
      sendPeer, peerLabel: s.busy === 'peer' || s.busy === 'fix' ? 'Đang gửi' : s.redo ? 'Gửi bản viết lại' : s.side ? 'Gửi nhận xét cho ' + s.mate : filled(s.pg) ? 'Tiếp: hạn chế' : 'Bỏ qua ưu điểm',
      returned: s.returned, fixIt: () => { const f = RET[0]; this.goto('peer', 'sf', { redo: f, mate: f.name, pg: f.good ? f.form : {}, pb: f.good ? {} : f.form, side: f.good ? 0 : 1, pDir: '', shakeAt: '' }); },
      proofs: [['Ưu điểm', s.good, 'đã xác nhận', GREEN], ['Hạn chế', s.bad, 'chưa xác nhận', GREY]].map(([label, x, state, tone]) => ({ label, state: x.wit ? x.wit + ' ' + state : x.text ? 'Không có người xác nhận' : 'Không có kỳ này', tone: x.wit ? tone : GREY })),
      askLeft: Object.keys(s.asks).length < ASKS.length, askTitle: (ASKS.length - Object.keys(s.asks).length) + ' nội dung cần bạn xác nhận',
      asks: v.confirm && ASKS.map((a, k) => ({ ...a, opts: ['Đúng', 'Không đúng', 'Không rõ'].map((label, o) => ({ label, ...paint(s.asks[k] === o), pick: () => { set({ asks: { ...s.asks, [k]: o } }); this.run(() => act.confirm(k, o)); this.say(o === 0 ? 'Đã xác nhận cho ' + a.who + '.' : 'Đã chuyển quản trị viên xem lại.'); } })) })),
      skipLabel: s.busy === 'skip' ? 'Đang gửi' : 'Kỳ này không làm việc cùng ' + s.mate,
      skipPeer: () => this.send('skip', () => { this.next({ ...s.mates, [s.mate]: 'Bỏ qua' }, 'Đã bỏ qua ' + s.mate + ' kỳ này.'); }),
      inbox: v.inbox && INBOX.map((g, k) => ({ ...g, kind: g.good ? 'Ưu điểm' : 'Hạn chế', tint: g.good ? OK : WARN, opts: ['Đúng', 'Không đúng'].map((label, o) => ({ label, ...paint(s.rate[k] === o), pick: () => { set({ rate: { ...s.rate, [k]: o } }); if (o < 2) this.run(() => act.rate(k, o)); if (o) this.say('Quản trị viên sẽ xem lại nhận xét này.'); } })) })),

      kTabs: ['Tất cả', 'Đang xử lý', 'Đã xử lý'].map((label, k) => { const on = s.kTab === k; return { label, on, weight: on ? 700 : 500, fg: on ? NAVY : GREY, line: on ? 'inset 0 -4px 0 ' + NAVY : 'none', pick: () => set({ kTab: k }) }; }),
      ideas: v.kaizen ? allIdeas.filter(keep).map(look) : [], kv: v.kview && look(allIdeas.find((x) => x.id === s.kid) || IDEAS[0] || { id: '', title: '', st: 0, note: '', n: 0, why: '', gain: '', reply: '' }),
      problem: s.problem, setProblem: type('problem'), idea: s.idea, setIdea: (e) => set({ idea: e.target.value, ideaMissing: false }), gains: list('gain', ['Nhanh hơn', 'Ít sai sót', 'Tiết kiệm chi phí', 'Bớt căng thẳng']),
      ideaMissing: s.ideaMissing, kShake: shakeCls('idea'), ideaLabel: s.busy === 'idea' ? 'Đang gửi' : 'Gửi đề xuất',
      sendIdea: () => { if (!s.idea.trim()) { set({ ideaMissing: true, shake: s.shake + 1, shakeAt: 'idea' }); return; }
        this.send('idea', () => { this.goto('kaizen', 'sb', { kTab: 0, idea: '', problem: '', gain: null, mine: [{ id: 'm' + s.mine.length, title: s.idea.trim(), st: 0, note: 'còn 7 ngày để phản hồi', n: 0, why: s.problem.trim() || 'Chưa ghi', gain: ['Nhanh hơn', 'Ít sai sót', 'Tiết kiệm chi phí', 'Bớt căng thẳng'][s.gain] || 'Chưa chọn', reply: 'Chưa phản hồi. Hạn phản hồi là 7 ngày kể từ hôm nay.' }, ...s.mine] }); this.say('Đã gửi đề xuất.'); }); },

      K: KUDOS, voteTitle: 'Bình chọn ' + KUDOS.month.toLowerCase(), voteText: vt.text || '', setVoteText: (e) => putV({ text: e.target.value }), voteOther: vOther, voteFind: vt.find || '', setVoteFind: (e) => putV({ find: e.target.value }),
      votePeople: v.vote && [...MATES.map((label) => ({ label, ...paint(!vOther && vt.who === label), pick: () => putV({ who: label, other: false }) })), { label: vOther && vt.who ? vt.who : 'Người khác', ...paint(vOther), pick: () => putV({ other: true, who: '', find: '' }) }],
      voteFound: vOther && vq ? PHONG.filter((p) => p.toLowerCase().includes(vq)).slice(0, 6).map((label) => ({ label, ...paint(vt.who === label), pick: () => putV({ who: label }) })) : [],
      star: !!vt.star, starBg: vt.star ? NAVY : 'var(--card)', flipStar: () => putV({ star: !vt.star }), starLabel: 'Dùng ngôi sao tháng này, phiếu tính x' + KUDOS.weight,
      vj, vTell: s.shakeAt === 'vote' && !vj.ok, vShake: shakeCls('vote'), sendVote, voteLabel: s.busy === 'vote' ? 'Đang gửi' : s.voted ? 'Cập nhật phiếu tuần này' : 'Gửi phiếu',
      showNav: !!tab, tabX: 'translateX(' + Math.max(0, order.indexOf(tab)) * 100 + '%)',
      tabs: tab && [['home', T === 'B' ? 'Hôm nay' : 'Trang chủ'], ['survey', 'Khảo sát'], ['hub', 'Đánh giá'], ['kaizen', 'Cải tiến'], ['me', 'Cài đặt']].map(([id, label], k) => { const on = tab === id; return { label, ca: on ? '#2233CC' : '#6A6E80', cb: on ? '#0E1230' : '#5C607A', cc: on ? '#16123A' : '#FFFFFF', d: D_ICON[id], cur: on ? 'page' : 'false', w: on ? 700 : 500, c: on ? NAVY : 'var(--mut)', fill: on && (id === 'home' || id === 'hub') ? NAVY : 'none', cls: on && s.enter ? 'i' + k : '', pick: () => s.scr !== id && this.goto(id, on ? 'sb' : 'st') }; })
    };
  }
}
