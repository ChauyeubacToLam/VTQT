// Giả supabase-js bằng PGlite, đủ các lệnh app dùng, để chạy api.js thật trên SQL thật.
export function createClient() {
  const run = async (sql, args = []) => { try { return { data: await globalThis.__as(sql, args), error: null }; } catch (e) { return { data: null, error: { message: e.message } }; } };
  const from = (t) => {
    const q = { op: 'select', cols: '*', w: [], a: [], o: '', l: '' }, put = (v) => '$' + q.a.push(v), J = (v) => (v && typeof v === 'object' ? JSON.stringify(v) : v);
    const b = {
      select: (c) => { q.cols = c; return b; }, insert: (v) => { q.op = 'insert'; q.v = v; return b; }, update: (v) => { q.op = 'update'; q.v = v; return b; }, delete: () => { q.op = 'delete'; return b; },
      eq: (c, v) => { q.w.push(`${c} = ${put(v)}`); return b; }, lte: (c, v) => { q.w.push(`${c} <= ${put(v)}`); return b; }, gte: (c, v) => { q.w.push(`${c} >= ${put(v)}`); return b; }, in: (c, v) => { q.w.push(v.length ? `${c} in (${v.map(put).join(',')})` : 'false'); return b; },
      order: (c, o) => { q.o = ` order by ${c}${o?.ascending === false ? ' desc' : ''}`; return b; }, limit: (n) => { q.l = ' limit ' + n; return b; },
      then: (y, n) => {
        const set = q.op === 'update' ? Object.entries(q.v).map(([k, v]) => `${k} = ${put(J(v))}`).join(', ') : '', where = q.w.length ? ' where ' + q.w.join(' and ') : '';
        const sql = { select: () => `select ${q.cols} from ${t}${where}${q.o}${q.l}`, insert: () => `insert into ${t} (${Object.keys(q.v)}) values (${Object.values(q.v).map((v) => put(J(v)))})`, update: () => `update ${t} set ${set}${where}`, delete: () => `delete from ${t}${where}` }[q.op]();
        return run(sql, q.a).then(y, n);
      },
    };
    return b;
  };
  const TABLE = ['idea_board', 'group_digest', 'admin_progress', 'admin_survey_people'];            // hàm trả nhiều cột
  return {
    from,
    rpc: async (fn, args = {}) => {
      const k = Object.keys(args), call = `${fn}(${k.map((x, i) => `${x} => $${i + 1}`)})`;
      const r = await run(TABLE.includes(fn) ? 'select * from ' + call : `select ${call} as x`, k.map((x) => args[x]));
      if (r.data && !TABLE.includes(fn)) r.data = fn === 'peers_left' ? r.data.map((y) => y.x) : r.data[0].x;
      return r;
    },
    auth: { getSession: async () => ({ data: { session: globalThis.__me ? { user: { id: globalThis.__me } } : null } }), signOut: async () => {}, signInWithPassword: async () => ({ error: null }) },
    storage: { from: () => ({ createSignedUrl: async (p) => ({ data: { signedUrl: 'https://anh/' + p } }), createSignedUrls: async (ps) => ({ data: ps.map((path) => ({ path, signedUrl: 'https://anh/' + path })), error: null }) }) },
  };
}
