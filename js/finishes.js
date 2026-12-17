// My Cabinet Planner — js/finishes.js
// Realistic, color-adjustable surface textures for the 3D view (Dan, 2026-12-15):
//   • floors: hardwood, LVP, and 12" × 24" tile
//   • countertops: granite (any shade), quartz, butcher block, laminate
//   • backsplash: 3" × 6" offset subway tile
// Each texture is drawn once per (kind, color) on a canvas, tiles seamlessly, and is cached.
// The colors live on the project: p.scene.floorColors, p.countertop.colors / bsColors.
// Loaded by app.html as a classic script before counters.js and camera3d.js (shared globals).

// ════════════════════════════
// HELPERS
// ════════════════════════════
function _finRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Smooth noise that repeats every P cells (so the texture tiles), and layered (fbm) noise
function _finNoise(seed, P) {
  const r = _finRng(seed), g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) g[i] = r();
  const m = v => ((v % P) + P) % P;
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = g[m(yi) * P + m(xi)], b = g[m(yi) * P + m(xi + 1)], c = g[m(yi + 1) * P + m(xi)], d = g[m(yi + 1) * P + m(xi + 1)];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
function _finFbm(seed, P, oct) {
  const ns = []; for (let o = 0; o < oct; o++) ns.push(_finNoise(seed + o * 101, P << o));
  return (x, y) => { let v = 0, amp = 0.5, tot = 0; for (let o = 0; o < oct; o++) { v += ns[o](x * (1 << o), y * (1 << o)) * amp; tot += amp; amp *= 0.5; } return v / tot; };
}
function finRgb(hex) {
  const h = String(hex || '#888888').replace('#', ''), n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function finHex(c) { return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function finMix(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); }
function finLum(c) { return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
const _finCss = (c, a = 1) => `rgba(${c.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(',')},${a})`;

// Cache: one texture per kind + color (kept small; colors change while someone drags the picker)
const _finCache = new Map();
function _finCached(key, make) {
  if (_finCache.has(key)) { const t = _finCache.get(key); _finCache.delete(key); _finCache.set(key, t); return t; }
  const t = make(); _finCache.set(key, t);
  if (_finCache.size > 24) { const k = _finCache.keys().next().value; const old = _finCache.get(k); _finCache.delete(k); if (old && old.tex && old.tex.dispose) old.tex.dispose(); }
  return t;
}
function _finTex(canvas) {
  const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8; return t;
}

// ════════════════════════════
// WOOD: floor planks and butcher-block strips
// ════════════════════════════
// The texture covers `inches` × `inches`; boards run along x. Returns a canvas.
function _woodCanvas(S, inches, base, o) {
  const rnd = _finRng(o.seed), ppi = S / inches, rows = Math.round(inches / o.plankW);
  // Each row: boards of random length, end joints staggered, wrapping around the texture
  const rowSegs = [];
  for (let r = 0; r < rows; r++) {
    const off = rnd() * inches, segs = []; let at = 0;
    while (at < inches) {
      let len = o.minLen + rnd() * (o.maxLen - o.minLen);
      if (inches - at - len < o.minLen * 0.6) len = inches - at;
      segs.push({ a: at, b: at + len, k: (rnd() - 0.5) * o.tone, ph: rnd() * 10, warm: (rnd() - 0.5) * 0.07,
        cath: rnd() < 0.55 ? 0.6 + rnd() * 1.6 : 0, cx: 0.3 + rnd() * 0.4,
        knot: o.knots && rnd() < o.knots ? { u: at + rnd() * len, v: 0.25 + rnd() * 0.5 } : null });
      at += len;
    }
    rowSegs.push({ off, segs });
  }
  // Noise stretched along the boards (grain runs lengthwise): coarse streaks + fine fibers
  const streak = _finFbm(o.seed + 7, 4, 4), fiber = _finNoise(o.seed + 13, 512), bend = _finFbm(o.seed + 29, 4, 3);
  const dark = finMix(base, [38, 22, 10], 0.5), c = document.createElement('canvas'); c.width = c.height = S;
  const x2 = c.getContext('2d'), img = x2.createImageData(S, S), d = img.data;
  const rowPx = S / rows;
  for (let y = 0; y < S; y++) {
    const r = Math.min(rows - 1, Math.floor(y / rowPx)), vPx = y - r * rowPx, v = vPx / rowPx, R = rowSegs[r];
    for (let x = 0; x < S; x++) {
      const uIn = (((x / ppi) - R.off) % inches + inches) % inches;
      let s = R.segs[0]; for (let i = 0; i < R.segs.length; i++) if (uIn < R.segs[i].b) { s = R.segs[i]; break; }
      const lu = (uIn - s.a) / Math.max(1, s.b - s.a);                  // 0..1 along this board
      // Growth rings cut lengthwise: on some boards they arc into "cathedrals", on others run straight
      const b = (bend(x / S * 4, y / S * 4) - 0.5) * o.wiggle;
      const arc = s.cath * Math.pow((lu - s.cx) * 2, 2);
      const ring = (v - 0.5) * o.lines + s.ph + b - arc * o.lines * 0.6;
      const f = ring - Math.floor(ring);
      const late = Math.pow(Math.max(0, 1 - Math.abs(f - 0.5) * 2 / 0.22), 2);     // a soft dark band in each ring
      const fib = (fiber(x / ppi * 0.25 * 512 / inches, y / 1.2) - 0.5);              // short fibers along the grain
      const stk = (streak(x / S * 4 * 0.35, y / S * 4 * 3) - 0.5);                    // long color streaks
      let shade = 1 + s.k + stk * 0.22 + fib * 0.07;
      let mixDark = late * o.grain + Math.max(0, -stk) * 0.25;
      if (s.knot) { const du = (uIn - s.knot.u) * ppi, dv = (v - s.knot.v) * rowPx, rr = du * du / 40 + dv * dv / 8; if (rr < 50) mixDark += Math.max(0, 1 - rr / 50) * 0.55; }
      // Board edges and end joints: a thin dark seam with a slight bevel
      const edge = Math.min(vPx, rowPx - 1 - vPx), endD = Math.min(uIn - s.a, s.b - uIn) * ppi;
      if (edge < 1 || endD < 1) shade *= o.seam; else if (edge < 2.2 || endD < 2) shade *= 0.5 + o.seam / 2 + 0.12;
      const i4 = (y * S + x) * 4, md = Math.min(1, mixDark);
      d[i4]     = (base[0] + (dark[0] - base[0]) * md) * shade * (1 + s.warm);
      d[i4 + 1] = (base[1] + (dark[1] - base[1]) * md) * shade;
      d[i4 + 2] = (base[2] + (dark[2] - base[2]) * md) * shade * (1 - s.warm);
      d[i4 + 3] = 255;
    }
  }
  x2.putImageData(img, 0, 0);
  return c;
}

// ════════════════════════════
// FLOORS
// ════════════════════════════
const FLOOR_DEFAULT_COLORS = { wood: '#a2734a', lvp: '#b7a68f', tile: '#e4e0d8' };
const FLOOR_COLOR_PRESETS = {
  wood: [['Natural oak', '#b8895a'], ['Honey', '#c08a4a'], ['Walnut', '#6e4a2f'], ['Espresso', '#3f2a1d'], ['Gray wash', '#9a9187'], ['Whitewash', '#d2c6b5']],
  lvp:  [['Greige', '#b7a68f'], ['Light oak', '#c9ad86'], ['Driftwood', '#9b948a'], ['Ash gray', '#8a8682'], ['Hickory', '#8c6440']],
  tile: [['Warm white', '#e4e0d8'], ['Cream', '#e2d6bf'], ['Light gray', '#c7c6c3'], ['Charcoal', '#4c4c4e'], ['Terracotta', '#b0674a'], ['Slate', '#5f6467']],
};
// → { tex, inches } : the texture and how many inches of floor it covers
function floorFinishTexture(kind, hex) {
  const color = hex || FLOOR_DEFAULT_COLORS[kind] || '#a2734a';
  return _finCached('floor|' + kind + '|' + color, () => {
    const base = finRgb(color);
    if (kind === 'tile') return { tex: _finTex(_tileFloorCanvas(base)), inches: 48 };
    if (kind === 'lvp') return { tex: _finTex(_woodCanvas(1024, 56, base, { seed: 31, plankW: 7, minLen: 36, maxLen: 54, tone: 0.08, lines: 6, wiggle: 1.2, grain: 0.22, seam: 0.74, knots: 0.05 })), inches: 56 };
    return { tex: _finTex(_woodCanvas(1024, 60, base, { seed: 17, plankW: 5, minLen: 18, maxLen: 60, tone: 0.16, lines: 7, wiggle: 1.4, grain: 0.34, seam: 0.6, knots: 0.1 })), inches: 60 };
  });
}
// 12" × 24" porcelain, rows offset by half a tile, with a soft stone look and gray grout
function _tileFloorCanvas(base) {
  const S = 1024, inches = 48, ppi = S / inches, groutIn = 0.1875;
  const grout = finMix(base, finLum(base) > 0.5 ? [128, 124, 118] : [200, 196, 190], 0.5);
  const rnd = _finRng(5), tones = []; for (let i = 0; i < 16; i++) tones.push((rnd() - 0.5) * 0.06);
  const mott = _finFbm(41, 4, 5), vein = _finFbm(77, 3, 4);
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x2 = c.getContext('2d'), img = x2.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) {
    const yIn = y / ppi, row = Math.floor(yIn / 12), vIn = yIn - row * 12;
    for (let x = 0; x < S; x++) {
      const xIn = ((x / ppi + (row % 2 ? 12 : 0)) % inches), col = Math.floor(xIn / 24), uIn = xIn - col * 24;
      const eIn = Math.min(uIn, 24 - uIn, vIn, 12 - vIn), i4 = (y * S + x) * 4;
      if (eIn < groutIn / 2) { d[i4] = grout[0]; d[i4 + 1] = grout[1]; d[i4 + 2] = grout[2]; d[i4 + 3] = 255; continue; }
      const m = mott(x / S * 4, y / S * 4), vv = vein(x / S * 3, y / S * 3);
      const veinLine = Math.pow(1 - Math.min(1, Math.abs(Math.sin((x / S * 2 + vv * 2) * Math.PI)) * 14), 3) * 0.035;
      let shade = 1 + tones[(row * 3 + col) % 16] + (m - 0.5) * 0.1 - veinLine;
      if (eIn < groutIn / 2 + 0.08) shade *= 0.9;                                    // eased edge
      for (let k = 0; k < 3; k++) d[i4 + k] = base[k] * shade;
      d[i4 + 3] = 255;
    }
  }
  x2.putImageData(img, 0, 0);
  return c;
}

// ════════════════════════════
// COUNTERTOPS
// ════════════════════════════
const COUNTER_COLOR_PRESETS = {
  granite:  [['Black', '#1f1e1d'], ['Charcoal', '#4a4a4b'], ['Steel gray', '#6d6d6e'], ['Dark green', '#2c3a2e'], ['Blue pearl', '#3a4454'], ['Brown', '#5a4334'], ['Gold', '#b08a58'], ['White', '#d8d2c6']],
  quartz:   [['Pure white', '#f1f0ec'], ['Warm white', '#ece6da'], ['Light gray', '#cfcdc9'], ['Concrete', '#a3a19d'], ['Black', '#2a2a2b']],
  butcher:  [['Maple', '#d2a874'], ['Oak', '#b98a55'], ['Cherry', '#9a5a38'], ['Walnut', '#62412b']],
  laminate: [['White', '#ecebe7'], ['Almond', '#ddd2bd'], ['Gray', '#a9a8a5'], ['Black', '#2e2e2f']],
};
// → { tex, inches } for a countertop material and color
function counterFinishTexture(material, hex) {
  const color = hex || (COUNTER_MATERIALS[material] || COUNTER_MATERIALS.quartz).base;
  return _finCached('counter|' + material + '|' + color, () => {
    const base = finRgb(color);
    if (material === 'butcher') return { tex: _finTex(_woodCanvas(1024, 28, base, { seed: 23, plankW: 1.75, minLen: 10, maxLen: 28, tone: 0.24, lines: 3, wiggle: 0.6, grain: 0.3, seam: 0.84, knots: 0 })), inches: 28 };
    if (material === 'granite') return { tex: _finTex(_graniteCanvas(base)), inches: 36 };
    if (material === 'laminate') return { tex: _finTex(_speckCanvas(base, 0.02, 0.04)), inches: 24 };
    return { tex: _finTex(_quartzCanvas(base)), inches: 48 };
  });
}
// Granite: packed, angular crystals (a cell pattern) in a few minerals: dark mica/hornblende,
// the stone's main color, light quartz/feldspar, and a warm accent; larger crystals mixed in.
function _graniteCanvas(base) {
  const S = 1024, L = finLum(base);
  const dark = finMix(base, [10, 10, 10], L > 0.5 ? 0.78 : 0.6);
  const mid = finMix(base, [110, 100, 92], 0.18);
  const light = finMix(base, [238, 234, 228], L > 0.6 ? 0.5 : L < 0.2 ? 0.55 : 0.68);
  const warm = finMix(base, [160, 98, 62], 0.5);
  // [color, share]: dark stones are mostly dark with a few bright flecks; light stones the reverse
  const minerals = L < 0.2 ? [[base, 0.62], [dark, 0.2], [mid, 0.1], [light, 0.06], [warm, 0.02]]
    : L > 0.6 ? [[base, 0.5], [light, 0.22], [dark, 0.2], [mid, 0.05], [warm, 0.03]]
    : [[base, 0.45], [dark, 0.25], [light, 0.18], [mid, 0.08], [warm, 0.04]];
  const pick = t => { for (const m of minerals) { if (t < m[1]) return m[0]; t -= m[1]; } return base; };
  // One cell layer: feature points on a grid that wraps, so the texture tiles
  const layer = (cell, seed) => {
    const n = Math.round(S / cell), rnd = _finRng(seed), pts = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const col = pick(rnd()), sh = 1 + (rnd() - 0.5) * 0.22;
      pts.push({ x: (i + 0.15 + rnd() * 0.7) * cell, y: (j + 0.15 + rnd() * 0.7) * cell, c: col.map(v => v * sh), big: rnd() });
    }
    return { cell, n, pts };
  };
  const fine = layer(4, 11), coarse = layer(12, 12), mott = _finFbm(51, 4, 4);
  const near = (Lr, x, y) => {
    const ci = Math.floor(x / Lr.cell), cj = Math.floor(y / Lr.cell); let best = null, bd = 1e9, bd2 = 1e9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = ci + di, jj = cj + dj, p = Lr.pts[(((jj % Lr.n) + Lr.n) % Lr.n) * Lr.n + (((ii % Lr.n) + Lr.n) % Lr.n)];
      const px = p.x + Math.floor(ii / Lr.n) * S, py = p.y + Math.floor(jj / Lr.n) * S;
      const dd = (px - x) * (px - x) + (py - y) * (py - y);
      if (dd < bd) { bd2 = bd; bd = dd; best = p; } else if (dd < bd2) bd2 = dd;
    }
    return { p: best, edge: Math.sqrt(bd2) - Math.sqrt(bd) };
  };
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x2 = c.getContext('2d'), img = x2.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const big = near(coarse, x, y);
    // About a third of the larger crystals show through; the rest of the stone is fine grain
    const g = big.p.big < 0.28 && big.edge > 0.8 ? big : near(fine, x, y);
    const m = 1 + (mott(x / S * 4, y / S * 4) - 0.5) * 0.3, e = g.edge < 0.7 ? 0.95 : 1;   // faint crystal boundaries
    const i4 = (y * S + x) * 4;
    // Polished stone reads softer than its crystals: blend each one a little toward the ground color
    for (let k = 0; k < 3; k++) d[i4 + k] = (g.p.c[k] * 0.72 + base[k] * 0.28) * m * e;
    d[i4 + 3] = 255;
  }
  x2.putImageData(img, 0, 0);
  return c;
}
// Quartz: an even ground, fine low-contrast speck, a few soft veins
function _quartzCanvas(base) {
  const c = _speckCanvas(base, 0.05, 0.08), S = c.width, x2 = c.getContext('2d'), rnd = _finRng(61), L = finLum(base);
  const vein = finMix(base, L > 0.5 ? [90, 90, 92] : [210, 210, 212], 0.55);
  try { x2.filter = 'blur(3px)'; } catch (e) { /* older browsers: sharp veins */ }
  for (let v = 0; v < 4; v++) {
    const pts = []; let px = rnd() * S, py = rnd() * S, ang = rnd() * Math.PI * 2;
    for (let s = 0; s < 14; s++) { pts.push([px, py]); ang += (rnd() - 0.5) * 0.9; px += Math.cos(ang) * 70; py += Math.sin(ang) * 70; }
    const w = 2 + rnd() * 5, a = 0.05 + rnd() * 0.08;                       // soft, wide, faint: quartz, not cracks
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      x2.strokeStyle = _finCss(vein, a); x2.lineWidth = w; x2.beginPath();
      pts.forEach((q, i) => i ? x2.lineTo(q[0] + ox, q[1] + oy) : x2.moveTo(q[0] + ox, q[1] + oy)); x2.stroke();
    }
  }
  try { x2.filter = 'none'; } catch (e) { /* ignore */ }
  return c;
}
// A plain ground with gentle mottling and fine specks (quartz base, laminate)
function _speckCanvas(base, mottle, speck) {
  const S = 512, rnd = _finRng(3), c = document.createElement('canvas'); c.width = c.height = S;
  const x2 = c.getContext('2d'), img = x2.createImageData(S, S), d = img.data, n = _finFbm(19, 4, 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const sh = 1 + (n(x / S * 4, y / S * 4) - 0.5) * mottle * 2 + (rnd() - 0.5) * speck, i4 = (y * S + x) * 4;
    for (let k = 0; k < 3; k++) d[i4 + k] = base[k] * sh;
    d[i4 + 3] = 255;
  }
  x2.putImageData(img, 0, 0);
  return c;
}

// ════════════════════════════
// BACKSPLASH: 3" × 6" subway tile, rows offset by half a tile
// ════════════════════════════
const BACKSPLASH_DEFAULT_COLORS = { subway: '#f2f0eb', painted: '#e8e2d6' };
const BACKSPLASH_COLOR_PRESETS = {
  subway:  [['White', '#f2f0eb'], ['Cream', '#ece2cc'], ['Light gray', '#cfd0cf'], ['Sage', '#a9b59c'], ['Navy', '#2d3a52'], ['Black', '#26262a']],
  painted: [['Soft white', '#efebe3'], ['Greige', '#d6cdbf'], ['Pale gray', '#d3d5d4'], ['Sage', '#b7bfa8'], ['Blue', '#a9b9c6']],
};
// → { tex, w, h } : covers w × h inches (24" × 12": four tiles across, four rows)
function subwayTileTexture(hex) {
  const color = hex || BACKSPLASH_DEFAULT_COLORS.subway;
  return _finCached('subway|' + color, () => {
    const base = finRgb(color), ppi = 32, W = 24 * ppi, H = 12 * ppi, rnd = _finRng(71);
    const grout = finLum(base) > 0.5 ? finMix(base, [140, 136, 130], 0.4) : finMix(base, [232, 228, 220], 0.6);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x2 = c.getContext('2d');
    x2.fillStyle = _finCss(grout); x2.fillRect(0, 0, W, H);
    const g = 0.0625 * ppi;                                     // 1/16" grout joint
    for (let row = 0; row < 4; row++) for (let col = -1; col < 5; col++) {
      const x0 = col * 6 * ppi + (row % 2 ? 3 * ppi : 0), y0 = row * 3 * ppi, w = 6 * ppi, h = 3 * ppi;
      const tone = finMix(base, rnd() < 0.5 ? [0, 0, 0] : [255, 255, 255], rnd() * 0.05);
      // Glazed tile: slightly pillowed, darker at the edges, a soft highlight near the top
      const gr = x2.createLinearGradient(0, y0, 0, y0 + h);
      gr.addColorStop(0, _finCss(finMix(tone, [255, 255, 255], 0.1)));
      gr.addColorStop(0.18, _finCss(tone)); gr.addColorStop(0.85, _finCss(tone));
      gr.addColorStop(1, _finCss(finMix(tone, [0, 0, 0], 0.1)));
      x2.fillStyle = gr; x2.fillRect(x0 + g, y0 + g, w - 2 * g, h - 2 * g);
      x2.strokeStyle = _finCss(finMix(tone, [0, 0, 0], 0.12), 0.7); x2.lineWidth = 1.2;
      x2.strokeRect(x0 + g + 0.6, y0 + g + 0.6, w - 2 * g - 1.2, h - 2 * g - 1.2);
      x2.fillStyle = 'rgba(255,255,255,0.16)'; x2.fillRect(x0 + g + 4, y0 + g + 3, w - 2 * g - 8, 2);
    }
    return { tex: _finTex(c), w: 24, h: 12 };
  });
}
