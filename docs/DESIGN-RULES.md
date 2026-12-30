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

- **Impact, for everything.** Headings, body text, buttons, form fields, drawings and emails.
- **One exception: the blog.** The paragraphs, lists, tables and dates in blog posts use Source Sans 3 (Google Fonts), because Impact is tiring to read for a whole article. Blog headings, menus and buttons stay Impact. Dan approved this on 2026-12-30.
- Phones often do not have Impact, so the font list is always `Impact, 'Anton', sans-serif`. Anton is a free near-match loaded from Google Fonts.
- Impact has one weight. Do not use bold for emphasis; use size or color. `font-synthesis: none` stops the browser from faking a bold.
- Add a little letter spacing (0.03em) to small text so it stays readable.
- Buttons that show only a small angle arrow use Arial (class `arrow`), because Impact draws those arrows like brackets.
- PDFs use Antonio Bold (`fonts/Antonio-Bold.ttf`), a free near-match, because a PDF must carry its own font file and Impact is licensed.
- Write labels in normal sentence or title case, not all capitals. The legal pages keep their own capitals.

## Before handing off a new screen

- Check it at 1400, 1100 and 390 pixels wide.
- Run `python3 tools/copy_check.py`.
- If the planner's look changed, retake the pictures in `images/landing/` and `og-image.png`.
