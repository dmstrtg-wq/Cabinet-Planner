// My Cabinet Planner — js/orderlist.js
// Order-ready list (Build Plan 5.7): every cabinet, panel and filler with SKU, size, door
// style/finish, hinge side, room and quantity — as a CSV to paste into a supplier order
// form, or a printable list. Appliances aren't ordered from the cabinet supplier, so
// they're left out. Style names/codes come only from the account's own styles
// (getStyles), never a built-in supplier catalog.
// Loaded by app.html as a classic script (shared global scope). Load order matters —
// see the <script> list at the bottom of app.html.

// ════════════════════════════
// HINGE SIDE
// ════════════════════════════
// Only single-door boxes need a hinge side on the order; doubles, drawers, lazy susans,
// fillers and panels don't.
function needsHinge(cab) {
  const w = cab.width;
  if (['base', 'baseFullDoor', 'wall', 'vanity', 'mediaBase'].includes(cab.type)) return w <= 21;
  if (cab.type === 'tall' || cab.type === 'linenTall') return w <= 18;
  return cab.type === 'cornerBase' || cab.type === 'diagWall';
}
const HINGE_LABEL = { L: 'Left', R: 'Right' };

// ════════════════════════════
// BUILDING THE LIST
// ════════════════════════════
const _num = v => String(Math.round(v * 10000) / 10000);         // 1.375, 34.5, 36
const _whole = v => fmtFrac(v).replace('"', '').replace(' ', '-');  // 1-3/8 for codes
// The supplier's own item code, when a price-list import (5.8) saved one for this exact
// type + size + finish (fillers: the stock piece); otherwise our generic code below.
function supplierSku(cab, styleCode) {
  const map = companyProfile.supplier_skus;
  if (!map || !styleCode) return null;
  let type = cab.type, sizeKey;
  if (isFiller(cab.type)) { const st = fillerPriceParts(cab.width).stock; type = 'filler' + st; sizeKey = `${st}`; }
  else if (anyWidthRange(cab.type)) sizeKey = `${stockWidth(cab)}`;            // blind corner: the stock size it's cut from
  else sizeKey = PRICE_BY_HEIGHT.includes(cab.type) ? `${cab.width}x${cab.height}` : `${cab.width}`;
  const byType = map[type] || {};
  return (byType[sizeKey] && byType[sizeKey][styleCode]) || (byType[`${cab.width}`] && byType[`${cab.width}`][styleCode]) || null;
}
function orderSku(cab, styleCode) {
  const own = supplierSku(cab, styleCode);
  if (own) return own;
  const cat = CATALOG[cab.type];
  if (isFiller(cab.type)) return 'FL' + fillerPriceParts(cab.width).stock;
  if (cab.type === 'fridgePanel') return 'FEP' + _whole(cab.height);
  if (cab.type === 'basePanel') return 'BEP' + _whole(cab.depth || 24);                                  // BEP24
  if (cab.type === 'wallPanel') return 'WEP' + _whole(cab.depth || 12) + _whole(cab.height);            // WEP1230
  if (cat.heights.length > 1) return cat.abbr + _whole(cab.width) + _whole(cab.height);   // W3030, WP1884
  return cat.abbr + _whole(stockWidth(cab));                                                // B36, SB33 (a 42 1/2" blind corner → CB45)
}
function orderStyle(p, cab) {
  const code = cab.styleOverride || p.style;
  const s = getStyles().find(x => x.code === code);
  return { code: code || '', name: s ? s.name : (code || '') };
}
// → [{ room, rows:[{ qty, sku, desc, w, h, d, styleName, styleCode, hinge, items, notes }] }]
function buildOrderList(p) {
  return p.rooms.map(r => {
    const groups = new Map();
    quoteCabinets(r).slice().sort((a, b) => (a.itemNum || 0) - (b.itemNum || 0)).forEach(cab => {   // incl. bump-out casing filler (7.1)
      if (!CATALOG[cab.type]) return;
      const st = orderStyle(p, cab);
      const filler = isFiller(cab.type);
      const fp = filler ? fillerPriceParts(cab.width) : null;
      const hinge = needsHinge(cab) ? (HINGE_LABEL[cab.hinge] || 'SPECIFY') : '';
      const desc = filler
        ? `Filler, ${fp.stock}" stock — rip to ${fmtFrac(cab.width)} × ${fmtFrac(cab.height)}` + (cab._casingFor ? ' (bump-out casing)' : '') + (cab._angleFor ? ', tapered for an angled corner' : '') + (floorLook(cab) ? ', ' + floorLookText(cab) : '')
        : CATALOG[cab.type].label + (cab.glassDoors ? ', glass doors' : '') + (cab.trash ? `, trash pull-out (${cab.trash === 'double' ? 'trash + recycle' : 'single'})` : '')
          + (cab.wallOffset ? `, set out ${fmtFrac(cab.wallOffset)} from wall` : '') + (floorLook(cab) ? ', ' + floorLookText(cab) : '');
      const key = [orderSku(cab, st.code), st.code, hinge, cab.glassDoors ? 'G' : '', filler ? cab.width + 'x' + cab.height : '', cab.trash || '', cab.wallOffset || '', floorLook(cab) || ''].join('|');
      if (!groups.has(key)) groups.set(key, {
        qty: 0, sku: orderSku(cab, st.code), desc,
        w: filler ? fp.stock : cab.width, h: cab.height, d: cab.depth || CATALOG[cab.type].depth,
        styleName: st.name, styleCode: st.code, hinge, items: [], notes: [],
      });
      const g = groups.get(key);
      g.qty += filler ? fp.count : 1;          // fillers: order the stock pieces it takes
      if (cab.itemNum) g.items.push(cab.itemNum);
      if (cab.note) g.notes.push(cab.note);
    });
    return { room: r.name, rows: [...groups.values()] };
  }).filter(x => x.rows.length).concat(woodHoodOrderGroup(p), crownRiserOrderGroup(p), hardwareOrderGroup(p));
}
// Wood range hoods: ordered from the cabinet line in the project's finish
function woodHoodOrderGroup(p) {
  const style = orderStyle(p, {}), groups = new Map();
  (p.rooms || []).forEach(r => (r.appliances || []).filter(isWoodHood).forEach(a => {
    const st = woodHoodStyle(a), c = woodHoodAsCab(a);
    const sku = supplierSku(c, style.code) || st.code + _whole(a.width) + (st.heights.length > 1 ? _whole(c.height) : '');
    if (!groups.has(sku)) groups.set(sku, { qty: 0, sku, desc: `Wood range hood, ${st.label.toLowerCase()} (blower insert ordered separately)`,
      w: a.width, h: c.height, d: a.depth || st.depth, styleName: style.name, styleCode: style.code, hinge: '', items: [], notes: [] });
    groups.get(sku).qty++;
  }));
  return groups.size ? [{ room: 'Wood range hoods', rows: [...groups.values()] }] : [];
}
// Crown and risers: the feet on the quote, as 8 ft pieces
function crownRiserOrderGroup(p) {
  const lines = typeof crownRiserLines === 'function' ? crownRiserLines(p) : [];
  if (!lines.length) return [];
  const style = orderStyle(p, {});
  const own = (kind, key) => { const m = (companyProfile.supplier_skus || {})[kind] || {}; return (m[key] && m[key][style.code]) || null; };
  return [{ room: 'Crown & risers', rows: lines.map(l => ({ qty: Math.ceil(l.feet / 8 - 1e-6),
    sku: l.kind === 'crownMolding' ? (own('crownMolding', '96') || 'CM8') : (own('riser', `96x${l.h}`) || 'RISER' + _whole(l.h)),
    desc: `${l.label}, ${l.feet} ft in 8 ft pieces`, w: '', h: '', d: '',
    styleName: style.name, styleCode: style.code, hinge: '', items: [], notes: [] })) }];
}
// Hardware & accessories (7.2) as their own section, with the quantities on the quote
function hardwareOrderGroup(p) {
  const lines = typeof hardwareQuoteLines === 'function' ? hardwareQuoteLines(p) : [];
  if (!lines.length) return [];
  return [{ room: 'Hardware & accessories', rows: lines.map(l => ({ qty: l.qty, sku: 'HW', desc: l.label, w: '', h: '', d: '',
    styleName: '', styleCode: '', hinge: '', items: [], notes: [] })) }];
}

// ════════════════════════════
// OUTPUT
// ════════════════════════════
function orderGate() {
  if (!demoGate('order')) return false;
  if (!canAccess('silver')) { showTierUpgradePrompt('silver', 'Order List export'); return false; }
  return true;
}
function _orderFileName(p, ext) { return `${(p.customer || 'project').replace(/[^\w\-]+/g, '_')}_order_list.${ext}`; }
function orderMissingHinges(list) { return list.reduce((n, g) => n + g.rows.filter(r => r.hinge === 'SPECIFY').reduce((m, r) => m + r.qty, 0), 0); }

function downloadOrderCSV() {
  if (!orderGate()) return;
  const p = activeProj(); if (!p) return;
  const list = buildOrderList(p);
  if (!list.length) { alert('There are no cabinets on this project yet.'); return; }
  const cell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const rows = [['Room', 'Qty', 'SKU', 'Description', 'Width (in)', 'Height (in)', 'Depth (in)', 'Door Style / Finish', 'Finish Code', 'Hinge', 'Item #s', 'Notes']];
  list.forEach(g => g.rows.forEach(r => rows.push([g.room, r.qty, r.sku, r.desc, ...[r.w, r.h, r.d].map(v => v === '' ? '' : _num(v)),   // (hardware rows have no size)
      r.styleName, r.styleCode, r.hinge, r.items.join(' '), r.notes.join('; ')])));
  materialOrderRows(p).forEach(m => rows.push(['Materials (estimate)', m.qty, '', `${m.label}, ${m.unit}: ${m.desc}`, '', '', '', '', '', '', '', m.rooms]));   // materials.js
  const csv = '﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n');   // BOM so Excel reads the inch marks right
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = _orderFileName(p, 'csv');
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  const missing = orderMissingHinges(list);
  if (missing) alert(`Downloaded. Heads up: ${missing} single-door cabinet${missing === 1 ? ' has' : 's have'} no hinge side set — marked SPECIFY. Double-click a cabinet to set Left/Right.`);
}

function printOrderList() {
  if (!orderGate()) return;
  const p = activeProj(); if (!p) return;
  const list = buildOrderList(p);
  if (!list.length) { alert('There are no cabinets on this project yet.'); return; }
  const company = companyProfile.company_name || p.company || '';
  const missing = orderMissingHinges(list);
  const total = list.reduce((n, g) => n + g.rows.reduce((m, r) => m + r.qty, 0), 0);
  const body = list.map(g => `
    <h2>${escHtml(g.room)}</h2>
    <table><thead><tr><th>Qty</th><th>SKU</th><th>Description</th><th>W × H × D</th><th>Door style / finish</th><th>Hinge</th><th>Item #</th><th>Notes</th></tr></thead><tbody>
    ${g.rows.map(r => `<tr><td class="c">${r.qty}</td><td class="sku">${escHtml(r.sku)}</td><td>${escHtml(r.desc)}</td>
      <td>${r.w === '' ? '—' : `${fmtFrac(r.w)} × ${fmtFrac(r.h)} × ${fmtFrac(r.d)}`}</td><td>${escHtml(r.styleName)}${r.styleCode ? ` <span class="code">(${escHtml(r.styleCode)})</span>` : ''}</td>
      <td class="${r.hinge === 'SPECIFY' ? 'warn' : ''}">${escHtml(r.hinge || '—')}</td><td>${r.items.join(', ')}</td><td>${escHtml(r.notes.join('; '))}</td></tr>`).join('')}
    </tbody></table>`).join('');
  const mats = materialOrderRows(p);   // flooring and tile (materials.js)
  const matBody = mats.length ? `<h2>Materials (estimate)</h2><table><thead><tr><th>Order</th><th>Material</th><th>How it was figured</th><th>By room</th></tr></thead><tbody>
    ${mats.map(m => `<tr><td class="sku">${m.qty} ${m.unit}</td><td>${escHtml(m.label)}</td><td>${escHtml(m.desc)}</td><td>${escHtml(m.rooms)}</td></tr>`).join('')}
    </tbody></table><p class="meta">Material quantities are estimates from the plan. Confirm them with a field measure before you buy.</p>` : '';
  const win = window.open('', '_blank', 'width=1000,height=750');
  win.document.write(`<!DOCTYPE html><html><head><title>Order List — ${escHtml(p.customer || '')}</title><link href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet"><style>
    body{font-family:Figtree,Arial,sans-serif;color:#0d223c;margin:28px;font-size:12px}
    .top{display:flex;align-items:baseline;gap:4px 16px;flex-wrap:wrap;margin-bottom:14px} h1{font-size:24px;margin:0} .meta{color:#475569}
    h2{font-size:14px;margin:18px 0 6px;border-bottom:2px solid #1a6690;padding-bottom:3px}
    table{width:100%;border-collapse:collapse} th,td{border-bottom:1px solid #e2e8f0;padding:5px 6px;text-align:left;vertical-align:top}
    th{background:#f1f5f9;font-size:11px}
    .c{text-align:center;font-weight:700} .sku{font-weight:700;white-space:nowrap} .code{color:#64748b}
    .warn{color:#b91c1c;font-weight:700} .note{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:8px 10px;border-radius:6px;margin-bottom:10px}
    @media print{body{margin:12mm}}
  </style></head><body>
    <div class="top"><h1>Order List</h1>
    <div class="meta">${escHtml(company)}${company ? ' · ' : ''}${escHtml(p.customer || '')}${p.address ? ' · ' + escHtml(p.address) : ''} · ${new Date().toLocaleDateString()} · ${total} piece${total === 1 ? '' : 's'}</div></div>
    ${missing ? `<div class="note">${missing} single-door cabinet${missing === 1 ? '' : 's'} marked <b>SPECIFY</b> — set the hinge side before ordering.</div>` : ''}
    ${body}
    ${matBody}
    <p class="meta" style="margin-top:16px">Fillers are listed as the stock pieces to order, with the size to rip them to. Appliances are not included.</p>
  </body></html>`);
  win.document.close();
  setTimeout(() => { try { win.focus(); win.print(); } catch (e) {} }, 300);
}

function toggleOrderMenu(btn) {
  const m = btn.parentElement.querySelector('.order-menu');
  m.classList.toggle('hidden');
}
document.addEventListener('mousedown', e => {
  if (!e.target.closest('.order-wrap')) document.querySelectorAll('.order-menu').forEach(m => m.classList.add('hidden'));
});
