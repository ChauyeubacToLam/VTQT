// Chạy trong app/:  npm test
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const at = (p) => new URL(p, import.meta.url);
const { PGlite } = createRequire(at('../../app/package.json'))('@electric-sql/pglite');
const U = {}; let db, kyCu, ky, ks, G = {};

before(async () => {
  db = new PGlite();
  await db.exec(readFileSync(at('./supabase_stub.sql'), 'utf8'));
  await db.exec(`create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text); alter table storage.objects enable row level security; grant usage on schema storage to authenticated; grant select, insert on storage.objects to authenticated`);
  for (const f of readdirSync(at('../migrations')).sort()) await db.exec(readFileSync(at('../migrations/' + f), 'utf8'));
  for (const n of ['sep', 'linh', 'ha', 'dung', 'mai', 'quan', 'an', 'la']) U[n] = (await db.query('insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id', [n + '@t.vn', { name: n }])).rows[0].id;
  for (const g of ['Nhập khẩu', 'Non-MP']) G[g] = (await db.query('insert into groups (name) values ($1) returning id', [g])).rows[0].id;
  for (const n of ['linh', 'ha', 'dung', 'mai', 'quan']) await db.query('update people set active = true, group_id = $2 where id = $1', [U[n], G['Nhập khẩu']]);
  await db.query('update people set active = true, group_id = $2 where id = $1', [U.an, G['Non-MP']]);
  await db.query('update people set active = true, is_admin = true where id = $1', [U.sep]);       // "la": tự đăng ký, chưa bật
  // kỳ tính theo hôm nay để test chạy ngày nào cũng đúng
  kyCu = (await db.query('insert into cycles (starts_on, ends_on) values (today() - 20, today() - 6) returning id')).rows[0].id;
  ky = (await db.query('insert into cycles (starts_on, ends_on) values (today() - 5, today() + 5) returning id')).rows[0].id;
  ks = (await db.query("insert into surveys (month, closes_on, results_on) values (date_trunc('month', today())::date, today() + 1, today() + 2) returning id")).rows[0].id;
  form = (await db.query('select items from surveys where id = $1', [ks])).rows[0].items;
  for (const n of ['linh', 'ha', 'dung', 'mai', 'an', 'sep']) await as(n, "select agree('v2')");     // quan chưa đồng ý
});
async function as(who, sql, args = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [who ? JSON.stringify({ sub: U[who] }) : '']);
    await tx.exec(`set local role ${who ? 'authenticated' : 'anon'}`);
    return (await tx.query(sql, args)).rows;
  });
}
const no = (p, re) => assert.rejects(p, re);
const ANH = '11111111-2222-3333-4444-555555555555.jpg'; let homNay; const v = async (o) => { homNay ??= (await db.query('select today()::text d')).rows[0].d; return { photo: crypto.randomUUID() + '.jpg', happened_on: homNay, what: 'Gửi Kho lịch dỡ hàng trễ một ngày', ...o }; };
const tuPhe = async (n, w, o) => as(n, 'select submit_self($1,$2,$3,$4,$5)', [ky, null, await v({ witness: U[w], ...o }), 'hàng về mà thiếu C/O', 'nhắn xin bản nháp trước 3 ngày']);
const phe = async (n, ai, o) => as(n, 'select submit_peer($1,$2,$3,$4)', [ky, U[ai], null, await v(o)]);

test('khách và người chưa bật không đọc được gì', async () => {
  for (const t of ['people', 'entries', 'ideas', 'survey_answers', 'entry_authors']) await no(as(null, `select * from ${t}`), /permission denied/);
  await no(as(null, 'select * from idea_board()'), /permission denied/);
  assert.equal((await as('la', 'select * from cycles')).length, 0);
  assert.equal((await as('la', 'select * from people')).length, 1);
  await no(tuPhe('la', 'ha'), /chưa được bật/);
  await no(tuPhe('quan', 'ha'), /đồng ý/);
});
test('không ai ghi thẳng vào bảng, không tự lên admin', async () => {
  for (const q of ["insert into groups (name) values ('x')", 'delete from entries', 'update entries set answer = null', 'update people set is_admin = true', 'insert into self_reviews select id, null from people']) await no(as('linh', q), /permission denied/);
  for (const q of [`select put_entry('${ky}', true, true, '${U.ha}', '${U.linh}', '{}')`, 'select open_periods()', `select admin_review('${ky}', true)`, `select admin_save_person('${U.linh}', 'x', null, true, true)`, `select * from admin_progress('${ky}')`]) await no(as('linh', q), /permission denied|Chỉ admin/);
  await as('linh', `update people set notify = '{"cycle":false}' where id = '${U.ha}'`);
  assert.equal((await db.query('select notify from people where id = $1', [U.ha])).rows[0].notify.cycle, true);
});
test('tự phê: chặn ngày ngoài kỳ, viết ngắn, tự làm chứng; người khác nhóm xác nhận được', async () => {
  await no(phe('linh', 'dung'), /Nộp tự phê trước/);
  await no(tuPhe('linh', 'ha', { photo: '../linh.jpg' }), /photo/);
  await no(tuPhe('linh', 'ha', { happened_on: '2020-01-01' }), /ngoài kỳ/);
  await no(tuPhe('linh', 'ha', { what: 'ngắn' }), /check constraint/);
  await no(tuPhe('linh', 'linh'), /người khác/);
  await no(tuPhe('linh', 'la'), /người khác/); await tuPhe('linh', 'an');
  await no(as('linh', 'select submit_self($1,null,null,$2,$3)', [kyCu, 'nếu có việc gì', 'thì tôi sẽ làm ngay']), /không mở/);
  await tuPhe('linh', 'ha'); await tuPhe('linh', 'ha', { what: 'Gửi Kho lịch dỡ hàng trễ hai ngày liền' });          // nộp lại là sửa
  assert.equal((await as('linh', 'select * from entries')).length, 1);
});
test('người làm chứng thấy và trả lời, người ngoài thì không', async () => {
  const [e] = await as('ha', 'select * from entries where is_self');
  assert.equal(e.subject_id, U.linh);
  assert.equal((await as('mai', 'select * from entries')).length, 0);
  await no(as('mai', 'select answer_entry($1, $2)', [e.id, 'yes']), /không chờ bạn/);
  await no(as('linh', 'select answer_entry($1, $2)', [e.id, 'yes']), /không chờ bạn/);
  await as('ha', 'select answer_entry($1, $2)', [e.id, 'yes']);
  assert.equal((await as('linh', 'select answer from entries'))[0].answer, 'yes');
});
test('phê bình: không ai, kể cả admin, đọc được tên người viết', async () => {
  await no(phe('linh', 'an'), /cùng nhóm/); await no(phe('linh', 'linh'), /cùng nhóm/);
  assert.equal((await as('linh', 'select peers_left($1)', [ky])).length, 4);
  await phe('linh', 'dung', { photo: ANH }); await as('linh', 'select skip_peer($1,$2)', [ky, U.mai]);
  assert.equal((await as('linh', 'select peers_left($1)', [ky])).length, 2, 'đã góp ý hoặc bỏ qua thì hết nợ');
  await as('linh', "insert into storage.objects (bucket_id, name) values ('evidence', $1)", [ANH]);
  await no(as('linh', "insert into storage.objects (bucket_id, name) values ('evidence', 'linh.jpg')"), /row-level security/);
  assert.equal((await as('quan', 'select * from storage.objects')).length, 0, 'không đọc được phiếu thì không mở được ảnh');
  assert.equal((await as('sep', 'select * from storage.objects')).length, 1);
  assert.equal((await as('dung', 'select * from entries')).length, 0, 'kỳ chưa đóng thì người nhận chưa thấy');
  const [e] = await as('sep', 'select * from entries where not is_self');
  assert.ok(!Object.values(e).includes(U.linh), 'phiếu admin đọc không chứa người viết');
  assert.equal((await as('sep', 'select * from entry_authors')).length, 0);
  assert.equal((await as('dung', 'select * from entry_authors')).length, 0);
  assert.equal((await as('linh', 'select * from entry_authors where subject_id <> author_id')).length, 1);
  await db.query('update cycles set ends_on = today() - 1 where id = $1', [ky]);
  const [f] = await as('dung', 'select * from entries');
  assert.equal(f.id, e.id); assert.equal((await as('mai', 'select * from entries')).length, 0);
  assert.equal((await as('dung', 'select * from storage.objects')).length, 0, 'người nhận không mở được ảnh phê bình');
  await no(as('dung', 'select submit_self($1,$2,null,$3,$4)', [ky, await v({ photo: ANH, witness: U.ha }), 'hàng về mà thiếu C/O', 'nhắn xin bản nháp trước 3 ngày']), /không mở/);
  await as('dung', 'select answer_entry($1,$2,$3)', [e.id, 'no', 'Hãng tàu đổi lịch']);
  const g = await as('mai', 'select * from group_digest($1)', [ky]); assert.equal(g.length, 1); assert.deepEqual(Object.keys(g[0]), ['is_good', 'what']);
  assert.equal((await as('an', 'select * from group_digest($1)', [ky])).length, 0);
});
test('admin trả lại, người viết sửa được dù kỳ đã đóng', async () => {
  const [e] = await as('sep', 'select id from entries where not is_self');
  await no(as('sep', 'select admin_review($1, false)', [e.id]), /Chọn lý do/);
  await no(as('linh', 'select rewrite_entry($1,$2)', [e.id, await v()]), /không chờ bạn/);
  await as('sep', 'select admin_review($1, false, $2)', [e.id, 'Thiếu con số']);
  await no(as('mai', 'select rewrite_entry($1,$2)', [e.id, await v()]), /không chờ bạn/);
  const d = (await db.query('select (today() - 2)::text d')).rows[0].d;
  await as('linh', 'select rewrite_entry($1,$2)', [e.id, await v({ happened_on: d, what: 'Gửi Kho lịch dỡ hàng trễ 2 ngày' })]);
  const [f] = await as('sep', 'select * from entries where id = $1', [e.id]);
  assert.deepEqual([f.review, f.answer, f.what], ['new', null, 'Gửi Kho lịch dỡ hàng trễ 2 ngày']);
  const p = await as('sep', 'select * from admin_progress($1)', [ky]); const nk = p.find((x) => x.group_name === 'Nhập khẩu');
  assert.deepEqual([+nk.people, +nk.self_done, +nk.peer_done, +nk.peer_total, nk.missing.length], [5, 1, 1, 20, 4]);
});
let form = [];
const phieu = (x = 3) => { const a = Array(29).fill(null); form.forEach((i) => { a[i - 1] = x; }); a[10] = 4; return a; };
test('khảo sát: nộp một lần, gắn tên, đủ 5 phiếu và tới ngày mới mở; admin xem điểm từng người', async () => {
  await no(as('linh', 'select submit_survey($1,$2,$3)', [ks, phieu(4), 'Kho']), /trả lời bừa/);
  const sai = phieu(); sai[10] = 2; await no(as('linh', 'select submit_survey($1,$2,$3)', [ks, sai, 'Kho']), /trả lời bừa/);
  await no(as('linh', 'select submit_survey($1,$2,$3)', [ks, [4, 4], 'Kho']), /thiếu câu/);
  assert.ok(form.length === 22 || form.length === 29, 'phiếu tháng: 22 câu, thêm 7 câu Edmondson tháng 3, 6, 9, 12');
  const thieu = phieu(); thieu[form[0] - 1] = null; await no(as('linh', 'select submit_survey($1,$2,$3)', [ks, thieu, 'Kho']), /thiếu câu/);
  if (form.length < 29) await no(as('linh', 'select submit_survey($1,$2,$3)', [ks, Array.from({ length: 29 }, (_, k) => (k === 10 ? 4 : 1 + (k % 5))), 'Kho']), /thiếu câu/);
  for (const n of ['linh', 'ha', 'dung', 'mai']) await as(n, 'select submit_survey($1,$2,$3,$4,$5)', [ks, phieu(), 'Kế toán', 'Bớt ký tay', n === 'ha']);
  await no(as('linh', 'select submit_survey($1,$2,$3)', [ks, phieu(), 'Kho']), /duplicate key/);
  for (const n of ['linh', 'sep']) await no(as(n, 'select * from survey_answers'), /permission denied/);
  assert.equal((await as('mai', 'select * from survey_receipts')).length, 1);
  const r = async () => (await as('an', 'select survey_results($1) r', [ks]))[0].r;
  assert.equal((await r()).ready, false);
  await db.query("update surveys set month = month - interval '2 month', closes_on = today() - 2, results_on = today() - 1 where id = $1", [ks]);
  assert.equal((await r()).too_few, true);
  await db.query('insert into survey_answers (survey_id, scores, waiting) values ($1,$2,$3)', [ks, phieu(5), 'Kho']);
  const x = await r(); assert.equal(x.answered, 5); assert.equal(x.dims.S, 3.4); assert.equal(x.dims.T, 2.6, 'câu ngược phải đảo điểm');
  assert.deepEqual([x.split.S, x.split.T], [[0, 1], [1, 0]]);
  const ng = await as('sep', 'select * from admin_survey_people($1) order by a', [ks]); assert.equal(ng.length, 4, 'phiếu không gắn tên không hiện');
  assert.deepEqual([+ng[0].a, +ng[0].t], [3, 3]); await no(as('linh', 'select * from admin_survey_people($1)', [ks]), /Chỉ admin/);
  assert.deepEqual(x.waiting, { 'Kế toán': 4, Kho: 1 }); assert.equal(x.wishes.length, 3);
});
test('Kaizen: admin luôn thấy tên người gửi, nhân viên thấy khi admin bật; từ chối phải có lý do', async () => {
  await as('linh', "select send_idea('Gộp danh mục hồ sơ')"); await as('linh', "select send_idea('Báo lô về mỗi sáng')");
  let b = await as('an', 'select * from idea_board()'); assert.equal(b.length, 3); assert.equal(b.filter((i) => i.author).length, 0);
  assert.deepEqual((await as('sep', 'select author from idea_board()')).map((i) => i.author).sort(), ['ha', 'linh', 'linh']);
  await no(as('linh', 'select admin_idea_names(true)'), /Chỉ admin/); await as('sep', 'select admin_idea_names(true)');
  b = await as('an', 'select * from idea_board()'); assert.equal(b.filter((i) => i.author).length, 3); await as('sep', 'select admin_idea_names(false)');
  await no(as('sep', 'select * from ideas'), /permission denied/);
  await as('an', 'insert into idea_votes (idea_id) values ($1)', [b[0].id]);
  await no(as('an', 'insert into idea_votes values ($1,$2)', [b[0].id, U.linh]), /row-level security/);
  await no(as('sep', "select admin_answer_idea($1,'no',null)", [b[0].id]), /check constraint/);
  await no(as('linh', "select admin_answer_idea($1,'done','ok')", [b[0].id]), /Chỉ admin/);
});
test('mở kỳ tự động: chạy lại không trùng, tháng 2 vẫn đúng', async () => {
  for (let i = 0; i < 2; i++) await db.exec("select open_periods('2035-02-03'); select open_periods('2035-02-20')");
  const r = (await db.query("select starts_on::text a, ends_on::text b from cycles where starts_on >= '2035-01-01' order by 1")).rows;
  assert.deepEqual(r, [{ a: '2035-02-01', b: '2035-02-15' }, { a: '2035-02-16', b: '2035-02-28' }]);
});
test('phải luôn còn một admin; nghỉ việc thì hết quyền ngay', async () => {
  await no(as('sep', 'select admin_save_person($1,$2,null,false,false)', [U.sep, 'sep']), /ít nhất một admin/);
  await as('sep', 'select admin_save_person($1,$2,$3,false,false)', [U.mai, 'mai', G['Nhập khẩu']]);
  assert.equal((await as('mai', 'select * from cycles')).length, 0);
});
test('phong cách: tự đổi của mình, không đổi được của người khác, không nhận kiểu lạ', async () => {
  await as('linh', "update people set style = 'fun' where id = $1", [U.linh]); await as('linh', "update people set style = 'calm' where id = $1", [U.ha]);
  const r = (await db.query('select name, style from people where id = any($1) order by name', [[U.linh, U.ha]])).rows;
  assert.deepEqual(r, [{ name: 'ha', style: null }, { name: 'linh', style: 'fun' }]);
  await no(as('linh', "update people set style = 'x' where id = $1", [U.linh]), /check constraint/);
});
test('F12: người đã đăng nhập gọi thẳng API vẫn không vượt được quyền', async () => {
  // không lên quyền, không đổi nhóm, không tự bật, không sửa phiếu đã nộp
  for (const q of ["update people set is_admin = true where id = auth.uid()", 'update people set active = true', `update people set group_id = '${G['Non-MP']}'`, "update people set notify = '{}', is_admin = true", "update entries set answer = 'yes'", 'delete from entry_authors', "insert into entries (what) values ('x')", "update promises set outcome = 'done'", 'delete from survey_receipts', "update cycles set ends_on = '2099-01-01'", "update ideas set status = 'done'", 'truncate people'])
    await no(as('linh', q), /permission denied/);
  // mọi hàm quản trị đều tự kiểm tra quyền, kể cả khi sửa giao diện để hiện nút
  const fns = (await db.query("select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and proname like 'admin\\_%'")).rows.map((r) => r.f);
  assert.ok(fns.length >= 6);
  for (const f of fns) { const t = f.slice(f.indexOf('(') + 1, -1).split(','); await no(as('linh', `select ${f.slice(0, f.indexOf('('))}(${t.map((x) => `null::${x}`).join(',')})`), /Chỉ admin/); }
  // bảng nào cũng bật RLS, khách không gọi được hàm nào
  assert.equal((await db.query("select relname from pg_class c join pg_namespace n on n.oid = relnamespace where nspname = 'public' and relkind = 'r' and not relrowsecurity")).rows.length, 0);
  assert.deepEqual((await db.query("select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')")).rows, []);
});
test('F12: không gửi được chữ quá dài hay lựa chọn lạ, không mượn được ảnh người khác', async () => {
  const k = (await db.query('insert into cycles (starts_on, ends_on) values (today() - 1, today() + 9) returning id')).rows[0].id, s = (await db.query("insert into surveys (month, closes_on, results_on) values (date_trunc('month', today())::date, today() + 31, today() + 32) returning id")).rows[0].id;
  const nop = async (n, o) => as(n, 'select submit_self($1,$2,null,$3,$4)', [k, await v({ witness: U.ha, ...o }), 'hàng về mà thiếu C/O', 'nhắn xin bản nháp trước 3 ngày']);
  await no(nop('dung', { photo: ANH }), /duplicate key/); await no(nop('dung', { what: 'x'.repeat(1001) }), /check constraint/); await nop('dung');
  // không ai chứng kiến thì để trống người xác nhận; tự chọn mình thì không được
  await nop('dung', { witness: null }); assert.equal((await db.query('select count(*)::int n from entries where cycle_id = $1 and is_self and responder_id is null', [k])).rows[0].n, 1);
  await no(nop('dung', { witness: U.dung }), /người khác/);
  // không có ảnh vẫn nộp được
  await nop('dung', { photo: null }); assert.equal((await db.query('select count(*)::int n from entries where cycle_id = $1 and is_self and photo is null', [k])).rows[0].n, 1);
  await no(as('linh', 'select submit_survey($1,$2,$3)', [s, phieu(), 'Chữ tự bịa']), /check constraint/);
  await no(as('linh', 'select send_idea($1)', ['x'.repeat(501)]), /check constraint/);
  await no(as('linh', 'update people set notify = $1 where id = $2', [JSON.stringify(Array.from({ length: 500 }, (_, i) => i)), U.linh]), /check constraint/);
  await no(as('linh', "insert into push_subscriptions (endpoint, keys) values ('http://127.0.0.1', '{}')"), /check constraint/);
});
test('bình chọn: mỗi tuần một phiếu, mỗi tháng một sao, chỉ admin thấy người bầu', async () => {
  const LY = 'Chỉ cách tính trọng lượng tính cước cho người mới', DAI = LY + ', rồi gửi file mẫu cho cả nhóm dùng chung';
  const bau = (n, ai, ly, sao) => as(n, 'select vote_kudos($1,$2,$3)', [U[ai], ly, !!sao]), thang = "date_trunc('month', today())::date";
  await no(bau('linh', 'linh', LY), /đồng nghiệp/); await no(bau('linh', 'la', LY), /đồng nghiệp/); await no(bau('quan', 'ha', LY), /đồng ý/);
  await no(bau('linh', 'ha', 'ngắn quá'), /20 ký tự/); await no(bau('linh', 'ha', LY, true), /50 ký tự/);
  await bau('linh', 'ha', LY); await bau('linh', 'an', DAI, true);                                    // bầu lại trong tuần là sửa
  let r = await as('linh', 'select * from kudos'); assert.equal(r.length, 1); assert.deepEqual([r[0].nominee_id, r[0].star, r[0].weight], [U.an, true, 2]);
  await db.query('update kudos set week = week - 7 where voter_id = $1', [U.linh]);                    // coi như phiếu tuần trước, cùng tháng
  await no(bau('linh', 'ha', DAI, true), /đã dùng/); await bau('linh', 'ha', LY);
  assert.equal((await as('linh', 'select * from kudos')).length, 2);
  assert.equal((await as('ha', 'select * from kudos')).length, 0, 'đồng nghiệp không thấy phiếu của nhau');
  assert.equal((await as('sep', 'select * from kudos')).length, 2);
  for (const q of ['update kudos set weight = 3', 'delete from kudos', `insert into kudos select '${U.ha}', week, month, '${U.linh}', reason from kudos`, 'update settings set star_weight = 3', 'insert into kudos_awards values (now(), null)'])
    await no(as('linh', q), /permission denied/);
  // đổi hệ số chỉ tính cho phiếu gửi sau
  await no(as('sep', 'select admin_star_weight(5::smallint)'), /check constraint/); await as('sep', 'select admin_star_weight(3::smallint)');
  await bau('ha', 'linh', DAI, true);
  assert.deepEqual((await as('sep', 'select weight from kudos where star order by weight')).map((x) => x.weight), [2, 3]);
  await as('sep', 'select admin_star_weight(2::smallint)');
  await no(as('linh', `select admin_pick_award(${thang}, $1)`, [U.ha]), /Chỉ admin/);
  await as('sep', `select admin_pick_award(${thang}, $1)`, [U.ha]); await as('sep', `select admin_pick_award(${thang}, $1)`, [U.an]);
  assert.deepEqual((await as('dung', 'select person_id from kudos_awards')).map((x) => x.person_id), [U.an]);
  assert.equal((await as('la', 'select * from kudos_awards')).length, 0);
});
test('đánh giá hiệu suất: chỉ admin chấm, người được chấm thấy sau khi hết tháng, đồng nghiệp không thấy', async () => {
  const cham = (ai, thang, d, ghi) => as('sep', `select admin_rate($1, ${thang}, $2::smallint, $3)`, [U[ai], d, ghi ?? null]);
  const nay = "date_trunc('month', today())::date", truoc = "(date_trunc('month', today()) - interval '1 month')::date";
  await no(as('linh', `select admin_rate($1, ${nay}, 4::smallint)`, [U.ha]), /Chỉ admin/);
  await no(cham('sep', nay, 5), /tự chấm/); await no(cham('ha', nay, 6), /check constraint/); await no(cham('ha', 'today()', 3), /check constraint/);
  await cham('ha', nay, 3); await cham('ha', nay, 4, '  Đưa lô hàng gấp về sớm hai ngày  '); await cham('ha', truoc, 5); await cham('dung', truoc, 2);
  assert.deepEqual((await as('sep', `select score, note from ratings where person_id = $1 and month = ${nay}`, [U.ha]))[0], { score: 4, note: 'Đưa lô hàng gấp về sớm hai ngày' });
  assert.deepEqual((await as('ha', 'select score from ratings')).map((x) => x.score), [5], 'tháng này chưa hết thì chưa thấy');
  assert.equal((await as('linh', 'select * from ratings')).length, 0, 'đồng nghiệp không thấy điểm của nhau');
  for (const q of ['update ratings set score = 5', 'delete from ratings', `insert into ratings (person_id, month, score) values ('${U.linh}', ${nay}, 5)`]) await no(as('linh', q), /permission denied/);
  await as('sep', `select admin_rate($1, ${truoc}, null)`, [U.dung]); assert.equal((await as('dung', 'select * from ratings')).length, 0);
});
