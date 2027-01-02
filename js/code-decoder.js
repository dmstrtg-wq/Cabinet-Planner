// Cabinet code decoder (/cabinet-code-decoder). decodeCabinet('W3630') → what the letters and
// numbers mean. Letters differ between suppliers, so the page always says to check the spec sheet.
//
// how the numbers are read:  w — width only (height and depth are standard)
//   wh — width, height, then depth if there are two more digits
//   v  — vanity: width, then depth (18–24) or height
const CODE_KINDS = {
  base:    { name: 'base cabinet', nums: 'w', h: 34.5, d: 24, draw: 'base', use: 'It sits on the floor under the counter, usually with one drawer over a door.' },
  full:    { name: 'full height door base', nums: 'w', h: 34.5, d: 24, draw: 'full', use: 'It is a base cabinet with a full height door and no top drawer.' },
  drawer:  { name: 'drawer base', nums: 'w', h: 34.5, d: 24, draw: 'drawer', use: 'It is a base cabinet with a stack of drawers in place of doors.' },
  sink:    { name: 'sink base', nums: 'w', h: 34.5, d: 24, draw: 'sink', use: 'It holds the sink. The top drawer front is false, so there is room for the bowl and the plumbing.' },
  blind:   { name: 'blind corner base', nums: 'w', h: 34.5, d: 24, draw: 'blind', use: 'It runs into a corner, and the next run of cabinets covers part of its front.' },
  susan:   { name: 'lazy susan corner base', nums: 'w', h: 34.5, d: null, draw: 'susan', corner: true, use: 'It fills a base corner and has shelves that turn. The number is the space it takes along each wall.' },
  diagBase:{ name: 'diagonal corner base', nums: 'w', h: 34.5, d: null, draw: 'diag', corner: true, use: 'It fills a base corner with an angled front. The number is the space it takes along each wall.' },
  trash:   { name: 'trash pull-out base', nums: 'w', h: 34.5, d: 24, draw: 'full', use: 'It is a base cabinet with a pull-out for one or two bins.' },
  mwBase:  { name: 'microwave base', nums: 'w', h: 34.5, d: 24, draw: 'mw', use: 'It is a base cabinet with an opening for a microwave or a microwave drawer.' },
  wall:    { name: 'wall cabinet', nums: 'wh', d: 12, draw: 'wall', use: 'It hangs above the counter.' },
  blindWall:{ name: 'blind corner wall cabinet', nums: 'wh', d: 12, draw: 'blindWall', use: 'It runs into a corner, and the next wall cabinet covers part of its front.' },
  diagWall:{ name: 'diagonal corner wall cabinet', nums: 'wh', d: null, draw: 'diag', corner: true, use: 'It fills a wall corner with an angled front. The first number is the space it takes along each wall.' },
  tall:    { name: 'tall pantry or utility cabinet', nums: 'wh', d: 24, draw: 'tall', use: 'It runs from the floor to the height of the wall cabinets.' },
  oven:    { name: 'tall oven cabinet', nums: 'wh', d: 24, draw: 'oven', use: 'It holds a built-in wall oven. Check the cutout size against the oven.' },
  linen:   { name: 'linen cabinet', nums: 'wh', d: 21, draw: 'tall', use: 'It is a tall bathroom cabinet.' },
  vanity:  { name: 'vanity cabinet', nums: 'v', h: 34.5, d: 21, draw: 'full', use: 'It is a bathroom base cabinet. Vanities are usually 21 inches deep. Heights vary, and 31½ and 34½ inches are both common.' },
  vanSink: { name: 'vanity sink base', nums: 'v', h: 34.5, d: 21, draw: 'sink', use: 'It is a bathroom base cabinet that holds the sink. Heights vary, and 31½ and 34½ inches are both common.' },
  vanDraw: { name: 'vanity drawer base', nums: 'v', h: 34.5, d: 21, draw: 'drawer', use: 'It is a bathroom base cabinet with a stack of drawers. Heights vary, and 31½ and 34½ inches are both common.' },
  filler:  { name: 'filler strip', nums: 'f', d: null, draw: 'board', use: 'It is a strip that closes the gap between a cabinet and a wall or an appliance. You cut it to fit.' },
  panel:   { name: 'end panel', nums: 'none', draw: null, use: 'It covers the exposed side of a cabinet. The numbers are usually its depth and height, but suppliers differ.' },
  crown:   { name: 'crown molding', nums: 'none', draw: null, use: 'It trims the top of the wall cabinets. A number is usually the length, often 8 feet.' },
  scribe:  { name: 'scribe molding', nums: 'none', draw: null, use: 'It is a thin strip that hides small gaps between a cabinet and an uneven wall. A number is usually the length.' },
  rail:    { name: 'light rail molding', nums: 'none', draw: null, use: 'It runs along the bottom of the wall cabinets and hides the lights. A number is usually the length.' },
  toe:     { name: 'toe kick', nums: 'none', draw: null, use: 'It is the finished strip that covers the recess at the floor. A number is usually the length.' },
};
const CODE_PREFIXES = {
  B: 'base', BC: 'base', BFD: 'full', BFH: 'full', FDB: 'full', FHB: 'full',
  DB: 'drawer', BD: 'drawer', '2DB': 'drawer', '3DB': 'drawer', '4DB': 'drawer', BDB: 'drawer',
  SB: 'sink', SBF: 'sink', FSB: 'sink', BBC: 'blind', BLB: 'blind', BB: 'blind', BCB: 'blind', CB: 'blind',
  LS: 'susan', LZ: 'susan', LSB: 'susan', BLS: 'susan', EZR: 'susan', EZ: 'susan', SUS: 'susan', DCB: 'diagBase', DC: 'diagBase',
  BWB: 'trash', TB: 'trash', TRB: 'trash', BTR: 'trash', MDB: 'mwBase', BMW: 'mwBase', MWB: 'mwBase',
  W: 'wall', WBC: 'blindWall', BLW: 'blindWall', WBL: 'blindWall', WDC: 'diagWall', DCW: 'diagWall', DW: 'diagWall',
  WP: 'tall', T: 'tall', TP: 'tall', U: 'tall', UC: 'tall', P: 'tall', PC: 'tall', PN: 'tall', OC: 'oven', OV: 'oven', LT: 'linen', LC: 'linen',
  V: 'vanity', VB: 'vanity', VSB: 'vanSink', VS: 'vanSink', SV: 'vanSink', VDB: 'vanDraw', VD: 'vanDraw',
  F: 'filler', FL: 'filler', WF: 'filler', BF: 'filler', TF: 'filler', UF: 'filler',
  FEP: 'panel', REP: 'panel', RP: 'panel', EP: 'panel', BEP: 'panel', WEP: 'panel', DWP: 'panel', DWR: 'panel', TEP: 'panel',
  CM: 'crown', CR: 'crown', SM: 'scribe', SCM: 'scribe', LR: 'rail', LRM: 'rail', TK: 'toe', TKC: 'toe',
};
const CODE_ENDINGS = { L: 'The L at the end usually means it is hinged on the left.', R: 'The R at the end usually means it is hinged on the right.', LR: 'The L/R at the end means the door can hinge on either side.',
  GD: 'The GD at the end usually means it is made for glass doors.', G: 'The G at the end usually means it is made for glass doors.', BD: 'The BD at the end usually means butt doors, with no post between them.', B: 'The B at the end usually means butt doors, with no post between them.',
  FH: 'The FH at the end usually means a full height door.', FHD: 'The FHD at the end usually means a full height door.', '2D': 'The 2D at the end usually means two drawers.', '3D': 'The 3D at the end usually means three drawers.', '4D': 'The 4D at the end usually means four drawers.' };
const CODE_WIDTHS = [6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 60, 72];

function decodeCabinet(raw) {
  const code = String(raw || '').toUpperCase().replace(/["”″]/g, '').trim(), s = code.replace(/(\d)\s*[X×*]\s*(?=\d)/g, '$1').replace(/[\s._/-]/g, '');
  if (!s) return null;
  const m = s.match(/^([2-4](?=DB))?([A-Z]+)(\d*)(\d?[A-Z]*)$/);
  const fail = why => ({ code, ok: false, why });
  if (!m) return fail('This does not look like a cabinet code. Most codes are letters followed by numbers, such as W3630.');
  let letters = (m[1] || '') + m[2], digits = m[3], ending = m[4];
  // "B183D": the 3 belongs to the drawers, not the size
  const dr = s.match(/^(DB|BD|B)(\d{1,2})([234])(D|DR|DWR)?$/);
  if (dr && (+dr[2] >= 9) && (dr[4] || dr[1] !== 'B')) { letters = dr[1]; digits = dr[2]; ending = dr[3] + 'D'; }
  let key = CODE_PREFIXES[letters];
  if (!key) return fail(`${letters} is not a prefix we know. It may be specific to one supplier, so check the supplier's spec sheet.`);
  if (key === 'base' && /^[234]D$/.test(ending)) key = 'drawer';
  if (key === 'base' && /^FHD?$/.test(ending)) key = 'full';
  const k = CODE_KINDS[key], out = { code, ok: true, key, letters, name: k.name, use: k.use, draw: k.draw, corner: !!k.corner, w: null, h: k.h || null, d: k.d || null, said: {}, note: CODE_ENDINGS[ending] || (ending ? `We do not recognize the ${ending} at the end. It is usually an option such as a hinge side or a door style.` : '') };
  const set = (f, v) => { out[f] = v === 34 || v === 35 ? 34.5 : v; out.said[f] = true; };
  if (k.nums === 'none') return out;
  if (!digits) return { ...out, partial: true };
  let rest = digits;
  if (k.nums === 'f') {
    // F3, F330, F696: one digit of width, then the height. WF330 is the same.
    if (/^0?\d$/.test(rest)) set('w', +rest);
    else if (/^0\d{3}$/.test(rest)) { set('w', +rest.slice(0, 2)); set('h', +rest.slice(2)); }
    else if (/^\d{3}$/.test(rest)) { set('w', +rest[0]); set('h', +rest.slice(1)); }
    else return fail('Fillers are usually written with a one-digit width, such as F3 or F330.');
    return out;
  }
  // An odd number of digits means the width has one digit: B9, W930, W93024
  const cut = rest.length % 2 ? 1 : 2;
  set('w', +rest.slice(0, cut)); rest = rest.slice(cut);
  const a = rest ? +rest.slice(0, 2) : null, b = rest.length > 2 ? +rest.slice(2, 4) : null;
  if (rest.length > 4) return fail('This code has more numbers than a size needs. Check it against the supplier\'s spec sheet.');
  if (a != null) {
    if (k.nums === 'v' && a <= 24) { set('d', a); if (b != null) set('h', b); }
    else if (k.nums === 'w' && a === 24 && b == null) set('d', a);
    else { set('h', a); if (b != null) set('d', b); }
  }
  if (out.w < 6 || out.w > 96 || (out.h != null && out.h < 10)) return fail('The numbers do not match a normal cabinet size. Check the code for a typo.');
  if (!CODE_WIDTHS.includes(out.w)) out.odd = true;
  return out;
}

const inch = v => (v === 34.5 ? '34½' : String(v)) + '"';
const aOrAn = s => (/(molding|toe kick)$/.test(s) ? '' : /^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
function cabinetSentence(c) {
  const bits = [];
  if (c.corner) { if (c.w) bits.push(`takes up ${inch(c.w)} along each wall`); if (c.h) bits.push(`is ${inch(c.h)} tall`); return `${c.code} is ${aOrAn(c.name)}${bits.length ? ' that ' + bits.join(' and ') : ''}.`; }
  if (c.w) bits.push(`${inch(c.w)} wide`); if (c.h) bits.push(`${inch(c.h)} tall`); if (c.d) bits.push(`${inch(c.d)} deep`);
  const list = bits.length > 2 ? bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1] : bits.join(' and ');
  return `${c.code} is ${aOrAn(c.name)}${list ? ', ' + list : ''}.`;
}
// One line of an order list: "2 B30", "B30 x2", "(3) W3030", "W3030 - qty 3"
function decodeLine(line) {
  let t = line.trim().toUpperCase(), qty = 1, m;
  if (!t) return null;
  if ((m = t.match(/^\(?(\d{1,3})\)?\s*(?:X|×|EA|PCS?|-)?[\s,;\t]+(?=[2-4]?[A-Z])/))) { qty = +m[1]; t = t.slice(m[0].length); }
  else if ((m = t.match(/[\s,;\t(]+(?:X|×|QTY:?|\()\s*(\d{1,3})\)?\s*$/)) || (m = t.match(/[\s,;\t]+(\d{1,3})\s*$/))) { qty = +m[1]; t = t.slice(0, m.index); }
  if (!/\d/.test(t)) { t = line.trim().toUpperCase(); qty = 1; }   // "B 30" is a code, not 30 of something
  t = t.replace(/[\s-]+$/, '');
  const c = decodeCabinet(t.split(/[,;\t]|\s{2,}|\s-\s/)[0]);
  return c && { qty, ...c };
}

// ── Drawing: the cabinet seen from the front and a little to the side ──
function drawCabinet(c) {
  const LINE = 'stroke="#0d223c" stroke-width="1.6" stroke-linejoin="round"', TXT = 'font-family="Figtree,sans-serif" font-weight="700" font-size="21" fill="#0d223c"';
  if (!c || !c.ok || !c.draw || !c.w) return '';
  const alt = cabinetSentence(c).replace(/"/g, ' inches').replace(/</g, '');
  const svg = (w, h, body) => `<svg viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" role="img" aria-label="Drawing. ${alt}">${body}</svg>`;
  if (c.draw === 'susan' || c.draw === 'diag') {            // corner cabinets, seen from above
    const S = 260, o = 60, dep = c.key === 'diagWall' ? 12 : 24, f = Math.min(0.8, dep / c.w) * S;
    const p = c.draw === 'susan' ? `M${o} ${o}H${o + S}V${o + f}H${o + f}V${o + S}H${o}Z` : `M${o} ${o}H${o + S}V${o + f}L${o + f} ${o + S}H${o}Z`;
    return svg(S + o * 2, S + o * 2 + 20, `<path d="M${o - 14} ${o + S + 14}V${o - 14}H${o + S + 14}" fill="none" stroke="#94a3b8" stroke-width="8"/><path d="${p}" fill="#fff" ${LINE}/>`
      + (c.draw === 'susan' ? `<circle cx="${o + f * 0.62}" cy="${o + f * 0.62}" r="${f * 0.5}" fill="#d9f0fd" ${LINE}/>` : '')
      + `<text x="${o + S / 2}" y="${o - 26}" text-anchor="middle" ${TXT}>${inch(c.w)}</text><text x="${o - 26}" y="${o + S / 2}" text-anchor="middle" transform="rotate(-90 ${o - 26} ${o + S / 2})" ${TXT}>${inch(c.w)}</text>`
      + `<text x="${o + S / 2}" y="${o * 2 + S}" text-anchor="middle" ${TXT}>Seen from above</text>`);
  }
  const h = c.h || (['tall', 'oven'].includes(c.draw) ? 84 : 30), d = c.d || 0.75, k = 300 / Math.max(h, c.w * 0.85, 30);
  const W = c.w * k, H = h * k, dx = d * k * 0.42, dy = d * k * 0.3, x = 56, y = 24 + dy, toe = ['wall', 'blindWall', 'board'].includes(c.draw) ? 0 : 4 * k;
  let g = `<path d="M${x} ${y}l${dx} ${-dy}h${W}l${-dx} ${dy}z" fill="#f8fafc" ${LINE}/><path d="M${x + W} ${y}l${dx} ${-dy}v${H - (toe ? toe : 0)}l${-dx} ${dy}z" fill="#d9e2ec" ${LINE}/><rect x="${x}" y="${y}" width="${W}" height="${H - toe}" fill="#ffffff" ${LINE}/>`;
  if (toe) g += `<path d="M${x + 1} ${y + H - toe}h${W - 2}v${toe}h${-(W - 2)}z" fill="#475569"/><path d="M${x + W - 1} ${y + H - toe}l${dx} ${-dy}v${toe}l${-dx} ${dy}z" fill="#334155"/>`;
  const gap = 0.75 * k, front = (fx, fy, fw, fh, pull) => {   // one shaker front, with its pull
    const r = Math.min(2.25 * k, fw * 0.22, fh * 0.28);
    return `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="#fff" ${LINE}/><rect x="${fx + r}" y="${fy + r}" width="${fw - 2 * r}" height="${fh - 2 * r}" fill="#f0f9fe" stroke="#64748b" stroke-width="1"/>`
      + (pull === 'h' ? `<path d="M${fx + fw / 2 - Math.min(10, fw / 5)} ${fy + fh / 2}h${Math.min(20, fw / 2.5)}" stroke="#0d223c" stroke-width="3.5" stroke-linecap="round"/>`
        : pull ? `<path d="M${pull.x} ${pull.y}v18" stroke="#0d223c" stroke-width="3.5" stroke-linecap="round"/>` : '');
  };
  const doors = (fx, fy, fw, fh, low) => {                    // one door up to 21", two from 24"
    const two = fw / k > 22, one = two ? (fw - gap / 2) / 2 : fw, py = low ? fy + fh - 34 : fy + 14, e = Math.min(1.1 * k, one * 0.11);
    return two ? front(fx, fy, one, fh, { x: fx + one - e, y: py }) + front(fx + one + gap / 2, fy, one, fh, { x: fx + one + gap / 2 + e, y: py }) : front(fx, fy, fw, fh, { x: fx + fw - e, y: py });
  };
  const ix = x + gap, iw = W - 2 * gap, iy = y + gap, ih = H - toe - 2 * gap, dr = 6 * k;
  if (c.draw === 'base') g += front(ix, iy, iw, dr, 'h') + doors(ix, iy + dr + gap, iw, ih - dr - gap);
  else if (c.draw === 'sink') g += front(ix, iy, iw, dr) + doors(ix, iy + dr + gap, iw, ih - dr - gap);
  else if (c.draw === 'full') g += doors(ix, iy, iw, ih);
  else if (c.draw === 'drawer') { const n = +(/^([24])DB/.exec(c.letters) || /([24])D[A-Z]*$/.exec(c.code) || [])[1] || 3;
    if (n === 2) { const f = (ih - gap) / 2; g += front(ix, iy, iw, f, 'h') + front(ix, iy + f + gap, iw, f, 'h'); }
    else { const f = (ih - dr - gap * (n - 1)) / (n - 1); g += front(ix, iy, iw, dr, 'h'); for (let i = 0; i < n - 1; i++) g += front(ix, iy + dr + gap + i * (f + gap), iw, f, 'h'); } }
  else if (c.draw === 'mw') g += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih * 0.55}" fill="#cbd5e1" ${LINE}/>` + front(ix, iy + ih * 0.55 + gap, iw, ih * 0.45 - gap, 'h');
  else if (c.draw === 'wall') g += doors(ix, iy, iw, ih, true);
  else if (c.draw === 'blind' || c.draw === 'blindWall') { const up = c.draw === 'blindWall', b = Math.min(W * 0.55, (up ? 13 : 25) * k), rw = W - b - gap;
    g += `<rect x="${x}" y="${y}" width="${b}" height="${H - toe}" fill="#e2e8f0" ${LINE}/>` + (up ? doors(x + b + gap / 2, iy, rw, ih, true) : front(x + b + gap / 2, iy, rw, dr, 'h') + doors(x + b + gap / 2, iy + dr + gap, rw, ih - dr - gap)); }
  else if (c.draw === 'tall') { const lo = Math.min(ih * 0.62, 54 * k); g += doors(ix, iy, iw, ih - lo - gap, true) + doors(ix, iy + ih - lo, iw, lo); }
  else if (c.draw === 'oven' && h < 72) g += doors(ix, iy, iw, ih);
  else if (c.draw === 'oven') { const top = Math.max(12 * k, ih - 58 * k); g += doors(ix, iy, iw, top, true) + `<rect x="${ix}" y="${iy + top + gap}" width="${iw}" height="${29 * k}" fill="#cbd5e1" ${LINE}/>` + doors(ix, iy + top + 29 * k + 2 * gap, iw, ih - top - 29 * k - 2 * gap); }
  const by = y + H + 30, unsure = !c.h ? ' (height not in the code)' : '';
  g += `<text x="${x + W / 2}" y="${by}" text-anchor="middle" ${TXT}>${inch(c.w)} wide</text>`;
  if (c.h) g += `<text x="${x - 16}" y="${y + H / 2}" text-anchor="middle" transform="rotate(-90 ${x - 16} ${y + H / 2})" ${TXT}>${inch(c.h)} tall</text>`;
  if (c.d) g += `<text x="${x + W + dx + 8}" y="${y - dy / 2 + 14}" ${TXT}>${inch(c.d)} deep</text>`;
  const right = x + W + dx + (c.d ? 118 : 34);
  return svg(Math.max(right, 220), by + 14, `<title>${alt}${unsure}</title>${g}`);
}

if (typeof document !== 'undefined' && document.getElementById('code')) (function () {
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  let used = false; const count = () => { if (!used) { used = true; toolEvent('tool_used', 'code_decoder'); } };
  function show() {
    const c = decodeCabinet($('code').value), a = $('answer'), dr = $('drawing');
    if (!c) { a.innerHTML = '<h2>Type a code to begin.</h2><p>For example, W3630 or SB36.</p>'; dr.innerHTML = '<p>Your cabinet is drawn here.</p>'; return; }
    if (!c.ok) { a.innerHTML = `<h2>We could not read ${esc(c.code)}.</h2><p>${esc(c.why)}</p>`; dr.innerHTML = '<p>There is nothing to draw for this code.</p>'; return; }
    const std = ['h', 'd'].filter(f => c[f] && !c.said[f]).map(f => ({ h: 'height', d: 'depth' }[f]));
    a.innerHTML = `<h2>${esc(cabinetSentence(c))}</h2><p>${esc(c.use)}</p>`
      + (c.partial ? '<p>Add the numbers to see its size.</p>' : '')
      + (std.length && !c.partial ? `<p>The ${std.join(' and ')} ${std.length > 1 ? 'are' : 'is'} not in the code, so we show the usual size.</p>` : '')
      + (c.key === 'wall' && !c.said.h && c.said.w ? '<p>The height is missing. Wall cabinet codes normally have it after the width, as in W3630.</p>' : '')
      + (c.odd ? `<p>${esc(inch(c.w))} is not a common stock width, so check it with your supplier.</p>` : '')
      + (c.note ? `<p>${esc(c.note)}</p>` : '');
    dr.innerHTML = drawCabinet(c) || `<p>${c.draw ? 'Add the numbers to see it drawn.' : 'There is no drawing for this part.'}</p>`;
  }
  const pick = v => { $('code').value = v; show(); count(); };
  $('code').addEventListener('input', () => { show(); count(); });
  document.addEventListener('click', e => { const b = e.target.closest('button[data-code]'); if (!b) return; pick(b.dataset.code); if (b.closest('table')) $('code').scrollIntoView({ block: 'center' }); });

  let list = [];
  function showList() {
    list = $('list').value.split(/\n/).slice(0, 500).map(decodeLine).filter(Boolean);
    const good = list.filter(c => c.ok), bad = list.length - good.length, qty = l => l.reduce((n, c) => n + c.qty, 0);
    $('list-out').hidden = !list.length; if (!list.length) return;
    const cabs = good.filter(c => !['filler', 'panel', 'crown', 'scribe', 'rail', 'toe'].includes(c.key));
    $('list-sum').textContent = `That is ${qty(cabs)} cabinet${qty(cabs) === 1 ? '' : 's'}${qty(good) > qty(cabs) ? ` and ${qty(good) - qty(cabs)} other part${qty(good) - qty(cabs) === 1 ? '' : 's'}` : ''}.${bad ? ` We could not read ${bad} line${bad === 1 ? '' : 's'}.` : ''}`;
    $('list-rows').innerHTML = list.map(c => `<tr><td>${c.qty}</td><td>${esc(c.code)}</td><td>${c.ok ? esc(c.name[0].toUpperCase() + c.name.slice(1)) : esc(c.why)}</td><td>${c.w ? esc(inch(c.w)) : ''}</td><td>${c.ok && c.h ? esc(inch(c.h)) : ''}</td><td>${c.ok && c.d ? esc(inch(c.d)) : ''}</td></tr>`).join('');
  }
  $('list').addEventListener('input', () => { showList(); count(); });
  $('list-example').addEventListener('click', () => { $('list').value = '2 B30\nSB36\nDB18\n3 W3030\nW362424\nWP1884\nLS36\nF330'; showList(); count(); });
  $('list-csv').addEventListener('click', () => {
    // A cell that starts with = + - @ could run as a formula in a spreadsheet
    const cell = v => { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const csv = [['Qty', 'Code', 'Cabinet', 'Width', 'Height', 'Depth'], ...list.map(c => [c.qty, c.code, c.ok ? c.name : 'Not recognized', c.w, c.ok ? c.h : '', c.ok ? c.d : ''])].map(r => r.map(cell).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'cabinet-list.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  const q = new URLSearchParams(location.search).get('code');
  if (q) $('code').value = q.slice(0, 20);
  show();
})();
if (typeof module !== 'undefined') module.exports = { decodeCabinet, decodeLine, cabinetSentence, drawCabinet, CODE_PREFIXES, CODE_KINDS };
