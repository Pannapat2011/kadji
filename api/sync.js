// เก็บความคืบหน้าที่เข้ารหัสมาแล้วจากเครื่องผู้ใช้ เซิร์ฟเวอร์อ่านเนื้อหาไม่ได้ และรู้แค่แฮชของรหัสซิงก์
import { get, put } from '@vercel/blob';
const MAX = 600_000, hits = new Map();
const id = r => { const v = new URL(r.url).searchParams.get('id') || ''; return /^[0-9a-f]{64}$/.test(v) ? `sync/${v}` : null; };
const no = (s, t) => new Response(t, { status: s, headers: { 'cache-control': 'no-store' } });
function busy(r) {
  const ip = (r.headers.get('x-forwarded-for') || '').split(',')[0], now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 60_000);
  a.push(now); hits.set(ip, a); if (hits.size > 2000) hits.clear(); return a.length > 40;
}
export async function GET(r) {
  const p = id(r); if (!p) return no(400, 'bad id'); if (busy(r)) return no(429, 'slow down');
  const b = await get(p, { access: 'private', useCache: false });
  if (!b || b.statusCode !== 200) return no(404, 'none');
  return new Response(b.stream, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-tag': b.blob.etag } });
}
export async function PUT(r) {
  const p = id(r); if (!p) return no(400, 'bad id'); if (busy(r)) return no(429, 'slow down');
  const o = r.headers.get('origin'); if (o && new URL(o).host !== new URL(r.url).host) return no(403, 'origin');
  if (+(r.headers.get('content-length') || 0) > MAX) return no(413, 'too big');
  const b = await r.arrayBuffer(); if (b.byteLength < 30 || b.byteLength > MAX) return no(413, 'size');
  const tag = r.headers.get('x-tag');
  try { await put(p, b, { access: 'private', contentType: 'application/octet-stream', addRandomSuffix: false, ...(tag ? { ifMatch: tag, allowOverwrite: true } : { allowOverwrite: false }) }); }
  catch (e) { if (/Precondition/.test(e?.name + e?.constructor?.name) || /already exists|precondition/i.test(e?.message || '')) return no(409, 'changed'); console.error(e?.name); return no(502, 'store'); }
  return no(200, 'ok');
}
