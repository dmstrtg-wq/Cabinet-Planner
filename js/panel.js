// My Cabinet Planner — js/panel.js
// The design panel on the right (Dan, 2026-12-29): three tabs, one job each.
//   Add: cabinets, fillers and end panels, appliances, doors and windows, islands, and what's on the chosen wall
//   Finishes: door style, handles, countertop, backsplash, flooring, crown and trim
//   Check: Design Check, open space, flooring and tile to buy
// Each tab is a list of rows that show the current choice; opening one closes the last.
// Loaded by app.html as a classic script (shared global scope).

const PANEL_OPEN = { add: 'cabinets', finishes: null, check: 'check' };   // the open row on each tab
let panelTabNow = 'add';

function panelTab(tab) {
  const btn = document.getElementById('ptt-' + tab); if (!btn) return;
  panelTabNow = tab;
  document.querySelectorAll('.pt-tabs [data-tab]').forEach(b => {
    const on = b.dataset.tab === tab;
    b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
    document.getElementById('ptp-' + b.dataset.tab).hidden = !on;
  });
  const p = document.getElementById('cabinet-panel'); if (p) p.scrollTop = 0;
}
function _panelTabOf(key) { return document.querySelector(`.pt-sec[data-sec="${key}"]`)?.closest('.pt-pane')?.id.slice(4); }
// Open one row (null closes them all) on its tab
function panelOpen(tab, key) {
  PANEL_OPEN[tab] = key;
  document.querySelectorAll(`#ptp-${tab} .pt-sec`).forEach(s => {
    const on = s.dataset.sec === key;
    s.classList.toggle('open', on);
    s.querySelector('.pt-head').setAttribute('aria-expanded', on ? 'true' : 'false');
    s.querySelector('.pt-body').hidden = !on;
  });
  // Cabinets, Fillers & end panels and Appliances share one catalog: it moves to whichever is open
  const group = Object.keys(PALETTE_GROUPS).find(g => PALETTE_GROUPS[g].sec === key);
  if (group) setPaletteGroup(group);
}
function panelToggle(key) {
  const tab = _panelTabOf(key); if (!tab) return;
  panelOpen(tab, PANEL_OPEN[tab] === key ? null : key);
  if (PANEL_OPEN[tab] === key) document.querySelector(`.pt-sec[data-sec="${key}"]`).scrollIntoView({ block: 'nearest' });
}
// Bring something inside the panel into view: its tab, then its row (tips, shortcuts, links)
function _panelTarget(sel) {
  if (!sel || sel.startsWith('sec:')) return null;
  const el = document.querySelector(sel), panel = document.getElementById('cabinet-panel');
  if (!el || !panel || !panel.contains(el) || !panel.getClientRects().length) return null;
  const pane = el.closest('.pt-pane'), btn = pane && document.getElementById('ptt-' + pane.id.slice(4));
  return btn && btn.getClientRects().length ? { el, tab: pane.id.slice(4), sec: el.closest('.pt-sec') } : null;   // (homeowners have no Check tab)
}
function panelCanReveal(sel) { return !!_panelTarget(sel); }
function panelReveal(sel) {
  const t = _panelTarget(sel); if (!t) return false;
  if (panelTabNow !== t.tab) panelTab(t.tab);
  if (t.sec && !t.el.closest('.pt-head') && PANEL_OPEN[t.tab] !== t.sec.dataset.sec) panelOpen(t.tab, t.sec.dataset.sec);
  return true;
}

// ── What each row says when it's closed ─────────────────────────────────
function syncPanelValues() {
  const p = activeProj(); if (!p) return;
  const set = (key, text, color) => {
    const el = document.getElementById('ptv-' + key); if (!el) return;
    el.innerHTML = (color ? `<span class="pt-dot" style="background:${escHtml(color)}"></span>` : '') + escHtml(text);
  };
  const ct = projectCounter(p), bk = backsplashKind(ct), sc = projectScene(p), r = activeRoom();
  const pickedText = id => { const s = document.getElementById(id); return s && s.selectedOptions[0] ? s.selectedOptions[0].textContent : ''; };
  set('handles', { pulls: 'Bar pulls', knobs: 'Knobs on doors', allKnobs: 'All knobs' }[projectHardware(p)] || 'Bar pulls');
  set('counter', pickedText('ct-material'), counterColor(ct));
  const cut = bk !== 'none' && r && backsplashDoor(r, p);
  set('backsplash', (cut ? '⚠ ' : '') + ({ none: 'None', '4in': '4" strip', subway: 'Subway tile', painted: 'Painted' }[bk] || 'None'), bk === 'subway' || bk === 'painted' ? backsplashColor(ct) : null);
  set('floor', sc.floor === 'lvp' ? 'LVP' : FLOOR_FINISHES[sc.floor] || 'Plain', sc.floor !== 'plain' && FLOOR_FINISHES[sc.floor] ? floorColor(sc) : null);
  const riser = ct.riser && ct.riser !== 'none';
  set('trim', [ct.crown && 'Crown', riser && 'Riser', ct.lightRail && 'Light rail'].filter(Boolean).join(', ') || 'None');
  // The square footage beside the finish it belongs to; waste and boxes are on the Check tab
  const lines = materialLines(p), line = keys => lines.find(l => keys.includes(l.key));
  [['tile', line(['tile', 'paint', 'strip'])], ['floor', line(['floor'])]].forEach(([id, l]) => {
    const el = document.getElementById('pt-sqft-' + id); if (!el) return;
    el.innerHTML = l ? `<b>${l.sqFt.toFixed(1).replace(/\.0$/, '')} sq ft</b> measured in this project.${l.withWaste != null ? ` <button type="button" class="pt-link" onclick="panelReveal('#mat-lines')">See waste and boxes</button>` : ''}` : '';
  });
}

// ── The wall you're adding to ───────────────────────────────────────────
function renderWallButtons() {
  const sel = document.getElementById('wall-select'), r = activeRoom(); if (!sel || !r) return;
  const opt = w => `<option value="${w}"${w === state.activeWall ? ' selected' : ''}>${escHtml(wallName(r, w))}${!isIslandWall(w) && wallKind(r, w) === 'open' ? ' (open)' : !isIslandWall(w) && wallKind(r, w) === 'half' ? ' (half)' : ''}</option>`;
  sel.innerHTML = roomWalls(r).filter(w => !isIslandWall(w)).map(opt).join('')
    + (r.islands || []).map(i => `<optgroup label="${escHtml(i.label || 'Island')}">${['n', 'e', 's', 'w'].map(sd => opt(islandWallId(i, sd))).join('')}</optgroup>`).join('');
  sel.value = state.activeWall;
}
// Open space on every wall (Check tab)
function renderOpenSpace() {
  const box = document.getElementById('open-space-list'), r = activeRoom(); if (!box || !r) return;
  const walls = roomWalls(r).filter(w => !isIslandWall(w) && wallKind(r, w) !== 'open');
  if (isIslandWall(state.activeWall)) walls.push(state.activeWall);
  box.innerHTML = walls.map(w => openSpaceListHTML(r, w, wallName(r, w))).join('') || '<div class="form-hint">Every wall is full.</div>';
}

// Arrow keys move between the tabs
document.querySelector('.pt-tabs')?.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
  const tabs = [...document.querySelectorAll('.pt-tabs [data-tab]')].filter(b => b.getClientRects().length);
  const next = tabs[(tabs.findIndex(b => b.dataset.tab === panelTabNow) + step + tabs.length) % tabs.length];
  e.preventDefault(); e.stopPropagation(); panelTab(next.dataset.tab); next.focus();
});
// A customer's share link has no panel: the flooring choice stays in its 3D toolbar
if (typeof SHARE_TOKEN !== 'undefined' && SHARE_TOKEN) {
  const host = document.getElementById('light-sel')?.parentElement;
  ['floor-sel', 'floor-color-wrap'].forEach(id => { const el = document.getElementById(id); if (host && el) { el.classList.add(id === 'floor-sel' ? 'cam-select' : 'fin-row-inline'); host.appendChild(el); } });
  document.querySelectorAll('#floor-sel option').forEach(o => { o.textContent = 'Floor: ' + o.textContent; });
}
