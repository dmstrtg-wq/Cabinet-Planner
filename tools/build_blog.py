#!/usr/bin/env python3
"""
Builds the blog: one page per file in tools/blog/, plus the list at /blog/.

    python3 tools/build_blog_images.py   (only when a picture changes)
    python3 tools/build_blog.py

A post is written the same way as a newsletter in Social Desk, so one can be pasted into the other:
blank lines split paragraphs, "# " is a heading, "- " a list, "> " words to copy, [words](link) a link.
Posts can also use **a lead-in**, tables (| a | b |) and [[picture]] (images/blog/<file name>.webp).
The top of each file: title, h1, desc, lead, short (for the list), date, updated, key (one line each, for the summary),
cover (what the cover shows), alt (what the chart shows), more (page | words). Covers are images/blog/<file name>-cover.webp.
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
    p = {'slug': name[:-3], 'more': [], 'key': []}
    for line in top.splitlines():
        k, v = line.split(':', 1); v = v.strip()
        if k == 'more': p['more'].append([x.strip() for x in v.split('|')])
        elif k == 'key': p['key'].append(v)
        else: p[k] = v
    p['body'] = body; p.setdefault('updated', p['date']); p['mins'] = max(1, round(len(body.split())/220))
    return p

def inline(t):
    t = esc(t).replace('&#x27;', "'").replace('&quot;', '"')
    t = re.sub(r'\[([^\]]+)\]\(((?:https://|/)[^)\s]+)\)', r'<a href="\2">\1</a>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<span class="key">\1</span>', t)

slugify = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
heads = lambda p: re.findall(r'^# (.+)$', p['body'], re.M)

def render(p):
    out = []
    for b in re.split(r'\n\s*\n', p['body'].strip()):
        b = b.strip(); rows = b.split('\n')
        if b == '[[picture]]': out.append(f'''<figure class="chart"><img src="/images/blog/{p['slug']}.webp" width="1000" height="700" loading="lazy" alt="{esc(p['alt'])}"></figure>''')
        elif b.startswith('# '): out.append(f'<h2 id="{slugify(b[2:])}">{inline(b[2:])}</h2>')
        elif b.startswith('> '): out.append(f'<blockquote><p>{inline(b[2:])}</p></blockquote>')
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
TOP = HEAD[:HEAD.index('<section class="intro">')].replace('</head>', '<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet">\n<link rel="stylesheet" href="/css/blog.css">\n</head>')
END = '\n</main>' + FOOT[FOOT.index('</main>') + 7:]
def page(p, url, image, graph, body):
    v = {k: esc(p[k]) for k in ('title', 'desc')}
    v.update(url=url, image=image, slug=p['slug'], ld=json.dumps({'@context': 'https://schema.org', '@graph': graph}, indent=1), script='')
    return TOP % v + body + END % v
cover = lambda p, extra='': f'''<img src="/images/blog/{p['slug']}-cover.webp" width="1600" height="800" alt="{esc(p['cover'])}"{extra}>'''
when = lambda p: f'''<time datetime="{p['date']}">{day(p['date'])}</time>'''
def row(p): return f'''<li><a href="/blog/{p['slug']}">{cover(p, ' loading="lazy"').replace(esc(p['cover']), '')}<span><span class="t">{esc(p['h1'])}</span><span class="d">{day(p['date'])}</span></span></a></li>'''

def main():
    posts = sorted((read(f) for f in os.listdir(SRC) if f.endswith('.md')), key=lambda p: (p['date'], p.get('order', '0')), reverse=True)
    pages = {}
    for p in posts:
        assert len(p['title']) <= 62 and 70 <= len(p['desc']) <= 160, (p['slug'], len(p['title']), len(p['desc']))
        url = f"{SITE}/blog/{p['slug']}"; image = f"{SITE}/images/blog/{p['slug']}-cover.webp"
        for need in [f"{p['slug']}-cover"] + ([p['slug']] if '[[picture]]' in p['body'] else []): assert os.path.exists(f'{ROOT}images/blog/{need}.webp'), need + ' has no picture yet'
        graph = [crumbs(('Home', '/'), ('Blog', '/blog/'), (p['h1'], f"/blog/{p['slug']}")),
                 {'@type': 'BlogPosting', 'headline': p['h1'], 'description': p['desc'], 'image': image, 'mainEntityOfPage': url, 'datePublished': p['date'], 'dateModified': p['updated'], 'author': DAN, 'publisher': ORG}]
        upd = f", updated {day(p['updated'])}" if p['updated'] != p['date'] else ''
        toc = '<ol>' + ''.join(f'<li><a href="#{slugify(h)}">{inline(re.sub(r"^[0-9]+[.] ", "", h))}</a></li>' for h in heads(p)) + '</ol>'
        more = ''.join(f'<li><a href="{u}">{esc(t)}</a></li>' for u, t in p['more'] if not u.startswith('/blog/'))
        body = f'''<article class="article">
<header class="a-head">
<h1>{esc(p['h1'])}</h1>
<p class="a-lead">{esc(p['lead'])}</p>
<p class="a-by">By Dan Muller on {when(p)}{upd}. It takes about {p['mins']} minute{'s' if p['mins'] > 1 else ''} to read.</p>
</header>
<div class="a-cover">{cover(p)}</div>
<div class="a-cols">
<nav class="a-toc" aria-label="In this post"><details open><summary>In this post</summary>{toc}</details></nav>
<div class="a-body">
<section class="a-key" aria-label="The short version"><h2>The short version</h2><ul>{''.join(f'<li>{inline(k)}</li>' for k in p['key'])}</ul></section>
{render(p)}
<section class="a-tools"><h2>Tools that help with this</h2><ul>{more}</ul></section>
<section class="a-about"><img src="/images/brand/logo-192.png" width="64" height="64" alt=""><p>Dan Muller runs My Cabinet Planner, which draws the kitchen, shows it in 3D and builds the quote from your own prices. <a href="/app?demo=1" data-tool-cta="blog">You can try it free</a> without an account.</p></section>
</div>
</div>
</article>
<section class="a-next"><div><h2>Read next</h2><ul class="b-side">{''.join(row(q) for q in [q for q in posts if q is not p][:3])}</ul></div></section>'''
        pages[p['slug']] = page(p, url, image, graph, body)
    top = dict(slug='blog', title='Cabinet Industry Blog | My Cabinet Planner', h1='Cabinet news and know-how', desc='News and practical advice for people who design, sell and install cabinets. Read about tariffs, materials, pricing and quotes, with links to the sources.')
    first, rest = posts[0], posts[1:]
    body = f'''<div class="blog">
<header class="b-head"><h1>{top['h1']}</h1><p>We follow what changes in the cabinet business and work out what it means for your next job.</p></header>
<div class="b-cols">
<article class="b-first"><a href="/blog/{first['slug']}">{cover(first)}<h2>{esc(first['h1'])}</h2></a><p>{esc(first['lead'])}</p><p class="d">By Dan Muller on {when(first)}</p></article>
<section class="b-more"><h2>More posts</h2><ul class="b-side">{''.join(row(p) for p in rest)}</ul></section>
</div>
</div>'''
    pages['index'] = page(top, SITE + '/blog/', f"{SITE}/images/blog/{first['slug']}-cover.webp", [crumbs(('Home', '/'), ('Blog', '/blog/')), {'@type': 'Blog', 'name': top['h1'], 'url': SITE + '/blog/', 'publisher': ORG}], body)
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
