// A short fingerprint of a card the host wrote, so the same card is recognised in a later round. Used by the server and the page.
export const cleanTraits = t => (Array.isArray(t) ? t : []).map(x => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)).filter(Boolean).slice(0, 14);
export const sig = t => { let h = 5381; for (const ch of cleanTraits(t).join('|').toLowerCase()) h = (h * 33 ^ ch.codePointAt(0)) >>> 0; return 'x' + h.toString(36); };
