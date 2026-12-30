// My Cabinet Planner on a dealer's own website. The dealer pastes this (Profile → Homeowner Design Link):
//   <div data-cabinet-planner="their-link-name" data-show="button"></div>
//   <script async src="https://mycabinetplanner.com/embed.js"></script>
// data-show:   "button" opens the planner over the whole page, "page" puts it on the page
// data-text:   the words on the button          data-color: the button color
// data-height: height in pixels on the page (default 760)
// When a design is sent, the div fires a "cabinetplanner:sent" event, for the dealer's own analytics.
// Everything sits in a shadow root, so the site's styles and ours can't affect each other.
(function () {
  if (window.CabinetPlanner) { window.CabinetPlanner.scan(); return; }
  var me = document.currentScript, SITE = 'https://mycabinetplanner.com';
  try { SITE = new URL(me.src).origin; } catch (e) { /* keep the default */ }
  var framed = window.self !== window.top;   // some site builders run pasted code in a small frame of its own
  var CREDIT = SITE + '/?utm_source=dealer_site&utm_medium=embed';
  var STYLES = ':host{display:block;}*{box-sizing:border-box;}'
    + 'button,a{font:inherit;}'
    + '.go{display:inline-block;max-width:100%;padding:14px 26px;border:0;border-radius:8px;font-size:17px;line-height:1.25;cursor:pointer;text-decoration:none;}'
    + '.go:hover{filter:brightness(1.12);}'
    + '.go:focus-visible,.bar button:focus-visible{outline:3px solid #38bdf8;outline-offset:2px;}'
    + '.box{display:flex;flex-wrap:wrap;align-items:center;gap:28px;border:1px solid #d5dde6;border-radius:12px;background:#fff;color:#0d223c;padding:28px;}'
    + '.box>div{flex:1 1 280px;min-width:0;}.box h2{font:inherit;font-size:28px;line-height:1.2;margin:0 0 10px;color:inherit;}.box p{margin:0 0 20px;font-size:17px;line-height:1.5;color:#475569;}'
    + '.box img{flex:1 1 320px;min-width:0;width:100%;max-width:560px;height:auto;border-radius:8px;display:block;}'
    + '.credit{margin:8px 0 0;font-size:13px;color:#64748b;}.credit a{color:inherit;}'
    + 'dialog{border:0;padding:0;margin:0;background:#fff;color:#0d223c;}'
    + 'dialog[open]{display:flex;flex-direction:column;}'
    + 'dialog.page{position:relative;inset:auto;width:100%;max-width:none;max-height:none;border:1px solid #d5dde6;border-radius:12px;overflow:hidden;}'
    + 'dialog.full{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;}'
    + '.bar{display:flex;justify-content:flex-end;gap:10px;padding:8px 12px;background:#0d223c;flex:none;}'
    + '.bar button{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:7px;padding:8px 16px;font-size:15px;cursor:pointer;min-height:40px;}'
    + 'iframe{border:0;width:100%;flex:1 1 auto;min-height:0;display:block;}';

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { if (k === 'class') n.className = props[k]; else if (k in n) n[k] = props[k]; else n.setAttribute(k, props[k]); });
    (kids || []).forEach(function (c) { n.append(c); });
    return n;
  }
  // White or dark words, whichever reads better on the dealer's color
  function paint(btn, color) {
    btn.style.background = '#1a6690'; btn.style.color = '#fff';
    if (!color || !window.CSS || !CSS.supports('color', color)) return;
    btn.style.background = color;
    var c = (getComputedStyle(btn).backgroundColor.match(/[\d.]+/g) || []).slice(0, 3).map(function (v) { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    if (c.length === 3 && 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.3) btn.style.color = '#0d223c';
  }

  function build(host) {
    var slug = (host.getAttribute('data-cabinet-planner') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
    if (!slug || host.shadowRoot || !host.attachShadow) return;
    var onPage = host.getAttribute('data-show') === 'page', text = (host.getAttribute('data-text') || 'Design your kitchen').slice(0, 60);
    var height = Math.max(520, Math.min(1400, parseInt(host.getAttribute('data-height'), 10) || 760));
    var root = host.attachShadow({ mode: 'open' }), dialog = null, frame = null, sizeBtn = null, closeBtn = null, oldOverflow = null;
    root.append(el('style', { textContent: STYLES }));
    var tab = SITE + '/app?pro=' + encodeURIComponent(slug);
    var canDialog = typeof HTMLDialogElement === 'function';

    var go = framed && !onPage || !canDialog
      ? el('a', { class: 'go', href: tab, target: '_blank', rel: 'noopener', textContent: text })
      : el('button', { class: 'go', type: 'button', textContent: text, onclick: open });
    var start;
    if (onPage) {
      start = el('div', {}, [
        el('div', { class: 'box' }, [
          el('div', {}, [el('h2', { textContent: text }), el('p', { textContent: 'Lay out your cabinets, pick a door style and see it in 3D. Then send us your design for pricing.' }), go]),
          el('img', { src: SITE + '/images/landing/app-3d.webp', alt: 'A kitchen in the 3D planner', width: 1600, height: 1000, loading: 'lazy' }),
        ]),
        el('p', { class: 'credit' }, ['Powered by ', el('a', { href: CREDIT, target: '_blank', rel: 'noopener nofollow', textContent: 'My Cabinet Planner' })]),
      ]);
      go.textContent = 'Start designing';
    } else start = go;
    root.append(start);
    paint(go, host.getAttribute('data-color'));

    function lock(on) {   // the page behind doesn't scroll while the planner covers it
      var h = document.documentElement;
      if (on && oldOverflow === null) { oldOverflow = h.style.overflow; h.style.overflow = 'hidden'; }
      if (!on && oldOverflow !== null) { h.style.overflow = oldOverflow; oldOverflow = null; }
    }
    function full() {
      if (dialog.open) dialog.close();
      dialog.className = 'full'; dialog.style.height = '';
      dialog.showModal(); lock(true);
      if (sizeBtn) sizeBtn.hidden = true;
      closeBtn.hidden = false;
    }
    function inPage() {
      if (dialog.open) dialog.close();
      dialog.className = 'page'; dialog.style.height = height + 'px';
      dialog.show(); lock(false);
      start.hidden = true; closeBtn.hidden = true;
      if (sizeBtn) sizeBtn.hidden = false;
    }
    // Phones and narrow columns always get the full screen
    function roomOnPage() { return onPage && (framed || (window.innerWidth >= 768 && host.clientWidth >= 700)); }
    function leave() {
      if (roomOnPage()) { inPage(); return; }
      if (dialog.open) dialog.close();
      lock(false); start.hidden = false; go.focus();
    }
    function open() {
      if (!dialog) {
        frame = el('iframe', { src: SITE + '/embed?pro=' + encodeURIComponent(slug), title: 'Kitchen planner', allow: 'fullscreen; clipboard-write', referrerPolicy: 'origin' });
        closeBtn = el('button', { type: 'button', textContent: 'Close planner', onclick: leave });
        sizeBtn = onPage && !framed ? el('button', { type: 'button', textContent: 'Full screen', onclick: full }) : null;
        dialog = el('dialog', { 'aria-label': 'Kitchen planner' }, [el('div', { class: 'bar' }, sizeBtn ? [sizeBtn, closeBtn] : [closeBtn]), frame]);
        dialog.addEventListener('cancel', function (e) { e.preventDefault(); leave(); });   // the Esc key
        root.append(dialog);
        if (framed) dialog.firstChild.style.display = 'none';
      }
      if (roomOnPage()) inPage(); else full();
    }
    window.addEventListener('message', function (e) {
      if (e.origin === SITE && frame && e.source === frame.contentWindow && e.data === 'mcp-design-sent') host.dispatchEvent(new CustomEvent('cabinetplanner:sent', { bubbles: true }));
    });
  }
  function scan() { document.querySelectorAll('[data-cabinet-planner]').forEach(build); }
  window.CabinetPlanner = { scan: scan };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  scan();
})();
