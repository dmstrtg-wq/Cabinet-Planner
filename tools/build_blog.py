#!/usr/bin/env python3
"""
Builds the blog: one page per file in tools/blog/, plus the list at /blog/.

    python3 tools/build_blog_images.py   (only when a picture changes)
    python3 tools/build_blog.py

A post is written the same way as a newsletter in Social Desk, so one can be pasted into the other:
blank lines split paragraphs, "# " is a heading, "- " a list, [words](link) a link.
Posts can also use **a lead-in**, tables (| a | b |) and [[picture]] (images/blog/<file name>.webp).
The top of each file: title, h1, desc, lead, short (for the list), date, updated, alt, more (page | words).
When facts change, edit the post and add "updated: YYYY-MM-DD".
"""
import datetime, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
from build_guides import HEAD, FOOT, ROOT, SITE
SRC = ROOT + 'tools/blog/'
day = lambda s: (lambda d: f'{d:%B} {d.day}, {d.year}')(datetime.date.fromisoformat(s))
esc = lambda s: html.escape(s, quote=True)
HEAD = (HEAD.replace('Built by tools/build_guides.py. Change the words in tools/guides_content.py, not here.', 'Built by tools/build_blog.py. Change the words in tools/blog/, not here.')
            .replace(' class="active">Free Tools', '>Free Tools').replace('<a href="/blog/">Blog</a>', '<a href="/blog/" class="active">Blog</a>', 1))

def read(name):
    top, body = open(SRC + name, encoding='utf-8').read().split('\n\n', 1)
    p = {'slug': name[:-3], 'more': []}
    for line in top.splitlines():
        k, v = line.split(':', 1); v = v.strip()
        if k == 'more': p['more'].append([x.strip() for x in v.split('|')])
        else: p[k] = v
    p['body'] = body; p.setdefault('updated', p['date'])
    return p

def inline(t):
    t = esc(t).replace('&#x27;', "'").replace('&quot;', '"')
    t = re.sub(r'\[([^\]]+)\]\(((?:https://|/)[^)\s]+)\)', r'<a href="\2">\1</a>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<span class="key">\1</span>', t)

def render(p):
    out = []
    for b in re.split(r'\n\s*\n', p['body'].strip()):
        b = b.strip(); rows = b.split('\n')
        if b == '[[picture]]': out.append(f'''<figure class="chart"><img src="/images/blog/{p['slug']}.webp" width="1600" height="900" alt="{esc(p['alt'])}"></figure>''')
        elif b.startswith('# '): out.append(f'<h2>{inline(b[2:])}</h2>')
        elif all(r.startswith('- ') for r in rows): out.append('<ul>' + ''.join(f'<li>{inline(r[2:])}</li>' for r in rows) + '</ul>')
        elif all(r.startswith('|') for r in rows):
            cells = [[inline(c.strip()) for c in r.strip('|').split('|')] for r in rows]
            assert len({len(c) for c in cells}) == 1, (p['slug'], 'uneven table')
            out.append('<div class="scroll"><table class="table"><thead><tr>' + ''.join(f'<th scope="col">{c}</th>' for c in cells[0]) + '</tr></thead><tbody>'
                       + ''.join(f'<tr><th scope="row">{r[0]}</th>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in cells[1:]) + '</tbody></table></div>')
        else: out.append(f'<p>{inline(b)}</p>')
    return '\n'.join(out)

ORG = {'@type': 'Organization', 'name': 'My Cabinet Planner', 'url': SITE + '/', 'logo': {'@type': 'ImageObject', 'url': SITE + '/images/brand/logo-192.png'}}
DAN = {'@type': 'Person', 'name': 'Dan Muller', 'worksFor': {'@type': 'Organization', 'name': 'My Cabinet Planner'}}
crumbs = lambda *x: {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(x)]}
def page(p, url, image, graph, body):
    v = {k: esc(p[k]) for k in ('title', 'desc', 'h1', 'lead')}
    v.update(url=url, image=image, slug=p['slug'], ld=json.dumps({'@context': 'https://schema.org', '@graph': graph}, indent=1), script='',
             cta_h='Need to price a whole kitchen?', cta_p='My Cabinet Planner draws the room, shows it in 3D and builds the quote from your own prices.')
    return HEAD % v + body + FOOT % v

def main():
    posts = sorted((read(f) for f in os.listdir(SRC) if f.endswith('.md')), key=lambda p: (p['date'], p.get('order', '0')), reverse=True)
    pages = {}
    for p in posts:
        assert len(p['title']) <= 62 and 70 <= len(p['desc']) <= 160, (p['slug'], len(p['title']), len(p['desc']))
        url = f"{SITE}/blog/{p['slug']}"; pic = '[[picture]]' in p['body']; image = f"{SITE}/images/blog/{p['slug']}.webp" if pic else SITE + '/og-image.png'
        assert not pic or os.path.exists(f"{ROOT}images/blog/{p['slug']}.webp"), p['slug'] + ' has no picture yet'
        graph = [crumbs(('Home', '/'), ('Blog', '/blog/'), (p['h1'], f"/blog/{p['slug']}")),
                 {'@type': 'BlogPosting', 'headline': p['h1'], 'description': p['desc'], 'image': image, 'mainEntityOfPage': url, 'datePublished': p['date'], 'dateModified': p['updated'], 'author': DAN, 'publisher': ORG}]
        by = f"Posted by Dan Muller on {day(p['date'])}" + (f", and updated on {day(p['updated'])}." if p['updated'] != p['date'] else '.')
        more = ''.join(f'<li><a href="{u}">{esc(t)}</a></li>' for u, t in p['more'])
        body = f'''<section class="band"><div class="wrap read post">
<p class="by">{by}</p>
{render(p)}
</div></section>
<section class="band tint"><div class="wrap read"><h2>Keep going</h2><ul class="links">{more}<li><a href="/blog/">See every post</a></li></ul></div></section>'''
        pages[p['slug']] = page(p, url, image, graph, body)
    items = ''.join(f'''<li><h2><a href="/blog/{p['slug']}">{esc(p['h1'])}</a></h2><p>{esc(p['short'])} Posted {day(p['date'])}.</p></li>''' for p in posts)
    top = dict(slug='blog', title='Cabinet Industry Blog | My Cabinet Planner', h1='Cabinet news and know-how', desc='News and practical advice for people who design, sell and install cabinets. Read about tariffs, materials, pricing and quotes, with links to the sources.',
               lead='We follow what changes in the cabinet business and work out what it means for your next job. Every news post links to its sources.')
    pages['index'] = page(top, SITE + '/blog/', SITE + '/og-image.png', [crumbs(('Home', '/'), ('Blog', '/blog/')), {'@type': 'Blog', 'name': top['h1'], 'url': SITE + '/blog/', 'publisher': ORG}],
                          f'<section class="band"><div class="wrap"><ul class="posts">{items}</ul></div></section>')
    for slug, h in pages.items():
        for link in re.findall(r'href="(/[a-z0-9/-]+)"', h):
            assert link == '/blog/' or (link[6:] in pages if link.startswith('/blog/') else os.path.exists(f'{ROOT}{link[1:]}.html')) or link == '/app', (slug, 'links to a missing page', link)
        open(f'{ROOT}blog/{slug}.html', 'w', encoding='utf-8').write(h)
    f = ROOT + 'sitemap.xml'; s = open(f, encoding='utf-8').read()
    s = re.sub(rf"  <url>\n    <loc>{SITE}/blog/[^<]*</loc>.*?</url>\n", '', s, flags=re.S)
    add = [('', max(p['updated'] for p in posts))] + [(p['slug'], p['updated']) for p in posts]
    s = s.replace('</urlset>', ''.join(f"  <url>\n    <loc>{SITE}/blog/{a}</loc>\n    <lastmod>{d}</lastmod>\n  </url>\n" for a, d in add) + '</urlset>')
    open(f, 'w', encoding='utf-8').write(s)
    print(f'{len(posts)} posts built')

if __name__ == '__main__':
    main()
