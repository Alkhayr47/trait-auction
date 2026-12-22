// Local server: `npm run dev`, with redis-server running on port 6379. Not used on Vercel.
import http from 'node:http'; import net from 'node:net'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const PORT = +(process.env.PORT || 3000), PUB = new URL('../public/', import.meta.url).pathname;
process.env.KV_REST_API_URL ||= `http://localhost:${PORT}/redis`; process.env.KV_REST_API_TOKEN ||= 'local';
const { GET, POST } = await import('../api/game.js');
const redis = args => new Promise((ok, bad) => { // one command, one connection
  const s = net.connect(+(process.env.REDIS_PORT || 6379)); let b = Buffer.alloc(0); s.on('error', bad);
  s.write(`*${args.length}\r\n` + args.map(a => `$${Buffer.byteLength(String(a))}\r\n${a}\r\n`).join(''));
  s.on('data', d => { b = Buffer.concat([b, d]); const e = b.indexOf('\r\n'); if (e < 0) return; const t = String.fromCharCode(b[0]), l = b.toString('utf8', 1, e); let r;
    if (t === '$') { if (+l < 0) r = { result: null }; else if (b.length < e + 4 + +l) return; else r = { result: b.toString('utf8', e + 2, e + 2 + +l) }; } else r = t === '-' ? { error: l } : { result: t === ':' ? +l : l };
    s.end(); ok(r); }); });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
http.createServer(async (q, r) => {
  const parts = []; for await (const x of q) parts.push(x); const body = Buffer.concat(parts), u = new URL(q.url, 'http://localhost');
  try {
    if (u.pathname === '/redis') return r.end(JSON.stringify(await redis(JSON.parse(body))));
    if (u.pathname === '/api/game') { const x = await (q.method === 'POST' ? POST : GET)(new Request(u, { method: q.method, body: q.method === 'POST' ? body : undefined })); r.writeHead(x.status, Object.fromEntries(x.headers)); return r.end(await x.text()); }
    const f = normalize(u.pathname === '/' ? '/index.html' : u.pathname), d = await readFile(join(PUB, f)); r.writeHead(200, { 'content-type': types[extname(f)] || 'text/plain' }); r.end(d);
  } catch (e) { r.writeHead(e.code === 'ENOENT' ? 404 : 500); r.end(String(e.message)); }
}).listen(PORT, () => console.log('http://localhost:' + PORT));
