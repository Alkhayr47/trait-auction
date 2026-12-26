import { chatbox } from './chat.js';
import { library, own, card, mini, back, COUNT, SUITS } from './cards.js';
import { sig } from './sig.js';
import { cardImage } from './share.js';
import { guide } from './guide.js';

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id), app = $('app'), dlg = $('dlg');
const E = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const N = n => Number(n).toLocaleString('en'), C = n => `<i class="coin"></i>${N(n)}`;
const int = v => Math.max(0, Math.floor(Number(v) || 0));
const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); } catch {} } };
let turned = 0, tt; const toast = t => {
  const el = $('toast'); el.textContent = t; el.className = 'on'; clearTimeout(tt);
  try { el.hidePopover(); el.showPopover(); } catch {} // a popover shows above open windows
  tt = setTimeout(() => { el.className = ''; try { el.hidePopover(); } catch {} }, 3500);
};

/* Identities: a character each player picks, drawn on a coloured disc. */
const IDS = [
  ['Dreamer', '#5b3fa8', '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.500 10.500z"/>'],
  ['Scholar', '#1f6f8b', '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>'],
  ['Explorer', '#2f7d4f', '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>'],
  ['Royal', '#b0660a', '<path d="M3 18h18M4 15L3 7l5 4 4-6 4 6 5-4-1 8z"/>'],
  ['Nurturer', '#a8436b', '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>'],
  ['Optimist', '#c4500f', '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'],
  ['Rock', '#5a6270', '<path d="M2 19L9 6l4 7 2-3 7 9zM7 10l2 1.500 1.500-2"/>'],
  ['Free spirit', '#0f7f86', '<path d="M12 2l6 7-6 8-6-8zM12 2v15M6 9h12M12 17c0 3-3 1-3 5"/>'],
  ['Guardian', '#31529e', '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>'],
  ['Romantic', '#d01f5c', '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14.500 12 20 12 20z"/>'],
  ['Fireball', '#cf3a1c', '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/>'],
  ['Diplomat', '#4b7a1e', '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8"/>'],
  ['Star', '#94760a', '<path d="M12 2.500l3 6.200 6.500.800-4.800 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700L2.500 9.500 9 8.700z"/>'],
  ['Treasure', '#7a35a0', '<path d="M6 4h12l4 5-10 12L2 9zM2 9h20M9 9l3 12 3-12-3-5z"/>'],
  ['Hustler', '#6b4a2c', '<path d="M3 8h18v11H3zM9 8V5h6v3M3 13h18"/>'],
  ['Captain', '#1c4f7c', '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8M4 13c0 5 4 8 8 8s8-3 8-8"/>']];
const av = i => { const a = IDS[i] || IDS[0]; return `<span class="av" style="background:${a[1]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${a[2]}</svg></span>`; };
const dots = c => `<svg class="dots ${c}" viewBox="0 0 210 60" aria-hidden="true">${[[14, 38, 9, 1], [30, 28, 14, 0], [48, 30, 8, 1], [74, 42, 15, 0], [92, 24, 8, 1], [104, 38, 9, 0], [118, 24, 14, 1], [146, 28, 9, 0], [158, 36, 8, 1], [180, 30, 9, 0], [198, 24, 12, 0], [62, 16, 3, 0], [132, 46, 3, 0], [170, 48, 3, 0], [20, 10, 3, 0]].map(d => `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="${d[3] ? '#8a5a34' : '#0f6b46'}"/>`).join('')}</svg>`;

let ac; const knock = (n = 1) => { try { ac ||= new AudioContext(); for (let i = 0; i < n; i++) { const t = ac.currentTime + i * .17, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(70, t + .1); g.gain.setValueAtTime(.8, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .18); } } catch {} };

/* ---------- state ---------- */
let mode = 'home', code = '', me = null, key = null, S = null, raise = 0, busy = false, lost = false, noDb = false, stamped = '', dealt = '', armed = '';
const FORM0 = { cfg: { coins: 1000, min: 50, step: 50, limit: 0, auto: 5, chat: 'all', reveal: false, lucky: false }, n: 10, picks: null, custom: [] };
let F = { ...structuredClone(FORM0), ...(mem.get('setup') || {}) };
let joinAv = mem.get('av') ?? Math.floor(Math.random() * IDS.length);

const LIB = Array.from({ length: COUNT }, (_, i) => library(i + 1));
// Cards already played under this game code are gone. A new code starts with the full bank.
const avail = () => { const gone = new Set(S?.used || []); return [...LIB.filter(l => !gone.has(l.id)), ...F.custom.filter(x => !gone.has(sig(x.t))).map(own)]; };
const lotOf = id => typeof id === 'number' ? LIB[id - 1] || library(id) : own(S.custom.find(x => x.id === id) || { id: 'c1', name: 'Personality', t: [] });
const P = id => S.players.find(p => p.id === id) || { n: 'Someone who left', av: 0, coins: 0 };
const wins = id => S.sales.filter(s => s.p === id);
const minBid = () => S.bid ? S.bid.amt + S.cfg.step : S.cfg.min;
const link = () => `${location.origin}/?g=${code}`;

/* ---------- server ---------- */
async function send(a, x = {}) {
  if (busy) return null; busy = true;
  try {
    const r = await fetch('/api/game', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a, c: code, ...x }) });
    const j = await r.json();
    if (!r.ok) { toast(j.error || 'Something went wrong.'); if (!x.quiet) poll(true); return null; }
    if (j.state) take(j.state); return j;
  } catch { toast('No connection. Check your internet.'); return null; } finally { busy = false; }
}
const asHost = (a, x) => send(a, { key, i: S?.i, ...x }), asMe = (a, x) => send(a, { ...me, i: S?.i, ...x });
function take(s) {
  if (s.chat) Chat.feed(s);
  if (S && s.c === S.c && s.rev <= S.rev) return Chat.paint();
  const o = S; S = s;
  if (o?.phase === 'lobby' && s.phase === 'auction' && mode === 'play') Guide.started();
  if (o && (o.i !== s.i || o.bid?.amt !== s.bid?.amt)) raise = 0;
  if (o && mode === 'play' && me) {
    if (o.bid?.p === me.pid && s.bid && s.bid.p !== me.pid && s.i === o.i) { toast(`${P(s.bid.p).n} outbid you!`); navigator.vibrate?.(180); }
    for (const g of s.gifts.slice(o.gifts.length)) if (g.t === me.pid) toast(`${P(g.f).n} gifted you ${N(g.amt)} coins!`);
    if (s.done === 'sold' && !o.done && s.bid?.p === me.pid) navigator.vibrate?.([100, 60, 200]);
  }
  if (o && mode === 'host') { if (s.done === 'sold' && !o.done) knock(2); else if (s.call > o.call) knock(); }
  if (!o || o.i !== s.i || o.done !== s.done || o.phase !== s.phase) turned = Date.now();
  draw();
  if (o && (o.i !== s.i || o.phase !== s.phase)) scrollTo(0, 0);
}
let timer, asking = false;
async function poll(now) {
  clearTimeout(timer);
  if (!code || (mode !== 'host' && mode !== 'play' && mode !== 'join')) return;
  if (!asking && !(document.hidden && mode !== 'host')) {
    asking = true; const c = code;
    try {
      const r = await fetch('/api/game?c=' + c), j = await r.json();
      if (c === code) {
        if (r.ok) { const was = lost; lost = false; noDb = false; if (mode === 'join') { S = j; if ($('name') == null) draw(); } else take(j); if (was) draw(); }
        else if (j.gone) { mem.del('me:' + c); mem.del('host:' + c); toast(j.error); go('home'); }
        else if (j.setup) { noDb = true; draw(); }
      }
    } catch { if (!lost) { lost = true; if (mode !== 'join') draw(); } }
    asking = false;
  }
  clearTimeout(timer);
  timer = setTimeout(poll, S?.phase === 'auction' ? 1100 : S?.phase === 'end' ? 5000 : 2200);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });

/* The automatic gavel: runs on the host's screen, one call every few seconds without a new bid. */
let beat = '', since = 0;
setInterval(() => {
  if (mode !== 'host' || S?.phase !== 'auction' || !S.cfg.auto) return;
  const s = [S.i, S.bid?.amt, S.call, S.done, S.brk].join(); if (s !== beat) { beat = s; since = Date.now(); }
  const run = S.bid && !S.done && !S.brk && !dlg.open && !Guide.on, f = run ? (Date.now() - since) / (S.cfg.auto * 1000) : 0;
  if (!run) since = Date.now();
  const b = $('fill'); if (b) b.style.width = Math.min(100, f * 100) + '%';
  if (f >= 1 && !busy && !lost) { since = Date.now(); A.call(); }
}, 200);

/* ---------- screens ---------- */
const V = {
  home: () => `<div class="stage tall"><div class="in home"><div><h1>Personality auction</h1><p class="lead">Get your coins, watch the personalities come up, and bid for the spouse you could actually live with.</p><div class="fan" aria-hidden="true"><div>${mini(LIB[3])}</div><div>${mini(LIB[26])}</div><div>${mini(LIB[7])}</div></div></div>
<div class="board"><form data-f="code"><label for="code">Game code</label><input class="code" id="code" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000000"><button class="red big wide">Join game</button></form><button class="wide" id="how" data-a="how" style="margin-top:12px">New here? See how to play</button>
<p style="margin:22px 0 8px;font-weight:600">Running the show?</p><button class="wide" data-a="hostNew">Host a game</button></div></div></div>`,

  join: () => `<div class="stage tall"><div class="in narrow"><h1 style="margin-bottom:16px">Join game ${E(code)}</h1>
${noDb ? dbNote() : `<form class="board" data-f="join"><label>Pick a name<input id="name" maxlength="20" autocomplete="nickname" value="${E(mem.get('name') || '')}" required></label>
<p style="font-weight:600;font-size:15px;margin-top:16px" id="idl">Pick an identity</p><div class="ids" role="group" aria-labelledby="idl">${IDS.map((a, i) => `<button type="button" data-a="pickAv" data-v="${i}" id="id${i}" aria-pressed="${i === joinAv}">${av(i)}${a[0]}</button>`).join('')}</div>
<button class="red big wide">Enter the auction</button></form>`}<p style="margin-top:22px"><button class="line" data-a="home">Use another code</button></p></div></div>`,

  setup: () => {
    const c = F.cfg, bank = avail(), all = bank.length, ids = new Set(bank.map(l => l.id)), out = COUNT + F.custom.length - all;
    if (F.picks) { F.picks = F.picks.filter(id => ids.has(id)); if (!F.picks.length) F.picks = null; }
    if (!all) return `<div class="stage tall"><div class="in narrow"><h1 style="margin-bottom:12px">Every personality has been played</h1><p style="margin-bottom:18px">Start a new game with a new code to use the full bank again.</p><p class="row"><button class="gold" data-a="hostNew">New game, new code</button><button class="line" data-a="custom">Write your own</button><button class="line" data-a="toHost">Back</button></p></div></div>`;
    const n = F.picks ? F.picks.length : Math.min(F.n, all);
    return `<div class="stage"><div class="in"><div class="row"><h1 class="sp">Set up the game</h1><button class="line" data-a="${S ? 'toHost' : 'home'}">Back</button><button class="gold big" id="make" data-a="make">${S ? 'Save and go to the lobby' : 'Create game'}</button></div>
<div class="set"><section class="board"><h2>Personalities this round</h2><div class="row"><button data-a="less" aria-label="One fewer" class="pm">−</button><span class="count" id="cnt">${n}</span><button data-a="more" aria-label="One more" class="pm">+</button><span>of ${all}${out ? ' left' : ''}</span></div>
<input type="range" id="num" min="1" max="${all}" value="${n}" aria-label="Number of personalities">
<p class="sm" id="how">${F.picks ? 'Using the cards you ticked below.' : 'Chosen at random. Or tick the exact cards you want below.'}</p>${F.picks ? `<button id="rand" data-a="rand" style="margin-top:10px">Choose at random instead</button>` : ''}${out ? `<p class="gonebox">${out} already played under this code, so ${out === 1 ? 'it is' : 'they are'} gone. For the full bank, <button class="link" data-a="hostNew">start a new game with a new code</button>.</p>` : ''}
</section><section class="board"><h2>House rules</h2><div class="fields">
<label>Coins each player gets<input id="coins" data-c="coins" type="number" min="1" inputmode="numeric" value="${c.coins}"></label>
<label>Opening bid<input id="min" data-c="min" type="number" min="1" inputmode="numeric" value="${c.min}"></label>
<label>Bids go up by<input id="step" data-c="step" type="number" min="1" inputmode="numeric" value="${c.step}"></label>
<label>Spouses per player<select id="limit" data-c="limit">${[0, 1, 2, 3, 4].map(v => `<option value="${v}" ${v === c.limit ? 'selected' : ''}>${v || 'No limit'}</option>`).join('')}</select></label>
<label style="grid-column:1/-1">Going once, going twice, sold<select id="auto" data-c="auto">${[[3, 'Automatic, 3 seconds each'], [5, 'Automatic, 5 seconds each'], [8, 'Automatic, 8 seconds each'], [0, 'I call it myself']].map(o => `<option value="${o[0]}" ${o[0] === c.auto ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>
<label style="grid-column:1/-1">Chat<select id="cmode" data-s="chat">${Chat.modes(c.chat)}</select></label></div>
<label class="chk"><input type="checkbox" id="lucky" data-k="lucky" ${c.lucky ? 'checked' : ''}>Lucky draw: players get different amounts</label>
<label class="chk"><input type="checkbox" id="reveal" data-k="reveal" ${c.reveal ? 'checked' : ''}>Reveal traits one at a time</label></section></div></div></div>
<div class="deck"><div class="in"><div class="row"><h2 class="sp">${out ? all + ' personalities left' : 'All ' + all + ' personalities'}</h2><button data-a="custom">Write your own</button></div>
<div class="find"><input id="find" type="search" placeholder="Search titles and traits" aria-label="Search personalities"><select id="fsuit" aria-label="Suit"><option value="">All suits</option>${Object.entries(SUITS).map(s => `<option value="${s[0]}">${s[1][0]}</option>`).join('')}</select></div><p id="none" hidden>No personality matches that search.</p>
<div class="cards">${bank.map(l => `<label class="pick" data-suit="${l.suit}" data-find="${E([l.name, l.title, ...l.t].join(' ').toLowerCase())}">${card(l, { foot: `<input type="checkbox" id="k${l.id}" data-pick="${l.id}" ${F.picks?.includes(l.id) ? 'checked' : ''}> Use this card${typeof l.id === 'string' ? ` <button type="button" data-a="delCustom" data-v="${l.id}">Delete</button>` : ''}` })}</label>`).join('')}</div></div></div>`;
  },

  host: () => !S ? loading() : S.phase === 'lobby' ? hostLobby() : S.phase === 'auction' ? hostAuction() : results(true),
  play: () => !S ? loading() : S.phase === 'lobby' ? playLobby() : S.phase === 'auction' ? playAuction() : results(false)
};
const dbNote = () => `<div class="board"><h2>Almost ready</h2><p>The game database is not connected yet. The owner needs to add Upstash Redis to this project in Vercel, under Storage, and then redeploy.</p></div>`;
const loading = () => `<div class="stage tall"><div class="in narrow"><h1 style="margin-bottom:16px">Personality auction</h1>${noDb ? dbNote() : `<p>${lost ? 'No connection. Trying again…' : 'Opening the game…'}</p>`}</div></div>`;
const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 8, margin: 16, scalable: true }); };
const pad = (p, a, cls = '', note = '') => `<${a ? 'button' : 'div'} class="pad ${cls}" ${a ? `data-a="${a}" data-v="${p.id}" id="p${p.id}"` : ''}>${av(p.av)}<span><b>${E(p.n)}</b><strong>${C(p.coins)}</strong>${note ? `<small>${note}</small>` : ''}</span></${a ? 'button' : 'div'}>`;
const offl = () => lost ? `<p style="background:var(--gold);color:var(--ink);padding:8px 16px;font-weight:600;text-align:center">Reconnecting…</p>` : '';

function hostLobby() {
  const n = S.players.length;
  return `<div class="stage tall">${offl()}<div class="in"><div class="row"><h1 class="sp">Scan to join</h1><button class="line" id="how" data-a="how">How to play</button><button class="line" data-a="edit">Change setup</button><button class="line" id="fs" data-a="fs">Full screen</button><button class="gold big" id="start" data-a="start" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Waiting for 2 players' : 'Start the auction'}</button></div>
<div class="lob"><section class="board qr">${qr(link())}<p>or go to <b>${E(location.host)}</b> and enter</p><p class="pin">${code}</p><button data-a="copyLink" id="cl">Copy invite link</button></section>
<section><h2 style="font-size:34px" aria-live="polite">${n ? `${n} ${n === 1 ? 'player' : 'players'} in` : 'Nobody here yet'}</h2><p style="font-size:19px;margin-top:6px">${S.total} ${S.total === 1 ? 'personality' : 'personalities'} this round. ${S.cfg.lucky ? 'Coins by lucky draw.' : `${N(S.cfg.coins)} coins each.`}</p>
<div class="who">${S.players.map(p => pad(p, 'player')).join('')}</div></section></div></div></div>`;
}
function lotCard(l) {
  const k = S.i + S.done, fresh = S.done && k !== stamped, deal = dealt !== S.c + S.i, shown = S.cfg.reveal && !S.done ? S.shown : 99; stamped = S.done ? k : ''; dealt = S.c + S.i;
  const ribbon = S.done ? `<div class="stamp ${fresh ? 'new' : ''}">${S.done === 'sold' ? 'Sold to ' + E(P(S.bid.p).n) : 'No buyer'}</div>` : '';
  return `<section class="table ${deal ? 'deal' : ''}"><div class="front">${card(l, { shown, ribbon })}</div><div class="bk" aria-hidden="true">${back()}</div></section>`;
}
const callWord = () => !S.done && S.call ? ['', 'going once', 'going twice'][S.call] : '';
function hostAuction() {
  const b = S.bid, last = S.i >= S.total - 1;
  return `<div class="stage">${offl()}<div class="in"><div class="row"><h3 class="sp" style="font-size:21px">Round ${S.i + 1} of ${S.total}. Join with code ${code}</h3>
<button class="line" id="undo" data-a="undo" ${b || S.done ? '' : 'disabled'}>Undo</button><button class="line" id="salah" data-a="brk">Salah break</button><button class="line" id="how" data-a="how">How to play</button><button class="line" id="fs" data-a="fs">Full screen</button><button class="line" id="end" data-a="end">${armed === 'end' ? 'Tap again to end' : 'End game'}</button></div>
<div class="play">${lotCard(lotOf(S.lot))}<section class="side"><div aria-live="polite"><p class="name">${S.done === 'sold' ? 'Final price' : b ? 'Highest bid' : 'Opening bid'}</p><div class="amt">${C(b ? b.amt : S.cfg.min)}</div><p class="name">${b ? E(P(b.p).n) : S.done ? 'Nobody took this one' : 'Who wants this one?'}${callWord() ? `, ${callWord()}…` : ''}</p></div>
${S.done ? `<button class="gold big" id="go" data-a="next">${last ? 'See the results' : 'Next personality'}</button>${S.done === 'pass' && !S.again ? `<button class="line" id="back" data-a="back">Offer it again at the end</button>` : ''}`
      : b ? `<button class="gold big" id="go" data-a="call">${['Going once', 'Going twice', 'Sold!'][S.call]}</button>${S.cfg.auto ? '<div class="bar"><i id="fill"></i></div>' : ''}` : `<button class="line big" id="go" data-a="pass">No bids, move on</button>`}
${S.cfg.reveal && !S.done && S.shown < lotOf(S.lot).t.length ? '<div class="row"><button id="rev" data-a="rev">Reveal next trait</button><button class="line" id="all" data-a="all">Show all</button></div>' : ''}
<h3 style="font-size:23px;margin-top:10px">Players</h3><div class="who">${S.players.map(p => pad(p, 'player', b?.p === p.id ? 'top' : '', wins(p.id).map(s => E(lotOf(s.lot).title)).join(', '))).join('')}</div>${history()}</section></div></div></div>${salah()}`;
}
const history = () => `<details class="log" id="log"><summary>History</summary><ul>${S.log.map(x => `<li>${E(x)}</li>`).join('')}</ul></details>`;
const salah = () => S.brk ? `<div class="brk">${dots('a')}${dots('b')}<h1>Salah break</h1>${mode === 'host' ? '<button class="red big" id="resume" data-a="brk">Resume the auction</button>' : '<p>The auction continues when the host is back.</p>'}</div>` : '';
const meBar = p => `<div class="me">${av(p.av)}<span class="sp"><b>${E(p.n)}</b><button class="link" id="edit" data-a="profile">Edit profile</button><button class="link" id="how" data-a="how" style="margin-left:16px">Rules</button></span><strong style="white-space:nowrap;flex:none">${C(p.coins)}</strong></div>`;
const hand = (w, own) => w.length ? `<div class="hand">${w.map(s => own ? `<div>${mini(lotOf(s.lot), N(s.amt) + ' coins')}<button class="gold wide share" id="sh${s.lot}" data-a="share" data-v="${s.lot}">Share card</button></div>` : mini(lotOf(s.lot), N(s.amt) + ' coins')).join('')}</div>` : '';
const mine = () => S.players.find(p => p.id === me?.pid);
const removed = () => `<div class="stage tall"><div class="in narrow"><h1 style="margin-bottom:12px">You are out of this game</h1><p style="margin-bottom:18px">The host removed you from the player list.</p><button class="gold" data-a="rejoin">Join again</button></div></div>`;
/* On a PC, players get the same layout as the host. Phones and narrow windows keep the phone layout. */
const pc = matchMedia('(min-width:801px)'); pc.addEventListener('change', () => { if (mode === 'play' && S) draw(); });
function playLobby() {
  const p = mine(); if (!p) return removed();
  if (pc.matches) return `<div class="stage tall">${offl()}<div class="in"><div class="row"><h1 class="sp">Waiting for the host</h1><button class="line" id="edit" data-a="profile">Change name or identity</button><button class="line" id="fs" data-a="fs">Full screen</button><button class="line" data-a="leave">Leave game</button><button class="gold big" id="how" data-a="how">How to play</button></div>
<div class="lob"><section class="board youcard">${av(p.av)}<h2>${E(p.n)}, you're in</h2><p>You have</p><p class="got">${C(p.coins)}</p><p>coins to find a spouse.</p></section>
<section><h2 style="font-size:34px" aria-live="polite">${S.players.length} ${S.players.length === 1 ? 'player' : 'players'} in</h2><p style="font-size:19px;margin-top:6px">${S.total} ${S.total === 1 ? 'personality' : 'personalities'} this round. The auction starts when the host is ready.</p>
<div class="who">${S.players.map(x => pad(x, '', x === p ? 'top' : '', x === p ? 'You' : '')).join('')}</div></section></div></div></div>`;
  return `<div class="stage tall">${offl()}<div class="in narrow wait">${av(p.av)}<h1>${E(p.n)}, you're in</h1><p style="font-size:19px;margin-top:18px">You have</p><p class="got">${C(p.coins)}</p><p style="font-size:19px">coins to find a spouse.</p><p style="margin-top:20px"><button class="gold big" id="how" data-a="how">How to play</button></p>
<p style="margin:26px 0 6px;font-weight:600">Waiting for the host to start. ${S.players.length} ${S.players.length === 1 ? 'player' : 'players'} in.</p><div class="who" style="text-align:left">${S.players.filter(x => x !== p).map(x => pad(x)).join('')}</div><p class="row" style="margin-top:26px;justify-content:center"><button class="line" id="edit" data-a="profile">Change name or identity</button><button class="line" data-a="leave">Leave game</button></p></div></div>`;
}
function playAuction() {
  const p = mine(); if (!p) return removed();
  const b = S.bid, top = b?.p === p.id, amt = minBid() + raise, w = wins(p.id), full = S.cfg.limit && w.length >= S.cfg.limit, st = S.cfg.step;
  const why = S.done ? (S.done === 'sold' ? (top ? 'You won this one!' : `Sold to ${P(b.p).n}`) : 'No buyer') : top ? 'You have the highest bid' : full ? 'You have your spouse limit' : p.coins < minBid() ? 'Not enough coins' : '';
  const chips = why ? '' : `<div class="chips">${[1, 2, 10].map(k => `<button class="line" id="r${k}" data-a="raise" data-v="${k * st}" ${amt + k * st > p.coins ? 'disabled' : ''}>+${N(k * st)}</button>`).join('')}<button class="line" id="r0" data-a="raise" data-v="0" ${raise ? '' : 'disabled'}>Reset</button></div>`;
  const bidBtn = `id="bid" ${S.done === 'sold' && top ? `data-a="share" data-v="${S.lot}">You won this one! Share it` : `data-a="bid" ${why ? 'disabled' : ''}>${why ? E(why) : 'Bid ' + N(amt)}`}</button>`;
  const others = S.players.filter(x => x !== p).map(x => pad(x, 'gift', b?.p === x.id ? 'top' : '', wins(x.id).map(s => E(lotOf(s.lot).title)).join(', '))).join('');
  if (pc.matches) return `<div class="stage tall">${offl()}<div class="in"><div class="row"><h3 class="sp" style="font-size:21px">Round ${S.i + 1} of ${S.total}</h3><button class="line" id="edit" data-a="profile">Edit profile</button><button class="line" id="how" data-a="how">How to play</button><button class="line" id="fs" data-a="fs">Full screen</button></div>
<div class="play">${lotCard(lotOf(S.lot))}<section class="side"><div aria-live="polite"><p class="name">${S.done === 'sold' ? 'Final price' : b ? 'Highest bid' : 'Opening bid'}</p><div class="amt">${C(b ? b.amt : S.cfg.min)}</div><p class="name">${b ? (top ? 'You' : E(P(b.p).n)) : S.done ? 'Nobody took this one' : 'Who wants this one?'}${callWord() ? `, ${callWord()}…` : ''}</p></div>
${chips}<button class="gold big wide pcbid" ${bidBtn}
<div class="you">${av(p.av)}<span class="sp"><b>${E(p.n)}</b>You have</span><strong>${C(p.coins)}</strong><button data-a="gift" id="gift">Gift coins</button></div>
${w.length ? `<h3 style="font-size:23px;margin-top:10px">Your household</h3>${hand(w, true)}` : ''}<h3 style="font-size:23px;margin-top:10px">Other players</h3><div class="who">${others}</div>${history()}</section></div></div></div>${salah()}`;
  return `<div class="stage tall">${offl()}<div class="in phone">${meBar(p)}<p style="font-weight:600;margin-bottom:8px">Round ${S.i + 1} of ${S.total}</p>${lotCard(lotOf(S.lot))}
<div class="row" style="margin-top:24px"><h3 class="sp" style="font-size:21px">${w.length ? 'Your household' : 'No spouse yet'}</h3><button class="line" data-a="gift" id="gift">Gift coins</button></div>${hand(w, true)}
<h3 style="font-size:21px;margin-top:24px">Other players</h3><div class="who">${others}</div>${history()}</div></div>
<div class="dock"><div><div class="now" aria-live="polite"><span>${S.done === 'sold' ? 'Final price' : b ? E(P(b.p).n) + (callWord() ? `, ${callWord()}…` : ' leads') : S.done ? 'Closed' : 'Opening bid'}</span><strong>${C(b ? b.amt : S.cfg.min)}</strong></div>
${chips}
<button class="gold wide" ${bidBtn}</div></div>${salah()}`;
}
function results(h) {
  const top = [...S.sales].sort((a, b) => b.amt - a.amt)[0], gv = {}; S.gifts.forEach(x => gv[x.f] = (gv[x.f] || 0) + x.amt);
  const gs = Object.entries(gv).sort((a, b) => b[1] - a[1])[0], total = S.sales.length + S.unsold.length, order = [...S.players].sort((a, b) => (b.id === me?.pid && !h) - (a.id === me?.pid && !h));
  return `<div class="stage"><div class="in"><div class="row"><h1 class="sp">Who went home with whom</h1><button class="line" id="copy" data-a="copy">Copy results</button>${h ? '<button class="gold" data-a="edit">Play another round</button><button class="line" data-a="hostNew">New game, new code</button>' : '<button class="line" id="edit" data-a="profile">Edit profile</button>'}<button class="line" data-a="home">Leave</button></div>
<div class="facts">${top ? `<div>Highest price<b>${C(top.amt)}</b>${E(lotOf(top.lot).title)}, bought by ${E(P(top.p).n)}</div>` : ''}${gs ? `<div>Biggest giver<b>${E(P(+gs[0]).n)}</b>gifted ${N(gs[1])} coins</div>` : ''}<div>Married off<b>${S.sales.length} of ${total}</b>${S.unsold.length ? 'Still single: ' + S.unsold.map(i => E(lotOf(i).title)).join(', ') : 'Nobody left behind'}</div></div>${h ? '' : '<p style="margin-top:16px">Stay on this page. If the host starts another round, you are still in.</p>'}</div></div>
<div class="in"><div class="fin">${order.map(p => `<section class="board ${!h && p.id === me?.pid ? 'mine' : ''}"><div class="me" style="margin:0">${av(p.av)}<h3>${E(p.n)}</h3></div><p>${C(p.coins)} left</p>${hand(wins(p.id), !h && p.id === me?.pid)}${wins(p.id).map(s => `<details id="s${s.lot}"><summary>${E(lotOf(s.lot).title)}: what you get</summary><div>${lotOf(s.lot).t.map(E).join(', ')}</div></details>`).join('') || 'Still single'}</section>`).join('')}</div></div>`;
}

function draw() {
  const act = document.activeElement, f = act?.id, val = act && /INPUT|TEXTAREA/.test(act.tagName) && !/checkbox|range/.test(act.type) ? act.value : null, nm = $('name')?.value, own = app.contains(act);
  const det = {}; app.querySelectorAll('details[id]').forEach(d => det[d.id] = d.open);
  app.innerHTML = V[mode](); Chat.paint();
  for (const i in det) if ($(i)) $(i).open = det[i];
  if (nm != null && $('name')) $('name').value = nm;
  const e = own && f && $(f); if (e) { if (val != null) e.value = val; e.focus({ preventScroll: true }); }
}
function go(m, c = '') {
  if (c !== code || m === 'home' || m === 'join') Chat.reset();
  mode = m; if (c !== code || m === 'home') { S = null; noDb = lost = false; } code = c; armed = ''; raise = 0;
  if (dlg.open) dlg.close();
  Guide.end();
  window.history.replaceState(null, '', m === 'host' ? '/?host=' + c : c ? '/?g=' + c : m === 'setup' ? '/?new' : '/');
  draw(); scrollTo(0, 0); poll();
}
function enter(c) { c = String(c).replace(/\D/g, ''); if (c.length !== 6) return toast('The game code has 6 digits.'); me = mem.get('me:' + c); go(me ? 'play' : 'join', c); }

/* ---------- dialogs ---------- */
function pop(html, onsend) { dlg.innerHTML = `<form>${html}</form>`; dlg.showModal(); dlg.firstChild.onsubmit = e => { e.preventDefault(); onsend(); }; }
const btns = t => `<div class="row"><button class="red">${t}</button><button type="button" data-a="close">Cancel</button></div>`;
function gift(v) {
  const p = mine(), can = p.coins - (S.bid?.p === p.id && !S.done ? S.bid.amt : 0), o = S.players.filter(x => x !== p);
  if (!o.length) return toast('There is nobody else to gift.');
  pop(`<h2>Gift coins</h2><label>To<select id="gto">${o.map(x => `<option value="${x.id}" ${x.id == v ? 'selected' : ''}>${E(x.n)}</option>`).join('')}</select></label><label>Amount (you can give ${N(can)})<input id="gamt" type="number" min="1" max="${can}" inputmode="numeric" required></label>${btns('Send gift')}`,
    async () => { const to = +$('gto').value, a = int($('gamt').value), n = P(to).n; if (await asMe('gift', { to, amt: a })) { dlg.close(); toast(`You gifted ${N(a)} coins to ${n}.`); } });
}
function playerMenu(v) {
  const p = P(+v);
  pop(`<h2>${E(p.n)}</h2><label>Give coins from the host<input id="gamt" type="number" min="1" inputmode="numeric" value="${S.cfg.step}" required></label>${btns('Give coins')}<p class="row" style="margin-top:18px"><button type="button" data-a="mute" data-v="${p.id}">${p.mute ? 'Let them chat again' : 'Mute in chat'}</button><button type="button" data-a="kick" data-v="${p.id}">Remove from the game</button></p>`,
    async () => { if (await asHost('give', { to: p.id, amt: int($('gamt').value) })) dlg.close(); });
}
/* Sharing: the picture is made first and shown, so the phone's share sheet opens the moment the button is tapped. */
let pics = [];
const canShare = f => { try { return !!navigator.canShare?.({ files: f }); } catch { return false; } };
async function share(v) {
  const p = mine(), w = p ? wins(p.id) : [], first = w.find(s => String(s.lot) === v); if (!first) return;
  const list = [first, ...w.filter(s => s !== first)], make = async s => { const l = lotOf(s.lot); return new File([await cardImage(l, p.n, s.amt)], l.title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') + '.png', { type: 'image/png' }); };
  dlg.innerHTML = '<h2>Share your card</h2><p id="shp" role="status">Making your picture…</p><div class="row"><button data-a="close">Close</button></div>'; dlg.showModal(); const h2 = dlg.firstChild;
  try {
    pics = [await make(first)]; if (dlg.firstChild !== h2 || !dlg.open) return;
    const url = URL.createObjectURL(pics[0]), ok = canShare(pics);
    dlg.innerHTML = `<h2>Share your card</h2><img id="shimg" src="${url}" alt="${E(p.n)} won ${E(lotOf(first.lot).title)} for ${N(first.amt)} coins"><div class="row">${ok ? '<button class="red" data-a="sendPic" data-v="1">Share</button>' : ''}<button class="${ok ? '' : 'red'}" data-a="savePic">Save picture</button><button data-a="close">Close</button></div>${ok && list.length > 1 ? `<p style="margin-top:10px"><button class="wide" id="shall" data-a="sendPic" data-v="all" disabled>Share all ${list.length} cards</button></p>` : ''}`;
    dlg.addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
    const btn = $('shall'); if (!btn) return; const all = [pics[0]];
    for (const s of list.slice(1, 10)) { if (!btn.isConnected) return; all.push(await make(s)); }
    if (btn.isConnected && canShare(all)) { pics = all; btn.textContent = `Share all ${all.length} cards`; btn.disabled = false; } else btn.remove();
  } catch (e) { console.error(e); if (dlg.open && $('shp')) $('shp').textContent = 'The picture could not be made on this phone. You can take a screenshot of the card instead.'; }
}
let newAv = 0;
function profile() {
  const p = mine(); if (!p) return; newAv = p.av;
  pop(`<h2>Your profile</h2><label>Name<input id="ename" maxlength="20" value="${E(p.n)}" required></label><p style="font-weight:600;font-size:15px">Identity</p><div class="ids">${IDS.map((a, i) => `<button type="button" data-a="pickNew" data-v="${i}" aria-pressed="${i === newAv}">${av(i)}${a[0]}</button>`).join('')}</div>${btns('Save')}`,
    async () => { const name = $('ename').value.trim(); if (name && await asMe('edit', { name, av: newAv })) { mem.set('name', name); mem.set('av', joinAv = newAv); dlg.close(); toast('Profile saved. Your coins are safe.'); } });
}
function custom() {
  if (F.custom.length >= 20) return toast('You can write up to 20 of your own.');
  pop(`<h2>Write your own</h2><label>Name<input id="cn" maxlength="40" value="Custom ${F.custom.length + 1}" required></label><label>Traits, one per line<textarea id="ct" rows="8" required></textarea></label>${btns('Add card')}`, () => {
    const t = $('ct').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 14); if (!t.length) return;
    F.custom.push({ id: 'c' + (F.custom.length + 1), name: $('cn').value.trim(), t }); if (F.picks) F.picks.push('c' + F.custom.length);
    mem.set('setup', F); dlg.close(); draw(); toast('Card added at the end of the list.');
  });
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const twice = (k, f) => { if (armed === k) { armed = ''; f(); } else { armed = k; draw(); setTimeout(() => { if (armed === k) { armed = ''; draw(); } }, 4000); } };
const copyText = (t, id, ok) => navigator.clipboard.writeText(t).then(() => { $(id).textContent = ok; }, () => toast('Copying was blocked by the browser.'));

/* ---------- actions ---------- */
const A = {
  home() { me = null; key = null; go('home'); }, hostNew() { key = null; go('setup'); },
  pickAv(v) { joinAv = +v; mem.set('av', joinAv); app.querySelectorAll('.ids button').forEach((b, i) => b.setAttribute('aria-pressed', i === joinAv)); },
  rand() { F.n = F.picks.length || F.n; F.picks = null; mem.set('setup', F); draw(); }, custom,
  delCustom(v) { const map = {}; F.custom = F.custom.filter(x => x.id !== v).map((x, i) => { map[x.id] = 'c' + (i + 1); return { ...x, id: 'c' + (i + 1) }; }); if (F.picks) F.picks = F.picks.map(x => typeof x === 'number' ? x : map[x]).filter(Boolean); mem.set('setup', F); draw(); },
  less() { A.more(-1); }, more(v) { const r = $('num'); r.value = +r.value + (v === -1 ? -1 : 1); r.dispatchEvent(new Event('input', { bubbles: true })); },
  async make() {
    const all = avail().map(l => l.id), picks = shuffle([...(F.picks || shuffle(all).slice(0, F.n))]);
    if (!picks.length) return toast('Tick at least one personality.');
    const body = { cfg: F.cfg, picks, custom: F.custom };
    if (S) { if (await asHost('setup', body)) go('host', code); return; }
    $('make').textContent = 'Creating…'; const r = await send('create', { ...body, quiet: true });
    if (!r) { if ($('make')) $('make').textContent = 'Create game'; return; }
    key = r.key; mem.set('host:' + r.state.c, key); S = r.state; code = S.c; go('host', code);
  },
  toHost() { go('host', code); }, edit() { mode = 'setup'; draw(); scrollTo(0, 0); },
  start() { knock(); asHost('start'); }, call() { asHost('call', { seen: S.bid?.amt, call: S.call }); }, pass() { asHost('pass'); }, back() { asHost('back'); }, next() { asHost('next'); },
  rev() { asHost('reveal'); }, all() { asHost('reveal', { all: true }); }, undo() { asHost('undo'); }, brk() { asHost('brk', { on: !S.brk }); }, end() { twice('end', () => asHost('end')); },
  player: playerMenu, async kick(v) { if (await asHost('kick', { to: +v })) dlg.close(); },
  raise(v) { raise = +v ? raise + +v : 0; draw(); }, bid() { asMe('bid', { amt: minBid() + raise }); }, bidnow() { asMe('bid', { amt: minBid() }); }, gift,
  share,
  async sendPic(v) { try { await navigator.share({ files: v === 'all' ? pics : [pics[0]], text: `Look who I won in Personality auction! ${location.origin}` }); } catch (e) { if (e.name !== 'AbortError') toast('Sharing did not open. Save the picture instead.'); } },
  savePic() { const a = document.createElement('a'), u = URL.createObjectURL(pics[0]); a.href = u; a.download = pics[0].name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); toast('Picture saved.'); },
  async leave() { if (S.phase === 'lobby' && !await asMe('leave')) return; mem.del('me:' + code); A.home(); }, profile,
  how() { mem.set('guide', 1); Guide.open(S?.cfg); }, guideGo(v) { Guide.step(+v); }, guideEnd() { Guide.end(); },
  pickNew(v) { newAv = +v; dlg.querySelectorAll('.ids button').forEach((b, i) => b.setAttribute('aria-pressed', i === newAv)); },
  async mute(v) { if (await asHost('mute', { to: +v, on: !P(+v).mute })) dlg.close(); },
  chat() { Chat.toggle(); }, talk(v) { Chat.to(+v); }, unsay(v) { Chat.unsay(+v); }, hush(v) { Chat.hush(+v); }, rejoin() { mem.del('me:' + code); me = null; go('join', code); },
  close() { dlg.close(); }, copyLink() { copyText(link(), 'cl', 'Copied'); },
  copy() { copyText('Personality auction results\n' + S.players.map(p => `${p.n}: ${wins(p.id).map(s => `${lotOf(s.lot).name}, ${lotOf(s.lot).title} (${N(s.amt)})`).join(', ') || 'still single'}; ${N(p.coins)} coins left`).join('\n'), 'copy', 'Copied'); },
  fs() { const d = document, no = () => toast('Press F11 for full screen.'); try { (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(no); } catch { no(); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); // A double tap on "Next personality" must not also close the card that just came up.
  if (b?.id === 'go' && Date.now() - turned < 900) return;
  if (b && !b.disabled) A[b.dataset.a](b.dataset.v); });
document.addEventListener('submit', async e => {
  const f = e.target.dataset.f; if (!f) return; e.preventDefault();
  if (f === 'say') return Chat.say();
  if (f === 'code') return enter($('code').value);
  const name = $('name').value.trim(); if (!name) return; mem.set('name', name);
  const c = code, r = await send('join', { name, av: joinAv, quiet: true });
  if (r?.pid) { me = { pid: r.pid, tok: r.tok }; mem.set('me:' + c, me); go('play', c); if (S?.phase === 'lobby' && !mem.get('guide')) A.how(); }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'find' || t.id === 'fsuit') {
    const q = $('find').value.trim().toLowerCase(), s = $('fsuit').value; let any = false;
    app.querySelectorAll('.pick').forEach(x => { const ok = x.dataset.find.includes(q) && (!s || x.dataset.suit === s); x.hidden = !ok; any ||= ok; }); $('none').hidden = any; return;
  }
  if (t.id === 'num') { F.n = +t.value; if (F.picks) { F.picks = null; app.querySelectorAll('[data-pick]').forEach(x => x.checked = false); $('rand')?.remove(); $('how').textContent = 'Chosen at random. Or tick the exact cards you want below.'; } $('cnt').textContent = F.n; }
  else if (d.pick) { const id = /^\d+$/.test(d.pick) ? +d.pick : d.pick; F.picks = t.checked ? [...(F.picks || []), id] : F.picks.filter(x => x !== id); if (!F.picks.length) F.picks = null; $('cnt').textContent = F.picks ? F.picks.length : F.n; $('num').value = F.picks ? F.picks.length : F.n; $('how').textContent = F.picks ? 'Using the cards you ticked below.' : 'Chosen at random. Or tick the exact cards you want below.'; }
  else if (d.s) F.cfg[d.s] = t.value;
  else if (t.id === 'live-mode') return void asHost('chat', { mode: t.value });
  else if (d.c) F.cfg[d.c] = int(t.value); else if (d.k) F.cfg[d.k] = t.checked; else return;
  mem.set('setup', F);
});

const Guide = guide({ E, N, av, mini, LIB, toast });
const Chat = chatbox({ $, E, N, mem, toast, av, mine, minBid, callWord, lotOf, P, get: () => ({ S, mode, code, me, key }) });

/* ---------- open the right screen ---------- */
const q = new URLSearchParams(location.search), h = q.get('host');
if (h && (key = mem.get('host:' + h))) go('host', h); else if (q.has('new')) go('setup'); else if (q.get('g')) { enter(q.get('g')); if (mode === 'home') draw(); } else draw();
