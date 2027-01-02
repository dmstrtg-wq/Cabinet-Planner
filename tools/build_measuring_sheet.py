#!/usr/bin/env python3
"""Builds downloads/kitchen-measuring-sheet.pdf. Needs playwright.
    python3 tools/build_measuring_sheet.py"""
import os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Measuring sheet
from playwright.sync_api import sync_playwright
row=lambda n,k:'<tr><th>%s</th>%s</tr>'%(n,'<td></td>'*k)
H='''<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..900&display=swap" rel="stylesheet"><style>@page{size:Letter;margin:0}*{box-sizing:border-box}body{margin:0;width:8.5in;height:11in;padding:.45in .5in;font:500 11px Figtree,sans-serif;color:#0D223C;}h1{font-size:23px;margin:0;font-weight:800}h2{font-size:13px;margin:11px 0 5px;font-weight:700}.w{display:flex;gap:18px;margin:9px 0}.w div{flex:1;border-bottom:1.5px solid #0D223C;padding-bottom:3px}.g{height:3.75in;border:1.5px solid #0D223C;background:linear-gradient(#cbd5e1 1px,transparent 1px) 0 0/.1875in .1875in,linear-gradient(90deg,#cbd5e1 1px,transparent 1px) 0 0/.1875in .1875in}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #64748b;height:21px;padding:0 6px;font-weight:400;text-align:left}thead th{background:#E4EEF5}.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.f{margin-top:9px;color:#475569}</style>
<h1>Kitchen measuring sheet</h1><div class="w"><div>Customer</div><div>Address</div><div style="flex:.6">Date</div></div>
<h2>Floor plan. Give each wall a letter. Write everything in inches.</h2><div class="g"></div>
<h2>Walls. Use the smallest number.</h2><table><thead><tr><th>Wall</th><th>Near the floor</th><th>At counter height</th><th>At 84 inches</th><th>Ceiling, left</th><th>Ceiling, right</th></tr></thead>'''+''.join(row(x,5) for x in 'ABCD')+'''</table>
<h2>Windows and doors. Measure to the outside of the trim.</h2><table><thead><tr><th>Wall and item</th><th>From the left corner</th><th>Width with trim</th><th>Floor to the bottom</th><th>Floor to the top</th></tr></thead>'''+row('',4)*4+'''</table>
<div class="two"><div><h2>Plumbing, power and gas</h2><table><thead><tr><th>Item</th><th>Wall</th><th>From corner</th><th>Height</th></tr></thead>'''+''.join(row(x,3) for x in ('Sink drain','Water lines','Gas line','Outlet','Vent or switch'))+'''</table></div>
<div><h2>Appliances and checks</h2><table><thead><tr><th>Item</th><th>Model or number</th></tr></thead>'''+''.join(row(x,1) for x in ('Refrigerator','Range','Dishwasher','Both diagonals','Floor out of level by'))+'''</table></div></div>
<div class="f">Free from My Cabinet Planner. Draw this kitchen in 3D at mycabinetplanner.com.</div>'''
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=b.new_page(viewport={'width':816,'height':1056}); p.set_content('<title>Kitchen measuring sheet</title>'+H); p.evaluate('document.fonts.ready.then(() => 1)'); print('sheet height',p.evaluate('document.body.scrollHeight')); p.pdf(path='downloads/kitchen-measuring-sheet.pdf',prefer_css_page_size=True,print_background=True); b.close()
