import { createClient } from '@supabase/supabase-js';
export const sb = createClient(import.meta.env.VITE_SUPABASE_URL || 'http://localhost', import.meta.env.VITE_SUPABASE_KEY || 'chua-cau-hinh');
export const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
export const rpc = async (fn, args) => ok(await sb.rpc(fn, args));
export const dm = (d) => d.slice(8) + '/' + d.slice(5, 7), day = (d) => +d.slice(8);
export const span = (c) => day(c.starts_on) + ' tới ' + dm(c.ends_on);
const STYLE = { calm: 'A', open: 'B', fun: 'C' }, TO_STYLE = { A: 'calm', B: 'open', C: 'fun' }, OUT = { done: 0, part: 1, no: 2 };
export const DIMS = [['Tính đa dạng của công việc', 'S'], ['Mức độ tự chủ', 'A'], ['Hỗ trợ và ý nghĩa công việc', 'R'], ['Khối lượng công việc', 'T'], ['Mục tiêu và phản hồi', 'M']];
// Gợi ý cho admin theo từng nhóm điểm, chỉ nêu hướng chung từ nghiên cứu, không giao việc cụ thể.
export const TIPS = {
 "Tính đa dạng của công việc": {
  "theory": "Theo Hackman và Oldham (1976), công việc dùng nhiều kỹ năng khác nhau giúp người làm thấy việc của mình có ý nghĩa hơn. Campion và McClelland (1993) phân biệt hai cách mở rộng: hiểu thêm các khâu trước và sau thì có lợi, còn chỉ giao thêm đầu việc cùng loại thì dễ gây quá tải. Luân chuyển công việc giúp phát triển kỹ năng (Campion, Cheraskin và Stevens, 1994), và Parker (1998) cho thấy người được làm việc rộng hơn tự tin nhận thêm vai trò mới.",
  "do": [
   "Cho người làm theo một lô hàng trọn từ báo giá tới thông quan, thay vì chỉ làm một khâu.",
   "Luân chuyển có kế hoạch giữa các mảng nhập khẩu, mua nội địa và theo dõi nhà cung cấp, kèm người hướng dẫn.",
   "Giao việc cần xử lý vấn đề, như đàm phán hay gỡ lô hàng bị vướng, cho người đang chỉ làm việc lặp lại.",
   "Tổ chức buổi chia sẻ ngắn trong Phòng về quy định mới, như thông tư hải quan hay cách áp mã HS.",
   "Lập bảng kỹ năng của từng người để biết ai có thể làm thêm mảng nào."
  ],
  "dont": [
   "Không coi việc giao thêm đầu việc cùng loại là mở rộng công việc.",
   "Không luân chuyển đột ngột vào mùa cao điểm hoặc khi chưa có thời gian học.",
   "Không giữ một người mãi ở một mảng chỉ vì người đó quen tay nhất.",
   "Không đánh giá người mới chuyển mảng theo chuẩn của người làm lâu năm ngay tháng đầu."
  ]
 },
 "Mức độ tự chủ": {
  "theory": "Tổng hợp của Humphrey, Nahrgang và Morgeson (2007) cho thấy quyền tự chủ là một trong những đặc điểm gắn chặt nhất với mức độ hài lòng và gắn bó. Theo Karasek (1979), áp lực cao đi kèm ít quyền quyết định là tổ hợp dễ gây căng thẳng nhất. Breaugh (1985) tách tự chủ thành ba phần: cách làm, thời điểm làm và tiêu chí đánh giá. Theo thuyết tự quyết của Deci và Ryan (2000), tự chủ là một nhu cầu cơ bản của động lực làm việc.",
  "do": [
   "Viết rõ những quyết định người làm được tự quyết, như chọn hãng tàu trong khung giá, và những việc cần duyệt.",
   "Đặt hạn mức duyệt theo giá trị đơn hàng; đơn dưới hạn mức không cần trình.",
   "Giao việc theo kết quả cần đạt và hạn chót, để người làm tự chọn cách làm.",
   "Để mỗi người tự sắp xếp thứ tự việc trong ngày.",
   "Hỏi ý kiến người làm trước khi đổi quy trình liên quan tới họ."
  ],
  "dont": [
   "Không duyệt lại từng email hay từng bước nhỏ.",
   "Không giao trách nhiệm mà không giao quyền đi kèm.",
   "Không đảo quyết định của người làm trước mặt đối tác khi chưa trao đổi với họ.",
   "Không vừa tăng áp lực thời gian vừa siết thêm thủ tục duyệt."
  ]
 },
 "Hỗ trợ và ý nghĩa công việc": {
  "theory": "Mô hình yêu cầu và nguồn lực công việc (Bakker và Demerouti, 2007) xem sự hỗ trợ của đồng nghiệp và cấp trên là nguồn lực giúp giảm tác động của áp lực. Theo Karasek và Theorell (1990), thiếu hỗ trợ khiến áp lực công việc nặng nề hơn. Grant (2008) cho thấy người làm thấy rõ việc của mình giúp ích cho ai thì bền bỉ và làm tốt hơn, phù hợp với yếu tố tầm quan trọng của công việc trong mô hình của Hackman và Oldham (1976).",
  "do": [
   "Cho người làm biết lô hàng họ xử lý phục vụ chuyền nào, đơn hàng nào.",
   "Kể lại cho cả Phòng khi việc của một người giúp tránh dừng chuyền hay tiết kiệm chi phí.",
   "Ghép người mới với một người hướng dẫn trong một đến hai tháng đầu.",
   "Có kênh hỏi nhanh khi vướng, có người trả lời trong ngày.",
   "Quản lý trực tiếp làm việc với bộ phận khác khi người làm bị chặn."
  ],
  "dont": [
   "Không để người làm một mình xử lý xung đột với bộ phận khác.",
   "Không chỉ khen thành tích chung của Phòng mà bỏ qua người trực tiếp làm.",
   "Không trả lời kiểu tự tìm hiểu khi người làm hỏi.",
   "Không chỉ xuất hiện khi có lỗi."
  ]
 },
 "Khối lượng công việc": {
  "theory": "Theo mô hình yêu cầu và nguồn lực công việc (Bakker và Demerouti, 2007), khi yêu cầu vượt quá nguồn lực trong thời gian dài thì nguy cơ kiệt sức tăng. LePine, Podsakoff và LePine (2005) phân biệt áp lực thử thách, như hạn gấp, với áp lực cản trở, như thủ tục rườm rà hay phải chờ người khác; loại thứ hai làm giảm hiệu quả rõ hơn. Sonnentag và Fritz (2007) nhấn mạnh việc được nghỉ ngơi thật sự ngoài giờ làm để phục hồi.",
  "do": [
   "Liệt kê các việc gây cản trở, như chờ ký, nhập liệu trùng, hỏi lại thông tin thiếu, rồi xử lý từng việc.",
   "Chuẩn hóa mẫu chứng từ và danh mục kiểm tra hồ sơ để giảm làm lại.",
   "Xem khối lượng theo từng người, không theo trung bình nhóm, và chia lại khi một người ôm quá nhiều lô.",
   "Có người dự phòng cho mỗi đầu việc chính khi nghỉ phép.",
   "Báo trước các đợt cao điểm như cuối tháng, cuối năm, mùa hàng về.",
   "Thống nhất thời hạn nhận yêu cầu với Planning và Kho."
  ],
  "dont": [
   "Không nhắn việc ngoài giờ, trừ trường hợp khẩn đã thống nhất trước.",
   "Không dùng tăng ca làm cách xử lý lâu dài.",
   "Không giao việc mới khi chưa bỏ bớt hoặc lùi hạn việc cũ.",
   "Không đánh giá người làm theo số giờ ngồi ở văn phòng.",
   "Không thêm bước báo cáo hay xin duyệt khi không rõ ai dùng tới."
  ]
 },
 "Mục tiêu và phản hồi": {
  "theory": "Theo Locke và Latham (2002), mục tiêu cụ thể đi kèm phản hồi thường xuyên giúp kết quả tốt hơn mục tiêu chung chung kiểu cố gắng hết sức. Hackman và Oldham (1976) cho rằng phản hồi đến từ chính công việc có tác dụng mạnh hơn phản hồi chỉ đến từ cấp trên. Kluger và DeNisi (1996) lưu ý khoảng một phần ba trường hợp phản hồi làm kết quả kém đi, nhất là khi phản hồi nhắm vào con người thay vì vào việc.",
  "do": [
   "Đặt cho mỗi người hai đến ba chỉ tiêu đo được trong tháng, như tỷ lệ lô thông quan đúng hạn hay số hồ sơ bị Kế toán trả.",
   "Mô tả thế nào là làm tốt cho từng đầu việc bằng ví dụ cụ thể.",
   "Phản hồi trong vài ngày sau sự việc, không dồn tới cuối kỳ.",
   "Cho mỗi người tự xem số liệu kết quả của mình mà không phải hỏi.",
   "Chuyển phản hồi của Kho, Kế toán, Planning về đúng người làm.",
   "Báo lại lý do khi mục tiêu thay đổi giữa chừng."
  ],
  "dont": [
   "Không nhận xét tính cách hay thái độ chung chung.",
   "Không so sánh người này với người khác trước cả nhóm.",
   "Không chỉ góp ý khi có lỗi.",
   "Không đặt nhiều mục tiêu mâu thuẫn, như vừa nhanh nhất vừa rẻ nhất, mà không nói cái nào ưu tiên.",
   "Không gắn ngay chỉ tiêu với thưởng phạt khi chưa thống nhất cách đo."
  ]
 }
};
export const resultHead = (res) => { const low = res.ready && DIMS.map(([l, k]) => [l, +res.dims[k]]).sort((a, b) => a[1] - b[1])[0]; return low ? 'Điểm yếu nhất của Phòng: ' + low[0].toLowerCase() : res.too_few ? 'Chưa đủ 5 phiếu để hiện kết quả' : 'Chưa có kết quả'; };
let X = {};                                                    // bản đồ tên hiển thị sang id

export const usePhoto = (url, name) => { X.photo[url] = name; };     // ảnh đã nằm trên kho, khỏi tải lại

// Nén lại ảnh: nhỏ hơn, và bỏ vị trí, tên máy nằm trong ảnh gốc.
async function upload(url) {
  if (!url || !url.startsWith('blob:')) return url && X.photo[url];
  const im = new Image(); im.src = url; await im.decode();
  const k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
  cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.8)), name = crypto.randomUUID() + '.jpg';
  ok(await sb.storage.from('evidence').upload(name, blob, { contentType: 'image/jpeg' })); return name;
}
const entry = async (x) => (x && (x.text || '').trim() ? { what: x.text.trim(), happened_on: x.day, photo: await upload(x.photo), witness: X.id[x.wit] } : null);

export async function load() {
  const uid = (await sb.auth.getSession()).data.session?.user.id;
  if (!uid) return { state: { scr: 'login' } };
  const people = ok(await sb.from('people').select('*').order('name')), me = people.find((p) => p.id === uid);
  if (!me?.active) return { state: { scr: 'login', toast: 'Tài khoản chưa được quản trị viên kích hoạt.' } };
  const today = await rpc('today');
  const [groups, consents, cycles, proms, selfs, surveys, rec, entries, board, meets, wrote] = (await Promise.all([
    sb.from('groups').select('*'), sb.from('consents').select('*').eq('person_id', uid), sb.from('cycles').select('*').lte('starts_on', today).order('starts_on', { ascending: false }).limit(6),
    sb.from('promises').select('*').eq('person_id', uid), sb.from('self_reviews').select('*').eq('person_id', uid), sb.from('surveys').select('*').lte('month', today).order('month', { ascending: false }).limit(3),
    sb.from('survey_receipts').select('*').eq('person_id', uid), sb.from('entries').select('*'), sb.rpc('idea_board'), sb.from('meetings').select('*').eq('group_id', me.group_id || '00000000-0000-0000-0000-000000000000').order('meets_at', { ascending: false }).limit(1), sb.from('entry_authors').select('*')])).map(ok);
  const cyc = cycles.find((c) => c.ends_on >= today), prev = cycles.find((c) => c.ends_on < today), sv = surveys.find((s) => s.closes_on >= today), past = surveys.find((s) => s.results_on <= today);
  const names = {}; people.forEach((p) => { names[p.id] = people.filter((q) => q.name === p.name).length > 1 ? p.name + ' ' + p.id.slice(0, 3) : p.name; });
  const mates = people.filter((p) => p.active && p.id !== uid && p.group_id && p.group_id === me.group_id), rest = people.filter((p) => p.active && p.id !== uid && !mates.includes(p));
  const left = cyc ? await rpc('peers_left', { p_cycle: cyc.id }) : [], digest = prev ? await rpc('group_digest', { p_cycle: prev.id }) : [], res = past ? await rpc('survey_results', { p_survey: past.id }) : { ready: false };
  const wroteId = new Set(wrote.map((w) => w.entry_id)), own = entries.filter((e) => wroteId.has(e.id)); const mine = entries.filter((e) => e.is_self && e.subject_id === uid && e.cycle_id === cyc?.id), asks = entries.filter((e) => e.is_self && e.responder_id === uid), got = entries.filter((e) => !e.is_self && e.subject_id === uid);
  X = { uid, cyc, sv, id: Object.fromEntries(people.map((p) => [names[p.id], p.id])), asks, got, meet: meets[0], digest, photo: {} };
  const full = async (e) => { if (!e) return {}; const u = e.photo ? (await sb.storage.from('evidence').createSignedUrl(e.photo, 3600)).data?.signedUrl || '' : ''; X.photo[u] = e.photo; return { text: e.what, day: e.happened_on, photo: u, wit: names[e.responder_id], none: !e.responder_id, answer: e.answer, review: e.review, reason: e.review_reason }; };
  const back = (good) => full(mine.find((m) => m.is_good === good)), say = (p) => 'Nếu ' + p.if_text.replace(/^nếu /i, '') + ', tôi sẽ ' + p.then_text.replace(/[.]$/, '') + '.', last = prev && proms.find((p) => p.cycle_id === prev.id);
  const byC = Object.fromEntries(cycles.map((c) => [c.id, c])), ORD = { new: 0, looking: 1, trying: 2, done: 3, no: -1 }, good = await back(true), bad = await back(false);
  const dims = res.ready ? DIMS.map(([l, k]) => [l, +res.dims[k]]) : [];
  const item = res.ready && Object.entries(res.items).sort((a, b) => a[1] - b[1])[0], wait = res.ready ? Object.entries(res.waiting).sort((a, b) => b[1] - a[1]).map((w) => w[0]).filter((w) => w !== 'Không chờ ai') : [];
  const DRAFT = {}; for (const e of own) if (!e.is_self && e.cycle_id === cyc?.id) (DRAFT[names[e.subject_id]] ||= {})[e.is_good ? 'pg' : 'pb'] = await full(e);
  const RET = []; for (const e of own) if (e.review === 'rewrite' && byC[e.cycle_id]) { const c = byC[e.cycle_id]; RET.push({ id: e.id, self: e.is_self, good: e.is_good, name: names[e.subject_id], why: e.review_reason, days: [c.starts_on, c.ends_on], span: span(c), form: await full(e) }); }
  const now = proms.find((p) => p.cycle_id === cyc?.id);
  const group = groups.find((g) => g.id === me.group_id)?.name || 'chưa có nhóm', meet = X.meet && new Date(X.meet.meets_at), p2 = (n) => String(n).padStart(2, '0');
  return {
    admin: me.is_admin, theme: STYLE[me.style] || 'B',
    data: {
      FORM: sv ? sv.items : [], DRAFT, RET,
      MATES: mates.map((p) => names[p.id]), PHONG: rest.map((p) => names[p.id]), LAST_PROMISE: last ? say(last) : 'Kỳ này bạn viết cam kết đầu tiên.', HAS_PROMISE: !!last, DAYS: cyc ? [cyc.starts_on, cyc.ends_on > today ? today : cyc.ends_on] : ['', ''],
      INBOX: got.map((e) => ({ good: e.is_good, text: e.what, ev: 'Ngày ' + dm(e.happened_on) })), ASKS: asks.map((e) => ({ who: names[e.subject_id], kind: e.is_good ? 'ưu điểm' : 'hạn chế', text: e.what, fact: 'Ngày ' + dm(e.happened_on) })),
      ISSUES: digest.filter((d) => !d.is_good).map((d) => [d.what, '']), PROMISES: proms.filter((p) => p.cycle_id !== cyc?.id).map((p) => ({ text: say(p), state: ['Đã làm', 'Làm một phần', 'Chưa làm'][OUT[p.outcome]] || 'Chờ bạn trả lời', tone: p.outcome === 'done' ? 'var(--good)' : p.outcome === 'no' ? 'var(--bad)' : 'var(--ac)', when: byC[p.cycle_id] ? 'kỳ ' + span(byC[p.cycle_id]) : '' })),
      IDEAS: board.map((i) => ({ id: i.id, title: i.title, st: ORD[i.status], note: i.status === 'new' || i.status === 'looking' ? 'gửi ngày ' + dm(i.sent_on) : i.reply, n: +i.votes - (i.voted ? 1 : 0), why: i.problem || 'Chưa ghi', gain: i.gain || 'Chưa chọn', reply: i.reply || 'Chưa phản hồi. Hạn phản hồi là 7 ngày kể từ ngày gửi.' })), SCORES: dims, ITEM: item ? +item[0] - 1 : 0,
      L: { cyc: cyc ? span(cyc) : 'chưa mở', left: cyc ? Math.max(0, Math.round((new Date(cyc.ends_on) - new Date(today)) / 864e5)) : 0, end: cyc ? dm(cyc.ends_on) : '', month: sv ? 'Tháng ' + +sv.month.slice(5, 7) + ', mở tới ' + dm(sv.closes_on) : 'Khảo sát đang đóng', svEnd: sv ? dm(sv.closes_on) : 'mở đầu tháng', opens: sv ? dm(sv.results_on) : '', past: past ? 'tháng ' + +past.month.slice(5, 7) : '', prev: prev ? 'Kỳ ' + span(prev) : 'Chưa có kỳ nào', who: me.name, whoGroup: me.name + ', nhóm ' + group, head: resultHead(res), count: res.ready ? res.answered + ' trên ' + res.people + ' người trả lời, gộp cả Phòng. Thang điểm 1 tới 5.' : '', item: item ? 'Câu thấp nhất, ' + String(item[1]).replace('.', ',') + ' điểm' : '', wait: wait.slice(0, 2).join(', rồi tới ') || 'Chưa có dữ liệu', meet: meet ? dm(X.meet.meets_at) + ' lúc ' + p2(meet.getHours()) + ':' + p2(meet.getMinutes()) : 'chưa có lịch', got: got.length + ' nhận xét' },
    },
    state: { scr: consents.length ? 'home' : me.style ? 'consent' : 'style', theme: STYLE[me.style] || 'B', picked: !!me.style, kept: last?.outcome ? OUT[last.outcome] : null, keptAt: last?.outcome ? 'home' : '', selfDone: selfs.some((s) => s.cycle_id === cyc?.id), good, bad, returned: RET.length > 0, iff: now?.if_text || '', then: now?.then_text || '', isAdmin: me.is_admin,
      mates: Object.fromEntries(mates.filter((m) => !left.includes(m.id)).map((m) => [names[m.id], 'Xong'])), surveyDone: rec.some((r) => r.survey_id === sv?.id), asks: Object.fromEntries(asks.map((e, k) => [k, { yes: 0, no: 1, unknown: 2 }[e.answer]]).filter((a) => a[1] !== undefined)), rate: Object.fromEntries(got.map((e, k) => [k, { yes: 0, no: 1 }[e.answer]]).filter((a) => a[1] !== undefined)),
      votes: Object.fromEntries(board.filter((i) => i.voted).map((i) => [i.id, true])), off: Object.fromEntries(['cycle', 'promise', 'feedback', 'idea'].map((k, n) => [n, !me.notify[k]])) },
  };
}
const ANS = ['yes', 'no', 'unknown'];
export const act = {
  fix: async (s) => rpc('rewrite_entry', { p_entry: s.redo.id, p: await entry(s.side ? s.pb : s.pg) }),
  login: async (s) => { const { error } = await sb.auth.signInWithPassword({ email: s.email.trim(), password: s.pass }); if (error) throw new Error('Email hoặc mật khẩu chưa đúng.'); },
  logout: () => sb.auth.signOut(), agree: () => rpc('agree', { p_version: 'v1' }),
  style: async (t) => ok(await sb.from('people').update({ style: TO_STYLE[t] }).eq('id', X.uid)),
  notify: async (off) => ok(await sb.from('people').update({ notify: { cycle: !off[0], promise: !off[1], feedback: !off[2], idea: !off[3] } }).eq('id', X.uid)),
  self: async (s) => rpc('submit_self', { p_cycle: X.cyc.id, p_good: await entry(s.good), p_bad: await entry(s.bad), p_if: s.iff, p_then: s.then, p_outcome: ['done', 'part', 'no'][s.kept] || null, p_reason: ['Quên', 'Không phát sinh tình huống', 'Phụ thuộc bộ phận khác'][s.why] || null }),
  peer: async (s) => rpc('submit_peer', { p_cycle: X.cyc.id, p_subject: X.id[s.mate], p_good: await entry(s.pg), p_bad: await entry(s.pb) }),
  skip: (s) => rpc('skip_peer', { p_cycle: X.cyc.id, p_subject: X.id[s.mate] }),
  survey: (s, wait) => { const sc = Array(23).fill(null); s.ord.forEach((q, p) => { if (q < 23) sc[q] = s.ans[p] + 1; }); return rpc('submit_survey', { p_survey: X.sv.id, p_scores: sc, p_waiting: wait[s.ans[s.ord.indexOf(23)]], p_wish: s.wish, p_to_kaizen: s.wishOn }); },
  idea: (s, gain) => rpc('send_idea', { p_title: s.idea, p_problem: s.problem || null, p_gain: gain || null, p_anonymous: s.anon }),
  vote: async (id, on) => ok(on ? await sb.from('idea_votes').insert({ idea_id: id }) : await sb.from('idea_votes').delete().eq('idea_id', id)),
  confirm: (k, o) => rpc('answer_entry', { p_entry: X.asks[k].id, p_answer: ANS[o] }), rate: (k, o) => rpc('answer_entry', { p_entry: X.got[k].id, p_answer: ANS[o] })
};
