import { createClient } from '@supabase/supabase-js';
export const sb = createClient(import.meta.env.VITE_SUPABASE_URL || 'http://localhost', import.meta.env.VITE_SUPABASE_KEY || 'chua-cau-hinh');
export const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
export const rpc = async (fn, args) => ok(await sb.rpc(fn, args));
export const dm = (d) => d.slice(8) + '/' + d.slice(5, 7), day = (d) => +d.slice(8);
export const span = (c) => day(c.starts_on) + ' tới ' + dm(c.ends_on);
const STYLE = { calm: 'A', open: 'B', fun: 'C' }, TO_STYLE = { A: 'calm', B: 'open', C: 'fun' }, OUT = { done: 0, part: 1, no: 2 };
export const DIMS = [['Việc đa dạng, phải suy nghĩ', 'S'], ['Được tự quyết', 'A'], ['Được hỗ trợ, thấy việc có ích', 'R'], ['Khối lượng vừa sức', 'T'], ['Rõ việc, biết kết quả', 'M']];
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
  if (!me?.active) return { state: { scr: 'login', toast: 'Tài khoản chưa được admin bật.' } };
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
  const full = async (e) => { if (!e) return {}; const u = (await sb.storage.from('evidence').createSignedUrl(e.photo, 3600)).data?.signedUrl || ''; X.photo[u] = e.photo; return { text: e.what, day: e.happened_on, photo: u, wit: names[e.responder_id], answer: e.answer, review: e.review, reason: e.review_reason }; };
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
      MATES: mates.map((p) => names[p.id]), PHONG: rest.map((p) => names[p.id]), LAST_PROMISE: last ? say(last) : 'Kỳ này bạn viết lời hứa đầu tiên.', HAS_PROMISE: !!last, DAYS: cyc ? [cyc.starts_on, cyc.ends_on > today ? today : cyc.ends_on] : ['', ''],
      INBOX: got.map((e) => ({ good: e.is_good, text: e.what, ev: 'Ngày ' + dm(e.happened_on) })), ASKS: asks.map((e) => ({ who: names[e.subject_id], kind: e.is_good ? 'ưu điểm' : 'nhược điểm', text: e.what, fact: 'Ngày ' + dm(e.happened_on) })),
      ISSUES: digest.filter((d) => !d.is_good).map((d) => [d.what, '']), PROMISES: proms.filter((p) => p.cycle_id !== cyc?.id).map((p) => ({ text: say(p), state: ['Đã làm', 'Làm một phần', 'Chưa làm'][OUT[p.outcome]] || 'Chờ bạn trả lời', tone: p.outcome === 'done' ? 'var(--good)' : p.outcome === 'no' ? 'var(--bad)' : 'var(--ac)', when: byC[p.cycle_id] ? 'kỳ ' + span(byC[p.cycle_id]) : '' })),
      IDEAS: board.map((i) => ({ id: i.id, title: i.title, st: ORD[i.status], note: i.status === 'new' || i.status === 'looking' ? 'gửi ngày ' + dm(i.sent_on) : i.reply, n: +i.votes - (i.voted ? 1 : 0), why: i.problem || 'Chưa ghi', gain: i.gain || 'Chưa chọn', reply: i.reply || 'Chưa trả lời. Hạn là 7 ngày kể từ ngày gửi.' })), SCORES: dims, ITEM: item ? +item[0] - 1 : 0,
      L: { cyc: cyc ? span(cyc) : 'chưa mở', left: cyc ? Math.max(0, Math.round((new Date(cyc.ends_on) - new Date(today)) / 864e5)) : 0, end: cyc ? dm(cyc.ends_on) : '', month: sv ? 'Tháng ' + +sv.month.slice(5, 7) + ', mở tới ' + dm(sv.closes_on) : 'Khảo sát đang đóng', svEnd: sv ? dm(sv.closes_on) : 'mở đầu tháng', opens: sv ? dm(sv.results_on) : '', past: past ? 'tháng ' + +past.month.slice(5, 7) : '', prev: prev ? 'Kỳ ' + span(prev) : 'Chưa có kỳ nào', who: me.name, whoGroup: me.name + ', nhóm ' + group, head: resultHead(res), count: res.ready ? res.answered + ' trên ' + res.people + ' người trả lời, gộp cả Phòng. Thang điểm 1 tới 5.' : '', item: item ? 'Câu thấp nhất, ' + String(item[1]).replace('.', ',') + ' điểm' : '', wait: wait.slice(0, 2).join(', rồi tới ') || 'Chưa có số liệu', meet: meet ? dm(X.meet.meets_at) + ' lúc ' + p2(meet.getHours()) + ':' + p2(meet.getMinutes()) : 'chưa có lịch', got: got.length + ' góp ý' },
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
  self: async (s) => rpc('submit_self', { p_cycle: X.cyc.id, p_good: await entry(s.good), p_bad: await entry(s.bad), p_if: s.iff, p_then: s.then, p_outcome: ['done', 'part', 'no'][s.kept] || null, p_reason: ['Quên', 'Không gặp tình huống đó', 'Vướng bên khác'][s.why] || null }),
  peer: async (s) => rpc('submit_peer', { p_cycle: X.cyc.id, p_subject: X.id[s.mate], p_good: await entry(s.pg), p_bad: await entry(s.pb) }),
  skip: (s) => rpc('skip_peer', { p_cycle: X.cyc.id, p_subject: X.id[s.mate] }),
  survey: (s, wait) => { const sc = Array(23).fill(null); s.ord.forEach((q, p) => { if (q < 23) sc[q] = s.ans[p] + 1; }); return rpc('submit_survey', { p_survey: X.sv.id, p_scores: sc, p_waiting: wait[s.ans[s.ord.indexOf(23)]], p_wish: s.wish, p_to_kaizen: s.wishOn }); },
  idea: (s, gain) => rpc('send_idea', { p_title: s.idea, p_problem: s.problem || null, p_gain: gain || null, p_anonymous: s.anon }),
  vote: async (id, on) => ok(on ? await sb.from('idea_votes').insert({ idea_id: id }) : await sb.from('idea_votes').delete().eq('idea_id', id)),
  confirm: (k, o) => rpc('answer_entry', { p_entry: X.asks[k].id, p_answer: ANS[o] }), rate: (k, o) => rpc('answer_entry', { p_entry: X.got[k].id, p_answer: ANS[o] }),
  meet: (picks) => rpc('close_meeting', { p_cycle: X.meet.cycle_id, p_actions: picks.map((k) => X.digest.filter((d) => !d.is_good)[k].what) }),
};
