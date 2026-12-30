// My Cabinet Planner — js/materials.js
// Flooring and backsplash square footage for material buys (Dan, 2026-12-29).
//   • Backsplash: the same pieces the 3D view and elevations draw (wallBacksplash, counters.js),
//     including the wall behind a range and both walls of a corner.
//   • Flooring: the room's real outline, minus whatever stands on the floor ("around the cabinets",
//     the default) or the whole room. Flooring runs under the range, fridge, dishwasher and
//     beverage cooler, and up to the toe kicks.
// Internal only: the side panel and the order list. Never on the customer's quote, PDF or share link.
// Settings live on the project (p.materials). No prices yet.
// Loaded by app.html as a classic script (shared global scope).

const MATERIAL_DEFAULTS = { floorMode: 'around', floorWaste: 10, floorBox: null, tileWaste: 10, tileBox: null };
function projectMaterials(p) { return { ...MATERIAL_DEFAULTS, ...((p && p.materials) || {}) }; }

// ════════════════════════════
// FLOOR AREA
// ════════════════════════════
// Outlines (room inches) of what the flooring stops at. Appliances you slide out aren't here.
const FLOOR_STOPPING_FIXTURES = ['tub', 'shower'];
function floorObstacles(r) {
  const holes = [];
  r.cabinets.forEach(c => {
    if (!CATALOG[c.type] || isIslandWall(c.wall) || itemVerticalRange(c)[0] > 1) return;       // uppers, floating pieces
    const toe = isEndPanel(c.type) || toTheFloor(c) ? 0 : TOE_RECESS;                        // flooring runs in to the toe kick
    const ci = cornerInfo(r, c);
    if (ci) { const L = Math.max(1, ci.leg - toe); holes.push(shapePts(cornerBox(ci, 0, ci.S, 0, L)), shapePts(cornerBox(ci, 0, L, 0, ci.S))); return; }
    const f = wallFrame(r, c.wall); if (!f) return;
    const a = c.offset || 0, out = (c.wallOffset || 0) + itemDepth(c) - toe;                   // a bumped-out cabinet: nothing behind it
    if (out > 0) holes.push(frameQuad(f, a, a + c.width, 0, out));
  });
  (r.appliances || []).forEach(a => {
    if (!FLOOR_STOPPING_FIXTURES.includes(a.type)) return;
    const s = itemRect(r, a); if (s) holes.push(shapePts(s));
  });
  const under = [];
  (r.islands || []).forEach(isl => {
    const on = islandItems(r, isl), t = sd => on.some(i => CATALOG[i.type] && i.wall === islandWallId(isl, sd) && !toTheFloor(i)) ? TOE_RECESS : 0;
    const x0 = isl.x + t('w'), x1 = isl.x + isl.width - t('e'), y0 = isl.y + t('n'), y1 = isl.y + isl.depth - t('s');
    if (x1 > x0 && y1 > y0) holes.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(q => islandToRoom(isl, q[0], q[1])));
    on.filter(i => APPLIANCES[i.type] && !APPLIANCES[i.type].wallMount && itemVerticalRange(i)[0] < 1)   // a dishwasher in the island
      .forEach(i => { const s = itemRect(r, i); if (s) under.push(shapePts(s)); });
  });
  return { holes, under };
}
// Where a horizontal line at y crosses a polygon → [[x0, x1], …]
function _rowSpans(pts, y) {
  const xs = [];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] > y) !== (q[1] > y)) xs.push(p[0] + (y - p[1]) * (q[0] - p[0]) / (q[1] - p[1])); });
  xs.sort((a, b) => a - b);
  const out = []; for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i], xs[i + 1]]);
  return out;
}
// Square inches of `room` not covered by `holes` (overlapping holes count once); `under` is added back
function _openArea(room, holes, under) {
  const ys = room.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const rows = Math.max(1, Math.round((y1 - y0) / 0.5)), h = (y1 - y0) / rows;
  const inside = (spans, x) => spans.some(s => x > s[0] && x < s[1]);
  let area = 0;
  for (let k = 0; k < rows; k++) {
    const y = y0 + (k + 0.5) * h;
    const R = _rowSpans(room, y), H = holes.flatMap(p => _rowSpans(p, y)), U = under.flatMap(p => _rowSpans(p, y));
    const xs = [...R, ...H, ...U].flat().sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i++) {
      const m = (xs[i] + xs[i + 1]) / 2;
      if (inside(R, m) && (!inside(H, m) || inside(U, m))) area += (xs[i + 1] - xs[i]) * h;
    }
  }
  return area;
}
function roomFloorSqFt(r, mode) {
  const pts = roomPolygonPts(r); if (!pts || pts.length < 3) return 0;
  if (mode === 'whole') return polygonArea(pts) / 144;
  const { holes, under } = floorObstacles(r);
  return _openArea(pts, holes, under) / 144;
}
function roomBacksplashSqFt(r, p) {
  return roomBacksplash(r, p).reduce((t, pc) => t + (pc.b - pc.a) * (pc.y1 - pc.y0), 0) / 144;
}

// ════════════════════════════
// TOTALS
// ════════════════════════════
const _sf1 = v => Math.round(v * 10) / 10;
// → [{ key, label, sqFt, waste, withWaste, box, boxes, rooms: [{ name, sqFt }] }]
// waste/boxes are left out (null) for a painted wall and for a 4" strip of countertop material
function materialLines(p) {
  if (!p || !Array.isArray(p.rooms)) return [];
  const m = projectMaterials(p), bk = backsplashKind(projectCounter(p)), out = [];
  const line = (key, label, areaOf, waste, box) => {
    const rooms = p.rooms.map(r => ({ name: r.name, sqFt: areaOf(r) })).filter(x => x.sqFt > 0.05);
    const sqFt = rooms.reduce((t, x) => t + x.sqFt, 0);
    if (!rooms.length) return;
    const withWaste = waste == null ? null : sqFt * (1 + waste / 100);
    out.push({ key, label, sqFt, waste, withWaste, box: box || null, boxes: withWaste != null && box > 0 ? Math.ceil(withWaste / box - 1e-6) : null, rooms });
  };
  const floor = projectScene(p).floor;
  line('floor', floor !== 'plain' && FLOOR_FINISHES[floor] ? `Flooring (${floor === 'lvp' ? 'LVP' : FLOOR_FINISHES[floor].toLowerCase()})` : 'Flooring', r => roomFloorSqFt(r, m.floorMode), m.floorWaste, m.floorBox);
  if (bk === 'subway') line('tile', 'Backsplash tile', r => roomBacksplashSqFt(r, p), m.tileWaste, m.tileBox);
  else if (bk === 'painted') line('paint', 'Painted backsplash', r => roomBacksplashSqFt(r, p), null, null);
  else if (bk === '4in') line('strip', '4" backsplash', r => roomBacksplashSqFt(r, p), null, null);
  return out;
}

// On the order list: only what's been chosen (a floor finish other than Plain; subway tile)
function materialOrderRows(p) {
  const m = projectMaterials(p);
  return materialLines(p).filter(l => l.key === 'tile' || (l.key === 'floor' && projectScene(p).floor !== 'plain')).map(l => ({
    qty: l.boxes != null ? l.boxes : Math.ceil(l.withWaste - 1e-6), unit: l.boxes != null ? (l.boxes === 1 ? 'box' : 'boxes') : 'sq ft', label: l.label,
    desc: `${_sf1(l.sqFt)} sq ft measured + ${l.waste}% waste = ${_sf1(l.withWaste)} sq ft` + (l.boxes != null ? `, ${l.box} sq ft per box` : '')
      + (l.key === 'floor' ? (m.floorMode === 'whole' ? ', whole room' : ', around the cabinets') : ''),
    rooms: l.rooms.map(x => `${x.name}: ${_sf1(x.sqFt)} sq ft`).join('; '),
  }));
}

// ════════════════════════════
// PANEL
// ════════════════════════════
function setMaterial(key, value) {
  const p = activeProj(); if (!p) return;
  if (key === 'floorMode') value = value === 'whole' ? 'whole' : 'around';
  else {
    const n = parseFloat(value), waste = key.endsWith('Waste');
    if (waste) value = Number.isFinite(n) ? Math.max(0, Math.min(50, n)) : MATERIAL_DEFAULTS[key];
    else value = n > 0 ? n : null;
  }
  p.materials = { ...projectMaterials(p), [key]: value };
  persist(); syncMaterialsPanel();
}
function syncMaterialsPanel() {
  const el = document.getElementById('mat-lines'), p = activeProj(); if (!el || !p) return;
  const m = projectMaterials(p), lines = materialLines(p);
  const set = (id, v) => { const i = document.getElementById(id); if (i) i.value = v == null ? '' : v; };
  set('mat-floor-mode', m.floorMode); set('mat-floor-waste', m.floorWaste); set('mat-floor-box', m.floorBox); set('mat-tile-waste', m.tileWaste); set('mat-tile-box', m.tileBox);
  const tileRow = document.getElementById('mat-tile-row'); if (tileRow) tileRow.style.display = lines.some(l => l.key === 'tile') ? '' : 'none';
  el.innerHTML = lines.map(l => `<div class="mat-line"><div class="mat-head"><span>${escHtml(l.label)}</span><b>${_sf1(l.sqFt)} sq ft</b></div>`
    + (l.withWaste != null ? `<div class="mat-buy">With ${l.waste}% waste: <b>${_sf1(l.withWaste)} sq ft</b>${l.boxes != null ? ` = <b>${l.boxes} box${l.boxes === 1 ? '' : 'es'}</b>` : ''}</div>` : '')
    + (l.rooms.length > 1 ? `<div class="mat-rooms">${l.rooms.map(x => `${escHtml(x.name)}: ${_sf1(x.sqFt)}`).join(' · ')}</div>` : '') + '</div>').join('')
    + (backsplashKind(projectCounter(p)) === 'none' ? '<div class="form-hint">Choose a backsplash on the Finishes tab to measure it.</div>' : '');
}
