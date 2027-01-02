# Design rules

Dan set these rules on 2026-12-29. They apply to the website, the planner, the profile page, emails and every new screen.

## The five rules

1. **Use the brand colors and fonts.** They are listed below. Do not add teal, purple or gradients.
2. **No small labels over or under headings.** No tags, taglines or tiny subtitles touching a heading. If the words matter, write them as a normal sentence in the body text. Otherwise remove them.
3. **No rows of identical cards.** Use a list, a numbered list, a table, or one featured item with plain ones beside it. Tool grids such as catalog tiles and door-style swatches are controls, not cards, and are fine.
4. **No colored stripe on boxes.** Show status with a small dot, an icon, a tint or a word.
5. **Never use Inter.**

## Colors (from the logo)

| Use | Color |
|---|---|
| Headings, dark backgrounds, text | Navy `#0D223C` |
| Hover and selection | Deep blue `#143D5C` |
| Buttons, links and small text on white | Accent blue `#1A6690` |
| Large numbers and graphics | Steel `#2784B2` |
| Accent on navy | Sky `#38BDF8` |
| Main call to action (navy text) | Orange `#F59E0B`, hover `#FFB531` |
| Light tints | `#9BDCFB`, `#D9F0FD`, `#F0F9FE` |

Do not put small sky or steel text on white, or white text on orange: they are too hard to read.
Cabinet type colors on the plan, and red, amber and green for problems, are part of the drawing and stay as they are.

## Fonts

- **Figtree, for everything.** Headings, body text, buttons, form fields, drawings, charts, PDFs, the blog and emails. Dan chose it on 2027-01-01 because it is much easier to read. It replaced Impact, Anton, Antonio and Source Sans 3; do not bring those back, and never use Inter.
- Weights: 800 for page headings and prices, 700 for small headings and buttons, 600 for labels and table headings, 400 or 500 for body text. Use real weights; the whole range is loaded from Google Fonts.
- In the page styles write `'Figtree',sans-serif`. Leave letter spacing alone, except -0.01em on big headings.
- Text drawn on the plans and elevations is at least weight 500, and mostly 600 or 700, so it stays readable when it is small. `drawingFontsReady()` in `js/core.js` loads those weights first.
- PDFs carry their own copies: `fonts/Figtree-Regular.ttf`, `Figtree-Bold.ttf` and `Figtree-Italic.ttf` (free license in `fonts/Figtree-OFL.txt`).
- Emails ask for Figtree, but most email apps do not load web fonts and show Arial instead. That is expected.
- Write labels in normal sentence or title case, not all capitals. The legal pages keep their own capitals.

## Before handing off a new screen

- Check it at 1400, 1100 and 390 pixels wide.
- Run `python3 tools/copy_check.py`.
- If the planner's look changed, retake the pictures in `images/landing/` and `og-image.png`.
