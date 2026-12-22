import test from 'node:test';
import assert from 'node:assert/strict';
import { create, apply, view } from '../lib/engine.js';
const make = (cfg = {}, picks = [1, 2, 3]) => {
  const g = create({ cfg: { coins: 1000, min: 50, step: 50, ...cfg }, picks }, '123456', 'K');
  const ids = ['Aisha', 'Yusuf', 'Maryam'].map((name, i) => apply(g, { a: 'join', name, av: i, tok: 't' + i }).pid);
  apply(g, { a: 'start', key: 'K' });
  return { g, bid: (n, amt) => apply(g, { a: 'bid', pid: ids[n], tok: 't' + n, i: g.i, amt }), gift: (n, to, amt) => apply(g, { a: 'gift', pid: ids[n], tok: 't' + n, to: ids[to], amt }),
    call: () => apply(g, { a: 'call', key: 'K', i: g.i, seen: g.bids.at(-1)?.amt, call: g.call }), h: (a, x) => apply(g, { a, key: 'K', i: g.i, ...x }) };
};
test('bid, hammer, next, finish', () => {
  const t = make(); t.bid(0, 50); t.bid(1, 100); assert.throws(() => t.bid(2, 100), /before you/); assert.throws(() => t.bid(1, 200), /already/);
  t.call(); t.bid(0, 300); assert.equal(t.g.call, 0); t.call(); t.call(); t.call();
  assert.equal(t.g.done, 'sold'); assert.equal(t.g.players[0].coins, 700); assert.throws(() => t.bid(1, 400), /closed/);
  t.h('next'); t.h('pass'); t.h('back'); t.h('next'); t.h('pass'); t.h('next'); t.h('pass'); t.h('next');
  assert.equal(t.g.phase, 'end'); assert.deepEqual(t.g.unsold, [2, 3]);
});
test('a late bid beats a stale hammer', () => { const t = make(); t.bid(0, 50); const m = { a: 'call', key: 'K', i: 0, seen: 50, call: 0 }; t.bid(1, 100); assert.throws(() => apply(t.g, m), /new bid/); });
test('gifts respect a standing bid and conserve coins', () => {
  const t = make(); t.bid(0, 800); assert.throws(() => t.gift(0, 1, 300), /at most 200/); t.gift(0, 1, 200); assert.throws(() => t.gift(0, 1, -5)); assert.throws(() => t.gift(0, 0, 5));
  assert.equal(t.g.players.reduce((s, p) => s + p.coins, 0), 3000);
});
test('undo refunds a sale and skips bids no longer affordable', () => {
  const t = make(); t.bid(0, 900); t.bid(1, 950); t.gift(0, 2, 500); t.call(); t.call(); t.call(); t.h('undo'); assert.equal(t.g.players[1].coins, 1000);
  t.h('undo'); assert.equal(t.g.bids.length, 0);
});
test('limits, keys and hidden data', () => {
  const t = make({ limit: 1 }); t.bid(0, 50); t.call(); t.call(); t.call(); t.h('next'); assert.throws(() => t.bid(0, 50), /limit/);
  assert.throws(() => apply(t.g, { a: 'end', key: 'x' }), /host/); assert.throws(() => apply(t.g, { a: 'bid', pid: 1, tok: 'bad' }), /signed in/); assert.throws(() => apply(t.g, { a: 'constructor', key: 'K' }), /Unknown/);
  const v = JSON.stringify(view(t.g)); assert.ok(!v.includes('"key"') && !v.includes('tok') && !v.includes('queue'));
  t.h('brk', { on: true }); assert.throws(() => t.bid(1, 50), /Salah/);
});
test('play again keeps players and resets coins', () => { const t = make(); t.bid(0, 50); t.call(); t.call(); t.call(); t.h('end'); t.h('setup', { cfg: { coins: 500 }, picks: [9] }); assert.equal(t.g.phase, 'lobby'); assert.deepEqual(t.g.players.map(p => p.coins), [500, 500, 500]); });
