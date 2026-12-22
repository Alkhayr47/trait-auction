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
/* Chat sits beside the game, so talking never slows down bidding. One script reads the game and its messages together. */
const c = code => 'auction-chat:' + code;
const READ = `local g=redis.call('GET',KEYS[1]) if not g then return false end return g..'\\n['..table.concat(redis.call('LRANGE',KEYS[2],0,-1),',')..']'`;
export async function loadAll(code) {
  const s = await redis('EVAL', READ, 2, k(code), c(code)); if (!s) return null;
  const n = s.indexOf('\n'); return { g: JSON.parse(s.slice(0, n)), msgs: JSON.parse(s.slice(n + 1)) };
}
// Adds a message (one per person every 0.7 seconds, newest 500 kept) and returns its number, or 0 if that was too fast.
const POST = `if not redis.call('SET',KEYS[3],'1','PX',700,'NX') then return 0 end local id=redis.call('INCR',KEYS[2]) redis.call('RPUSH',KEYS[1],'{"id":'..id..','..ARGV[1]) redis.call('LTRIM',KEYS[1],-500,-1) redis.call('EXPIRE',KEYS[1],ARGV[2]) redis.call('EXPIRE',KEYS[2],ARGV[2]) return id`;
export const post = (code, m) => redis('EVAL', POST, 3, c(code), c(code) + ':n', c(code) + ':' + m.f, JSON.stringify(m).slice(1), TTL);
// The host can remove a message sent to everyone.
const WIPE = `for i,v in ipairs(redis.call('LRANGE',KEYS[1],0,-1)) do local m=cjson.decode(v) if m.id==tonumber(ARGV[1]) and m.t==0 then redis.call('LSET',KEYS[1],i-1,'{"id":'..ARGV[1]..',"f":'..m.f..',"t":0,"d":1}') return 1 end end return 0`;
export const wipe = (code, id) => redis('EVAL', WIPE, 1, c(code), id);
const CAS = `local v=redis.call('GET',KEYS[1]) if not v or cjson.decode(v).rev~=tonumber(ARGV[1]) then return 0 end redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]) return 1`;
export const swap = async (g, rev) => (await redis('EVAL', CAS, 1, k(g.c), rev, JSON.stringify(g), TTL)) === 1;
