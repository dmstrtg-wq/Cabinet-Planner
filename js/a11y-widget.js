// The Display Options button for the free tools pages. Uses the same saved choices
// (a11y_prefs) as the rest of the site.
(function () {
  const KEY = 'a11y_prefs';
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prefs = {}; }
  const OPTIONS = [['text', 'a11y-large-text', 'Larger Text'], ['contrast', 'a11y-high-contrast', 'High Contrast'], ['motion', 'a11y-reduce-motion', 'Reduce Motion']];
  const apply = () => OPTIONS.forEach(([k, cls]) => document.body.classList.toggle(cls, !!prefs[k]));

  const btn = document.createElement('button');
  btn.id = 'a11y-btn'; btn.type = 'button';
  btn.setAttribute('aria-label', 'Display options');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'a11y-panel');
  btn.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true"><path d="M72.095 49.514l.01 18.415 7.401 30.374c.494 1.985.47 4.02-1.495 4.514-1.955.493-3.506-.06-4-2.035L64.767 72.63h-2.962l-8.794 28.152c-.74 1.906-2.103 2.775-4 2.035-1.886-.731-1.857-2.874-1.116-4.78l7.138-29.792V49.514L34.01 47.645c-1.836-.148-3.148-1.163-3-3 .139-1.847 1.875-2.945 3.702-2.797H68.01l25.056-.04c1.837-.069 3.885.98 3.944 2.837.08 1.827-2.107 2.921-3.944 3zm-1.721-17.707a6.833 6.833 0 0 1-6.838 6.838c-3.75 0-6.807-3.057-6.807-6.838-.01-3.75 3.047-6.807 6.807-6.807 3.78 0 6.838 3.057 6.838 6.807z" fill="#fff"/></svg>';
  const panel = document.createElement('div');
  panel.id = 'a11y-panel';
  panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', 'Display options');
  panel.innerHTML = OPTIONS.map(([k, , label]) => `<label>${label}<input type="checkbox" data-pref="${k}"${prefs[k] ? ' checked' : ''}></label>`).join('');
  document.body.append(btn, panel);
  apply();

  const show = open => { panel.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => show(!panel.classList.contains('open')));
  panel.addEventListener('change', e => {
    prefs[e.target.dataset.pref] = e.target.checked; apply();
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (err) { /* private window */ }
  });
  document.addEventListener('click', e => { if (!panel.contains(e.target) && !btn.contains(e.target)) show(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
})();

// Count a tool as used once per visit, and count clicks through to the planner
function toolEvent(name, tool) { try { if (typeof gtag === 'function') gtag('event', name, { tool }); } catch (e) { /* no analytics */ } }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[data-tool-cta]');
  if (a) toolEvent('tool_to_planner', a.dataset.toolCta);
});
