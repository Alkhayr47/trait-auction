// "How to play": seven short steps with pictures. The numbers and rules shown are the ones the host really set.
const secs = n => n === 1 ? '1 second' : n + ' seconds';
export function guide({ E, N, av, mini, LIB, toast }) {
  const box = document.getElementById('gd'); let list = [], i = 0;
  const steps = c => {
    const coins = c ? c.coins : 1000, min = c ? c.min : 50, step = c ? c.step : 50, chat = c ? c.chat || 'all' : 'all', coin = '<i class="coin"></i>';
    return [
      { h: 'You are here to find a spouse', p: 'Every card is a personality with good traits and difficult ones. Nobody is perfect. Your job is to win the one you could really live with.',
        v: `<div class="fan">${[3, 26, 7].map(k => `<div>${mini(LIB[k])}</div>`).join('')}</div>` },
      { h: c?.lucky ? 'You get a purse of coins' : `You start with ${N(coins)} coins`, p: `${c?.lucky ? 'It is a lucky draw, so some players get more than others. ' : c ? 'Every player gets the same amount. ' : 'The host decides the amount. '}These coins must last the whole round, so do not spend everything on the first card.${c?.limit ? ` You can win at most ${c.limit} ${c.limit === 1 ? 'spouse' : 'spouses'}.` : ''}`,
        v: `<div class="gcoins">${coin}<b>${c?.lucky ? '?' : N(coins)}</b></div>` },
      { h: 'Read the whole card', p: 'One personality comes up at a time. Look at the good and the hard traits together, then ask yourself: can I live with this?',
        v: `<div class="gtraits">${['Extremely patient', 'Family-oriented', 'Snores loudly', 'Overly serious, very boring'].map(t => `<span>${t}</span>`).join('')}</div>` },
      { h: 'Want them? Bid', p: `The first bid is ${N(min)} coins, and each new bid must be at least ${N(step)} higher. Tap the gold button to bid. To offer more, tap a plus button first. You cannot cancel a bid, so be sure.`,
        v: `<div class="gbid"><div><span>+${N(step)}</span><span>+${N(step * 2)}</span><span>+${N(step * 10)}</span></div><b>Bid ${N(min)}</b></div>` },
      { h: 'Going once, going twice, sold', p: `${c?.auto ? `You have about ${secs(c.auto)} between each call. ` : ''}A new bid starts the count again. The highest bidder wins the card and pays. Everyone else keeps their coins.`,
        v: '<div class="gcall"><span>Going once</span><span>Going twice</span><b>Sold!</b></div>' },
      { h: chat === 'off' ? 'Help each other with coins' : 'Bargain with other players', p: `${chat === 'off' ? '' : chat === 'room' ? 'Use the green chat button to talk to everyone. ' : 'Use the green chat button to talk to everyone, or to one person privately. '}You can gift coins to anyone. Offer some to a friend who is running out, or to a rival who agrees to stop bidding.`,
        v: `<div class="gchat">${chat === 'off' ? '' : '<p>I will give you 200 if you leave this one</p><p class="own">Make it 300</p>'}<b>Gift coins</b></div>` },
      { h: 'See who went home with whom', p: 'There are no points and no single winner. When the cards finish, everyone sees who each person chose, and you can share a picture of the cards you won.',
        v: `<div class="gend">${[[1, 0], [9, 13]].map(k => `<div>${av(k[0])}<div>${mini(LIB[k[1]])}</div></div>`).join('')}</div>` }
    ];
  };
  const paint = () => {
    const s = list[i], last = i === list.length - 1;
    box.innerHTML = `<div class="gtop"><span>How to play, ${i + 1} of ${list.length}</span><button data-a="guideEnd">${last ? 'Close' : 'Skip'}</button></div><div class="gmid"><div class="gpic" aria-hidden="true">${s.v}</div><div class="gtxt"><h2 tabindex="-1" id="gh">${E(s.h)}</h2><p>${E(s.p)}</p></div></div>
<div class="gbot"><button class="line" data-a="guideGo" data-v="-1" ${i ? '' : 'disabled'}>Back</button><span class="gdots">${list.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span><button class="gold" data-a="${last ? 'guideEnd' : 'guideGo'}" data-v="1">${last ? 'Got it' : 'Next'}</button></div>`;
    box.scrollTop = 0; document.getElementById('gh').focus({ preventScroll: true });
  };
  box.setAttribute('aria-labelledby', 'gh');
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  // Swipe on phones.
  let x0 = null, y0 = 0; box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', e => { if (x0 === null) return; const t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(t.clientY - y0)) step(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
  const step = d => { const n = i + d; if (n < 0 || n >= list.length) return; i = n; paint(); };
  return { open(cfg) { list = steps(cfg); i = 0; paint(); if (!box.open) box.showModal(); }, step, end() { if (box.open) box.close(); }, get on() { return box.open; },
    started() { if (box.open) { box.close(); toast('The auction has started!'); } } };
}
