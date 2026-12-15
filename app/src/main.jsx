import React from 'react';
import { createRoot } from 'react-dom/client';
import './theme.css';
import './app.css';
import Employee, { setData } from './MainLogic.jsx';
import Admin, { setAdmin } from './AdminLogic.jsx';
import { load } from './api.js';
import { loadAdmin } from './adminApi.js';

const demo = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_KEY;                // chưa cấu hình thì chạy với dữ liệu mẫu
const wantAdmin = location.pathname.startsWith('/admin');
const fetchAll = async () => {
  if (demo) return { state: { scr: 'login' }, admin: true, theme: 'B' };
  const b = await load();
  if (b.data) setData(b.data);
  if (wantAdmin && b.admin) setAdmin(await loadAdmin());
  return b;
};
// Một màn lỗi thì báo và cho tải lại, thay vì để trang trống trơn.
class Guard extends React.Component {
  state = {};
  static getDerivedStateFromError(e) { return { e }; }
  render() { return this.state.e ? <div className="T B wait"><p>Đã xảy ra lỗi. Vui lòng chụp màn hình và gửi quản trị viên.<br />{this.state.e.message}</p><button className="p" onClick={() => location.reload()}>Tải lại</button></div> : this.props.children; }
}
function App() {
  const [boot, setBoot] = React.useState(null), [err, setErr] = React.useState('');
  const start = () => fetchAll().then((b) => { setBoot(b); setErr(''); }).catch((e) => setErr(e.message));
  React.useEffect(() => { start(); }, []);
  if (err) return <div className="T B wait"><p>Không tải được dữ liệu. {err}</p><button className="p" onClick={start}>Thử lại</button></div>;
  if (!boot) return <div className="T B wait" aria-busy="true" />;
  // Màn admin tự báo lỗi tải lại, nên ném lỗi cho nó thay vì thay cả trang.
  if (wantAdmin && boot.admin) return <Admin theme={boot.theme} demo={demo} reload={() => fetchAll().then(setBoot)} />;
  return <Employee key={boot.state.scr === 'login' ? 'out' : 'in'} init={boot.state} reload={start} demo={demo} />;
}
createRoot(document.getElementById('root')).render(<Guard><App /></Guard>);
