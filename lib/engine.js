// The rules of the game. Pure functions: no network, no database.
import { sig, cleanTraits } from '../public/sig.js';
export class Oops extends Error {}
const no = m => { throw new Oops(m); };
const int = (v, lo, hi, d) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const fmt = n => n.toLocaleString('en');
export const AVATARS = 16;
const CHAT = ['all', 'room', 'off']; // everyone + private, everyone only, no chat
export const MAX_PLAYERS = 100;

function cleanSetup(m, used = []) {
  const c = m.cfg || {};
  const custom = (Array.isArray(m.custom) ? m.custom : []).slice(0, 20).map((x, i) => ({
    id: 'c' + (i + 1), name: text(x.name, 40) || 'Custom ' + (i + 1),
    t: cleanTraits(x.t)
  })).filter(x => x.t.length);
  const ok = id => (Number.isInteger(id) && id > 0 && id < 1000) || custom.some(x => x.id === id);
  const gone = id => used.includes(typeof id === 'number' ? id : sig(custom.find(x => x.id === id).t));
  const asked = [...new Set(Array.isArray(m.picks) ? m.picks : [])].filter(ok), queue = asked.filter(id => !gone(id)).slice(0, 250);
  if (!queue.length) no(asked.length ? 'Those personalities have already been played in this game.' : 'Pick at least one personality.');
  return {
    cfg: { coins: int(c.coins, 1, 1e6, 1000), min: int(c.min, 1, 1e6, 50), step: int(c.step, 1, 1e6, 50), limit: int(c.limit, 0, 20, 0),
      auto: int(c.auto, 0, 60, 5), chat: CHAT.includes(c.chat) ? c.chat : 'all', reveal: !!c.reveal, lucky: !!c.lucky }, custom, queue };
}
// "Lucky draw" gives each player between half and one and a half times the normal amount.
const purse = (cfg, rnd) => cfg.lucky ? Math.max(1, Math.round(cfg.coins * (0.5 + rnd()) / 10) * 10) : cfg.coins;
const blank = () => ({ phase: 'lobby', i: 0, bids: [], call: 0, done: '', shown: 1, sales: [], gifts: [], back: [], unsold: [], brk: false, log: [] });

export function create(m, code, key) {
  return { c: code, key, rev: 1, nextId: 1, players: [], ...blank(), ...cleanSetup(m) };
}
const top = g => g.bids[g.bids.length - 1] || null;
const wins = (g, id) => g.sales.filter(s => s.p === id).length;
const full = (g, id) => g.cfg.limit > 0 && wins(g, id) >= g.cfg.limit;
const standing = (g, p) => !g.done && top(g)?.p === p.id ? top(g).amt : 0;
const say = (g, t) => { g.log.unshift(t); g.log.length = Math.min(g.log.length, 25); };
const lotName = (g, id) => typeof id === 'number' ? 'Personality ' + id : g.custom.find(x => x.id === id)?.name || 'Personality';
const byId = (g, id) => g.players.find(p => p.id === id) || no('That player is no longer in the game.');
const live = g => { if (g.phase !== 'auction') no('The auction is not running.'); if (g.brk) no('The game is paused for Salah.'); };
const open = g => { live(g); if (g.done) no('This one is already closed.'); };

const cleanName = (g, v, self) => {
  const n = text(v, 20);
  if (!n) no('Enter your name.');
  if (n.toLowerCase() === 'host') no('That name is kept for the host. Try another.');
  if (g.players.some(p => p !== self && p.n.toLowerCase() === n.toLowerCase())) no('That name is taken. Try another.');
  return n;
};
const player = {
  edit(g, p, m) {
    const n = cleanName(g, m.name, p), old = p.n;
    p.n = n; p.av = int(m.av, 0, AVATARS - 1, p.av);
    if (old !== n) say(g, `${old} is now ${n}`);
  },
  leave(g, p) { if (g.phase !== 'lobby') no('You can only leave before the auction starts.'); g.players = g.players.filter(x => x !== p); say(g, `${p.n} left`); },
  bid(g, p, m) {
    open(g);
    if (m.i !== g.i) no('That personality has already gone.');
    const amt = Math.floor(Number(m.amt)), t = top(g);
    if (!Number.isFinite(amt)) no('Enter a number of coins.');
    if (t?.p === p.id) no('You already have the highest bid.');
    if (full(g, p.id)) no('You have reached the spouse limit.');
    if (amt > p.coins) no('You do not have enough coins.');
    if (amt < (t ? t.amt + g.cfg.step : g.cfg.min)) no(t ? 'Someone bid before you. Try a higher amount.' : `The opening bid is ${fmt(g.cfg.min)}.`);
    g.bids.push({ p: p.id, amt }); g.call = 0;
    say(g, `${p.n} bid ${fmt(amt)} for ${lotName(g, g.queue[g.i])}`);
  },
  gift(g, p, m) {
    if (g.phase !== 'auction') no('You can gift coins once the auction starts.');
    const to = byId(g, m.to), amt = Math.floor(Number(m.amt)), can = p.coins - standing(g, p);
    if (to.id === p.id) no('Pick someone other than yourself.');
    if (!(amt >= 1)) no('Enter at least 1 coin.');
    if (amt > can) no(`You can give at most ${fmt(can)} right now.`);
    p.coins -= amt; to.coins += amt; g.gifts.push({ f: p.id, t: to.id, amt });
    say(g, `${p.n} gifted ${fmt(amt)} coins to ${to.n}`);
  }
};
const host = {
  setup(g, m, rnd) {
    if (g.phase === 'auction') no('Finish this game first.');
    if (g.phase === 'end') retire(g);
    Object.assign(g, blank(), cleanSetup(m, g.used));
    for (const p of g.players) p.coins = purse(g.cfg, rnd);
  },
  start(g) { if (g.phase !== 'lobby') no('The game has already started.'); if (g.players.length < 2) no('You need at least 2 players.'); g.phase = 'auction'; say(g, 'The auction opened'); },
  // `seen` is the bid on the host's screen, so a bid that lands at the last second is never hammered away.
  call(g, m) {
    open(g);
    const t = top(g) || no('No bids yet.');
    if (m.i !== g.i || m.seen !== t.amt || m.call !== g.call) no('A new bid just came in.');
    if (g.call < 2) { g.call++; return; }
    const p = byId(g, t.p); p.coins -= t.amt; g.done = 'sold';
    g.sales.push({ lot: g.queue[g.i], p: p.id, amt: t.amt });
    say(g, `${lotName(g, g.queue[g.i])} sold to ${p.n} for ${fmt(t.amt)}`);
  },
  pass(g, m) { open(g); if (m.i !== g.i || top(g)) no('A bid just came in.'); g.done = 'pass'; say(g, `${lotName(g, g.queue[g.i])} found no buyer`); },
  back(g) { live(g); const id = g.queue[g.i]; if (g.done !== 'pass' || g.back.includes(id)) no('That cannot be offered again.'); g.back.push(id); g.queue.push(id); },
  next(g, m) {
    live(g); if (!g.done || m.i !== g.i) no('Close this one first.');
    if (g.i >= g.queue.length - 1) return finish(g);
    Object.assign(g, { i: g.i + 1, bids: [], call: 0, done: '', shown: 1 });
  },
  reveal(g, m) { open(g); g.shown = m.all ? 99 : g.shown + 1; },
  undo(g) {
    live(g);
    if (g.done === 'sold') { const s = g.sales.pop(); byId(g, s.p).coins += s.amt; g.done = ''; g.call = 0; return say(g, 'The host reopened the bidding'); }
    if (g.done) {
      const id = g.queue[g.i], k = g.back.indexOf(id);
      if (k >= 0 && g.queue.lastIndexOf(id) > g.i) { g.back.splice(k, 1); g.queue.splice(g.queue.lastIndexOf(id), 1); }
      g.done = ''; return;
    }
    if (!g.bids.length) no('Nothing to undo here.');
    g.bids.pop(); g.call = 0;
    while (top(g)) { const p = g.players.find(x => x.id === top(g).p); if (p && p.coins >= top(g).amt) break; g.bids.pop(); }
    say(g, 'The host cancelled the last bid');
  },
  brk(g, m) { if (g.phase !== 'auction') no('The auction is not running.'); g.brk = !!m.on; },
  give(g, m) { const p = byId(g, m.to), a = Math.floor(Number(m.amt)); if (!(a >= 1 && a <= 1e6)) no('Enter at least 1 coin.'); p.coins += a; say(g, `The host gave ${p.n} ${fmt(a)} coins`); },
  kick(g, m) {
    const p = byId(g, m.to);
    if (g.sales.some(s => s.p === p.id)) no(`${p.n} has already bought someone, so they stay in the results.`);
    if (standing(g, p)) no(`${p.n} has the highest bid. Undo it first.`);
    g.players = g.players.filter(x => x !== p); g.bids = g.bids.filter(b => b.p !== p.id); g.gifts = g.gifts.filter(x => x.f !== p.id && x.t !== p.id);
  },
  mute(g, m) { byId(g, m.to).mute = !!m.on; },
  chat(g, m) { if (!CHAT.includes(m.mode)) no('Unknown chat setting.'); g.cfg.chat = m.mode; },
  end(g) { if (g.phase !== 'auction') no('The auction is not running.'); finish(g); }
};
// Every card that came up is gone for as long as this game code lives. Cards that were never shown can still be used.
const played = g => [...new Set(g.queue.slice(0, g.i + 1))];
const retire = g => { g.used = [...new Set([...(g.used || []), ...played(g).map(id => typeof id === 'number' ? id : sig(g.custom.find(x => x.id === id).t))])]; };
function finish(g) {
  g.phase = 'end'; g.brk = false; retire(g);
  g.unsold = played(g).filter(id => !g.sales.some(s => s.lot === id));
}

/** Who is asking: the host, or a signed-in player. */
export function whois(g, m) {
  if (m.key) return m.key === g.key ? { id: 0 } : no('Only the host can do that.');
  const p = byId(g, m.pid);
  return m.tok && p.tok === m.tok ? p : no('This phone is not signed in as that player.');
}
/** Checks a chat message. `t` is the player it is for, or 0 for everyone. The host is player 0. */
export function message(g, m, now = Date.now()) {
  const p = whois(g, m), x = text(m.text, 300), t = Number(m.to) || 0, mode = g.cfg.chat || 'all';
  if (g.brk) no('The game is paused for Salah.');
  if (!x) no('Write a message first.');
  if (p.id && mode === 'off') no('The host has turned chat off.');
  if (p.mute) no('The host has muted you in chat.');
  if (t) {
    if (!p.id) no('The host can only write to everyone.');
    if (mode !== 'all') no('Private messages are turned off.');
    if (byId(g, t) === p) no('Pick someone other than yourself.');
  }
  return { f: p.id, t, n: p.id ? p.n : 'Host', x, at: now };
}
/** Applies one message to the game in place. Returns extra data for the sender. */
export function apply(g, m, rnd = Math.random) {
  let out = {};
  if (m.a === 'join') {
    const n = cleanName(g, m.name), av = int(m.av, 0, AVATARS - 1, 0);
    if (g.phase === 'end') no('This game has ended.');
    if (g.players.length >= MAX_PLAYERS) no('This game is full.');
    const p = { id: g.nextId++, n, av, coins: purse(g.cfg, rnd), tok: m.tok };
    g.players.push(p); say(g, `${n} joined`); out = { pid: p.id, tok: p.tok };
  } else if (Object.hasOwn(player, m.a)) {
    const p = byId(g, m.pid);
    if (!m.tok || p.tok !== m.tok) no('This phone is not signed in as that player.');
    player[m.a](g, p, m);
  } else if (Object.hasOwn(host, m.a)) {
    if (!m.key || m.key !== g.key) no('Only the host can do that.');
    host[m.a](g, m, rnd);
  } else no('Unknown action.');
  g.rev++;
  return out;
}
/** What everyone is allowed to see: no keys, no upcoming personalities. */
export function view(g) {
  const seen = g.phase === 'lobby' ? [] : g.queue.slice(0, g.i + 1);
  return { c: g.c, rev: g.rev, phase: g.phase, cfg: g.cfg, players: g.players.map(({ id, n, av, coins, mute }) => ({ id, n, av, coins, ...(mute && { mute }) })),
    i: g.i, total: g.queue.length, lot: g.phase === 'auction' ? g.queue[g.i] : null, again: g.back.includes(g.queue[g.i]), shown: g.shown, bid: top(g), call: g.call, done: g.done,
    sales: g.sales, gifts: g.gifts, unsold: g.unsold, used: g.used || [], brk: g.brk, log: g.log, custom: g.custom.filter(x => seen.includes(x.id)) };
}
