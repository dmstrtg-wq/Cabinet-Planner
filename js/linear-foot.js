// Cabinet linear foot calculator (/cabinet-linear-foot-calculator). linearFeet() is plain math.
function linearFeet(i) {
  const n = v => (isFinite(v) && v > 0 ? +v : 0);
  const base = i.runs.reduce((t, r) => t + n(r.base), 0) / 12, wall = i.runs.reduce((t, r) => t + n(r.wall), 0) / 12;
  const waste = 1 + n(i.waste) / 100, stick = 8;
  // Each open end of the wall cabinets needs a short piece that runs back to the wall: 12" deep plus the miter
  const crown = wall ? (wall + n(i.ends) * 14 / 12) * waste : 0;
  const pieces = ft => Math.ceil(Math.round(ft / stick * 1000) / 1000);
  return { base, wall, total: base + wall, crown, crownPieces: pieces(crown), toe: base * waste, toePieces: pieces(base * waste),
    rail: wall * waste, railPieces: pieces(wall * waste), price: base * n(i.basePrice) + wall * n(i.wallPrice) };
}
if (typeof document !== 'undefined' && document.getElementById('lf-form')) (function () {
  const $ = id => document.getElementById(id), form = $('lf-form'); let used = false, made = 0;
  const ft = v => (Math.round(v * 10) / 10).toLocaleString('en-US') + ' ft';
  const num = el => { const v = parseFloat(el.value); return isFinite(v) ? v : 0; };
  function add(base, wall) {
    const k = ++made, d = document.createElement('div'); d.className = 'run';
    d.innerHTML = `<div class="field"><label for="b${k}">Base cabinets, in inches</label><input type="number" id="b${k}" class="b" min="0" step="any" inputmode="decimal" value="${base}"></div>
      <div class="field"><label for="w${k}">Wall cabinets, in inches</label><input type="number" id="w${k}" class="w" min="0" step="any" inputmode="decimal" value="${wall}"></div>
      <button type="button" aria-label="Remove this wall">Remove</button>`;
    d.querySelector('button').onclick = () => { d.remove(); show(); };
    $('runs').append(d);
  }
  function show() {
    const r = linearFeet({ runs: [...document.querySelectorAll('.run')].map(d => ({ base: num(d.querySelector('.b')), wall: num(d.querySelector('.w')) })),
      ends: num($('ends')), waste: num($('waste')), basePrice: num($('base-price')), wallPrice: num($('wall-price')) });
    $('lf-total').textContent = ft(r.total);
    const row = (a, b) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`, sticks = (f, p) => `${ft(f)}, or ${p} piece${p === 1 ? '' : 's'}`;
    $('lf-lines').innerHTML = row('Base cabinets', ft(r.base)) + row('Wall cabinets', ft(r.wall)) + (r.price ? row('Price at your rates', '$' + Math.round(r.price).toLocaleString('en-US')) : '');
    $('lf-trim').innerHTML = row('Crown molding', sticks(r.crown, r.crownPieces)) + row('Light rail', sticks(r.rail, r.railPieces)) + row('Toe kick', sticks(r.toe, r.toePieces));
  }
  form.addEventListener('input', () => { show(); if (!used) { used = true; toolEvent('tool_used', 'linear_foot'); } });
  form.addEventListener('submit', e => e.preventDefault());
  $('add-run').onclick = () => { add('', ''); show(); $('runs').lastChild.querySelector('input').focus(); };
  $('lf-clear').onclick = () => { $('runs').textContent = ''; add('', ''); ['ends', 'base-price', 'wall-price'].forEach(i => { $(i).value = ''; }); show(); };
  add(120, 84); add(72, 72); show();
})();
if (typeof module !== 'undefined') module.exports = { linearFeet };
