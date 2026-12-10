import { defineConfig, loadEnv } from 'vite';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const { headers } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).headers[0];

// Biến VITE_ nằm trong file gửi xuống trình duyệt, nên key bí mật mà lọt vào đây là ai cũng đọc được hết database.
const secret = (k = '') => { try { return k.startsWith('sb_secret_') || JSON.parse(atob(k.split('.')[1])).role === 'service_role'; } catch { return false; } };

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname);
  if (process.env.VERCEL && !(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_KEY)) throw new Error('Thiếu VITE_SUPABASE_URL hoặc VITE_SUPABASE_KEY trong Environment Variables của Vercel.');
  if (secret(env.VITE_SUPABASE_KEY)) throw new Error('VITE_SUPABASE_KEY đang là key bí mật. Dùng Publishable key (sb_publishable_...).');
  return {
  preview: { headers: Object.fromEntries(headers.map((h) => [h.key, h.value])) },      // npm run preview chạy với đúng header như trên Vercel
  plugins: [react(), VitePWA({ registerType: 'autoUpdate', manifest: { name: 'Minicooper', short_name: 'Minicooper', lang: 'vi', display: 'standalone', start_url: '/', theme_color: '#FFFFFF', background_color: '#FFFFFF', icons: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon-192.png', sizes: '192x192', type: 'image/png' }] } })],
};
});
