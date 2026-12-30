// Cabinet job price calculator (/cabinet-job-calculator). The math is jobPrice(): plain
// numbers in, plain numbers out, so it can be tested on its own. Nothing is sent anywhere.
//
// basis: 'cost' — what you pay; 'list' — list price × your multiplier = what you pay;
//        'msrp' — you sell at MSRP plus or minus a %, and no markup is added (as in the planner)
function jobPrice(i) {
  const n = v => (isFinite(v) && v > 0 ? +v : 0);
  const listed = n(i.cabinets);
  let cabCost, cabPrice;
  if (i.basis === 'msrp') {
    cabPrice = listed * Math.max(0, 1 + (isFinite(i.adjust) ? i.adjust : 0) / 100);
    cabCost = i.msrpCost == null || !isFinite(i.msrpCost) ? null : n(i.msrpCost);
  } else {
    cabCost = i.basis === 'list' ? listed * n(i.multiplier) : listed;
    cabPrice = cabCost * factor(i);
  }
  const otherCost = n(i.other), otherPrice = otherCost * (1 + n(i.otherMarkup) / 100);
  const delivery = n(i.delivery), labor = n(i.labor), laborCost = n(i.laborCost);
  const subtotal = cabPrice + otherPrice + delivery + labor;
  const tax = (cabPrice + otherPrice + (i.taxAll ? delivery + labor : 0)) * n(i.tax) / 100;
  const total = subtotal + tax;
  // Delivery is passed through at what it costs you
  const cost = cabCost == null ? null : cabCost + otherCost + delivery + laborCost;
  const profit = cost == null ? null : subtotal - cost;
  return {
    cabCost, cabPrice, otherPrice, delivery, labor, subtotal, tax, total, cost, profit,
    margin: profit == null || !subtotal ? null : profit / subtotal * 100,
    deposit: total * Math.min(100, n(i.deposit)) / 100,
  };
}
// What the cost is multiplied by: a markup is added to the cost, a margin is a share of the price
function factor(i) {
  const p = isFinite(i.rate) && i.rate > 0 ? +i.rate : 0;
  return i.rateKind === 'margin' ? 1 / (1 - Math.min(p, 95) / 100) : 1 + p / 100;
}
const markupToMargin = m => m / (100 + m) * 100;
const marginToMarkup = g => g / (100 - g) * 100;

if (typeof document !== 'undefined' && document.getElementById('calc-form')) (function () {
  const form = document.getElementById('calc-form'), $ = id => document.getElementById(id);
  const money = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = v => (Math.round(v * 10) / 10).toLocaleString('en-US') + '%';
  const num = id => { const v = parseFloat($(id).value); return isFinite(v) ? v : NaN; };
  const picked = name => form.elements[name].value;
  let used = false;

  function read() {
    const how = $('labor-how').value, rate = num('labor');
    return {
      basis: picked('basis'), cabinets: num('cabinets'), multiplier: num('multiplier'), adjust: num('adjust'),
      msrpCost: $('msrp-cost').value.trim() === '' ? null : num('msrp-cost'),
      rateKind: picked('rate-kind'), rate: num('rate'), other: num('other'), otherMarkup: num('other-markup'), delivery: num('delivery'),
      labor: how === 'flat' ? rate : rate * num('labor-count'), laborCost: num('labor-cost'),
      tax: num('tax'), taxAll: $('tax-all').checked, deposit: num('deposit'),
    };
  }
  const rows = r => [['Cabinets', r.cabPrice], ['Other materials', r.otherPrice], ['Delivery', r.delivery], ['Labor and installation', r.labor], ['Sales tax', r.tax]].filter(x => x[1] > 0);

  function show() {
    const i = read(), msrp = i.basis === 'msrp', margin = i.rateKind === 'margin', how = $('labor-how').value;
    form.querySelectorAll('[data-for]').forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(i.basis); });
    $('cabinets-label').textContent = { cost: 'What you pay for the cabinets', list: 'List price of the cabinets', msrp: 'MSRP of the cabinets' }[i.basis];
    $('rate-label').textContent = margin ? 'Margin you want' : 'Markup you add';
    $('labor-count-field').hidden = how === 'flat';
    $('labor-label').textContent = { flat: 'What you charge for labor', cabinet: 'What you charge per cabinet', foot: 'What you charge per linear foot' }[how];
    $('labor-count-label').textContent = how === 'foot' ? 'Linear feet' : 'Number of cabinets';
    const rate = i.rate > 0 ? i.rate : 0;
    $('rate-hint').textContent = margin
      ? (rate > 95 ? 'A margin has to be under 100%. This uses 95%.' : `A ${pct(rate)} margin is the same as a ${pct(marginToMarkup(rate))} markup.`)
      : `A ${pct(rate)} markup is the same as a ${pct(markupToMargin(rate))} margin.`;

    const r = jobPrice(i);
    $('total').textContent = money(r.total);
    $('price-lines').innerHTML = rows(r).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${money(v)}</td></tr>`).join('')
      + (r.deposit ? `<tr><th scope="row">Deposit at ${pct(Math.min(100, i.deposit))}</th><td>${money(r.deposit)}</td></tr>` : '');
    $('profit-lines').innerHTML = r.profit == null
      ? '<tr><th scope="row">Add what you pay for the cabinets to see your profit.</th><td></td></tr>'
      : `<tr><th scope="row">Your costs</th><td>${money(r.cost)}</td></tr><tr><th scope="row">Your profit before overhead</th><td>${money(r.profit)}</td></tr><tr><th scope="row">Your margin on the whole job</th><td>${r.margin == null ? '' : pct(r.margin)}</td></tr>`;
    const warn = r.profit != null && r.profit < 0 ? 'This job loses money at this price. Check your markup and your labor.'
      : i.basis === 'list' && i.multiplier > 1 ? 'A multiplier is normally under 1. If you pay 42% of list, enter 0.42.'
      : i.basis === 'list' && !(i.multiplier > 0) ? 'Enter your multiplier. If you pay 42% of list, enter 0.42.' : '';
    $('warn').hidden = !warn; $('warn').textContent = warn;
    return { i, r };
  }
  form.addEventListener('input', () => { show(); if (!used) { used = true; toolEvent('tool_used', 'job_calculator'); } });
  form.addEventListener('submit', e => e.preventDefault());

  const say = t => { $('said').textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { $('said').textContent = ''; }, 4000); };
  $('copy').addEventListener('click', async () => {
    const { r, i } = show();
    // Only what a customer may see: no costs, markup or profit
    const text = [...rows(r).map(([k, v]) => `${k}: ${money(v)}`), `Total: ${money(r.total)}`, ...(r.deposit ? [`Deposit (${pct(Math.min(100, i.deposit))}): ${money(r.deposit)}`] : [])].join('\n');
    try { await navigator.clipboard.writeText(text); say('Copied. Your costs and profit are left out.'); }
    catch (e) { say('Your browser blocked copying. Select the numbers and copy them instead.'); }
  });
  $('clear').addEventListener('click', () => {
    form.querySelectorAll('input[type=number]').forEach(el => { el.value = ''; });
    show(); $('cabinets').focus(); say('The example numbers are cleared.');
  });
  show();
})();
if (typeof module !== 'undefined') module.exports = { jobPrice, markupToMargin, marginToMarkup };
