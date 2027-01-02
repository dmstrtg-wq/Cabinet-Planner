#!/usr/bin/env python3
"""
Builds the cabinet size pages and pricing guides (the pages meant to be found on Google).

    python3 tools/build_guides.py

Edit the words in tools/guides_content.py, run this, and the .html files in the main folder
are rewritten. Don't edit those .html files by hand. It also refreshes sitemap.xml for
these pages. Pictures live in images/guides/.
Rules: one page per search people really make, no page that repeats another, complete
sentences, no competitor names, and no market prices we can't back up.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
from guides_content import PAGES, HUB_ORDER
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
SITE = 'https://mycabinetplanner.com'
DATE = '2026-12-29'

HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<script src="https://app.termly.io/resource-blocker/7ef49079-dd37-482e-abb9-06aa5aee64cf?autoBlock=on"></script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-NM2S0KTNF4"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag("js", new Date());
  gtag("config", "G-NM2S0KTNF4");
</script>
<!-- Built by tools/build_guides.py. Change the words in tools/guides_content.py, not here. -->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(url)s">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/images/brand/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="My Cabinet Planner">
<meta property="og:url" content="%(url)s">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:image" content="%(image)s">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/freetools.css">
<script type="application/ld+json">
%(ld)s
</script>
</head>
<body>

<nav>
  <a href="/" class="nav-logo" aria-label="My Cabinet Planner home">
    <img src="/images/brand/logo-192.png" width="38" height="38" alt="">
    <span class="nav-logo-text">My Cabinet Planner</span>
  </a>
  <div class="nav-links">
    <a href="/#features">Features</a>
    <a href="/#pricing">Pricing</a>
    <a href="/free-tools" class="active">Free Tools</a>
    <a href="/blog/">Blog</a>
  </div>
  <div class="nav-cta">
    <a href="/app?mode=signin" class="nav-signin">Sign In</a>
    <a href="/app?mode=signup" class="nav-trial">Sign Up</a>
  </div>
</nav>

<main>
<section class="intro">
  <div class="wrap">
    <h1>%(h1)s</h1>
    <p>%(lead)s</p>
  </div>
</section>
'''
FOOT = '''
<section class="next">
  <div class="wrap">
    <h2>%(cta_h)s</h2>
    <p>%(cta_p)s</p>
    <div class="actions">
      <a href="/app?demo=1" class="btn btn-main" data-tool-cta="%(slug)s">Start designing free</a>
      <a href="/#pricing" class="btn btn-onnavy">See pricing</a>
    </div>
    <p class="fine">There is no download, and you do not need an account to try it.</p>
  </div>
</section>
</main>

<footer>
  <div class="footer-brand">
    <img src="/images/brand/logo-192.png" width="30" height="30" alt="">
    <span>My Cabinet Planner</span>
  </div>
  <div class="footer-links">
    <a href="/">Home</a>
    <a href="/free-tools">Free Tools</a>
    <a href="/kitchen-cabinet-sizes">Cabinet Sizes</a>
    <a href="/blog/">Blog</a>
    <a href="/find-a-pro">Find a Pro</a>
    <a href="/privacy">Privacy Policy</a>
    <a href="/terms">Terms of Service</a>
    <a href="/cookie">Cookie Policy</a>
    <a href="/refund">Return Policy</a>
    <a href="/contact">Contact</a>
    <a href="/accessibility">Accessibility</a>
    <a href="#" class="termly-display-preferences">Consent Preferences</a>
  </div>
  <div class="footer-copy">© 2026 My Cabinet Planner. All rights reserved.</div>
</footer>
<script src="/js/a11y-widget.js"></script>
<script src="/js/newsletter.js" defer></script>
%(script)s</body>
</html>
'''

def build(p):
    url = f"{SITE}/{p['slug']}"
    image = f"{SITE}/images/guides/{p['slug']}.webp" if p.get('alt') else f'{SITE}/og-image.png'
    org = {'@type': 'Organization', 'name': 'My Cabinet Planner', 'url': SITE + '/', 'logo': {'@type': 'ImageObject', 'url': SITE + '/images/brand/logo-192.png'}}
    graph = [{'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
        {'@type': 'ListItem', 'position': 2, 'name': 'Free Tools and Guides', 'item': SITE + '/free-tools'},
        {'@type': 'ListItem', 'position': 3, 'name': p['name'], 'item': url}]}]
    if p.get('app'):
        graph.append({'@type': 'WebApplication', 'name': p['name'], 'url': url, 'description': p['desc'], 'applicationCategory': 'BusinessApplication',
                      'operatingSystem': 'Any', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'publisher': org})
    else:
        graph.append({'@type': 'Article', 'headline': p['h1'], 'description': p['desc'], 'image': image, 'mainEntityOfPage': url,
                      'datePublished': p.get('date', DATE), 'dateModified': p.get('updated', p.get('date', DATE)), 'author': org, 'publisher': org})
    body = p['body']
    if p.get('alt'):
        pic = f'''<figure class="chart"><img src="/images/guides/{p['slug']}.webp" width="1600" height="900" alt="{p['alt']}"></figure>'''
        body = body.replace('[[picture]]', pic); assert pic in body, p['slug'] + ' never shows its picture'
    more = ''.join(f'<li><a href="/{s}">{t}</a></li>' for s, t in p['more'])
    body += f'\n<section class="band tint"><div class="wrap read"><h2>Keep going</h2><ul class="links">{more}</ul></div></section>'
    v = dict(p, url=url, image=image, ld=json.dumps({'@context': 'https://schema.org', '@graph': graph}, indent=1),
             script=''.join(f'<script src="/js/{s}"></script>\n' for s in p.get('scripts', [])))
    return HEAD % v + body + FOOT % v

def main():
    slugs = [p['slug'] for p in PAGES]
    assert len(set(slugs)) == len(slugs) == len({p['title'] for p in PAGES}) == len({p['desc'] for p in PAGES})
    for p in PAGES:
        assert len(p['title']) <= 62 and 70 <= len(p['desc']) <= 160, (p['slug'], len(p['title']), len(p['desc']))
        html = build(p)
        for link in re.findall(r'href="/([a-z0-9-]+)"', html):
            assert link in slugs or os.path.exists(f'{ROOT}{link}.html'), (p['slug'], 'links to a missing page', link)
        open(f"{ROOT}{p['slug']}.html", 'w', encoding='utf-8').write(html)
    # sitemap: add these pages, keep everything else as it is
    f = ROOT + 'sitemap.xml'; s = open(f, encoding='utf-8').read()
    for p in PAGES:
        entry = f"  <url>\n    <loc>{SITE}/{p['slug']}</loc>\n    <lastmod>{p.get('updated', p.get('date', DATE))}</lastmod>\n  </url>\n"
        s = re.sub(rf"  <url>\n    <loc>{SITE}/{p['slug']}</loc>.*?</url>\n", '', s, flags=re.S)
        s = s.replace('</urlset>', entry + '</urlset>')
    open(f, 'w', encoding='utf-8').write(s)
    assert set(HUB_ORDER) == set(slugs)
    print(f'{len(PAGES)} pages built')

if __name__ == '__main__':
    main()
