#!/usr/bin/env python3
"""Draws the blog pictures into images/blog/. Needs playwright and Pillow.
    python3 tools/build_blog_images.py"""
import io, os
from PIL import Image
from playwright.sync_api import sync_playwright
from build_guide_images import t, r, l, title, NAVY, DEEP, ACC, STEEL, SKY, ORG, PALE, INK
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/images/blog/'
def tariff():
    o = title('What a $1,000 order costs the importer'); F, k = 780, .38
    o += l(200, F, 1400, F, NAVY, 4)
    for x, duty, name in ((330, 250, 'With a 25% tariff'), (870, 500, 'With a 50% tariff')):
        a, b = 1000*k, duty*k; o += r(x, F-a, 360, a, PALE, STEEL, 3) + r(x, F-a-b, 360, b, ORG, NAVY, 3)
        o += t(x+180, F-a/2+12, 'Cabinets $1,000', 36) + t(x+180, F-a-b/2+12, f'Tariff ${duty}', 36) + t(x+180, F-a-b-22, f'${1000+duty:,}', 58) + t(x+180, F+52, name, 36, INK)
    return o + t(1420, 300, '20% more', 44, ACC)
def plywood():
    o = title('Added duty on imported hardwood plywood')
    for i, (n, v) in enumerate((('Indonesia', 40.87+18.06), ('Vietnam', 47.68+84.95), ('China', 88.96+185.96))):
        y = 200+i*190; o += t(330, y+72, n, 46, NAVY, 'end') + r(370, y, v*3.6, 110, (SKY, STEEL, NAVY)[i], NAVY, 0) + t(390+v*3.6, y+72, f'{v:.0f}%', 52, NAVY, 'start')
    return o + t(70, 815, 'Subsidy and dumping deposit rates added together, for companies without their own rate.', 30, INK, 'start') + t(70, 858, 'Source: Commerce Department orders, November 17, 2026.', 30, INK, 'start')
def compare():
    o = title('Check these six things before the total')
    for i, (a, b) in enumerate((('The cabinet list', 'Same count, sizes, fillers and trim'), ('The box', 'Material and thickness'), ('Doors and drawers', 'How they are built, and the hardware'), ('The proof', 'Certification or a written warranty'), ('What is left out', 'Install, delivery, tear-out and tax'), ('The date', 'How long the price is good'))):
        x, y = 70+(i//3)*770, 190+(i % 3)*225; o += t(x, y+92, str(i+1), 120, STEEL, 'start') + t(x+100, y+42, a, 46, NAVY, 'start') + t(x+100, y+92, b, 32, INK, 'start')
    return o
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1600, 'height': 900})
        for name, f in {'cabinet-tariff-2027': tariff, 'imported-plywood-duties-cabinets': plywood, 'compare-cabinet-quotes': compare}.items():
            g.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" style="background:#fff;font-family:Impact;letter-spacing:.02em">{f()}</svg>')
            Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'{OUT}{name}.webp', quality=88, method=6)
        b.close()
