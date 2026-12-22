// Keeps each game in Redis (Upstash, over HTTPS) for 24 hours after its last change.
const env = end => { const k = Object.keys(process.env).find(k => k.endsWith(end) && process.env[k]); return k && process.env[k]; };
const url = () => env('KV_REST_API_URL') || env('UPSTASH_REDIS_REST_URL');
const token = () => env('KV_REST_API_TOKEN') || env('UPSTASH_REDIS_REST_TOKEN');
export const ready = () => !!(url() && token());
const TTL = 86400;
async function redis(...cmd) {
  const r = await fetch(url(), { method: 'POST', headers: { Authorization: 'Bearer ' + token() }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error('Redis: ' + j.error);
  return j.result;
}
const k = code => 'auction:' + code;
export const load = async code => { const s = await redis('GET', k(code)); return s ? JSON.parse(s) : null; };
export const add = async g => (await redis('SET', k(g.c), JSON.stringify(g), 'NX', 'EX', TTL)) === 'OK';
// Saves only if nobody else changed the game since we read it.
const CAS = `local v=redis.call('GET',KEYS[1]) if not v or cjson.decode(v).rev~=tonumber(ARGV[1]) then return 0 end redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]) return 1`;
export const swap = async (g, rev) => (await redis('EVAL', CAS, 1, k(g.c), rev, JSON.stringify(g), TTL)) === 1;
