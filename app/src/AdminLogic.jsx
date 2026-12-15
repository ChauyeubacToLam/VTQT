import React from 'react';
import Desktop from './AdminView.jsx';
import Phone from './AdminPhoneView.jsx';
import { adm, NONE } from './adminApi.js';
import { TIPS } from './api.js';
const NAVY = 'var(--ac)', SOFT = 'var(--soft)', INK = 'var(--fg)';
let TEAM = { 'Nhập khẩu': ['Linh', 'Dũng', 'Hà', 'Mai', 'Quân', 'Thảo', 'Vinh'], 'MP nội địa': ['An', 'Bình', 'Cường', 'Giang', 'Hải', 'Khánh', 'Lan'], 'Non-MP': ['Minh', 'Nam', 'Oanh', 'Phúc', 'Sơn', 'Trang'], 'Sourcing': ['Tú', 'Uyên', 'Việt', 'Xuân', 'Yến', 'Đức'] };
let IDEAS = [
  { title: 'Planning ghi luôn đơn này cho chuyền nào khi gửi yêu cầu mua', note: 'Đang xem xét, còn 3 ngày', why: 'Không biết đơn nào gấp thật nên đơn nào cũng giục như nhau.', who: '9 người cũng gặp. Người gửi không ghi tên.', st: 0 },
  { title: 'Có mẫu email hỏi giá chung cho nhà cung cấp mới', note: 'Mới gửi, còn 6 ngày', why: 'Mỗi người hỏi một kiểu nên báo giá về khó so sánh.', who: '4 người cũng gặp. Trang, nhóm Non-MP.', st: null },
  { title: 'Gửi Kho danh sách lô về trong ngày trước 8 giờ 30', note: 'Thử nghiệm tới 31/12', why: 'Kho không xếp được người nhận hàng.', who: '7 người cũng gặp. Hà, nhóm Nhập khẩu.', st: 1 }
];
let REV = [
  { self: false, good: false, who: 'Dũng', grp: 'Nhập khẩu', text: 'Gửi Kho lịch dỡ hàng trễ, Kho không xếp được người.', code: '03/12', wit: 'Dũng: không đúng', need: true, reply: 'Dũng trả lời: "Hãng tàu đổi lịch tối 02/12, tôi báo Kho ngay sáng hôm sau."', st: 'Bị phủ nhận' },
  { self: true, good: true, who: 'Nam', grp: 'Non-MP', text: 'Xử lý xong các đơn gấp trong tuần cho bộ phận khác.', code: '05/12', wit: 'Oanh: không rõ', need: true, st: 'Không rõ' },
  { self: true, good: false, who: 'Quân', grp: 'Nhập khẩu', text: 'Nộp hồ sơ thanh toán thiếu C/O.', code: '08/12', wit: 'Linh: chưa trả lời', need: true, st: 'Chưa xác nhận' },
  { self: true, good: true, who: 'Thảo', grp: 'Nhập khẩu', text: 'Gọi hãng tàu đổi lịch, lô không phải lưu bãi.', code: '05/12', wit: 'Vinh: đúng', st: 'Đã xác nhận' },
  { self: false, good: true, who: 'Mai', grp: 'Nhập khẩu', text: 'Chỉ cách tính trọng lượng tính cước cho người mới.', code: '09/12', wit: 'Mai: đúng', st: 'Đã xác nhận' }
];
const PARENT = { review: 'reviews', idea: 'kaizen', groups: 'more', cycles: 'more' };
const PH_TABS = [['home', 'Tổng quan', 'M4 11 12 4l8 7v9h-5v-6H9v6H4z'], ['reviews', 'Phiếu', 'M4 5h16v11h-8l-5 4v-4H4z'], ['results', 'Kết quả', 'M5 20v-7M12 20V5M19 20v-11'], ['kaizen', 'Cải tiến', 'M4 19h5v-5h5V9h5V4'], ['more', 'Cài đặt', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6']];
let ADMINS = ['Linh'], H = { title: 'Còn 5 ngày, 11 người chưa tự đánh giá', cyc: 'Kỳ 1 tới 15/12', sub: 'Kỳ 1 tới 15/12. Khảo sát tháng 12 mở tới 20/12.', missing: ['Dũng', 'Hà', 'Lan', 'Minh', 'Nam', 'Oanh', 'Tú', 'Uyên', 'Việt', 'Xuân', 'Yến'],
  rows: [['Nhập khẩu', 7, '5 / 7', '18 / 42', '7 / 10', '16/12, 14:00'], ['MP nội địa', 7, '6 / 7', '24 / 42', '9 / 12', '16/12, 15:00'], ['Non-MP', 6, '3 / 6', '8 / 30', '4 / 6', '17/12, 9:00'], ['Sourcing', 6, '1 / 6', '0 / 30', '0 / 2', 'Chưa đặt lịch']].map(([name, n, self, peer, ok, meet]) => ({ name, n, self, peer, ok, meet, late: meet === 'Chưa đặt lịch' })), all: { n: 26, self: '15 / 26', peer: '50 / 144', ok: '20 / 30' },
  kz: 'Phản hồi 2 đề xuất cải tiến', kzSub: 'Gấp nhất còn 3 ngày', mt: 'Đặt lịch họp cho nhóm Sourcing', mtSub: 'Họp sau khi kỳ kết thúc', svTitle: 'Khảo sát tháng 12', svLine: '18 trên 26 người đã nộp', svPct: '69%', grpLine: '4 nhóm, 26 người', groups: ['Nhập khẩu', 'MP nội địa', 'Non-MP', 'Sourcing'],
  head: 'Điểm yếu nhất của Phòng: mục tiêu và phản hồi', resSub: 'Khảo sát tháng 11, 22 trên 26 người trả lời, gộp cả Phòng. Thang điểm 1 tới 5.', dims: [['Tính đa dạng của công việc', '3,5', 'chưa đổi so với tháng 10', 70, 13, 4, '3,4'], ['Mức độ tự chủ', '3,7', 'chưa đổi so với tháng 10', 74, 15, 3, '3,7'], ['Hỗ trợ và ý nghĩa công việc', '3,6', 'chưa đổi so với tháng 10', 72, 14, 4, '3,5'], ['Khối lượng công việc', '3,2', 'chưa đổi so với tháng 10', 64, 10, 7, '3,3'], ['Mục tiêu và phản hồi', '2,8', 'giảm 0,6 so với tháng 10', 56, 6, 11, '3,1']].map(([l, x, prev, w, hi, lo, avg]) => ({ l, x, prev, flag: +x.replace(',', '.') < 3 || +((prev.match(/giảm (\d+,\d)/) || [0, '0'])[1].replace(',', '.')) >= 0.3 || lo / 22 >= 0.3, pct: w + '%', split: hi + ' đồng ý, ' + lo + ' không đồng ý. Trung bình 3 tháng ' + avg })),
  wait: [['Kế toán', 7], ['Người duyệt', 5], ['Nhà cung cấp', 4], ['Planning', 3], ['IQC', 2], ['Không chờ ai', 1]].map(([l, n]) => ({ l, n, pct: n / 7 * 100 + '%' })), month: 'Tháng 12', days: Array.from({ length: 31 }, (_, k) => k + 1), opens: 'Công bố kết quả 22/12', meets: [], list: [['1 tới 15', 'Đánh giá kỳ 1'], ['1 tới 20', 'Khảo sát tháng'], ['16 tới 31', 'Đánh giá kỳ 2'], ['22', 'Công bố kết quả khảo sát']] };
export const setAdmin = (d) => { ({ TEAM, ADMINS, IDEAS, REV, H } = d); };
const NO_REV = { who: '', grp: '', text: '', code: '', wit: '', st: '' }, NO_IDEA = { title: 'Chưa có đề xuất nào', who: '', why: '', st: null }, WHY = ['Không rõ việc cụ thể', 'Ảnh không rõ', 'Nhận xét về tính cách', 'Chỉ là yêu cầu cơ bản', 'Chưa có người xác nhận'];

export default class Admin extends React.Component {
  layout = globalThis.matchMedia?.('(min-width: 900px)');
  state = { wide: this.layout?.matches ?? innerWidth >= 900, page: this.props.startPage || 'home', busy: '' };
  resize = () => {
    const wide = this.layout.matches;
    // Trang chi tiết trên điện thoại nằm trong trang danh sách trên máy tính.
    const desktop = { review: 'reviews', idea: 'kaizen', more: 'home' };
    this.setState(({ page }) => ({ wide, page: (wide && desktop[page]) || page, enter: '' }));
  };
  componentDidMount() { this.layout?.addEventListener('change', this.resize); }
  componentWillUnmount() { clearTimeout(this.tt); this.layout?.removeEventListener('change', this.resize); }
  render() { const r = this.renderVals(); return this.state.wide ? <Desktop r={r} /> : <Phone r={r} />; }
  // Giữ nguyên phiếu và nội dung đang sửa nếu ghi hoặc tải lại thất bại.
  async run(action, write, msg, after = {}) {
    if (this.state.busy) return;
    const { page } = this.state;
    if (!this.props.demo) {
      this.setState({ busy: action, toast: '' });
      try {
        await write();
        await this.props.reload();
      } catch (e) {
        this.setState({ busy: '' });
        this.say(e.message || 'Không gửi được.');
        return;
      }
    }
    this.setState((s) => ({
      busy: '', ...after,
      ...(!this.props.demo && { rSt: {}, st: {}, team: TEAM }),
      ...(s.page === page && (page === 'review' || page === 'idea') && { page: PARENT[page], enter: 'sb' }),
    }));
    this.say(msg);
  }
  say(toast) { this.setState({ toast }); clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: '' }), 2400); }
  renderVals() {
    const s = { enter: '', team: TEAM, who: '', from: '', newName: '', newGroup: '', meetGroup: H.groups[0] || '', reminded: false, off: {}, meetAt: '', k: 0, r: 0, rTab: 0, rSt: {}, why: null, rErr: false, st: {}, text: {}, kErr: '', shake: 0, toast: '', ...this.state };
    const set = (o) => this.setState(o), paint = (on) => ({ on, bg: on ? NAVY : SOFT, fg: on ? 'var(--on)' : INK });
    const phone = !s.wide, open = (page, enter) => () => set({ page, enter: enter || 'st' });
    if (!IDEAS[s.k]) s.k = 0;
    if (!H.groups.includes(s.meetGroup)) s.meetGroup = H.groups[0] || '';
    const ci = IDEAS[s.k] || NO_IDEA, st = s.st[s.k] === undefined ? ci.st : s.st[s.k], text = s.text[s.k] === undefined ? ci.reply || '' : s.text[s.k];
    const p = {}; ['home', 'reviews', 'review', 'groups', 'cycles', 'results', 'kaizen', 'idea', 'more'].forEach((k) => { p[k] = s.page === k; });
    const stOf = (x, k) => s.rSt[k] || x.st, needs = (x, k) => x.need && !s.rSt[k], cntNeed = REV.filter(needs).length;
    const shownRev = REV.map((x, k) => ({ x, k })).filter(({ x, k }) => [needs(x, k), true, stOf(x, k) === 'Đã trả lại'][s.rTab]);
    if (!phone && !shownRev.some(({ k }) => k === s.r)) s.r = shownRev[0]?.k;
    const headOf = (x) => (x.good ? 'Ưu điểm' : 'Hạn chế') + (x.self ? ' tự đánh giá của ' : ' nhận xét cho ') + x.who, cr = REV[s.r] || NO_REV;
    const tint = (t) => t === 'Đã xác nhận' || t === 'Đạt' ? 'var(--ok)' : t === 'Đã trả lại' ? 'var(--on)' : 'var(--warn)';
    const settle = (label, msg) => {
      if (!REV[s.r]) return;
      const rSt = { ...s.rSt, [s.r]: label }, nx = REV.findIndex((x, k) => x.need && !rSt[k]);
      this.run(label === 'Đạt' ? 'pass' : 'sendBack', () => adm.review(s.r, label === 'Đạt', WHY[s.why]), msg,
        { rSt, why: null, rErr: false, ...(!phone && nx >= 0 && { r: nx }) });
    };
    const ptab = PARENT[s.page] || s.page;
    const T = this.props.theme || 'B', off = H.missing.length;
    return {
      page: s.page, rTab: s.rTab, busy: !!s.busy,
      submitProps: (action) => ({ disabled: !!s.busy, 'aria-busy': s.busy === action }),
      submitLabel: (action, label) => s.busy === action ? 'Đang gửi' : label,
      meetEmpty: !H.cyc ? H.title : !H.groups.length ? H.grpLine : '',
      tips: (H.dims || []).filter((d) => d.flag).sort((a, b) => +a.x.replace(',', '.') - +b.x.replace(',', '.')).map((d) => ({ l: d.l, ...TIPS[d.l] })),
      cls: T, th: { A: T === 'A', B: T === 'B', C: T === 'C' }, showNav: true, navCols: 'repeat(5, minmax(0, 1fr))', navW: '20%', p, back: () => set({ page: PARENT[s.page] || 'home', enter: 'sb' }), toReviews: open('reviews'), toGroups: open('groups', 'sf'), needTitle: cntNeed ? cntNeed + ' phiếu cần xem' : 'Không còn phiếu cần xem',
      remindPh: s.reminded ? 'var(--ok)' : 'var(--on)', remindInk: s.reminded ? 'var(--good)' : NAVY,
      rTabs: ['Cần xem (' + cntNeed + ')', 'Tất cả', 'Đã trả lại'].map((label, k) => ({ label, ...paint(s.rTab === k), pick: () => set({ rTab: k, why: null, rErr: false }) })), rEmpty: !shownRev.length,
      reviews: shownRev.map(({ x, k }) => ({ text: x.text, head: headOf(x) + ', ' + x.grp, state: stOf(x, k), tint: tint(stOf(x, k)), ...paint(!phone && s.r === k), pick: () => set({ r: k, why: null, rErr: false, ...(phone ? { page: 'review', enter: 'sf' } : {}) }) })),
      H, rv: { photo: cr.photo, text: cr.text, reply: cr.reply || '', head: REV[s.r] ? headOf(cr) + ', nhóm ' + cr.grp : 'Chưa có phiếu nào', facts: [['Ngày', cr.code, INK], ['Xác nhận', cr.wit, cr.need ? 'var(--bad)' : 'var(--good)'], ['Người viết', cr.self ? cr.who : 'Ẩn danh', INK], ['Trạng thái', stOf(cr, s.r), INK]].map(([k, v, c]) => ({ k, v, c })) },
      reasons: WHY.map((label, k) => ({ label, ...paint(s.why === k), pick: () => set({ why: k, rErr: false }) })), rErr: s.rErr,
      sendBack: () => s.why === null ? set({ rErr: true, shake: s.shake + 1 }) : settle('Đã trả lại', 'Đã trả lại. Người viết sẽ thấy lý do.'), pass: () => settle('Đạt', 'Đã đánh dấu đạt.'),
      tabX: 'translateX(' + Math.max(0, PH_TABS.findIndex((t) => t[0] === ptab)) * 100 + '%)', tabs: PH_TABS.map(([id, label, d], k) => { const on = ptab === id; return { label: T === 'B' && id === 'home' ? 'Kỳ này' : label, d, ca: on ? '#2233CC' : '#6A6E80', cb: on ? '#0E1230' : '#5C607A', cc: on ? '#16123A' : '#FFFFFF', cur: on ? 'page' : 'false', w: on ? 700 : 500, c: on ? NAVY : 'var(--mut)', cls: on && s.enter ? ['i0', 'i2', 'i1', 'i3', 'i2'][k] : '', pick: () => s.page !== id && set({ page: id, enter: on ? 'sb' : 'st' }) }; }), enter: s.enter, toast: s.toast, toKaizen: open('kaizen'), toCycles: open('cycles'),
      menu: [['home', 'Tổng quan'], ['reviews', 'Phiếu đánh giá'], ['results', 'Kết quả khảo sát'], ['kaizen', 'Đề xuất cải tiến'], ['groups', 'Chia nhóm'], ['cycles', 'Kỳ đánh giá và lịch']].map(([id, label]) => ({ label, cur: s.page === id ? 'page' : 'false', bg: s.page === id ? 'var(--card)' : 'transparent', fg: s.page === id ? NAVY : 'var(--card)', pick: open(id) })),
      remind: () => { if (!off) return this.say('Tất cả đã nộp.'); if (!navigator.clipboard?.writeText) return this.say('Trình duyệt không cho phép sao chép.'); navigator.clipboard.writeText('Nhắc mọi người nộp tự đánh giá: ' + H.missing.join(', ')).then(() => { set({ reminded: true }); this.say('Đã sao chép. Dán vào Slack để nhắc.'); }, () => this.say('Trình duyệt không cho phép sao chép.')); }, remindLabel: s.reminded ? 'Đã sao chép' : off ? 'Sao chép tên ' + off + ' người' : 'Đã nộp đủ', remindBg: s.reminded ? 'var(--good)' : NAVY,
      groupHint: !Object.keys(s.team).length ? H.grpLine : s.who ? 'Chọn nhóm để chuyển ' + s.who + ' sang.' : 'Mỗi nhóm 5 tới 8 người. Chạm vào một người để chuyển nhóm. Người chưa vào nhóm chưa dùng được ứng dụng.',
      sel: !!s.who, newName: s.newName, setNewName: (e) => set({ newName: e.target.value }), saveName: () => s.newName.trim() ? this.run('saveName', () => adm.rename(s.who, s.newName.trim()), 'Đã lưu tên.', { who: '', from: '' }) : this.say('Nhập tên trước khi lưu.'), adminLabel: ADMINS.includes(s.who) ? 'Bỏ quyền quản trị' : 'Cấp quyền quản trị', flipAdmin: () => this.run('flipAdmin', () => adm.admin(s.who, !ADMINS.includes(s.who)), 'Đã đổi quyền của ' + s.who + '.', { who: '', from: '' }),
      newGroup: s.newGroup, setNewGroup: (e) => set({ newGroup: e.target.value }), addGroup: () => s.newGroup.trim() ? this.run('addGroup', () => adm.group(s.newGroup.trim()), 'Đã thêm nhóm.', { newGroup: '', ...(this.props.demo ? { team: { ...s.team, [s.newGroup.trim()]: [] } } : {}) }) : this.say('Nhập tên nhóm trước.'),
      groups: Object.keys(s.team).map((name) => { const ps = s.team[name], real = name !== NONE, bad = real && (ps.length < 5 || ps.length > 8); return { name, count: ps.length, line: bad ? 'var(--amb)' : NAVY, target: !!s.who && s.from !== name,
        warn: !real ? '' : ps.length < 5 ? 'Dưới 5 người thì dễ đoán ra người viết nhận xét.' : ps.length > 8 ? 'Trên 8 người thì mỗi kỳ phải viết quá nhiều nhận xét.' : '',
        drop: () => this.run('move:' + name, () => adm.move(s.who, name), 'Đã chuyển ' + s.who + ' sang ' + name + '.',
          { team: { ...s.team, [s.from]: s.team[s.from].filter((x) => x !== s.who), [name]: [...ps, s.who] }, who: '', from: '' }),
        people: ps.map((x) => ({ name: x, ...paint(s.who === x), pick: () => set(s.who === x ? { who: '', from: '' } : { who: x, from: name, newName: x }) })) }; }),
      autos: !this.props.demo ? [] : ['Tự mở kỳ đánh giá vào ngày 1 và 16', 'Tự mở khảo sát tháng vào ngày 1', 'Nhắc người chưa nộp trước hạn 2 ngày', 'Nhắc qua Slack nếu chưa bật thông báo'].map((label, k) => { const on = !s.off[k]; return { label, on, bg: on ? NAVY : 'var(--line2)', x: on ? 'translateX(22px)' : 'translateX(0px)', flip: () => set({ off: { ...s.off, [k]: on } }) }; }),
      meetAt: s.meetAt, setMeet: (e) => set({ meetAt: e.target.value }), meetLabel: 'Lưu lịch họp', meetGroups: H.groups, meetGroup: s.meetGroup, setMeetGroup: (e) => set({ meetGroup: e.target.value }), saveMeet: () => H.cyc && s.meetAt && H.groups.includes(s.meetGroup) ? this.run('saveMeet', () => adm.meet(s.meetGroup, s.meetAt), 'Đã lưu lịch họp ' + s.meetGroup + '.') : this.say('Chọn ngày giờ trước khi lưu.'),
      ideas: IDEAS.map((x, k) => ({ ...x, ...paint(!phone && s.k === k), pick: () => set({ k, kErr: '', ...(phone ? { page: 'idea', enter: 'sf' } : {}) }) })), cur: ci,
      decide: ['Đang xem xét', 'Thử nghiệm', 'Áp dụng', 'Không thực hiện'].map((label, k) => ({ label, ...paint(st === k), pick: () => set({ st: { ...s.st, [s.k]: k }, kErr: '' }) })),
      replyLabel: st === 3 ? 'Lý do không thực hiện' : 'Phản hồi', reply: text, setReply: (e) => set({ text: { ...s.text, [s.k]: e.target.value }, kErr: '' }), kErr: s.kErr, kShake: s.shake % 2 ? 'ka' : 'kb',
      answer: () => { const miss = st === null || st === undefined ? 'Chọn một quyết định trước khi gửi.' : !text.trim() ? (st === 3 ? 'Ghi lý do để người đề xuất nắm được.' : 'Nhập nội dung phản hồi trước khi gửi.') : ''; miss ? set({ kErr: miss, shake: s.shake + 1 }) : IDEAS[s.k] && this.run('answer', () => adm.idea(s.k, st, text.trim()), 'Đã gửi phản hồi.'); }
    };
  }
}
