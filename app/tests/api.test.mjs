// Chạy trong app/:  npm test
// Đưa api.js và adminApi.js thật chạy trên đúng các file SQL, đi hết một kỳ: tự phê, phê bình, khảo sát, Kaizen, admin.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
const at = (p) => new URL(p, import.meta.url);
const { PGlite, types } = createRequire(import.meta.url)('@electric-sql/pglite');
let db, srv, api, adm, U = {}, homNay;
const me = (n) => { globalThis.__me = U[n]; };
before(async () => {
  // PostgREST trả ngày dạng chữ và số đếm dạng số, nên đọc giống vậy.
  db = new PGlite({ parsers: { [types.DATE]: (s) => s, [types.TIMESTAMPTZ]: (s) => new Date(s).toISOString(), [types.INT8]: Number } });
  await db.exec(readFileSync(at('../../supabase/tests/supabase_stub.sql'), 'utf8'));
  await db.exec(`create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text); alter table storage.objects enable row level security; grant usage on schema storage to authenticated; grant select, insert on storage.objects to authenticated`);
  for (const f of readdirSync(at('../../supabase/migrations')).sort()) await db.exec(readFileSync(at('../../supabase/migrations/' + f), 'utf8'));
  globalThis.__as = (sql, args) => db.transaction(async (tx) => { await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: globalThis.__me })]); await tx.exec('set local role authenticated'); return (await tx.query(sql, args)).rows; });
  for (const n of ['sep', 'linh', 'ha', 'dung', 'mai', 'quan']) U[n] = (await db.query('insert into auth.users (email) values ($1) returning id', [n + '@t.vn'])).rows[0].id;
  await db.query('update people set active = true, is_admin = true where id = $1', [U.sep]);
  homNay = (await db.query('select today() d')).rows[0].d;
  await db.query('insert into cycles (starts_on, ends_on) values (today() - 20, today() - 6), (today() - 5, today() + 5)');
  await db.query("insert into surveys (month, closes_on, results_on) values (date_trunc('month', today() - 40)::date, today() + 1, today() + 2)");
  srv = await createServer({ root: fileURLToPath(at('..')), configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true }, resolve: { alias: { '@supabase/supabase-js': fileURLToPath(at('./supabase-shim.js')) } } });
  api = await srv.ssrLoadModule('/src/api.js'); adm = await srv.ssrLoadModule('/src/adminApi.js');
});
after(() => srv?.close());
const viec = (o) => ({ text: 'Gửi Kho lịch dỡ hàng trễ một ngày', day: homNay, photo: '', ...o });
// Nén và tải ảnh cần canvas của trình duyệt, nên ở đây coi như ảnh đã nằm trên kho.
const anh = () => { const n = crypto.randomUUID() + '.jpg'; api.usePhoto('https://anh/' + n, n); return 'https://anh/' + n; };

test('người chưa được bật thì về màn đăng nhập', async () => { me('linh'); assert.equal((await api.load()).state.scr, 'login'); });
test('admin chia nhóm, bật người, đặt lịch họp', async () => {
  me('sep'); assert.equal((await api.load()).admin, true); let a = await adm.loadAdmin();      // admin vào được ngay, chưa cần qua màn đồng ý
  assert.deepEqual(a.TEAM[adm.NONE].sort(), ['dung', 'ha', 'linh', 'mai', 'quan', 'sep']);
  await adm.adm.group('Nhập khẩu'); await adm.loadAdmin();
  for (const n of ['linh', 'ha', 'dung', 'mai', 'quan']) await adm.adm.move(n, 'Nhập khẩu');
  await adm.adm.meet('Nhập khẩu', homNay + 'T10:00'); a = await adm.loadAdmin();
  assert.equal(a.TEAM['Nhập khẩu'].length, 5); assert.equal(a.H.rows[0].n, 5); assert.equal(a.H.rows[0].late, false); assert.equal(a.H.missing.length, 5);
});
test('database trống và admin chưa có nhóm: màn nào cũng phải vẽ được', async () => {
  const R = await import('react'), { renderToString } = await import('react-dom/server'), E = await srv.ssrLoadModule('/src/MainLogic.jsx'), A = await srv.ssrLoadModule('/src/AdminLogic.jsx'), hong = [];
  const ve = (C, p, o) => { try { assert.ok(renderToString(R.createElement(C, { demo: false, reload() {}, ...p })).length > 300); } catch (e) { hong.push(o + ': ' + e.message); } };
  const thu = async (o) => {
    const b = await api.load(), a = await adm.loadAdmin(); E.setData(b.data); A.setAdmin(a);
    for (const theme of ['A', 'B', 'C']) {
      for (const scr of ['login', 'style', 'consent', 'install', 'notify', 'home', 'me', 'daily', 'survey', 'question', 'results', 'hub', 'self', 'peer', 'inbox', 'confirm', 'caught', 'void', 'kaizen', 'kform', 'kview', 'vote']) ve(E.default, { init: { ...b.state, scr, theme } }, `${o} ${theme} ${scr}`);
      for (const w of [1280, 390]) for (const startPage of ['home', 'reviews', 'review', 'groups', 'cycles', 'results', 'kaizen', 'idea', 'more', 'votes', 'rates', 'rate']) { globalThis.innerWidth = w; ve(A.default, { theme, startPage }, `${o} ${theme} admin ${w} ${startPage}`); }
    }
  };
  me('sep'); await thu('có kỳ');
  // như ngày đầu chưa chạy open_periods()
  const cu = globalThis.__as; globalThis.__as = async (q, x) => (/from (cycles|surveys)/.test(q) ? [] : cu(q, x)); try { await thu('chưa có kỳ'); } finally { globalThis.__as = cu; }
  assert.deepEqual(hong, []);
});
test('lần đầu hỏi kiểu, rồi đồng ý, rồi vào trang chủ', async () => {
  me('linh'); let b = await api.load(); assert.equal(b.state.scr, 'style'); await api.act.style('C'); b = await api.load(); assert.deepEqual([b.state.scr, b.state.theme], ['consent', 'C']);
  for (const n of ['linh', 'ha', 'dung', 'mai', 'quan']) { me(n); await api.act.agree(); }
  me('linh'); b = await api.load(); assert.equal(b.state.scr, 'home'); assert.equal(b.data.MATES.length, 4); assert.equal(b.data.HAS_PROMISE, false);
});
test('tự phê, phê bình, mở lại không mất phần đã viết', async () => {
  me('linh'); await api.load();
  const self = { good: viec({ photo: anh(), wit: 'ha' }), bad: {}, iff: 'hàng về mà thiếu C/O', then: 'nhắn xin bản nháp trước 3 ngày', kept: null };
  await api.act.self(self); let b = await api.load(); assert.equal(b.state.selfDone, true); assert.equal(b.state.good.text, self.good.text); assert.equal(b.state.then, self.then);
  await api.act.peer({ mate: 'dung', pg: {}, pb: viec({ photo: anh() }) }); await api.act.skip({ mate: 'mai' }); b = await api.load();
  assert.deepEqual(Object.keys(b.state.mates).sort(), ['dung', 'mai']); assert.equal(b.data.DRAFT.dung.pb.text, self.good.text);
  await api.act.peer({ mate: 'dung', ...b.data.DRAFT.dung, pg: viec({ photo: anh(), text: 'Gọi lại hãng tàu ngay khi đổi lịch' }) }); b = await api.load(); assert.ok(b.data.DRAFT.dung.pb && b.data.DRAFT.dung.pg);
});
test('người được nhờ xác nhận; admin trả phiếu; người viết sửa lại', async () => {
  me('ha'); let b = await api.load(); assert.equal(b.data.ASKS.length, 1); await api.act.confirm(0, 2); me('sep'); const a = await adm.loadAdmin();
  const k = a.REV.findIndex((r) => r.self); assert.equal(a.REV[k].need, true); assert.match(a.REV[k].photo, /^https/);
  await adm.adm.review(k, false, 'Ảnh không rõ'); me('linh'); b = await api.load(); assert.equal(b.state.returned, true); assert.equal(b.data.RET[0].why, 'Ảnh không rõ');
  await api.act.fix({ redo: b.data.RET[0], side: 0, pg: { ...b.data.RET[0].form, text: 'Báo Kho lịch dỡ hàng trễ, kèm ảnh email' } }); b = await api.load(); assert.equal(b.state.returned, false); assert.match(b.state.good.text, /kèm ảnh/);
});
test('khảo sát: 5 phiếu thì có kết quả, câu 24 ghi đúng', async () => {
  const W = ['Planning', 'Log', 'Kho', 'IQC', 'Kế toán', 'ERP', 'Người duyệt', 'Nhà cung cấp', 'Không chờ ai'];
  me('linh'); const ord = [...(await api.load()).data.FORM.map((x) => x - 1).reverse(), 29, 30], ans = Object.fromEntries(ord.map((q, p) => [p, q === 29 ? 4 : q === 10 ? 3 : (q * 7) % 5]));
  for (const n of ['linh', 'ha', 'dung', 'mai', 'quan']) { me(n); await api.load(); await api.act.survey({ ord, ans, wish: n === 'ha' ? 'Planning ghi rõ chuyền nào cần' : '', wishOn: true }, W); }
  me('linh'); assert.equal((await api.load()).state.surveyDone, true);
  await db.query('update surveys set closes_on = today() - 1, results_on = today()');
  me('sep'); const a = await adm.loadAdmin(); assert.equal(a.H.dims.length, 5); assert.deepEqual([a.H.wait[0].l, a.H.wait[0].n], ['Kế toán', 5]); assert.equal((await api.load()).data.SCORES.length, 5); assert.equal(a.H.ppl.length, 5); assert.equal(a.H.ppl[0].cells.length, 5);
});
test('Kaizen: gửi, bầu, admin trả lời; đổi tên, tắt nhắc việc', async () => {
  const la = (x) => x.title.startsWith('Gửi lịch');
  me('linh'); await api.load(); await api.act.idea({ idea: 'Gửi lịch lô về mỗi sáng', problem: '' }, 'Nhanh hơn'); let b = await api.load(); const i = b.data.IDEAS.find(la);
  me('ha'); await api.load(); for (const on of [true, false, true]) await api.act.vote(i.id, on); await api.act.notify({ 0: true });
  me('sep'); let a = await adm.loadAdmin(); const k = a.IDEAS.findIndex(la); assert.match(a.IDEAS[k].who, /^1 người.*linh\./); await adm.adm.idea(k, 1, 'Làm thử tới cuối tháng'); await adm.adm.rename('ha', 'Hà'); a = await adm.loadAdmin();
  assert.equal(a.IDEAS[k].st, 1); assert.ok(a.TEAM['Nhập khẩu'].includes('Hà')); me('ha'); b = await api.load(); assert.equal(b.state.off[0], true);
});
test('bình chọn: bầu, sửa trong tuần, admin thấy tổng, cờ bầu qua lại và chốt', async () => {
  const LY = 'Chỉ cách tính trọng lượng tính cước cho người mới', DAI = LY + ', rồi gửi file mẫu cho cả nhóm dùng chung';
  me('linh'); let b = await api.load(); assert.deepEqual([b.state.voted, b.data.KUDOS.starUsed, b.data.KUDOS.award], [false, false, null]);
  await api.act.kudos({ vote: { who: 'dung', text: LY } }); await api.act.kudos({ vote: { who: 'Hà', text: DAI, star: true } }); b = await api.load();
  assert.deepEqual([b.state.voted, b.state.vote.who, b.state.vote.star, b.data.KUDOS.list.length], [true, 'Hà', true, 1]);
  me('ha'); await api.load(); await api.act.kudos({ vote: { who: 'linh', text: LY } });
  me('dung'); await api.load(); await api.act.kudos({ vote: { who: 'Hà', text: LY } });
  // tuần trước linh và Hà cũng bầu cho nhau
  await db.query("insert into kudos select voter_id, week - 7, month, nominee_id, reason, false, 1 from kudos where nominee_id in (select id from people where name in ('linh', 'Hà')) and voter_id in (select id from people where name in ('linh', 'Hà'))");
  me('sep'); let a = await adm.loadAdmin(); const m = a.KUD.months[0];
  assert.equal(m.votes, 5); assert.equal(m.rows[0].name, 'Hà'); assert.equal(m.rows[0].pts, 4, 'ngôi sao x2 + 1 phiếu thường + 1 phiếu tuần trước'); assert.equal(m.rows[0].why.length, 3);
  assert.equal(m.flags.length, 1); assert.match(m.flags[0], /bầu cho nhau 2 tuần/); assert.match(a.H.vtSub, /^5 phiếu từ 3 người/);
  await adm.adm.award(m.key, 'Hà'); await adm.adm.weight(3); a = await adm.loadAdmin(); assert.deepEqual([a.KUD.months[0].award, a.KUD.weight], ['Hà', 3]);
  me('dung'); b = await api.load(); assert.equal(b.data.KUDOS.award.who, 'Hà'); assert.equal(b.data.KUDOS.weight, 3);
});
test('đánh giá hiệu suất: admin chấm, không có mình trong danh sách, người được chấm thấy khi hết tháng', async () => {
  me('sep'); let a = await adm.loadAdmin(); const [truoc, nay] = a.RATE.months;
  assert.ok(!truoc.rows.some((x) => x.name === 'sep')); assert.ok(truoc.rows.some((x) => x.name === 'Hà'));
  await adm.adm.rate(truoc.key, 'Hà', 4, 'Đưa lô hàng gấp về sớm hai ngày'); await adm.adm.rate(nay.key, 'Hà', 2); a = await adm.loadAdmin();
  assert.deepEqual([a.RATE.months[0].rows.find((x) => x.name === 'Hà').score, a.RATE.months[1].rows.find((x) => x.name === 'Hà').score], [4, 2]); assert.match(a.H.rtSub, /^1 trên/);
  me('ha'); let b = await api.load(); assert.deepEqual(b.data.RATINGS.map((x) => x.text), ['4 trên 5, tốt']); assert.equal(b.data.RATINGS[0].note, 'Đưa lô hàng gấp về sớm hai ngày');
  me('dung'); assert.equal((await api.load()).data.RATINGS.length, 0);
});
