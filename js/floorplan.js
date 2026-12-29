// My Cabinet Planner — js/floorplan.js
// Floor plan drawing, print ruler, measure tool, island clearance.
// Loaded by app.html as a classic script (shared global scope, same as when this was
// inline). Load order matters — see the <script> list at the bottom of app.html.

// ════════════════════════════
// RULER HELPER
// ════════════════════════════
function drawRuler(ctx, originX, originY, totalInches, scale, vertical, fromFloor) {
  const RULER_W = 28;
  ctx.save();

  // Background
  ctx.fillStyle = '#f8fafc';
  if (!vertical) {
    ctx.fillRect(originX, originY - RULER_W, totalInches * scale, RULER_W);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(originX, originY - 1, totalInches * scale, 1);
  } else {
    ctx.fillRect(originX - RULER_W, originY, RULER_W, totalInches * scale);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(originX - 1, originY, 1, totalInches * scale);
  }

  // Determine tick density based on scale
  const minPixPerTick = 18;
  const tickIntervals = [1, 2, 3, 6, 12, 24];
  const tickStep = tickIntervals.find(t => t * scale >= minPixPerTick) || 24;

  for (let inch = 0; inch <= totalInches; inch += tickStep) {
    const px = inch * scale;
    const isFoot   = inch % 12 === 0;
    const isHalf   = inch % 6  === 0 && !isFoot;
    const tickLen  = isFoot ? 14 : isHalf ? 8 : 5;
    const showLabel = isFoot;
    const ft  = Math.floor(inch / 12);
    const inn = inch % 12;
    const label = fromFloor
      ? (() => { const ri = totalInches - inch; const rft = Math.floor(ri/12); const rin = ri%12; return rin ? `${rft}'${rin}"` : `${rft}'`; })()
      : (inn === 0 ? `${ft}'` : `${ft}'${inn}"`);

    ctx.strokeStyle = isFoot ? '#64748b' : '#94a3b8';
    ctx.lineWidth   = isFoot ? 1 : 0.6;

    if (!vertical) {
      ctx.beginPath(); ctx.moveTo(originX+px, originY-tickLen); ctx.lineTo(originX+px, originY); ctx.stroke();
      if (showLabel) {
        ctx.fillStyle = '#334155'; ctx.font = `9px Impact, Anton, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(label, originX+px, originY-RULER_W+3);
      }
    } else {
      ctx.beginPath(); ctx.moveTo(originX-tickLen, originY+px); ctx.lineTo(originX, originY+px); ctx.stroke();
      if (showLabel) {
        ctx.fillStyle = '#334155'; ctx.font = `9px Impact, Anton, sans-serif`;
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(label, originX-4, originY+px);
      }
    }
  }
  ctx.restore();
}

// ════════════════════════════
// MEASURE TOOL
// ════════════════════════════
const measureState = { active: false, pending: null, lines: [], hoverPt: null };

function toggleMeasure() {
  measureState.active = !measureState.active;
  measureState.pending = null;
  measureState.hoverPt = null;
  document.getElementById('measure-btn').classList.toggle('active', measureState.active);
  const canvas = document.getElementById('floor-plan');
  canvas.style.cursor = measureState.active ? 'crosshair' : 'default';
  renderCanvas();
}

function clearMeasurements() {
  measureState.lines = [];
  measureState.pending = null;
  measureState.hoverPt = null;
  document.getElementById('measure-clear-btn').style.display = 'none';
  renderCanvas();
}

function canvasPtToRoom(clientX, clientY, canvas, RX, RY, scale) {
  const rect = canvas.getBoundingClientRect();
  // Account for CSS display size vs canvas internal resolution
  const cssScaleX = canvas.width  / rect.width;
  const cssScaleY = canvas.height / rect.height;
  const mx = (clientX - rect.left) * cssScaleX;
  const my = (clientY - rect.top)  * cssScaleY;
  return {
    x: Math.round((mx - RX) / scale),
    y: Math.round((my - RY) / scale)
  };
}

function measureDist(p1, p2) {
  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  return Math.round(Math.sqrt(dx*dx + dy*dy));
}

function fmtMeasure(inches) {
  const ft = Math.floor(inches / 12);
  const inn = inches % 12;
  if (ft === 0) return `${inn}"`;
  if (inn === 0) return `${ft}'`;
  return `${ft}' ${inn}"`;
}

function drawMeasurements(ctx, RX, RY, scale) {
  const allLines = [...measureState.lines];
  // Add live rubber-band if pending + hover
  if (measureState.pending && measureState.hoverPt) {
    allLines.push({ p1: measureState.pending, p2: measureState.hoverPt, live: true });
  }
  allLines.forEach(line => {
    const x1 = RX + line.p1.x * scale, y1 = RY + line.p1.y * scale;
    const x2 = RX + line.p2.x * scale, y2 = RY + line.p2.y * scale;
    const dist = measureDist(line.p1, line.p2);
    const mx = (x1+x2)/2, my = (y1+y2)/2;

    // Line
    ctx.save();
    ctx.strokeStyle = line.live ? '#3b82f6' : '#1e40af';
    ctx.lineWidth   = line.live ? 1.5 : 2;
    ctx.setLineDash(line.live ? [6,4] : []);
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    ctx.setLineDash([]);

    // End-point ticks
    const ang = Math.atan2(y2-y1, x2-x1) + Math.PI/2;
    [x1,x2].forEach((ex,i) => {
      const ey = i===0 ? y1 : y2;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(ang)*6, ey + Math.sin(ang)*6);
      ctx.lineTo(ex - Math.cos(ang)*6, ey - Math.sin(ang)*6);
      ctx.stroke();
    });

    // Distance label pill
    const label = fmtMeasure(dist);
    ctx.font = '11px Impact, Anton, sans-serif';
    const tw = ctx.measureText(label).width;
    const pw = tw + 14, ph = 20, pr = 6;
    ctx.fillStyle = line.live ? '#3b82f6' : '#1e40af';
    ctx.beginPath();
    ctx.roundRect(mx-pw/2, my-ph/2, pw, ph, pr);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, mx, my);

    // Start dot
    ctx.fillStyle = line.live ? '#3b82f6' : '#1e40af';
    ctx.beginPath(); ctx.arc(x1,y1,4,0,Math.PI*2); ctx.fill();
    if (!line.live) { ctx.beginPath(); ctx.arc(x2,y2,4,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
  });

  // Pending start dot pulse
  if (measureState.pending && !measureState.hoverPt) {
    const px = RX + measureState.pending.x * scale;
    const py = RY + measureState.pending.y * scale;
    ctx.save();
    ctx.fillStyle = '#3b82f6'; ctx.globalAlpha = 0.3;
    ctx.beginPath(); ctx.arc(px,py,10,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1e40af';
    ctx.beginPath(); ctx.arc(px,py,4,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
}

// ════════════════════════════
// ISLAND CLEARANCE HELPER
// ════════════════════════════
function calcIslandClearance(isl, r) {
  const { w: roomW, h: roomH } = roomSize(r);
  const ct = islandCounterRect(isl);                  // measured from the countertop edge (seating overhang included)
  const ix1 = ct.x, iy1 = ct.y, ix2 = ct.x + ct.w, iy2 = ct.y + ct.h;
  // A peninsula's joined end (4.2): whatever it's joined to (on the far side of that end) doesn't count
  const near = sh => { if (!beyondJoinedEnd(isl, sh)) minClear = Math.min(minClear, shapeDistance(ct, sh)); };

  let minClear = Math.min(ix1, iy1, roomW-ix2, roomH-iy2); // wall distances
  if (ownedOutline(r)) {   // a room that has switched over: its real walls (open sides don't count)
    minClear = Infinity;
    roomWallSegs(r).filter(sg => sg.kind !== 'open').forEach(sg => near(shapeOf([sg.a, sg.b])));
    if (!isFinite(minClear)) minClear = 999;
  } else if (islandRot(isl) || isl.joined) {   // turned or joined: the room's four walls as lines
    minClear = Infinity;
    [[[0, 0], [roomW, 0]], [[roomW, 0], [roomW, roomH]], [[0, roomH], [roomW, roomH]], [[0, 0], [0, roomH]]].forEach(sg => near(shapeOf(sg)));
    if (!isFinite(minClear)) minClear = 999;
  }

  // Cabinet and floor-appliance footprints (not the ones built into this island; uppers don't block the floor)
  const own = new Set(islandItems(r, isl).map(i => i.id));
  [...(r.cabinets||[]), ...(r.appliances||[])].forEach(it => {
    if (own.has(it.id) || !(CATALOG[it.type] || APPLIANCES[it.type])) return;
    if (APPLIANCES[it.type] && APPLIANCES[it.type].wallMount) return;
    if (itemVerticalRange(it)[0] > 20) return;
    itemRects(r, it).forEach(near);
  });

  // Other islands
  (r.islands||[]).forEach(other => {
    if (other.id === isl.id) return;
    near(islandCounterRect(other));
  });

  return Math.round(Math.max(0, minClear));
}

// ════════════════════════════
// RENDER: FLOOR PLAN
// ════════════════════════════
function renderCanvas() {
  const canvas = document.getElementById('floor-plan');
  const ctx = canvas.getContext('2d');
  const r = activeRoom();
  if (!r) { ctx.clearRect(0,0,canvas.width,canvas.height); return; }
  const scale    = CANVAS_SCALE;
  const { w: roomW, h: roomH } = roomSize(r);
  const PDF = !!window._pdfMode; // true only while a PDF export captures this canvas
  const PAD = 68;
  canvas.width  = Math.max(roomW * scale + PAD*2, 380);
  canvas.height = Math.max(roomH * scale + PAD*2, 280);
  const RX = PAD, RY = PAD, RW = roomW*scale, RH = roomH*scale;
  vpGeom.floor = { originX: RX, originY: RY, wIn: roomW, hIn: roomH, scale, vertUp: false };

  // Canvas background
  ctx.fillStyle = '#F1F5F9'; ctx.fillRect(0,0,canvas.width,canvas.height);
  // Drawing a new room (shapeedit.js): just the sheet and the drawing so far
  if (typeof roomDrawOn === 'function' && roomDrawOn()) { drawRoomDraft(ctx, scale, RX, RY, RW, RH); return; }

  // L-shape helper — build room polygon path
  // Room model v2 (roommodel.js): a room that has switched over is drawn from its own corners
  // and walls (any shape); the rest keep the rectangle / L drawing below, unchanged.
  const _own = ownedOutline(r);
  const _segs = _own ? roomWallSegs(r) : [];
  const _ld = _own ? null : getLShapeData(r);
  const _P = q => [RX + q[0]*scale, RY + q[1]*scale];
  function buildRoomPath() {
    ctx.beginPath();
    if (_own) {
      roomPolygonPts(r).forEach((q, i) => { const [cx, cy] = _P(q); i === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy); });
    } else if (_ld) {
      _ld.polygon.forEach(([px,py],i) => {
        const cx = RX+px*scale, cy = RY+py*scale;
        i===0 ? ctx.moveTo(cx,cy) : ctx.lineTo(cx,cy);
      });
    } else {
      ctx.rect(RX,RY,RW,RH);
    }
    ctx.closePath();
  }

  // Room fill (white, clipped to polygon)
  buildRoomPath(); ctx.fillStyle = '#FFFFFF'; ctx.fill();

  // Outside the room (inside its bounding box): hatched so it's clearly "not room"
  if (_own) {
    ctx.save();
    ctx.beginPath(); ctx.rect(RX, RY, RW, RH);
    roomPolygonPts(r).forEach((q, i) => { const [cx, cy] = _P(q); i === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy); });
    ctx.closePath(); ctx.clip('evenodd');
    ctx.fillStyle = '#D9E2EE'; ctx.fillRect(RX, RY, RW, RH);
    ctx.strokeStyle = '#B8C8DC'; ctx.lineWidth = 1;
    const _hStep = Math.max(14, scale*3);
    for (let _i = -RH; _i < RW + RH; _i += _hStep) { ctx.beginPath(); ctx.moveTo(RX + _i, RY); ctx.lineTo(RX + _i + RH, RY + RH); ctx.stroke(); }
    ctx.restore();
  }
  // L-shape: hatch the cut corner so it's clearly "not room"
  if (_ld) {
    const _c = _ld.corner, _sw1 = _ld.step1, _sw2 = _ld.step2;
    let _cx, _cy, _cw, _ch;
    if      (_c==='NE') { _cx=RX+_sw1.x*scale;  _cy=RY;                    _cw=_sw2.length*scale; _ch=_sw2.y*scale;      }
    else if (_c==='NW') { _cx=RX;                _cy=RY;                    _cw=_sw1.x*scale;      _ch=_sw2.y*scale;      }
    else if (_c==='SE') { _cx=RX+_sw1.x*scale;  _cy=RY+_sw2.y*scale;       _cw=_sw2.length*scale; _ch=RH-_sw2.y*scale;   }
    else                { _cx=RX;                _cy=RY+_sw2.y*scale;       _cw=_sw1.x*scale;      _ch=RH-_sw2.y*scale;   }
    // Slightly darker background
    ctx.fillStyle = '#D9E2EE'; ctx.fillRect(_cx, _cy, _cw, _ch);
    // Diagonal hatch lines to mark as "not room"
    ctx.save();
    ctx.beginPath(); ctx.rect(_cx, _cy, _cw, _ch); ctx.clip();
    ctx.strokeStyle = '#B8C8DC'; ctx.lineWidth = 1;
    const _hStep = Math.max(14, scale*3);
    for (let _i = -_ch; _i < _cw + _ch; _i += _hStep) {
      ctx.beginPath(); ctx.moveTo(_cx + _i, _cy); ctx.lineTo(_cx + _i + _ch, _cy + _ch); ctx.stroke();
    }
    ctx.restore();
  }

  // Grid clipped to room shape (Layers ▸ Grid)
  const GRID12 = 12*scale, GRID6 = 6*scale;
  if (layers.grid) {
  ctx.save(); buildRoomPath(); ctx.clip();
  // Minor 6" grid
  ctx.strokeStyle = '#F0F4F8'; ctx.lineWidth = 0.5;
  for (let x = RX; x <= RX+RW; x += GRID6) { ctx.beginPath(); ctx.moveTo(x,RY); ctx.lineTo(x,RY+RH); ctx.stroke(); }
  for (let y = RY; y <= RY+RH; y += GRID6) { ctx.beginPath(); ctx.moveTo(RX,y); ctx.lineTo(RX+RW,y); ctx.stroke(); }
  // Major 12" (foot) grid
  ctx.strokeStyle = '#DDE3EC'; ctx.lineWidth = 0.8;
  for (let x = RX; x <= RX+RW; x += GRID12) { ctx.beginPath(); ctx.moveTo(x,RY); ctx.lineTo(x,RY+RH); ctx.stroke(); }
  for (let y = RY; y <= RY+RH; y += GRID12) { ctx.beginPath(); ctx.moveTo(RX,y); ctx.lineTo(RX+RW,y); ctx.stroke(); }
  ctx.restore();
  }

  const _fitIds = new Set(roomFitProblems(r).map(x => x.item.id));
  const _flagRects = [];
  const cabs = r.cabinets.filter(layerShowsItem);   // Layers ▸ Base / Wall cabinets

  // Cabinets and appliances on a wall at an angle (room model v2, turned islands): drawn as
  // their real turned outline, label along the wall. Square walls keep the drawing below.
  const _quadPath = pts => { ctx.beginPath(); pts.forEach((q, i) => { const X = RX + q[0]*scale, Y = RY + q[1]*scale; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); };
  function drawAngledOnFloor(it, wall, isCab) {
    const f = wallFrame(r, wall); if (!f) return;
    const sh = itemRect(r, { ...it, wall }, isCab ? (it.depth || CATALOG[it.type].depth) : itemDepth(it)); if (!sh) return;
    const pts = sh.pts, upper = isCab ? itemLevel(it) === 'upper' : !!(APPLIANCES[it.type] || {}).wallMount;
    const color = isCab ? CATALOG[it.type].color : ((APPLIANCES[it.type] || {}).color || '#64748B');
    if (_fitIds.has(it.id)) _flagRects.push({ x: RX + sh.x*scale, y: RY + sh.y*scale, w: sh.w*scale, h: sh.h*scale });
    ctx.save();
    _quadPath(pts); ctx.globalAlpha = upper ? 0.15 : 0.88; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = upper || wall === state.activeWall ? color : 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
    if (upper) ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
    if (!upper) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.beginPath();
      ctx.moveTo(RX + pts[2][0]*scale, RY + pts[2][1]*scale); ctx.lineTo(RX + pts[3][0]*scale, RY + pts[3][1]*scale); ctx.stroke(); }
    const cx = RX + pts.reduce((a, q) => a + q[0], 0) / 4 * scale, cy = RY + pts.reduce((a, q) => a + q[1], 0) / 4 * scale;
    let ang = Math.atan2(f.dir[1], f.dir[0]); if (ang > Math.PI / 2 + 1e-6) ang -= Math.PI; else if (ang < -Math.PI / 2 - 1e-6) ang += Math.PI;
    ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.fillStyle = upper ? '#0d223c' : '#fff'; ctx.font = `${Math.max(7, Math.min(scale*1.8, 10))}px Impact, Anton, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(isCab ? fmtFrac(it.width) : ((APPLIANCES[it.type] || {}).abbr || ''), 0, 0);
    ctx.restore();
  }
  function drawCabOnFloor(cab, wall) {
    { const _f = wallFrame(r, wall); if (_f && !isAxisFrame(_f)) { drawAngledOnFloor(cab, wall, true); return; } }
    const cat = CATALOG[cab.type];
    const cW = cab.width*scale, cD = cab.depth*scale;
    const cabOff = (cab.offset||0)*scale;
    const isActive = wall === state.activeWall;
    const isCorner = cab.type === 'cornerBase';
    const isLazySusan = cab.type === 'lazysusan';
    const isDiagWall = cab.type === 'diagWall';
    const effD = cD; // always use actual depth (24")
    // Corner cabinets (lazy susan, diagonal corner wall) sit on BOTH walls — js/corners.js
    const _ci = cornerInfo(r, cab);
    if (_ci) {
      drawCornerOnFloor(ctx, r, cab, _ci, scale, RX, RY, isActive);
      if (_fitIds.has(cab.id)) itemRects(r, cab).forEach(b => _flagRects.push({ x: RX + b.x*scale, y: RY + b.y*scale, w: b.w*scale, h: b.h*scale }));
      return;
    }
    const _rc = itemRect(r, { ...cab, wall }, cab.depth); if (!_rc) return;
    const x = RX + _rc.x*scale, y = RY + _rc.y*scale, w = _rc.w*scale, h = _rc.h*scale;
    // Bumped out from the wall (7.1): the casing filler on its open sides, and the gap behind
    if (cab.wallOffset > 0) {
      const back = itemRect(r, { ...cab, wall, wallOffset: 0 }, cab.wallOffset);
      if (back) { ctx.save(); ctx.strokeStyle = 'rgba(100,116,139,0.6)'; ctx.setLineDash([2, 2]); ctx.lineWidth = 1;
        ctx.strokeRect(RX + back.x*scale, RY + back.y*scale, back.w*scale, back.h*scale); ctx.restore(); }
      casingPieces(r, cab).forEach(pc => { const cr = casingRect(r, pc); if (!cr) return;
        ctx.fillStyle = '#9CA3AF'; ctx.fillRect(RX + cr.x*scale, RY + cr.y*scale, Math.max(1.5, cr.w*scale), Math.max(1.5, cr.h*scale)); });
    }
    if (_fitIds.has(cab.id)) _flagRects.push({x, y, w, h});

    if (isCorner) {
      // Blind corner base: a plain box, square corners (it is a normal cabinet; only its door is
      // off to one side). The blind end, nearest the room corner, is shaded: that part hides
      // behind the run on the other wall. Same rule as the 3D front (fronts3d.js).
      const f = wallFrame(r, wall), len = wallLength(r, wall), off = cab.offset || 0;
      const doorW = Math.min(cab.width, Math.max(12, cab.width - 21)), blindAtStart = off < len / 2;
      const [b0, b1] = blindAtStart ? [off, off + cab.width - doorW] : [off + doorW, off + cab.width];
      const box = frameQuad(f, off, off + cab.width, 0, cab.depth), blind = frameQuad(f, b0, b1, 0, cab.depth);
      ctx.save();
      _quadPath(box); ctx.globalAlpha = 0.88; ctx.fillStyle = cat.color; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = isActive ? cat.color : 'rgba(0,0,0,0.2)'; ctx.lineWidth = isActive ? 2.5 : 1.5; ctx.stroke();
      _quadPath(blind); ctx.clip();                                      // diagonal hatching on the blind part
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
      const bx = blind.map(q => RX + q[0]*scale), by = blind.map(q => RY + q[1]*scale);
      const x0 = Math.min(...bx), x1 = Math.max(...bx), y0 = Math.min(...by), y1 = Math.max(...by);
      ctx.beginPath(); for (let k = x0 - (y1 - y0); k < x1; k += 6) { ctx.moveTo(k, y1); ctx.lineTo(k + (y1 - y0), y0); } ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.beginPath();   // front edge, like other bases
      ctx.moveTo(RX + box[2][0]*scale, RY + box[2][1]*scale); ctx.lineTo(RX + box[3][0]*scale, RY + box[3][1]*scale); ctx.stroke();
    } else if (isLazySusan) {
      // L-shaped footprint: 33" along placed wall × 24" deep + 33" return on adjacent wall × 24" deep
      ctx.globalAlpha = 0.88; ctx.fillStyle = cat.color;
      ctx.beginPath();
      if (wall==='north') {
        ctx.moveTo(x,    y);    ctx.lineTo(x+cW, y);
        ctx.lineTo(x+cW, y+cD); ctx.lineTo(x+cD, y+cD);
        ctx.lineTo(x+cD, y+cW); ctx.lineTo(x,    y+cW);
      } else if (wall==='south') {
        const bY = y+cD;
        ctx.moveTo(x,    bY);    ctx.lineTo(x+cW,  bY);
        ctx.lineTo(x+cW, bY-cD); ctx.lineTo(x+cD,  bY-cD);
        ctx.lineTo(x+cD, bY-cW); ctx.lineTo(x,     bY-cW);
      } else if (wall==='west') {
        ctx.moveTo(x,    y);    ctx.lineTo(x+cW, y);
        ctx.lineTo(x+cW, y+cD); ctx.lineTo(x+cD, y+cD);
        ctx.lineTo(x+cD, y+cW); ctx.lineTo(x,    y+cW);
      } else {
        const rX = x+cD;
        ctx.moveTo(rX,    y);    ctx.lineTo(rX-cW, y);
        ctx.lineTo(rX-cW, y+cD); ctx.lineTo(rX-cD, y+cD);
        ctx.lineTo(rX-cD, y+cW); ctx.lineTo(rX,    y+cW);
      }
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = isActive ? cat.color : 'rgba(0,0,0,0.25)';
      ctx.lineWidth = isActive ? 2 : 1.5; ctx.stroke();
      // Rotating shelf: two concentric circles + cross lines centered in the corner 24"×24" square
      const rCX = (wall==='east') ? x+cD - cD*0.5 : x + cD*0.5;
      const rCY = y + cD*0.5;
      const r1 = cD*0.38, r2 = cD*0.16;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(rCX, rCY, r1, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.arc(rCX, rCY, r2, 0, Math.PI*2); ctx.stroke();
      ctx.setLineDash([2,2]);
      ctx.beginPath(); ctx.moveTo(rCX-r1, rCY); ctx.lineTo(rCX+r1, rCY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rCX, rCY-r1); ctx.lineTo(rCX, rCY+r1); ctx.stroke();
      ctx.setLineDash([]);
    } else if (isDiagWall) {
      // Diagonal corner wall: L-shape footprint (two wings) with a diagonal front face
      // wallD = standard wall cabinet protrusion depth (12") for each wing
      const wallD = Math.min(12 * scale, cW * 0.45, cD * 0.45);
      ctx.globalAlpha = 0.55; ctx.fillStyle = cat.color;
      ctx.beginPath();
      if (wall==='north') {
        // NW corner: north wing (cW east, wallD south) + west return (wallD east, cD south)
        ctx.moveTo(x, y);         ctx.lineTo(x+cW, y);
        ctx.lineTo(x+cW, y+wallD); ctx.lineTo(x+wallD, y+cD);
        ctx.lineTo(x, y+cD);
      } else if (wall==='south') {
        const bY = y+cD;
        ctx.moveTo(x, bY);          ctx.lineTo(x+cW, bY);
        ctx.lineTo(x+cW, bY-wallD); ctx.lineTo(x+wallD, y);
        ctx.lineTo(x, y);
      } else if (wall==='west') {
        ctx.moveTo(x, y);         ctx.lineTo(x, y+cW);
        ctx.lineTo(x+wallD, y+cW); ctx.lineTo(x+cD, y+wallD);
        ctx.lineTo(x+cD, y);
      } else {
        const rX = x+cD;
        ctx.moveTo(rX, y);          ctx.lineTo(rX, y+cW);
        ctx.lineTo(rX-wallD, y+cW); ctx.lineTo(x, y+wallD);
        ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = isActive ? cat.color : 'rgba(0,0,0,0.2)'; ctx.lineWidth = isActive ? 2.5 : 1.5; ctx.stroke();
      // Solid diagonal front face line
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ctx.setLineDash([]);
      ctx.beginPath();
      if      (wall==='north') { ctx.moveTo(x+cW, y+wallD);    ctx.lineTo(x+wallD, y+cD);    }
      else if (wall==='south') { const bY=y+cD; ctx.moveTo(x+cW, bY-wallD); ctx.lineTo(x+wallD, y); }
      else if (wall==='west')  { ctx.moveTo(x+wallD, y+cW);    ctx.lineTo(x+cD, y+wallD);    }
      else                     { const rX=x+cD; ctx.moveTo(rX-wallD, y+cW); ctx.lineTo(x, y+wallD); }
      ctx.stroke();
    } else if (cab.type === 'wall') {
      // NKBA convention: upper/wall cabinets shown as dashed overlay in floor plan
      ctx.globalAlpha = 0.15; ctx.fillStyle = cat.color; ctx.fillRect(x,y,w,h); ctx.globalAlpha = 1;
      ctx.strokeStyle = isActive ? cat.color : 'rgba(0,0,0,0.55)';
      ctx.lineWidth = isActive ? 2 : 1.2; ctx.setLineDash([5,3]);
      ctx.strokeRect(x,y,w,h); ctx.setLineDash([]);
    } else {
      ctx.globalAlpha = 0.88; ctx.fillStyle = cat.color; ctx.fillRect(x,y,w,h); ctx.globalAlpha = 1;
      ctx.strokeStyle = isActive ? cat.color : 'rgba(0,0,0,0.12)'; ctx.lineWidth = isActive ? 2 : 1; ctx.strokeRect(x,y,w,h);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(x+2,y+h*0.45); ctx.lineTo(x+w-2,y+h*0.45); ctx.stroke();
    }
    const isDark = ['#3B82F6','#1D4ED8','#06B6D4','#A855F7','#F59E0B','#F97316'].includes(cat.color);
    ctx.fillStyle = isDark ? '#fff' : '#0d223c';
    const fs = Math.max(8, Math.min(scale*2.0, 11));
    ctx.font = `${fs}px Impact, Anton, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (isCorner) {
      // in the middle of the door end (the part that isn't blind)
      const f = wallFrame(r, wall), len = wallLength(r, wall), off = cab.offset || 0;
      const doorW = Math.min(cab.width, Math.max(12, cab.width - 21)), t = off < len / 2 ? off + cab.width - doorW / 2 : off + doorW / 2;
      ctx.fillText(fmtFrac(cab.width), RX + (f.start[0] + f.dir[0]*t + f.inward[0]*cab.depth/2)*scale, RY + (f.start[1] + f.dir[1]*t + f.inward[1]*cab.depth/2)*scale);
    } else if (isLazySusan) {
      // Label in the middle of the L's long wing
      if (wall==='east') ctx.fillText(`LS${fmtFrac(cab.width)}`, x+cD - cW*0.65, y+cW*0.55);
      else               ctx.fillText(`LS${fmtFrac(cab.width)}`, x+cW*0.65, y+cW*0.55);
    } else if (isDiagWall) {
      // Label in the centre of the placed-wall wing
      const wallD2 = Math.min(12*scale, cW*0.45, cD*0.45);
      if      (wall==='north') ctx.fillText(`DCW${fmtFrac(cab.width)}`, x+cW/2, y+wallD2/2);
      else if (wall==='south') ctx.fillText(`DCW${fmtFrac(cab.width)}`, x+cW/2, y+cD-wallD2/2);
      else if (wall==='west')  ctx.fillText(`DCW${fmtFrac(cab.width)}`, x+wallD2/2, y+cW/2);
      else                     ctx.fillText(`DCW${fmtFrac(cab.width)}`, x+cD-wallD2/2, y+cW/2);
    } else { ctx.fillText(fmtFrac(cab.width), x+w/2, y+h/2); }
  }

  function drawAppOnFloor(app, wall) {
    const acat = APPLIANCES[app.type]; if (!acat) return;
    const aW = app.width*scale, aD = itemDepth(app)*scale, aOff = (app.offset||0)*scale;
    const _ra = itemRect(r, { ...app, wall }, itemDepth(app)); if (!_ra) return;
    const x = RX + _ra.x*scale, y = RY + _ra.y*scale, w = _ra.w*scale, h = _ra.h*scale;
    if (_fitIds.has(app.id)) _flagRects.push({x, y, w, h});
    // A wall oven / microwave drawer is inside its cabinet: in plan you see the cabinet,
    // with a small tag saying what's built in
    if (acat.builtIn && applianceHost(r, app)) {
      ctx.font = `${Math.max(7, Math.min(scale*1.6, 9))}px Impact, Anton, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(acat.abbr).width + 6;
      ctx.fillStyle = 'rgba(13,34,60,0.75)'; ctx.fillRect(x + w/2 - tw/2, y + h*0.72 - 6, tw, 12);
      ctx.fillStyle = '#fff'; ctx.fillText(acat.abbr, x + w/2, y + h*0.72);
      return;
    }
    { const _f = wallFrame(r, wall); if (_f && !isAxisFrame(_f)) { drawAngledOnFloor(app, wall, false); return; } }
    ctx.globalAlpha=0.9; ctx.fillStyle=acat.color; ctx.fillRect(x,y,w,h); ctx.globalAlpha=1;
    ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1.5; ctx.strokeRect(x,y,w,h);
    // Burner circles for range/cooktop
    if (app.type==='range'||app.type==='cooktop') {
      const r2=Math.min(w,h)*0.12;
      [[0.28,0.3],[0.72,0.3],[0.28,0.7],[0.72,0.7]].forEach(([fx,fy])=>{
        ctx.beginPath(); ctx.arc(x+w*fx,y+h*fy,r2,0,Math.PI*2);
        ctx.fillStyle='#6B7280'; ctx.fill();
        ctx.strokeStyle='#9CA3AF'; ctx.lineWidth=0.6; ctx.stroke();
      });
    }
    // Door line for fridge
    if (app.type==='refrigerator') {
      ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1; ctx.setLineDash([2,2]);
      if (wall==='north'||wall==='south') { ctx.beginPath(); ctx.moveTo(x+w*0.5,y); ctx.lineTo(x+w*0.5,y+h); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(x,y+h*0.5); ctx.lineTo(x+w,y+h*0.5); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    // Bathroom fixture symbols (7.4), drawn in the fixture's own frame (wall side = "back")
    if (['toilet', 'tub', 'shower'].includes(app.type)) {
      const f = wallFrame(r, wall);
      const P = (t, d) => { const q = [f.start[0] + f.dir[0] * t + f.inward[0] * d, f.start[1] + f.dir[1] * t + f.inward[1] * d]; return [RX + q[0]*scale, RY + q[1]*scale]; };
      const a0 = app.offset || 0, a1 = a0 + app.width, D = itemDepth(app);
      ctx.save(); ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.2;
      if (app.type === 'toilet') {
        const c0 = P(a0 + 1, 0), c1 = P(a1 - 1, 8);                                  // tank
        ctx.strokeRect(Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.abs(c1[0]-c0[0]), Math.abs(c1[1]-c0[1]));
        const cc = P((a0 + a1) / 2, 18), along = Math.abs(f.dir[0]) > 0.5;          // bowl
        ctx.beginPath(); ctx.ellipse(cc[0], cc[1], (along ? 7.5 : 10) * scale, (along ? 10 : 7.5) * scale, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (app.type === 'tub') {
        const c0 = P(a0 + 3, 3), c1 = P(a1 - 3, D - 3);
        ctx.beginPath(); ctx.roundRect(Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.abs(c1[0]-c0[0]), Math.abs(c1[1]-c0[1]), 6 * scale); ctx.stroke();
      } else {
        const q = [P(a0, 0), P(a1, D), P(a1, 0), P(a0, D)];                          // shower: the plan "X"
        ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.moveTo(...q[2]); ctx.lineTo(...q[3]); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = acat.fixture ? '#334155' : '#fff'; ctx.font=`${Math.max(7,Math.min(scale*1.8,10))}px Impact, Anton, sans-serif`;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(acat.abbr, x+w/2, y+h/2);
  }

  // Draw islands with clearance indicator
  (r.islands || []).forEach(isl => {
    const ix = RX + isl.x * scale;
    const iy = RY + isl.y * scale;
    const iw = isl.width  * scale;
    const ih = isl.depth  * scale;
    const clearIn = calcIslandClearance(isl, r);
    // Color based on clearance: <24"=red, 24-36"=yellow, >=36"=green
    const clearOk    = clearIn >= 36;
    const clearWarn  = clearIn >= 24 && clearIn < 36;
    const borderCol  = clearOk ? '#16a34a' : clearWarn ? '#d97706' : '#dc2626';
    const fillCol    = clearOk ? '#D97706' : clearWarn ? '#D97706' : '#D97706'; // keep amber fill
    const glowCol    = clearOk ? 'rgba(22,163,74,0.2)' : clearWarn ? 'rgba(217,119,6,0.2)' : 'rgba(220,38,38,0.25)';

    // A turned island (4.2): draw it in its own layout, turned about its center
    const _rot = islandRot(isl);
    ctx.save();
    if (_rot) { const cx = ix + iw/2, cy = iy + ih/2; ctx.translate(cx, cy); ctx.rotate(_rot * Math.PI / 180); ctx.translate(-cx, -cy); }

    // Clearance glow ring
    ctx.save();
    ctx.strokeStyle = borderCol; ctx.lineWidth = 3; ctx.globalAlpha = 0.5;
    ctx.setLineDash([4,3]);
    ctx.strokeRect(ix-6, iy-6, iw+12, ih+12);
    ctx.setLineDash([]); ctx.restore();

    // Seating overhang: the countertop past the island's edge, dashed (NKBA plan convention)
    const _built = islandItems(r, isl).filter(layerShowsItem);
    if (['n', 's', 'e', 'w'].some(sd => islandOverhang(isl, sd))) {
      const ct = islandCounterLocal(isl);
      ctx.save(); ctx.fillStyle = 'rgba(217,119,6,0.12)'; ctx.fillRect(RX + ct.x*scale, RY + ct.y*scale, ct.w*scale, ct.h*scale);
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.25; ctx.setLineDash([6,4]);
      ctx.strokeRect(RX + ct.x*scale, RY + ct.y*scale, ct.w*scale, ct.h*scale); ctx.restore();
    }

    // Shadow + fill (lighter when cabinets are built in, so they read on top)
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 2;
    ctx.fillStyle = _built.length ? '#FDE7C2' : fillCol; ctx.globalAlpha = _built.length ? 1 : 0.85;
    ctx.fillRect(ix, iy, iw, ih);
    ctx.restore();
    ctx.globalAlpha = 1;
    // (cabinets, drawers and appliances built into its sides are drawn next, with the walls')

    // Solid border in clearance color
    ctx.strokeStyle = borderCol; ctx.lineWidth = 2.5; ctx.setLineDash([]);
    ctx.strokeRect(ix, iy, iw, ih);

    // Counter edge lines
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ix+3, iy+3); ctx.lineTo(ix+iw-3, iy+3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix+3, iy+ih-3); ctx.lineTo(ix+iw-3, iy+ih-3); ctx.stroke();

    // Label (in the middle, unless cabinets fill it: then it joins the clearance badge below)
    if (!_built.length) {
      ctx.fillStyle = '#fff'; ctx.font = `${Math.max(9, Math.min(scale*2,12))}px Impact, Anton, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isl.label || 'Island', ix+iw/2, iy+ih/2 - 7);
      ctx.font = `${Math.max(8, Math.min(scale*1.6,10))}px Impact, Anton, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(`${isl.width}"×${isl.depth}"`, ix+iw/2, iy+ih/2 + 6);
    }

    ctx.restore();   // (the badge stays upright, under the island)
    const _bb = islandShape(isl);
    // Clearance badge — bottom center of island
    const badgeTxt = (_built.length ? `${isl.label || 'Island'} ${isl.width}"×${isl.depth}" · ` : '') + (clearOk ? `✓ ${clearIn}" clear` : `⚠ ${clearIn}" clear`);
    const badgeCol = clearOk ? '#16a34a' : clearWarn ? '#d97706' : '#dc2626';
    ctx.fillStyle = badgeCol;
    ctx.font = `${Math.max(8, Math.min(scale*1.5,10))}px Impact, Anton, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(badgeTxt, RX + (_bb.x + _bb.w/2)*scale, RY + (_bb.y + _bb.h)*scale + 5);
  });

  const _wallList = cabinetWalls(r);        // room walls, then island sides (drawn over the islands above)
  // Base cabs + appliances first (solid), then ALL wall/upper cabs as a dashed overlay on
  // top (NKBA convention) — every wall's bases before any uppers, since a corner upper
  // reaches over the next wall's bases
  const _isUpperCab = c => c.type === 'wall' || c.type === 'diagWall';
  _wallList.forEach(wall => {
    cabs.filter(c => c.wall===wall && !_isUpperCab(c)).forEach(cab => drawCabOnFloor(cab,wall));
    (r.appliances||[]).filter(a => a.wall===wall && layerShowsItem(a)).forEach(app => drawAppOnFloor(app,wall));
  });
  _wallList.forEach(wall => cabs.filter(c => c.wall===wall && _isUpperCab(c)).forEach(cab => drawCabOnFloor(cab,wall)));

  // Tapered fillers at angled corners (anglejoints.js): filler gray, like any filler
  if (_own && layers.bases && typeof angleFillers === 'function') angleFillers(r).forEach(af => {
    _quadPath(af.pts); ctx.save(); ctx.fillStyle = '#9CA3AF'; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  });

  // Item numbers (Layers ▸ Item numbers): a small tag at the front edge of each piece,
  // matching the cut list and elevation tags
  if (showItemNumbers) {
    [...cabs, ...(r.appliances||[]).filter(layerShowsItem)].forEach(it => {
      if (!it.itemNum) return;
      const f = wallFrame(r, it.wall); if (!f) return;
      const t = (it.offset||0) + it.width/2, d = Math.max(4, itemDepth(it) - 5);
      drawItemHexagon(ctx, RX + (f.start[0] + f.dir[0]*t + f.inward[0]*d)*scale, RY + (f.start[1] + f.dir[1]*t + f.inward[1]*d)*scale, it.itemNum, PDF);
    });
  }

  const _anyWallOpenings = _own && !isPlainBox(r);
  (layers.openings ? (r.openings||[]) : []).forEach(op => {
    if (_anyWallOpenings) {   // along the wall itself, whatever its angle, 8px into the room
      const f = wallFrame(r, op.wall); if (!f) return;
      const q = frameQuad(f, op.offset || 0, (op.offset || 0) + op.width, 0, 8 / scale);
      const opColors = { door:'#d97706', window:'#0284c7', 'sink-loc':'#0891b2', arch:'#7c3aed' }, col = opColors[op.type] || '#d97706';
      ctx.save(); _quadPath(q); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([3,3]); ctx.stroke(); ctx.setLineDash([]);
      const mx = RX + (q[0][0] + q[2][0]) / 2 * scale, my = RY + (q[0][1] + q[2][1]) / 2 * scale;
      ctx.fillStyle = col; ctx.font = '8px Impact, Anton, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText({ door:'D', window:'W', 'sink-loc':'S', arch:'O' }[op.type] || '?', mx, my); ctx.restore();
      return;
    }
    const wall = op.wall, oW = op.width*scale, opOffset = (op.offset||0)*scale;
    let ox,oy,fw,fh;
    if      (wall==='north') { ox=RX+opOffset; oy=RY;      fw=oW; fh=8; }
    else if (wall==='south') { ox=RX+opOffset; oy=RY+RH-8; fw=oW; fh=8; }
    else if (wall==='west')  { ox=RX;          oy=RY+opOffset; fw=8; fh=oW; }
    else                     { ox=RX+RW-8;     oy=RY+opOffset; fw=8; fh=oW; }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(ox,oy,fw,fh);
    const opColors = { door:'#d97706', window:'#0284c7', 'sink-loc':'#0891b2', arch:'#7c3aed' };
    ctx.strokeStyle = opColors[op.type]||'#d97706'; ctx.lineWidth = 2; ctx.setLineDash([3,3]);
    ctx.strokeRect(ox,oy,fw,fh); ctx.setLineDash([]);
    const icons = { door:'D', window:'W', 'sink-loc':'S', arch:'O' };
    ctx.fillStyle = opColors[op.type]||'#d97706'; ctx.font = '8px Impact, Anton, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(icons[op.type]||'?', ox+fw/2, oy+fh/2);
  });

  // Draw measurements overlay (before islands so islands render on top)
  const { RX: mRX, RY: mRY } = { RX, RY };
  drawMeasurements(ctx, RX, RY, scale);

  // Room border — double line for a clean wall look
  if (_own && isPlainBox(r)) {
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.strokeRect(RX-2,RY-2,RW+4,RH+4);
    ctx.strokeStyle = '#0d223c'; ctx.lineWidth = 3; ctx.strokeRect(RX,RY,RW,RH);
  } else if (_own) {
    // Full walls: the double line. Half walls: a lighter single line. Open sides: dashed.
    const line = (sg, color, width, dash) => { const [ax, ay] = _P(sg.a), [bx, by] = _P(sg.b);
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'square'; ctx.setLineDash(dash || []);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore(); };
    _segs.filter(sg => sg.kind === 'full').forEach(sg => line(sg, '#B0BCCE', 5));
    _segs.filter(sg => sg.kind === 'full').forEach(sg => line(sg, '#0d223c', 3));
    _segs.filter(sg => sg.kind === 'half').forEach(sg => line(sg, '#64748B', 3));
    _segs.filter(sg => sg.kind === 'open').forEach(sg => line(sg, '#94A3B8', 1.5, [6, 5]));
  } else if (_ld) {
    buildRoomPath(); ctx.strokeStyle = '#B0BCCE'; ctx.lineWidth = 5; ctx.stroke();
    buildRoomPath(); ctx.strokeStyle = '#0d223c'; ctx.lineWidth = 3; ctx.stroke();
    // Draw inner wall corner indicator lines
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5; ctx.setLineDash([5,4]);
    if (_ld.step1.isVertical) {
      const _s1x = RX + _ld.step1.x * scale;
      ctx.beginPath(); ctx.moveTo(_s1x, RY + _ld.step1.startY*scale); ctx.lineTo(_s1x, RY + (_ld.step1.startY+_ld.step1.length)*scale); ctx.stroke();
    }
    if (!_ld.step2.isVertical) {
      const _s2y = RY + _ld.step2.y * scale;
      ctx.beginPath(); ctx.moveTo(RX + _ld.step2.startX*scale, _s2y); ctx.lineTo(RX + (_ld.step2.startX+_ld.step2.length)*scale, _s2y); ctx.stroke();
    }
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.strokeRect(RX-2,RY-2,RW+4,RH+4);
    ctx.strokeStyle = '#0d223c'; ctx.lineWidth = 3; ctx.strokeRect(RX,RY,RW,RH);
  }

  // Active wall highlight — orange stroke on selected wall
  if (state.activeWall) {
    let seg = null;
    if (_own) {
      const sg = _segs.find(x => x.id === state.activeWall);
      if (sg) seg = [_P(sg.a), _P(sg.b)];
    } else if (!_ld) {
      const wallSegs = {
        north: [[RX, RY],    [RX+RW, RY]],
        south: [[RX, RY+RH], [RX+RW, RY+RH]],
        west:  [[RX, RY],    [RX,    RY+RH]],
        east:  [[RX+RW, RY], [RX+RW, RY+RH]]
      };
      seg = wallSegs[state.activeWall] || null;
    } else if (state.activeWall === 'step1' && _ld.step1.isVertical) {
      const _s1x = RX + _ld.step1.x * scale;
      seg = [[_s1x, RY + _ld.step1.startY*scale], [_s1x, RY + (_ld.step1.startY+_ld.step1.length)*scale]];
    } else if (state.activeWall === 'step2' && !_ld.step2.isVertical) {
      const _s2y = RY + _ld.step2.y * scale;
      seg = [[RX + _ld.step2.startX*scale, _s2y], [RX + (_ld.step2.startX+_ld.step2.length)*scale, _s2y]];
    }
    if (seg) {
      ctx.save();
      ctx.strokeStyle = '#1a6690';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(39,132,178,0.4)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(seg[0][0], seg[0][1]);
      ctx.lineTo(seg[1][0], seg[1][1]);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Wall dimension labels
  ctx.fillStyle = '#0d223c';
  const df = Math.max(10, scale*2.2); ctx.font = `${df}px Impact, Anton, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (_own) {
    // Every wall's length, outside the room, along the wall (kept upright)
    _segs.forEach(sg => {
      const f = sg.frame; if (!f) return;
      const len = Math.hypot(sg.b[0] - sg.a[0], sg.b[1] - sg.a[1]);
      const [mx, my] = _P([(sg.a[0] + sg.b[0]) / 2, (sg.a[1] + sg.b[1]) / 2]);
      let ang = Math.atan2(sg.b[1] - sg.a[1], sg.b[0] - sg.a[0]);
      if (ang > Math.PI / 2 + 1e-6) ang -= Math.PI; else if (ang < -Math.PI / 2 - 1e-6) ang += Math.PI;   // kept upright…
      if (Math.abs(Math.cos(ang)) < 1e-6) ang = f.inward[0] > 0 ? -Math.PI / 2 : Math.PI / 2;           // …and a side wall reads from outside
      ctx.save(); ctx.translate(mx - f.inward[0] * 36, my - f.inward[1] * 36); ctx.rotate(ang);
      ctx.fillStyle = sg.kind === 'open' ? '#64748b' : '#0d223c';
      ctx.fillText(fmtWallLen(len) + (sg.kind === 'open' ? ', open' : sg.kind === 'half' ? `, half wall ${fmtFrac(sg.height || 42)} high` : ''), 0, 0);
      ctx.restore();
    });
    ctx.fillStyle = '#0d223c';
  } else if (_ld) {
    // L-shape: show bounding box dims + cut dims
    const _cW = _ld.cutW, _cD = _ld.cutD;
    ctx.fillText(fmtIn(roomW), RX+RW/2, RY-36);
    ctx.fillText(fmtIn(roomH), RX+RW/2, RY+RH+36);
    ctx.save(); ctx.translate(RX-36, RY+RH/2); ctx.rotate(-Math.PI/2); ctx.fillText(fmtIn(roomH),0,0); ctx.restore();
    ctx.save(); ctx.translate(RX+RW+36, RY+RH/2); ctx.rotate(Math.PI/2); ctx.fillText(fmtIn(roomW),0,0); ctx.restore();
    // Cut dimension labels near inner walls
    ctx.fillStyle = '#64748b';
    ctx.font = `${Math.max(9,scale*1.8)}px Impact, Anton, sans-serif`;
    if (_ld.step1.isVertical) {
      const _s1x = RX + _ld.step1.x * scale;
      const _s1mid = RY + (_ld.step1.startY + _ld.step1.length/2) * scale;
      ctx.save(); ctx.translate(_s1x + (_ld.step1.depthRight ? 14 : -14), _s1mid); ctx.rotate(-Math.PI/2);
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(fmtIn(_ld.step1.length),0,0); ctx.restore();
    }
    if (!_ld.step2.isVertical) {
      const _s2y = RY + _ld.step2.y * scale;
      const _s2mid = RX + (_ld.step2.startX + _ld.step2.length/2) * scale;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(fmtIn(_ld.step2.length), _s2mid, _s2y + (_ld.step2.depthDown ? 14 : -14));
    }
    ctx.fillStyle = '#0d223c'; ctx.font = `${df}px Impact, Anton, sans-serif`;
  } else {
    if (r.walls.north>0) ctx.fillText(fmtIn(r.walls.north), RX+RW/2, RY-36);
    if (r.walls.south>0) ctx.fillText(fmtIn(r.walls.south), RX+RW/2, RY+RH+36);
    ctx.save(); ctx.translate(RX-36, RY+RH/2); ctx.rotate(-Math.PI/2); if (r.walls.west>0) ctx.fillText(fmtIn(r.walls.west),0,0); ctx.restore();
    ctx.save(); ctx.translate(RX+RW+36, RY+RH/2); ctx.rotate(Math.PI/2); if (r.walls.east>0) ctx.fillText(fmtIn(r.walls.east),0,0); ctx.restore();
  }
  // Rulers baked into the canvas only for PDF output — on screen they live on the
  // viewport edges (drawViewportRulers) so they stay readable at any zoom.
  if (PDF) {
    drawRuler(ctx, RX, RY, roomW, scale, false, false); // X axis (top)
    drawRuler(ctx, RX, RY, roomH, scale, true,  false); // Y axis (left)
  }

  ctx.fillStyle = '#94A3B8'; ctx.font = '11px Impact, Anton, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  // Shape tag if L-shape
  if (_ld) {
    ctx.fillStyle = '#3b82f6'; ctx.font = '10px Impact, Anton, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillRect(RX+20, RY-46, 50, 16);
    ctx.fillStyle = '#fff'; ctx.fillText('⌐ L-Shape', RX+24, RY-38);
  }
  ctx.fillStyle = '#94A3B8'; ctx.font = '11px Impact, Anton, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText('↑ N', RX+4, RY-28);
  const barPx = 24*scale, bx = RX+RW-barPx-8, by = RY+RH+40;
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+barPx,by); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx,by-4); ctx.lineTo(bx,by+4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx+barPx,by-4); ctx.lineTo(bx+barPx,by+4); ctx.stroke();
  ctx.fillStyle = '#475569'; ctx.font = '10px Impact, Anton, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText('24"', bx+barPx/2, by+5);
  if (showDimensions) drawDimensions(ctx, r, scale, RX, RY, RW, RH, _ld);
  if (showWorkTriangle) drawWorkTriangle(ctx, r, scale, RX, RY, RW, RH);
  // Items that don't fit the room (wall shrunk, ceiling lowered): red dashed outline
  if (_flagRects.length) {
    ctx.save(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3; ctx.setLineDash([6,4]);
    _flagRects.forEach(f => ctx.strokeRect(f.x - 2, f.y - 2, f.w + 4, f.h + 4));
    ctx.setLineDash([]); ctx.fillStyle = '#dc2626'; ctx.font = '11px Impact, Anton, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    if (!PDF) ctx.fillText(`⚠ ${_flagRects.length} item${_flagRects.length === 1 ? " doesn't" : "s don't"} fit — see list`, RX + RW, RY - 28);
    ctx.restore();
  }
  drawFurnitureOnFloor(ctx, r, scale, RX, RY);          // tables, chairs, stools (7.5)
  if (!PDF) { drawDesignCheckOnFloor(ctx, r, scale, RX, RY); drawFloorGaps(ctx, r, scale, RX, RY); drawFloorSelection(ctx, r, scale, RX, RY); drawFloorGhost(ctx, r, scale, RX, RY); }
  if (!PDF && typeof drawShapeEditOverlay === 'function') drawShapeEditOverlay(ctx, r, scale, RX, RY);   // room shape editor (shapeedit.js)
  renderSummary(r);
  // Auto-fit only on first render of a project (zoom resets to 1 signal)
  if (vpState.floor.zoom === 1 && vpState.floor.panX === 0 && vpState.floor.panY === 0) {
    requestAnimationFrame(() => fitView('floor'));
  } else {
    applyVpTransform('floor');
  }
}


