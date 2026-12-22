// Draws the cards: gold frame, arched window with its own star pattern, emblem, and a parchment panel for the traits.
import TRAITS from './personalities.js';
const E = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* Five suits: [name, frame colour, window colour, light ray colour] */
const SUITS = { f: ['Faith', '#0a4631', '#0f6b48', '#1b8259'], h: ['Heart', '#5c2f1a', '#8a4a28', '#a05c36'], m: ['Mind', '#174a4a', '#22696a', '#317f7e'], a: ['Ambition', '#4a3110', '#7d5519', '#956a28'], w: ['Wander', '#3c4a14', '#5c7020', '#71862f'] };
export const ICONS = {
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>', book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', crown: '<path d="M3 18h18M4 15L3 7l5 4 4-6 4 6 5-4-1 8z"/>',
  cup: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  peak: '<path d="M2 19L9 6l4 7 2-3 7 9zM7 10l2 1.5 1.500-2"/>', kite: '<path d="M12 2l6 7-6 8-6-8zM12 2v15M6 9h12M12 17c0 3-3 1-3 5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>', heart: '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14.500 12 20 12 20z"/>',
  flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/>', leaf: '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8"/>',
  star: '<path d="M12 2.500l3 6.200 6.500.800-4.800 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700L2.500 9.500 9 8.700z"/>', gem: '<path d="M6 4h12l4 5-10 12L2 9zM2 9h20M9 9l3 12 3-12-3-5z"/>',
  case: '<path d="M3 8h18v11H3zM9 8V5h6v3M3 13h18"/>', anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8M4 13c0 5 4 8 8 8s8-3 8-8"/>',
  mosque: '<path d="M4 20v-7h16v7zM6 13c0-4 4-5 6-8 2 3 6 4 6 8M12 5V2M10 20v-3a2 2 0 0 1 4 0v3"/>', lamp: '<path d="M12 2v3M8 5h8M8 5l-2 5 3 8h6l3-8-2-5M9 18l-1 3h8l-1-3M12 9v5"/>',
  house: '<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>', cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  pen: '<path d="M4 20l2-7L17 2l5 5L11 18zM14 5l5 5M4 20l5-5"/>', scale: '<path d="M12 3v18M7 21h10M4 7h16M4 7l-2 7h5zM20 7l-3 7h5z"/>', plane: '<path d="M22 3L2 11l7 3 3 7zM22 3L9 14"/>', mic: '<path d="M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l5 4-2 5H9l-2-5zM12 3v4M20.500 10L17 11M17 19l-2-3M7 19l2-3M3.500 10L7 11"/>', coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.500"/>', key: '<circle cx="7.500" cy="12" r="4.500"/><path d="M12 12h10v4M17 12v3"/>' };
/* One per personality, in order: title, suit, emblem */
const LOOK = `The Quiet Pillar,f,mosque|The Life of the House,h,sun|The Cool Magnate,a,gem|The Grand Romantic,h,heart|The Gentle Yes,h,leaf|The Born Winner,a,crown|The Still Water,m,moon|The Wild Card,w,kite|The Traditionalist,f,house|The Deep Thinker,m,lamp|The Tender Heart,h,cup|The Closed Book,m,key|The Family Charmer,h,house|The Master Planner,a,compass
The Night Worshipper,f,moon|The Storyteller,h,mic|The Good Doctor,m,cross|The Risk Taker,a,coin|The Madrasah Teacher,f,book|The Style Icon,a,star|The Screen Genius,m,gear|The Dawn Athlete,a,flame|The Poet,h,pen|The Standard Bearer,f,shield|The Only Child,h,star|The First-born,a,anchor|The Madinah Scholar,f,mosque|The New Leaf,f,leaf|The Full House,h,house|The Perfectionist,m,compass|The Farmer,w,leaf|The Advocate,m,scale|The Artist,w,pen|The Steady Hand,a,cup|The Frequent Flyer,w,plane|The Influencer,a,mic|The Soft Touch,h,heart|The Taraweeh Voice,f,lamp|The Second Chapter,h,book|The Wise Heart,h,lamp|The Eternal Student,m,book|The Fixer,m,gear|The Silver Spoon,a,crown|The Self-made,a,peak|The Mediator,f,scale|The Showstopper,w,sun|The Healer,h,cross|The Dabbler,w,kite|The Vault,m,key|The Superfan,w,ball|The Foodie,h,cup|The Classroom Star,m,pen|The Banker,a,case|The Muhajir,f,compass|The Volunteer,f,heart|The Pilot,w,plane|The Homebound,h,house|The Straight Talker,m,flame|The Quiet Genius,m,moon|The Balanced One,f,scale`.split(/[|\n]/).map(x => x.split(','));

export const COUNT = TRAITS.length;
export function library(id) { const l = LOOK[id - 1] || ['The Mystery', 'w', 'star']; return { id, name: 'Personality ' + id, no: id, title: l[0], suit: l[1], icon: l[2], t: TRAITS[id - 1] || [] }; }
export function own(x) { const n = +x.id.slice(1) || 1; return { ...x, no: '★', title: x.name, suit: 'hmafw'[n % 5], icon: ['star', 'gem', 'flame', 'moon', 'sun'][n % 5] }; }

const star = (n, k, r, cx, cy, turn = 0) => { let d = ''; const g = (a, b) => b ? g(b, a % b) : a, c = g(n, k); for (let s = 0; s < c; s++) { for (let i = 0; i < n / c; i++) { const a = ((i * k + s) / n) * 2 * Math.PI + turn; d += (i ? 'L' : 'M') + (cx + r * Math.sin(a)).toFixed(1) + ' ' + (cy - r * Math.cos(a)).toFixed(1); } d += 'Z'; } return d; };
function art(l) {
  const seed = typeof l.no === 'number' ? l.no : 61 + (+l.id.slice(1) || 0), n = [8, 12, 16, 10][seed % 4], k = [[3, 2], [5, 4], [7, 5], [4, 3]][seed % 4][(seed >> 2) % 2], s = SUITS[l.suit], turn = (seed % 3) * Math.PI / n;
  let rays = '', sky = ''; for (let i = 0; i < 24; i += 2) { const a = i / 24 * 2 * Math.PI, b = (i + 1) / 24 * 2 * Math.PI; rays += `M150 112L${(150 + 220 * Math.sin(a)).toFixed(0)} ${(112 - 220 * Math.cos(a)).toFixed(0)}L${(150 + 220 * Math.sin(b)).toFixed(0)} ${(112 - 220 * Math.cos(b)).toFixed(0)}Z`; }
  let r = seed * 7919; for (let i = 0; i < 12; i++) { r = (r * 1103515245 + 12345) % 2147483648; const x = 52 + r % 196, y = 70 + (r >> 9) % 110; if (Math.hypot(x - 150, y - 112) > 70) sky += `<circle cx="${x}" cy="${y}" r="${1 + r % 2}"/>`; }
  const arch = 'M34 200V92C34 46 112 50 150 6C188 50 266 46 266 92V200Z';
  return `<svg class="art" viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${[0, 1, 2, 3].map(i => star(8, 3, 34, i % 2 ? 278 : 22, i < 2 ? 34 : 100)).join('')}" fill="none" stroke="#e9c46a" stroke-opacity=".4"/>
<path d="${arch}" fill="${s[2]}"/><g clip-path="url(#arch)"><path d="${rays}" fill="${s[3]}"/><g fill="#fff3cf">${sky}</g></g>
<path d="${arch}" fill="none" stroke="url(#gold)" stroke-width="5"/><path d="M44 200V94C44 56 116 58 150 20C184 58 256 56 256 94V200" fill="none" stroke="#fbe7a8" stroke-opacity=".6"/>
<path d="${star(n, k, 66, 150, 112, turn)}" fill="${s[1]}" fill-opacity=".5" stroke="url(#gold)" stroke-width="2" stroke-linejoin="round"/><path d="${star(n, 2, 50, 150, 112, turn + Math.PI / n)}" fill="none" stroke="#fbe7a8" stroke-width="1.200"/>
<circle cx="150" cy="112" r="33" fill="${s[1]}" stroke="url(#gold)" stroke-width="4"/><svg x="129" y="91" width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#ffe9ad" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${ICONS[l.icon]}</svg></svg>`;
}
const wrap = (l, inner, cls = '') => `<div class="pc ${cls}" style="--s:${SUITS[l.suit][1]}"><div class="face"><i class="no">${l.no}</i><i class="no two">${l.no}</i>${inner}</div></div>`;
const head = l => `<div class="ttl"><b>${E(l.title)}</b><span>${typeof l.no === 'number' ? 'Personality ' + l.no : 'House special'}</span></div>`;
/** The full card. `shown` limits how many traits are face up. `ribbon` is laid across the picture. */
export const card = (l, { shown = 99, ribbon = '', cls = '', foot = '' } = {}) => wrap(l, `${head(l)}<div class="win">${art(l)}${ribbon}</div><ul>${l.t.map((t, i) => i < shown ? `<li>${E(t)}</li>` : '<li class="hid" aria-label="Hidden trait"></li>').join('')}</ul><p class="suit">${foot || SUITS[l.suit][0]}</p>`, cls);
/** A small card with no traits, for hands and results. */
export const mini = (l, foot = '') => wrap(l, `<div class="win">${art(l)}</div>${head(l)}<p class="suit">${foot}</p>`, 'mini');
export const back = () => { let p = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) p += star(8, 3, 27, 25 + x * 50, 35 + y * 50); return `<div class="pc back"><div class="face"><svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${p}" fill="none" stroke="#e9c46a" stroke-opacity=".55" stroke-width="1.500"/><path d="${star(16, 7, 96, 150, 210)}" fill="#083d29" stroke="url(#gold)" stroke-width="3" stroke-linejoin="round"/><circle cx="150" cy="210" r="50" fill="#0f6b46" stroke="url(#gold)" stroke-width="5"/><svg x="117" y="177" width="66" height="66" viewBox="0 0 24 24" fill="none" stroke="#ffe9ad" stroke-width="1.500" stroke-linejoin="round">${ICONS.heart}</svg></svg></div></div>`; };
