// My Cabinet Planner — js/palette.js
// Searchable catalog palette: drag a cabinet or appliance onto a wall in the floor plan
// or elevation (snaps to wall ends and neighbours, ghost preview, invalid spots in red),
// or click a tile to add it to the end of the active wall's run. Build Plan task 2.2.
// Also home of placementIssue(), the one "can this go here?" check.
// Loaded by app.html as a classic script (shared global scope). Load order matters —
// see the <script> list at the bottom of app.html.

// ════════════════════════════
// PLACEMENT RULES
// ════════════════════════════
// Returns null if the item can sit where it is, or a short reason it can't.
function placementIssue(r, item) {
  if (!item.wall || !wallFrame(r, item.wall)) return 'Drop it next to a wall';
  const len = wallLength(r, item.wall), off = item.offset || 0;
  if (off < -0.01 || off + item.width > len + 0.01) return isIslandWall(item.wall) ? 'Runs past the end of the island' : 'Runs past the end of the wall';
  const islIssue = islandFitIssue(item); if (islIssue) return islIssue;
  const kind = typeof wallKind === 'function' ? wallKind(r, item.wall) : 'full';   // room model v2 wall types
  if (kind === 'open' && itemVerticalRange(item)[0] > 40) return 'This side is open, so there is no wall to hang it on';
  if (kind === 'half') { const o = ownedOutline(r), w = o && o.walls.find(x => x.id === item.wall);
    if (w && itemVerticalRange(item)[0] > (w.height || 42) - 0.01) return `This half wall is only ${fmtFrac(w.height || 42)} high`; }
  const vr = itemVerticalRange(item);
  const hits = overlappingItems(r, item.wall, vr, off, item.width, item.id, item.type);
  if (hits.length) return 'Overlaps ' + hits.map(itemLabel).join(', ');
  // A built-in is either inside its cabinet or clear of it — never half in
  // (a cabinet's own built-ins travel with it, so they never block it)
  const placed = CATALOG[item.type] && r.cabinets.find(c => c.id === item.id);
  const own = placed ? hostedAppliances(r, placed).map(a => a.id) : [];
  const half = wallItems(r, item.wall).find(i => i.id !== item.id && !own.includes(i.id) && canHost(item.type, i.type) && rangesOverlap(itemVerticalRange(i), vr)
    && off < (i.offset || 0) + i.width - 0.01 && (i.offset || 0) < off + item.width - 0.01
    && !(APPLIANCES[item.type] ? _inside(item, i) : _inside(i, item)));
  if (half) return APPLIANCES[item.type] ? `Fit it inside the ${itemLabel(half)}` : `Half over the ${itemLabel(half)}`;
  // Footprint against the runs on the neighbouring walls (inside corners)
  // (corner cabinets count with both legs — itemRects)
  const hit = (a, b) => shapesOverlap(a, b);
  const mine = itemRects(r, item);
  const corner = roomItems(r).find(i => i.id !== item.id && i.wall && i.wall !== item.wall && rangesOverlap(itemVerticalRange(i), vr)
    && itemRects(r, i).some(b => mine.some(a => hit(a, b))))
    // …and a corner cabinet on this same wall whose other leg reaches here
    || (cornerInfo(r, item) ? null : roomItems(r).find(i => i.id !== item.id && i.wall && rangesOverlap(itemVerticalRange(i), vr)
         && cornerInfo(r, i) && cornerInfo(r, i).w2 === item.wall && itemRects(r, i).some(b => mine.some(a => hit(a, b)))));
  // Fillers are scribed into corners and against door/window casings all the time,
  // so only the same-spot overlap rule above applies to them.
  if (isFiller(item.type)) return null;
  if (corner) return 'Hits ' + itemLabel(corner) + ' in the corner';
  // Doors and windows on this wall
  const blocked = openingBlockedBy(r, item);
  if (blocked) return 'Blocks the ' + (OPENING_LABELS[blocked.type] || 'opening').toLowerCase();
  return null;
}

// ── A door, window or opening can't sit behind a cabinet or appliance (Dan, 2026-12-29) ──
// One rule, used both ways: placementIssue (cabinet onto an opening) and openingIssue (the reverse).
function openingVRange(o) {
  if (o.type === 'door' || o.type === 'arch') return [0, o.height];
  if (o.type === 'window') { const sill = o.sillHeight ?? 36; return [sill, sill + o.height]; }
  return null;                                   // a sink marker isn't a hole in the wall
}
// The stretch of `wall` a piece stands against: its own wall, or the next one when its end
// (or a corner cabinet's other leg) is up against it. → [[a, b], …]
function itemSpansOnWall(r, item, wall) {
  if (item.wall === wall && !cornerInfo(r, item)) return [[item.offset || 0, (item.offset || 0) + item.width]];
  if (!item.wall || isIslandWall(item.wall) || isIslandWall(wall)) return [];
  const f = wallFrame(r, wall), g = wallFrame(r, item.wall); if (!f || !g) return [];
  if (item.wall !== wall && Math.abs(f.dir[0] * g.dir[0] + f.dir[1] * g.dir[1]) > 0.02) return [];
  return itemRects(r, item).map(b => shapeSpan(f, shapePts(b))).filter(sp => sp.o0 > -1 && sp.o0 < 1 && sp.o1 > 1).map(sp => [sp.a0, sp.a1]);
}
const _spanHits = (a, b, o) => a < o.offset + o.width - 0.01 && o.offset < b - 0.01;
function openingBlockedBy(r, item) {             // the opening this piece would cover, if any
  if (isFiller(item.type)) return null;          // fillers are scribed to casings
  const vr = itemVerticalRange(item);
  return (r.openings || []).find(o => { const ov = openingVRange(o); return ov && rangesOverlap(vr, ov) && itemSpansOnWall(r, item, o.wall).some(([a, b]) => _spanHits(a, b, o)); }) || null;
}
// Everything at this opening's height on its wall: [{ item, a, b }]
function openingObstacles(r, op) {
  const ov = openingVRange(op); if (!ov) return [];
  return roomItems(r).filter(i => i.wall && !isFiller(i.type) && rangesOverlap(itemVerticalRange(i), ov))
    .flatMap(item => itemSpansOnWall(r, item, op.wall).map(([a, b]) => ({ item, a, b })));
}
function openingIssue(r, op) {                   // the piece in front of it, or null
  const o = { ...op, offset: op.offset || 0 }, hit = openingObstacles(r, o).find(x => _spanHits(x.a, x.b, o));
  return hit ? hit.item : null;
}
// The free spot nearest `target` on its wall, or null when there isn't one
function freeOpeningOffset(r, op, target) {
  const max = (wallLength(r, op.wall) || 0) - op.width; if (max < 0) return null;
  const ov = openingVRange(op) || [0, 0];
  const taken = (r.openings || []).filter(o => o !== op && o.id !== op.id && o.wall === op.wall && openingVRange(o) && rangesOverlap(openingVRange(o), ov)).map(o => [o.offset || 0, (o.offset || 0) + o.width]);
  const ok = off => { const o = { ...op, offset: off }; return !openingIssue(r, o) && !taken.some(([a, b]) => _spanHits(a, b, o)); };   // nor on top of another door or window
  const t = Math.max(0, Math.min(max, target)); if (ok(t)) return t;
  const spots = openingObstacles(r, op).map(x => [x.a, x.b]).concat(taken).flatMap(([a, b]) => [b, a - op.width]).concat(0, max).filter(c => c >= 0 && c <= max && ok(c));
  return spots.length ? spots.sort((m, n) => Math.abs(m - t) - Math.abs(n - t))[0] : null;
}

// Snap an offset to wall ends, the edges of neighbours on this wall, and the edge of the
// run coming in from the next wall — so pieces butt up without typing numbers.
function snapCandidates(r, item) {
  const f = wallFrame(r, item.wall); if (!f) return [];
  const len = wallLength(r, item.wall), w = item.width, vr = itemVerticalRange(item);
  const cands = [0, len - w];
  if (typeof angleSnapCandidates === 'function' && ownedOutline(r) && itemVerticalRange(item)[0] < 1) cands.push(...angleSnapCandidates(r, item));   // angled corners: fronts meet
  wallItems(r, item.wall).filter(i => i.id !== item.id && rangesOverlap(itemVerticalRange(i), vr))
    .forEach(i => {
      cands.push((i.offset || 0) + i.width, (i.offset || 0) - w);
      if (APPLIANCES[item.type] && canHost(item.type, i.type) && i.width >= w - 0.01)   // built-in: centred in its cabinet
        cands.push((i.offset || 0) + (i.width - w) / 2, i.offset || 0);
    });
  // A hood lines up over the range / cooktop below it (and they line up under a hood)
  const pairs = { hood: ['range', 'cooktop'], woodHood: ['range', 'cooktop'], range: ['hood', 'woodHood'], cooktop: ['hood', 'woodHood'] }[item.type];
  if (pairs) wallItems(r, item.wall).filter(i => i.id !== item.id && pairs.includes(i.type))
    .forEach(i => cands.push((i.offset || 0) + (i.width - w) / 2));
  // Neighbouring runs, projected onto this wall
  roomItems(r).filter(i => i.wall && i.id !== item.id && rangesOverlap(itemVerticalRange(i), vr)).forEach(i => {
    // other walls' runs, and a corner cabinet's leg on this wall
    itemRects(r, i).forEach(b => {
      if (i.wall === item.wall && !cornerInfo(r, i)) return;
      const sp = shapeSpan(f, shapePts(b));
      cands.push(sp.a1, sp.a0 - w);
    });
  });
  return cands;
}
function snapPlacementOffset(r, item, off) {
  if (!wallFrame(r, item.wall)) return off;
  const w = item.width, cands = snapCandidates(r, item);
  let best = null, bestD = 6.01; // snap distance, inches
  cands.forEach(c => { const d = Math.abs(c - off); if (d < bestD) { bestD = d; best = c; } });
  const snapped = best != null ? best : Math.round(off / 3) * 3;
  if (!placementIssue(r, { ...item, offset: snapped })) return snapped;
  // The spot under the pointer is taken — slide to the nearest open snap point if one is
  // close (within ~half the cabinet's width), so a slightly-off drop still lands cleanly.
  const reach = Math.max(12, w * 0.6);
  const open = cands.filter(c => Math.abs(c - off) <= reach && !placementIssue(r, { ...item, offset: c }))
    .sort((a, b) => Math.abs(a - off) - Math.abs(b - off));
  return open.length ? open[0] : snapped;
}

const lcFirst = t => t.charAt(0).toLowerCase() + t.slice(1); // "Overlaps B18" → "overlaps B18"


// ════════════════════════════
// MOVING PLACED ITEMS (Build Plan 2.3)
// ════════════════════════════
// Where a dragged item should go for a pointer position `raw` (inches along its wall).
// Snaps to neighbours/wall ends within 3", otherwise whole inches. If that spot is taken it
// stops flush against whatever is in the way (it never overlaps); drag past the obstacle
// into open space and it hops over. Items already sitting somewhere invalid (older
// projects) move freely so they can be fixed.
function resolveMoveOffset(r, item, raw) {
  const cur = item.offset || 0;
  const ok = off => !placementIssue(r, { ...item, offset: off });
  const cands = snapCandidates(r, item);
  const near = cands.filter(c => Math.abs(c - raw) <= 3).sort((a, b) => Math.abs(a - raw) - Math.abs(b - raw))[0];
  const target = near != null ? near : Math.round(raw);
  if (!ok(cur) || ok(target)) return target;
  const lo = Math.min(cur, target), hi = Math.max(cur, target);
  const stops = cands.filter(c => c >= lo - 0.01 && c <= hi + 0.01 && ok(c));
  stops.push(cur);
  return stops.sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
}
// Where a dragged door or window should go (inches from the wall's left end, as the sidebar shows it).
// It stays on the wall and snaps within 2" to: centered on a sink (or range) below it (this wins), lined up with
// a cabinet edge, or the wall ends; otherwise it moves in 1/2" steps. Returns { offset, why }.
function resolveOpeningOffset(r, op, raw, free) {
  const len = wallLength(r, op.wall) || 0, max = Math.max(0, len - op.width);
  const cands = [{ at: 0, why: 'at the corner' }, { at: max, why: 'at the corner' }];
  [...(r.cabinets || []), ...(r.appliances || [])].filter(it => it.wall === op.wall).forEach(it => {
    const a = it.offset || 0, b = a + it.width;
    if (it.type === 'sink' || it.type === 'range' || it.type === 'cooktop') {
      cands.push({ at: (a + b) / 2 - op.width / 2, why: `centered on the ${it.type === 'sink' ? 'sink' : it.type}`, first: true });
    }
    cands.push({ at: a, why: 'lined up with a cabinet' }, { at: b - op.width, why: 'lined up with a cabinet' });
  });
  const near = free ? null : cands.filter(c => c.at >= 0 && c.at <= max && Math.abs(c.at - raw) <= 2)
    .sort((x, y) => (y.first ? 1 : 0) - (x.first ? 1 : 0) || Math.abs(x.at - raw) - Math.abs(y.at - raw))[0];   // centering wins
  const offset = near ? Math.round(near.at * 8) / 8 : Math.max(0, Math.min(max, Math.round(raw * 2) / 2));
  // It stops beside a cabinet or appliance; drag past into open wall and it hops over. One already
  // behind something (older projects) moves freely so it can be fixed.
  const cur = op.offset || 0, hit = openingIssue(r, op) ? null : openingIssue(r, { ...op, offset });
  if (hit) {
    const lo = Math.min(cur, offset), hi = Math.max(cur, offset);
    const stop = openingObstacles(r, op).flatMap(x => [x.b, x.a - op.width]).filter(c => c >= lo - 0.01 && c <= hi + 0.01 && c >= 0 && c <= max && !openingIssue(r, { ...op, offset: c }))
      .concat(cur).sort((x, y) => Math.abs(x - offset) - Math.abs(y - offset))[0];
    return { offset: stop, why: `${itemLabel(hit)} is in the way` };
  }
  return { offset, why: near ? near.why : '' };
}
// A window's height off the floor while it's dragged up or down: 1/2" steps, never below the floor or through the ceiling
function resolveWindowSill(r, op, raw) {
  const top = (r.ceilingHeight || 96) - op.height;
  const sill = Math.max(0, Math.min(Math.max(0, top), Math.round(raw * 2) / 2)), cur = op.sillHeight ?? 36;
  if (openingIssue(r, op) || !openingIssue(r, { ...op, sillHeight: sill })) return sill;
  return cur;   // it would slide behind a cabinet
}
function openingDragText(op, res) {
  const up = op.type === 'window' ? ` · ${fmtFrac(op.sillHeight ?? 36)} off the floor` : '';
  return `${OPENING_LABELS[op.type] || 'Opening'} · ${fmtFrac(res.offset)} from left${up}${res.why ? ' · ' + res.why : ''}`;
}
function showMoveTip(text, bad) {
  const t = document.getElementById('drag-tooltip'); if (!t) return;
  t.textContent = text; t.style.display = 'block'; t.style.background = bad ? '#b91c1c' : '#0d223c';
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { t.style.display = 'none'; t.style.background = '#0d223c'; }, 1400);
}

// Arrow keys nudge the selected item: 1", Shift = 1/8", Alt/Option = 3".
// Arrows follow what you see: in the floor plan an item on the east wall moves with
// Up/Down; in a mirrored elevation (south/west) Right still moves it to the right on screen.
function nudgeSelected(key, shift, alt) {
  const r = activeRoom(), it = getSelectedItem(); if (!r || !it) return false;
  const step = alt ? 3 : shift ? 0.125 : 1;
  const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
  if ((r.islands && r.islands.includes(it)) || isFurniture(it)) {   // islands and furniture move freely inside the room
    if (state.viewMode !== 'floor') return false;
    const { w, h } = roomSize(r);
    it.x = Math.max(0, Math.min(w - it.width, it.x + v[0] * step));
    it.y = Math.max(0, Math.min(h - it.depth, it.y + v[1] * step));
    persist(); renderCanvas(); renderCabinetList();
    showMoveTip(`${it.label || 'Island'} · ${fmtFrac(it.x)}, ${fmtFrac(it.y)} from NW`);
    return true;
  }
  let sign = 0;
  if (state.viewMode === 'elevation') {
    if (it.wall !== state.elevWall) return false;
    sign = v[0] * (wallFlipped(r, it.wall) ? -1 : 1);
  } else if (state.viewMode === 'floor') {
    const f = wallFrame(r, it.wall); if (!f) return false;
    sign = v[0] * f.dir[0] + v[1] * f.dir[1];
  }
  if (!sign) return false;                               // arrow across the wall: nothing to do
  const cur = it.offset || 0;
  let next = Math.round((cur + sign * step) * 8) / 8;
  const issue = placementIssue(r, { ...it, offset: next });
  if (issue && !placementIssue(r, it)) {
    // Step would collide: go as far as possible — flush against the wall end or neighbour
    const lo = Math.min(cur, next), hi = Math.max(cur, next);
    const stop = snapCandidates(r, it).filter(c => c > lo - 0.001 && c < hi + 0.001 && Math.abs(c - cur) > 0.001 && !placementIssue(r, { ...it, offset: c }))
      .sort((a, b) => Math.abs(a - next) - Math.abs(b - next))[0];
    if (stop == null) { showMoveTip(`Can't move: ${lcFirst(issue)}`, true); return true; }
    next = stop;
  }
  setItemOffset(r, it, next);
  persist(); renderCanvas(); renderCabinetList();
  if (state.viewMode === 'elevation') renderElevation();
  showMoveTip(`${itemLabel(it)} · ${fmtFrac(next)} from left`);
  return true;
}
document.addEventListener('keydown', e => {
  if (!e.key.startsWith('Arrow') || !selectedItemId) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
  if (document.querySelector('.modal-overlay:not(.hidden)') || document.getElementById('item-popover')) return;
  if (e.metaKey || e.ctrlKey) return;
  if (nudgeSelected(e.key, e.shiftKey, e.altKey)) e.preventDefault();
});

// ════════════════════════════
// PALETTE
// ════════════════════════════
const PALETTE_CATEGORIES = [
  { id: 'base',   label: 'Base',              types: ['base', 'baseFullDoor', 'sink', 'drawerBase', 'mwDrawerBase', 'vanity'] },
  { id: 'wall',   label: 'Wall',              types: ['wall'] },
  { id: 'tall',   label: 'Tall',              types: ['tall', 'ovenTall'] },
  { id: 'corner', label: 'Corner',            types: ['cornerBase', 'lazysusan', 'diagWall'] },
  { id: 'fill',   label: 'Fillers & end panels',  types: ['filler3', 'filler6', 'basePanel', 'wallPanel', 'fridgePanel'] },
  { id: 'app',    label: 'Appliances',        types: Object.keys(APPLIANCES).filter(k => !APPLIANCES[k].fixture) },
  { id: 'bath',   label: 'Bath',              types: ['vanity', 'linenTall', 'toilet', 'tub', 'shower', 'mirror', 'medicineCabinet', 'sconce', 'floatingShelf'] },
  { id: 'living', label: 'Living',            types: ['mediaBase', 'openTall', 'wall', 'tv', 'floatingShelf'] },
  { id: 'hall',   label: 'Hall / Mudroom',    types: ['locker', 'bench', 'linenTall', 'tall', 'wall', 'floatingShelf'] },
  { id: 'extras', label: 'Extras',            types: [...Object.keys(FURNITURE), 'coffeeMaker', 'standMixer', 'toaster', 'counterMicrowave'] },
];
let paletteCategory = 'all';
// One catalog, three rows of the Add tab: cabinets; fillers and end panels (Dan, 2027-01-01);
// or appliances, fixtures and furniture. `sec` is the row in the panel, `name` what we call it.
let paletteGroup = 'cab';
const PALETTE_GROUP_CATS = { cab: ['all', 'base', 'wall', 'tall', 'corner', 'bath', 'living', 'hall'], fill: ['all'], app: ['all', 'app', 'bath', 'living', 'hall', 'extras'] };
const PALETTE_GROUPS = {
  cab:  { sec: 'cabinets',   name: 'Cabinets',              hint: 'Search — e.g. "B36", "sink", "30"', eg: '"B36", "sink" or "30"' },
  fill: { sec: 'fillers',    name: 'Fillers & end panels',  hint: 'Search — e.g. "filler", "leg"',      eg: '"filler", "panel" or "leg"' },
  app:  { sec: 'appliances', name: 'Appliances & fixtures', hint: 'Search — e.g. "fridge", "TV"',       eg: '"range", "TV" or "30"' },
};
function typeGroup(type) { return !CATALOG[type] ? 'app' : isFiller(type) || isEndPanel(type) ? 'fill' : 'cab'; }
function setPaletteGroup(g) {
  const host = document.getElementById('ptb-' + PALETTE_GROUPS[g].sec), pal = document.getElementById('palette-section');
  if (host && pal && pal.parentElement !== host) host.prepend(pal);
  if (g !== paletteGroup) {
    paletteGroup = g;
    const s = document.getElementById('palette-search'); if (s) s.placeholder = PALETTE_GROUPS[g].hint;
    const home = roomPaletteCategory(activeRoom());              // (a bathroom's list starts on Bath)
    if (!PALETTE_GROUP_CATS[g].includes(paletteCategory)) paletteCategory = 'all';
    else if (g !== 'fill' && paletteCategory === 'all' && home) paletteCategory = home;
  }
  if (g !== 'app') setExactForm(g);
  renderPalette();
}
// "Type an exact size or position" is one form too: it moves with the list and offers only its types
let _exactOptions = null;
function setExactForm(g) {
  const form = document.getElementById('cab-exact'), sel = document.getElementById('cab-type'), host = document.getElementById('ptb-' + PALETTE_GROUPS[g].sec);
  if (!form || !sel || !host) return;
  if (!_exactOptions) _exactOptions = [...sel.options].filter(o => o.value);
  if (form.parentElement !== host) host.append(form);
  if (sel.dataset.group === g) return;
  sel.dataset.group = g;
  const was = sel.value, mine = _exactOptions.filter(o => typeGroup(o.value) === g);
  sel.replaceChildren(new Option(g === 'fill' ? '— Filler or Panel Type —' : '— Cabinet Type —', ''), ...mine);
  sel.value = mine.some(o => o.value === was) ? was : '';
  if (sel.value !== was) onTypeChange();
}

function paletteEntries() {
  const out = [];
  PALETTE_CATEGORIES.forEach(cat => cat.types.forEach(type => {
    if (FURNITURE[type]) {                              // 7.5: free-standing pieces, one tile per size
      const fd = FURNITURE[type];
      fd.sizes.forEach(([w, d]) => out.push({ cat: cat.id, type, width: w, depth: d, isFurniture: true, color: fd.color,
        code: fd.abbr + (fd.sizes.length > 1 ? w : ''), label: `${fd.label}${fd.sizes.length > 1 ? ` ${w}×${d}` : ''}` }));
      return;
    }
    const isCab = !!CATALOG[type], def = isCab ? CATALOG[type] : APPLIANCES[type];
    def.widths.forEach(w => out.push({
      cat: cat.id, type, width: w, isCab, color: def.color,
      code: def.abbr + (w >= 1 ? w : ''),   // fillers: FL3 / FL6 are just starting sizes
      label: def.sizeLabel ? def.sizeLabel(w) : `${def.label} ${w >= 1 ? w + '"' : ''}`.trim(),
    }));
    // A filler that runs to the floor as a fluted leg, beside a sink base or at the end of a run
    if (type === 'filler3') out.push({ cat: cat.id, type, width: 3, isCab, color: def.color, floorLook: 'fluted', code: 'LEG3', label: 'Decorative leg 3" (filler to the floor)', name: 'Decorative Leg 3"' });
  }));
  return out;
}
function renderPalette() {
  const box = document.getElementById('palette-items'); if (!box) return;
  const q = (document.getElementById('palette-search')?.value || '').trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const hit = e => words.every(wd => (e.code + ' ' + e.label + ' ' + e.type).toLowerCase().replace('refrigerator', 'refrigerator fridge').includes(wd));
  const seen = new Set(), once = e => { const k = e.type + '|' + e.width + '|' + (e.depth || '') + (e.floorLook || ''); return !seen.has(k) && !!seen.add(k); };   // "All": each piece once
  const inGroup = g => e => typeGroup(e.type) === g;
  const list = paletteEntries().filter(e => inGroup(paletteGroup)(e) && (paletteCategory === 'all' ? once(e) : e.cat === paletteCategory) && hit(e));
  document.querySelectorAll('#palette-cats [data-cat]').forEach(b => { b.hidden = !PALETTE_GROUP_CATS[paletteGroup].includes(b.dataset.cat); });
  const cats = document.getElementById('palette-cats'); if (cats) cats.style.display = PALETTE_GROUP_CATS[paletteGroup].length > 1 ? '' : 'none';
  // Searched in the wrong row (or category)? Say where it is.
  const others = words.length ? Object.keys(PALETTE_GROUPS).filter(g => g !== paletteGroup && paletteEntries().some(e => inGroup(g)(e) && hit(e))) : [];
  const elsewhere = !list.length && words.length && paletteCategory !== 'all' && paletteEntries().some(e => inGroup(paletteGroup)(e) && hit(e));
  const look = (g, text) => `<button type="button" class="pt-link" onclick="paletteShowNear('${g}')">${text || 'Look in ' + escHtml(PALETTE_GROUPS[g].name)}</button>`;
  document.querySelectorAll('#palette-cats [data-cat]').forEach(b => b.classList.toggle('active', b.dataset.cat === paletteCategory));
  const named = paletteGroup === 'fill';                          // six pieces, so there's room for full names
  box.classList.toggle('named', named);
  box.innerHTML = list.length ? list.map((e, i) =>
    `<button type="button" class="palette-tile" data-i="${i}" title="${escHtml(e.label)} — drag onto a wall, or click to add it to the wall you're adding to">
       <span class="palette-swatch" style="background:${e.color}"></span><span class="palette-code">${escHtml(named ? e.name || e.label : e.code)}</span>
     </button>`).join('') + (others.length ? `<div class="palette-empty">There are matches in ${others.map(g => look(g, escHtml(PALETTE_GROUPS[g].name))).join(' and ')} too.</div>` : '')
    : elsewhere ? `<div class="palette-empty">Nothing matches in this category. ${look('all', 'Search all')}</div>`
    : others.length ? `<div class="palette-empty">It isn't in this list. ${others.map(g => look(g)).join(' ')}</div>`
    : `<div class="palette-empty">Nothing matches. Try ${PALETTE_GROUPS[paletteGroup].eg}.</div>`;
  box._entries = list;
}
function setPaletteCategory(id) {
  if (id === 'fill') { panelOpen('add', 'fillers'); return; }
  paletteCategory = id;
  if (!PALETTE_GROUP_CATS[paletteGroup].includes(id)) panelOpen('add', PALETTE_GROUPS[PALETTE_GROUP_CATS.cab.includes(id) ? 'cab' : 'app'].sec);   // e.g. the A shortcut
  else renderPalette();
}
function paletteShowNear(where) {
  paletteCategory = 'all';
  if (where === 'all') renderPalette(); else { panelOpen('add', PALETTE_GROUPS[where].sec); if (paletteCategory !== 'all') setPaletteCategory('all'); }
  document.getElementById('palette-search')?.focus();
}
// Opening a bathroom shows the Bath items first; back in a kitchen, everything (7.4)
let _palRoomId = null;
function roomPaletteCategory(r) { return r ? { bath: 'bath', living: 'living', hall: 'hall' }[roomKind(r)] || null : null; }
function syncPaletteToRoom() {
  const r = activeRoom(); if (!r || r.id === _palRoomId) return;
  _palRoomId = r.id;
  if (paletteGroup === 'fill') return;                            // (the same list in every room; the others catch up when opened)
  const own = roomPaletteCategory(r);
  const want = own || (['bath', 'living', 'hall'].includes(paletteCategory) ? 'all' : paletteCategory);
  if (want !== paletteCategory) setPaletteCategory(want);
}

// A new cabinet/appliance record for a palette entry (same fields the Add forms create)
function makePaletteItem(entry, wall, offset) {
  const r = activeRoom();
  if (entry.isCab) {
    const cat = CATALOG[entry.type], upper = entry.type === 'wall' || entry.type === 'diagWall';
    return { id: uid(), type: entry.type, wall, width: entry.width, height: defaultCabHeight(entry.type, r),
      depth: entry.type === 'diagWall' ? 12 : cat.depth, note: '', offset,
      wallBottom: upper || entry.type === 'wallPanel' ? 54 : isFiller(entry.type) || isEndPanel(entry.type) ? 0 : null, glassDoors: false, styleOverride: null, itemNum: null, ...(entry.floorLook ? { floorLook: entry.floorLook } : {}) };
  }
  const acat = APPLIANCES[entry.type];
  return { id: uid(), type: entry.type, wall, width: entry.width, height: acat.height, note: '', offset,
    customElevBottom: null, price: null, itemNum: null };
}
function commitPaletteItem(item) {
  const r = activeRoom(); if (!r) return;
  delete item._fitted;
  item.itemNum = nextItemNum(r);
  (CATALOG[item.type] ? r.cabinets : (r.appliances = r.appliances || [])).push(item);
  persist(); renderCutList(); refreshPlacementOffsets();
  if (state.viewMode === '3d') renderIsometric();
  selectItem(item.id);
}

// Click a tile: add it to the end of the active wall's run (or say why it won't fit)
function paletteQuickAdd(entry) {
  const r = activeRoom(); if (!r) return;
  if (entry.isFurniture) { furnitureQuickAdd(entry); return; }
  const item = makePaletteItem(entry, state.activeWall, 0);
  // Countertop appliances (7.5): the first open stretch of countertop on this wall, then any wall
  if (APPLIANCES[item.type] && APPLIANCES[item.type].decor) {
    const walls = [state.activeWall, ...roomWalls(r).filter(w => w !== state.activeWall)];
    for (const w of walls) for (const run of counterRuns(r).filter(x => x.wall === w)) {
      for (let t = run.cabA + 2; t + item.width <= run.cabB - 2; t += 2) {
        const cand = { ...item, wall: w, offset: t };
        if (!placementIssue(r, cand)) { if (w !== state.activeWall) selectWall(w); commitPaletteItem(cand); return; }
      }
    }
    paletteToast(`No open countertop for ${entry.code} — add base cabinets first, or drag it onto a counter.`, true); return;
  }
  const inHost = freeHostOffset(r, state.activeWall, item.type, item.width);
  item.offset = inHost != null ? inHost : nextFreeOffset(r, state.activeWall, itemLevel(item));
  if (placementIssue(r, item)) {
    // e.g. the start of the wall is filled by the corner of the next run: take the first
    // open snap point from the end of this run onward
    const spot = snapCandidates(r, item).filter(c => c >= item.offset - 0.01).sort((a, b) => a - b)
      .find(c => !placementIssue(r, { ...item, offset: c }));
    if (spot != null) item.offset = spot;
  }
  const issue = placementIssue(r, item);
  if (issue) { paletteToast(`${entry.code} doesn't fit at the end of this wall: ${lcFirst(issue)}. Drag it to a spot instead.`, true); return; }
  commitPaletteItem(item);
}

// ── Drag and drop onto the floor plan / elevation ───────────────────────────
let placementGhost = null;    // { item, issue } while dragging over a view
let _pDrag = null;

function floorPlacement(entry, clientX, clientY) {
  const r = activeRoom(), g = vpGeom.floor; if (!r || !g) return null;
  const c = document.getElementById('floor-plan').getBoundingClientRect(), z = vpState.floor.zoom;
  const px = ((clientX - c.left) / z - g.originX) / g.scale, py = ((clientY - c.top) / z - g.originY) / g.scale;
  if (entry.isFurniture) return furnitureAt(entry, px, py);          // 7.5: anywhere in the room
  const walls = cabinetWalls(r);                 // room walls and island sides
  let best = null;
  walls.forEach(w => {
    const f = wallFrame(r, w); if (!f) return;
    const t = (px - f.start[0]) * f.dir[0] + (py - f.start[1]) * f.dir[1];
    const d = (px - f.start[0]) * f.inward[0] + (py - f.start[1]) * f.inward[1];
    if (d < -18 || d > 48 || t < -24 || t > f.length + 24) return;   // must be near this wall
    if (!best || Math.abs(d) < Math.abs(best.d)) best = { w, t, d };
  });
  if (!best) return { item: makePaletteItem(entry, null, 0), issue: 'Drop it next to a wall' };
  const item = makePaletteItem(entry, best.w, 0);
  fitFillerToGap(r, item, best.t);
  if (!item._fitted) item.offset = snapPlacementOffset(r, item, best.t - item.width / 2);
  return { item, issue: placementIssue(r, item) };
}
// A filler dragged over an open gap of 6" or less becomes exactly that wide — the usual
// reason to drop a filler is to close a gap. (Wider gaps: it keeps its size and snaps.)
function fitFillerToGap(r, item, t) {
  if (!isFiller(item.type)) return;
  const span = wallOpenSpans(r, item.wall, itemVerticalRange(item)).find(([a, b]) => t >= a - 0.01 && t <= b + 0.01);
  if (span && span[1] - span[0] <= 6.001) { item.width = Math.round((span[1] - span[0]) * 16) / 16; item.offset = span[0]; item._fitted = true; }
}
function elevPlacement(entry, clientX, clientY) {
  const r = activeRoom(), g = vpGeom.elev; if (!r || !g) return null;
  if (entry.isFurniture) return { item: { type: entry.type, width: entry.width }, issue: 'Place tables and chairs in the Floor Plan' };
  const wall = state.elevWall, len = wallLength(r, wall);
  const c = document.getElementById('elevation-plan').getBoundingClientRect(), z = vpState.elev.zoom;
  let x = ((clientX - c.left) / z - g.originX) / g.scale;
  if (wallFlipped(r, wall)) x = len - x;   // drawn mirrored (the old South and West walls)
  const item = makePaletteItem(entry, wall, 0);
  if (isFiller(item.type)) {
    // In the elevation a filler goes at the height you drop it: up in the upper run or on the floor
    const h = (g.originY - ((clientY - c.top) / z)) / g.scale;
    if (h > 50 && !entry.floorLook) { item.wallBottom = 54; item.height = defaultCabHeight('wall', r); item.depth = 12; }
  }
  fitFillerToGap(r, item, x);
  if (!item._fitted) item.offset = snapPlacementOffset(r, item, x - item.width / 2);
  return { item, issue: placementIssue(r, item) };
}
function placementAt(entry, clientX, clientY) {
  const el = document.elementFromPoint(clientX, clientY);
  if (state.viewMode === 'floor' && el && el.closest('#fp-viewport')) return floorPlacement(entry, clientX, clientY);
  if (state.viewMode === 'elevation' && el && el.closest('#elev-viewport')) return elevPlacement(entry, clientX, clientY);
  return null;
}
function redrawForGhost() {
  if (state.viewMode === 'floor') renderCanvas();
  else if (state.viewMode === 'elevation') renderElevation();
}

function _paletteDown(e) {
  const tile = e.target.closest('.palette-tile'); if (!tile || e.button > 0) return;
  const entry = document.getElementById('palette-items')._entries[+tile.dataset.i];
  _pDrag = { entry, x0: e.clientX, y0: e.clientY, dragging: false, chip: null, raf: 0 };
  try { tile.setPointerCapture(e.pointerId); } catch (_) {} // keeps touch drags flowing; harmless if unsupported
  e.preventDefault();
}
function _paletteMove(e) {
  if (!_pDrag) return;
  if (!_pDrag.dragging) {
    if (Math.abs(e.clientX - _pDrag.x0) + Math.abs(e.clientY - _pDrag.y0) < 5) return;
    _pDrag.dragging = true;
    const chip = document.createElement('div');
    chip.className = 'palette-drag-chip';
    chip.textContent = _pDrag.entry.code;
    document.body.appendChild(chip);
    _pDrag.chip = chip;
    if (state.viewMode === '3d') paletteToast('Switch to Floor Plan or Elevation to drop onto a wall.', false);
  }
  _pDrag.chip.style.left = (e.clientX + 14) + 'px';
  _pDrag.chip.style.top  = (e.clientY + 14) + 'px';
  const pos = { x: e.clientX, y: e.clientY };
  cancelAnimationFrame(_pDrag.raf);
  _pDrag.raf = requestAnimationFrame(() => {
    if (!_pDrag) return;
    placementGhost = placementAt(_pDrag.entry, pos.x, pos.y);
    _pDrag.chip.classList.toggle('bad', !!(placementGhost && placementGhost.issue));
    _pDrag.chip.textContent = _pDrag.entry.code + (placementGhost ? (placementGhost.issue ? ' — ' + placementGhost.issue : isFurniture(placementGhost.item) ? '' : ' @ ' + placementGhost.item.offset + '"') : '');
    redrawForGhost();
  });
}
function _paletteUp(e) {
  if (!_pDrag) return;
  const d = _pDrag; _pDrag = null;
  cancelAnimationFrame(d.raf);
  if (d.chip) d.chip.remove();
  if (!d.dragging) { paletteQuickAdd(d.entry); return; }   // a click, not a drag
  const g = placementAt(d.entry, e.clientX, e.clientY);
  placementGhost = null;
  if (g && !g.issue) (isFurniture(g.item) ? commitFurniture(g.item) : commitPaletteItem(g.item));
  else { redrawForGhost(); if (g) paletteToast(`Can't place ${d.entry.code} there: ${lcFirst(g.issue)}.`, true); }
}
function cancelPaletteDrag() {
  if (!_pDrag) return;
  if (_pDrag.chip) _pDrag.chip.remove();
  _pDrag = null; placementGhost = null; redrawForGhost();
}

// Ghost drawing, called by the renderers
function drawGhostBox(ctx, x, y, w, h, bad, label) {
  ctx.save();
  ctx.fillStyle = bad ? 'rgba(220,38,38,0.28)' : 'rgba(26,102,144,0.28)';
  ctx.strokeStyle = bad ? '#dc2626' : '#1a6690'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
  ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]); ctx.fillStyle = bad ? '#991b1b' : '#143d5c';
  ctx.font = '12px Impact, Anton, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  ctx.restore();
}
function drawFloorGhost(ctx, r, scale, RX, RY) {
  const g = placementGhost; if (!g) return;
  if (isFurniture(g.item)) { const f = g.item; drawGhostBox(ctx, RX + f.x * scale, RY + f.y * scale, f.width * scale, f.depth * scale, false, FURNITURE[f.type].abbr); return; }
  if (!g.item.wall) return;
  const rc = itemRect(r, g.item); if (!rc) return;
  drawGhostBox(ctx, RX + rc.x * scale, RY + rc.y * scale, rc.w * scale, rc.h * scale, !!g.issue, itemLabel(g.item));
}
function drawElevGhost(ctx, r, wall, scale, floorY, eX) {
  const g = placementGhost; if (!g || g.item.wall !== wall) return;
  const [bottom, top] = itemVerticalRange(g.item);
  drawGhostBox(ctx, eX(g.item.offset, g.item.width), floorY - top * scale, g.item.width * scale, (top - bottom) * scale, !!g.issue, itemLabel(g.item));
}

let _toastTimer = 0;
function paletteToast(msg, bad) {
  const t = document.getElementById('drag-tooltip'); if (!t) return;
  t.textContent = msg; t.style.display = 'block'; t.style.background = bad ? '#b91c1c' : '#0d223c';
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { t.style.display = 'none'; t.style.background = '#0d223c'; }, 2600);
}

(function initPalette() {
  const box = document.getElementById('palette-items'); if (!box) return;
  box.addEventListener('pointerdown', _paletteDown);
  window.addEventListener('pointermove', _paletteMove);
  window.addEventListener('pointerup', _paletteUp);
  window.addEventListener('pointercancel', cancelPaletteDrag);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && _pDrag) { e.stopPropagation(); cancelPaletteDrag(); } }, true);
  document.getElementById('palette-search')?.addEventListener('input', renderPalette);
  renderPalette();
})();
