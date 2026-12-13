// Cloudflare Worker: phục vụ website (thư mục site/) và API đồng bộ tiến độ.
// API:
//   GET  /api/p/<MÃ>  → tiến độ đã lưu (404 nếu chưa có)
//   PUT  /api/p/<MÃ>  → lưu tiến độ (JSON, tối đa 300 KB)
// MÃ gồm 10 ký tự A-Z, 2-9 (bỏ I, O, 0, 1 cho dễ đọc). Dữ liệu tự xóa sau 1 năm không cập nhật.

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,PUT,OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
};
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    if (url.pathname === '/api/health') return json({ ok: true });
    const m = url.pathname.match(/^\/api\/p\/([A-HJ-NP-Z2-9]{10})$/);
    if (!m) return json({ error: 'not_found' }, 404);
    const key = 'p:' + m[1];

    if (req.method === 'GET') {
      const v = await env.PROGRESS.get(key);
      if (v == null) return json({}, 404);
      return new Response(v, { headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
    if (req.method === 'PUT') {
      const text = await req.text();
      if (text.length > 300_000) return json({ error: 'too_large' }, 413);
      let data;
      try { data = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'bad_json' }, 400);
      await env.PROGRESS.put(key, text, { expirationTtl: 60 * 60 * 24 * 365 });
      return json({ ok: true });
    }
    return json({ error: 'method_not_allowed' }, 405);
  },
};
