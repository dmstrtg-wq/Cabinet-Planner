#!/usr/bin/env python3
"""Draws the charts on the cabinet size pages into images/guides/. Needs playwright and Pillow.
    python3 tools/build_guide_images.py"""
import io, math, os
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/images/guides/'
NAVY, DEEP, ACC, STEEL, SKY, ORG, PALE, INK = '#0D223C', '#143D5C', '#1A6690', '#2784B2', '#38BDF8', '#F59E0B', '#E4EEF5', '#475569'
def t(x, y, s, size=30, fill=NAVY, a='middle', extra=''): return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" text-anchor="{a}" {extra}>{s}</text>'
def r(x, y, w, h, fill='#fff', st=NAVY, sw=3, extra=''): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{st}" stroke-width="{sw}" {extra}/>'
def l(x1, y1, x2, y2, st=NAVY, sw=3, dash=''): return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{st}" stroke-width="{sw}" {f"stroke-dasharray={chr(34)}{dash}{chr(34)}" if dash else ""}/>'
def dimh(x1, x2, y, s, c=ACC, size=30): return l(x1, y, x2, y, c) + l(x1, y-9, x1, y+9, c) + l(x2, y-9, x2, y+9, c) + t((x1+x2)/2, y+size+8, s, size, c)
def dimv(x, y1, y2, s, c=ACC, size=30, side=1): return l(x, y1, x, y2, c) + l(x-9, y1, x+9, y1, c) + l(x-9, y2, x+9, y2, c) + t(x+16*side, (y1+y2)/2+size/3, s, size, c, 'start' if side > 0 else 'end')
def doors(x, y, w, h, n=1, fill=PALE):
    g = 5; d = (w-g*(n+1))/n
    return ''.join(r(x+g+i*(d+g), y+g, d, h-2*g, fill, STEEL, 2) for i in range(n))
def base(x, floor, w, k, h=34.5, n=1, drawers=0, fixed=False):
    top = floor-h*k; toe = 4.5*k; b = r(x, top, w*k, h*k-toe) + r(x+3*k*.6, floor-toe, w*k-3.6*k, toe, NAVY)
    bh = h*k-toe
    if drawers:
        hs = [.22] + [.78/(drawers-1)]*(drawers-1); y = top
        for q in hs: b += doors(x, y, w*k, bh*q); y += bh*q
        return b
    return b + doors(x, top, w*k, bh*.22, 1, '#fff' if fixed else PALE) + doors(x, top+bh*.22, w*k, bh*.78, n)
def title(s): return t(70, 92, s, 54, NAVY, 'start')
FT = 1600
def sizes():
    k = 6.6; F = 830; o = title('Standard cabinet heights'); o += l(60, F, 1540, F, NAVY, 5)
    X = 120; o += r(X-6, F-36*k, 30*k+12, 1.5*k, NAVY) + base(X, F, 30, k, n=2)
    o += dimv(X+30*k+34, F-36*k, F, '36" counter') 
    x2 = 560
    for h, x in ((30, x2), (36, x2+165), (42, x2+330)):
        o += r(x, F-(54+h)*k, 21*k, h*k) + doors(x, F-(54+h)*k, 21*k, h*k) + t(x+21*k/2, F-(54+h/2)*k+12, f'{h}"', 38)
    o += l(x2-20, F-54*k, x2+480, F-54*k, ORG, 3, '10 8') + dimv(x2+230, F-54*k, F, '54" to the bottom')
    for h, x in ((84, 1130), (90, 1275), (96, 1420)):
        o += r(x, F-h*k, 18*k, (h-4.5)*k) + r(x+8, F-4.5*k, 18*k-16, 4.5*k, NAVY) + doors(x, F-h*k, 18*k, h*k*.35) + doors(x, F-h*k*.65, 18*k, h*k*.65-4.5*k) + t(x+9*k, F-h*k*.33, f'{h}"', 38)
    return o + ''.join(t(x, 880, s, 30) for x, s in ((X+99, 'Base'), (x2+235, 'Wall'), (1335, 'Tall')))
def bases():
    o = title('Base cabinet widths'); k = 5.4; x = 70; F = 420
    for w in (9, 12, 15, 18, 21, 24, 27, 30, 33, 36): o += base(x, F, w, k, n=1 if w < 24 else 2) + t(x+w*k/2, F+42, f'{w}"', 32); x += w*k+26
    x = 70; F = 790; o += t(70, 555, 'Drawer bases', 38, ACC, 'start')
    for i, w in enumerate((12, 15, 18, 24, 30, 36)): o += base(x, F, w, k, drawers=4 if w < 18 else 3) + t(x+w*k/2, F+42, f'{w}"', 32); x += w*k+40
    return o + dimv(x+14, F-34.5*k, F, '34½" tall') + t(x+30, F-34.5*k/2+54, '24" deep', 30, ACC, 'start')
def walls():
    o = title('Which wall cabinet fits the ceiling'); k = 6.1; F = 800
    for ox, c in ((90, 96), (850, 108)):
        cy = F-c*k; o += r(ox-10, cy-10, 660, 10, NAVY) + l(ox-10, F, ox+650, F, NAVY, 5) + t(ox+320, F+56, f'{c//12}-foot ceiling', 36)
        o += r(ox, F-36*k, 640, 1.5*k, NAVY, NAVY, 0) + r(ox, F-34.5*k, 640, 34.5*k, '#F1F5F9', '#94a3b8', 2) + t(ox+320, F-16*k, '54" from the floor to the bottom', 30, INK)
        for i, h in enumerate((30, 36, 42)):
            x = ox+30+i*205; y = F-(54+h)*k; gap = c-54-h
            o += r(x, y, 170, h*k) + doors(x, y, 170, h*k, 2) + t(x+85, y+h*k/2+14, f'{h}"', 42, NAVY, 'middle', f'stroke="{PALE}" stroke-width="12" paint-order="stroke"')
            if gap >= 12: o += t(x+85, y-(gap*k)/2+12, f'{gap}" left', 30, ACC)
            elif gap: o += t(x+85, y-9, f'{gap}" left', 27, ACC)
            else: o += t(x+85, y+40, 'No space', 27, '#B45309', 'middle', f'stroke="{PALE}" stroke-width="10" paint-order="stroke"')
    return o
def sinks():
    o = title('The largest sink to start with'); k = 9.4
    for i, w in enumerate((24, 27, 30, 33, 36, 42)):
        cx = 290+(i % 3)*510; F = 445+(i//3)*385; x = cx-w*k/2; kk = 6.2; top = F-34.5*kk; s = w-3
        o += r(x, top, w*k, 30*kk) + r(x+12, F-4.5*kk, w*k-24, 4.5*kk, NAVY) + doors(x, top+9*kk, w*k, 21*kk, 2)
        o += f'<path d="M{cx-s*k/2:.0f} {top-7} h{s*k:.0f} v44 q0 16 -16 16 h{-(s*k-32):.0f} q-16 0 -16 -16 z" fill="{SKY}" stroke="{NAVY}" stroke-width="3"/>' + t(cx, top+38, f'{s}" sink', 32) + t(cx, F+42, f'{w}" sink base', 34, ACC)
    return o
def pantry():
    o = title('Can you stand it up under an 8-foot ceiling?'); k = 6.4; F = 815; cy = F-96*k
    o += r(50, cy-10, 1500, 10, NAVY) + l(50, F, 1550, F, NAVY, 5)
    for i, (h, d, ok) in enumerate(((84, '87⅜"', 1), (90, '93⅛"', 1), (96, '99"', 0))):
        x = 110+i*495; o += r(x, F-h*k, 24*k, (h-4.5)*k) + r(x+4, F-4.5*k, 24*k-24, 4.5*k, NAVY) + r(x, F-h*k, 24*k, h*k, 'none')
        o += l(x, F, x+24*k, F-h*k, ORG, 6, '16 10') + t(x+24*k+24, F-300, f'{h}" tall', 42, NAVY, 'start') + t(x+24*k+24, F-245, '24" deep', 32, INK, 'start') + t(x+24*k+24, F-190, f'{d} diagonal', 32, '#B45309', 'start') + t(x+24*k+24, F-125, 'It stands up.' if ok else 'It will not', 34, ACC if ok else '#B91C1C', 'start') + ('' if ok else t(x+24*k+24, F-84, 'stand up.', 34, '#B91C1C', 'start'))
    return o + t(800, 872, 'Side view. The dashed line is the diagonal that has to clear the ceiling.', 28, INK)
def corners():
    o = title('How much wall a corner takes'); k = 7.6; T = 235
    def wall(x, w=440): return r(x-12, T-12, w, 12, NAVY, NAVY, 0) + r(x-12, T-12, 12, 480, NAVY, NAVY, 0)
    P = lambda pts, f='#fff': f'<polygon points="{" ".join(f"{a:.0f},{b:.0f}" for a, b in pts)}" fill="{f}" stroke="{NAVY}" stroke-width="3"/>'
    x = 90; a = 36*k; d = 24*k; o += wall(x) + P([(x, T), (x+a, T), (x+a, T+d), (x+d, T+d), (x+d, T+a), (x, T+a)], PALE) + f'<circle cx="{x+d*.62:.0f}" cy="{T+d*.62:.0f}" r="{d*.52:.0f}" fill="#fff" stroke="{STEEL}" stroke-width="3"/>'
    o += t((x+a/2), T-34, '36"', 34, ACC) + t(x+a+24, T+a/2, '36"', 34, ACC, 'start') + t(x+200, 770, '36" lazy susan', 38) + t(x+200, 815, '36" on both walls', 30, INK)
    x = 600; pull = 43.5; o += wall(x) + r(x+(pull-36)*k, T, 36*k, d, PALE) + r(x, T+d, d, 3*k, ORG, NAVY, 3) + r(x, T+27*k, d, 24*k*.9)
    o += l(x+d, T+4, x+d, T+d, STEEL, 3, '8 8') + t(x+34.5*k, T+d/2+12, 'Door', 30, STEEL) + t(x+d/2, T+38*k, 'Next run', 30, INK) + l(x, T-22, x+pull*k, T-22, ACC) + t(x+pull*k/2, T-34, '42" to 45"', 34, ACC) + t(x+d+18, T+d+34, '3" filler', 32, '#B45309', 'start') + t(x+200, 770, '36" blind base', 38) + t(x+200, 815, 'Pulled away from the corner', 30, INK)
    x = 1130; a = 24*k; d = 12*k; o += wall(x, 400) + P([(x, T), (x+a, T), (x+a, T+d), (x+d, T+a), (x, T+a)], PALE) + r(x+a, T, 15*k, d) + r(x, T+a, d, 15*k)
    o += t(x+a/2, T-34, '24"', 34, ACC) + t(x+a*.42, T+a*.46, 'One door', 28, STEEL) + t(x+a+7.5*k, T+d+42, '12" deep', 30, ACC) + t(x+200, 770, '24" diagonal wall', 38) + t(x+200, 815, '24" on both walls', 30, INK)
    return o + t(800, 872, 'Seen from above', 28, INK)
def vanity():
    o = title('Vanity widths and sinks'); k = 6.3
    for i, row in enumerate(((24, 30, 36, 48), (60, 72))):
        x = 70; F = 440+i*370
        for w in row:
            top = F-34.5*k; o += r(x-5, top-10, w*k+10, 10, NAVY) + r(x, top, w*k, 30*k) + r(x+12, F-4.5*k, w*k-24, 4.5*k, NAVY)
            bowls = [w/2] if w < 60 else ([w*.2, w*.8]); secs = [(0, w, 2, 0)] if w < 36 else [(0, w*.62, 2, 0), (w*.62, w*.38, 1, 3)] if w < 60 else [(0, w*.4, 2, 0), (w*.4, w*.2, 1, 3), (w*.6, w*.4, 2, 0)]
            if w in (36, 48): bowls = [w*.31]
            for sx, sw, n, dr in secs:
                if dr:
                    for q in range(3): o += doors(x+sx*k, top+q*10*k, sw*k, 10*k)
                else: o += doors(x+sx*k, top, sw*k, 30*k, n)
            for b in bowls: o += f'<ellipse cx="{x+b*k:.0f}" cy="{top-12}" rx="{8.5*k:.0f}" ry="11" fill="{SKY}" stroke="{NAVY}" stroke-width="3"/>'
            o += t(x+w*k/2, F+42, f'{w}"', 34); x += w*k+75
        if i: o += dimv(x-20, F-34.5*k, F, '31½" to 34½" tall') + t(x-4, F-34.5*k/2+54, '21" deep', 30, ACC, 'start')
    return o
def measure():
    o = title('What to measure on every wall'); X, Y, W, H = 150, 190, 860, 540
    o += r(X-14, Y-14, W+28, H+28, NAVY, NAVY, 0) + r(X, Y, W, H, '#fff', NAVY, 0) + l(X, Y, X+W, Y+H, ORG, 3, '12 10') + l(X+W, Y, X, Y+H, ORG, 3, '12 10')
    o += r(X+300, Y-14, 260, 14, SKY, NAVY, 2) + r(X+W, Y+330, 14, 150, '#fff', NAVY, 2) + r(X+4, Y+4, W-8, 112, PALE, STEEL, 2) + r(X+345, Y+20, 170, 78, '#fff', STEEL, 3) + f'<circle cx="{X+430}" cy="{Y+58}" r="11" fill="{NAVY}"/>'
    o += r(X+4, Y+220, 112, 130, '#fff', STEEL, 3) + t(X+60, Y+296, 'Range', 26, INK) + r(X+4, Y+400, 130, 136, '#fff', STEEL, 3) + t(X+69, Y+476, 'Fridge', 26, INK) + r(X+4, Y+116, 112, 104, PALE, STEEL, 2) + r(X+4, Y+350, 112, 50, PALE, STEEL, 2)
    dot = lambda x, y, n: f'<circle cx="{x}" cy="{y}" r="25" fill="{ACC}"/>' + t(x, y+11, n, 30, '#fff')
    o += dot(X+90, Y-48, 1) + dot(X+430, Y-48, 2) + dot(X+430, Y+150, 3) + dot(X+180, Y+285, 4) + dot(X+W+58, Y+405, 2) + dot(X+430, Y+330, 5) + dot(X+680, Y+240, 6)
    for i, (n, a, b) in enumerate(((1, 'Each wall', 'at three heights'), (2, 'Windows and doors', 'to the outside of the trim'), (3, 'The center of the drain', 'from the corner'), (4, 'Appliances', 'with model numbers'), (5, 'Both diagonals', 'to see if the room is square'), (6, 'The ceiling', 'in several places'))):
        y = 205+i*105; o += dot(1160, y, n) + t(1205, y+2, a, 33, NAVY, 'start') + t(1205, y+36, b, 27, INK, 'start')
    return o + t(X+W/2, Y+H+70, 'Floor plan, seen from above', 28, INK)
def quote():
    rows = (('1', 'B24', 'Base cabinet, 24" wide', '$308'), ('2', 'B36', 'Base cabinet, 36" wide', '$798'), ('1', 'SB36', 'Sink base, 36" wide', '$364'), ('3', 'W3036', 'Wall cabinet, 30" wide and 36" tall', '$945'), ('1', '', 'Crown, fillers and toe kick', '$287'), ('1', '', 'Installation', '$1,450'), ('1', '', 'Delivery', '$175'))
    o = r(0, 0, 1600, 900, PALE, PALE, 0) + r(170, 50, 1260, 850, '#fff', '#cbd5e1', 2) + r(170, 50, 1260, 116, NAVY, NAVY, 0) + t(215, 125, 'Your Company', 44, '#fff', 'start') + t(1385, 125, 'Quote 1001', 38, '#fff', 'end')
    o += t(215, 220, 'For: Sample Customer', 29, NAVY, 'start') + t(1385, 220, 'Good for 30 days', 29, ACC, 'end') + r(215, 250, 1170, 50, PALE, PALE, 0)
    for x, s, a in ((235, 'Qty', 'start'), (330, 'Code', 'start'), (480, 'Description', 'start'), (1365, 'Price', 'end')): o += t(x, 285, s, 26, INK, a)
    for i, (q, c, d, p) in enumerate(rows):
        y = 345+i*50; o += t(235, y, q, 28, NAVY, 'start') + t(330, y, c, 28, NAVY, 'start') + t(480, y, d, 28, NAVY, 'start') + t(1365, y, p, 28, NAVY, 'end') + l(215, y+16, 1385, y+16, '#e2e8f0', 2)
    return o + t(1150, 722, 'Total', 36, NAVY, 'end') + t(1365, 722, '$4,327', 40, NAVY, 'end') + t(1150, 772, 'Deposit, 50%', 29, INK, 'end') + t(1365, 772, '$2,163.50', 29, INK, 'end') + l(235, 835, 790, 835) + t(235, 872, 'Customer signature and date', 25, INK, 'start')
ART = {'kitchen-cabinet-sizes': sizes, 'base-cabinet-sizes': bases, 'wall-cabinet-sizes': walls, 'sink-base-cabinet-sizes': sinks, 'pantry-cabinet-sizes': pantry, 'corner-cabinet-sizes': corners, 'bathroom-vanity-cabinet-sizes': vanity, 'how-to-measure-a-kitchen-for-cabinets': measure, 'cabinet-quote-template': quote}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = b.new_page(viewport={'width': 1600, 'height': 900})
        for n, f in ART.items():
            p.set_content(f'<link href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet"><body style="margin:0;background:#fff"><svg width="1600" height="900" font-family="Figtree" font-weight="700">{f()}</svg>')
            p.evaluate('document.fonts.ready.then(() => 1)')
            Image.open(io.BytesIO(p.screenshot())).convert('RGB').save(f'{OUT}{n}.webp', quality=88, method=6); print(n, os.path.getsize(f'{OUT}{n}.webp')//1024, 'KB')
        b.close()
