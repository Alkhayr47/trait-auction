import { randomBytes, randomInt } from 'node:crypto';
import { create, apply, view, Oops } from '../lib/engine.js';
import { ready, load, add, swap } from '../lib/store.js';

const json = (body, status = 200, cache = 'no-store') => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });
const fail = (e) => {
  if (e instanceof Oops) return json({ error: e.message }, 400);
  console.error(e); return json({ error: 'Something went wrong. Try again.' }, 500);
};
const offline = () => json({ error: 'The game database is not connected yet.', setup: true }, 503);
const good = c => /^\d{6}$/.test(c);
const missing = () => json({ error: 'No game with that code. Check it and try again.', gone: true }, 404);

export async function GET(req) {
  if (!ready()) return offline();
  try {
    const c = new URL(req.url, 'http://x').searchParams.get('c') || '';
    const g = good(c) && await load(c);
    // Every phone asks for the same address, so the CDN answers most of them: about one database read a second per game.
    return g ? json(view(g), 200, 'public, max-age=0, s-maxage=1') : missing();
  } catch (e) { return fail(e); }
}

export async function POST(req) {
  if (!ready()) return offline();
  try {
    const raw = await req.text();
    if (raw.length > 60000) return json({ error: 'That is too much data.' }, 413);
    let m; try { m = JSON.parse(raw); } catch { m = null; }
    if (!m || typeof m !== 'object') return json({ error: 'Bad request.' }, 400);
    if (m.a === 'create') {
      const key = randomBytes(18).toString('base64url');
      for (let n = 0; n < 6; n++) {
        const g = create(m, String(randomInt(100000, 1000000)), key);
        if (await add(g)) return json({ key, state: view(g) });
      }
      throw new Error('no free code');
    }
    if (!good(String(m.c))) return missing();
    if (m.a === 'join') m.tok = randomBytes(18).toString('base64url');
    for (let n = 0; n < 12; n++) {
      const g = await load(String(m.c));
      if (!g) return missing();
      const rev = g.rev, out = apply(g, m);
      if (await swap(g, rev)) return json({ ...out, state: view(g) });
      await new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (n + 1)));
    }
    return json({ error: 'Very busy right now. Tap again.' }, 409);
  } catch (e) { return fail(e); }
}
