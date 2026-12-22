// The chat drawer: one room for everyone, and a private thread with each player. It lives outside the main screen, so redraws never disturb typing.
const MODES = [['all', 'Everyone, plus private messages'], ['room', 'Everyone only, no private messages'], ['off', 'Off']];
export function chatbox({ $, E, N, mem, toast, av, mine, minBid, callWord, lotOf, P, get }) {
  let msgs = new Map(), to = 0, open = false, seen = {}, count = 0, last = 0, busy = false, started = false, hushed = [], shown = '';
  // Rewrite a part only when it really changed, so a tap or an open menu is never interrupted.
  const put = (id, html) => { const el = $(id); if (el.html !== html) { el.html = html; el.innerHTML = html; } };
  const box = $('chat'), kSeen = () => 'seen:' + get().code, kHush = () => 'hush:' + get().code;
  const myId = () => get().mode === 'host' ? 0 : get().me?.pid;
  const thread = m => !m.t ? 0 : m.f === myId() ? m.t : m.f; // which tab a message belongs to
  const list = t => [...msgs.values()].filter(m => thread(m) === t).sort((a, b) => a.id - b.id);
  const unread = t => hushed.includes(t) ? 0 : list(t).filter(m => m.id > (seen[t] || 0) && m.f !== myId() && !m.d).length;
  const live = () => get().S && (get().mode === 'host' || (get().mode === 'play' && mine()));
  const mode = () => get().S.cfg.chat || 'all';
  const who = () => { const { mode, key, me } = get(); return mode === 'host' ? { key } : me; };
  async function call(a, x) {
    const c = get().code;
    try {
      const r = await fetch('/api/game', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a, c, ...who(), ...x }) }), j = await r.json();
      if (c !== get().code) return null; if (!r.ok) { if (a !== 'inbox') toast(j.error || 'Something went wrong.'); return null; } return j;
    } catch { if (a !== 'inbox') toast('No connection. Your message was not sent.'); return null; }
  }
  async function inbox(n, quiet) { // quiet: older messages loaded when the page opens
    if (busy) return; busy = true; const j = await call('inbox', { after: last }); busy = false; if (!j) return;
    count = n;
    for (const m of j.msgs) { msgs.set(m.id, m); last = Math.max(last, m.id); if (!quiet && m.f !== myId() && !hushed.includes(m.f) && !(open && to === m.f)) toast(`${m.n}: ${m.x}`); }
    paint();
  }
  function feed(s) { // called with every update from the server
    const opening = !started;
    if (!started) { started = true; seen = mem.get(kSeen()) || {}; hushed = mem.get(kHush()) || []; }
    for (const m of s.chat) msgs.set(m.id, m);
    const n = s.dm[myId()] || 0; if (get().mode === 'play' && n !== count) inbox(n, opening);
  }
  function paint() {
    const { S, mode: scr } = get(), on = !!live() && !S.brk && (mode() !== 'off' || scr === 'host');
    const dock = document.querySelector('.dock'); document.documentElement.style.setProperty('--dock', (dock ? dock.offsetHeight : 0) + 'px');
    if (!on) { $('fab').hidden = box.hidden = true; document.body.classList.remove('chatting'); return; }
    box.hidden = !open; $('fab').hidden = open; document.body.classList.toggle('chatting', open);
    const others = scr === 'host' || mode() !== 'all' ? [] : S.players.filter(p => p.id !== myId());
    if (to && !others.some(p => p.id === to)) to = 0;
    if (open) { const l = list(to), id = l.length ? l[l.length - 1].id : 0; if (id > (seen[to] || 0)) { seen[to] = id; mem.set(kSeen(), seen); } }
    const all = unread(0) + others.reduce((s, p) => s + unread(p.id), 0);
    $('unread').hidden = !all; $('unread').textContent = all > 99 ? '99+' : all; $('fab').setAttribute('aria-label', all ? `Open chat, ${all} unread` : 'Open chat');
    if (!open) return;
    // Keep the auction in view while people bargain.
    const b = S.bid, me = mine(), can = scr === 'play' && S.phase === 'auction' && !S.done && b?.p !== me.id && me.coins >= minBid() && !(S.cfg.limit && S.sales.filter(s => s.p === me.id).length >= S.cfg.limit);
    const line = S.phase === 'auction' ? `<span><b>${E(lotOf(S.lot).title)}</b>${S.done === 'sold' ? `Sold to ${E(P(b.p).n)} for ${N(b.amt)}` : S.done ? 'No buyer' : b ? `${E(P(b.p).n)} leads with ${N(b.amt)}${callWord() ? ', ' + callWord() : ''}` : `Opening bid ${N(S.cfg.min)}`}</span>${can ? `<button class="gold" data-a="bidnow" id="bidnow">Bid ${N(minBid())}</button>` : ''}` : '';
    put('clive', line); $('clive').hidden = !line;
    const recent = p => { const l = list(p.id); return l.length ? l[l.length - 1].id : 0; };
    const tab = (id, label, pic) => { const u = id === to ? 0 : unread(id); return `<button data-a="talk" data-v="${id}" aria-pressed="${id === to}">${pic}${E(label)}${u ? `<b>${u}</b>` : ''}</button>`; };
    const x = $('ctabs').scrollLeft; put('ctabs', scr === 'host' ? `<label>Players can use<select id="live-mode">${modes(mode())}</select></label>` : tab(0, 'Everyone', '') + [...others].sort((a, c) => recent(c) - recent(a)).map(p => tab(p.id, p.n, av(p.av))).join(''));
    $('ctabs').scrollLeft = x; $('ctabs').hidden = scr !== 'host' && !others.length;
    const p = to && P(to); $('cnote').hidden = !p;
    put('cnote', p ? `<span>Private. Other players and the host do not see this.</span><button data-a="gift" data-v="${to}">Gift coins</button><button data-a="hush" data-v="${to}">${hushed.includes(to) ? 'Unblock' : 'Block'}</button>` : '');
    const l = hushed.includes(to) ? [] : list(to), el = $('cmsgs'), html = l.length ? l.map((m, i) => {
      const own = m.f === myId(), same = i && l[i - 1].f === m.f && !l[i - 1].d, t = m.at ? new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '', name = m.f ? S.players.find(q => q.id === m.f)?.n || m.n : 'Host';
      if (m.d) return '<p class="gone">Message removed by the host</p>';
      return `<div class="msg ${own ? 'own' : ''} ${m.f ? '' : 'boss'}">${own || same || to ? '' : `<b>${E(name || '')}</b>`}<p>${E(m.x)}</p><small>${t}${scr === 'host' && !own ? ` <button class="link" data-a="unsay" data-v="${m.id}">Remove</button>` : ''}</small></div>`;
    }).join('') : `<p class="gone">${hushed.includes(to) ? `You blocked ${E(p.n)}. Unblock to see the messages.` : p ? `Make ${E(p.n)} an offer. A few coins can change a bid.` : 'No messages yet. Start the bargaining.'}</p>`;
    if (html !== shown) { const end = el.scrollHeight - el.scrollTop - el.clientHeight < 80 || el.dataset.to !== String(to); shown = html; el.innerHTML = html; el.dataset.to = to; if (end) el.scrollTop = el.scrollHeight; }
    const why = scr === 'play' && me.mute ? 'The host has muted you' : hushed.includes(to) ? 'Blocked' : ''; $('say').disabled = !!why; $('say').placeholder = why || (p ? `Message ${p.n}` : 'Message everyone');
  }
  const modes = v => MODES.map(m => `<option value="${m[0]}" ${m[0] === (v || 'all') ? 'selected' : ''}>${m[1]}</option>`).join('');
  // Phones: keep the message box above the on-screen keyboard.
  const vv = window.visualViewport, fit = () => { box.style.height = vv.height + 'px'; box.style.top = vv.offsetTop + 'px'; }; if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open && !$('dlg').open) { open = false; paint(); $('fab').focus(); } });
  return {
    feed, paint, modes,
    reset() { msgs = new Map(); to = count = last = 0; open = started = false; seen = {}; hushed = []; shown = ''; $('say').value = ''; box.hidden = $('fab').hidden = true; document.body.classList.remove('chatting'); },
    toggle() { open = !open; shown = ''; $('cmsgs').dataset.to = ''; paint(); $(open ? 'chatx' : 'fab').focus(); },
    to(id) { to = id; paint(); $('ctabs').scrollLeft = 0; },
    async say() {
      const f = $('say'), text = f.value.trim(), t = to; if (!text || f.dataset.busy) return;
      f.dataset.busy = 1; const j = await call('say', { to: t, text }); delete f.dataset.busy;
      if (j) { if (f.value.trim() === text) f.value = ''; msgs.set(j.msg.id, j.msg); paint(); $('cmsgs').scrollTop = 1e9; } f.focus();
    },
    async unsay(id) { if (await call('unsay', { id })) { msgs.set(id, { ...msgs.get(id), d: 1 }); paint(); } },
    hush(id) { hushed = hushed.includes(id) ? hushed.filter(x => x !== id) : [...hushed, id]; mem.set(kHush(), hushed); shown = ''; paint(); }
  };
}
