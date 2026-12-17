import { createClient } from '@supabase/supabase-js';
export const sb = createClient(import.meta.env.VITE_SUPABASE_URL || 'http://localhost', import.meta.env.VITE_SUPABASE_KEY || 'chua-cau-hinh');
export const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
export const rpc = async (fn, args) => ok(await sb.rpc(fn, args));
export const dm = (d) => d.slice(8) + '/' + d.slice(5, 7), day = (d) => +d.slice(8);
export const span = (c) => day(c.starts_on) + ' tới ' + dm(c.ends_on);
const STYLE = { calm: 'A', open: 'B', fun: 'C' }, TO_STYLE = { A: 'calm', B: 'open', C: 'fun' }, OUT = { done: 0, part: 1, no: 2 };
export const RATE = ['Chưa đạt yêu cầu', 'Cần cải thiện', 'Đạt yêu cầu', 'Tốt', 'Xuất sắc'];
export const DIMS = [['Tính đa dạng của công việc', 'S'], ['Mức độ tự chủ', 'A'], ['Hỗ trợ từ cấp trên và đồng nghiệp', 'R'], ['Khối lượng công việc', 'T'], ['Phản hồi về kết quả làm việc', 'M']];
// Gợi ý cho admin theo từng nhóm điểm, chỉ nêu hướng chung từ nghiên cứu, không giao việc cụ thể.
export const TIPS = {
 "Tính đa dạng của công việc": {
  "theory": "Theo Hackman và Oldham (1976), công việc dùng nhiều kỹ năng khác nhau giúp người làm thấy việc của mình có ý nghĩa hơn. Campion và McClelland (1993) phân biệt hai cách mở rộng: hiểu thêm các khâu trước và sau thì có lợi, còn chỉ giao thêm đầu việc cùng loại thì dễ gây quá tải. Luân chuyển công việc giúp phát triển kỹ năng (Campion, Cheraskin và Stevens, 1994), và Parker (1998) cho thấy người được làm việc rộng hơn tự tin nhận thêm vai trò mới.",
  "do": [
   "Tăng mức đa dạng kỹ năng mà công việc đòi hỏi, một trong năm đặc điểm cốt lõi tạo nên ý nghĩa công việc (Hackman và Oldham, 1976).",
   "Ưu tiên mở rộng theo chiều kiến thức, tức hiểu thêm các khâu liên quan, hơn là mở rộng theo số lượng nhiệm vụ (Campion và McClelland, 1993).",
   "Xem luân chuyển công việc là một cách phát triển kỹ năng và hiểu biết về tổ chức (Campion, Cheraskin và Stevens, 1994).",
   "Tạo điều kiện để người làm đảm nhận vai trò rộng hơn, qua đó tăng sự tự tin với nhiệm vụ mới (Parker, 1998)."
  ],
  "dont": [
   "Tránh mở rộng công việc chỉ bằng cách cộng thêm nhiệm vụ cùng loại, vì cách này tăng gánh nặng mà không tăng ý nghĩa (Campion và McClelland, 1993).",
   "Tránh luân chuyển khi chưa có thời gian học, vì chi phí học ban đầu có thể làm giảm năng suất (Campion, Cheraskin và Stevens, 1994).",
   "Tránh tăng yêu cầu của công việc mà không tăng nguồn lực đi kèm, vì đây là con đường dẫn tới kiệt sức (Bakker và Demerouti, 2007)."
  ]
 },
 "Mức độ tự chủ": {
  "theory": "Tổng hợp của Humphrey, Nahrgang và Morgeson (2007) cho thấy quyền tự chủ là một trong những đặc điểm gắn chặt nhất với mức độ hài lòng và gắn bó. Theo Karasek (1979), áp lực cao đi kèm ít quyền quyết định là tổ hợp dễ gây căng thẳng nhất. Breaugh (1985) tách tự chủ thành ba phần: cách làm, thời điểm làm và tiêu chí đánh giá. Theo thuyết tự quyết của Deci và Ryan (2000), tự chủ là một nhu cầu cơ bản của động lực làm việc.",
  "do": [
   "Mở rộng quyền tự quyết ở ba khía cạnh: phương pháp làm, thời điểm làm và tiêu chí đánh giá (Breaugh, 1985).",
   "Cân bằng mức yêu cầu với quyền kiểm soát, vì yêu cầu cao đi kèm quyền kiểm soát cao tạo ra công việc chủ động thay vì căng thẳng (Karasek, 1979).",
   "Đáp ứng nhu cầu tự chủ để nuôi dưỡng động lực nội tại (Deci và Ryan, 2000).",
   "Gắn quyền tự chủ với trách nhiệm về kết quả, vì tự chủ là nguồn gốc của cảm nhận trách nhiệm (Hackman và Oldham, 1976)."
  ],
  "dont": [
   "Tránh môi trường kiểm soát chặt, vì kiểm soát bên ngoài làm suy giảm động lực nội tại (Deci và Ryan, 2000).",
   "Tránh tăng yêu cầu đồng thời thu hẹp quyền quyết định, tổ hợp gây căng thẳng cao nhất (Karasek, 1979).",
   "Tránh coi tự chủ là yếu tố phụ, vì tự chủ là một trong những đặc điểm công việc gắn chặt nhất với sự hài lòng và gắn bó (Humphrey, Nahrgang và Morgeson, 2007)."
  ]
 },
 "Hỗ trợ từ cấp trên và đồng nghiệp": {
  "theory": "Mô hình yêu cầu và nguồn lực công việc (Bakker và Demerouti, 2007) xem sự hỗ trợ của đồng nghiệp và cấp trên là nguồn lực giúp giảm tác động của áp lực. Theo Karasek và Theorell (1990), thiếu hỗ trợ khiến áp lực công việc nặng nề hơn. Grant (2008) cho thấy người làm thấy rõ việc của mình giúp ích cho ai thì bền bỉ và làm tốt hơn, phù hợp với yếu tố tầm quan trọng của công việc trong mô hình của Hackman và Oldham (1976).",
  "do": [
   "Tăng nguồn lực xã hội, tức hỗ trợ từ đồng nghiệp và cấp trên, để giảm tác động của áp lực (Bakker và Demerouti, 2007).",
   "Kết nối người làm với những người hưởng lợi từ công việc của họ để tăng ý nghĩa cảm nhận (Grant, 2008).",
   "Làm rõ tầm quan trọng của công việc đối với người khác và tổ chức (Hackman và Oldham, 1976).",
   "Duy trì ghi nhận và phản hồi tích cực như một nguồn lực giúp tăng sự gắn kết với công việc (Schaufeli và Bakker, 2004)."
  ],
  "dont": [
   "Tránh để người làm thiếu hỗ trợ khi áp lực cao và ít quyền kiểm soát, tổ hợp có rủi ro sức khỏe lớn nhất (Karasek và Theorell, 1990).",
   "Tránh để công việc bị tách rời khỏi kết quả cuối cùng, khiến người làm không thấy việc của mình có ích cho ai (Grant, 2008)."
  ]
 },
 "Khối lượng công việc": {
  "theory": "Theo mô hình yêu cầu và nguồn lực công việc (Bakker và Demerouti, 2007), khi yêu cầu vượt quá nguồn lực trong thời gian dài thì nguy cơ kiệt sức tăng. LePine, Podsakoff và LePine (2005) phân biệt áp lực thử thách, như hạn gấp, với áp lực cản trở, như thủ tục rườm rà hay phải chờ người khác; loại thứ hai làm giảm hiệu quả rõ hơn. Sonnentag và Fritz (2007) nhấn mạnh việc được nghỉ ngơi thật sự ngoài giờ làm để phục hồi.",
  "do": [
   "Cân bằng yêu cầu công việc với nguồn lực tương ứng (Bakker và Demerouti, 2007).",
   "Ưu tiên giảm áp lực cản trở, như thủ tục rườm rà hay vai trò không rõ, trước khi giảm áp lực thử thách (LePine, Podsakoff và LePine, 2005).",
   "Bảo đảm thời gian phục hồi ngoài giờ làm, gồm cả việc tách rời tâm lý khỏi công việc (Sonnentag và Fritz, 2007).",
   "Theo dõi sớm các dấu hiệu kiệt sức như mệt mỏi kéo dài và thái độ hoài nghi với công việc (Maslach, Schaufeli và Leiter, 2001)."
  ],
  "dont": [
   "Tránh đánh đồng mọi áp lực là xấu, vì áp lực thử thách vừa phải có thể thúc đẩy động lực (LePine, Podsakoff và LePine, 2005).",
   "Tránh để vai trò mơ hồ hoặc mâu thuẫn, một nguồn căng thẳng độc lập với khối lượng việc (Rizzo, House và Lirtzman, 1970)."
  ]
 },
 "Phản hồi về kết quả làm việc": {
  "theory": "Theo Locke và Latham (2002), mục tiêu cụ thể đi kèm phản hồi thường xuyên giúp kết quả tốt hơn mục tiêu chung chung kiểu cố gắng hết sức. Hackman và Oldham (1976) cho rằng phản hồi đến từ chính công việc có tác dụng mạnh hơn phản hồi chỉ đến từ cấp trên. Kluger và DeNisi (1996) lưu ý khoảng một phần ba trường hợp phản hồi làm kết quả kém đi, nhất là khi phản hồi nhắm vào con người thay vì vào việc.",
  "do": [
   "Đặt mục tiêu cụ thể và có độ thử thách vừa phải (Locke và Latham, 2002).",
   "Kết hợp mục tiêu với phản hồi về tiến độ, vì mục tiêu thiếu phản hồi kém hiệu quả (Locke và Latham, 2002).",
   "Thiết kế công việc để phản hồi đến từ chính công việc (Hackman và Oldham, 1976).",
   "Tập trung phản hồi vào nhiệm vụ và cách làm (Kluger và DeNisi, 1996).",
   "Phản hồi kịp thời và từ nguồn mà người làm tin cậy (Ilgen, Fisher và Taylor, 1979)."
  ],
  "dont": [
   "Tránh đặt mục tiêu khó khi người làm chưa có năng lực hay chiến lược để đạt, nhất là với nhiệm vụ phức tạp (Locke và Latham, 2002).",
   "Tránh đặt quá nhiều mục tiêu cùng lúc hoặc mục tiêu mâu thuẫn nhau, vì chúng tranh nhau sự chú ý và nỗ lực (Locke và Latham, 2002)."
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
  const [groups, consents, cycles, proms, selfs, surveys, rec, entries, board, meets, wrote, kudos, awards, cfg, rates] = (await Promise.all([
    sb.from('groups').select('*'), sb.from('consents').select('*').eq('person_id', uid).eq('version', 'v2'), sb.from('cycles').select('*').lte('starts_on', today).order('starts_on', { ascending: false }).limit(6),
    sb.from('promises').select('*').eq('person_id', uid), sb.from('self_reviews').select('*').eq('person_id', uid), sb.from('surveys').select('*').lte('month', today).order('month', { ascending: false }).limit(3),
    sb.from('survey_receipts').select('*').eq('person_id', uid), sb.from('entries').select('*'), sb.rpc('idea_board'), sb.from('meetings').select('*').eq('group_id', me.group_id || '00000000-0000-0000-0000-000000000000').order('meets_at', { ascending: false }).limit(1), sb.from('entry_authors').select('*'),
    sb.from('kudos').select('*').eq('voter_id', uid), sb.from('kudos_awards').select('*').order('month', { ascending: false }).limit(1), sb.from('settings').select('*'), sb.from('ratings').select('*').eq('person_id', uid).order('month', { ascending: false }).limit(12)])).map(ok);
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
  // Tuần tính từ thứ Hai. Phiếu sửa trong tuần giữ tháng cũ, nên ngôi sao cũng xét theo tháng đó.
  const wk = new Date(Date.parse(today) - ((new Date(today).getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10), mon = today.slice(0, 8) + '01', mine0 = kudos.find((k) => k.week === wk), km = mine0?.month || mon;
  const award = awards[0], plus6 = new Date(Date.parse(wk) + 6 * 864e5).toISOString().slice(0, 10);
  const group = groups.find((g) => g.id === me.group_id)?.name || 'chưa có nhóm', meet = X.meet && new Date(X.meet.meets_at), p2 = (n) => String(n).padStart(2, '0');
  return {
    admin: me.is_admin, theme: STYLE[me.style] || 'B',
    data: {
      FORM: sv ? sv.items : [], DRAFT, RET,
      MATES: mates.map((p) => names[p.id]), PHONG: rest.map((p) => names[p.id]), LAST_PROMISE: last ? say(last) : 'Kỳ này bạn viết cam kết đầu tiên.', HAS_PROMISE: !!last, DAYS: cyc ? [cyc.starts_on, cyc.ends_on > today ? today : cyc.ends_on] : ['', ''],
      KUDOS: { now: 'Tuần ' + dm(wk), week: 'Tuần ' + dm(wk) + ' tới ' + dm(plus6), month: 'Tháng ' + +mon.slice(5, 7), weight: cfg[0]?.star_weight || 2, starUsed: kudos.some((k) => k.star && k.month === km && k.week !== wk),
        award: award ? { m: 'Tháng ' + +award.month.slice(5, 7), who: names[award.person_id] || '' } : null, list: kudos.filter((k) => k.month === mon).sort((a, b) => (a.week < b.week ? -1 : 1)).map((k) => ({ when: 'Tuần ' + dm(k.week), who: names[k.nominee_id], star: k.star })) },
      RATINGS: rates.map((x) => ({ m: 'Tháng ' + +x.month.slice(5, 7) + '/' + x.month.slice(0, 4), text: x.score + ' trên 5, ' + RATE[x.score - 1].toLowerCase(), note: x.note || '' })),
      INBOX: got.map((e) => ({ good: e.is_good, text: e.what, ev: 'Ngày ' + dm(e.happened_on) })), ASKS: asks.map((e) => ({ who: names[e.subject_id], kind: e.is_good ? 'ưu điểm' : 'hạn chế', text: e.what, fact: 'Ngày ' + dm(e.happened_on) })),
      ISSUES: digest.filter((d) => !d.is_good).map((d) => [d.what, '']), PROMISES: proms.filter((p) => p.cycle_id !== cyc?.id).map((p) => ({ text: say(p), state: ['Đã làm', 'Làm một phần', 'Chưa làm'][OUT[p.outcome]] || 'Chờ bạn trả lời', tone: p.outcome === 'done' ? 'var(--good)' : p.outcome === 'no' ? 'var(--bad)' : 'var(--ac)', when: byC[p.cycle_id] ? 'kỳ ' + span(byC[p.cycle_id]) : '' })),
      IDEAS: board.map((i) => ({ id: i.id, title: i.title, who: i.author || '', st: ORD[i.status], note: i.status === 'new' || i.status === 'looking' ? 'gửi ngày ' + dm(i.sent_on) : i.reply, n: +i.votes - (i.voted ? 1 : 0), why: i.problem || 'Chưa ghi', gain: i.gain || 'Chưa chọn', reply: i.reply || 'Chưa phản hồi. Hạn phản hồi là 7 ngày kể từ ngày gửi.' })), SCORES: dims, ITEM: item ? +item[0] - 1 : 0,
      L: { cyc: cyc ? span(cyc) : 'chưa mở', left: cyc ? Math.max(0, Math.round((new Date(cyc.ends_on) - new Date(today)) / 864e5)) : 0, end: cyc ? dm(cyc.ends_on) : '', month: sv ? 'Tháng ' + +sv.month.slice(5, 7) + ', mở tới ' + dm(sv.closes_on) : 'Khảo sát đang đóng', svEnd: sv ? dm(sv.closes_on) : 'mở đầu tháng', opens: sv ? dm(sv.results_on) : '', past: past ? 'tháng ' + +past.month.slice(5, 7) : '', prev: prev ? 'Kỳ ' + span(prev) : 'Chưa có kỳ nào', who: me.name, whoGroup: me.name + ', nhóm ' + group, head: resultHead(res), count: res.ready ? res.answered + ' trên ' + res.people + ' người trả lời, gộp cả Phòng. Thang điểm 1 tới 5.' : '', item: item ? 'Câu thấp nhất, ' + String(item[1]).replace('.', ',') + ' điểm' : '', wait: wait.slice(0, 2).join(', rồi tới ') || 'Chưa có dữ liệu', meet: meet ? dm(X.meet.meets_at) + ' lúc ' + p2(meet.getHours()) + ':' + p2(meet.getMinutes()) : 'chưa có lịch', got: got.length + ' nhận xét' },
    },
    state: { scr: consents.length ? 'home' : me.style ? 'consent' : 'style', theme: STYLE[me.style] || 'B', picked: !!me.style, kept: last?.outcome ? OUT[last.outcome] : null, keptAt: last?.outcome ? 'home' : '', selfDone: selfs.some((s) => s.cycle_id === cyc?.id), good, bad, returned: RET.length > 0, iff: now?.if_text || '', then: now?.then_text || '', isAdmin: me.is_admin,
      mates: Object.fromEntries(mates.filter((m) => !left.includes(m.id)).map((m) => [names[m.id], 'Xong'])), surveyDone: rec.some((r) => r.survey_id === sv?.id), asks: Object.fromEntries(asks.map((e, k) => [k, { yes: 0, no: 1, unknown: 2 }[e.answer]]).filter((a) => a[1] !== undefined)), rate: Object.fromEntries(got.map((e, k) => [k, { yes: 0, no: 1 }[e.answer]]).filter((a) => a[1] !== undefined)),
      voted: !!mine0, vote: mine0 ? { who: names[mine0.nominee_id], other: !mates.some((m) => m.id === mine0.nominee_id), text: mine0.reason, star: mine0.star } : {}, votes: Object.fromEntries(board.filter((i) => i.voted).map((i) => [i.id, true])), off: Object.fromEntries(['cycle', 'promise', 'feedback', 'idea'].map((k, n) => [n, !me.notify[k]])) },
  };
}
const ANS = ['yes', 'no', 'unknown'];
export const act = {
  fix: async (s) => rpc('rewrite_entry', { p_entry: s.redo.id, p: await entry(s.side ? s.pb : s.pg) }),
  login: async (s) => { const { error } = await sb.auth.signInWithPassword({ email: s.email.trim(), password: s.pass }); if (error) throw new Error('Email hoặc mật khẩu chưa đúng.'); },
  logout: () => sb.auth.signOut(), agree: () => rpc('agree', { p_version: 'v2' }),
  style: async (t) => ok(await sb.from('people').update({ style: TO_STYLE[t] }).eq('id', X.uid)),
  notify: async (off) => ok(await sb.from('people').update({ notify: { cycle: !off[0], promise: !off[1], feedback: !off[2], idea: !off[3] } }).eq('id', X.uid)),
  self: async (s) => rpc('submit_self', { p_cycle: X.cyc.id, p_good: await entry(s.good), p_bad: await entry(s.bad), p_if: s.iff, p_then: s.then, p_outcome: ['done', 'part', 'no'][s.kept] || null, p_reason: ['Quên', 'Không phát sinh tình huống', 'Phụ thuộc bộ phận khác'][s.why] || null }),
  peer: async (s) => rpc('submit_peer', { p_cycle: X.cyc.id, p_subject: X.id[s.mate], p_good: await entry(s.pg), p_bad: await entry(s.pb) }),
  skip: (s) => rpc('skip_peer', { p_cycle: X.cyc.id, p_subject: X.id[s.mate] }),
  survey: (s, wait) => { const sc = Array(29).fill(null); s.ord.forEach((q, p) => { if (q < 29) sc[q] = s.ans[p] + 1; }); return rpc('submit_survey', { p_survey: X.sv.id, p_scores: sc, p_waiting: wait[s.ans[s.ord.indexOf(29)]], p_wish: s.wish, p_to_kaizen: s.wishOn }); },
  idea: (s, gain) => rpc('send_idea', { p_title: s.idea, p_problem: s.problem || null, p_gain: gain || null }),
  vote: async (id, on) => ok(on ? await sb.from('idea_votes').insert({ idea_id: id }) : await sb.from('idea_votes').delete().eq('idea_id', id)),
  kudos: (s) => rpc('vote_kudos', { p_nominee: X.id[s.vote.who], p_reason: (s.vote.text || '').trim(), p_star: !!s.vote.star }),
  confirm: (k, o) => rpc('answer_entry', { p_entry: X.asks[k].id, p_answer: ANS[o] }), rate: (k, o) => rpc('answer_entry', { p_entry: X.got[k].id, p_answer: ANS[o] })
};
