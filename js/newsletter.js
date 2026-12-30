/* Newsletter sign-up. Adds a form above the footer. The list and the emails live in Social Desk (social.mycabinetplanner.com).
   Nobody is on the list until they click the button in the confirmation email. */
(function () {
  var footer = document.querySelector('body > footer') || document.querySelector('footer');
  if (!footer) return;
  var css = document.createElement('style');
  css.textContent = '.nl{background:#f0f9fe;color:#0d223c;padding:48px 6%;font-family:Impact,"Anton",sans-serif;letter-spacing:.03em;font-synthesis:none}.nl-in{max-width:1120px;margin:0 auto;display:flex;flex-wrap:wrap;gap:24px 48px;align-items:center}.nl-text{flex:1 1 340px}.nl h2{font-weight:400;font-size:clamp(27px,3.4vw,38px);line-height:1.15;letter-spacing:.01em;margin:0 0 10px;color:#0d223c}.nl p{margin:0;font-size:17px;line-height:1.55;color:#475569}.nl form{flex:1 1 340px;margin:0}.nl label{display:block;font-size:15px;margin-bottom:6px}.nl-row{display:flex;flex-wrap:wrap;gap:10px}.nl input[type=email]{flex:1 1 200px;min-width:0;padding:12px 13px;border:1px solid #64748b;border-radius:9px;font:inherit;font-size:16px;color:#0d223c;background:#fff}.nl button{padding:12px 24px;border:0;border-radius:10px;background:#f59e0b;color:#0d223c;font:inherit;font-size:16px;cursor:pointer}.nl button:hover{background:#ffb531}.nl button[disabled]{opacity:.6;cursor:default}.nl :focus-visible{outline:3px solid #1a6690;outline-offset:2px}.nl .nl-note{font-size:14px;margin-top:10px}.nl .nl-note a{color:#1a6690;text-decoration:underline}.nl .nl-msg{font-size:16px;color:#0d223c;margin-top:10px}.nl .nl-msg:empty{display:none}.nl-hp{position:absolute;left:-9999px}';
  document.head.appendChild(css);
  var s = document.createElement('section');
  s.className = 'nl'; s.setAttribute('aria-labelledby', 'nl-title');
  s.innerHTML = '<div class="nl-in"><div class="nl-text"><h2 id="nl-title">Get cabinet tips by email</h2><p>We send new free tools, sizing guides and quoting tips for people who design and sell cabinets.</p></div>' +
    '<form novalidate><label for="nl-email">Email address</label><div class="nl-row"><input id="nl-email" type="email" name="email" autocomplete="email" required aria-describedby="nl-msg"><button type="submit">Sign up</button></div>' +
    '<div class="nl-hp" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
    '<p class="nl-msg" id="nl-msg" role="status"></p><p class="nl-note">You can unsubscribe at any time. Read our <a href="/privacy">Privacy Policy</a>.</p></form></div>';
  footer.parentNode.insertBefore(s, footer);
  var form = s.querySelector('form'), box = form.elements.email, btn = s.querySelector('button'), msg = s.querySelector('.nl-msg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!box.value.trim() || !box.checkValidity()) { msg.textContent = 'Enter a full email address, like name@example.com.'; box.setAttribute('aria-invalid', 'true'); box.focus(); return; }
    box.removeAttribute('aria-invalid'); btn.disabled = true; msg.textContent = 'Signing you up…';
    fetch('https://social.mycabinetplanner.com/api/newsletter/join', { method: 'POST', body: JSON.stringify({ email: box.value.trim(), website: form.elements.website.value, source: location.pathname }) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error); return d; }); })
      .then(function (d) { msg.textContent = d.message; form.reset(); })
      .catch(function (err) { msg.textContent = err instanceof TypeError || !err.message ? 'That did not go through. Please try again in a minute.' : err.message; })
      .then(function () { btn.disabled = false; });
  });
})();
