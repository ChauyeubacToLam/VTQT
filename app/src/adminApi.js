import { sb, rpc, ok, dm, span, DIMS, RATE, resultHead } from './api.js';
let X = {};
const day = 864e5, p2 = (n) => String(n).padStart(2, '0'), num = (x) => String(x).replace('.', ','), ST = { new: null, looking: 0, trying: 1, done: 2, no: 3 };
// ponytail: ngưỡng 0,5 điểm ước theo ~25 phiếu thang 5 (dao động ngẫu nhiên giữa hai tháng khoảng ±0,45). Phòng đông hơn nhiều thì hạ ngưỡng.
const move = (d, m) => (d = Math.round(d * 10) / 10, Math.abs(d) < 0.5) ? 'chưa đổi so với tháng ' + m : (d > 0 ? 'tăng ' : 'giảm ') + num(Math.abs(d).toFixed(1)) + ' so với tháng ' + m;
const at = (t) => { const d = new Date(t); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ', ' + d.getHours() + ':' + p2(d.getMinutes()); };
export const NONE = 'Chưa vào nhóm';
const SHORT = { 'Tính đa dạng của công việc': 'Đa dạng', 'Mức độ tự chủ': 'Tự chủ', 'Hỗ trợ từ cấp trên và đồng nghiệp': 'Hỗ trợ', 'Khối lượng công việc': 'Khối lượng', 'Phản hồi về kết quả làm việc': 'Phản hồi' };

export async function loadAdmin() {
  const today = await rpc('today');
  const [people, groups, cycles, surveys, board] = (await Promise.all([sb.from('people').select('*').order('name'), sb.from('groups').select('*').order('name'), sb.from('cycles').select('*').lte('starts_on', today).order('starts_on', { ascending: false }).limit(2), sb.from('surveys').select('*').lte('month', today).order('month', { ascending: false }).limit(4), sb.rpc('idea_board')])).map(ok);
  const cur = cycles[0], sv = surveys[0], done = surveys.filter((s) => s.results_on <= today), ids = cycles.map((c) => c.id);
  const [prog, meets, entries, rec, res, old, old2] = await Promise.all([cur ? rpc('admin_progress', { p_cycle: cur.id }) : [], sb.from('meetings').select('*').in('cycle_id', ids).then(ok), sb.from('entries').select('*').in('cycle_id', ids).order('happened_on', { ascending: false }).then(ok),
    sv ? sb.from('survey_receipts').select('person_id').eq('survey_id', sv.id).then(ok) : [], done[0] ? rpc('survey_results', { p_survey: done[0].id }) : { ready: false }, done[1] ? rpc('survey_results', { p_survey: done[1].id }) : { ready: false }, done[2] ? rpc('survey_results', { p_survey: done[2].id }) : { ready: false }]);
  const ppl = done[0] ? await rpc('admin_survey_people', { p_survey: done[0].id }) : [];
  const mon = today.slice(0, 8) + '01', prevMon = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 2, 1)).toISOString().slice(0, 10);
  const uid = (await sb.auth.getSession()).data.session?.user.id;
  const [kud, awards, cfg, rates] = (await Promise.all([sb.from('kudos').select('*').gte('month', prevMon).order('week'), sb.from('kudos_awards').select('*').gte('month', prevMon), sb.from('settings').select('*'), sb.from('ratings').select('*').gte('month', prevMon)])).map(ok);
  const url = {}; if (entries.some((e) => e.photo)) (ok(await sb.storage.from('evidence').createSignedUrls(entries.filter((e) => e.photo).map((e) => e.photo), 3600))).forEach((u) => { url[u.path] = u.signedUrl; });
  const name = {}; people.forEach((p) => { name[p.id] = people.filter((q) => q.name === p.name).length > 1 ? p.name + ' ' + p.id.slice(0, 3) : p.name; });
  const gname = Object.fromEntries(groups.map((g) => [g.id, g.name])), by = Object.fromEntries(people.map((p) => [p.id, p])), active = people.filter((p) => p.active), ended = (id) => cycles.find((c) => c.id === id).ends_on < today;
  const TEAM = Object.fromEntries(groups.map((g) => [g.name, active.filter((p) => p.group_id === g.id).map((p) => name[p.id])])), out = people.filter((p) => !p.active || !p.group_id).map((p) => name[p.id]);
  if (out.length) TEAM[NONE] = out;
  // Bảng bình chọn một tháng: điểm từng tuần (ngôi sao đã nhân hệ số lúc bầu), tổng, lý do, cờ hai người bầu cho nhau từ 2 tuần.
  const tally = (mk) => {
    const vs = kud.filter((k) => k.month === mk), weeks = [...new Set(vs.map((k) => k.week))].sort(), by = {}, flags = [], n = (a, b) => vs.filter((k) => k.voter_id === a && k.nominee_id === b).length;
    for (const k of vs) { const q = (by[k.nominee_id] ||= { name: name[k.nominee_id], w: {}, pts: 0, n: 0, stars: 0, why: [] }); q.w[k.week] = (q.w[k.week] || 0) + k.weight; q.pts += k.weight; q.n++; q.stars += k.star ? 1 : 0; q.why.push({ when: 'Tuần ' + dm(k.week), who: name[k.voter_id], star: k.star, text: k.reason }); }
    for (const k of vs) if (k.voter_id < k.nominee_id && !flags.some((f) => f.a === k.voter_id && f.b === k.nominee_id)) { const t = Math.min(n(k.voter_id, k.nominee_id), n(k.nominee_id, k.voter_id)); if (t >= 2) flags.push({ a: k.voter_id, b: k.nominee_id, t }); }
    return { key: mk, label: 'Tháng ' + +mk.slice(5, 7), weeks: weeks.map((w) => 'Tuần ' + dm(w)), votes: vs.length, voters: new Set(vs.map((k) => k.voter_id)).size, award: name[awards.find((x) => x.month === mk)?.person_id] || '',
      flags: flags.map((f) => name[f.a] + ' và ' + name[f.b] + ' bầu cho nhau ' + f.t + ' tuần trong tháng.'), rows: Object.values(by).sort((a, b) => b.pts - a.pts || b.n - a.n).map((q) => ({ ...q, cells: weeks.map((w) => q.w[w] || 0) })) };
  };
  const KM = [tally(mon), tally(prevMon)];
  // Chấm hiệu suất: mọi người đang làm, trừ chính admin đang đăng nhập. Xếp theo nhóm rồi theo tên.
  const rated = (mk) => { const rs = active.filter((p) => p.id !== uid).sort((a, b) => (gname[a.group_id] || 'zz').localeCompare(gname[b.group_id] || 'zz') || name[a.id].localeCompare(name[b.id])).map((p) => { const x = rates.find((r) => r.person_id === p.id && r.month === mk); return { name: name[p.id], grp: gname[p.group_id] || NONE, score: x?.score || null, note: x?.note || '' }; });
    return { key: mk, label: 'Tháng ' + +mk.slice(5, 7), rows: rs }; };
  X = { cur, groups, people: Object.fromEntries(people.map((p) => [name[p.id], p])), entries, board };
  const meetOf = (g) => meets.find((m) => m.cycle_id === cur?.id && m.group_id === g.id), noMeet = groups.filter((g) => !meetOf(g)), sum = (k) => prog.reduce((a, g) => a + +g[k], 0), missing = prog.flatMap((g) => g.missing);
  const left = cur ? Math.max(0, Math.round((new Date(cur.ends_on) - new Date(today)) / day)) : 0, wait = board.filter((i) => i.status === 'new' || i.status === 'looking'), dueIn = (i) => 7 - Math.round((new Date(today) - new Date(i.sent_on)) / day);
  const [y, m] = today.split('-').map(Number), n = new Date(y, m, 0).getDate(), month = 'Tháng ' + m, due = wait.length ? Math.min(...wait.map(dueIn)) : 0, top = res.ready ? Math.max(...Object.values(res.waiting)) : 1;
  const meetDays = [...new Set(meets.filter((x) => new Date(x.meets_at).getMonth() + 1 === m).map((x) => new Date(x.meets_at).getDate()))].sort((a, b) => a - b);
  return {
    TEAM,
    RATE: { months: [rated(prevMon), rated(mon)] },
    KUD: { weight: cfg[0]?.star_weight || 2, months: KM },
    ADMINS: people.filter((p) => p.is_admin).map((p) => name[p.id]),
    IDEAS: board.map((i) => ({ title: i.title, why: i.problem || 'Người gửi chưa ghi lý do.', who: i.votes + ' người cũng gặp. ' + (i.author ? i.author + '.' : 'Người gửi không ghi tên.'), st: ST[i.status], reply: i.reply || '', note: i.status === 'trying' ? 'Đang thử nghiệm' : i.status === 'done' ? 'Đã áp dụng' : i.status === 'no' ? 'Không thực hiện' : (i.status === 'new' ? 'Mới gửi, ' : 'Đang xem xét, ') + (dueIn(i) < 0 ? 'quá hạn ' + -dueIn(i) + ' ngày' : 'còn ' + dueIn(i) + ' ngày') })),
    REV: entries.map((e) => { const a = e.answer, r = name[e.responder_id], yes = e.review === 'ok' ? 'Đạt' : e.review === 'rewrite' ? 'Đã trả lại' : '';
      return { self: e.is_self, good: e.is_good, who: name[e.subject_id], grp: gname[by[e.subject_id].group_id] || NONE, text: e.what, code: dm(e.happened_on), photo: url[e.photo], wit: !e.responder_id ? 'Không có người xác nhận' : r + (a === 'yes' ? ': đúng' : a === 'no' ? ': không đúng' : a === 'unknown' ? ': không rõ' : ': chưa trả lời'),
        need: !yes && (a === 'no' || a === 'unknown' || (!a && ended(e.cycle_id))), reply: e.answer_note ? r + ' trả lời: "' + e.answer_note + '"' : '', st: yes || (a === 'yes' ? 'Đã xác nhận' : a === 'no' ? 'Bị phủ nhận' : a === 'unknown' ? 'Không rõ' : 'Chưa xác nhận') }; }),
    H: {
      title: cur ? 'Còn ' + left + ' ngày, ' + missing.length + ' người chưa tự đánh giá' : 'Chưa có kỳ nào mở', cyc: cur ? 'Kỳ ' + span(cur) : '', sub: (cur ? 'Kỳ ' + span(cur) + '. ' : '') + (sv ? 'Khảo sát tháng ' + +sv.month.slice(5, 7) + ' mở tới ' + dm(sv.closes_on) + '.' : ''), missing,
      rows: prog.map((g) => { const mt = meetOf(groups.find((x) => x.name === g.group_name)); return { name: g.group_name, n: g.people, self: g.self_done + ' / ' + g.people, peer: g.peer_done + ' / ' + g.peer_total, ok: g.confirmed + ' / ' + g.asked, meet: mt ? at(mt.meets_at) : 'Chưa đặt lịch', late: !mt }; }),
      all: { n: sum('people'), self: sum('self_done') + ' / ' + sum('people'), peer: sum('peer_done') + ' / ' + sum('peer_total'), ok: sum('confirmed') + ' / ' + sum('asked') },
      rt: 'Đánh giá hiệu suất ' + KM[1].label.toLowerCase(), rtSub: rates.filter((r) => r.month === prevMon).length + ' trên ' + active.filter((p) => p.id !== uid).length + ' người đã có điểm',
      vt: 'Bình chọn ' + KM[0].label.toLowerCase(), vtSub: KM[0].votes + ' phiếu từ ' + KM[0].voters + ' người' + (KM[1].votes && !KM[1].award ? ', chưa chốt ' + KM[1].label.toLowerCase() : ''),
      kz: wait.length ? 'Phản hồi ' + wait.length + ' đề xuất cải tiến' : 'Không có đề xuất nào chờ', kzSub: !wait.length ? 'Đã phản hồi hết' : due < 0 ? 'Có đề xuất đã quá hạn' : 'Gấp nhất còn ' + due + ' ngày', mt: noMeet.length ? 'Đặt lịch họp cho ' + (noMeet.length === 1 ? 'nhóm ' + noMeet[0].name : noMeet.length + ' nhóm') : 'Nhóm nào cũng đã có lịch họp', mtSub: noMeet.length ? 'Họp sau khi kỳ kết thúc' : '',
      svTitle: sv ? 'Khảo sát tháng ' + +sv.month.slice(5, 7) : 'Chưa có khảo sát', svLine: rec.length + ' trên ' + active.length + ' người đã nộp', svPct: Math.min(100, rec.length / Math.max(1, active.length) * 100) + '%', grpLine: groups.length + ' nhóm, ' + active.length + ' người', groups: groups.map((g) => g.name),
      head: resultHead(res), resSub: res.ready ? 'Khảo sát tháng ' + +done[0].month.slice(5, 7) + ', ' + res.answered + ' trên ' + res.people + ' người trả lời, gộp cả Phòng. Thang điểm 1 tới 5.' : '', dims: res.ready ? DIMS.map(([l, k]) => ({ l, x: num(res.dims[k]),
        // cần chú ý: dưới mốc trung lập 3, giảm từ 0,3 so với tháng trước, hoặc từ 30% người không đồng ý
        flag: res.dims[k] < 3 || (old.ready && res.dims[k] - old.dims[k] <= -0.3) || res.split[k][0] / res.answered >= 0.3, prev: old.ready ? move(res.dims[k] - old.dims[k], +done[1].month.slice(5, 7)) : '', pct: res.dims[k] * 20 + '%',
        split: res.split[k][1] + ' đồng ý, ' + res.split[k][0] + ' không đồng ý' + (old.ready && old2.ready ? '. Trung bình 3 tháng ' + num(((res.dims[k] + old.dims[k] + old2.dims[k]) / 3).toFixed(1)) : '') })) : [],
      // Điểm 5 nhóm của từng người theo thứ tự DIMS, dưới 3 là thấp.
      pplHead: ppl.length ? 'Điểm từng người, khảo sát tháng ' + +done[0].month.slice(5, 7) : '', pplCols: DIMS.map(([l]) => SHORT[l]),
      ppl: ppl.filter((x) => by[x.person_id]).map((x) => ({ name: name[x.person_id], grp: gname[by[x.person_id].group_id] || NONE, cells: DIMS.map(([, k]) => { const v = +x[k.toLowerCase()]; return { x: num(v.toFixed(1)), low: v < 3 }; }) }))
        .sort((a, b) => a.grp.localeCompare(b.grp) || a.name.localeCompare(b.name)), ideaNames: !!cfg[0]?.idea_names,
      wait: res.ready ? Object.entries(res.waiting).sort((a, b) => b[1] - a[1]).map(([l, k]) => ({ l, n: k, pct: k / top * 100 + '%' })) : [],
      month, days: Array.from({ length: n }, (_, k) => k + 1), opens: sv ? 'Công bố kết quả ' + dm(sv.results_on) : '', meets: meetDays.map((d) => ({ l: 'Họp nhóm ' + d + '/' + m, col: d + ' / ' + Math.min(n + 1, d + 6) })),
      list: [['1 tới 15', 'Đánh giá kỳ 1'], ['1 tới 20', 'Khảo sát tháng'], ['16 tới ' + n, 'Đánh giá kỳ 2'], ['22', 'Công bố kết quả khảo sát']],
    },
  };
}
const save = (who, o) => { const p = { ...X.people[who], ...o }; return rpc('admin_save_person', { p_id: p.id, p_name: p.name, p_group: p.group_id, p_active: p.active, p_admin: p.is_admin }); };
export const adm = {
  review: (k, pass, why) => rpc('admin_review', { p_entry: X.entries[k].id, p_ok: pass, p_reason: why }),
  idea: (k, st, reply) => rpc('admin_answer_idea', { p_idea: X.board[k].id, p_status: ['looking', 'trying', 'done', 'no'][st], p_reply: reply }),
  // Ra khỏi nhóm là khóa tài khoản, trừ admin.
  move: (who, group) => { const g = X.groups.find((x) => x.name === group); return save(who, { group_id: g ? g.id : null, active: !!g || X.people[who].is_admin }); },
  rename: (who, name) => save(who, { name }), admin: (who, on) => save(who, { is_admin: on, active: true }),
  group: (name) => rpc('admin_save_group', { p_name: name }),
  rate: (mk, who, score, note) => rpc('admin_rate', { p_person: X.people[who].id, p_month: mk, p_score: score, p_note: note || null }),
  award: (mk, who) => rpc('admin_pick_award', { p_month: mk, p_person: who ? X.people[who].id : null }),
  weight: (w) => rpc('admin_star_weight', { p_weight: w }),
  names: (on) => rpc('admin_idea_names', { p_on: on }),
  meet: (group, t) => rpc('admin_save_meeting', { p_cycle: X.cur.id, p_group: X.groups.find((g) => g.name === group).id, p_at: new Date(t).toISOString() }),
};
