// My Cabinet Planner — js/counters.js
// Countertops, toe kicks, finished end panels, crown and light rail (Build Plan 3.2).
// Everything here is worked out from the cabinets — nothing to place by hand:
//   • a countertop over every base run (1.5" thick, 1" front overhang), continuous across
//     the run, stopping at the range, cut for the sink, trimmed where two runs meet in a
//     corner, with 1" side overhang past an exposed end; islands get one too
//   • finished end panels wherever a run ends in open space
//   • optional crown molding (uppers and tall cabinets), a riser under it, and light rail under the uppers
// Countertop material + trim choices live on the project (p.countertop), along with the
// linear/square footage so it can become a quote line later (no pricing yet).
// Loaded by app.html as a classic script (shared global scope). Load order matters —
// see the <script> list at the bottom of app.html.

// ════════════════════════════
// SETTINGS
// ════════════════════════════
const COUNTER_MATERIALS = {
  quartz:   { label: 'Quartz',        base: '#ece9e3', specks: ['#d6d0c6', '#ffffff', '#c4bdb1'], density: 0.12 },
  granite:  { label: 'Granite',       base: '#4a4a4b', specks: ['#2f2b28', '#958c81', '#c2b9ad', '#1f1c1a'], density: 0.55 },
  butcher:  { label: 'Butcher block', base: '#b98a55', strips: true },
  laminate: { label: 'Laminate',      base: '#d6d2ca' },
};
// The chosen color for the project's countertop material (each material keeps its own), and the
// backsplash: 'none', '4in' (countertop material), 'subway' (tile) or 'painted' (a painted wall),
// both full height. Older projects saved 'full', which is subway tile.
function counterColor(ct) { return (ct.colors && ct.colors[ct.material]) || (COUNTER_MATERIALS[ct.material] || COUNTER_MATERIALS.quartz).base; }
function backsplashKind(ct) { return ct.backsplash === 'full' ? 'subway' : (ct.backsplash || 'none'); }
function backsplashColor(ct) { const k = backsplashKind(ct); return (ct.bsColors && ct.bsColors[k]) || BACKSPLASH_DEFAULT_COLORS[k] || '#f2f0eb'; }
const COUNTER_T = 1.5, COUNTER_FRONT = 1, COUNTER_SIDE = 1, END_PANEL_T = 0.75, TOE_RECESS = 3;
const CROWN_H = 3, CROWN_PROJ = 2, LIGHT_RAIL_H = 1.5;

function projectCounter(p) {
  return { material: 'quartz', crown: false, lightRail: false, backsplash: 'none', riser: 'none', ...((p && p.countertop) || {}) };
}
// Riser: a flat board on top of the cabinets that lifts the crown toward the ceiling.
// 'none', a height in inches ('2', '3', '4', '6', or any typed height), or 'ceiling' (whatever it
// takes to reach it). crownLap: the crown is laid over the face of the riser, their tops level (how
// it's built). Without it the crown sits on top of the riser, as jobs saved before 2026-12-30 have it.
const RISER_CHOICES = ['none', '2', '3', '4', '6', 'ceiling'];
function riserHeight(ct, r, top) {
  if (ct.riser === 'ceiling') return Math.max(0, (r.ceilingHeight || 96) - top - (ct.crown && !ct.crownLap ? CROWN_H : 0));
  const h = parseFloat(ct.riser); return h > 0 ? h : 0;
}
// Where crown and risers go: along the upper runs, and on top of tall cabinets (pantries,
// oven and linen talls), which stand out farther but carry the same trim.
function crownRuns(r) { return [...upperRuns(r), ...tallRuns(r)]; }
// One run's trim, in inches along the wall: the riser (flush with the door faces) and the
// crown above it, both wrapping past an open end over the end panel.
function runTrim(ct, r, run) {
  const ceiling = r.ceilingHeight || 96;
  const rise = Math.min(riserHeight(ct, r, run.top), Math.max(0, ceiling - run.top)), ext = ct.crown ? CROWN_PROJ : 0;
  const crownBottom = run.top + (ct.crownLap ? Math.max(0, rise - CROWN_H) : rise);
  return {
    rise, crownBottom, lapped: !!(ct.crown && ct.crownLap && rise > 0.01),
    crownFits: crownBottom + CROWN_H <= ceiling + 0.01,     // (a cabinet up to the ceiling has no room for crown)
    riserA: run.a - (run.startFree ? END_PANEL_T : 0), riserB: run.b + (run.endFree ? END_PANEL_T : 0),
    crownA: run.a - (run.startFree ? END_PANEL_T + ext : 0), crownB: run.b + (run.endFree ? END_PANEL_T + ext : 0),
  };
}

// ════════════════════════════
// WHAT GETS A COUNTERTOP / TOE KICK
// ════════════════════════════
const COUNTER_CAB_TYPES = ['base', 'baseFullDoor', 'sink', 'drawerBase', 'mwDrawerBase', 'cornerBase', 'lazysusan', 'vanity', 'basePanel'];   // (a base end panel sits under the top)
const UNDER_COUNTER_APPS = ['dishwasher', 'beverageCooler', 'cooktop'];   // the range breaks the counter instead
function isFloorFiller(i) { if (!isFiller(i.type)) return false; const [b, t] = itemVerticalRange(i); return b < 0.01 && t <= 37; }
function coversCounter(i) {
  if (CATALOG[i.type]) return COUNTER_CAB_TYPES.includes(i.type) || isFloorFiller(i);
  return UNDER_COUNTER_APPS.includes(i.type);
}
const TALL_TYPES = ['tall', 'ovenTall', 'linenTall', 'openTall', 'locker'];
// Vanity tops get their bowls (7.4): one centred, or two for a double vanity — as sink-sized spots
function vanityBowls(v) {
  const a = v.offset || 0, w = v.width;
  if (v.sinks === 2 && w >= 47.9) { const half = w / 2; return [{ offset: a + half / 2 - 11, width: 22 }, { offset: a + half + half / 2 - 11, width: 22 }]; }
  return [{ offset: a + w / 2 - 11, width: 22 }];
}
function hasToeKick(cab) { return !toTheFloor(cab) && ((COUNTER_CAB_TYPES.includes(cab.type) && !isEndPanel(cab.type)) || TALL_TYPES.includes(cab.type) || ['mediaBase', 'bench'].includes(cab.type) || isFloorFiller(cab)); }
// How a piece meets the floor (Dan, 2026-12-30). A filler can run down to the floor in line with
// the doors, plain or as a fluted leg; a base cabinet can get legs at its front corners with the
// toe space open between them, or a flush board all the way down (furniture look). Not set = toe kick.
const FLOOR_LOOKS = {
  filler:  { plain: 'To the floor, plain', fluted: 'To the floor, fluted leg' },
  cabinet: { legs: 'Legs at the corners', solid: 'Framed to the floor' },
};
const FLOOR_LOOK_CABS = ['base', 'baseFullDoor', 'sink', 'drawerBase', 'mwDrawerBase', 'vanity', 'mediaBase'];
const FLOOR_LEG_W = 3, FLUTED_FACE = 0.9;                       // (a fluted leg stands a hair proud of the doors, still under the counter's edge)
function floorLookKind(cab) { return isFiller(cab.type) ? (itemVerticalRange(cab)[0] < 0.01 ? 'filler' : null) : FLOOR_LOOK_CABS.includes(cab.type) ? 'cabinet' : null; }
function floorLook(cab) { const k = cab.floorLook && floorLookKind(cab); return k && FLOOR_LOOKS[k][cab.floorLook] ? cab.floorLook : null; }
function toTheFloor(cab) { return ['plain', 'fluted', 'solid'].includes(floorLook(cab)); }   // no toe kick at all
function floorLookText(cab) { return { plain: 'runs to the floor', fluted: 'fluted leg to the floor', legs: 'legs at the front corners', solid: 'framed to the floor' }[floorLook(cab)] || ''; }
function roomWalls(r) {
  const o = roomOutline(r); if (o) return o.walls.map(w => w.id);   // room model v2 (open sides too: cabinets can stand along them)
  return ['north', 'south', 'east', 'west', ...(getLShapeData(r) ? ['step1', 'step2'] : [])];
}

// ════════════════════════════
// RUNS
// ════════════════════════════
// Contiguous stretches on a wall (pieces closer than 1/4" count as touching)
function groupRuns(items) {
  const runs = []; let cur = null;
  items.slice().sort((a, b) => (a.offset || 0) - (b.offset || 0)).forEach(i => {
    const a = i.offset || 0, b = a + i.width;
    if (cur && a <= cur.b + 0.25) { cur.b = Math.max(cur.b, b); cur.items.push(i); }
    else { cur = { a, b, items: [i] }; runs.push(cur); }
  });
  return runs;
}
// Is each end of [a,b] out in the open? Not if it's within 2" of the wall's end, or of
// anything else at that height (a cabinet, tall, appliance, door, or the next wall's run).
function runEndsFree(r, wall, band, a, b, ownIds) {
  const len = wallLength(r, wall);
  const obs = wallObstacles(r, wall, band).filter(([x, y]) => !(x >= a - 0.01 && y <= b + 0.01));
  const startFree = a > 2 && !obs.some(([x, y]) => y > a - 2 && x < a + 0.01);
  const endFree = b < len - 2 && !obs.some(([x, y]) => x < b + 2 && y > b - 0.01);
  return { startFree, endFree };
}
// Plan-view rectangle (room inches) for a stretch [a,b] along a wall, `depth` deep
function wallStripRect(r, wall, a, b, depth) {
  const f = wallFrame(r, wall); if (!f) return null;
  return shapeOf(frameQuad(f, a, b, 0, depth));
}

// Countertop runs for a room → [{ wall, a, b, depth, top, sinks, startFree, endFree, rect }]
function counterRuns(r) {
  const out = [];
  roomWalls(r).forEach(wall => {
    groupRuns(wallItemsWithReturns(r, wall).filter(coversCounter)).forEach(run => {   // incl. a corner LS's other leg
      const cabs = run.items.filter(i => CATALOG[i.type]);
      const depth = Math.max(...run.items.map(i => (CATALOG[i.type] ? (i.depth || CATALOG[i.type].depth) : 24) + (i.wallOffset || 0)));   // a bumped-out base pushes the top out too
      const top = cabs.length ? Math.max(...cabs.map(i => itemVerticalRange(i)[1])) : 34.5;
      const ends = runEndsFree(r, wall, [0, top], run.a, run.b);
      // A placed base end panel closes that end: the top overhangs it by 1", and no automatic panel is added
      const byOff = run.items.slice().sort((m, n) => (m.offset || 0) - (n.offset || 0));
      const capS = isEndPanel(byOff[0].type), capE = isEndPanel(byOff[byOff.length - 1].type);
      const a = run.a - (ends.startFree ? (capS ? 0 : END_PANEL_T) + COUNTER_SIDE : 0), b = run.b + (ends.endFree ? (capE ? 0 : END_PANEL_T) + COUNTER_SIDE : 0);
      out.push({ wall, a, b, fullA: a, fullB: b,   // fullA/B: before corner trimming (elevations see the corner piece end-on)
        capS, capE, depth: depth + COUNTER_FRONT, top, sinks: run.items.filter(i => i.type === 'sink').concat(run.items.filter(i => i.type === 'vanity').flatMap(vanityBowls)), ...ends, cabA: run.a, cabB: run.b });
    });
  });
  // Corners: two runs overlap where they meet. The longer run keeps the corner; the
  // shorter one is trimmed back to the longer one's front edge. A run that starts out in front of
  // the other's cabinets never reaches the corner, so there it's the one trimmed, whatever its
  // length (otherwise the corner has no top at all: two blind corners, 2027-01-01).
  out.sort((x, y) => (y.b - y.a) - (x.b - x.a));
  const kept = [];
  out.forEach(run => {
    kept.forEach(k => {
      { const f1 = wallFrame(r, run.wall), f2 = wallFrame(r, k.wall), c = f1 && f2 ? Math.abs(f1.dir[0] * f2.dir[0] + f1.dir[1] * f2.dir[1]) : 0;
        if (c > 0.02 && c < 0.98) return; }   // meeting at an angle: mitered below (anglejoints.js), not trimmed
      const A = wallStripRect(r, run.wall, run.a, run.b, run.depth), K = k.rect;
      if (!A || !K || !shapesOverlap(A, K)) return;
      const { a0: oa, a1: ob, o0 } = shapeSpan(wallFrame(r, run.wall), shapePts(K));
      if (o0 > 0.5 && Math.abs(wallFrame(r, run.wall).dir[0] * wallFrame(r, k.wall).dir[0] + wallFrame(r, run.wall).dir[1] * wallFrame(r, k.wall).dir[1]) <= 0.02) {
        const { a0: ka, a1: kb } = shapeSpan(wallFrame(r, k.wall), shapePts(A));
        const a = ka <= k.a + 0.01 ? Math.max(k.a, kb) : k.a, b = kb >= k.b - 0.01 ? Math.min(k.b, ka) : k.b;
        if ((a !== k.a || b !== k.b) && b - a > 0.5) { k.a = a; k.b = b; k.rect = wallStripRect(r, k.wall, a, b, k.depth); return; }
      }
      if (oa <= run.a + 0.01) run.a = Math.max(run.a, ob); else if (ob >= run.b - 0.01) run.b = Math.min(run.b, oa);
    });
    if (run.b - run.a > 0.5) { run.rect = wallStripRect(r, run.wall, run.a, run.b, run.depth); kept.push(run); }
  });
  // Runs meeting at an angled corner: each top cut on the corner's bisector (room model v2)
  if (typeof angledCorners === 'function' && ownedOutline(r)) kept.forEach(run => { const pl = mitredCounterPoly(r, run, kept); if (pl) run.poly = pl; });
  return kept;
}
// The island top: 1" past each edge, or the seating overhang on a side that has one; flush on a
// peninsula's joined end. In the island's own (unturned) layout:
function islandCounterLocal(i) {
  const o = sd => i.joined === sd ? 0 : (islandOverhang(i, sd) || COUNTER_SIDE);
  return { x: i.x - o('w'), y: i.y - o('n'), w: i.width + o('w') + o('e'), h: i.depth + o('n') + o('s') };
}
// A peninsula's joined end as a frame: along that counter edge, "inward" pointing away from the
// island (toward what it's joined to). Anything wholly on that side is what it's joined to.
function islandJoinFrame(i) {
  if (!i.joined) return null;
  const { x, y, w, h } = islandCounterLocal(i);
  const f = { n: { start: [x, y], dir: [1, 0], inward: [0, -1] }, s: { start: [x, y + h], dir: [1, 0], inward: [0, 1] },
              w: { start: [x, y], dir: [0, 1], inward: [-1, 0] }, e: { start: [x + w, y], dir: [0, 1], inward: [1, 0] } }[i.joined];
  return f ? islandTurnFrame(i, { ...f, length: i.joined === 'n' || i.joined === 's' ? w : h }) : null;
}
function beyondJoinedEnd(i, sh) { const jf = islandJoinFrame(i); return !!jf && shapeSpan(jf, shapePts(sh)).o0 >= -1; }
// …and in the room (turned with the island): the box it fits in, its real corners, its own size
function islandCounterRect(i) {
  const { x, y, w, h } = islandCounterLocal(i);
  const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(q => islandToRoom(i, q[0], q[1]));
  return { ...bboxOf(pts), pts, cw: w, ch: h, top: 34.5, islandId: i.id };
}
function islandCounterRects(r) { return (r.islands || []).map(islandCounterRect); }

// Upper runs (wall cabinets + upper fillers, same top height) for end panels and trim
function upperRuns(r) {
  const out = [];
  roomWalls(r).forEach(wall => {
    const uppers = wallItemsWithReturns(r, wall).filter(i => CATALOG[i.type] && itemLevel(i) === 'upper' && !isEndPanel(i.type));
    // grouped by top height and by how far the fronts stand out (a bumped-out upper gets its own crown run)
    const byTop = new Map();
    uppers.forEach(i => { const k = itemVerticalRange(i)[1] + '|' + ((i.depth || 12) + (i.wallOffset || 0)); (byTop.get(k) || byTop.set(k, []).get(k)).push(i); });
    byTop.forEach((items, key) => groupRuns(items).forEach(run => {
      const top = parseFloat(key);
      const bottom = Math.min(...run.items.map(i => itemVerticalRange(i)[0]));
      const depth = Math.max(...run.items.map(i => (i.depth || 12) + (i.wallOffset || 0)));
      out.push({ wall, a: run.a, b: run.b, top, bottom, depth, ...runEndsFree(r, wall, [bottom, top], run.a, run.b) });
    }));
  });
  return out;
}
// Base-height runs that aren't countertop runs' business (tall cabinets) also get end panels
function tallRuns(r) {
  const out = [];
  roomWalls(r).forEach(wall => groupRuns(wallItems(r, wall).filter(i => TALL_TYPES.includes(i.type))).forEach(run => {
    const top = Math.max(...run.items.map(i => i.height));
    out.push({ wall, a: run.a, b: run.b, top, bottom: 0, depth: Math.max(...run.items.map(i => (i.depth || 24) + (i.wallOffset || 0))), ...runEndsFree(r, wall, [0, top], run.a, run.b) });
  }));
  return out;
}
// Every finished end panel in the room → [{ wall, a, b, bottom, top, depth }]
function endPanels(r) {
  const panels = [];
  const add = (run, bottom, top, depth) => {
    if (run.startFree && !run.capS) panels.push({ wall: run.wall, a: (run.cabA ?? run.a) - END_PANEL_T, b: run.cabA ?? run.a, bottom, top, depth });
    if (run.endFree && !run.capE)   panels.push({ wall: run.wall, a: run.cabB ?? run.b, b: (run.cabB ?? run.b) + END_PANEL_T, bottom, top, depth });
  };
  counterRuns(r).forEach(run => add(run, 0, run.top, run.depth - COUNTER_FRONT + FRONT_T));
  upperRuns(r).forEach(run => add(run, run.bottom, run.top, run.depth + FRONT_T));
  tallRuns(r).forEach(run => add(run, 0, run.top, run.depth + FRONT_T));
  return panels;
}

// Linear and square footage, saved on the project for a future quote line
function updateCountertopStats(p) {
  if (!p || !Array.isArray(p.rooms)) return;
  let inches = 0, sqIn = 0;
  p.rooms.forEach(r => {
    counterRuns(r).forEach(run => { inches += run.b - run.a; sqIn += run.poly ? polygonArea(run.poly) : (run.b - run.a) * run.depth; });
    islandCounterRects(r).forEach(c => { inches += c.cw; sqIn += c.cw * c.ch; });   // (its own size, turned or not)
  });
  p.countertop = { ...projectCounter(p), linearFt: Math.round(inches / 12 * 10) / 10, sqFt: Math.round(sqIn / 144 * 10) / 10 };
}

// ════════════════════════════
// BACKSPLASH (Build Plan 3.5)
// ════════════════════════════
// 4": a strip of the countertop material. Full: tile from the counter up to the underside
// of the uppers (18" where there are none), stopping at a window sill.
const BACKSPLASH_4 = 4, BACKSPLASH_FULL = 18;
// It covers every stretch of wall a countertop touches: behind each run, the end of a run that
// butts into the next wall, and (tile and paint) the wall behind a range.
// → [{ wall, a, b, y0, y1 }] pieces on one wall, in inches. The 3D view, elevations and the
// material square footage (materials.js) all use these.
function wallBacksplash(r, p, wall, runs = counterRuns(r)) {
  const kind = backsplashKind(projectCounter(p));
  if (kind !== '4in' && kind !== 'subway' && kind !== 'painted') return [];
  const f = wallFrame(r, wall); if (!f) return [];
  const len = wallLength(r, wall), spans = [];
  runs.forEach(run => {
    const ca = run.cabA ?? run.a, cb = run.cabB ?? run.b, y0 = run.top + COUNTER_T;   // along the cabinets (not the top's end overhang)
    if (run.wall === wall) { spans.push({ a: ca, b: cb, y0 }); return; }
    const g = wallFrame(r, run.wall); if (!g || Math.abs(f.dir[0] * g.dir[0] + f.dir[1] * g.dir[1]) > 0.02) return;
    const sp = shapeSpan(f, shapePts(wallStripRect(r, run.wall, ca, cb, run.depth)));
    if (sp.o0 < -1 || sp.o0 > 1) return;                                              // doesn't reach this wall
    const a = Math.max(0, sp.a0), b = Math.min(len, sp.a1); if (b - a > 1) spans.push({ a, b, y0 });
  });
  const items = wallItemsWithReturns(r, wall);
  if (kind !== '4in') items.filter(i => i.type === 'range').forEach(i => spans.push({ a: i.offset || 0, b: (i.offset || 0) + i.width, y0: 36 }));
  if (!spans.length) return [];
  // Things that cap it: the bottom of an upper (or hood/microwave) above, a window sill; a tall
  // cabinet, a fridge or a doorway leaves no wall to cover
  const caps = [], low = Math.min(...spans.map(s => s.y0));
  items.forEach(i => {
    const [bot, top] = itemVerticalRange(i), a = i.offset || 0, b = a + i.width;
    if (bot > low + 0.5 && bot < low + BACKSPLASH_FULL + 30 && (itemLevel(i) === 'upper' || i.type === 'tall' || i.type === 'ovenTall')) caps.push({ a, b, top: bot });
    else if (bot < 1 && top > low + 12) caps.push({ a, b, top: 0 });
  });
  (r.openings || []).filter(o => o.wall === wall).forEach(o =>
    caps.push({ a: o.offset, b: o.offset + o.width, top: o.type === 'window' ? (o.sillHeight ?? 36) : 0 }));
  const own = typeof ownedOutline === 'function' && ownedOutline(r), ow = own && own.walls.find(w => w.id === wall);
  if (ow && ow.kind === 'half') caps.push({ a: 0, b: len, top: ow.height || 42 });
  const cuts = [...new Set([...spans, ...caps].flatMap(c => [c.a, c.b]))].sort((m, n) => m - n), out = [];
  for (let k = 0; k < cuts.length - 1; k++) {
    const m = (cuts[k] + cuts[k + 1]) / 2, on = spans.filter(s => s.a < m && m < s.b); if (!on.length) continue;
    const y0 = Math.min(...on.map(s => s.y0));
    const y1 = Math.min(kind === '4in' ? y0 + BACKSPLASH_4 : Infinity, ...(caps.some(c => c.a < m && m < c.b) ? caps.filter(c => c.a < m && m < c.b).map(c => c.top) : [y0 + BACKSPLASH_FULL]));
    if (y1 - y0 <= 0.25) continue;
    const last = out[out.length - 1];
    if (last && Math.abs(last.y0 - y0) < 0.01 && Math.abs(last.y1 - y1) < 0.01 && Math.abs(last.b - cuts[k]) < 0.01) last.b = cuts[k + 1];
    else out.push({ wall, a: cuts[k], b: cuts[k + 1], y0, y1 });
  }
  return out;
}
// A doorway saved behind the cabinets or range cuts the backsplash short: which one (or undefined)
function backsplashDoor(r, p) {
  const area = rm => roomBacksplash(rm, p).reduce((t, x) => t + (x.b - x.a) * (x.y1 - x.y0), 0), now = area(r);
  return (r.openings || []).find(d => (d.type === 'door' || d.type === 'arch') && openingIssue(r, d) && area({ ...r, openings: r.openings.filter(x => x !== d) }) > now + 1);
}
function roomBacksplash(r, p) { const runs = counterRuns(r); return roomWalls(r).flatMap(w => wallBacksplash(r, p, w, runs)); }

// ════════════════════════════
// 3D
// ════════════════════════════
function _box3D(group, mat, x, y, z, w, h, d, opts = {}) {
  if (w <= 0.01 || h <= 0.01 || d <= 0.01) return null;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x + w / 2, y + h / 2, z + d / 2);
  m.castShadow = opts.cast !== false; m.receiveShadow = true;
  group.add(m); return m;
}
// The same, from a shape's corners (rooms.js shapeOf): a box square to the room goes through
// _box3D exactly as before; one at an angle is turned to match (room model v2, turned islands)
function isAxisShape(pts) { return !pts || Math.abs(pts[0][0] - pts[1][0]) < 1e-9 || Math.abs(pts[0][1] - pts[1][1]) < 1e-9; }
function _shapeBox3D(group, mat, sh, y, h, opts = {}) {
  const q = sh.pts;
  if (isAxisShape(q)) return _box3D(group, mat, sh.x, y, sh.y, sh.w, h, sh.h, opts);
  const u = [q[1][0] - q[0][0], q[1][1] - q[0][1]], v = [q[3][0] - q[0][0], q[3][1] - q[0][1]];
  const a = Math.hypot(u[0], u[1]), b = Math.hypot(v[0], v[1]);
  if (a <= 0.01 || b <= 0.01 || h <= 0.01) return null;
  const m = new THREE.Mesh(new THREE.BoxGeometry(a, h, b), mat);
  m.position.set(q[0][0] + (u[0] + v[0]) / 2, y + h / 2, q[0][1] + (u[1] + v[1]) / 2);
  m.rotation.y = -Math.atan2(u[1], u[0]);
  m.castShadow = opts.cast !== false; m.receiveShadow = true;
  group.add(m); return m;
}
// A flat polygon (room inches) raised from y to y + h: mitered tops, tapered fillers
function _prism3D(group, mat, pts, y, h, opts = {}) {
  let P = pts.map(q => [q[0], -q[1]]);
  if (P.reduce((a, q, i) => { const n = P[(i + 1) % P.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0) < 0) P = P.reverse();   // faces outward
  const sh = new THREE.Shape();
  P.forEach((q, i) => i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }), mat);
  m.rotation.x = -Math.PI / 2; m.position.y = y;
  m.castShadow = opts.cast !== false; m.receiveShadow = true;
  group.add(m); return m;
}
// Countertops, sink bowls, end panels, crown and light rail for a room
function buildCountersAndTrim3D(r, p) {
  const g = new THREE.Group();
  const ct = projectCounter(p);
  const fin = counterFinishTexture(ct.material, counterColor(ct)), IN = fin.inches;
  const rough = ct.material === 'butcher' ? 0.62 : ct.material === 'laminate' ? 0.5 : ct.material === 'granite' ? 0.22 : 0.28;
  // Texture to scale (one tile per IN inches). Butcher-block strips run along the longer side.
  const counterMat = (w, d) => {
    const t = fin.tex.clone(); t.needsUpdate = true;
    if (d > w) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; t.repeat.set(d / IN, w / IN); }
    else t.repeat.set(w / IN, d / IN);
    return new THREE.MeshStandardMaterial({ map: t, roughness: rough, metalness: 0.02 });
  };
  // A mitered top's texture coordinates are in inches
  const counterMatInches = () => { const m = counterMat(1, 1); m.map.rotation = 0; m.map.repeat.set(1 / IN, 1 / IN); return m; };
  const show = layers.bases;
  if (show) {
    counterRuns(r).forEach(run => {
      const R = run.rect; if (!R) return;
      if (run.poly) _prism3D(g, counterMatInches(), run.poly, run.top, COUNTER_T);   // mitered at an angled corner
      else _shapeBox3D(g, counterMat(R.w, R.h), R, run.top, COUNTER_T);
      run.sinks.forEach(s => sinkBowl(run.wall, s, run.top));
    });
    // Sink: an undermount bowl cut into the top, 4"–20" out from the wall (or the cabinet backs on an island)
    function sinkBowl(wall, s, top) {
      const bw = Math.min(30, s.width - 6); if (bw < 8) return;
      const f = wallFrame(r, wall); if (!f) return;
      const a = (s.offset || 0) + (s.width - bw) / 2, b = a + bw;
      _shapeBox3D(g, new THREE.MeshStandardMaterial({ color: 0x8e979f, roughness: 0.35, metalness: 0.35 }),
        shapeOf(frameQuad(f, a, b, 4, 20)), top + COUNTER_T - 0.05, 0.12, { cast: false });
    }
    islandCounterRects(r).forEach(c => _shapeBox3D(g, counterMat(c.w, c.h), c, c.top, COUNTER_T));
    (r.islands || []).forEach(isl => islandItems(r, isl).filter(i => i.type === 'sink' && layerShowsItem(i)).forEach(s => sinkBowl(s.wall, s, 34.5)));
    // Backsplash: a thin layer on the wall above each run
    roomBacksplash(r, p).forEach(pc => {
      const R = wallStripRect(r, pc.wall, pc.a, pc.b, 0.4); if (!R) return;
      let mat; const bk = backsplashKind(ct);
      if (bk === 'subway') {
        const st = subwayTileTexture(backsplashColor(ct)), t = st.tex.clone(); t.needsUpdate = true;
        t.repeat.set(Math.max(R.w, R.h) / st.w, (pc.y1 - pc.y0) / st.h);      // to scale: 3" × 6" tiles
        t.offset.set(0, 0);
        mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.16, metalness: 0.02 });
      } else if (bk === 'painted') {
        mat = new THREE.MeshStandardMaterial({ color: backsplashColor(ct), roughness: 0.85 });
      } else mat = counterMat(Math.max(R.w, R.h), pc.y1 - pc.y0);
      _shapeBox3D(g, mat, R, pc.y0, pc.y1 - pc.y0, { cast: false });
    });
  }
  // Tapered fillers at angled corners (anglejoints.js), in the cabinets' finish
  if (layers.bases && typeof angleFillers === 'function' && ownedOutline(r)) angleFillers(r).forEach(af => {
    const sw = doorStyleInfo(af.between[0].styleOverride || p.style).swatch;
    _prism3D(g, new THREE.MeshStandardMaterial({ color: shade3D(sw, -4), roughness: 0.6 }), af.pts, TOE_KICK_H, af.height - TOE_KICK_H);
  });
  // Finished end panels (in the door style's finish)
  endPanels(r).forEach(pn => {
    const isUpper = pn.bottom >= 40; if (isUpper ? !layers.uppers : !layers.bases) return;
    const R = wallStripRect(r, pn.wall, pn.a, pn.b, pn.depth); if (!R) return;
    const info = doorStyleInfo(p.style);
    _shapeBox3D(g, new THREE.MeshStandardMaterial({ color: shade3D(info.swatch, -4), roughness: 0.5 }), R, pn.bottom, pn.top - pn.bottom);
  });
  // Riser and crown molding on the uppers and tall cabinets; light rail under the uppers
  const riserOn = ct.riser && ct.riser !== 'none';
  if (layers.uppers && (ct.crown || riserOn)) {
    const mat = new THREE.MeshStandardMaterial({ color: shade3D(doorStyleInfo(p.style).swatch, -6), roughness: 0.5 });
    const riserMat = new THREE.MeshStandardMaterial({ color: shade3D(doorStyleInfo(p.style).swatch, -2), roughness: 0.5 }), lineKit = {};
    const done = new Set(), line = m => { if (m && typeof outlineMesh3D === 'function') outlineMesh3D(m, lineKit); };
    // A strip along the wall, cut back around any angled corner upper, which gets its own piece
    const strip = (run, A, B, depth, y, h, m, key, outline) => {
      const d = trimAroundDiag(r, run, A, B, depth);
      if (d.B - d.A > 0.01) { const R = wallStripRect(r, run.wall, d.A, d.B, depth); if (R) { const s = _shapeBox3D(g, m, R, y, h); if (outline) line(s); } }
      d.pieces.forEach(pc => { if (done.has(key + pc.id)) return; done.add(key + pc.id); const s = _prism3D(g, m, pc.pts, y, h); if (outline) line(s); });
    };
    crownRuns(r).forEach(run => {
      const t = runTrim(ct, r, run);
      if (t.rise > 0.01) strip(run, t.riserA, t.riserB, run.depth + FRONT_T, run.top, t.rise - (t.lapped ? 0.1 : 0), riserMat, 'r', true);   // (its top tucked just under a lapped crown's)
      if (ct.crown && t.crownFits) strip(run, t.crownA, t.crownB, run.depth + FRONT_T + CROWN_PROJ, t.crownBottom, CROWN_H, mat, 'c', t.lapped);
    });
  }
  if (layers.uppers && ct.lightRail) {
    const mat = new THREE.MeshStandardMaterial({ color: shade3D(doorStyleInfo(p.style).swatch, -6), roughness: 0.5 });
    upperRuns(r).forEach(run => {
      const R = wallStripRect(r, run.wall, run.a, run.b, run.depth + FRONT_T + 0.5);
      if (R) _shapeBox3D(g, mat, R, run.bottom - LIGHT_RAIL_H, LIGHT_RAIL_H, { cast: false });
    });
  }
  return g;
}

// ════════════════════════════
// ELEVATION
// ════════════════════════════
function drawElevCountersAndTrim(ctx, r, p, wall, scale, floorY, eX, PDF) {
  const ct = projectCounter(p), mat = { base: counterColor(ct) }, bk = backsplashKind(ct), bsCol = backsplashColor(ct);
  const band = (a, b, bottom, top, fill, stroke) => {
    const x = eX(a, b - a), y = floorY - top * scale;
    ctx.fillStyle = fill; ctx.fillRect(x, y, (b - a) * scale, (top - bottom) * scale);
    ctx.strokeStyle = stroke; ctx.lineWidth = PDF ? 1.2 : 1; ctx.strokeRect(x, y, (b - a) * scale, (top - bottom) * scale);
  };
  const finish = PDF ? '#FFFFFF' : doorStyleInfo(p.style).swatch;
  // An island side: the island's top across the whole side, with the overhang past each end
  const isl = islandOfWall(r, wall);
  if (isl && layers.bases) {
    const sd = parseIslandWall(wall).side, len = wallLength(r, wall);
    const L = islandOverhang(isl, { s: 'w', n: 'e', e: 's', w: 'n' }[sd]) || COUNTER_SIDE, R = islandOverhang(isl, { s: 'e', n: 'w', e: 'n', w: 's' }[sd]) || COUNTER_SIDE;
    band(-L, len + R, 34.5, 34.5 + COUNTER_T, PDF ? '#E5E5E5' : mat.base, PDF ? '#1a1a1a' : '#475569');
    const oh = islandOverhang(isl, sd);
    if (oh && !wallItems(r, wall).length) {        // (on the panel; a side with cabinets has no room for it)
      ctx.fillStyle = PDF ? '#333333' : '#92400E'; ctx.font = '10px Impact, Anton, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`Seating: ${fmtFrac(oh)} overhang toward you`, eX(0, len) + len * scale / 2, floorY - 26 * scale);
    }
  }
  if (layers.bases) {
    endPanels(r).filter(pn => pn.wall === wall && pn.bottom < 40).forEach(pn => band(pn.a, pn.b, pn.bottom, pn.top, finish, PDF ? '#1a1a1a' : '#64748B'));
    counterRuns(r).filter(run => run.wall === wall).forEach(run => {
      band(run.fullA, run.fullB, run.top, run.top + COUNTER_T, PDF ? '#E5E5E5' : mat.base, PDF ? '#1a1a1a' : '#475569');
    });
    { // Backsplash: 4" in the counter color, subway tile (with the tile pattern) or a painted wall
      wallBacksplash(r, p, wall).forEach(pc => {
        const full = bk === 'subway';
        band(pc.a, pc.b, pc.y0, pc.y1, PDF ? (full ? '#F7F7F7' : '#EFEFEF') : (bk === '4in' ? mat.base : bsCol), PDF ? '#555555' : '#94A3B8');
        if (full) {
          const x0 = eX(pc.a, pc.b - pc.a), x1 = x0 + (pc.b - pc.a) * scale, yb = floorY - pc.y0 * scale, yt = floorY - pc.y1 * scale;
          ctx.save(); ctx.beginPath(); ctx.rect(x0, yt, x1 - x0, yb - yt); ctx.clip();
          ctx.strokeStyle = PDF ? '#CCCCCC' : (finLum(finRgb(bsCol)) > 0.5 ? 'rgba(100,110,125,0.45)' : 'rgba(230,230,230,0.55)'); ctx.lineWidth = 0.6;
          for (let row = 0, yy = yb; yy > yt; row++, yy -= 3 * scale) {
            ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
            for (let xx = x0 + (row % 2 ? 3 : 0) * scale; xx < x1; xx += 6 * scale) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - 3 * scale); ctx.stroke(); }
          }
          ctx.restore();
        }
      });
    }
  }
  if (layers.uppers) {
    endPanels(r).filter(pn => pn.wall === wall && pn.bottom >= 40).forEach(pn => band(pn.a, pn.b, pn.bottom, pn.top, finish, PDF ? '#1a1a1a' : '#64748B'));
    crownRuns(r).filter(run => run.wall === wall).forEach(run => {
      const t = runTrim(ct, r, run);
      if (t.rise > 0.01) band(t.riserA, t.riserB, run.top, run.top + t.rise, finish, PDF ? '#1a1a1a' : '#64748B');
      if (ct.crown && t.crownFits) band(t.crownA, t.crownB, t.crownBottom, t.crownBottom + CROWN_H, finish, PDF ? '#1a1a1a' : '#64748B');
    });
    if (ct.lightRail) upperRuns(r).filter(run => run.wall === wall).forEach(run => band(run.a, run.b, run.bottom - LIGHT_RAIL_H, run.bottom, finish, PDF ? '#1a1a1a' : '#64748B'));
  }
}

// Angled corner uppers (Diagonal Corner Wall, DCW): the crown and riser follow the angled
// front instead of squaring off the corner (sister, 2026-12-14). A run that covers one stops
// its straight strip a little past the cabinet, and a five-sided piece fills the corner,
// mitered to the straight runs. `stripDepth` = how far the strip reaches from the wall.
function diagCornersOnRun(r, run) {
  const out = [];
  (r.cabinets || []).forEach(c => {
    if (c.type !== 'diagWall') return;
    const ci = cornerInfo(r, c); if (!ci || !ci.w2) return;
    let a, atStart;
    if (run.wall === c.wall) { a = c.offset || 0; atStart = ci.atStart; }
    else if (run.wall === ci.w2) { a = ci.w2Off; atStart = ci.w2AtStart; }
    else return;
    const b = a + c.width;
    if (run.a > a + 0.5 || run.b < b - 0.5) return;                            // not part of this run
    if (Math.abs(itemVerticalRange(c)[1] - run.top) > 0.5) return;            // a different top height
    out.push({ cab: c, ci, a, b, atStart });
  });
  return out;
}
function trimAroundDiag(r, run, A, B, stripDepth) {
  const pieces = [];
  diagCornersOnRun(r, run).forEach(d => {
    const S = d.ci.S, L = d.ci.leg, e = Math.max(0, stripDepth - L), Sx = S + e * (Math.SQRT2 - 1);
    if (d.atStart) A = Math.max(A, d.a + Sx); else B = Math.min(B, d.b - Sx);
    pieces.push({ id: d.cab.id, pts: [[0, 0], [Sx, 0], [Sx, L + e], [L + e, Sx], [0, Sx]].map(q => cornerPt(d.ci, q[0], q[1])),
      front: Math.SQRT2 * Math.max(0, Sx - L - e) });                         // the angled face, in inches
  });
  return { A, B, pieces };
}

// ════════════════════════════
// CROWN & RISER ON THE QUOTE (linear feet)
// ════════════════════════════
// Counted from the plan: every run's crown (with the returns around open ends) and riser,
// in inches. Risers are kept apart by height, since a 3" and a 6" riser are priced apart.
// → [{ key, kind: 'crownMolding' | 'riser', h, inches }]
function crownRiserFootage(p) {
  if (!p) return [];
  const ct = projectCounter(p), out = new Map();
  const add = (key, kind, h, inches) => { const e = out.get(key) || { key, kind, h, inches: 0 }; e.inches += inches; out.set(key, e); };
  p.rooms.forEach(r => { const seen = new Set(); crownRuns(r).forEach(run => {
    const t = runTrim(ct, r, run);
    const ends = (run.startFree ? 1 : 0) + (run.endFree ? 1 : 0);
    // An angled corner upper: the straight runs stop short of it, plus its angled face once
    const along = (A, B, depth, key) => { const d = trimAroundDiag(r, run, A, B, depth);
      let x = Math.max(0, d.B - d.A); d.pieces.forEach(pc => { if (!seen.has(key + pc.id)) { seen.add(key + pc.id); x += pc.front; } }); return x; };
    if (ct.crown && t.crownFits) add('crown', 'crownMolding', null, along(t.crownA, t.crownB, run.depth + FRONT_T + CROWN_PROJ, 'c') + ends * (run.depth + FRONT_T + CROWN_PROJ));
    if (t.rise > 0.01) { const h = Math.round(t.rise * 8) / 8; add('riser:' + h, 'riser', h, along(t.riserA, t.riserB, run.depth + FRONT_T, 'r') + ends * (run.depth + FRONT_T)); }
  }); });
  return [...out.values()].sort((a, b) => (a.kind === b.kind ? (a.h || 0) - (b.h || 0) : a.kind === 'crownMolding' ? -1 : 1));
}
// Price per foot from the company's price list, in the project's finish. A list prices crown and
// risers by the piece (an 8 ft stick = length 96) or by the foot (length 12); risers by height too,
// and a riser between list heights is priced as the next height up. Nothing on the list → null.
// (MSRP-based finishes get their MSRP % like the cabinets. Markup isn't added: the rep can type
// the selling price per foot in the Quote window.)
function trimListPerFoot(p, kind, h) {
  if (!p || !pricingAllowed()) return null;
  const ov = companyProfile.price_overrides && companyProfile.price_overrides[kind];
  if (!ov || typeof ov !== 'object') return null;
  const style = p.style;
  const c = Object.keys(ov).map(k => { const [len, hh] = k.split('x').map(parseFloat); return { k, len, hh }; })
    .filter(x => isFinite(x.len) && x.len > 0 && ov[x.k] && ov[x.k][style] != null && isFinite(parseFloat(ov[x.k][style])))
    .filter(x => kind !== 'riser' || (isFinite(x.hh) && x.hh >= h - 1e-6))
    .sort((a, b) => kind === 'riser' && a.hh !== b.hh ? a.hh - b.hh : Math.abs(a.len - 96) - Math.abs(b.len - 96));
  if (!c.length) return null;
  let price = parseFloat(ov[c[0].k][style]);
  const b = priceBasis(style);
  if (b && b.kind === 'msrp') price *= 1 + (parseFloat(b.adj) || 0) / 100;
  return price / (c[0].len / 12);
}
// Quote lines: feet counted from the plan (the rep can type another number), price per foot
// typed in the Quote window or, if left blank, from the price list. Saved on p.trimAuto[key].
// → [{ key, label, kind, h, feet, auto, each, listEach, total }] (lines switched off are left out)
function crownRiserLines(p) {
  if (!p) return [];
  const saved = p.trimAuto || {};
  return crownRiserFootage(p).map(f => {
    const s = saved[f.key] || {}; if (s.off) return null;
    const auto = Math.ceil(f.inches / 12 - 1e-6);
    const feet = s.qty != null && s.qty !== '' ? parseFloat(s.qty) || 0 : auto;
    if (!feet) return null;
    const listEach = trimListPerFoot(p, f.kind, f.h);
    const each = s.each != null && s.each !== '' ? parseFloat(s.each) : listEach;
    const label = f.kind === 'crownMolding' ? 'Crown molding' : `Riser, ${fmtFrac(f.h)} high`;
    return { key: f.key, label, kind: f.kind, h: f.h, feet, auto, each, listEach, total: each != null ? each * feet : null };
  }).filter(Boolean);
}
function crownRiserTotal(p) { return crownRiserLines(p).reduce((t, l) => t + (l.total || 0), 0); }

// ════════════════════════════
// PANEL: Finishes tab (countertop, backsplash, crown and trim)
// ════════════════════════════
// Color of a finish, from the swatches or the color picker. `live` = the picker is still being
// dragged: redraw (at most every 150 ms) but save once it's let go.
let _finLiveTimer = null;
function finishColor(target, hex, live) {
  const p = activeProj(); if (!p || !/^#[0-9a-f]{6}$/i.test(hex)) return;
  if (target === 'floor') {
    const sc = projectScene(p); p.scene = { ...sc, floorColors: { ...(sc.floorColors || {}), [sc.floor]: hex } };
  } else {
    const ct = projectCounter(p);
    if (target === 'counter') p.countertop = { ...ct, colors: { ...(ct.colors || {}), [ct.material]: hex } };
    else p.countertop = { ...ct, bsColors: { ...(ct.bsColors || {}), [backsplashKind(ct)]: hex } };
  }
  const redraw = () => { _finLiveTimer = null; if (state.viewMode === '3d') renderIsometric(); else renderAll(); };
  if (live) { if (!_finLiveTimer) _finLiveTimer = setTimeout(redraw, 150); return; }
  clearTimeout(_finLiveTimer); _finLiveTimer = null;
  persist(); syncCountertopPanel(); if (typeof syncScenePanel === 'function') syncScenePanel();
  renderAll(); if (state.viewMode === '3d') renderIsometric();
}
// Swatch buttons + the color picker for one finish
function renderFinishSwatches(elId, pickerId, target, presets, current) {
  const el = document.getElementById(elId), pk = document.getElementById(pickerId);
  if (pk) pk.value = current;
  if (!el) return;
  el.innerHTML = (presets || []).map(([label, hex]) =>
    `<button type="button" class="fin-swatch${hex.toLowerCase() === String(current).toLowerCase() ? ' active' : ''}" style="background:${hex}" title="${escHtml(label)}" aria-label="${escHtml(label)}" onclick="finishColor('${target}', '${hex}')"></button>`).join('');
}
let _riserCustom = false;   // "Custom height" is picked, even while the number matches a listed one
function hasRiser(ct) { return !!ct.riser && ct.riser !== 'none'; }
function setCountertop(key, value) {
  const p = activeProj(); if (!p) return;
  const was = projectCounter(p), next = { ...was, [key]: value };
  // Crown over a riser is laid over its face. A job that already had both keeps the look (and the
  // riser height) it was quoted with until someone ticks the box.
  if ((key === 'crown' || key === 'riser') && was.crownLap == null && !(was.crown && hasRiser(was))) next.crownLap = true;
  p.countertop = next;
  persist(); syncCountertopPanel();
  renderAll(); if (state.viewMode === '3d') renderIsometric();
}
// The riser menu, in the side panel and in the pop-up you get by double-clicking the trim
function riserMenuValue(ct) { const v = String(ct.riser || 'none'); return !hasRiser(ct) ? 'none' : v !== 'ceiling' && (_riserCustom || !RISER_CHOICES.includes(v)) ? 'custom' : v; }
function setRiserChoice(v) {
  const p = activeProj(); if (!p) return;
  _riserCustom = v === 'custom';
  const now = parseFloat(projectCounter(p).riser);
  setCountertop('riser', v === 'custom' ? String(now > 0 ? now : 5) : v);
}
function setRiserHeight(text) {           // a typed height, to the nearest 1/8"
  const p = activeProj(); if (!p) return;
  const n = parseInches(text); _riserCustom = true;
  if (!(n > 0)) { syncCountertopPanel(); return; }
  setCountertop('riser', String(Math.min(48, Math.max(0.5, Math.round(n * 8) / 8))));
}
// What the crown and riser do together, in words
function trimHint(p, r) {
  const ct = projectCounter(p); if (!hasRiser(ct)) return '';
  const runs = r ? crownRuns(r).map(run => ({ run, t: runTrim(ct, r, run) })) : [];
  if (ct.crown && runs.some(x => !x.t.crownFits && x.run.top + CROWN_H <= (r.ceilingHeight || 96))) return 'There is no room for the crown above a riser this tall, so some cabinets have none.';
  if (ct.riser !== 'ceiling' && runs.some(x => x.t.rise < parseFloat(ct.riser) - 0.01)) return 'The riser stops at the ceiling.';
  if (!ct.crown || !ct.crownLap || ct.riser === 'ceiling') return '';
  const show = parseFloat(ct.riser) - CROWN_H;
  return show > 0.01 ? `The crown covers the top ${fmtFrac(CROWN_H)} of the riser, so ${fmtFrac(show)} shows below it.` : `The crown covers the whole riser. Choose more than ${fmtFrac(CROWN_H)} to see some of it.`;
}
// Is this spot on a wall's elevation (inches along the wall, inches off the floor) on the riser or crown?
function trimAt(r, p, wall, along, height) {
  const ct = projectCounter(p);
  return layers.uppers && (ct.crown || hasRiser(ct)) && crownRuns(r).some(run => {
    if (run.wall !== wall) return false;
    const t = runTrim(ct, r, run), crown = ct.crown && t.crownFits;
    const top = Math.max(run.top + t.rise, crown ? t.crownBottom + CROWN_H : 0);
    return top > run.top && height >= run.top && height <= top && along >= (crown ? t.crownA : t.riserA) && along <= (crown ? t.crownB : t.riserB);
  });
}
function syncCountertopPanel() {
  const p = activeProj(); if (!p) return;
  const ct = projectCounter(p);
  const sel = document.getElementById('ct-material'); if (sel) sel.value = ct.material;
  const bs = document.getElementById('ct-backsplash'); if (bs) bs.value = backsplashKind(ct);
  renderFinishSwatches('ct-swatches', 'ct-color', 'counter', COUNTER_COLOR_PRESETS[ct.material], counterColor(ct));
  const bk = backsplashKind(ct), bsRow = document.getElementById('bs-color-row');
  if (bsRow) bsRow.style.display = bk === 'subway' || bk === 'painted' ? '' : 'none';
  if (bk === 'subway' || bk === 'painted') renderFinishSwatches('bs-swatches', 'bs-color', 'backsplash', BACKSPLASH_COLOR_PRESETS[bk], backsplashColor(ct));
  const cr = document.getElementById('ct-crown'); if (cr) cr.checked = !!ct.crown;
  const rs = document.getElementById('ct-riser'); if (rs) rs.value = riserMenuValue(ct);
  const show = (id, on) => { const el = document.getElementById(id); if (el) el.style.display = on ? '' : 'none'; };
  show('ct-riser-h-row', riserMenuValue(ct) === 'custom'); show('ct-lap-row', ct.crown && hasRiser(ct));
  const rh = document.getElementById('ct-riser-h'); if (rh) rh.value = hasRiser(ct) && ct.riser !== 'ceiling' ? fmtFrac(parseFloat(ct.riser)).replace('"', '') : '';
  const lap = document.getElementById('ct-crownlap'); if (lap) lap.checked = !!ct.crownLap;
  const th = document.getElementById('ct-trim-hint'); if (th) { th.textContent = [trimHint(p, activeRoom()), hasRiser(ct) || ct.crown ? 'You can also double-click the trim in the Elevation view.' : ''].filter(Boolean).join(' '); }
  const lr = document.getElementById('ct-lightrail'); if (lr) lr.checked = !!ct.lightRail;
  // Say so when the chosen backsplash has nowhere to go, or isn't visible in this view
  const bh = document.getElementById('bs-hint'), rm = activeRoom();
  const cut = bh && bk !== 'none' && rm ? backsplashDoor(rm, p) : null;
  if (cut) bh.innerHTML = `<span style="color:#b45309;font-weight:600;">The backsplash stops at a ${escHtml(fmtFrac(cut.width))} ${cut.type === 'door' ? 'door' : 'opening'} behind the cabinets on the ${escHtml(wallName(rm, cut.wall).replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()))}.</span> If there is no ${cut.type === 'door' ? 'door' : 'opening'} there, remove it.${READ_ONLY ? '' : ` <button type="button" class="btn btn-secondary btn-sm" style="margin-top:4px;" onclick="removeOpening('${cut.id}')">Remove ${cut.type === 'door' ? 'door' : 'opening'}</button>`}`;
  else if (bh) bh.textContent = bk === 'none' || !rm ? '' : roomBacksplash(rm, p).length ? 'The backsplash shows in the Elevation and 3D views.'
    : 'This room has no countertop against a wall yet. Add base cabinets, and the backsplash will appear above them.';
  if (typeof syncFloorPanel === 'function') syncFloorPanel();           // camera3d.js
  if (typeof syncMaterialsPanel === 'function') syncMaterialsPanel();   // materials.js
  if (typeof syncPanelValues === 'function') syncPanelValues();         // panel.js
  const st = document.getElementById('ct-stats');
  if (st) st.textContent = ct.linearFt ? `≈ ${ct.linearFt} linear ft · ${ct.sqFt} sq ft of countertop (all rooms)` : 'No base cabinets yet.';
}
