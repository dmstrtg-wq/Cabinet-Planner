#!/usr/bin/env python3
"""Draws the blog pictures into images/blog/. Needs playwright and Pillow.
    python3 tools/build_blog_images.py
Every post needs a cover (<file name>-cover.webp, no words in it). A chart (<file name>.webp) is optional."""
import io, os
from PIL import Image
from playwright.sync_api import sync_playwright
from build_guide_images import t, r, l, NAVY, DEEP, ACC, STEEL, SKY, ORG, PALE, INK
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/images/blog/'
poly = lambda pts, fill, st='none', sw=0: f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="{fill}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round"/>'
PLY, PLY2, WOOD = '#E9C98F', '#C99A55', '#F3DDB3'

# ---- covers, 1600 x 800 ----
def cabinet(x, y, w, h, fill='#fff', line=STEEL):
    """A base cabinet from the front: one drawer over two doors."""
    g, d = 10, h*.24; dw = (w-3*g)/2; o = r(x, y, w, h, fill, line, 4) + r(x+g, y+g, w-2*g, d-g, PALE, line, 3) + r(x+w/2-26, y+d/2-1, 52, 8, NAVY, NAVY, 0)
    for i in range(2):
        a = x+g+i*(dw+g); o += r(a, y+d+g, dw, h-d-2*g, PALE, line, 3) + r(a+22, y+d+g+22, dw-44, h-d-2*g-44, '#fff', line, 3)
        o += r(a+(dw-14 if i == 0 else 6), y+d+36, 8, 52, NAVY, NAVY, 0)
    return o + r(x+14, y+h, w-28, 22, NAVY, NAVY, 0)
def cover_tariff():
    """A shipping container on the crane hook with cabinets inside."""
    x, y, w, h = 330, 285, 940, 380; o = r(0, 0, 1600, 800, NAVY, NAVY, 0) + r(0, 700, 1600, 100, DEEP, DEEP, 0)
    o += l(800, 0, 800, 120, SKY, 8) + l(800, 120, x+30, y, SKY, 6) + l(800, 120, x+w-30, y, SKY, 6) + r(765, 92, 70, 44, ORG, ORG, 0, 'rx="8"')
    o += r(x, y, w, h, ORG, ORG, 0, 'rx="8"') + r(x+26, y+26, w-52, h-52, DEEP, DEEP, 0)
    for i in range(3): o += cabinet(x+62+i*280, y+78, 256, 254)
    for i in (0, 1): o += r(x+i*(w-26), y, 26, h, '#D98A06', '#D98A06', 0)
    return o
def cover_plywood():
    """Plywood sheets with their layers showing, and a cabinet box made from them."""
    o = r(0, 0, 1600, 800, PALE, PALE, 0) + r(0, 660, 1600, 140, '#D3E3EE', '#D3E3EE', 0)
    def sheet(x, y, w, dx, dy, th):
        s = poly([(x, y), (x+dx, y-dy), (x+dx+w, y-dy), (x+w, y)], WOOD, PLY2, 2)
        n = 7
        for i in range(n):
            a, c = y+th*i/n, PLY if i % 2 == 0 else PLY2; s += r(x, a, w, th/n+.5, c, c, 0) + poly([(x+w, a), (x+w+dx, a-dy), (x+w+dx, a-dy+th/n+.5), (x+w, a+th/n+.5)], '#D8B273' if i % 2 == 0 else '#B5853F')
        for i in (1, 2, 3): s += l(x+dx*i/4+40, y-dy*i/4, x+dx*i/4+w-60, y-dy*i/4, '#E0BE84', 3)
        return s
    for i, off in enumerate((0, 26, -14, 12)): o += sheet(150+off, 628-i*92, 560, 210, 118, 64)
    x, y, w, h, q, e = 1060, 250, 340, 440, 22, 74   # open box, looking slightly from the left
    o += poly([(x, y), (x+e, y-52), (x+e+w, y-52), (x+w, y)], WOOD, PLY2, 3) + poly([(x+w, y), (x+w+e, y-52), (x+w+e, y+h-52), (x+w, y+h)], '#D8B273', PLY2, 3)
    o += r(x, y, w, h, PLY, PLY2, 3) + r(x+q, y+q, w-2*q, h-2*q, NAVY, PLY2, 3)
    return o + r(x+q, y+h*.5-q/2, w-2*q, q, PLY, PLY2, 2)
def cover_compare():
    """Two quotes side by side. The second one is missing lines."""
    o = r(0, 0, 1600, 800, STEEL, STEEL, 0)
    for k, (x, rows) in enumerate(((300, (1, 1, 1, 1, 1, 1)), (860, (1, 1, 0, 1, 0, 0)))):
        o += r(x+14, 114, 440, 610, DEEP, DEEP, 0, 'rx="14" opacity=".35"') + r(x, 100, 440, 610, '#fff', '#fff', 0, 'rx="14"') + r(x+40, 142, 190, 26, NAVY, NAVY, 0, 'rx="4"')
        for i, on in enumerate(rows):
            y = 212+i*62
            if on: o += r(x+40, y, 34, 34, PALE, STEEL, 3) + r(x+94, y+8, (190, 150, 170, 130, 180, 140)[i], 18, '#B9CCDA', '#B9CCDA', 0, 'rx="4"') + r(x+330, y+8, 70, 18, '#B9CCDA', '#B9CCDA', 0, 'rx="4"')
            else: o += r(x+38, y-6, 364, 46, 'none', ORG, 4, 'rx="8" stroke-dasharray="14 10"')
        o += l(x+40, 600, x+400, 600, '#B9CCDA', 4) + r(x+40, 630, 120, 30, NAVY, NAVY, 0, 'rx="4"') + r(x+(250 if k == 0 else 300), 626, 150 if k == 0 else 100, 38, ORG, ORG, 0, 'rx="6"')
    return o

# ---- charts, 1000 x 700: big words, so they can still be read on a phone ----
def tariff():
    o, F, k = '', 600, .27; o += t(50, 66, 'What a $1,000 order costs the importer', 42, NAVY, 'start') + l(50, F, 950, F, NAVY, 4)
    for x, duty, name in ((130, 250, 'With a 25% tariff'), (550, 500, 'With a 50% tariff')):
        a, b = 1000*k, duty*k; o += r(x, F-a, 320, a, PALE, STEEL, 3) + r(x, F-a-b, 320, b, ORG, NAVY, 3)
        o += t(x+160, F-a/2+12, 'Cabinets $1,000', 34) + t(x+160, F-a-b/2+12, f'Tariff ${duty}', 34) + t(x+160, F-a-b-16, f'${1000+duty:,}', 46) + t(x+160, F+50, name, 34, INK)
    return o
def plywood():
    o = t(50, 72, 'Added duty on imported hardwood plywood', 42, NAVY, 'start')
    for i, (n, v) in enumerate((('Indonesia', 40.87+18.06), ('Vietnam', 47.68+84.95), ('China', 88.96+185.96))):
        y = 130+i*140; o += t(232, y+62, n, 40, NAVY, 'end') + r(256, y, v*2.1, 92, (SKY, STEEL, NAVY)[i], NAVY, 0) + t(272+v*2.1, y+63, f'{v:.0f}%', 44, NAVY, 'start')
    return o + t(50, 600, 'Subsidy and dumping deposit rates, added together, for', 28, INK, 'start') + t(50, 636, 'companies without their own rate. Commerce Department,', 28, INK, 'start') + t(50, 672, 'November 17, 2026.', 28, INK, 'start')

ART = {'cabinet-tariff-2027': (cover_tariff, tariff), 'imported-plywood-duties-cabinets': (cover_plywood, plywood), 'compare-cabinet-quotes': (cover_compare, None)}
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page()
        for name, (cover, chart) in ART.items():
            for f, w, h, end in ((cover, 1600, 800, '-cover'), (chart, 1000, 700, '')):
                if not f: continue
                g.set_viewport_size({'width': w, 'height': h})
                g.set_content(f'<link href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet"><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" style="display:block;background:#fff;font-family:Figtree;font-weight:700">{f()}</svg>')
                g.evaluate('document.fonts.ready.then(() => 1)')
                Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'{OUT}{name}{end}.webp', quality=88, method=6)
        b.close()
