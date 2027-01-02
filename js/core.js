// My Cabinet Planner — js/core.js
// Config, zoom/pan + rulers, demo mode + sample kitchen, auth, catalog/styles/tax, app state, saving/loading (projectToRow/migrateProject), helpers, modals, view switching.
// Loaded by app.html as a classic script (shared global scope, same as when this was
// inline). Load order matters — see the <script> list at the bottom of app.html.

// ════════════════════════════
// SUPABASE
// ════════════════════════════
const SUPABASE_URL = 'https://ojlbxofgpucihqxgpxzz.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9qbGJ4b2ZncHVjaWhxeGdweHp6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1MzY3ODksImV4cCI6MjA5NjExMjc4OX0.u76wC9KxnY95B_rzV47lvQEBEbYUQ6OysTmNA2w541o';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
let currentUser = null;
let pendingAuthType = null; // 'invite' or 'recovery' if this session arrived via an email link

// ════════════════════════════
// CANVAS ZOOM / PAN
// ════════════════════════════
const CANVAS_SCALE = 6;  // px/inch — fixed internal floor plan resolution
const ELEV_SCALE   = 5;  // px/inch — fixed internal elevation resolution
const RULER_PX     = 24; // thickness of the screen-pinned rulers along the top/left of each viewport
const vpState = {
  floor: { zoom: 1, panX: 0, panY: 0 },
  elev:  { zoom: 1, panX: 0, panY: 0 },
};
// What the on-screen rulers need to know about each drawing, published by
// renderCanvas()/renderElevation(): where inch 0 sits on the internal canvas, the
// drawing's extent in inches, and whether the vertical axis counts upward
// (elevation: height above the floor) or downward (plan: distance from the north wall).
const vpGeom   = { floor: null, elev: null };
const vpCursor = { floor: null, elev: null }; // last mouse position over each viewport, for the ruler cursor marks
const ZOOM_STEPS = [0.08,0.1,0.15,0.2,0.25,0.33,0.5,0.67,0.75,1,1.25,1.5,2,2.5,3,4];
const ZOOM_MIN = 0.08, ZOOM_MAX = 4;

function _vpIds(view) {
  return view === 'floor'
    ? { vp:'fp-viewport',   layer:'fp-zoom-layer',   pct:'fp-zoom-pct',   canvas:'floor-plan',     rulerH:'fp-ruler-h',   rulerV:'fp-ruler-v'   }
    : { vp:'elev-viewport', layer:'elev-zoom-layer', pct:'elev-zoom-pct', canvas:'elevation-plan', rulerH:'elev-ruler-h', rulerV:'elev-ruler-v' };
}

function applyVpTransform(view) {
  const ids = _vpIds(view);
  const st = vpState[view];
  const el = document.getElementById(ids.layer);
  if (el) el.style.transform = `translate(${st.panX}px,${st.panY}px) scale(${st.zoom})`;
  const pct = document.getElementById(ids.pct);
  if (pct) pct.textContent = Math.round(st.zoom * 100) + '%';
  drawViewportRulers(view);
}

// Fit the whole drawing inside the viewport (minus the ruler strips) and center it.
function fitView(view) {
  const ids    = _vpIds(view);
  const canvas = document.getElementById(ids.canvas);
  const vp     = document.getElementById(ids.vp);
  if (!canvas || !vp || !canvas.width || !canvas.height) return;
  const vpW = vp.clientWidth, vpH = vp.clientHeight;
  if (!vpW || !vpH) return; // viewport is hidden — leave state alone so the next visible render fits
  const availW = vpW - RULER_PX, availH = vpH - RULER_PX;
  const zoom = Math.min(availW / canvas.width, availH / canvas.height) * 0.94;
  const st = vpState[view];
  st.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom));
  st.panX = RULER_PX + Math.round((availW - canvas.width  * st.zoom) / 2);
  st.panY = RULER_PX + Math.round((availH - canvas.height * st.zoom) / 2);
  applyVpTransform(view);
}

// Zoom to newZoom keeping the viewport point (cx, cy) fixed on the same spot of the drawing.
function zoomAt(view, newZoom, cx, cy) {
  const st = vpState[view];
  newZoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, newZoom));
  if (newZoom === st.zoom) return;
  st.panX = cx - (cx - st.panX) * (newZoom / st.zoom);
  st.panY = cy - (cy - st.panY) * (newZoom / st.zoom);
  st.zoom = newZoom;
  applyVpTransform(view);
}

function stepZoom(view, dir) {
  const cur = vpState[view].zoom;
  let idx = ZOOM_STEPS.findIndex(s => s >= cur - 0.001);
  if (idx < 0) idx = ZOOM_STEPS.length - 1;
  if (dir > 0 && ZOOM_STEPS[idx] <= cur + 0.001) idx = Math.min(idx + 1, ZOOM_STEPS.length - 1);
  else if (dir < 0) idx = Math.max(idx - 1, 0);
  const vp = document.getElementById(_vpIds(view).vp);
  // Zoom about the center of the drawing area (the part of the viewport not covered by rulers)
  const cx = vp ? RULER_PX + (vp.clientWidth  - RULER_PX) / 2 : 0;
  const cy = vp ? RULER_PX + (vp.clientHeight - RULER_PX) / 2 : 0;
  zoomAt(view, ZOOM_STEPS[idx], cx, cy);
}

// Wheel → zoom multiplier. Proportional to how far the wheel/trackpad actually moved,
// instead of a fixed 10% per event: a trackpad fires dozens of tiny events per swipe,
// which used to compound into a huge jump. Trackpad pinch arrives as a ctrlKey wheel
// with very small deltas, so it gets a larger coefficient.
function wheelZoomFactor(e) {
  let dy = e.deltaY;
  if (e.deltaMode === 1) dy *= 16;        // lines → px
  else if (e.deltaMode === 2) dy *= 120;  // pages → px
  dy = Math.max(-120, Math.min(120, dy));
  const k = e.ctrlKey ? 0.01 : 0.0008;    // 120px mouse notch ≈ ×1.10, a gentle trackpad swipe ≈ ×1.2–1.3
  return Math.exp(-dy * k);
}

// ── Screen-pinned rulers ─────────────────────────────────────────────────────
// Drawn on two thin canvases that sit over the top and left edges of the viewport,
// in *screen* space — so they stay put and stay readable no matter how far the
// drawing is zoomed or panned, and the tick spacing adapts to the zoom level.
function fmtRulerIn(i) {
  const a = Math.abs(i), ft = Math.floor(a / 12), inn = a % 12;
  if (a === 0) return '0';
  const s = inn === 0 ? `${ft}'` : ft === 0 ? `${inn}"` : `${ft}'${inn}"`;
  return (i < 0 ? '-' : '') + s;
}

function drawViewportRulers(view) {
  const ids = _vpIds(view);
  const vp = document.getElementById(ids.vp);
  const rh = document.getElementById(ids.rulerH);
  const rv = document.getElementById(ids.rulerV);
  if (!vp || !rh || !rv) return;
  const vpW = vp.clientWidth, vpH = vp.clientHeight;
  if (!vpW || !vpH) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const setup = (c, w, h) => {
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    c.style.width = w + 'px'; c.style.height = h + 'px';
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return x;
  };
  const hx = setup(rh, vpW, RULER_PX);
  const vx = setup(rv, RULER_PX, vpH);
  const BG = '#f8fafc', BAND = '#ffffff', LINE = '#cbd5e1', MAJOR = '#475569', MINOR = '#94a3b8', OUTSIDE = '#d6dde6', TEXT = '#334155', CURSOR = '#1a6690';
  const FONT = '600 10px Figtree, "Segoe UI", -apple-system, sans-serif';

  hx.fillStyle = BG; hx.fillRect(0, 0, vpW, RULER_PX);
  vx.fillStyle = BG; vx.fillRect(0, 0, RULER_PX, vpH);

  const g = vpGeom[view], st = vpState[view];
  if (g) {
    const ppi = g.scale * st.zoom;                 // screen px per inch
    const ox  = st.panX + g.originX * st.zoom;     // screen x of inch 0
    const oy  = st.panY + g.originY * st.zoom;     // screen y of inch 0
    const dirY = g.vertUp ? -1 : 1;                // which way inches grow on screen

    // Tick spacing: labels ≥ 56px apart, minor ticks ≥ 8px apart, minor divides major.
    const STEPS = [1, 2, 3, 6, 12, 24, 36, 48, 96, 120, 240, 480];
    const major = STEPS.find(s => s * ppi >= 56) || 480;
    const minor = STEPS.find(s => s * ppi >= 8 && major % s === 0) || major;
    const mid   = (major % 2 === 0 && (major / 2) % minor === 0) ? major / 2 : null;

    // Light band marking the extent of the room/wall on each ruler
    hx.fillStyle = BAND; hx.fillRect(ox, 0, g.wIn * ppi, RULER_PX);
    vx.fillStyle = BAND; vx.fillRect(0, g.vertUp ? oy - g.hIn * ppi : oy, RULER_PX, g.hIn * ppi);

    hx.font = FONT; vx.font = FONT; hx.lineWidth = 1; vx.lineWidth = 1;

    // Horizontal ruler (inches along the top edge)
    let i0 = Math.floor((RULER_PX - ox) / ppi / minor) * minor;
    let i1 = Math.ceil((vpW - ox) / ppi / minor) * minor;
    for (let i = i0; i <= i1; i += minor) {
      const x = Math.round(ox + i * ppi) + 0.5;
      if (x < RULER_PX) continue;
      const inside = i >= 0 && i <= g.wIn;
      const isMajor = i % major === 0, isMid = mid !== null && i % mid === 0;
      const len = isMajor ? 12 : isMid ? 8 : 4;
      hx.strokeStyle = !inside ? OUTSIDE : isMajor ? MAJOR : MINOR;
      hx.beginPath(); hx.moveTo(x, RULER_PX); hx.lineTo(x, RULER_PX - len); hx.stroke();
      if (isMajor && inside) {
        hx.fillStyle = TEXT; hx.textAlign = 'left'; hx.textBaseline = 'top';
        hx.fillText(fmtRulerIn(i), x + 3, 3);
      }
    }

    // Vertical ruler (inches down the left edge; upward from the floor in elevation)
    const sy = i => oy + dirY * i * ppi;
    let j0 = Math.floor(Math.min((RULER_PX - oy) * dirY, (vpH - oy) * dirY) / ppi / minor) * minor;
    let j1 = Math.ceil (Math.max((RULER_PX - oy) * dirY, (vpH - oy) * dirY) / ppi / minor) * minor;
    for (let i = j0; i <= j1; i += minor) {
      const y = Math.round(sy(i)) + 0.5;
      if (y < RULER_PX) continue;
      const inside = i >= 0 && i <= g.hIn;
      const isMajor = i % major === 0, isMid = mid !== null && i % mid === 0;
      const len = isMajor ? 12 : isMid ? 8 : 4;
      vx.strokeStyle = !inside ? OUTSIDE : isMajor ? MAJOR : MINOR;
      vx.beginPath(); vx.moveTo(RULER_PX, y); vx.lineTo(RULER_PX - len, y); vx.stroke();
      if (isMajor && inside) {
        // Rotated to read bottom-to-top, placed on the increasing side of the tick
        vx.save(); vx.translate(0, y); vx.rotate(-Math.PI / 2);
        vx.fillStyle = TEXT; vx.textBaseline = 'top';
        if (g.vertUp) { vx.textAlign = 'left';  vx.fillText(fmtRulerIn(i),  3, 3); }
        else          { vx.textAlign = 'right'; vx.fillText(fmtRulerIn(i), -3, 3); }
        vx.restore();
      }
    }

    // Cursor position marks
    const cur = vpCursor[view];
    if (cur) {
      hx.fillStyle = CURSOR; hx.fillRect(Math.round(cur.x), 0, 1, RULER_PX);
      vx.fillStyle = CURSOR; vx.fillRect(0, Math.round(cur.y), RULER_PX, 1);
    }
  }

  // Edge lines and the corner square where the two rulers meet
  hx.fillStyle = LINE; hx.fillRect(0, RULER_PX - 1, vpW, 1);
  vx.fillStyle = LINE; vx.fillRect(RULER_PX - 1, 0, 1, vpH);
  hx.fillStyle = '#f1f5f9'; hx.fillRect(0, 0, RULER_PX, RULER_PX);
  hx.fillStyle = LINE; hx.fillRect(RULER_PX - 1, 0, 1, RULER_PX); hx.fillRect(0, RULER_PX - 1, RULER_PX, 1);
}

function _initVpEvents(view) {
  const vp = document.getElementById(_vpIds(view).vp);
  if (!vp) return;
  let panStart = null;

  // Wheel to zoom, centered on cursor
  vp.addEventListener('wheel', e => {
    e.preventDefault();
    const rect = vp.getBoundingClientRect();
    zoomAt(view, vpState[view].zoom * wheelZoomFactor(e), e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  // Drag on empty space to pan
  vp.addEventListener('mousedown', e => {
    // Only pan on middle-button OR when no cabinet is hit (handled after canvas mousedown)
    if (e.button === 1) { e.preventDefault(); panStart = { x: e.clientX, y: e.clientY, px: vpState[view].panX, py: vpState[view].panY }; vp.classList.add('panning'); }
  });
  vp.addEventListener('mousemove', e => {
    const rect = vp.getBoundingClientRect();
    vpCursor[view] = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (panStart) {
      vpState[view].panX = panStart.px + (e.clientX - panStart.x);
      vpState[view].panY = panStart.py + (e.clientY - panStart.y);
      applyVpTransform(view);
    } else {
      drawViewportRulers(view);
    }
  });
  vp.addEventListener('mouseup', () => { panStart = null; vp.classList.remove('panning'); });
  vp.addEventListener('mouseleave', () => { panStart = null; vp.classList.remove('panning'); vpCursor[view] = null; drawViewportRulers(view); });

  // Rulers are sized to the viewport, so redraw them whenever it changes size
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => drawViewportRulers(view)).observe(vp);

  // Touch: pinch to zoom
  let touches = {};
  let lastDist = null;
  vp.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      lastDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      const rect = vp.getBoundingClientRect();
      touches.cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
      touches.cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
    }
  }, { passive: true });
  vp.addEventListener('touchmove', e => {
    if (e.touches.length === 2 && lastDist) {
      e.preventDefault();
      const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      zoomAt(view, vpState[view].zoom * (dist / lastDist), touches.cx, touches.cy);
      lastDist = dist;
    }
  }, { passive: false });
  vp.addEventListener('touchend', () => { lastDist = null; });
}

// ════════════════════════════
// DEMO MODE
// ════════════════════════════
// Homeowner mode (6.1): /app?pro=<design link name> — a homeowner designing for one company.
// It runs like the demo (no login, saved in this browser) with the pro tools hidden; see
// js/homeowner.js.
const HOME_PRO = (new URLSearchParams(location.search).get('pro') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || null;
// Customer share link (5.6): /app?share=<token> — the customer's view-only copy of a design.
// Also runs like the demo (no login), with every edit switched off (READ_ONLY) and nothing saved.
const SHARE_TOKEN = (new URLSearchParams(location.search).get('share') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) || null;
const READ_ONLY = !!SHARE_TOKEN;
// Inside a dealer's own website (embed.html sets this before anything runs). Always homeowner mode.
const EMBED = (HOME_PRO && window.MCP_EMBED) || null;
const IS_DEMO = new URLSearchParams(location.search).get('demo') === '1' || !!HOME_PRO || !!SHARE_TOKEN;
// Yes/no question, or a text question when `value` is given (null = cancelled). Browsers block
// confirm(), prompt() and alert() in a frame on another website, so there we draw our own.
function askUser(msg, value) {
  if (!EMBED) return Promise.resolve(value === undefined ? confirm(msg) : prompt(msg, value));
  return embedDialog(msg, value === undefined ? 'confirm' : 'prompt', value);
}
function embedDialog(msg, kind, value) {
  return new Promise(done => {
    const d = document.createElement('dialog');
    d.className = 'embed-dialog';
    const p = document.createElement('p'); p.textContent = msg; d.append(p);
    let input = null;
    if (kind === 'prompt') { input = document.createElement('input'); input.type = 'text'; input.value = value || ''; input.setAttribute('aria-label', msg); d.append(input); }
    const row = document.createElement('div'); row.className = 'modal-footer';
    const button = (text, cls, act) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = text; b.onclick = act; row.append(b); return b; };
    const end = v => { d.close(); d.remove(); done(v); };
    if (kind !== 'alert') button('Cancel', 'btn-secondary', () => end(input ? null : false));
    const ok = button('OK', 'btn-primary', () => end(input ? input.value : true));
    d.addEventListener('cancel', e => { e.preventDefault(); end(input ? null : false); });
    if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') ok.click(); });
    d.addEventListener('keydown', e => e.stopPropagation());   // not the planner's shortcuts
    d.append(row); document.body.append(d); d.showModal(); (input || ok).focus();
  });
}
if (EMBED) window.alert = msg => { embedDialog(String(msg), 'alert'); };
function demoGate(action) {
  // Returns true if allowed, false + shows upgrade modal if blocked
  if (!IS_DEMO) return true;
  if (HOME_PRO || SHARE_TOKEN) return false;   // homeowners/customers never see our upgrade offers — those tools are hidden
  openModal('modal-upgrade');
  return false;
}

// A finished sample kitchen every first-time demo visitor lands on: an L run with a
// corner, sink base under a window, dishwasher, range with hood, fridge with end panel,
// uppers, and an island with 42" aisles. White Shaker. Lives only in this browser.
const DEMO_SAMPLE_ID = 'demo-sample-kitchen';
function buildDemoSampleProject() {
  let n = 0;
  const cab = (type, wall, width, offset, extra = {}) => ({
    id: uid(), type, wall, width, offset, height: CATALOG[type].heights[0], depth: CATALOG[type].depth,
    note: '', wallBottom: null, glassDoors: false, styleOverride: null, itemNum: ++n, ...extra });
  const upper = (wall, width, offset, height = 30, wallBottom = 54) =>
    cab('wall', wall, width, offset, { height, depth: 12, wallBottom });
  const app = (type, wall, width, offset, extra = {}) => ({
    id: uid(), type, wall, width, offset, height: APPLIANCES[type].height, note: '',
    customElevBottom: null, price: null, itemNum: ++n, ...extra });
  const room = {
    id: 'demo-sample-room', name: 'Kitchen', shape: 'rect',
    walls: { north: 168, south: 168, east: 144, west: 144 }, ceilingHeight: 96,
    cabinets: [
      // North wall run (from the west end): drawers, dishwasher, sink under the window, blind corner at the east end
      cab('base', 'north', 24, 0), cab('base', 'north', 30, 24), cab('sink', 'north', 36, 78),
      cab('drawerBase', 'north', 18, 114), cab('cornerBase', 'north', 36, 132),
      upper('north', 24, 0), upper('north', 30, 24), upper('north', 24, 54), upper('north', 18, 114), upper('north', 36, 132),
      // East wall run (from the north corner): a 3" filler gives the blind corner its pull clearance
      cab('filler3', 'east', 3, 24, { wallBottom: 0 }),
      cab('base', 'east', 15, 27), cab('base', 'east', 12, 72), cab('fridgePanel', 'east', 0.75, 84, { height: 84 }),
      upper('east', 15, 27), upper('east', 12, 72), upper('east', 36, 84.75, 12, 72),
    ],
    appliances: [
      app('dishwasher', 'north', 24, 54),
      app('range', 'east', 30, 42), app('hood', 'east', 30, 42),
      app('refrigerator', 'east', 36, 84.75),
    ],
    openings: [
      { id: uid(), type: 'window', wall: 'north', width: 36, height: 40, offset: 78, sillHeight: 42 },
      { id: uid(), type: 'door',   wall: 'south', width: 36, height: 80, offset: 30, sillHeight: 0 },
    ],
    islands: [{ id: uid(), width: 54, depth: 36, x: 40, y: 68, label: 'Island' }],   // 42" counter-to-counter aisles
  };
  // Single doors get a hinge side, as a finished design would (Design Check flags missing ones)
  const HINGES = { 'north:114': 'R', 'north:132': 'L', 'east:27': 'R', 'east:72': 'L' };
  room.cabinets.forEach(c => { if (needsHinge(c)) c.hinge = HINGES[c.wall + ':' + c.offset] || 'L'; });
  return {
    id: DEMO_SAMPLE_ID, customer: 'Sample Kitchen', phone: '', company: '', type: 'Kitchen',
    notes: 'A finished example — change anything you like, or use Reset demo to start over.',
    address: '', city: '', state: '', style: 'WS', createdAt: Date.now(), rooms: [room],
    status: 'Lead', activityLog: [], jobCosts: [], trimItems: [],
    quoteLocked: false, lockedQuote: null, quoteHistory: [],
  };
}
function openDemoSampleOnLoad() {
  localStorage.setItem('cp_ui', JSON.stringify({ activeProjectId: DEMO_SAMPLE_ID, activeRoomId: 'demo-sample-room',
    activeWall: 'north', elevWall: 'north', viewMode: '3d', activeOpeningType: 'door' }));
}
// First visit only (no demo projects saved yet) — returning visitors keep their work.
function seedDemoIfFirstVisit() {
  if (!IS_DEMO || HOME_PRO || localStorage.getItem('cp_demo_projects') !== null) return;
  localStorage.setItem('cp_demo_projects', JSON.stringify([buildDemoSampleProject()]));
  openDemoSampleOnLoad();
}
function resetDemo() {
  if (!IS_DEMO) return;
  if (!confirm('Reset the demo? This clears everything you made here and brings back the sample kitchen.')) return;
  localStorage.setItem('cp_demo_projects', JSON.stringify([buildDemoSampleProject()]));
  openDemoSampleOnLoad();
  location.reload();
}

// ════════════════════════════
// AUTH
// ════════════════════════════
let authMode = 'signup'; // 'signup' | 'signin'

function _setFormVisible(visible) {
  const ids = ['auth-heading','auth-sub','login-btn','login-error','auth-toggle-btn','forgot-wrap'];
  const fields = document.querySelectorAll('.login-field');
  ids.forEach(id => document.getElementById(id).style.display = visible ? '' : 'none');
  fields.forEach(el => el.style.display = visible ? '' : 'none');
  document.getElementById('email-confirm-panel').style.display = visible ? 'none' : 'block';
}
function showEmailConfirmPanel(email) {
  document.getElementById('confirm-email-display').textContent = email;
  _setFormVisible(false);
}
function setAuthMode(mode) {
  authMode = mode;
  const isSignUp = mode === 'signup', set = (id, t) => { document.getElementById(id).textContent = t; };
  set('auth-heading', isSignUp ? 'Create your free account' : 'Welcome back');
  set('auth-sub', isSignUp ? 'No credit card required. Start designing right away.' : '');
  set('login-btn', isSignUp ? 'Create Free Account →' : 'Sign In →');
  set('auth-toggle-q', isSignUp ? 'Already have an account?' : 'New here?');
  set('auth-toggle-btn', isSignUp ? 'Sign in' : 'Create a free account');
  set('login-error', '');
  document.getElementById('forgot-wrap').style.display = isSignUp ? 'none' : 'block';
}
function showSignInAfterConfirm() { _setFormVisible(true); setAuthMode('signin'); }
function showSignUpForm() {
  _setFormVisible(true); setAuthMode('signup');
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
}
function toggleAuthMode() { setAuthMode(authMode === 'signup' ? 'signin' : 'signup'); }
// The Sign In and Sign Up buttons on the website open the matching form (?mode=signin or signup)
if (document.getElementById('login-screen') && new URLSearchParams(location.search).get('mode') === 'signin') setAuthMode('signin');

function showLogin() {
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('app-root').classList.add('hidden');
}
function showApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-root').classList.remove('hidden');
  document.getElementById('user-email').textContent = currentUser ? currentUser.email : 'demo@mycabinetplanner.com';
  if (HOME_PRO) {
    document.body.classList.add('demo-mode', 'home-mode');
    if (EMBED) document.body.classList.add('embed-mode', 'sb-collapsed');   // the company's own site is around it already
    return;
  }
  if (SHARE_TOKEN) { document.body.classList.add('demo-mode', 'share-mode'); return; }
  if (IS_DEMO) {
    document.body.classList.add('demo-mode');
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('cp_demo_banner_dismissed') === '1'; } catch (e) {}
    if (!dismissed) {
      const banner = document.getElementById('demo-banner');
      banner.style.display = 'block';
      document.body.classList.add('demo-banner-on');
      document.body.style.setProperty('--demo-banner-h', banner.offsetHeight + 'px');
    }
  }
}
// The banner is part of the page layout (pushes the app down instead of covering the
// header). Dismissing it gives the space back and keeps it hidden for this browser tab.
function dismissDemoBanner() {
  document.getElementById('demo-banner').style.display = 'none';
  document.body.classList.remove('demo-banner-on');
  try { sessionStorage.setItem('cp_demo_banner_dismissed', '1'); } catch (e) {}
  if (typeof fitView === 'function' && state.activeProjectId) fitView(state.viewMode === 'elevation' ? 'elev' : 'floor');
  if (state.viewMode === '3d' && typeof resizeIso3D === 'function') resizeIso3D();
}
// "Get listed" on Find a Pro sends companies here with ?listing=1: once they're signed in
// (or have just made an account), take them straight to their Find a Pro listing settings.
function goToListingIfAsked() {
  if (new URLSearchParams(location.search).get('listing') !== '1') return false;
  window.location.href = '/profile#listing';
  return true;
}
// The plan buttons on the website send people here with ?plan=silver or gold: once they're signed
// in (or have just made an account), take them on to that plan in their profile.
function planAskedFor() { const p = new URLSearchParams(location.search).get('plan'); return ['silver', 'gold'].includes(p) ? p : null; }
function goToPlanIfAsked() {
  const plan = planAskedFor();
  if (!plan) return false;
  window.location.replace(`/profile?checkout=${plan}`);
  return true;
}
async function handleSignIn() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');
  const err = document.getElementById('login-error');
  if (!email || !password) { err.textContent = 'Enter your email and password.'; return; }
  err.textContent = '';

  if (authMode === 'signup') {
    btn.disabled = true; btn.textContent = 'Creating account…';
    const { data, error } = await db.auth.signUp({ email, password,
      ...(planAskedFor() ? { options: { emailRedirectTo: `${location.origin}/app?plan=${planAskedFor()}` } } : {}) });   // the confirm email leads back to the plan they chose
    if (error) { err.textContent = error.message; btn.disabled = false; btn.textContent = 'Create Free Account →'; return; }
    // The address already has an account: Supabase answers as if all went well but sends no email
    // (the user it returns has no identities), so don't tell them to wait for one.
    if (!data.session && data.user && data.user.identities && !data.user.identities.length) {
      btn.disabled = false;
      setAuthMode('signin');
      err.textContent = 'This email already has an account. Sign in with your password, or use the forgot password link to set a new one.';
      return;
    }
    if (data.session) {
      // Auto-confirmed (email confirmation disabled in Supabase)
      currentUser = data.user;
      btn.disabled = false;
      if (goToPlanIfAsked() || goToListingIfAsked()) return;
      showApp();
      await resolveTeamContext();
      await loadAccountData();
      maybeStartTour();
    } else {
      // Email confirmation required — show confirmation panel
      btn.disabled = false; btn.textContent = 'Create Free Account →';
      showEmailConfirmPanel(email);
    }
    return;
  }

  btn.disabled = true; btn.textContent = 'Signing in…';
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  btn.disabled = false; btn.textContent = 'Sign In →';
  if (error) { err.textContent = error.message; return; }
  currentUser = data.user;
  if (goToPlanIfAsked() || goToListingIfAsked()) return;
  showApp();
  await resolveTeamContext();
  await loadAccountData();
  openProjectFromUrl();
  if (typeof openLeadFromUrl === 'function') openLeadFromUrl();   // homeowner design → project (6.1)
  maybeStartTour();
}
async function handleForgotPassword() {
  const email = document.getElementById('login-email').value.trim();
  const err   = document.getElementById('login-error');
  if (!email) { err.style.color='#1a6690'; err.textContent = 'Enter your email address above first.'; return; }
  err.textContent = '';
  const { error } = await db.auth.resetPasswordForEmail(email, {
    redirectTo: 'https://mycabinetplanner.com'
  });
  if (error) { err.textContent = error.message; }
  else { err.style.color='#16a34a'; err.textContent = '✓ Reset link sent — check your email.'; }
}
async function handleSignOut() {
  await db.auth.signOut();
  currentUser = null;
  state.projects = [];
  state.activeProjectId = null;
  state.activeRoomId = null;
  localStorage.removeItem('cp_ui');
  showLogin();
  showWelcome();
}

// ════════════════════════════
// CATALOG
// ════════════════════════════
const CATALOG = {
  base:       { label:'Base',        widths:[9,12,15,18,21,24,27,30,33,36], heights:[34.5],     depth:24, color:'#3B82F6', abbr:'B'},
  baseFullDoor: { label:'Full Height Door Base', widths:[9,12,15,18,24,30], heights:[34.5],  depth:24, color:'#2563EB', abbr:'BFD'},   // no top drawer (Dan, 2026-12-05)
  wall:       { label:'Wall',        widths:[9,12,15,18,21,24,27,30,33,36], heights:[12,15,18,24,30,36,42], depth:12, color:'#93C5FD', abbr:'W'},
  tall:       { label:'Tall/Pantry', widths:[15,18,24,30],                  heights:[84,90,96], depth:24, color:'#1D4ED8', abbr:'WP'},
  sink:       { label:'Sink Base',   widths:[24,27,30,33,36,42],            heights:[34.5],     depth:24, color:'#06B6D4', abbr:'SB'},
  vanity:     { label:'Vanity',      widths:[24,30,36,48,60,72],            heights:[34.5],     depth:21, color:'#22C55E', abbr:'V'},
  drawerBase: { label:'Drawer Base', widths:[12,15,18,21,24,30,36],         heights:[34.5],     depth:24, color:'#A855F7', abbr:'DB'},
  // Blind corner base: any width from 39" to 48" (typed like a filler, e.g. 42 1/2). It's ordered and
  // priced as the next stock size up (see stockWidth). (Requested 2026-12-05.)
  cornerBase:  { label:'Corner Base',           widths:[39,42,45,48], heights:[34.5],            depth:24, color:'#F59E0B', abbr:'CB', anyWidth:[39,48]},
  lazysusan:   { label:'Lazy Susan',            widths:[33,36],        heights:[34.5],              depth:24, color:'#F97316', abbr:'LS'},
  // Fillers: any width/height, anywhere on the wall (widths/heights below are just the
  // starting sizes). Priced as the stock piece they're ripped from — see fillerPriceParts().
  filler3:     { label:'Filler',                widths:[3],         heights:[34.5],              depth:24, color:'#9CA3AF', abbr:'FL', filler:true, stock:3 },
  filler6:     { label:'Filler',                widths:[6],         heights:[34.5],              depth:24, color:'#9CA3AF', abbr:'FL', filler:true, stock:6 },
  fridgePanel: { label:'Fridge End Panel',      widths:[0.75],      heights:[84,90,96],          depth:24, color:'#CBD5E1', abbr:'FEP', panel:true},
  // Decorative end panels (Dan, 2026-10-20): placed by hand at the end of a run, priced from
  // the price sheet by height. They sit at any height like a filler (wall panels at 54").
  basePanel:   { label:'Base End Panel',        widths:[0.75],      heights:[34.5],              depth:24, color:'#CBD5E1', abbr:'BEP', panel:true},
  wallPanel:   { label:'Wall End Panel',        widths:[0.75],      heights:[12,15,18,24,30,36,42], depth:12, color:'#CBD5E1', abbr:'WEP', panel:true},
  diagWall:    { label:'Diagonal Corner Wall',  widths:[24,27],     heights:[30,36,42],          depth:12, color:'#7DD3FC', abbr:'DCW'},
  // Cabinets that hold a built-in appliance (Build Plan 3.3, Dan 2026-10-02): the cabinet is
  // priced from the price sheet, the appliance placed inside it keeps its own price.
  ovenTall:     { label:'Oven Cabinet',          widths:[27,30,33],  heights:[84,90,96],          depth:24, color:'#1E3A8A', abbr:'OC'},
  mwDrawerBase: { label:'Microwave Drawer Base', widths:[24,30],     heights:[34.5],              depth:24, color:'#7C3AED', abbr:'MDB'},
  // Bathroom (7.4)
  linenTall:    { label:'Linen Tower',           widths:[15,18,24],  heights:[84,90,96],          depth:21, color:'#0E7490', abbr:'LT'},
  // Living room / hallway (7.4b)
  mediaBase:    { label:'Media Base',            widths:[24,30,36,48,60,72], heights:[24,30],      depth:18, color:'#0F766E', abbr:'MB'},
  openTall:     { label:'Open Bookcase',         widths:[18,24,30,36], heights:[84,90,96],         depth:12, color:'#65A30D', abbr:'BC'},
  locker:       { label:'Locker / Mudroom Unit', widths:[15,18,24],  heights:[84,90,96],          depth:18, color:'#B45309', abbr:'LK'},
  bench:        { label:'Bench Seat Base',       widths:[24,30,36,48], heights:[18],              depth:18, color:'#A16207', abbr:'BN'},
};
// Cabinet types priced per width × height on the price sheet (the rest per width)
// (diagWall joined 2026-10-05 — suppliers price 30/36/42-high diagonal walls differently; a
// width-only price saved before then still applies as a fallback.)
// (wallPanel joined 2026-10-20. The fridge panel stays one price per panel, as saved before.)
const PRICE_BY_HEIGHT = ['woodHoodWall', 'wall', 'tall', 'ovenTall', 'linenTall', 'mediaBase', 'openTall', 'locker', 'diagWall', 'wallPanel'];
// End panels: a 3/4" board standing at the end of a run, no doors
function isEndPanel(type) { return !!(CATALOG[type] && CATALOG[type].panel); }
// Returns company-specific styles if set, otherwise generic defaults
const DEFAULT_STYLES = [
  {code:'WS', name:'White Shaker',   swatch:'#F5F4F0'},
  {code:'GS', name:'Grey Shaker',    swatch:'#9CA3AF'},
  {code:'ES', name:'Espresso',       swatch:'#3B2314'},
  {code:'NW', name:'Natural Wood',   swatch:'#C9A96D'},
];
// Finishes added by a supplier price-list import (5.8) carry a `supplier` name; they're
// shown grouped under it (the style panel groups by `tier`).
function getStyles() {
  // Homeowner mode: the company's own finish names and colors (published with its design link)
  if (HOME_PRO) { const f = (window.HOME_LISTING && HOME_LISTING.finishes) || []; return f.length ? f : DEFAULT_STYLES; }
  if (SHARE_TOKEN) { const f = (window.SHARE_DATA && SHARE_DATA.payload && SHARE_DATA.payload.styles) || []; return f.length ? f : DEFAULT_STYLES; }
  const raw = companyProfile.custom_styles;
  const cs = (raw && Array.isArray(raw)) ? raw : [];
  const order = [...new Set(cs.map(s => s.supplier || ''))];
  const own = cs.map(s => (s.supplier && !s.tier) ? { ...s, tier: s.supplier } : s)
    .sort((a, b) => order.indexOf(a.supplier || '') - order.indexOf(b.supplier || ''));
  // Every account's finishes are its own saved list (the owner accounts' supplier catalog was
  // moved into their saved list on 2026-10-07, so supplier names never ship in public code).
  return own.length ? own : DEFAULT_STYLES;
}

// ════════════════════════════
// DOOR CONSTRUCTION PROFILES — per Matrix Cabinets spec sheets (2025 catalog).
// 'flat'   = Recessed Square, plain center panel (standard Shaker + Petit/Micro Shaker lines)
// 'raised' = Raised Square / "reversed raised" center panel (Gramercy, Uptown, Signature,
//            Blaze Black, Midtown, Nova, Townplace) — drawn with a beveled inner panel.
// frame: 'narrow' = the Petit/Micro Shaker line — visibly slimmer stile/rail than standard
// Shaker, per company naming ("Petit"). Not to exact scale — no published width in the
// manufacturer spec sheet, just deliberately narrower.
// ════════════════════════════
const DOOR_PROFILE = {
  AW:{panel:'flat',frame:'std'},    AP:{panel:'flat',frame:'std'},
  PW:{panel:'flat',frame:'narrow'}, PR:{panel:'flat',frame:'narrow'},
  PS:{panel:'flat',frame:'narrow'}, PD:{panel:'flat',frame:'narrow'}, PH:{panel:'flat',frame:'narrow'},
  AH:{panel:'flat',frame:'std'},    AZ:{panel:'flat',frame:'std'},
  AB:{panel:'flat',frame:'std'},    AR:{panel:'flat',frame:'std'},
  AG:{panel:'flat',frame:'std'},    AX:{panel:'flat',frame:'std'},    TS:{panel:'flat',frame:'std'},
  GW:{panel:'raised',frame:'std'},  TW:{panel:'raised',frame:'std'},  SL:{panel:'raised',frame:'std'},
  AA:{panel:'raised',frame:'std'},  TG:{panel:'raised',frame:'std'},
  AN:{panel:'raised',frame:'std'},  TQ:{panel:'raised',frame:'std'},
};
function getDoorProfile(code) { return DOOR_PROFILE[code] || {panel:'flat', frame:'std'}; }

// Draws one door/drawer-front panel, frame proportioned to the style's real door
// construction instead of a fixed 4px inset for every style.
// Is a finish dark enough to need light text on it? (perceived brightness, any color)
function swatchIsDark(hex) {
  const n = parseInt(String(hex || '').replace('#', ''), 16); if (isNaN(n)) return false;
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) < 120;
}
function drawDoorPanel(ctx, x, y, w, h, code, scale, PDF) {
  const profile = getDoorProfile(code);
  const frameIn = profile.frame === 'narrow' ? 1.1 : 2.1;
  const f = Math.max(2, Math.min(frameIn * scale, w * 0.28, h * 0.28));
  ctx.strokeStyle = PDF ? '#333333' : '#475569';
  ctx.lineWidth = PDF ? 1.2 : 1;
  ctx.strokeRect(x + f, y + f, w - 2*f, h - 2*f);
  if (profile.panel === 'raised') {
    const b = Math.max(2, Math.min(f * 0.6, (w - 2*f) * 0.3, (h - 2*f) * 0.3));
    const ix = x+f+b, iy = y+f+b, iw = w-2*f-2*b, ih = h-2*f-2*b;
    if (iw > 2 && ih > 2) {
      ctx.strokeStyle = PDF ? '#666666' : '#94A3B8'; ctx.lineWidth = PDF ? 0.8 : 0.7;
      ctx.strokeRect(ix, iy, iw, ih);
      ctx.beginPath();
      ctx.moveTo(x+f, y+f);       ctx.lineTo(ix, iy);
      ctx.moveTo(x+w-f, y+f);     ctx.lineTo(ix+iw, iy);
      ctx.moveTo(x+f, y+h-f);     ctx.lineTo(ix, iy+ih);
      ctx.moveTo(x+w-f, y+h-f);   ctx.lineTo(ix+iw, iy+ih);
      ctx.stroke();
    }
  }
}

// ════════════════════════════
// US STATE SALES TAX RATES (base state rate %)
// ════════════════════════════
// State BASE sales-tax rates. Legacy only: projects made before tax was saved per project showed
// these, so openProject() copies the rate onto them once to keep their totals unchanged. New
// projects use the company default (real rates include local tax, which this table lacks).
const STATE_TAX = {
  AL:4.0,AK:0.0,AZ:5.6,AR:6.5,CA:7.25,CO:2.9,CT:6.35,DE:0.0,FL:6.0,GA:4.0,
  HI:4.0,ID:6.0,IL:6.25,IN:7.0,IA:6.0,KS:6.5,KY:6.0,LA:4.45,ME:5.5,MD:6.0,
  MA:6.25,MI:6.0,MN:6.875,MS:7.0,MO:4.225,MT:0.0,NE:5.5,NV:6.85,NH:0.0,NJ:6.625,
  NM:5.0,NY:4.0,NC:4.75,ND:5.0,OH:5.75,OK:4.5,OR:0.0,PA:6.0,RI:7.0,SC:6.0,
  SD:4.5,TN:7.0,TX:6.25,UT:4.85,VT:6.0,VA:5.3,WA:6.5,WV:6.0,WI:5.0,WY:4.0,DC:6.0
};
const US_STATES = [
  ['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],
  ['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['FL','Florida'],['GA','Georgia'],
  ['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],
  ['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],['MD','Maryland'],
  ['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],['MO','Missouri'],
  ['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],
  ['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],
  ['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],
  ['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],
  ['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming'],['DC','Washington DC']
];

const APPLIANCES = {
  refrigerator:    { label:'Refrigerator',              widths:[30,33,36],    heights:[66,68,70,72], height:70,   depth:30, color:'#6B7280', abbr:'REF', wallMount:false, elevBottom:0  },
  range:           { label:'Range / Stove',             widths:[30,36],       height:36,             depth:25, color:'#374151', abbr:'RNG', wallMount:false, elevBottom:0  },
  dishwasher:      { label:'Dishwasher',                widths:[24],          height:34.5,           depth:24, color:'#6B7280', abbr:'DW',  wallMount:false, elevBottom:0  },
  microwave:       { label:'OTR Microwave',             widths:[30,36],       height:16,             depth:17, color:'#4B5563', abbr:'MWV', wallMount:true,  elevBottom:54, elevBottomOptions:[48,54,60,66,72] },
  cooktop:         { label:'Cooktop',                   widths:[30,36],       height:4,              depth:21, color:'#1F2937', abbr:'CTP', wallMount:false, elevBottom:32 },
  hood:            { label:'Range Hood',                widths:[30,36,42],    height:18,             depth:20, color:'#9CA3AF', abbr:'RH',  wallMount:true,  elevBottom:60 },
  // Wood range hood (2026-12-05): built by the cabinet maker in the door style, priced from the price
  // list like a cabinet. Three styles (WOOD_HOOD_STYLES); the style sets its height, depth and height off the floor.
  woodHood:        { label:'Wood Range Hood',           widths:[30,36,42,48], height:24,             depth:18, color:'#B45309', abbr:'WH',  wallMount:true,  elevBottom:60,
                     elevBottomFor: a => (WOOD_HOOD_STYLES[a.variant] || WOOD_HOOD_STYLES.wall).bottom, depths:[12,15,18,21,24] },
  beverageCooler:  { label:'Beverage Cooler (UC)',      widths:[18,24,30,36], height:34.5,           depth:24, color:'#60A5FA', abbr:'BEV', wallMount:false, elevBottom:0  },
  // Floating shelves (7.3): any length, depth, thickness, a stack of several, any room — custom work, priced on the quote
  floatingShelf:   { label:'Floating Shelf',            widths:[24,30,36,42,48,60,72], height:2.5,     depth:12, color:'#D97706', abbr:'FSH', wallMount:true,  elevBottom:60, elevBottomOptions:[36,42,48,54,60,66,72,78,84],
                     depths:[8,10,12,14], thicknesses:[1.5,2,2.5,3] },
  // Built-ins: these sit inside their cabinet (builtIn = the cabinet type that holds them)
  wallOven:        { label:'Wall Oven',                 widths:[27,30],       heights:[29,51], height:29, depth:24, color:'#374151', abbr:'WO',  wallMount:false, elevBottom:32, elevBottomFor: a => (a.height || 29) >= 50 ? 20 : 32, elevBottomOptions:[16,20,24,28,32,36,40], builtIn:'ovenTall' },
  microwaveDrawer: { label:'Microwave Drawer',          widths:[24,30],       height:15,             depth:24, color:'#4B5563', abbr:'MWD', wallMount:false, elevBottom:18.5, builtIn:'mwDrawerBase' },
  // Bathroom fixtures (7.4): placed for layout and looks. They only go on the quote if a
  // price is entered (fixture:true). Sizes are common US sizes.
  toilet:          { label:'Toilet',                    widths:[20],          height:30,             depth:28, color:'#E5E7EB', abbr:'WC',  wallMount:false, elevBottom:0,  fixture:true },
  tub:             { label:'Bathtub (alcove)',          widths:[60,66,72],    height:20,             depth:30, color:'#E5E7EB', abbr:'TUB', wallMount:false, elevBottom:0,  fixture:true },
  shower:          { label:'Shower',                    widths:[32,36,42,48,60], height:78,          depth:36, color:'#BAE6FD', abbr:'SHW', wallMount:false, elevBottom:0,  fixture:true, depths:[32,36,42,48] },
  mirror:          { label:'Mirror',                    widths:[24,30,36,48,60], heights:[30,36,42], height:36, depth:1, color:'#CBD5E1', abbr:'MIR', wallMount:true, elevBottom:42, elevBottomOptions:[36,38,40,42,44,46,48], fixture:true },
  medicineCabinet: { label:'Medicine Cabinet',          widths:[15,20,24,30], height:26,             depth:5,  color:'#94A3B8', abbr:'MC',  wallMount:true,  elevBottom:44, elevBottomOptions:[40,42,44,46,48], fixture:true },
  sconce:          { label:'Wall Sconce',               widths:[6],           height:12,             depth:6,  color:'#FDE68A', abbr:'SC',  wallMount:true,  elevBottom:66, elevBottomOptions:[60,62,64,66,68,70,72], fixture:true },
  // Living room (7.4b): TV, width = the set's actual width for 50/55/65/75/85" screens
  tv:              { label:'TV (wall-mounted)',         widths:[44,49,57,66,75], height:28,          depth:3,  color:'#111827', abbr:'TV',  wallMount:true,  elevBottom:42, elevBottomOptions:[36,40,42,44,48,52,56,60], fixture:true,
                     heightFor: w => Math.round(w * 9 / 16 + 1), sizeLabel: w => ({ 44: '50" TV', 49: '55" TV', 57: '65" TV', 66: '75" TV', 75: '85" TV' }[w] || w + '" wide TV') },
};
// Kitchen extras (7.5): looks only — never on the quote (decor:true), even with a price.
// Countertop appliances sit on the counter (bottom at 36").
Object.assign(APPLIANCES, {
  coffeeMaker:      { label:'Coffee Maker',          widths:[10], height:15, depth:12, color:'#1F2937', abbr:'CM',  wallMount:false, elevBottom:36, decor:true },
  standMixer:       { label:'Stand Mixer',           widths:[14], height:14, depth:9,  color:'#B91C1C', abbr:'MX',  wallMount:false, elevBottom:36, decor:true },
  toaster:          { label:'Toaster',               widths:[12], height:8,  depth:7,  color:'#9CA3AF', abbr:'TS',  wallMount:false, elevBottom:36, decor:true },
  counterMicrowave: { label:'Countertop Microwave',  widths:[20], height:12, depth:15, color:'#374151', abbr:'CMW', wallMount:false, elevBottom:36, decor:true },
});
// Free-standing furniture (7.5): kept in room.furniture as { id, type, x, y, width, depth, face },
// placed anywhere like an island. Scale references for the plan and 3D — never quoted.
const FURNITURE = {
  tableRect:  { label:'Dining Table',  sizes:[[60,36],[72,40],[84,42]], height:30, color:'#A47148', abbr:'TBL' },
  tableRound: { label:'Round Table',   sizes:[[42,42],[48,48],[54,54]], height:30, color:'#A47148', abbr:'TBL', round:true },
  chair:      { label:'Dining Chair',  sizes:[[18,20]],                  height:36, color:'#7C5A3A', abbr:'CH',  faces:true },
  stool:      { label:'Counter Stool', sizes:[[17,17]],                  height:30, color:'#475569', abbr:'ST',  faces:true, round:true },
};

// What kind of room a room is (7.4): stored as room.kind, or worked out from its name
const ROOM_KINDS = { kitchen: 'Kitchen', bath: 'Bathroom', hall: 'Hallway', living: 'Living room', laundry: 'Laundry', other: 'Other' };
function roomKind(r) {
  if (r && ROOM_KINDS[r.kind]) return r.kind;
  const n = ((r && r.name) || '').toLowerCase();
  if (/bath|powder|vanity|ensuite|en-suite/.test(n)) return 'bath';
  if (/hall|entry|mud/.test(n)) return 'hall';
  if (/living|family|den|media|entertain|great room/.test(n)) return 'living';
  if (/laundry|utility/.test(n)) return 'laundry';
  return 'kitchen';
}
// Cabinets an appliance may sit inside (so they don't count as overlapping): built-ins in
// their own cabinet, and a cooktop dropped into the counter over a base cabinet.
const APPLIANCE_HOSTS = { wallOven: ['ovenTall'], microwaveDrawer: ['mwDrawerBase'], cooktop: ['base', 'baseFullDoor', 'drawerBase'] };
// Looks (3D + elevation only; never affects price). Panel-ready takes the door style.
const APPLIANCE_FINISHES = {
  stainless: { label: 'Stainless',        color: '#C5C9CE' },
  black:     { label: 'Black stainless',  color: '#3B3D41' },
  white:     { label: 'White',            color: '#F1F1EF' },
  panel:     { label: 'Panel-ready (door style)' },
};
const PANEL_READY_TYPES = ['refrigerator', 'dishwasher', 'beverageCooler'];
const SHELF_FINISHES = { wood: { label: 'Natural wood', color: '#B07A45', grain: true }, walnut: { label: 'Walnut', color: '#5C3B22', grain: true },
  cabinet: { label: 'Match the cabinets' }, white: { label: 'White', color: '#F2F1EE' }, black: { label: 'Black', color: '#2B2B2B' } };
const FINISHED_APPLIANCES = ['refrigerator', 'range', 'dishwasher', 'microwave', 'hood', 'beverageCooler', 'wallOven', 'microwaveDrawer'];
const APPLIANCE_VARIANTS = {
  refrigerator: { french: 'French door', sxs: 'Side-by-side', top: 'Top freezer' },
  hood:         { auto: 'Auto (under a cabinet → insert)', chimney: 'Chimney', under: 'Under-cabinet' },
  woodHood:     { wall: 'Between cabinets', chimney: 'Curved, with chimney', canopy: 'Canopy, with chimney' },
};
// The three wood hood styles. Sizes from the trade drawings: between cabinets 24" high (taller to
// match taller uppers); curved chimney 46" high, 8" band, chimney 17" x 9 1/2"; canopy 22" hood
// (8" band) under an 18" chimney 30" high. Chimneys run up to the ceiling (cut down if it's lower).
// Depths are starting points and can be changed per hood.
const WOOD_HOOD_STYLES = {
  wall:    { label: 'Between cabinets',     heights: [24, 30, 36, 42], depth: 18, bottom: 60, priceType: 'woodHoodWall',    code: 'WH',  band: 8 },
  chimney: { label: 'Curved, with chimney', heights: [46],             depth: 20, bottom: 66, priceType: 'woodHoodChimney', code: 'WHC', band: 8, hood: 24, flue: [17, 9.5] },
  canopy:  { label: 'Canopy, with chimney', heights: [52],             depth: 21, bottom: 66, priceType: 'woodHoodCanopy',  code: 'WHK', band: 8, hood: 22, flue: [18, 10] },
};
const isWoodHood = a => !!a && a.type === 'woodHood';
function woodHoodStyle(a) { return WOOD_HOOD_STYLES[a && a.variant] || WOOD_HOOD_STYLES.wall; }
// As a cabinet for pricing and item codes: its price-list type, width, and (between cabinets) height
function woodHoodAsCab(a) { const st = woodHoodStyle(a); return { type: st.priceType, width: a.width, height: a.height || st.heights[0], styleOverride: null }; }
// From the price list in the project's finish, like a cabinet (MSRP finishes get their MSRP %; the
// markup isn't added, same as crown). null when the list doesn't price it.
function woodHoodPrice(a) { return cabinetPrice(woodHoodAsCab(a), { noMarkup: true }); }
// What an appliance adds to the quote: a typed price, or for a wood hood its price-list price
function appliancePrice(a) {
  if (a.price != null && a.price > 0) return a.price;
  return isWoodHood(a) ? woodHoodPrice(a) : null;
}

const OPENING_LABELS = { door:'Door', window:'Window', 'sink-loc':'Sink', arch:'Opening' };

// ════════════════════════════
// STATE
// ════════════════════════════
let showDimensions = false;
let showItemNumbers = false;
let showWorkTriangle = false;

let state = {
  projects: [],
  activeProjectId: null,
  activeRoomId: null,
  activeWall: 'north',
  elevWall: 'north',
  viewMode: 'floor',
  activeOpeningType: 'door',
};

// ════════════════════════════
// PERSISTENCE
// ════════════════════════════
let saveTimer = null;
function setSyncStatus(status) {
  const dot = document.getElementById('sync-dot');
  const lbl = document.getElementById('sync-label');
  if (!dot) return;
  dot.className = 'sync-dot' + (status === 'saving' ? ' saving' : status === 'error' ? ' error' : '');
  lbl.textContent = status === 'saving' ? 'Saving…' : status === 'error' ? 'Error saving' : 'Saved';
}
function persist() {
  if (READ_ONLY) return;   // a customer's share-link view never saves anything
  localStorage.setItem('cp_ui', JSON.stringify({
    activeProjectId: state.activeProjectId,
    activeRoomId: state.activeRoomId,
    activeWall: state.activeWall,
    elevWall: state.elevWall,
    viewMode: state.viewMode,
    activeOpeningType: state.activeOpeningType,
  }));
  clearTimeout(saveTimer);
  setSyncStatus('saving');
  saveTimer = setTimeout(syncActiveProject, 1000);
  if (typeof updateCountertopStats === 'function') { updateCountertopStats(activeProj()); syncCountertopPanel(); } // counters.js
  if (typeof renderDesignCheck === 'function') renderDesignCheck();                                              // designcheck.js
  if (typeof historyNoteChange === 'function') historyNoteChange(); // undo/redo (history.js)
}
// Demo and Free accounts keep projects in this browser only; Silver+ saves to Supabase.
// Load and save must make the same choice, or a Free user's work vanishes on reload.
function isLocalOnly() { return IS_DEMO || !currentUser || !canAccess('silver'); }
// Each signed-in account gets its own key so two logins on one browser never share
// projects. Anonymous demo keeps the original key.
function localProjectsKey() {
  if (HOME_PRO) return 'cp_home_' + HOME_PRO;   // a homeowner's designs for this company
  return (IS_DEMO || !currentUser) ? 'cp_demo_projects' : 'cp_projects_' + currentUser.id;
}
function readLocalProjects() {
  const key = localProjectsKey();
  let saved = localStorage.getItem(key);
  // One-time carry-over: before per-account keys, signed-in Free users saved under the
  // demo key. Free accounts only (never uploaded to a paid account, since that key can
  // also hold anonymous demo projects), and only if this account has never had a key.
  // (The demo's built-in Sample Kitchen never comes along — only designs the person made.)
  let carried = false;
  if (saved === null && key !== 'cp_demo_projects' && !HOME_PRO && isLocalOnly()) { saved = localStorage.getItem('cp_demo_projects'); carried = true; }
  try {
    const list = saved ? JSON.parse(saved).map(migrateProject) : [];
    return carried || key !== 'cp_demo_projects' ? list.filter(p => p.id !== DEMO_SAMPLE_ID) : list;
  } catch (e) { return []; }
}
function writeLocalProjects(projects) {
  localStorage.setItem(localProjectsKey(), JSON.stringify(projects));
}
async function syncActiveProject() {
  const p = activeProj();
  if (!p) return;
  if (isLocalOnly()) {
    writeLocalProjects(state.projects);
    setSyncStatus('saved');
    return;
  }
  const { error } = await upsertProjectRow(p);
  setSyncStatus(error ? 'error' : 'saved');
  if (error) console.error('Sync error:', error);
  if (p._newerSchema && !p._newerSchemaWarned) { p._newerSchemaWarned = true; alert(error.message); }
}
// ── Project save format ─────────────────────────────────────────────────────
// A Supabase row keeps a few fields in their own columns and everything else in `data`.
// projectToRow / rowToProject are the ONLY places that know this split, and `data` gets
// every other field automatically — so a new project field can't be silently dropped.
const PROJECT_SCHEMA_VERSION = 3;   // 3 = rooms may have an outline (room model v2, roommodel.js); projects without one stay 2
const PROJECT_COLUMN_FIELDS = ['id', 'customer', 'type', 'notes', 'style', 'createdAt'];
function projectToRow(p) {
  const data = {};
  Object.keys(p).forEach(k => { if (!PROJECT_COLUMN_FIELDS.includes(k) && !k.startsWith('_')) data[k] = p[k]; });
  return {
    id: p.id,
    user_id: effectiveOwnerId,
    customer: p.customer,
    type: p.type,
    notes: p.notes || '',
    style: p.style || 'AW',
    data,
    updated_at: new Date().toISOString()
  };
}
function rowToProject(row) {
  const d = row.data || {};
  return migrateProject({
    ...d,
    jobCosts: d.jobCosts || [],  // cloud projects have always loaded with an empty list here
    id: row.id,
    customer: row.customer,
    type: row.type,
    notes: row.notes || '',
    style: row.style || 'AW',
    createdAt: new Date(row.created_at).getTime(),
  });
}
// Brings any saved project (cloud or browser, any age) up to the current shape. Only
// fills in what's missing — never changes a number the user entered — so running it
// twice, or on an already-current project, changes nothing.
function migrateProject(p) {
  if (!p || typeof p !== 'object') return p;
  const v = p.schemaVersion || 1;
  if (v > PROJECT_SCHEMA_VERSION) { p._newerSchema = true; return p; } // saved by newer code: leave untouched
  // v1 → v2: fill defaults that used to be patched in scattered places
  if (!p.status) p.status = 'Lead';
  ['activityLog', 'trimItems', 'quoteHistory'].forEach(k => { if (!Array.isArray(p[k])) p[k] = []; });
  ['phone', 'company', 'address', 'city', 'state', 'notes'].forEach(k => { if (p[k] == null) p[k] = ''; });
  if (p.quoteLocked == null) p.quoteLocked = false;
  if (p.lockedQuote === undefined) p.lockedQuote = null;
  if (p.lastQuotedAt === undefined) p.lastQuotedAt = null;
  if (!Array.isArray(p.rooms)) p.rooms = [];
  p.rooms.forEach(r => {
    ['cabinets', 'openings', 'appliances', 'islands'].forEach(k => { if (!Array.isArray(r[k])) r[k] = []; });
    if (!r.walls) r.walls = { north: 0, south: 0, east: 0, west: 0 };
    if (!r.shape) r.shape = r.lCut ? 'L' : 'rect';
    if (!r.ceilingHeight) r.ceilingHeight = 96;
    ensureItemNumbers(r);
    // Diagonal corner uppers have 12" sides (older saves stored 24"/15", which drew them as deep boxes)
    r.cabinets.forEach(c => { if (c.type === 'diagWall') c.depth = 12; });
    // v2 → v3 (room model v2): only for accounts with the switch on (roommodel.js)
    if (typeof roomV2On === 'function' && roomV2On()) { ensureOutline(r); takeOverRoom(r); }
  });
  // A project only becomes v3 once a room has an outline, so older code can still open the rest
  p.schemaVersion = p.rooms.some(r => r.outline) ? 3 : 2;
  return p;
}
function upsertProjectRow(p) {
  if (p._newerSchema) {
    // Saving with older code would drop whatever the newer version added.
    return Promise.resolve({ error: { message: 'This project was saved by a newer version of My Cabinet Planner — reload the page to update before editing.' } });
  }
  return db.from('projects').upsert(projectToRow(p), { onConflict: 'id' });
}
function loadProjectsFromLocal() {
  state.projects = readLocalProjects();
  renderSidebar();
  const ui = JSON.parse(localStorage.getItem('cp_ui') || '{}');
  if (ui.activeProjectId && getProj(ui.activeProjectId)) {
    state.activeWall = ui.activeWall || 'north';
    state.elevWall = ui.elevWall || 'north';
    state.viewMode = ui.viewMode || 'floor';
    state.activeOpeningType = ui.activeOpeningType || 'door';
    openProject(ui.activeProjectId, ui.activeRoomId);
  }
  setSyncStatus('saved');
}
async function loadProjects() {
  const { data, error } = await db.from('projects').select('*').order('created_at', { ascending: false });
  if (error) { console.error(error); if (!isLocalOnly()) return; }
  const cloud = (data || []).map(rowToProject);
  const local = readLocalProjects();
  if (isLocalOnly()) {
    // Free (incl. lapsed subscribers): cloud projects saved while paid stay visible, and
    // this browser's copy wins for the same id because that's where Free edits are saved.
    const byId = new Map(cloud.map(p => [p.id, p]));
    local.forEach(p => byId.set(p.id, p));
    state.projects = [...byId.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } else {
    // Silver+: anything created while on Free is only in this browser — copy it up once.
    const cloudIds = new Set(cloud.map(p => p.id));
    const localOnly = local.filter(p => !cloudIds.has(p.id));
    let uploadFailed = false;
    for (const p of localOnly) {
      const { error: upErr } = await upsertProjectRow(p);
      if (upErr) { console.error('Upload of local project failed:', upErr); uploadFailed = true; }
    }
    state.projects = [...localOnly, ...cloud].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    restoreActiveProject();
    if (uploadFailed) setSyncStatus('error');
    return;
  }
  restoreActiveProject();
}
function restoreActiveProject() {
  renderSidebar();
  const ui = JSON.parse(localStorage.getItem('cp_ui') || '{}');
  if (ui.activeProjectId && getProj(ui.activeProjectId)) {
    state.activeWall = ui.activeWall || 'north';
    state.elevWall = ui.elevWall || 'north';
    state.viewMode = ui.viewMode || 'floor';
    state.activeOpeningType = ui.activeOpeningType || 'door';
    openProject(ui.activeProjectId, ui.activeRoomId);
  }
  setSyncStatus('saved');
}
// Tier decides where projects load from, so the company profile must load first.
async function loadAccountData() {
  await loadCompanyProfile();
  await loadProjects();
  if (typeof startLeadAlerts === 'function') startLeadAlerts();   // 🔔 new leads (homeowner.js)
  if (typeof maybeAskToList === 'function') setTimeout(maybeAskToList, 6000);   // "Get listed on Find a Pro?" once, for accounts that can list (findapro.js)
}

// ════════════════════════════
// HELPERS
// ════════════════════════════
// roundRect polyfill for older browsers
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x,y,w,h,r) {
    r = Math.min(r, w/2, h/2);
    this.moveTo(x+r,y); this.lineTo(x+w-r,y); this.arcTo(x+w,y,x+w,y+r,r);
    this.lineTo(x+w,y+h-r); this.arcTo(x+w,y+h,x+w-r,y+h,r);
    this.lineTo(x+r,y+h); this.arcTo(x,y+h,x,y+h-r,r);
    this.lineTo(x,y+r); this.arcTo(x,y,x+r,y,r); this.closePath();
    return this;
  };
}

const uid      = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const newId    = () => crypto.randomUUID();
const getProj  = id => state.projects.find(p => p.id === id);
const getRoom  = (p, id) => p && p.rooms.find(r => r.id === id);
const activeProj = () => getProj(state.activeProjectId);
const activeRoom = () => getRoom(activeProj(), state.activeRoomId);
const escHtml  = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmtIn    = i => i > 0 ? `${i}" (${Math.floor(i/12)}'-${i%12}")` : '0"';
const isFiller = t => !!(CATALOG[t] && CATALOG[t].filler);
// Cabinets sized to any width in a range (blind corner bases): [min, max] or null
const anyWidthRange = t => (CATALOG[t] && CATALOG[t].anyWidth) || null;
// A typed width for one of those → nearest 1/16", kept inside its range (blank/invalid → fallback)
function cleanAnyWidth(t, v, fallback) {
  const rg = anyWidthRange(t), n = parseInches(v);
  if (!rg || !isFinite(n) || n <= 0) return fallback;
  return Math.min(rg[1], Math.max(rg[0], Math.round(n * 16) / 16));
}
// The stock size a cabinet is ordered as: itself, or for an any-width cabinet the next catalog
// size up (a 42 1/2" blind corner → 45"). An older size below the range stays as it is.
function stockWidth(cab) {
  const cat = CATALOG[cab.type]; if (!cat || !cat.anyWidth || cab.width < cat.anyWidth[0] - 1e-6) return cab.width;
  const up = cat.widths.filter(w => w >= cab.width - 1e-6);
  return up.length ? Math.min(...up) : cab.width;
}
const FILLER_MIN = 0.0625, FILLER_MAX = 96;   // 1/16" up to 8'
// A typed filler size → inches to the nearest 1/16" (blank/invalid → fallback)
// Reads inches the way people type them: 1.375, 1 3/8, 1-3/8, 3/8, 34 1/2"
function parseInches(v) {
  if (typeof v === 'number') return v;
  const s = String(v || '').trim().replace(/["”″]|in(ches)?$/gi, '').trim();
  let m = s.match(/^(\d+(?:\.\d+)?)?\s*[- ]?\s*(\d+)\s*\/\s*(\d+)$/);        // 1 3/8, 1-3/8, 3/8
  if (m && +m[3]) return (m[1] ? parseFloat(m[1]) : 0) + (+m[2]) / (+m[3]);
  m = s.match(/^\d*\.?\d+$/);
  return m ? parseFloat(s) : NaN;
}
function cleanFillerDim(v, fallback) {
  const n = parseInches(v);
  if (!isFinite(n) || n <= 0) return fallback;
  return Math.min(FILLER_MAX, Math.max(FILLER_MIN, Math.round(n * 16) / 16));
}
// Inches as a tape-measure string: 12", 12 3/8", 1/16" (nearest 1/16")
function fmtFrac(v) {
  const neg = v < 0; v = Math.round(Math.abs(v) * 16) / 16;   // nearest 1/16"
  const whole = Math.floor(v); let n = Math.round((v - whole) * 16), d = 16;
  while (n && n % 2 === 0) { n /= 2; d /= 2; }
  const frac = n ? `${n}/${d}` : '';
  return (neg ? '-' : '') + (whole || !frac ? whole : '') + (whole && frac ? ' ' : '') + frac + '"';
}
const fmtMoney = v => '$' + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
// Markup % lives on the project (set at the bottom of the Quote window; Dan 2026-10-05). It was a
// sidebar box that reset to 0 on every reload, so a re-printed quote could change.
function getMarkup() { const p = activeProj(); return ((p && parseFloat(p.markupPct)) || 0) / 100; }
// Sales tax: saved on each project (p.taxPct). A new project starts from the company's default
// (Company Settings → quote_settings.taxPct). Nothing is looked up or assumed.
// The small "Drawn with My Cabinet Planner" link on quote and plan PDFs and customer share links.
// On unless the company turns it off (Company Settings → quote_settings.showCredit).
function creditOn() { return ((companyProfile && companyProfile.quote_settings) || {}).showCredit !== false; }
function creditUrl(from) { return `https://mycabinetplanner.com/?utm_source=${from}&utm_medium=customer`; }
function companyTaxPct() { const v = parseFloat(((companyProfile && companyProfile.quote_settings) || {}).taxPct); return isFinite(v) ? v : 0; }
function projectTaxPct(p) { if (!p) return 0; const v = parseFloat(p.taxPct); return isFinite(v) ? v : companyTaxPct(); }
function getTax()    { return projectTaxPct(activeProj()) / 100; }
function setProjectTax(v) {
  const p = activeProj(); if (!p) return;
  const n = parseFloat(v);
  p.taxPct = isFinite(n) ? Math.max(0, Math.min(30, n)) : null;
  persist(); renderAll(); if (typeof refreshQuoteTotals === 'function') refreshQuoteTotals();
}
// Glass doors on a wall cabinet: the company's own upcharge % (Company Settings). Not set →
// null, and that cabinet shows N/A rather than a guessed price.
function glassUpchargePct() { const v = parseFloat(((companyProfile && companyProfile.quote_settings) || {}).glassPct); return isFinite(v) ? v : null; }
function pricingOn() { const t = document.getElementById('pricing-toggle-2'); return !!(t && t.checked); }
// Returns the price for this cabinet, or null if there's no price on file for its exact
// size + finish combination. We never substitute a guessed/default price here — a company's
// uploaded price sheet (or legacy manual $/in rate) is the only source of truth, so an
// unpriced cabinet stays visibly unpriced instead of silently showing a wrong number.
// A filler is priced as the stock filler it's ripped from: up to 3" → one 3" filler,
// over 3" up to 6" → one 6" filler, wider → as many 6" fillers as it takes. (Dan, 2026-09-24)
function fillerPriceParts(width) {
  if (width <= 3) return { type: 'filler3', stock: 3, count: 1 };
  return { type: 'filler6', stock: 6, count: Math.ceil(width / 6 - 1e-9) };
}
// How a finish's prices were given (5.8c, Dan 2026-10-05). Default: the company's cost, and
// the quote's markup is added. A finish imported from an MSRP list stores the MSRP itself plus
// the % the company advertises at (−10 = 10% under MSRP); quotes show MSRP × that, and the
// markup is NOT added on top. Kept per finish in company_profiles.quote_settings.priceBasis.
function priceBasis(code) {
  const pb = companyProfile.quote_settings && companyProfile.quote_settings.priceBasis;
  return (pb && pb[code]) || null;
}
// opts.noMarkup → the price before the project's markup (the Quote window shows markup as its own line)
// Prices are a Silver and Gold feature (Dan, 2026-10-20): the demo and Free accounts never
// see a price, even one saved on the account before a downgrade.
function pricingAllowed() { return !IS_DEMO && typeof canAccess === 'function' && canAccess('silver'); }
function cabinetPrice(cab, opts) {
  if (!pricingAllowed()) return null;
  const overrides = companyProfile.price_overrides;
  if (isFiller(cab.type) && !cab._fillerPiece) {
    const f = fillerPriceParts(cab.width);
    const one = cabinetPrice({ ...cab, type: f.type, width: f.stock, _fillerPiece: true }, opts);
    return one == null ? null : one * f.count;   // markup already applied per piece
  }
  const ov = overrides && overrides[cab.type];
  const styleCode = cab.styleOverride || activeProj()?.style || 'AW';
  let base = null;
  if (ov != null) {
    if (typeof ov === 'object') {
      // Per-size, per-finish table from an uploaded price sheet.
      const sizeKey = PRICE_BY_HEIGHT.includes(cab.type) ? `${cab.width}x${cab.height}` : `${cab.width}`;
      let bySize = ov[sizeKey] || ov[`${cab.width}`];   // width-only fallback (older sheets)
      // Any-width cabinet (blind corner) between list sizes: the next size up that the sheet prices in this finish
      if (!(bySize && bySize[styleCode] != null) && anyWidthRange(cab.type)) {
        const up = Object.keys(ov).map(parseFloat).filter(w => isFinite(w) && w >= cab.width - 1e-6 && ov[`${w}`] && ov[`${w}`][styleCode] != null).sort((a, b) => a - b);
        if (up.length) bySize = ov[`${up[0]}`];
      }
      if (bySize && typeof bySize === 'object') {
        if (bySize[styleCode] != null) base = parseFloat(bySize[styleCode]);
      }
    } else {
      // Legacy flat $/inch rate (manual Company Settings entry, pre-price-sheet accounts) —
      // doesn't vary by finish, since it predates finish-aware pricing.
      base = parseFloat(ov) * cab.width;
    }
  }
  if (base == null) return null;
  let glassAddon = 0;
  if (cab.type === 'wall' && cab.glassDoors) {
    const g = glassUpchargePct();
    if (g == null) return null;            // no glass upcharge set → N/A, never a guess
    glassAddon = base * g / 100;
  }
  const b = priceBasis(styleCode);
  const factor = (b && b.kind === 'msrp') ? 1 + (parseFloat(b.adj) || 0) / 100 : 1 + (opts && opts.noMarkup ? 0 : getMarkup());
  return (base + glassAddon) * factor;
}

// ════════════════════════════
// MODAL
// ════════════════════════════
function openModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) el.classList.add('hidden'); });
});

// ════════════════════════════
// VIEW MODE
// ════════════════════════════
function setViewMode(m) {
  state.viewMode = m;
  if (typeof closeItemPopover === 'function') closeItemPopover();
  document.getElementById('view-floor').classList.toggle('hidden', m !== 'floor');
  document.getElementById('view-elev').classList.toggle('hidden', m !== 'elevation');
  document.getElementById('view-3d').classList.toggle('hidden', m !== '3d');
  document.getElementById('vt-floor').classList.toggle('active', m === 'floor');
  document.getElementById('vt-elev').classList.toggle('active', m === 'elevation');
  document.getElementById('vt-3d').classList.toggle('active', m === '3d');
  if (typeof markPhoneTab === 'function' && !document.getElementById('phone-quote-panel')?.classList.contains('pq-open')) markPhoneTab({ floor: 'plan', elevation: 'elev', '3d': '3d' }[m]);
  // Re-frame on every switch: the view that was hidden couldn't be fitted while it
  // had no size, and the user expects to land on the whole drawing, centered.
  if (m === 'elevation') { renderElevation(); fitView('elev'); }
  else if (m === '3d')   { renderIsometric(); resetIso3DView(); }
  else                   { renderCanvas(); fitView('floor'); }
  if (typeof maybeTips === 'function' && m !== 'floor') maybeTips(m === 'elevation' ? 'elevation' : '3d');
}


// The weights of Figtree the drawings use (canvas text falls back to Arial until they are loaded)
function drawingFontsReady() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  return Promise.all(['500 12px Figtree', '600 12px Figtree', '700 12px Figtree', 'italic 500 12px Figtree'].map(f => document.fonts.load(f))).catch(() => {});
}
