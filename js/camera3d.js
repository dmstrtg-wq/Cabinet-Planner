// My Cabinet Planner — js/camera3d.js
// 3D lighting + camera (Build Plan 3.4):
//   • the view always opens on a good angle — worked out from where the cabinets are
//   • walls between you and the room fade out as you orbit (cutaway), so the camera can
//     never be stuck behind a wall
//   • camera presets: 3/4 Hero, Doorway (eye height), face any wall, Overhead
//   • lighting presets: Daylight, Warm interior, Studio (neutral, white — good for PDFs)
//   • floor finish: Plain, Wood, Tile, LVP (looks only)
// Lighting/floor choices are saved on the project (p.scene).
// Loaded by app.html as a classic script (shared global scope). Load order matters —
// see the <script> list at the bottom of app.html.

// ════════════════════════════
// SCENE SETTINGS
// ════════════════════════════
const LIGHTING_PRESETS = {
  // Daylight: a surface facing the room gets just under full light (ambient + most of the hemi),
  // so white doors show their panels and edges. The sun only adds soft shadows; at 1.0 it
  // washed out white cabinets, counters and wood floors (Dan, 2026-12-30).
  daylight: { label: 'Daylight',      bg: 0xeef2f6, amb: [0xffffff, 0.70], hemi: [0xffffff, 0xd9d4ca, 0.27], sun: [0xffffff, 0.2] },
  // (a light tint: a stronger one turns white cabinets tan)
  warm:     { label: 'Warm interior', bg: 0xf2ece3, amb: [0xfff6ea, 0.74], hemi: [0xffefdb, 0xd6c6ad, 0.26], sun: [0xffdcb0, 0.2] },
  // Studio: white backdrop, so it's a touch dimmer with a little more sun than Daylight, or
  // white cabinets vanish into the background
  studio:   { label: 'Studio',        bg: 0xffffff, amb: [0xffffff, 0.66], hemi: [0xffffff, 0xd8d8d8, 0.28], sun: [0xffffff, 0.23] },
};
const FLOOR_FINISHES = { plain: 'Plain', wood: 'Wood', tile: 'Tile', lvp: 'LVP' };
const EYE_HEIGHT = 64;

function projectScene(p) { return { lighting: 'daylight', floor: 'plain', ...((p && p.scene) || {}) }; }
function setScene(key, value) {
  const p = activeProj(); if (!p) return;
  p.scene = { ...projectScene(p), [key]: value };
  persist(); syncScenePanel();
  if (key === 'lighting') { applyLighting(); render3DNow(); return; }
  syncCountertopPanel();                          // the panel's flooring row and square footage
  if (state.viewMode === '3d') renderIsometric();
}
function syncScenePanel() {
  const sc = projectScene(activeProj());
  const l = document.getElementById('light-sel'); if (l) l.value = sc.lighting;
  syncFloorPanel();
  const w = document.getElementById('cam-wall'), r = activeRoom();
  if (w && r) w.innerHTML = '<option value="">Face a wall…</option>' + roomWalls(r)
    .filter(x => wallLength(r, x) > 0).map(x => `<option value="${x}">${escHtml(wallName(r, x))}</option>`).join('');
}
function syncFloorPanel() {
  const sc = projectScene(activeProj());
  const f = document.getElementById('floor-sel'); if (f) f.value = sc.floor;
  const fc = document.getElementById('floor-color'), fw = document.getElementById('floor-color-wrap');
  if (fw) fw.style.display = sc.floor === 'plain' || !FLOOR_FINISHES[sc.floor] ? 'none' : '';
  if (fc && FLOOR_DEFAULT_COLORS[sc.floor]) {
    fc.value = floorColor(sc);
    renderFinishSwatches('floor-swatches', 'floor-color', 'floor', FLOOR_COLOR_PRESETS[sc.floor], floorColor(sc));
  }
}
function applyLighting() {
  if (!iso3D || !iso3D.ambient) return;
  const L = LIGHTING_PRESETS[projectScene(activeProj()).lighting] || LIGHTING_PRESETS.daylight;
  iso3D.scene.background.setHex(L.bg);
  iso3D.ambient.color.setHex(L.amb[0]); iso3D.ambient.intensity = L.amb[1];
  iso3D.hemi.color.setHex(L.hemi[0]); iso3D.hemi.groundColor.setHex(L.hemi[1]); iso3D.hemi.intensity = L.hemi[2];
  iso3D.sun.color.setHex(L.sun[0]); iso3D.sun.intensity = L.sun[1];
}
function render3DNow() { if (iso3D) { updateCutaway(); iso3D.renderer.render(iso3D.scene, iso3D.camera); } }

// ════════════════════════════
// FLOOR FINISHES
// ════════════════════════════
// Textures come from finishes.js (floorFinishTexture), drawn to scale in the chosen color.
// Material for the floor. `planeW/planeD` given → PlaneGeometry (UVs 0..1); otherwise
// ShapeGeometry (UVs are inches).
// The floor's color: the one picked for this finish, or its default (finishes.js)
function floorColor(sc) { return (sc.floorColors && sc.floorColors[sc.floor]) || FLOOR_DEFAULT_COLORS[sc.floor]; }
function floorMaterial(p, planeW, planeD) {
  const sc = projectScene(p), kind = sc.floor;
  if (kind === 'plain' || !FLOOR_FINISHES[kind]) return new THREE.MeshStandardMaterial({ color: 0xE8EDF2, roughness: 0.95 });
  const fin = floorFinishTexture(kind, floorColor(sc)), IN = fin.inches;
  const t = fin.tex.clone(); t.needsUpdate = true;
  if (planeW) t.repeat.set(planeW / IN, planeD / IN); else t.repeat.set(1 / IN, 1 / IN);
  return new THREE.MeshStandardMaterial({ map: t, roughness: kind === 'tile' ? 0.32 : kind === 'lvp' ? 0.6 : 0.5 });
}

// ════════════════════════════
// CUTAWAY: fade walls that stand between the camera and the room
// ════════════════════════════
// Walls are tagged in renderIsometric with their inward direction and a point on their
// room-side face. If the camera is on the far (outside) side of a wall, it's in the way.
function updateCutaway() {
  if (!iso3D) return;
  const cam = iso3D.camera.position;
  iso3D.root.children.forEach(m => {
    const cw = m.userData && m.userData.cutaway; if (!cw) return;
    const outside = (cam.x - cw.px) * cw.nx + (cam.z - cw.pz) * cw.nz < -1;
    const mat = m.material;
    if (mat.userData.faded === outside) return;
    mat.userData.faded = outside;
    mat.transparent = outside; mat.opacity = outside ? 0.1 : 1; mat.depthWrite = !outside;
    mat.needsUpdate = true;
  });
}

// ════════════════════════════
// CAMERA PRESETS
// ════════════════════════════
function roomBounds(r) {
  const { w, h } = roomSize(r);
  return { w, h, cx: w / 2, cz: h / 2, ceiling: r.ceilingHeight || 96 };
}
// Horizontal direction (unit x,z from the room's center toward the camera) that shows the
// most cabinet fronts: each wall's run counts by its length, toward views that face it,
// and a run that would sit between the camera and the room counts against.
function heroDirection(r) {
  const weight = {};
  [...r.cabinets, ...(r.appliances || [])].forEach(i => { weight[i.wall] = (weight[i.wall] || 0) + i.width; });
  const walls = Object.keys(weight).filter(w => wallFrame(r, w));
  if (!walls.length) return [-0.7071, 0.7071];          // empty room: classic south-west 3/4 view
  const total = walls.reduce((s, w) => s + weight[w], 0);
  let best = null;
  for (let k = 0; k < 16; k++) {
    const th = k * Math.PI / 8, d = [Math.cos(th), Math.sin(th)];
    let score = 0;
    walls.forEach(w => {
      const f = wallFrame(r, w), t = f.inward[0] * d[0] + f.inward[1] * d[1];
      score += weight[w] * (t > 0 ? t : t < -0.35 ? 2.2 * t : 0);
    });
    score += total * 0.04 * Math.abs(Math.sin(2 * th));   // tie-break toward 3/4 angles
    if (!best || score > best.score + 1e-6) best = { score, d };
  }
  return best.d;
}
function cameraPresetPose(r, preset) {
  const B = roomBounds(r);
  const cam = iso3D.camera, aspect = cam.aspect || 1.6;
  const vHalf = (cam.fov / 2) * Math.PI / 180, hHalf = Math.atan(Math.tan(vHalf) * aspect);
  const fit = (halfW, halfH) => Math.max(halfW / Math.tan(hHalf), halfH / Math.tan(vHalf));
  if (preset === 'overhead') {
    const H = fit(B.w / 2 * 1.12, B.h / 2 * 1.12) + B.ceiling;
    return { pos: [B.cx, H, B.cz + 0.5], target: [B.cx, 0, B.cz] };
  }
  if (preset === 'doorway') {
    const door = (r.openings || []).find(o => (o.type === 'door' || o.type === 'arch') && wallFrame(r, o.wall));
    if (door) {
      const f = wallFrame(r, door.wall), t = door.offset + door.width / 2;
      const px = f.start[0] + f.dir[0] * t + f.inward[0] * 10, pz = f.start[1] + f.dir[1] * t + f.inward[1] * 10;
      return { pos: [px, EYE_HEIGHT, pz], target: [B.cx, 40, B.cz] };
    }
    // No door drawn: stand inside the room on the side facing the cabinets
    const d = heroDirection(r);
    const reach = Math.min(B.w, B.h) / 2 - 14;
    return { pos: [B.cx + d[0] * reach, EYE_HEIGHT, B.cz + d[1] * reach], target: [B.cx - d[0] * 30, 40, B.cz - d[1] * 30] };
  }
  if (preset.startsWith('wall:')) {
    const w = preset.slice(5), f = wallFrame(r, w); if (!f) return cameraPresetPose(r, 'hero');
    const len = wallLength(r, w), t = len / 2;
    const tx = f.start[0] + f.dir[0] * t, tz = f.start[1] + f.dir[1] * t;
    const dist = fit(len / 2 * 1.08, B.ceiling / 2 * 1.1) + 12;
    // A little above head height, looking slightly down — sees over an island to the base run
    return { pos: [tx + f.inward[0] * dist, Math.min(B.ceiling * 0.72, 70), tz + f.inward[1] * dist], target: [tx + f.inward[0] * 12, 44, tz + f.inward[1] * 12] };
  }
  // hero: 3/4 view from the best side, looking slightly down into the room
  const d = heroDirection(r);
  const dist = fit(Math.max(B.w, B.h) / 2 * 1.05, B.ceiling / 2) * 1.05 + 40;
  return { pos: [B.cx + d[0] * dist * 0.82, B.ceiling * 0.55 + dist * 0.5, B.cz + d[1] * dist * 0.82], target: [B.cx, 34, B.cz] };
}
let _camAnim = null;
function setCameraPreset(preset, instant) {
  const r = activeRoom(); if (!r || !iso3D) return;
  const pose = cameraPresetPose(r, preset);
  const cam = iso3D.camera, ctl = iso3D.controls;
  const B = roomBounds(r), span = Math.max(B.w, B.h, B.ceiling);
  cam.near = Math.max(1, span * 0.005); cam.far = span * 40; cam.updateProjectionMatrix();
  const finish = () => {
    cam.position.set(...pose.pos); ctl.target.set(...pose.target); ctl.update(); render3DNow(); _camAnim = null;
  };
  if (_camAnim) { cancelAnimationFrame(_camAnim.raf); clearTimeout(_camAnim.timer); }
  if (instant || typeof requestAnimationFrame === 'undefined') { finish(); return; }
  const from = { pos: cam.position.clone(), target: ctl.target.clone() }, to = { pos: new THREE.Vector3(...pose.pos), target: new THREE.Vector3(...pose.target) };
  const t0 = performance.now(), ms = 650, ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const step = now => {
    const k = Math.min(1, (now - t0) / ms), e = ease(k);
    cam.position.lerpVectors(from.pos, to.pos, e); ctl.target.lerpVectors(from.target, to.target, e); ctl.update(); render3DNow();
    if (k < 1) _camAnim.raf = requestAnimationFrame(step); else finish();
  };
  _camAnim = { raf: requestAnimationFrame(step), timer: setTimeout(finish, ms + 120) };   // the timer guarantees we land even if frames are paused
}
// Sun + shadow box sized to the room (independent of where the camera is)
function setupSun(r) {
  const B = roomBounds(r), span = Math.max(B.w, B.h, B.ceiling);
  const sun = iso3D.sun;
  sun.position.set(B.cx + span * 0.6, span * 1.6, B.cz - span * 0.5);
  sun.target.position.set(B.cx, 0, B.cz); sun.target.updateMatrixWorld();
  const s = Math.max(B.w, B.h) * 0.9 + 40;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: span * 5 });
  sun.shadow.camera.updateProjectionMatrix();
}
