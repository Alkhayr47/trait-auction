// Turns a won card into a picture (1080 x 1920, the size of a WhatsApp or Instagram status).
import { art, SUITS } from './cards.js';
const W = 1080, H = 1920;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const box = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const wrap = (c, t, max) => { const out = []; let l = ''; for (const w of t.split(' ')) { const n = l ? l + ' ' + w : w; if (l && c.measureText(n).width > max) { out.push(l); l = w; } else l = n; } return [...out, l]; };
const fit = (c, t, font, size, max) => { do c.font = font.replace('$', size); while (c.measureText(t).width > max && (size -= 2) > 20); return size; };
const SERIF = "400 $px Marcellus, Georgia, serif", BOLD = "800 $px Inter, system-ui, sans-serif", TEXT = "600 $px Inter, system-ui, sans-serif";

export async function cardImage(l, who, price) {
  await Promise.all(['400 60px Marcellus', '600 36px Inter', '800 80px Inter'].map(f => document.fonts.load(f).catch(() => {})));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), s = SUITS[l.suit];
  c.fillStyle = '#54341d'; c.fillRect(0, 0, W, H);
  try { const wood = await load('/wood.svg'); for (let y = 0; y < H; y += 700) c.drawImage(wood, 0, y, 1400, 700); } catch {}
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0d05b0'); g.addColorStop(.3, '#1a0d0540'); g.addColorStop(1, '#1a0d05c0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff'; fit(c, who + ' won', BOLD, 92, W - 140); c.fillText(who + ' won', W / 2, 128);
  c.font = TEXT.replace('$', 46); const p = price.toLocaleString('en') + ' coins', pw = c.measureText(p).width;
  c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(W / 2 - pw / 2 - 12, 220, 21, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#e09a1c'; c.stroke(); c.fillStyle = '#ffe9ad'; c.fillText(p, W / 2 + 22, 222);
  // Measure the traits first, so the card is as tall as it needs to be.
  const cw = 880, x = (W - cw) / 2, pw2 = cw - 100; let fs = 38, rows, lh, ph;
  do { c.font = TEXT.replace('$', fs); lh = fs * 1.2; rows = l.t.map(t => wrap(c, t, pw2 - 60)); ph = rows.reduce((a, r) => a + r.length * lh + 14, 0) + 34; } while (ph > 730 && (fs -= 1) > 18);
  const ah = 470, top = 150, ch = top + ah + ph + 82, y = 290 + Math.max(0, (1500 - ch) / 2);
  c.save(); c.shadowColor = '#000a'; c.shadowBlur = 50; c.shadowOffsetY = 18;
  const gold = c.createLinearGradient(x, y, x + cw, y + ch); [[0, '#fff0b8'], [.28, '#d9a03a'], [.46, '#ffe9a6'], [.68, '#b57a20'], [.86, '#f7d77c'], [1, '#9a6416']].forEach(k => gold.addColorStop(...k));
  c.fillStyle = gold; box(c, x, y, cw, ch, 40); c.fill(); c.restore();
  c.fillStyle = s[1]; box(c, x + 12, y + 12, cw - 24, ch - 24, 30); c.fill(); c.strokeStyle = '#e9c46a99'; c.lineWidth = 2.5; box(c, x + 25, y + 25, cw - 50, ch - 50, 22); c.stroke();
  c.strokeStyle = '#e9c46a'; c.lineWidth = 3; c.beginPath(); c.arc(x + 88, y + 88, 46, 0, 7); c.stroke(); c.fillStyle = '#ffe9ad'; fit(c, String(l.no), SERIF, 50, 70); c.fillText(l.no, x + 88, y + 91);
  fit(c, l.title, SERIF, 68, cw - 320); c.fillText(l.title, W / 2, y + 70);
  c.fillStyle = '#fff'; c.font = TEXT.replace('$', 28); c.fillText(typeof l.no === 'number' ? 'Personality ' + l.no : 'House special', W / 2, y + 130);
  const svg = art(l).replace('<svg class="art"', `<svg xmlns="http://www.w3.org/2000/svg" width="${pw2}" height="${ah}"`).replace('>', '>' + document.querySelector('defs').outerHTML);
  c.drawImage(await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), x + 50, y + top, pw2, ah);
  let ty = y + top + ah; c.fillStyle = '#fff8e6'; box(c, x + 50, ty, pw2, ph, 26); c.fill(); c.strokeStyle = '#e9c46a'; c.lineWidth = 4; c.stroke();
  c.font = TEXT.replace('$', fs); ty += 17;
  rows.forEach((r, i) => { if (i) { c.strokeStyle = '#ecd9ab'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 86, ty); c.lineTo(x + cw - 86, ty); c.stroke(); } ty += 7; c.fillStyle = '#24160c'; for (const t of r) { c.fillText(t, W / 2, ty + lh / 2 + 1); ty += lh; } ty += 7; });
  c.fillStyle = '#ffe9ad'; c.font = SERIF.replace('$', 34); c.fillText(s[0], W / 2, y + ch - 48);
  c.fillStyle = '#fff'; c.font = TEXT.replace('$', 34); c.fillText('Personality auction', W / 2, H - 94); c.fillStyle = '#ffe9ad'; c.font = TEXT.replace('$', 30); c.fillText(location.host, W / 2, H - 48);
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('no image')), 'image/png'));
}
