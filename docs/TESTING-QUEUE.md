# Testing Queue: things that need a real login

Claude can't sign in or create accounts, so these checks wait for Dan. Work top to bottom, tick each box, and note anything odd next to it.

## Figtree font everywhere (2027-01-01, push only)
- [ ] Signed in, My Profile, Subscription and a project's job page all show the new font and nothing is cut off, on a computer and a phone.
- [ ] A quote PDF with your logo, prices and terms prints cleanly in the new font.
- [ ] The next lead email reads well.

## Right panel in three tabs: Add, Finishes, Check (2026-12-29)
- [ ] Add: pick a wall in "Adding to", or click a wall on the floor plan. Drag a cabinet from Cabinets, then click one to add it.
- [ ] Add: open Appliances & fixtures, Doors & windows and Islands, and add one of each. Try "Type an exact size".
- [ ] Add: search "fridge" under Cabinets and click "Show them" to jump to the appliances.
- [ ] Finishes: change each of the six rows. The closed row shows your choice. Flooring is here now, not on the 3D toolbar.
- [ ] Check: the number on the tab matches the Design Check problems and warnings. Try Fill under Open space, and enter sq ft per box under Flooring & tile to buy.
- [ ] Open a company design link: homeowners see only Add and Finishes.
- [ ] Open a customer share link: no panel, and the floor choice is still on the 3D toolbar.
- [ ] On an iPad: tap through the three tabs.

## One-time setup (skip once done)
- [ ] Create two test accounts on mycabinetplanner.com: `dmstrtg+free@gmail.com` and `dmstrtg+gold@gmail.com`.
- [ ] Make the second one Gold in the Supabase SQL editor:
  ```sql
  update company_profiles set subscription_tier = 'gold'
  where user_id = (select id from auth.users where email = 'dmstrtg+gold@gmail.com');
  ```
  (0 rows updated → log in as that account, open Profile, save once, run again.)
- [ ] Name every test project "TEST – …". Don't turn on a Find a Pro listing for test accounts.
- Tip: sign in inside Claude's browser pane, and Claude can run most of the checks below for you.

## From 0.2 (pushed 2026-09-24)
- [ ] **Free account keeps projects:** log in as the Free test account, make a project, log out, log back in. The project is still there.
- [ ] **Gold reprint isn't a revision:** Gold account, a project whose quote is marked as sent. Print the quote twice with no changes. The activity log gets no new "Revision" line.
- [ ] **Gold real change is a revision:** change something (e.g., labor amount) and print. The quote says "REVISION 2" and the log shows it.
- [ ] **Silver/Gold status warning:** print a quote, then move the job to Ordered. No "hasn't had a quote sent" warning. On a job never quoted, the warning appears and you can still continue.
- [ ] Old leftovers: delete the "TEST - Claude (delete me)" lead in Supabase → `leads` table.

## Older items still open (from earlier sessions)
- [ ] Calendar: add, edit, delete an event (Profile → Calendar).
- [ ] Find a Pro: listing toggle saves; admin lead assignment works.
- [ ] Team invite end to end (real email, role limits, removal, 5-member cap).
- [ ] Billing History shows real Stripe invoices.

## Added during today's build session
<!-- Claude appends a section per task below -->

### Phase 0.3 + Phase 1 (built 2026-09-24, needs push, then these checks)
Claude already tested all of this locally in demo mode. These confirm it on the live site and with real logins.
- [x] **Sample kitchen (1.1):** ✅ Claude verified live 2026-09-24. open mycabinetplanner.com/app?demo=1 in a private/incognito window. It opens straight to "Sample Kitchen" in 3D (L-shaped run + island, White Shaker).
- [ ] **Reset demo (1.1):** make a change, click "Reset demo" in the green banner, confirm. The sample comes back and your changes are gone.
- [ ] **Banner (1.6):** Floor Plan / Elevation / 3D tabs are fully visible and clickable under the banner. Close it with ✕. It stays closed after a page refresh (until the tab is closed).
- [ ] **New Project defaults (1.2):** New Project shows real numbers 120 / 120 / 96 / 96 / 96 (dark text, not grey hints). Leave them and create: the room is 120 × 96. Clear the East field and try again: red "East wall is blank" message, no project created.
- [ ] **Auto-advance (1.4):** add Base 36, Sink Base 36, Base 24 without touching "From left". They land at 0, 36, 72 with no gaps. Switch the type to Wall and "From left" goes back to 0 (uppers are their own run).
- [ ] **Overlap warning (1.4):** set "From left" to 0 and add another base. You're asked "This overlaps B36…" and can cancel.
- [ ] **Upper heights (1.5):** add a Wall cabinet without touching height. It's 30" tall with the bottom at 54". In Room Settings, set the ceiling to 108: new uppers default to 36".
- [ ] **Room Settings (1.3):** the toolbar button now says "Room Settings". Change the North and South walls from 120 to 90. The floor plan, elevation, and 3D all resize, and the B24 at 72" is outlined in red with a warning. Nothing is deleted.
- [ ] **Logged-in, same checks:** repeat 1.2–1.5 on your Gold test account. Also confirm a quote total on an existing real project matches what it was before the push.
- [ ] **New project style:** on a non-owner account (e.g., the Free test account), a new project's header shows a real style name (e.g., "WS – White Shaker"), not blank.

### 0.4 Schema groundwork (built 2026-09-24, push separately from Phase 1)
Claude tested this locally with fake data: identical drawings old vs. new (35 renders), identical save/reload, identical quote totals, old saved projects load fine. These checks confirm it with real saved data.
- [ ] **Your real projects still open:** after the push, log in to your real Gold account and open 3–4 existing projects (include an L-shaped one if you have one). Each looks exactly as before, and the quote total matches what it was.
- [ ] **Edit + reload:** change one thing on a real project (e.g., a note), wait for "Saved", reload. The change is there, and so are job costs and trim items.
- [ ] **Free account:** repeat on the Free test account (projects still there after logging out and back in).

### Code split into files (option b, built 2026-09-24)
Claude verified locally: all 37 drawings identical, identical page layout and styles in all three views (1280px), quote print + 10-page PDF export work, login screen loads, no console errors. Claude can check the first item below on the live site right after the push (no login needed).
- [x] **Declined cookies:** ✅ Claude verified live 2026-09-24. in a private window, open mycabinetplanner.com/app?demo=1, click **Decline** on the cookie banner, reload. The sample kitchen appears and the 3D view works. (Declining cookies is what broke 3D once before.)
- [ ] **Logged in:** open a real project and click through Floor Plan / Elevation / 3D / Quote / PDF export once.

### 2.1 Selection + edit popover (built 2026-09-24)
Claude tested locally in demo mode: selection syncs across all three views + side list, popover edits/duplicate/delete, Esc, empty-click clears, no console errors. Easy to check on the live demo (no login needed).
- [ ] **Select in floor plan:** click the range. It gets a teal outline with corner handles, the side panel switches to that wall with the row highlighted, and switching to Elevation and 3D shows it highlighted there too.
- [ ] **Select in elevation:** click an upper. The selection moves, and the floor plan and side list follow.
- [ ] **Click empty floor / Esc:** the selection clears.
- [ ] **Double-click → popover:** a small box opens by the pointer (Type, Width, Height, Door style, Notes, Duplicate, More…, Delete). Changing Width updates all views immediately. "More…" opens the full edit dialog.
- [ ] **Duplicate:** the copy goes right after the original if there's room, otherwise into the first gap that fits, never into a corner. If the wall is full it lands at the end with a red "doesn't fit" flag.
- [ ] **With "Dims" on:** clicking and dragging cabinets in the Elevation still lands on the right cabinet (this used to be off by about an inch-and-a-half of screen space).
- [ ] **Layer filter:** set the floor plan dropdown to "Wall Only". Clicking where an upper sits over a base now selects the upper.
- [ ] **Phone/tablet:** tap selects, double-tap opens the popover.

### 2.2 Catalog palette + drag onto walls (built 2026-09-24)
Claude tested locally with simulated drags: a full wall built by dragging only, uppers built in the elevation, click-to-add, search/categories, red rejections. **Not yet tried with a real mouse.** Please do that first (live demo, no login needed, desktop browser).
- [ ] **Real mouse drag:** in the right panel's new **Catalog** section, press on a tile (e.g. B36), drag it onto the floor plan near a wall, and let go. A teal ghost follows the wall while you drag, and the cabinet lands where the ghost was.
- [ ] **Snapping:** drop roughly next to an existing cabinet. It butts up against it with no gap. Drop near a wall end and it sits flush to the end.
- [ ] **Red = rejected:** drag over a spot that overlaps a cabinet, runs past the wall end, sits in a corner already taken by the next wall's run, or covers a door. The ghost turns red with the reason, and letting go adds nothing.
- [ ] **Elevation:** switch to Elevation and drag uppers (W30…) onto the wall shown.
- [ ] **Click a tile** (no drag): it's added at the end of the active wall's run and skips past a filled corner.
- [ ] **Search + chips:** type "B3", "sink" or "30"; tap Base / Wall / Tall / Corner / Fillers & Panels / Appliances.
- [ ] **Esc while dragging** cancels.
- [ ] **Tablet (touch):** drag a tile with your finger onto the plan.
- [ ] The old "Add Cabinet" form below the palette still works as before.

### 2.3 Move + nudge (built 2026-09-24)
Claude tested locally with simulated drags and key presses: stops flush against neighbours and wall ends, hops over into open space, arrow/Shift/Alt steps, mirrored elevation direction, typing in a field doesn't nudge, and moves save. Try it by hand on the live demo:
- [ ] **Drag into a neighbour:** drag a cabinet toward the one next to it. It stops flush (0" gap) and never overlaps. Keep dragging past it into open space and it hops over.
- [ ] **Drag to the wall end:** it stops flush at the end.
- [ ] **Arrow keys:** click a cabinet, then press ← / → (1" per press). Shift+arrow = 1/8". Option/Alt+arrow = 3". The tooltip shows the position with fractions, e.g. "96 3/8" from left".
- [ ] **Blocked nudge:** hold Option+→ toward a neighbour. It ends exactly flush, then shows "Can't move: overlaps B18" in red.
- [ ] **East/West walls in the floor plan:** use ↑ / ↓ (they run top-to-bottom on screen).
- [ ] **Elevation:** ← / → move the cabinet the way you see it, including on the South/West walls.
- [ ] **Island:** click it and use the arrows. It moves in all four directions and stays inside the room.
- [ ] Arrow keys do nothing while you're typing in a box (search, notes, etc.).

### 2.4 Live gap dimensions (built 2026-09-24)
Claude checked the numbers on the sample kitchen (e.g. the east wall's 26 1/4" open after the fridge, 1" / 2" gaps beside a moved B9) and that nothing extra prints on PDFs. Try it on the live demo:
- [ ] **Select a cabinet:** bold teal measurements appear on each side showing the exact gap to the next cabinet, wall end, door/window, or the face of the run on the next wall (e.g. `2 1/4"`). No line appears on a side that's flush.
- [ ] **Open space:** the rest of that wall shows grey dashed "open 26 1/4"" labels wherever there's room.
- [ ] **While dragging** (a placed cabinet or a palette tile), the numbers update live.
- [ ] **Dims button on,** nothing selected: every wall shows its open space (floor plan) and the elevation shows open space for both the base and upper rows.
- [ ] **Printed floor plan / PDF:** none of these live measurements appear on the printout.

### 2.5 Shortcuts + undo/redo (built 2026-09-24)
Claude tested locally: 6 different edit types (add, nudge burst, room resize, door style, delete, island move) undo back to the exact original and redo forward exactly; business records (status, activity log) are untouched by undo; a new edit clears redo; 100 steps kept. Try on the live demo (a desktop browser, since shortcuts need a keyboard):
- [ ] **↶ / ↷ buttons** next to Log. Greyed out until there's something to undo or redo.
- [ ] **⌘Z / Shift⌘Z** (Ctrl on Windows) undo and redo: adding, moving, deleting, resizing the room (Room Settings), changing door style, moving the island. A whole drag counts as one undo.
- [ ] Undo does **not** change the job status, the activity log, or quote revisions.
- [ ] **Delete / Backspace** removes the selected item. **⌘D** duplicates it (the browser's bookmark box doesn't pop up).
- [ ] **B / W / T / C / F / A** jump to that catalog category with the cursor in the search box. Type "36" right after pressing B.
- [ ] **?** or the ⌨ button shows the shortcut list.
- [ ] Shortcuts don't fire while typing in a box. ⌘Z inside a text box undoes the typing, not the design.

### 2.6 View layers + Print Plans fix (built 2026-09-24)
Claude tested locally: each of the 7 layers changes the floor plan and elevation, and turning it back on restores the drawing exactly; hidden items can't be clicked; 3D drops hidden appliances/cabinets; item numbers vanish from printed output when off; the layer choice is remembered. Also fixed: **Print Plans crashed for any project with cabinets** unless Export PDF had been clicked first (it never loaded the table add-on for its cut-list page). Now 6 pages from a cold start; Export PDF still 8 pages.
- [ ] **Layers ▾** (where the "Show: All Cabinets" dropdown used to be, and in the Elevation toolbar) lists Dimensions, Item numbers, Base & tall cabinets, Wall cabinets, Appliances, Doors & windows, Grid. Each checkbox hides or shows that part right away.
- [ ] **Item numbers are now ON by default,** so the numbered hexagon tags show on screen in both the floor plan and elevation, matching the cut list. (Before, they only appeared on PDFs.) Turn them off in Layers if you prefer, and it's remembered.
- [ ] **Item numbers off → Print Plans / Export PDF:** the hexagon tags are gone from the printed drawings too.
- [ ] The **Dims** and **Item #s** buttons still work and stay in sync with the Layers checkboxes.
- [ ] Hide Wall cabinets, then click where an upper sits over a base. You get the base.
- [ ] **Print Plans (Silver/Gold, fresh page load):** click Print Plans without clicking Export PDF first. The PDF downloads, including the cut-list page. **This was broken on the live site.**

### Fillers: any size, anywhere (built 2026-09-24, before 5.2)
Dan's rules: a filler is just a filler (not base or upper). Any width, any height, any spot on the plan. Priced as the stock piece it's ripped from: ≤3" = your 3" filler price, over 3" up to 6" = your 6" price, wider = your 6" price × the number of 6" pieces. Claude tested locally: fraction entry, 1/16" precision, pricing at 1/8", 1 3/8", 3", 3 1/16", 6", 7", 13" (+ markup), the add form, popover, edit dialog, drag-to-fit, upper-run drop, and the printed quote line.
- [ ] **Add form:** Type → "Filler (any size)". Width/Height boxes accept `1 3/8`, `3/8`, `1.375`; "Bottom from floor" puts it anywhere (0 = on the floor, 54 = in the upper run).
- [ ] **Double-click a filler:** the popover has Width / Height / Bottom from floor boxes (fractions OK).
- [ ] **Drag FL3 or FL6 from the Catalog into a small gap (6" or less):** it resizes to exactly fill the gap. In the Elevation, dropping it up high puts it in the upper run.
- [ ] **Fillers can go in corners and against door/window casings** (no red). They still can't sit on top of another cabinet.
- [ ] **Quote:** a filler line reads like `Filler | 5/8"W × 34 1/2"H`. Heights on all quote lines now show as fractions (`34 1/2"` instead of `34.5"`).
- [ ] **⚠ Price sheet — ACTION:** fillers were never in the price-sheet template, so every filler has always quoted as "No price set". Profile → download a fresh price-sheet template: it now has "Filler - 3 inch stock" and "Filler - 6 inch stock" rows. Fill those in and re-upload. (Your other prices are unaffected.)
- [ ] **Edit dialog fixes:** open a cabinet with a per-cabinet door style, click Save. The style is kept (it used to be wiped, and the style list was empty). A cabinet at a fractional position (e.g. 81 3/4") keeps it after Save (it used to round down to 81).

### 5.2 Fill this gap (built 2026-09-24)
Claude tested locally: solver on 105" (offers 36+36+30 + 3" filler, the Build Plan example), 102", 144", 200", 30 1/2", 26 1/4", 13 3/4", 9", 7 1/2", 1 3/8", and a 60" sink run, every option summing exactly. Filled the sample kitchen's east base gap (B24 + 2 1/4" filler at the wall end) and upper corner gap (W12), no problems, and one undo removed the whole fill.
- [ ] **Side panel → Open space:** each open stretch on the active wall shows with its size, base or upper run, and a **Fill…** button.
- [ ] **Fill…** shows up to 3 exact options with a little scale bar (filler hatched). Change "Cabinet type" (Base, Drawer Base, Sink Base, Vanity / Wall) and the options update.
- [ ] **Use this:** everything drops in, the gap is closed exactly, and the filler sits against the wall/corner end.
- [ ] **One ⌘Z** removes the whole fill.
- [ ] A gap narrower than 9" offers a single filler of exactly that width.

### 5.7 Order List (built 2026-09-24) — Silver/Gold only
Claude tested locally as a simulated Gold account: CSV + printable list for the sample kitchen, grouping of identical items, fillers as stock pieces, hinge flags, no Forevermark names, hidden/blocked for Free.
- [ ] **Order List ▾** (floor-plan toolbar, next to Print Plans) → **Download CSV**: opens cleanly in Excel with Room, Qty, SKU (B36, W3030, SB33, FL3…), size, door style + finish code, hinge, item #s, notes. Identical pieces in a room are combined (e.g. `2× W2430`).
- [ ] **Print order list:** a clean printable sheet per room.
- [ ] **Fillers** show as the stock piece to order plus the rip size (a 7" filler = `2× FL6 — rip to 7"`).
- [ ] **Hinge side:** double-click a single-door cabinet (≤21" base/wall, ≤18" tall, blind corners, diagonal walls) and set Hinge side Left/Right. Anything unset shows **SPECIFY** in red and you get a heads-up on download. Doubles, drawers and fillers show "—".
- [ ] Appliances are not on the order list.
- [ ] Free account: the Order List button isn't shown.

### 3.1 Door styles in 3D (built 2026-09-24)
Claude checked renders of the sample kitchen in White Shaker, Espresso, Natural Wood (+ knobs), plus a test room with Raised Panel, Slab Gloss, glass uppers, tall pantries, blind corners on a normal and a mirrored wall, and a sink base. 242 meshes, under 1 ms per frame on the CPU side.
- [ ] **3D view of a White Shaker kitchen** reads as white Shaker: 5-piece doors with recessed panels, a drawer over the doors on base cabinets, 3 drawers on drawer bases, a false front on sink bases, stacked doors on talls, glass uppers where "Glass Doors" is ticked.
- [ ] **Change the Door Style** (right panel): 3D updates immediately. A per-cabinet style (double-click → Door style) shows on just that cabinet.
- [ ] **Hardware:** new "Bar pulls / Knobs on doors" buttons under Door Style. Knobs go on doors, and drawers always keep pulls.
- [ ] **Single doors:** the handle is on the side opposite the hinge you set (2.x hinge side). Doubles have handles at the center.
- [ ] **Wood finishes** (names with oak, walnut, natural wood, etc.) show grain.
- [ ] **Orbiting a full kitchen is smooth** on your laptop (tell me if it stutters).
- [ ] Does anything look off to your trade eye (proportions, drawer height, pull placement)? These are easy to tune.

### Door style "stuck" fix (2026-09-24, Dan's report)
- [ ] Pick a new door style in the right panel. The line under the project name ("Kitchen · Style: … ") now changes immediately, along with the right panel, floor plan, elevation and 3D. (Before, that header line stayed on the old style until you reopened the project.)
- [ ] If the style **still** doesn't change anywhere for you (right panel swatch, 3D colors), tell Claude exactly which part stayed on Ice White. That would be a different problem than the one fixed here.

### 3.2 Countertops, toe kicks, end panels, trim (built 2026-10-02)
Claude checked on the sample kitchen: one continuous north countertop over the DW and sink (with bowl), east runs broken at the range and trimmed cleanly into the corner, island top, recessed toe kicks, end panels on the two exposed upper ends, crown + light rail, all four materials, elevation drawing, undo, and stats (20.8 linear ft / 48.5 sq ft).
- [ ] **3D:** base runs have a 1.5" countertop with a 1" front overhang. It stops at the range, has a sink bowl, covers the dishwasher, and corners meet cleanly. Islands get a top.
- [ ] **Toe kicks** are recessed (dark, set back 3") under base cabinets, talls and floor fillers.
- [ ] **End panels** appear where a run ends in open space (not against a wall, tall cabinet, appliance or door), and the countertop overhangs them by 1".
- [ ] **Right panel → Countertop & Trim:** Quartz / Granite / Butcher block / Laminate changes the 3D top. Crown molding and Light rail checkboxes add trim to the uppers. ⌘Z undoes these.
- [ ] **Elevation + Print Plans:** the countertop band, toe kick, end panels, crown and light rail are drawn.
- [ ] **The footage line** ("≈ X linear ft · Y sq ft") under Countertop & Trim looks right for a kitchen you know. It's saved on the project for a future countertop quote line (no pricing yet).

### 3.4 Lighting + camera (built 2026-10-02)
Claude checked: the opening angle picked for L, U, galley, single-wall and an L-shaped room; walls fading correctly at every angle in a full 360° orbit (96 checks, 0 wrong); doorway at 64" eye height with no walls faded; glide lands exactly; all presets on the sample kitchen and the L room's inner walls; lighting/floor saved on the project; toolbar fits at 1280px. Fixed along the way: a floor-texture bug (blotchy wood), overexposed Studio light, blocky shadows (now 2× sharper), Face-a-wall now looks over islands.
- [ ] **Open 3D on several real projects:** it starts on a good angle every time and never behind a wall.
- [ ] **Orbit around:** whichever wall is between you and the kitchen goes see-through, and it comes back when you move past it.
- [ ] **3/4 View / Doorway / Face a wall… / Overhead** glide smoothly to their views. Doorway stands in your drawn door at eye height (or on the open side if there's no door).
- [ ] **Light:** Daylight / Warm interior / Studio. Studio is the clean white look for presentations.
- [ ] **Floor:** Plain / Wood / Tile / LVP (looks only). Your choice is remembered per project.
- [ ] **Orbiting a full kitchen stays smooth** on your laptop (shadows are now higher resolution, so tell me if it stutters).

### 3.6 3D views on the quote (built 2026-10-02) — Silver/Gold
**First: run `supabase-quote-snapshots-storage.sql` in the Supabase SQL editor** (creates the private bucket + access rules). Until then, "Add to quote" will show an error.
Claude tested locally against a stand-in for storage: capture/upload, 3-view limit, Quote-window thumbnails, printed quote + PDF, Gold versions recording their views, file cleanup, project delete, demo/Free blocked.
- [ ] **3D → 📷 Add to quote:** the button counts up (1/3, 2/3, 3/3). A 4th says to remove one first.
- [ ] **Quote window → "3D Views on This Quote":** thumbnails appear, and × removes one.
- [ ] **Print / Save PDF:** a "Your Kitchen" row of the views sits above the cabinet line items. Same for **Export PDF** (quote page).
- [ ] **Gold:** after marking a quote as sent, changing which views are on it and printing makes **Revision 2**. Reprinting without changes keeps the same version and the same views.
- [ ] **Team member (Gold):** can add and see views on the owner's projects.
- [ ] **Free / demo:** no Add-to-quote button.
- [ ] **Tip:** set Light to **Studio** before capturing for the cleanest presentation images.

### Door style picker — real fix (2026-10-02, found with Dan's live login)
Root cause: the Door Style picker was filled in once at page load, BEFORE the account was known, so every account saw the generic starter list (White Shaker / Grey Shaker / Espresso / Natural Wood) instead of its own finishes. Picking one saved a code the account doesn't have (e.g. Dan's "Daniel Muller" project = `ES`), so 3D/elevation fell back to the first finish (Ice White Shaker) and pricing couldn't find the finish ("No price set").
- [ ] After the push, **reload /app**. Door Style → Change shows **your** finishes (Gold / Platinum / Titanium groups for your account, or the company's own list for others).
- [ ] Open **"Daniel Muller"**. The Door Style box is red: "Not one of your finishes — pick one". Pick the right finish. The box turns normal, and 3D, elevation and prices follow.
- [ ] Check your other projects the same way (any red Door Style box needs a finish picked).
- [ ] **Trial companies with their own finishes** had the same problem. Worth a quick look at any test projects they made.

### Corner cabinets on two walls — Lazy Susan + Diagonal Corner Wall (2026-10-02)
What changed: a Lazy Susan or Diagonal Corner Wall placed at the end of a wall now also takes up the same width on the wall that meets it there, like the real cabinet. LS = an L, 24" deep, bifold doors in the corner. DCW = 12" sides with one angled door. Added **LS36**. Old projects' DCWs are automatically fixed to 12" sides.
Claude tested locally on a copy of the "Daniel Muller" layout (LS33 west@0, sink north@33, DCW24 west@0) plus an LS36 and DCW27 at other corners. Checked: floor plan shapes, all 4 elevations (true view: the corner 24" shaded, then this wall's door), 3D (L-shaped LS with no gap to the sink, 5-sided DCW with angled door), placing a cabinet into either leg is refused ("Hits LS33 in the corner"), the gap finder, countertop running through the corner, elevation PDF mode, and a mid-wall LS still drawing as before. No console errors.
- [ ] Open **"Daniel Muller"**: 3D has no gap between the lazy susan and the sink base; the corner upper has an angled door.
- [ ] **Floor plan:** LS is an L across both walls; DCW is the 5-sided shape. Click either leg to select it, and drag it.
- [ ] **Elevation, both walls of the corner:** the same cabinet appears on each (shaded part = the other leg, then the door). Price/quote lists it once.
- [ ] **Countertop** runs continuously around the LS corner (3D and elevation).
- [ ] **Add an LS36** in your price sheet (Profile → prices) if you sell it. Until it has a price it shows as "No price set".
- [ ] **PDF / Print Plans:** the corner elevations look right.
- Live check by Claude after push (2026-10-02, view only, "Daniel Muller"): LS33 is L-shaped in plan; north + west elevations show it on both walls; 3D has no gap at the sink, and the countertop runs around the corner; DCW24 auto-corrected to 12" with an angled door. Found + fixed (needs push): in the floor plan the corner upper was hidden under the lazy susan. All uppers now draw after all bases.

### 3.3 Appliances in 3D (built 2026-10-02)
What changed: appliances are real 3D models now, not flat boxes. Choices per appliance (double-click → popover, or More…): **Style** (fridge: French door / Side-by-side / Top freezer; hood: Auto / Chimney / Under-cabinet), **Size** (fridge heights; wall oven Single 29" / Double 51"), **Finish** (Stainless / Black stainless / White; Panel-ready on fridge, dishwasher, beverage cooler = fronts in your door style). Finish and style are looks only. Appliance prices work exactly as before.
New (Dan's choice): **Oven Cabinet** (OC 27/30/33 × 84/90/96) and **Microwave Drawer Base** (MDB 24/30) are priced cabinets; the **Wall Oven** and **Microwave Drawer** appliances go inside them and move/duplicate with them. A cooktop can now sit over a base cabinet. **Add rows for OC and MDB to your price sheet** (download a fresh template from Profile; OC is priced by width × height like Tall).
Claude tested locally: every appliance type in 3D and elevation, all finishes and fridge styles, auto hood (insert under a cabinet, chimney to the ceiling otherwise), single ↔ double oven (height from the floor follows), empty oven cabinet shows "Oven opening", moving/nudging/duplicating the cabinet carries the oven, an oven half out of its cabinet is refused ("Fit it inside the OC30"), palette click drops the oven centred into a free oven cabinet, order list SKUs (OC3084, MDB30), printed elevation mode. No console errors.
- [ ] Open a real kitchen in **3D**: fridge, range, hood, dishwasher and microwave are recognizable at normal distance.
- [ ] Double-click an appliance → change **Style / Finish / Size** → 3D and elevation update.
- [ ] Add an **Oven Cabinet**, then a **Wall Oven** (palette click or sidebar): the oven lands inside it. Drag the cabinet: the oven goes with it.
- [ ] **Hood over a range with a wall cabinet above** → slim insert. No cabinet above → chimney to the ceiling.
- [ ] **Price sheet:** after adding OC/MDB prices, the quote prices those cabinets; the oven/microwave keep their own price box.
- [ ] Orbit a full kitchen: still smooth (models add a few hundred small parts).

### 3.5 Elevation drawings an installer can work from (built 2026-10-03)
What changed:
- Every cabinet's doors and drawers in elevation now come from the same layout as the 3D (door-style panels, glass, pulls or knobs where they really are). Labels use the order-list codes (B18, SB36, W3030, WP2484).
- **Hinge marks:** dashed lines on each door meet at its hinge side. A single door with no hinge side set says **"Hinge L/R?"** (set it with double-click → Hinge side).
- **Backsplash** (Countertop & Trim panel): None / 4" in the countertop material / Full-height tile (up to the uppers, 18" where there are none, stopping at window sills). Shows in elevation and 3D. New projects start at None.
- **Dimensions** (always on printed plans; on screen with Dims):
  - bottom: every floor piece and open space, then the whole wall
  - top: the uppers/hood/talls and spaces, plus doors and windows located from the wall ends
  - left: floor → counter → bottom of uppers → top of uppers → ceiling, plus overall height
- **Windows and doors** drawn with 3-1/2" casing; windows with sash, sill and apron, labelled with size and sill height.
- **Quote:** a **#** column on cabinet and appliance lines matches the numbered tags on the drawings. Printed quote and PDF. Doesn't change revision numbering.
- Dark finishes (e.g. Espresso) now get light labels automatically.
Claude tested locally: a 15' wall with corner base, drawer base, sink, glass uppers, tall, hood, window, DW; the "Daniel Muller" layout copy in Espresso; print mode; no console errors.
- [ ] **Print Plans** on a real job: the elevation pages read like a shop drawing (sizes, hinge marks, heights on the left).
- [ ] Set **Backsplash → Full-height tile** and look at elevation + 3D.
- [ ] Doors showing **Hinge L/R?** → set the side, the mark appears.
- [ ] **Print / PDF a quote:** the # column matches the hexagon numbers on the drawings.

### Live test session on Dan's Gold account (2026-10-03, Claude, test project "ZZ Claude Test" only)
Passed live: 3.5 on "Daniel Muller" (no errors); building a kitchen by palette clicks (LS33 pushes the next wall's run to 33", wall oven drops into the oven cabinet); Print Quote (# column matches the drawing tags; declining "Mark as sent" leaves it unlocked, no history); Export PDF (8 pages) and Print Plans (6 pages) build without errors. Printing and PDFs were captured in memory, so nothing was printed or downloaded.
Found + fixed (needs push):
- **PDFs were ~12 MB** (images embedded uncompressed, since day one). Now lossless-compressed: a 6-page Print Plans went to ~0.25 MB, same sharpness.
- **Hood snapping:** dragging a hood near a range/cooktop now lines it up centred over it.
Found, not code:
- **Your account has no price sheet uploaded** (no prices at all), so every cabinet on every quote shows N/A. Upload one in Profile when you're ready.
- Empty walls still get their own blank elevation page in Print Plans. Could skip them; your call.
To do (Dan): delete "ZZ_Door_Style_Test (delete me)" (Claude isn't allowed to delete projects). "ZZ Claude Test" stays until the PDF fix is verified live, then delete it too.
- [ ] After the push: Export PDF on a real job. The file should now be well under 1 MB.
- Live re-check after push (2026-10-03): quote PDF 229 KB (8 pages), Print Plans 206 KB (6 pages), down from ~12 MB; hood snaps over the range. "ZZ Claude Test" kept as the reusable test kitchen (Dan's account = test environment).

### 5.1 Design Check (built 2026-10-03) — Silver (demo shows it in full; Free sees the count + upgrade)
New **Design Check** section in the right panel (under Countertop & Trim) with a badge (✓ or a count). Each line is a problem (red), warning (amber) or tip (blue); click one to select the piece and flash its area on the floor plan (click again to step through the pieces involved). Marks on the plan can be turned off: Layers ▸ Design check marks. All numbers are in one place (DESIGN_RULES in js/designcheck.js) so they can be tuned.
Rules (NKBA-style, measured countertop edge to countertop edge):
- Aisles between facing runs or a run and an island: under 36" problem, under 42" warning, under 48" tip (two cooks)
- Dishwasher (26"), range (22") or wall-oven (22") door hits the opposite run/island when open
- Landing space: range/cooktop 12" one side + 15" other; sink 24" one side (18" other = tip); fridge 15" beside it or an island within 48"
- Uppers less than 18" above the countertop; hood less than 24" above the range/cooktop
- Inside corners: doors/drawers on both runs with no filler (blind corners: "no pull clearance")
- Pieces that overlap, run past the wall, hit a corner, or block a door/window (and anything taller than the ceiling)
- Tip: single doors with no hinge side set
Not yet (needs Phase 4 data): seating overhang at islands.
The demo **Sample Kitchen** was corrected so it passes (3" filler at the blind corner, island moved for 42" aisles, hinge sides set). This only affects new demo visitors.
Claude tested locally: sample passes (0 problems/warnings); a deliberately bad layout lists every rule; L-shaped room; click-to-locate; Free-tier teaser; no console errors.
- [ ] Open your real jobs: does the list make sense? Anything it flags that a pro would call fine? (Tell Claude and the numbers get tuned.)
- [ ] Click a few lines: the right piece gets selected and its area flashes on the plan.

### 7.1 Wall offset (bump-out) + "Case in this fridge" (built 2026-10-04)
- Double-click any cabinet → **Wall offset** (inches, fractions OK): the box moves out from the wall at its normal depth. Plan, 3D, doors, countertop, crown, placement and Design Check all follow. The elevation notes "out 12" from wall".
- The gap behind is **cased in with filler** on each side a neighbour doesn't already hide (fridge panels, a tall, an equally bumped neighbour). Drawn in plan (grey strips) and 3D (cabinet finish), and added to the **quote and order list** as filler stock on its own line ("Bump-out casing for W3615", e.g. 12" deep = 2× FL6).
- Double-click a **refrigerator** → **Case in this fridge**: fridge end panels on each open side (if there's 3/4" of room) and any upper above it brought out flush with the 24" run. The toast says what it did, and if a side had no room.
- Not included: a bottom panel under a bumped-out upper (only the sides are cased). Corner units (lazy susan, diagonal corner wall) always stay against the wall.
Claude tested locally: fridge case-in (panel + W3615 out 12"), casing counted only on the open side, order list "2× FL6 … (bump-out casing)", 3D casing, Design Check clean, no console errors.
- [ ] On a real job: double-click the upper over the fridge → Wall offset 12 → check plan, 3D, elevation note, and the quote line.
- [ ] Double-click the fridge → Case in this fridge.
- 7.1 live check (2026-10-04, "ZZ Claude Test"): W36 over the fridge, Case in this fridge → panel on one side (other side is the oven cabinet's corner, reported as no room), W36 out 12"; printed quote shows "Wall (out 12" from wall)", the panel, and "Filler — bump-out casing … for W36". No quote history created.

### 7.2 Hardware & accessories on the quote (built 2026-10-04)
**First: run `supabase-quote-settings.sql` in the Supabase SQL editor** (adds the quote_settings column for the slides setting). Until then Profile still saves everything else; the slides box just won't stick.
- **Quote window → Hardware & Accessories:** counted from the plan. Pulls/knobs per door and drawer (from the same front layout as 3D/elevations; corner units = 1; false fronts and panels = 0), trash pull-out kits, and drawer slides (only if Profile says slides don't come with your cabinets). Counted quantity shows in grey; type to change it. Type the **each** price, untick a line to leave it off. **＋ Add Accessory** for roll-out trays, spice pull-outs, LED, soft-close upgrades, etc. (preset list, or type your own).
- **Door Style panel → hardware:** Bar pulls / Knobs on doors (pulls on drawers) / **All knobs**. Drives the 3D, elevations and the counts.
- **Trash pull-out:** double-click a Base cabinet → Trash pull-out: Single / Trash + recycle. It becomes a top drawer over one tall pull-out (3D, elevation note "trash + recycle"), and its kit is counted. Its slides aren't counted separately.
- Printed quote and PDF get a "Hardware & Accessories" section and total line; the order list gets a "Hardware & accessories" section; Gold revisions notice hardware changes.
- **Pricing fix found along the way:** the PDF export and the Quote window's summary left **appliance prices** out of the total, while the printed quote included them. All three now use one shared total, and the PDF lists appliance prices.
Claude tested locally: counts on a known layout (9 doors / 7 drawers; 16 pulls, 7+9 split, or 16 knobs; 6 slide pairs with slides off, since the trash front's slides come with its kit), totals with an $899 dishwasher, order list section, elevation look, Quote window rows. No console errors. (Printing is blocked in demo, so the printed quote/PDF get checked live after the push.)
- [ ] Profile → untick "Drawer slides come with our cabinets" → Quote window shows a slides line.
- [ ] Set a base to Trash + recycle → see it in 3D/elevation and as a kit line on the quote.
- 7.2 live check (2026-10-04, "ZZ Claude Test"): quote_settings column exists; trash + recycle on a B24, knobs on doors; $231 of hardware matched on the Quote window, printed quote, PDF and order list. No quote history created.

### 7.3 Floating shelves (built 2026-10-04)
Double-click a floating shelf: **Length** (any, fractions OK, 6–240"), **Depth** 8/10/12/14", **Thickness** 1½–3", **Shelves** 1–6 with **Spacing** (bottom to bottom), **Bottom from floor**, **Finish** (natural wood, walnut, match the cabinets, white, black). Works on any wall in any room. Price stays on the quote line (custom work), and the quote line reads e.g. "Floating Shelf ×4, 10" deep, walnut". A stack can't overlap uppers (placement rules use the whole stack).
Claude tested locally: 4-shelf walnut stack + single shelf in elevation/3D/plan, popover fields, overlap rule. No console errors.
- [ ] Add a floating shelf, make it 3 shelves at 12" spacing, change finish → check elevation, 3D and the quote line.
- 7.3 live check (2026-10-04, "ZZ Claude Test"): 3-shelf walnut stack, quote line "Floating Shelf ×3, 10" deep, walnut — $300". No quote history created.

### 7.4a Bathrooms (built 2026-10-04)
- **Room types:** Add Room has a **Room Type** (Kitchen, Bathroom, Hallway, Living room, Laundry, Other); a new project's type sets its first room. Older rooms are typed from their name ("Bathroom", "Powder", "Vanity"… → bath).
- **Start with a bathroom layout** (ticked by default for bathrooms): sized to the room. A tub across the end wall (or a 48" shower if it doesn't fit), a toilet with code clearance, a cabinet over the toilet, a vanity as wide as fits (double sink at 60"+), mirror(s), sconces, and a linen tower if there's room. All ordinary items you can move, resize or delete.
- **Catalog → Bath** (opens by itself in a bathroom): Vanity (now up to 72"), **Linen Tower** (priced like Tall, 84/90/96 — add to your price sheet), Toilet, Bathtub, Shower (depth 32–48"), Mirror, Medicine Cabinet, Wall Sconce, Floating Shelf. Also in the sidebar Add forms.
- **Double vanity:** double-click a vanity 48"+ → Sinks: Single / Double. Doors | drawer bank | doors, two bowls in the top.
- **Fixtures** (toilet, tub, shower, mirror, medicine cabinet, sconce) are placed for layout/looks. They go on the quote **only if you give them a price** (double-click → More… → Price).
- **Design Check for bathrooms:** toilet 15" from its centre to anything beside it, 21" clear in front (30" recommended = tip). Kitchen aisle rules no longer apply to bathrooms.
- **3D fix found along the way:** the north and east walls stood 3½" INSIDE the room in 3D (south/west were correct), hiding anything shallow on them (mirrors, sconces, medicine cabinets) and burying the back of every cabinet on those walls. All walls now stand outside the room, rectangle and L-shaped.
Claude tested locally: starter layouts for 8'×5', 10'×8', 12'×9', 9'×5'6" rooms (no placement problems, Design Check clean), plan symbols (toilet, tub, shower X), elevation, 3D, quote rule (unpriced fixtures off, priced mirror on), kitchen sample still renders. All 30 scripts compile; no runtime errors.
- [ ] New project → type Bathroom → keep "Start with a bathroom layout" → look at plan, elevation, 3D.
- [ ] Add Room → Bathroom on an existing job; try a double vanity.
- [ ] Your kitchens in 3D: cabinets on the north/east walls now sit right against the wall (check nothing looks off).
- 7.4a live check (2026-10-04, "ZZ Claude Test" → Add Room "Hall Bath" 9'×5'6"): tub 66, toilet, V36, mirror, sconce; Design Check clean; 3D right. Fixed after: the catalog now switches to the room's tab when a room is added or switched to.

### 7.4b Living room + Hallway/mudroom (built 2026-10-04)
- **Add Room → Living room** ("Start with an entertainment center"): media base centred on the north wall (up to 72"), open bookcases each side when the wall is 9'+ (24") or 12'6"+ (30"), and a TV sized to the base (75" set on a 72" base).
- **Add Room → Hallway** ("Start with a mudroom locker wall"): up to four 18" lockers, centred.
- New priced cabinets (add to your price sheet; fresh template from Profile): **Media Base** (24–72" wide, 24/30" tall, 18" deep), **Open Bookcase** (18–36" × 84/90/96, 12" deep, open shelves), **Locker / Mudroom Unit** (15/18/24 × 84/90/96: shoe cubby, bench seat, open coat area with hooks, door over), **Bench Seat Base** (24–48", drawers under the seat).
- **TV** (wall-mounted) in 50/55/65/75/85" sizes; placement/looks only unless priced.
- Catalog tabs **Living** and **Hall** open by themselves in those rooms. The "Counter Height 36"" guide only shows in kitchens/laundry now.
- Hardware counts: open shelving has no hardware; locker doors and bench drawers are counted.
Claude tested locally: living rooms 14'/10'/8' and halls 6'8"/5' (no placement problems, Design Check clean), elevation, 3D, hardware counts. All scripts compile; no errors.
- [ ] Add a Living room and a Hallway to a job with the starter option on; check plan, elevation, 3D, quote.
- 7.4b live check (2026-10-04, "ZZ Claude Test" → Add Room "Family Room" 14'×12', living): BC30 ×2, MB72, 75" TV; Living tab opened; Design Check clean; no errors.

### 7.5 Kitchen extras (built 2026-10-04) — looks only, never on the quote
- **Catalog → Extras:** Dining Table (60/72/84"), Round Table (42/48/54"), Dining Chair, Counter Stool, and countertop appliances (Coffee Maker, Stand Mixer, Toaster, Countertop Microwave).
- Tables/chairs/stools are free-standing like an island: click a tile (lands mid-room) or drag it onto the floor plan, then drag it anywhere. Double-click: size (or turned), which way it faces, **＋ 4 chairs** on tables, duplicate, delete.
- **Island → double-click → Counter stools:** adds stools along any side, one every 24", facing the island.
- Countertop appliances land on the first open stretch of countertop (or drag one onto a counter).
- Shown in plan and 3D (not elevations). Nothing here is quoted or ordered, even if a price is typed.
Claude tested locally: island stools, round table + chairs, all four countertop appliances placed on the counter, 3D, popover/duplicate/delete, quote total unaffected. All scripts compile; no errors.
- [ ] On a kitchen with an island: add stools, a table with chairs and a coffee maker; look in 3D.

### 5.8 AI supplier price-list import (built 2026-10-05) — Silver + Gold
**Setup before it works live (Dan):**
1. Run `supabase-price-import.sql` in the Supabase SQL Editor (adds `supplier_skus` + the `price_import_log` table).
2. Create an Anthropic API key (console.anthropic.com → API Keys; add a payment method and set a monthly spend limit, e.g. $20).
3. Netlify → Site configuration → Environment variables → add `ANTHROPIC_API_KEY` (mark it secret). Then push / redeploy.
**What it does:** Profile → My Pricing → **✨ Import Supplier Price List**. Pick the file (Excel/CSV, as the supplier sent it), name the supplier, set the list-price multiplier (1 = the list is your cost; 0.42 = you pay 42% of list) → the AI finds the columns → you connect each price column (or each finish in a "finish" column) to one or more finishes (existing, or new ones tagged with that supplier) → the AI reads each item code → review: **Needs a look / Matched / Skipped** → Save shows new / changed / unchanged counts and the biggest changes before anything is written.
- Prices are read straight from the file in the browser; the AI never supplies a number.
- Sizes the planner doesn't have (e.g. a B39) go to "Needs a look"; variants (full-height door, left/right, 24" deep) are skipped when the plain item exists; the same code listed twice at different prices shows both and you pick.
- Multiple suppliers: each import only touches the finishes it prices. New finishes show grouped under the supplier name in the planner's style picker. Finish names auto-match only within the same supplier.
- Owner accounts (Dan, sister): imported finishes are added **after** the built-in catalog, never replacing it.
- Supplier item codes are saved and used on the **Order List** for that size + finish (falls back to our generic code).
- Old template upload: a non-template file now offers to open the AI import instead of being rejected.
- Company Settings → Door Styles / Finishes has a new **Supplier** box on each finish.
- Limits: 10 imports per account per day, Silver/Gold only, account owner only. Dan sees the AI cost of each import at the bottom of the review screen.
Claude tested locally with a made-up "Acme" list and a simulated AI (no API key yet): wide layout with title rows, section headings, "$210.00"/"N/A" cells, a duplicate code at two prices, variant codes, an off-size B39, moulding/unknown items, price group feeding two finishes, 0.5 multiplier, long layout (finish column) on an owner account, save contents, quote prices and order-list codes in the planner. All scripts compile; no errors.
- [ ] After setup: import a real supplier list on the Gold test account; spot-check 10 prices against the file; run a quote.
- [ ] Silver account: button works; Free account: button greyed out.

### 24" wall cabinet height (added 2026-10-05)
- Wall cabinets now come in **24" high** (e.g. W3624 over a fridge). Price sheet template has the new rows — re-download it if you price by template.
Claude tested locally: W3624 prices by width × height, order code W3624, plan/elevation/3D draw with no errors.
- [ ] Add a 36×24 wall cabinet over a fridge; check elevation + quote.
- 5.8 live check (2026-10-05, Claude on Dan's Gold account, stopped before Save): made-up "Acme Test" list (48 lines, cover sheet, title rows, section headings, Group A/B/C list prices, × 0.45). Real AI: layout read correctly in 4s (noted list prices); 39 items matched in ~9s, 3 calls, ≈ $0.016. 31 matched, 2 needs a look (VDB15 — no 15" vanity in planner; fridge end panel flagged unsure), 6 skipped (24"-deep fridge wall + full-height-door variants, wall blind corner, crown, toe kick, roll-out tray). Prices checked exact (B15 A $186 × 0.45 = $83.70). Account unchanged afterwards; no errors.

### 5.8b step 1 — any spreadsheet layout + questions pop-up (built 2026-10-05)
**Setup:** run `supabase-price-import-2.sql` (adds `price_import_state` for open questions), then push.
- Reads every sheet you tick; finds side-by-side item/price tables (HCI has three per page), finish-group title rows ("WHITE SHAKER", "BLUE, HUNTER GREEN & ARCTIC SHAKER", "Pricing Gold"), price-column labels ("Gold", "PR, PS"), finish columns, or the sheet name as the group. Layout is editable under "How the file is laid out".
- Finish groups → finishes: exact name; tier ("Pricing Gold" → every Gold finish); codes ("PR, PS"); or split "Blue, Hunter Green & Arctic Shaker" into three new finishes. When two groups price the same finish, the more specific one wins (PR, PS over Gold).
- $5 rule: same code listed twice within $5 → higher price, no question; over $5 → question.
- **Questions pop-up** after matching, one at a time, each with Suggested fix / Manual fix / Skip for now: new finish that looks like an existing one ("Gray" vs "Grey"), size/type the planner doesn't have, AI unsure, two prices > $5 apart (suggests the price that fits between the neighbouring sizes, else the higher), two codes for the same cabinet, wider cabinet cheaper than a narrower one by > $5 (per finish group), two equally specific groups disagreeing by > $5.
- Skip for now → saved as an **open question**; My Pricing shows a yellow "Open price questions" bar → answer later (set type/size, edit prices, Save / Leave it out / Skip).
- PDFs: not yet (next step) — the importer says so.
Claude tested locally (simulated AI): HCI-style workbook (3 tables, 3 finish groups, Gray→Grey question, OC duplicate within $5 auto-resolved, DB18 duplicate > $5, W3042 out of order in all groups, B39 skipped → open question → left out from My Pricing), Matrix-style workbook on an owner account (tier → Gold finishes, PR/PS precedence, conflicting groups question). All scripts compile; no errors.
- [ ] After setup + push: Claude re-runs the live check with the real AI.
- 5.8b step 1 live check (2026-10-05, Claude on Dan's account, real AI, stopped before Save — account unchanged): HCI-style workbook from Dan's screenshots. Found a real-AI bug: it listed each table once per finish group and labelled price columns with the group name → cross-wired groups. FIXED (uncommitted): tables with the same columns are merged and group-name labels dropped (browser), and the AI is told to list each table once (server). Re-run with the fix: 3 tables, 2 groups, 30 matched, 11 questions, ≈ $0.02.
- Follow-ups from that run (uncommitted): AI now knows BLS = lazy susan, FSB/apron = farmhouse sink variant, 2DB/4DB = drawer-base variants (3-drawer standard), VSB/VDB/VSD vanity patterns, WDCG = glass (skip). **Diagonal corner walls now priced width × height** (30/36/42); an older width-only price still applies as a fallback; price-sheet template has the new rows.
- 5.8b live check after push (2026-10-05, Claude, real AI, stopped before Save; account unchanged): duplicate-table fix confirmed (3 tables, 2 clean groups); BLS36 → lazy susan, FSB36 farmhouse / 2DB24 2-drawer as variants, WDC 30/36 high priced separately. AI marked plain W3624 "24 deep" (caught by the questions) → depth rule made explicit in the prompt (uncommitted).

### 5.8b step 2 — PDFs and photos (built 2026-10-05) — no SQL needed
- Netlify's normal function limit is 60s (not 10s as first assumed) and 6 MB per request, so each page is one normal call — no background jobs.
- Accepts **PDF** (text or scanned) and **photos/screenshots** (pick all pages at once).
- PDF text pages → grid → read exactly like a spreadsheet. Scanned pages → quick AI pass on a small copy finds price pages + the finish group each is for (a section cover like "Pricing Gold" carries on to the next pages); page picker with thumbnails, tick/untick, editable finish group per page, cost estimate.
- Each scanned price page is read **twice** (Sonnet 5; falls back to Haiku if a read times out); if they disagree a **third** read; 2-of-3 within $5 wins (higher of them); otherwise a **"reads don't agree"** question (suggested: higher reading; manual: type the price; link opens the page image; or skip for now).
- New-finish names from groups: "Pricing Gold" → "Gold"; "PR, PS" → PR + PS; door-style word shared ("Blue, Hunter Green & Arctic Shaker" → three Shakers).
Claude tested locally with Dan's real Matrix PDF (85 pages; loaded in ~35s; quick pass picked exactly Gold 15–22 / Platinum 25–32 / Titanium 35–42 + 9 text pages incl. glass-door pricing p52) and simulated reads (2-of-3 agreement, missing line → question), and with two HCI screenshots. No real AI page reads yet.
- [ ] After push: live run on the Matrix PDF + HCI pictures with the real AI (stop before save), then decide whether to save to Dan's account.

### 5.8b fixes after Dan's real Matrix run (2026-10-05) — no SQL
Dan's run (not saved): prices accurate (page 15: 26/26 exact) but 188 questions, junk finish groups ("136", "30\" Wall", "Forevermark", "Fillers and Moldings"), pages 17/37/38/41 empty, and Save did nothing (browser pop-ups are blocked in Claude's browser pane).
- **Labels:** the page read no longer picks a finish group per line — the page's group is used (editable on the page picker). Column labels that are size headings are dropped; a number in the label column throws that line away (another read covers it). "PR,PS" / "PR, PS" treated the same.
- **Page groups:** the quick page pass now says whether a heading is a finish/tier, a product category or a brand; only finishes/tiers count, a running tier is only replaced by another tier-like heading, and a section cover like "Pricing Glass Doors" ends the tier. Text pages in a PDF take the tier of the pages around them.
- **Empty pages:** a page with no lines read is treated as failed and listed on the Finishes step (go back to re-read). The server accepts tab- or |-separated lines and returns a sample when it can't parse.
- **Cross-tier:** a finish priced by two different groups (e.g. Titanium and "Titanium Plus · AE/AA/AH") is a question, never a silent pick. Codes like "AE/AA/AH" match existing finishes one by one.
- **No pop-ups:** Save and "close without saving" use the app's own screens.
- **Far fewer questions:** sizes the planner doesn't have are left out without asking (listed under Skipped); sizes the AI missed are filled from the code (OC3384B → 33×84; fillers/fridge panel fixed); look-alike codes for one planner cabinet are auto-picked (review shows "Picked over …", Edit to change); questions are **grouped** — one screen per kind, one per page for disagreeing reads (lines + page image), pre-filled with the suggestion → usually one click "Use these"; each line can be changed or skipped. New issues caused by an answer join the list immediately.
Claude tested locally (simulated AI): Matrix PDF page groups (Platinum kept through "Forevermark"), label cleaning, AE/AA/AH matching + cross-tier question, HCI workbook → 3 screens, HCI screenshot → 1 read screen, Save → in-app confirm. All scripts compile.
- [ ] After push: Dan re-runs the Matrix PDF (~$3–4 AI) and reports the number of question screens.
- Dan re-ran the Matrix PDF after the fixes (2026-10-05): uploaded well; grouped questions much easier. Sam (sister) testing Matrix on her account tonight.

### 5.8c Cost vs MSRP price lists (built 2026-10-05) — no SQL (uses quote_settings)
- Import step 1 now asks **How is this list priced?** (must pick one):
  - **My cost** → quotes add your markup (as before).
  - **MSRP / retail** → "I advertise at MSRP __ %" (0 = MSRP, −10 = 10% under, 15 = over). MSRP is stored as listed; quotes show MSRP × (1 + %) for those finishes and the quote's Additional Markup is **not** added on top.
  - **List price, and I pay a set % of it** (dealer multiplier, e.g. 0.42) → stored as cost; quotes add your markup.
- Saved per finish in `company_profiles.quote_settings.priceBasis` ({kind:'msrp', adj, supplier}). Save screen says how quotes will price, and warns if a finish already has prices on the other basis (all its prices switch).
- **Profile → My Pricing → MSRP Pricing:** change the % per supplier any time (no re-import).
- Planner: Pricing panel shows a note under Additional Markup when any finish is MSRP-priced.
Claude tested locally: must-pick basis, MSRP −10% import (confirm text, cost→MSRP warning, quote_settings keeps slidesIncluded), My Pricing % change to +5, planner prices (MSRP $220 at −10% → $198 with 20% markup ignored; cost $100 → $120). All scripts compile; no errors.
- [ ] After push: import a small MSRP list, set −10%, check a quote line.

### Markup moved to the Quote window (2026-10-05, Dan) — no SQL
- The **Additional Markup %** box is gone from the sidebar. The markup is now set at the bottom of the **Quote window** (Quote Summary): Cabinets (at your price) → **Markup [ % ] $amount** → Total.
- Saved **per project** (`p.markupPct`). Before, the sidebar box reset to 0 on every reload, so a re-printed quote could come out different.
- Cabinets only (Dan). Finishes priced from MSRP use their MSRP % instead (the Quote window says so when the project uses one).
- Customer's printed quote / PDF: markup stays **built into the cabinet prices** — no "markup" line (Dan).
- Changing the markup changes the total, so it counts as a new quote revision (as before).
Claude tested locally: demo kitchen at $100/cabinet, 25% → Quote window $1,700 + $425 = $2,125; printed quote B24 $125, total $2,125, no "markup" text; saved on the project; sidebar box gone.
- [ ] After push: open a priced job's Quote window, set a markup, close/reopen the planner — it should still be there.

### 6.1 Homeowner mode — design link (built 2026-10-05) — Gold
**Setup:** run `supabase-homeowner-mode.sql`, then push.
- **Profile → Company Settings → Homeowner Design Link** (Gold): tick "Turn on", pick the link name, Save → copy the link or the "Design your kitchen" button code for your website. Saving also publishes your finish names and colors (never prices) — save again after changing finishes.
- **The link** (`/app?pro=<name>`): your logo and name, a simple "Start your design" (type + room size), the catalog, door styles = your finishes, Floor Plan / Elevation / 3D. No prices, quote, order list, job status, design check or account buttons. Designs stay in the homeowner's browser.
- **Send my design to …** (sidebar, header, phone bottom bar): name, email, ZIP required → lands in **your** Leads tab ("From your design link") with the whole design. Not emailed to the platform admin.
- **Leads tab → Open design**: creates a project (status Lead, homeowner's name/phone, email + ZIP + note in Notes) and opens it; the lead then shows "Open project".
- Safety: the link only works while you're Gold and it's on; leads can only go to such companies; spam trap field; 30 leads/company/hour and 3/email/10 min limits; text from homeowners is stripped of HTML.
- Also fixed: the "Connect with a Pro" plan summary always said "0 cabinets".
Claude tested locally: closed link page, branded start, homeowner's own designs (not the demo kitchen), send with design + company + summary, lead → project import (HTML stripped, lead linked), Company Settings save (slug from name, finishes, link + button code). All scripts compile.
- [ ] After setup: turn on the link on a Gold account, open it in a private window, design + send, then Open design from Leads.
- Found during this session: Dan's saved Matrix import has junk finishes "30\" Wall" / "36\" Wall" / "42\" Wall" (from text-page column headings — now filtered) and "Titanium Plus", and is missing base/sink/drawer/tall prices. → revisit the importer tomorrow (Dan) after Sam's test.

### Leads: accept into the planner + new-lead alerts (2026-10-05, Dan's report) — no SQL (uses 6.1's columns)
Dan's report: a demo "Connect with a Pro" lead emailed only the size, and couldn't be opened as a project.
- Every lead now carries the **whole design** when the sender had one open (demo or design link).
- The **email** (network leads) now includes a **design description** (room size, every cabinet per wall, island, finish) and an **Accept lead** link → `/app?lead=<id>` (sign in if asked) → it becomes a project.
- **Accept** works for any lead: with a design → that design; without → the homeowner's details + a placeholder 10'×8' Kitchen (notes say so). Accepting twice just opens the same project.
- **Planner sidebar: "🔔 New leads (n)"** — appears when there are leads not accepted and not marked handled; opens an inbox with **Accept → open as project** and **Mark handled**. Re-checks every 5 minutes and when you come back to the tab; pops a toast when a new one arrives. (The admin sees unassigned network leads + their own.)
- **Profile → Leads**: "Accept → planner" on every lead you can act on; the Leads menu item shows the new-lead count.
- Fixed: summary said "12' × 0' room" for L-shaped rooms.
Claude tested locally: demo send (design attached, email fields include details + accept link), alert on Dan's real account (read-only: 2 new leads — Dan's Oct 5 test and an old Sep 11 test), inbox view, Accept on a stand-in lead without a design (project + notes + lead linked; database stubbed — nothing written to Dan's account; project list verified unchanged).
- [ ] After push: send a demo lead with a kitchen open → check the email has the design text + Accept link → click it → project opens. Then "Mark handled" or delete the two old test leads.

### 5.6 Customer share link (built 2026-10-05) — Gold
**Setup:** run `supabase-share-links.sql`, then push.
- In a project: **Share** (top bar, computer/tablet) or **Quote → Share with customer** (works on phones too) → choose what they see (design only / + quote total / + itemized quote) and how long the link works (7/30/90 days or no expiry) → **Create link** → Copy link / Preview.
- Prices can't be shared while any cabinet has no price (the total would leave it out) — the window says how many.
- The customer's link: your logo/name/phone bar, 3D / Floor Plan / Elevation, **View quote** (if shared), **Approve this design** (types their name; clearly says it's not a contract). Nothing can be moved, edited or saved.
- After approval: their bar shows "✓ Approved by …"; your project's activity log gets "Design approved by …"; the planner's 🔔 alert shows it ("Open project" / "Got it").
- **Update link**: same link, fresh copy after you change the design. If they'd already approved and the design/price changed, you're warned first and they're asked to approve again. **Turn off link**: stops working immediately. The Share window shows views and last opened.
Claude tested locally (stand-ins for the database; nothing written to Dan's account): customer view (bar, 3D, itemized quote $2,040 = 17 × $100 + 20%), view-only (drag/double-click/Delete change nothing), approve flow, Share window (create, unpriced block, approved → update asks first → approval cleared). All scripts compile.
- [ ] After setup: price a test project fully, share it with the itemized quote, open the link on your phone, approve, and check the alert + activity log.
- Note: Dan's "ZZ Claude Test" project's finish is "4W" (a junk Matrix-import finish) — fix during the finishes cleanup.
- 5.6 live check (2026-10-05, Claude on Dan's account, "ZZ Claude Test" only): created a real design-only link (prices correctly blocked — 9 unpriced cabinets), opened it as the customer (bar, 3D, both rooms, no quote button), approved as "Claude Test (delete me)" → thank-you, bar + phone tab "Approved"; planner alert "New 3" (2 leads + approval) + toast; activity log line in database and planner; Share window showed 1 view + approval; Got it cleared it; Turn off link → customer page "This link isn't active". Fixed after: room tab "×" hidden and room delete blocked on share links (uncommitted). Prices views not tested live (needs a fully priced project — Dan's price list is his to change).

### 5.5 Pro export package (built 2026-10-06) — Silver+ — no SQL, push only
**Export PDF** (top bar) now opens a small window: page size **Letter or Tabloid (11×17)**, which quote this is, and a warning if any cabinet has no price. **Create PDF** makes one file:
- **Cover:** your logo, name, address/phone; "<Project type> Design"; quote number (or **Draft**); customer, address, date, door style, rooms, total; a contents list with page numbers.
- **Every room** (not just the open one): floor plan + each wall elevation. Blank walls (nothing on them) are skipped.
- **3D views** page (the ones added to the quote), cut list, **itemized quote** (all rooms, appliances, hardware, job costs, trim). Totals come from the same place as the Quote window, so they match exactly. Markup is built into cabinet prices.
- Your profile **terms** (only if you set some), then signature lines. "Page X of Y" and a footer on every page.
- Quote number: only a quote you marked as sent, and that hasn't changed since, gets its number (with revision). Anything else says **Draft**, so the file never claims a version the customer didn't get. Exporting doesn't lock or version the quote.
Claude tested locally (demo, 2 rooms, stand-in company info): Letter = 14 pages, Tabloid = 11, all pages drawn, rooms restored after export.
- [ ] After push: on a real priced project with 3D views added to the quote → Export PDF (Letter) → check the cover, every room, the 3D page and that the total matches the Quote window. Then try Tabloid.

### Email alerts to companies (built 2026-10-06) — needs Resend setup + SQL + push
**What:** the company gets an email when (1) a homeowner sends a design from its design link, (2) the admin assigns it a network lead, (3) a customer approves a shared design. Network leads with no company still go to the admin through the Netlify form email (unchanged).
- Lead email: name, email, phone, ZIP, design summary, message, floor-plan picture attached, **Accept lead → open in the planner** button; replying goes straight to the homeowner.
- Approval email: project, who approved, date, quote version, **Open the project** button. Says it's a design approval, not a contract.
- Sent to the email on Company Settings (or the login email if blank). **Company Settings → "Email alerts"** checkbox turns them off.
- Each lead (per company) and each approval is emailed once.
**Setup (Dan):** Resend account → verify mycabinetplanner.com (DNS records) → API key → Netlify env var `RESEND_API_KEY` → run `supabase-email-alerts.sql` → push.
Claude tested locally (function run in the browser with a stand-in database and email service): lead email (fields, reply-to, attachment, HTML escaping), approval email, repeat calls send nothing, bad id rejected, alerts off respected. Profile page loads with the new checkbox.
- [ ] After setup: send a lead from your homeowner design link (private window) → email arrives with the Accept button + floor plan. Approve a share link on ZZ Claude Test → approval email arrives. Untick Email alerts → no email.
- If nothing arrives: Supabase SQL `select status_code, content, created from net._http_response order by created desc limit 5;` and Netlify → Functions → notify logs.
- Live check 2026-10-06 (Claude on Dan's account): Resend key working after redeploy. Approval on a ZZ Claude Test design-only link (approved as "Claude Test (delete me)", link then turned off) → stamped as emailed 0.6s later. Test lead "TEST - Claude (delete me)" assigned to Dan's company → stamped as emailed, then marked handled. Waiting on Dan to confirm both emails arrived at dmstrtg@gmail.com (the stamp is set just before sending, so only the inbox / Resend → Emails proves delivery).

### Feature tips (built 2026-10-07) — no SQL, push only
Replaces the old 6-card tour (out of date) with tips that point at the real buttons: the page dims, the button is outlined, a bubble explains it. Back / Next / Skip, Esc to close, "Don't show tips automatically", Help & FAQ.
- **When:** the first time each screen is used — Getting started (no projects), Designing (planner), Quoting & ordering (on a later visit, so new users aren't handed 12 at once), Elevation, 3D, Quote window, and each Profile tab (Overview, Projects, Calendar, Company Settings, My Pricing, Team, Leads). Homeowners on a design link get 4 tips; customers on a share link get 2.
- **Tips button** (planner header, and next to the Profile title) replays the tips for the screen you're on.
- **Remembered per account** (saved to the login, so no repeats on another device); demo/homeowner/customer: per browser. Each tip is remembered on its own: a tip whose button isn't on screen (phone, demo) stays unseen and shows later where it is.
- Features the plan doesn't include still get their tip with a "Silver feature"/"Gold feature" tag.
- **Help & FAQ rewritten** — the old one described the old add-cabinet form, a "Show" dropdown that no longer exists, and said cabinet prices come from "a base price formula" (wrong: only from your own price sheet).
- Profile menu item "Files" renamed **My Pricing** (matches the page title and the tips).
Claude tested locally (demo at 1280×800 and phone width, profile page with the sign-in skipped): every tip finds its button, no bubble covers its button or leaves the screen, demo correctly skips the hidden pricing buttons, seen tips stay seen after reload, no console errors.
- [ ] After push: on your account the new tips show once (Designing first). Click through; then Tips button replays. Check a tip on your phone. Open Profile → each tab once.
- [ ] Later: a brand-new test account sees Getting started → Designing.

### New-user check-in, round 1 (2026-10-07) — no SQL, push only
Fixed (tested locally with a simulated brand-new Gold account — stand-in database, nothing written):
- **Demo Sample Kitchen no longer copied into new accounts.** Someone who tried the demo and then signed up got "Sample Kitchen" in their real account (and a failed cloud upload once upgraded). Their own demo designs still come along.
- **No more $0.00 lines on quotes.** New projects start with blank Labor / Demo / Incidentals rows; untouched, they printed as $0.00 on the quote, the PDF and the share link. Now only lines with an amount print (Quote window still shows the rows to fill in).
- **Hand-set plans (trial companies, owner accounts) show "Complimentary"** instead of "$99/mo" + a Cancel button and a billing portal that answered "No billing account found".
- **Unused formula prices removed** from the cabinet catalog (e.g. Base = width × $4.20 — never used, nothing estimated any more).
- **Internal files no longer public:** docs/, the SQL scripts (moved to supabase/), the functions' source and README now answer "Page not found" (new 404.html, also used for any mistyped link). app-changes.txt (old CoWork instructions) and .DS_Store deleted.
- Tips/FAQ: no "starter layout" promise for kitchens (only bath, living, mudroom rooms have one).
- [ ] After push: open mycabinetplanner.com/docs/BUILD-PLAN.md and /supabase/supabase-leads-table.sql → "Page not found". A quote with blank job-cost rows prints without them.
Also in round 1 (Dan's decisions, 2026-10-07):
- **Sales tax:** saved on each project now (it used to be a box that reset itself: opening a project filled in the state's BASE rate — Colorado 2.9% vs Denver ≈ 8.8%). New: Company Settings → **Default sales tax %**; new projects start from it; each job can change it in the Quote window (next to Markup) or the side panel. Existing projects keep the rate they showed, so no total changes.
- **Glass doors:** the automatic +58% is gone. Company Settings → **Glass door upcharge %** (blank by default). Until it's set, glass wall cabinets show N/A and the Quote window says why. (Dan: set it if you quote glass — your existing glass cabinets show N/A until then.)
- **Supplier finish names out of public code:** js/owner-styles.js deleted; the 21 finishes moved into Dan's and Sam's saved finishes by `supabase/supabase-move-owner-finishes.sql` (run BEFORE pushing). Same list, same order (checked against Dan's live picker: 25 = 21 + 4 Matrix).
Claude tested locally: new project uses the company rate (8.81), editing saves on the project, an old Colorado project keeps 2.9, glass N/A → 50% gives $100 → $150, finish list order identical, profile and planner load with no errors.
- [ ] Run the SQL, then push. Check your style picker still shows all 25 finishes. Set your default tax % and (if you sell glass) your glass %.

### Website copy + new-user check-in round 2 (2026-10-07) — no SQL, push only
- **Home page (Dan approved):** "<5 min average quote setup" → "100% — Your prices. Nothing estimated."; Leads section reworded (requests are sent by us, not auto-routed by distance; mentions the Gold design link; badge "✓ Sent to your company"); Silver list adds supplier price import, full PDF package, order list, Design Check, email alerts; Gold list adds customer share link and homeowner design link. "Priority support" left as is (Dan to confirm it's real).
- **Price sheet template** checked: blank (no sample prices), all 19 cabinet types with the same sizes as the planner.
- **Overview card** says "Complimentary — no billing" for hand-set plans (it said "Renews monthly").
- **Leads tab empty messages** match how leads really arrive (sent by us / from the design link, plus email) — they promised homeowners near your ZIP would "land here".
- **Quote window:** the "N cabinets with no price" warning links to My Pricing (team members are told to ask the owner).
- **Phones:** the bottom-bar Quote tab only listed item counts ("Pricing & PDF on desktop"). Paid users now get **Open the full quote** (the full Quote window works at phone width: job costs, markup, tax, Print / Save PDF). Demo shows "Prices and the PDF quote come with Silver and Gold."
- Fixed text: "Company Settings → Styles" → "Door Styles / Finishes".
- Checked, no change needed: team invite is Gold-only and capped at 5 on the server; price import limits; homeowner link needs a company name first.
Claude tested locally (simulated new Gold account, phone + laptop sizes; no console errors).
- [ ] After push: home page reads right on phone and laptop.
- [ ] Dan: real end-to-end checks Claude can't do — (1) sign up a brand-new account with a +alias email (e.g. dmstrtg+trial@gmail.com) in a private window, flip it to Gold in Supabase, and walk the first hour; (2) invite that account as a team member from yours; (3) Sam turns on her design link and you send a test design through it.

### Window trim optional + tips grammar (2026-10-08) — no SQL, push only
- **Trim is optional** on every window, door and cased opening: a **Trim** checkbox on each opening in the side panel's Openings list, and on the add-opening form. Off = the elevation draws the opening without casing (and, on windows, without the sill and apron). On by default, so existing drawings don't change.
- **Tips rewritten as complete sentences** (Dan saw grammar problems — they were clipped fragments like "Flags layout problems…").
Claude tested locally: trim off/on redraws the demo window correctly; tips file loads (48 tips).
- [ ] After push: untick Trim on a window → elevation and Export PDF show it without casing/sill/apron.

### Copy checker (built 2026-10-08) — run before every push
`python3 tools/copy_check.py` checks every piece of text people see (856 today: pages, tips, Help & FAQ, messages, alert emails): grammar + spelling through LanguageTool's free service (only the visible text is sent), plus our own checks for AI-sounding words ("seamless", "unlock", "elevate", "whether you're"…), dash-heavy lines and sentences with no subject. Report: docs/copy-check-report.md. `--offline` = our checks only; `--legal` adds the legal pages. Known-OK trade wording goes in IGNORE / ALLOW at the top of the script. /tools is blocked on the live site.
First run fixed: British spellings (centre ×2, neighbouring, "Untick" → "Uncheck"), missing commas, "Saves locally in your browser" fragment, "unlock" ×3 (and the demo pop-up said "Pro subscription" — there's no Pro plan; now "Silver and Gold plans"), three lines with a phrase hung between two dashes, the price-list upload line now mentions PDF. Now: 0 issues.
- [ ] After push: the demo banner reads "subscribe to get pricing & PDF export".

### Starter layouts are opt-in (2026-10-08, Dan's report after the first IG posts) — no SQL, push only
New rooms of type Bathroom, Living room or Hallway (and new Bathroom projects) used to fill themselves in because the "start with a layout" box was ticked by default: bathroom = vanity, wall cabinet, shower, toilet, mirror and 2 sconces; living room = media base, 2 bookcases and a TV; hallway = 4 mudroom lockers. Now the box starts **unticked** every time (Add Room, room templates, New Project) and says exactly what it adds.
Claude tested locally: default → 0 items for all three; ticked → bathroom 7, living room 4. Copy check: nothing to fix.
- [ ] After push: + Room → Bathroom → the box is unticked and lists what it adds.

### Price import: base cabinets lost — FOUND + fixed (2026-10-08) — no SQL, push only
Trace on Dan's Matrix PDF (pages 14–18 only, live account with every save blocked): pages 16–17 (all base, sink, drawer-base cabinets) "failed" — the AI read them correctly ("SB24B 568 Sink Bases…") but on pages with ONE price per item it writes 3 fields (code, price, section) instead of 4 with an empty column. The parser read the price from a fixed position (3rd field = "Sink Bases") and threw away every line → page dropped → no base prices. Walls worked because their pages have two price columns (Gold / PR, PS).
Fix (netlify/functions/price-import.js, page step): the price is the first purely numeric field after the item code (standard 4-field lines unchanged); also accepts space-separated lines. Tested against 11 line shapes in the browser.
- [ ] After push: Claude re-runs pages 16–17 in the same blocked tab and continues the trace through matching and the review screen.
- **Trace finished 2026-10-08 (after push, same blocked tab, nothing saved — account prices unchanged):** pages 15–18 → 193 prices read, 0 failed pages; 173 item codes matched. Base cabinets now arrive ready to save: sink bases 6, bases 10, drawer bases 7, lazy susans 2, blind corners 3, oven cabinets 3, tall pantries 4. **29 of 29 spot-checked prices match the page exactly**, each applied to all six Gold finishes. Look-alikes the planner treats as one cabinet (farm sink vs sink base, full-height-door base vs base, 2-drawer vs 3-drawer base) keep one price and say which.
- **Second fix (js/priceimport.js):** an item code whose two reads differed only by a curly vs straight inch mark (B24MW/(24"W) vs (24”W)) was split into two "disputed" cabinets → now one. Tested with the new merge step.
- Questions this run would ask: 2 (W3012B / W3312B priced out of order vs their neighbors — a real check).
- [ ] After push: Dan (or Sam on her new account) re-imports the full Matrix PDF; then clean up the junk finishes 3W / 3W2 / 4W / TP on Dan's account (with Dan's OK).

### Your Price Lists — view / download / replace / delete (built 2026-10-08) — no SQL, push only
My Pricing now starts with **Your Price Lists**: one row per supplier (finishes, number of prices, import date, open questions) plus "Your price sheet / other prices". Buttons:
- **View** — price table (sizes × finishes, with the supplier's item codes).
- **Download** — our price sheet template with the current prices filled in (item codes in the notes column) → edit in Excel → upload back.
- **Replace** — opens the import with that supplier filled in. **Re-importing a supplier that's already loaded replaces its whole list** (Dan's choice): the confirm screen says how many old prices will be removed, which old finishes go, and that old open questions are cleared. Old prices stay until the new ones are saved.
- **Delete** — removes that supplier's prices, item codes, open questions and the finishes its import created (Dan's choice); warns which projects use those finishes. Finishes you made yourself stay.
Every import now records which finishes it priced. Older imports (Dan's Oct 5 Matrix) are worked out from the saved item codes when the account has one supplier.
Claude tested: on Dan's REAL data in a save-blocked tab → Matrix = 25 finishes, 642 prices, 8 open questions, created finishes 3W / 3W2 / 4W / TP; deleting would leave the 21 regular finishes and nothing else. Locally with sample data (2 suppliers + price-sheet prices): view, download, delete (only that supplier removed), case-insensitive replace match. Copy check clean.
- [ ] After push (Dan): My Pricing → Your Price Lists → Matrix → **Delete** → then import the full Matrix PDF fresh (base cabinets now come through). That also clears the junk finishes. Then give ZZ Claude Test a real finish.

### Spreadsheet (CSV / Excel) import check (2026-10-08) — Sam: almost every price list is CSV or Excel, rarely PDF
Ran 4 typical supplier layouts through the real importer on Dan's account with every save blocked (nothing saved):
1. One price per item (Item, Description, Price) — 16/16 matched, prices exact, 0 questions.
2. One column per finish (Ice White Shaker / Pepper Shaker / Lait Grey Shaker) — columns auto-matched to Dan's AW / AP / AB, prices exact, 0 questions.
3. Tier sections ("Gold Line - Ice White Shaker / Pepper Shaker" rows above each table) — **found 2 problems, fixed (js/priceimport.js):** the "Gold Line - " prefix stuck to the first finish name (→ proposed a duplicate new finish), and the AI shortened a long heading ("…/ Gramercy White" → "…/ Gramercy"). Now the heading's own text is used and the names after the dash/colon are matched (falling back to the tier, e.g. all Gold finishes). After the fix: AW, AP / AB, AR, GW, prices exact, 0 questions.
4. Excel workbook with one sheet per tier ("Gold", "Platinum") — each sheet → that tier's finishes, prices exact, 0 questions.
- [ ] Get a REAL CSV/Excel price list from Sam (or a supplier) and run it — synthetic sheets can't cover every supplier's quirks.

### Redundancy cleanup (2026-10-08, Dan's list) — no SQL, push only
- **Price lists combined:** My Pricing is now one place — **Your Price Lists** with **＋ Add a price list** (any file: our filled-in template is read exactly, no AI; anything else goes through the supplier import) and a "Download our blank template" link. The old Price Sheets box and Import box are gone. Each list keeps its **original file** (download from the row). Files uploaded through the old box are listed under "Files you uploaded before". Silver: one supplier list (checked when you name a second supplier, before any AI cost) plus your own price sheet; Gold unlimited. Website: "Unlimited supplier price lists (Silver includes one)".
- **One PDF button (1 + 2):** Export PDF's window has checkboxes — floor plans & elevations, 3D views, cut list, quote (with terms + signatures). Untick the quote = plans-only set for installers (replaces Print Plans). The Quote window's button is now **Export PDF** (replaces Print / Save PDF). Gold versioning moved in: "Mark as sent to the customer" (locks version 1), unchanged reprints keep the number, changes print as the next revision and are logged with the change in total. Silver gets a new quote number each time (no "Draft").
- **One Pricing switch (3):** the toolbar one; the side panel's Pricing section is gone.
- **Sales tax in one place (4):** the Quote window (next to Markup); default in Company Settings.
- **Sidebar (5):** "Company" and "My Profile" both opened the profile — now just **My Profile** next to Sign Out.
- Tips, Help & FAQ and the home page updated to match; removed code: Print Plans, Print Quote, the old upload table and its helpers.
Claude tested locally (simulated Gold/Silver accounts, stand-in database): template routed to the exact reader and recorded with its file; Silver supplier limit; export window parts; Gold mark-as-sent → v1 + "Quote sent" log; unchanged reprint keeps CD-number; change → revision 2 logged "+$300.00 from v1"; plans-only → *_plans.pdf, no version recorded; Silver → fresh numbers; Quote window button opens Export; one tax input; sidebar shows My Profile + Sign Out; no console errors; copy check clean.
- [ ] After push: Export PDF once with everything, once plans-only. On a Gold job: mark as sent, change a cabinet, export again → "Revision 2".

### Export Plans + Quote PDF split (2026-10-08, Dan) — no SQL, push only
- **Export Plans** (header, right next to Quote; the toolbar Export PDF button is gone): cover with company info + every room's floor plan, wall elevations and 3D views. **No prices, no quote, no cut list.** **Watermark** option (on by default, text editable, starts as "<Company> — For review only"), printed faintly and diagonally across every page; the choice and text are remembered.
- **Quote window → Save quote as PDF:** the itemized quote with 3D views, terms and signature lines; Gold "Mark as sent" + revision tracking; optional "Add the plans to this file".
- Fixed while testing: wall lengths in the PDF printed a doubled inch mark (10'-0""), and the plans cover bar said "Design & Quote".
Claude tested locally: plans PDF text has no $, no "Quote #", no "TOTAL", no cut list; watermark visible on every page; quote PDF = quote only, no watermark, mark-as-sent locks it; with plans → one file; reprint doesn't add a version; no console errors; copy check clean.
- [ ] After push: Export Plans on a real kitchen (check the watermark looks right on Tabloid too); Save quote as PDF from the Quote window.
- **3D in Export Plans (Dan, 2026-10-08):** when no 3D views were added to the quote, Export Plans captures each room's **3/4 view** automatically (same quality as "Add to quote"), on a "3D Views" page with each room's name, two per page. Views added to the quote are used instead when there are any. The screen is put back where it was afterwards, and tips can't pop up during the capture. Tested on the demo kitchen + a second room: 10 pages, 3D page with both rooms, back on Floor Plan / same room after.
- **3D page layout fix (Dan's PDF, 2026-10-08):** a single bathroom shot sat small at the top of the page with the room off to one side. Now each automatic 3D shot is trimmed to what's actually drawn (plus a small margin), shown as large as the page allows, centered top-to-bottom and side-to-side, with a thin frame. Tested: bathroom only (one big centered shot) and kitchen + bathroom (two stacked, labeled).

### Two small fixes (2026-10-08) — no SQL, push only
- **Phone Quote tab showed "undefined × 1" for an island** (islands have no cabinet type) → now "Island × 1". Tested on the demo kitchen at phone size. (Was blocking the Week 3 Instagram post.)
- **Removed the dead contact form on the home page** — it posted to a placeholder address (formspree "YOUR_CONTACT_FORM_ID") and nothing ever opened it. Its markup, scripts and styles are gone; "Contact Us" links still go to the real /contact page. Home page loads with no errors.

### Find a Pro, calendar, refund page, link preview (2026-10-08) — needs supabase/supabase-find-a-pro.sql, then push
- **Link-preview image** (og-image.png was missing → no picture when the site link is shared on Instagram/Facebook/texts): new 1200×630 image (brand, "Design it. Quote it. Close it.", real 3D kitchen). Source kept in the marketing folder (_source/og-image.html), not the repo.
- **Refund page** (Dan approved): subscription wording — cancel any time, access until the end of the paid period, no refunds for partial months; upgrades charge the difference, downgrades at the next billing date; complimentary/trial accounts never charged. Dan: double-check Stripe's proration matches.
- **Free = plans only:** Log is hidden below Silver (status was already hidden); the demo hides Log and the status pill too.
- **Find a Pro page** (/find-a-pro, linked from the home page nav + footer, in the sitemap): homeowner enters a ZIP → listed companies whose service radius reaches them, closest first; "Design your kitchen with them" (if their design link is on), "Ask for a quote" (→ that company's Leads + email alert), Website. ZIP distances use the free api.zippopotam.us lookup; listings now save map coordinates.
- **Gold owners are asked once** in the planner: "Want homeowners near you to find you?" (ZIP + radius → listed in one click; "Not now" never asks again; Silver can still list in Company Settings).
- **Calendar:** Schedule button (header, Silver+) adds the open job to the calendar; moving a job to Ordered/Installing asks for a date ("Not now" = one click; nothing added without a date); customer email on New/Edit Project, shown (clickable) on the calendar entry.
Claude tested locally (stand-in data): search radius/sorting (far company left out, missing coordinates looked up), request goes to the right company (twice in a row), Gold prompt saves the listing with coordinates and never re-asks, Schedule saves a calendar entry, Ordered/Installing prompts (Complete doesn't), email saved/edited, Log/Schedule hidden for Free and demo; copy check clean.
- [ ] After SQL + push: share the site link in a text to yourself → preview image shows. Search /find-a-pro with your ZIP. On your Gold account, answer the Find a Pro question. Add a calendar entry from a job.

### Islands: cabinets, drawers, seating overhang, stools (2026-10-20, Dan) — no SQL, push only
- **Each island side works like a short wall.** Base cabinets, drawer bases, sink bases, fillers and under-counter appliances (dishwasher, beverage cooler) can go on any side: drag them from the catalog onto the island in the Floor Plan or onto an island tab in the Elevation, or pick the side under **Active Wall → Island sides** and use Add Cabinet. Wall cabinets, talls and corner units are refused on islands, with a plain reason.
- **Edit Island window → Sides:** for each side it shows what's built in, a **seating overhang** (None / 10 / 12 / 15 / 18"), and **Cabinets** (jumps to that side's elevation, ready to add) and **Stools** buttons. Stools are counter height (seat about 26"), one per 24", tucked partly under the overhang; clicking Stools again replaces them rather than stacking.
- **Drawn everywhere:** floor plan (cabinets drawn on the island with item numbers; the overhang dashed), 3D (cabinet fronts, island top with the overhang, sink bowl on an island sink), elevation (Island N/E/S/W tabs; the island's top and finished panel, with no wall or ceiling behind it), and Export Plans (each island side with something on it gets its own page).
- **Quote, order list, cut list:** island cabinets are ordinary cabinets, so they price and list like any other. Countertop square footage includes the overhang. Deleting an island asks first and removes what's built into it.
- **Design Check:** overhang under 12" (15" is more comfortable); less than 36" behind the stools (32" minimum, 44" if people walk behind); the aisle note mentions the seating when the island side facing a run has stools. Island clearance is now measured from the countertop edge, overhang included. Built-in pieces no longer "hit" their own island.
- **Fixed on the way:** the side panel's wall buttons never redrew (the page was missing the box's id), so L-shaped rooms never showed their inner-wall buttons. They do now. Export Plans used a placeholder 120" length for L-room inner walls; it now uses the real length.
Claude tested locally on the demo kitchen: 3 cabinets on the south side, 15" seating on the north with 2 stools, swapped in a sink base; floor plan, 3D, all four elevation tabs, Edit Island window, wall cabinet refused, corner clash caught, design summary text; no console errors; copy check clean.
- [x] (Dan, 2026-10-20: pushed and tested, works) After push: on a ZZ Claude Test project, add an island, put a drawer base and sink base on one side, 15" seating on the other, add stools. Check 3D, the elevation tabs and the Export Plans PDF.

### Decorative end panels, placed by hand (2026-10-20, Dan) — no SQL, push only
- **New catalog pieces under Fillers & Panels:** **Base End Panel** (BEP24: 3/4" × 34-1/2" × 24" deep) and **Wall End Panel** (WEP1230 style: 3/4" × your upper height × 12" deep, hangs at 54" like uppers, height and bottom editable). Both are in the Add Cabinet type list too. The Fridge End Panel is unchanged.
- **Priced from the price list:** base panels one price, wall panels by height (30/36/42…). A size with no price shows as unpriced on the quote (never guessed). My Pricing and the blank template list both new panels; the importer now reads BEP/DBEP and WEP/DWEP lines instead of skipping them (island/appliance back panels are still skipped).
- **At a run end:** a placed base panel sits under the countertop (top overhangs it 1"), has no toe kick, and the automatic finished-end drawing at that end is replaced by the real panel. Same for a placed wall panel on the upper run.
- Order list codes: BEP24, WEP1230 (depth + height), FEP84 as before.
Claude tested locally: wall panel at an upper run end replaced the automatic one; base panel closed the counter run end (top 1" past it, automatic panel only at the open end); prices read from a stand-in price list (base, wall 30 = priced, wall 36 with no price = unpriced, fridge panel unchanged); codes; Design Check quiet; no console errors; copy check clean.
- [ ] After push: in My Pricing, enter a price for Base End Panel and Wall End Panel 30". In ZZ Claude Test, drag both onto a run end and check the quote line and order list.

### Prices only on Silver and Gold (2026-10-20, Dan: "Demo sees no pricing") — no SQL, push only
- One rule in the price function: the demo and Free accounts never get a price, even when a price list is still saved on an account that dropped from Silver to Free. Free accounts clicking **Quote** get the Silver upgrade prompt (the demo already got the subscribe window). No price is ever guessed: an item missing from the price list stays unpriced.
Claude tested locally: in the demo, with a stand-in price saved, the cabinet shows no price and the quote total is $0.
- [ ] After push: on a Free test account, the Quote button shows the upgrade prompt. On your Gold account, prices show as before.

### Room shapes step 4.1a: real corners for every footprint (2026-10-22) — no SQL, push only, nothing should look different
- Groundwork for angled walls (docs/ROOM-MODEL-V2.md). Every cabinet, appliance, countertop strip, corner unit and casing now carries its four real corner points, not just the box it fits in. Overlap and fit checks, clicking on the floor plan, snapping, gaps, countertop corners, island clearance and Design Check all work from those corners, so a cabinet on a 45° wall will be judged by its real outline. Drawing (floor plan shapes, 3D boxes) is unchanged here; it turns with the walls in step 4.1d.
- New: `tools/regression/` (fixed 5-room test project + fingerprint of everything computed or drawn). Not served on the live site (tools/ is blocked).
Claude tested locally: all 93 fingerprints identical to the code before the change (footprints, placement, gaps, counters, backsplash, Design Check, clearances, casing, every floor plan, elevation and 3D scene, quote, order list, cut list); 10 geometry checks on a made-up 45° wall pass (butting cabinets no longer read as overlapping, clicks in the empty corner of the box miss); clicking the island sink selects it; no console errors.
- [ ] After push: open a real project, click and drag a few cabinets, add one from the catalog, open the quote. Everything should behave exactly as before.

### Room shapes step 4.1b: new room data, on Dan's account only (2026-11-20) — no SQL, push only, nothing should look different
- New file js/roommodel.js. With the switch on (a flag on the login set by supabase/supabase-room-model-switch.sql; Dan only for now), every room converts on load to corners and walls (`room.outline`), keeping the old wall ids, so cabinets, openings and island sides stay put. The planner then reads walls, wall lengths, room size and the wall list from the outline. Everyone else is untouched.
- Saved projects with an outline become version 3; others stay version 2. The old room fields are kept, so `revertRoomModel()` puts any project back exactly.
- The room size window and Add Room keep working: a room that hasn't been reshaped yet rebuilds its outline when its sizes change.
Claude tested locally: 102 test rooms (rectangles, uneven sides, tiny rooms, all four L corners with small, odd and oversized cut-outs) converted, and every one of their 600 walls matches the old model exactly (a second sweep of 380 walls after the last fix also matched); the 93-fingerprint check matches the original code with the switch on and off; 9 save/load checks pass (saved with the project, loading twice changes nothing, room size edits flow through, L → rectangle drops the inner walls, undo works, switch off = no change); room size and Add Room windows work with the switch on; no failed requests.
- Found an older bug (also on the live site today): in L rooms, cabinets on the first inner wall face into the cut-out and are drawn outside the room. Kept as-is in this step; fix planned in 4.1c (docs/ROOM-MODEL-V2.md).
- [ ] Run supabase/supabase-room-model-switch.sql, push, then sign out and back in (the flag loads at sign-in).
- [ ] Then open two or three of your real projects (one L room if you have one). They should look exactly as before. Move a cabinet, change a room size, open the quote.

### Room shapes step 4.1c: the shape editor + the L-room fix (2026-11-20) — ships with 4.1b; same SQL (supabase-room-model-switch.sql), on Dan's login only
- **Rooms switch over.** With the switch on, each room becomes the new model the first time it's opened (js/roommodel.js `takeOverRoom`). For a plain rectangle nothing changes at all. For an L room, Dan's approved fix: the first inner wall now faces the room (its cabinets move out of the cut-out), and the outer walls are measured from their real corners (items keep their exact place; only the numbers change). Each changed room keeps a note of what moved (`room.shapeNotes`).
- **The editor** (js/shapeedit.js), from Room Settings → **Edit walls and corners** (Room Settings now keeps just the name and ceiling for these rooms):
  - drag a corner (snaps to the inch, and to 90°/45° near its neighbors), with the two wall lengths shown while dragging;
  - click a wall: set its exact length, make it a full wall, a half wall (with its height) or open, or add a corner there;
  - click a corner: cut it at an angle (how far back along each wall), or remove it;
  - walls that would cross, or walls under 6", are refused and put back; cabinets stay in place in the room while walls change, and anything that no longer fits gets the red outline.
- **Drawn everywhere for any shape:** floor plan (walls by type, hatched outside, wall lengths to the 1/8"), 3D (angled walls, half walls at their height, no wall on an open side, floor in the room's shape), elevations (a tab per wall by compass name: North, Southwest, North 2…; open sides only when something is on them; no wall behind an open side; half walls drawn to their height), side panel wall buttons, Design Check, clearances (measured to the real walls; open sides don't count), PDF.
- **New fit rules:** no wall cabinets on an open side; nothing above a half wall's height. Base cabinets along an open side are fine and get a countertop.
Claude tested locally: switch off = all 93 fingerprints identical to the original code; switch on = every rectangular room identical in all 93 checks (drawings included), the L room changes only as intended (one cabinet moved from the cut-out into the room); 15 editor checks (cut, lengthen, split, remove corner, half/open rules, refusing crossing and too-short walls) plus a bow-tie check pass, and nothing moved that shouldn't; dragging a corner with the mouse and clicking a wall work; 3D walls checked by position and height; angled-wall elevation, countertop and Design Check work; no failed requests.
- Not yet: drawing a room from scratch (4.1e), rotating islands and peninsulas (4.2). Dragging corners needs a mouse or trackpad; on a phone the wall and corner windows still work by tapping.
- [x] (Dan, 2026-11-20: pushed, SQL run; L room looks right, cutting a corner works. Still to try: drag, open/half wall, typed length, undo.) After push + SQL + sign out/in: open a project with an L room. Check the note about what moved and that the inner-wall cabinets are now in the room. Then Room Settings → Edit walls and corners: cut a corner, drag one, make a wall open, set a length. Undo should step back through each change.

### Room shapes step 4.1e: draw a room from scratch (2026-11-20) — no SQL, push only; Dan's login only (same switch)
- **Add Room → Draw it** (the option shows only with the switch on). The room's size fields hide; after Add, the floor plan becomes a blank 30' sheet.
- Click to place each corner. The next wall follows the pointer with its length showing, snapping to the inch, to 90°/45° from the last corner, and lining up with the first corner so rooms close square. Type a length in the bar and press Enter for an exact wall in the direction you're pointing. **Undo corner** (or Backspace) takes back the last corner. Click the first corner, or **Finish**, to close the room; **Cancel** (or Escape) removes the unfinished room and takes you back to the room you were in.
- The finished room works like any reshaped room: walls named by compass direction, every elevation reading left to right, cabinets go straight on (the first wall is picked), and Room Settings → Edit walls and corners fine-tunes it.
- Also fixed: Design Check now refreshes when a room's shape changes in the editor (it could show the old results until something else changed).
Claude tested locally with real mouse events: a five-wall room with a typed 48" wall at 45° (snaps: 160,21 → 160,20; the typed wall landed exactly at 45°), closed by clicking the first corner; walls named North / East / Southeast / South / West, none mirrored; base and wall cabinets added to the drawn room; Cancel removes the room and returns to the previous one; switch off = no Draw it option; regression = identical to the pushed 4.1c code with the switch on and off (compared at the same window size); copy check clean.
- [ ] After push: Add Room → Draw it. Draw a room with one angled wall, type one length, close it, then add a cabinet and look at 3D.

### Room shapes 4.1d + 4.2: angled walls drawn right, turned islands, peninsulas (2026-11-21) — no SQL, push only; new controls on Dan's login only
- **Correction to 4.1c:** cabinets on an angled wall were placed and checked correctly, but the floor plan and 3D drew them as square boxes. Now (4.1d) they are drawn as their real turned outline in the floor plan, and in 3D their boxes, toe kicks, countertops, backsplash, end panels, crown and light rail all turn with the wall. Doors and windows on any wall of a reshaped room are drawn along the wall (they also used to land in the wrong place on a converted L room's outer walls). Dragging a cabinet slides it along its own wall at any angle. Design Check's highlight areas follow turned outlines.
- **Turned islands (4.2):** Edit Island → **Turn (degrees)**, with 0° / 45° / 90° / 135° buttons. Its cabinets, sides, seating overhang, countertop, stools, clearance and Design Check all turn with it; its sides are named by the way they face (an island turned 30° has a northeast side, and so on).
- **Peninsulas (4.2):** Edit Island → **Peninsula: joined end**. That end gets no countertop overhang (it meets the wall or counter run flush), the island is labeled Peninsula, and whatever it's joined to no longer counts against its clearance or as an aisle. Cabinets on both sides, seating, end panels and elevations work as on any island.
- Turn and Peninsula show only with the switch on (or on an island that already uses them).
Claude tested locally: everything square to the room matches the pushed 4.1e code in every check, with the switch on and off (the only differences: the island top now also records its own size, and a converted L room's window is drawn along the wall); cabinets, an upper and a window on a 45° wall look right in the floor plan and 3D; an island turned 30° with cabinets, seating and stools in plan and 3D, its clearance and Design Check measured on the turned shape; a 30" × 60" peninsula joined to the north run: flush end, 33" clearance (to the fridge), no false 0" aisle; switch off hides Turn and Peninsula and saving changes nothing; no console errors; copy check clean.
- [ ] After push: turn an island to 45° and look at it in the floor plan and 3D. Make a peninsula off one of your runs (Peninsula: joined end), add a cabinet and seating.

### Angled corners: setback snapping, tapered fillers, mitered tops (2026-11-21) — no SQL, push only; reshaped rooms only (Dan's login)
- **Snapping:** a cabinet placed or dragged near a corner that isn't 90° snaps to the spot where its front meets the front of the cabinet on the other wall (24" deep at a 135° corner: 9 15/16" from the corner). Square corners keep the corner cabinet handling.
- **Tapered fillers:** when the two fronts don't meet (a gap up to 12"), the planner adds a tapered filler across the gap: drawn in the floor plan and 3D (3/4" thick, in the cabinets' finish), priced as filler stock, and on the order list as "Filler, 3" stock — rip to 2" × 34 1/2", tapered for an angled corner". It updates by itself as cabinets move.
- **Mitered countertops:** two counter runs that reach an angled corner are each cut on the corner's bisector, so the top wraps the corner in one seam (3D, and the countertop square footage uses the real mitered area).
Claude tested locally: a 135° cut-corner room with a B24 on one wall and an SB36 on the angled wall: both snapped to 9 15/16", fronts meet, no filler; moved the sink base 2" → a 2" tapered filler on the quote and order list; both tops mitered on one shared seam, checked in 3D (wood grain continuous); everything else matches the pushed code with the switch on and off; copy check clean.
- [ ] After push: in a reshaped room, cut a corner, put a base cabinet on each wall near it (they snap), then nudge one away and check the filler in 3D, the quote and the order list.

### Room shape picker in New Project and Add Room (2026-11-22, Dan: "right now that ability is hidden") — no SQL, push only
- New Project and Add Room both open with a **Room shape** choice, as cards with a small drawing: **Rectangle** (type the four walls, as before), **L-shape** (New Project didn't have it before), and **Draw it** (any shape, drawn on the floor plan; shown with the switch on, so Dan only for now). The wall-length boxes hide for Draw it; the ceiling height stays.
- Draw it from New Project opens the new project straight into drawing; Cancel leaves the usual 120" × 96" room instead of an empty sheet.
Claude tested locally: a new project of each shape (rectangle, L with a SW 40" cut, drawn); Cancel on a drawn project's only room; switch off shows only Rectangle and L-shape; Add Room with the same cards; copy check clean.
- [ ] After push: New Project → Draw it. Draw a room, then Add Room → L-shape.

### Room from a picture (Build Plan 5.4, 2026-11-22, Dan: both kinds of picture, walls + cabinets, everyone incl. free) — no SQL; push (Netlify installs the new @anthropic-ai/sdk package for the function)
- New Project and Add Room → **From a picture**: choose a sketch, floor plan (photo or PDF) or a photo of the room. The picture is shrunk in the browser and sent to `netlify/functions/room-from-photo.js`, which asks Claude Opus 5.5 (structured output, refusal fallback on) for the room's corners and wall lengths (each marked as read from the picture or estimated), wall types, doors and windows, cabinet runs per wall in order (codes like B24, SB36, W3042, with notes like roll-out trays), and islands.
- **Review screen:** a drawing of what was read, a table of walls (estimated lengths highlighted "please measure"; editing a length keeps the wall's direction and the last wall closes the room), every cabinet and appliance with a checkbox, and the AI's notes. Nothing is built until **Build the room**. Cancel keeps a new project's usual 120" × 96" room, or removes an added room. If the picture can't be read, "Draw the room instead" goes straight to drawing.
- The built room is a reshaped room (room model v2), so Edit walls and corners works on it. This makes pictured and drawn rooms available to every account; existing rooms are untouched.
- **Limits:** signed in only (demo visitors are asked to create a free account); 3 pictures a day on Free, 10 on Silver, 25 on Gold; each call logged to price_import_log (step 'room-photo', tokens only, never the picture). Uses the ANTHROPIC_API_KEY already set on Netlify. About 5–10¢ per picture.
Claude tested locally with a stand-in server answer modeled on Dan's sketch (docs/room-references/01): upload (shrunk to JPEG, signed in), review screen (5 walls, 2 estimated, 18 pieces), editing a length, leaving a piece out, building (every piece in order on its wall, including a wall read right to left; no overlaps), the daily-limit and not-a-room messages, Cancel; function syntax and schema rules checked; SDK 1.12.0 checked locally. **Not tested: the real AI call** (no API key on Claude's machine) — the first real run is Dan's.
- [ ] After push: New Project → From a picture → upload the sketch you sent me (docs/room-references/01-angled-sink-peninsula.jpg) and a phone photo of a real kitchen. Tell me what it got right and wrong.

### Toolbar and header clean-up (2026-11-22, Dan: "Room Settings are hidden… make it dummy proof") — no SQL, push only
- **Floor plan toolbar:** Room Settings · Show ▾ · Measure · Lists ▾ · zoom (was: Layers, Pricing switch, Measure, Dims, Item #s, Cut List, ⋯ More [Triangle, Room Settings], Order List, Summary).
  - **Room Settings** is first, with a gear. **Show ▾** holds every on/off: Dimensions, Item numbers, Work triangle, Prices (Silver+), then "On the drawing" (the old layers). **Lists ▾**: Item list (the cut list), Download order list (CSV), Print order list (both Silver+). Summary is gone (its counts are in the item and order lists, its subtotal in the Quote).
- **Elevation toolbar:** the same Show ▾ and Lists ▾.
- **Header:** ↶ ↷ · Job ▾ (Edit job details, Activity log, Add to calendar) · Quote · Export Plans · Share · Help ▾ (Tips for this screen, Keyboard shortcuts). Free, demo, homeowner and share-link views hide the same things as before.
- Tips updated to point at the new menus, plus a tip for Room Settings. Also fixed: the item list printed raw wall ids for island sides and reshaped rooms ("W3", "Isl:…:s"); it now prints the wall's name.
Claude tested locally at desktop width: every Show checkbox (incl. Work triangle), Lists → Item list, Room Settings, Job and Help menus, elevation toolbar, demo hides Prices and order lists; phone layout unchanged; copy check clean.
- [ ] After push: click through Room Settings, Show, Lists and the Job / Help menus on your account (Prices should appear under Show for you).

### Picture upload fix (2026-11-22) — push only
- Dan's first real test failed: the log row had 0 tokens, so the AI call errored before answering, and the reason wasn't saved.
- Changed: model claude-opus-5-5 → claude-sonnet-5-5, effort medium → low, max 12k tokens, server fallback removed (all to answer well inside Netlify's time limit). A failure's reason is now saved in price_import_log.model after a "|" and printed in the Netlify function log.
- [ ] After push: upload the graph-paper sketch again. If it fails, run the log SQL; the model column will say why.

### Picture upload: reading fixes after Dan's "Photo test 2" (2026-11-22) — push only
- Cause of the failures before that: the Anthropic API key in Netlify was invalid; Dan replaced it.
- Photo test 2 came out as a 24"-deep strip: the AI took the line along the cabinet fronts as a wall, so the "room" was the cabinet footprint and the bases faced into it.
- Fixes: the instructions now explain walls vs. cabinet fronts (close the room with open walls at least 48" past the cabinets), corner cabinets (lazy Susan, DWC) and leaving room for them on the other wall, width × height sizes (24x36), gaps between uppers (new gap_before_in), and separate drawings on the page (listed in Notes, never made into walls).
- App side: the review screen warns when there's less than 3' of floor in front of a cabinet wall; uppers keep their drawn gaps; a run that hits a corner cabinet at either end slides clear (12/24/36").
- Claude tested locally with mocked answers: the bad reading shows the warning; a correct reading of the sketch builds the L kitchen (lazy Susan in the corner, sink, DW, uppers with the gap over the sink, range wall clear of the corner). The real AI hasn't seen the new instructions yet.
- [ ] After push: upload the same sketch into a new project and check the 3D view.

### Drag doors and windows (2026-11-22, Dan: "I don't always know the exact from-left dimensions") — push only
- Floor plan: grab a door or window on the wall line (the grab zone reaches 6" outside the wall, so it works even with cabinets in front) and slide it along the wall. Elevation: grab the window or door (or its trim) and slide it.
- Snaps within 2": centered on a sink, range or cooktop on that wall (wins over the others), lined up with a cabinet edge, or the wall ends; otherwise 1/2" steps. The tooltip says "Window · 49 1/2" from left · centered on the sink". Undo works as for cabinets. Double-click does nothing on an opening (the sidebar still has its trim switch and remove button).
- The "From left" hint under Add Opening now says you can add it and drag it into place.
- Claude tested locally: floor-plan drag and elevation drag both move the window and snap to the sink center.
- [ ] After push: drag a window over a sink in plan and elevation; undo it.
- **Added the same day (Dan: "add up and down movement along with double click… free movement"):** in the elevation a window drags in any direction (up/down changes its height off the floor, 1/2" steps, never through the floor or ceiling); doors stay on the floor. Hold Option/Alt while dragging to turn snapping off. Double-click any door, window or opening (plan or elevation) for an edit box: width, height, off the floor (windows), from left, Trim, Remove. Cabinets in front still win the click (a window behind uppers is grabbed in the plan, or from its uncovered part).
- [ ] After push: in the elevation drag a window up and down; double-click it, change width and trim.

### Corner Base drawn square in the floor plan (2026-12-05, Dan: "should be right angles, not this diagonal") — push only
- The floor plan drew a blind corner base with an old cut-corner shape, keyed to the wall names north/south/east/west. On drawn, reshaped or picture rooms (walls w1, w2…) it fell through to the east-wall shape, so it came out wonky.
- Now: a plain rectangle (width along the wall × 24" deep), with the blind end (the part nearest the room corner, width − door) hatched, the same rule the 3D and elevation fronts use. The size label sits over the door end. Works on any wall.
- Claude checked locally on a picture room (w2, w4) and a standard room (north): square boxes, hatching at the corner end.
- [ ] After push: drag a Corner Base onto a wall in a drawn room and in a regular room.

### Full Height Door Base (2026-12-05, Dan) — push only, no SQL
- New cabinet type `baseFullDoor`, "Full Height Door Base", code BFD (BFD9, BFD12, BFD15, BFD18, BFD24, BFD30): door(s) from the toe kick to the top, no drawer. 9–18" one door (hinge side asked for, like a B15), 24" and 30" two doors.
- In: Catalog → Base, the Add Cabinet list, Fill this gap, countertops, the cooktop host list, order list / cut list / quote, the Profile price sheet template, the AI price importer (BFD15, B15FH, B18FD, FHB24…) and the picture reader.
- Pricing: its own price row. No price shows until one is on your price list (never copied from B prices).
- Claude tested locally: four placed on a wall, elevation shows full-height doors, order list BFD9/15/24/30 with hinge SPECIFY on 9 and 15, Catalog tiles present.
- [ ] After push: add one of each from the Catalog; check elevation, 3D, order list; add BFD prices to a price list and see the quote pick them up.

### Landing page rework (built 2026-12-05, push index.html + images/landing/)
- [ ] **Hero:** mycabinetplanner.com shows "Design it. Quote it. Close it." with the real 3D screenshot underneath. "Start designing free" opens the demo.
- [ ] **Signed-in pricing buttons:** while signed in, the Silver and Gold "Get started" buttons go to Profile checkout. Signed out, they go to /app?plan=….
- [ ] **Photo block** shows the Beta badge, and "Sign up free to try it" opens /app.
- [ ] **Phone:** after you scroll past the hero, a "Try it free" bar sticks to the bottom. Nothing scrolls sideways.
- [ ] **Compare every feature** opens the full list for all three plans.
- Note: images/landing/any-shape.webp (cut corner + turned island) is ready but unused until the room-shape switch is open to everyone.

### Sister's requests (built 2026-12-05, push only, no SQL)
- [ ] **Crown on tall cabinets:** turn on Crown molding (Countertop & Trim). A pantry or oven tall now gets crown too, in 3D and elevation. A cabinet that already reaches the ceiling gets none.
- [ ] **Riser:** pick 2", 3", 4", 6" or "up to the ceiling" under the crown checkbox. The riser sits on top of the uppers and talls with the crown above it.
- [ ] **3D outlines:** every cabinet box, door and drawer has a thin dark outline. Check a white kitchen in 3D, take a screenshot, and text it to yourself to see if it reads.
- [ ] **Blind corner any width:** double-click a Corner Base and type 42 1/2 (anything from 39 to 48 works). The order list orders the next stock size up (CB45). The quote uses the next size up that your price list prices.
- [ ] **Add Cabinet / Edit window:** Corner Base shows a typed width box instead of a size list.
- [ ] **Wall length:** double-click a wall line on the floor plan. Room Settings opens with that wall's length selected. (Rooms using the new room shapes go to Edit walls and corners instead.)

### Crown & risers on the quote (built 2026-12-05, push only, no SQL; redeploy runs the new price-import function)
- [ ] **Price list:** in My Pricing, download a fresh price sheet template. It now has Crown Molding and Riser rows (length 96 = an 8 ft piece; risers by height). Fill one finish in and upload. Or run your supplier list through the import: crown and riser lines should now map instead of being skipped.
- [ ] **Quote window:** with crown on (and a riser picked), Trim & Materials shows "Crown molding (ft)" and "Riser, 3" high (ft)" with the feet counted from the plan. The grey price is from your price list; type your own price per foot to override it for this job. Untick a line to leave it off.
- [ ] A riser between list heights is priced as the next height up (3" → your 4" price). No height that tall on the list → no price until you type one.
- [ ] **PDF quote and customer link** list them under Trim & Materials with feet and price per foot; the total matches the Quote window.
- [ ] **Order list:** a "Crown & risers" section orders 8 ft pieces (CM8, RISER3, or your supplier's codes).

### Wood range hoods (built 2026-12-05, push only, no SQL; redeploy runs the new price-import function)
- [ ] Appliances → "Wood Range Hood". The Style pick-list offers Between cabinets / Curved, with chimney / Canopy, with chimney.
- [ ] Between cabinets: sits between two uppers like a cabinet (default 24" high, 60" off the floor, 18" deep); Height pick-list 24/30/36/42.
- [ ] Curved and Canopy: the chimney runs to the ceiling in 3D and on the elevation; no "taller than the room" warning.
- [ ] They draw in the door style (white on the PDF elevation) with outlines in 3D.
- [ ] "Bottom from floor" in the popover moves it up or down.
- [ ] Price: a typed price wins; otherwise the price list (types Wood Hood – Between Cabinets / Curved / Canopy in Price List). No markup added (same as crown). Shows on the Quote, PDF and share link with the style name.
- [ ] Order list: "Wood range hoods" section, SKUs WH3624 / WHC36 / WHK36 (or your supplier SKUs). The blower insert is ordered separately.

### Window trim next to cabinets (built 2026-12-05, push only)
- [ ] Elevation: a window with uppers tight on both sides (the sink window in the demo) has no side casing, and the head casing, sill and apron stop at the cabinets instead of running over them.
- [ ] A small gap (under 3-1/2") gets a casing just that wide; a window with nothing beside it keeps the full trim.
- [ ] Same on a mirrored wall (south/west).
- [ ] Landing page: the elevation picture shows the new trim.

### Spinning 3D hero on the landing page (built 2026-12-05, push only)
- [ ] Home page: the kitchen in the hero screenshot (natural wood, granite, hardwood floor) glides as you scroll down (about 105 degrees), and back as you scroll up. No stepping or walls popping.
- [ ] Drag it left/right on a computer; swipe sideways on a phone (scrolling up/down still scrolls the page).
- [ ] The "Drag to turn it. / Try it in 3D →" pill shows; the button opens the demo.
- [ ] Phone loads the smaller frames (images/landing/turn/m00–m71, ~950 KB); desktop the larger (d00–d71, ~2.2 MB), after the page has loaded.
- [ ] With "Reduce motion" on, it doesn't turn on scroll (drag still works).
- [ ] Planner: island cabinets flush with the island end no longer flicker/speckle in 3D.

### New MCP logo (built 2026-12-08, push only)
- [ ] New logo in the top bar and footer of every page, the app sidebar, the sign-in screen, and the Project/Profile headers.
- [ ] Browser tab shows the new favicon (hard refresh); iPhone "Add to Home Screen" uses apple-touch-icon.png.
- [ ] Link previews (texts, Facebook) show the new logo in og-image.png (may take a while for caches to refresh).

### Crown/riser around angled corner uppers (built 2026-12-14, push only)
- [ ] 3D: with crown (and/or a riser) on, a Diagonal Corner Wall cabinet gets crown that follows its angled front, mitered into the straight runs on both walls, instead of a square slab over the corner.
- [ ] Quote: crown and riser feet count the angled piece once (not the square corner on both walls).

### Founding Dealer launch: free Find a Pro listing + discount codes (built 2026-12-14, push only, no SQL)
One switch, `FREE_LISTING_LAUNCH = true` (js/account.js and profile.html), lets every account, Free included, list on Find a Pro, see the Leads tab and get lead alerts during launch. Set it to false in both files to put listing back on Silver/Gold. The "Want homeowners near you to find you?" prompt now asks every account owner who can list (was Gold only) and says listing is free during launch. Checkout now shows an "Add promotion code" box (allow_promotion_codes) for the Founding Dealer codes you create in Stripe. Public copy: Find a Pro page "Get listed free during our launch" (links to /app); landing Leads section adds "Listing is free during our launch." Claude tested locally with a simulated Free account: listing form open, Leads tab shows the "turn on your listing" message, prompt shows the free-launch wording, no console errors.
- [ ] After push: sign in to a Free test account → Company Settings → Find a Pro Listing → turn it on and save → it appears on /find-a-pro for that ZIP.
- [ ] In Stripe (dashboard): create the Founding Dealer coupons + promotion codes, then start a Silver checkout and check the "Add promotion code" box takes the code.
- [ ] A Silver/Gold account still lists and gets leads as before.

### "Get listed" on Find a Pro goes to the listing settings (built 2026-12-14, push only)
- [ ] Signed out: Find a Pro → "Get listed free during our launch" → sign in → lands on My Profile → Company, scrolled to "Find a Pro Listing" (not the planner).
- [ ] Same with a brand-new account (Create Free Account).
- [ ] Already signed in: the link goes straight to the listing section.
- [ ] Plain Sign In (no link) still opens the planner as before.

### Realistic floors, countertops and backsplash with color choices (built 2026-12-15, push only)
- [ ] 3D, Floor: Wood / LVP / Tile each show realistic boards or 12" × 24" tile; color swatches + color picker appear next to the floor menu and change the floor color.
- [ ] Countertop & Trim: Granite / Quartz / Butcher block / Laminate each have swatches + a color picker; granite in any shade looks like stone.
- [ ] Backsplash menu: No backsplash, 4", Subway tile (full height), Painted wall (no tile). Tile and painted show swatches + a color picker.
- [ ] Elevation view and PDF show the chosen counter and backsplash colors.
- [ ] Colors save with the project (reload and check).
- [ ] An older project that had "Full-height tile backsplash" still shows subway tile.

### Materials: flooring and backsplash square footage (built 2026-12-29, push only)
- [ ] Side panel, Materials: shows flooring square feet, and backsplash square feet once a backsplash is chosen. Check one real job against a hand measure.
- [ ] Switch between "Flooring around the cabinets" and "Flooring for the whole room".
- [ ] Change waste %, type a "Sq ft per box", and the whole-box count updates. Reload: the settings stay.
- [ ] With more than one room, each room is listed as well as the total.
- [ ] Tile now also covers the wall behind the range and both walls of a corner (3D and elevation).
- [ ] Order list (CSV and print): a "Materials (estimate)" section, for flooring when a floor other than Plain is picked and for subway tile.
- [ ] Not on the customer's quote, PDF, share link or homeowner design page.
- [ ] Pick a backsplash in a room with no base cabinets: a note under the menu says to add base cabinets first.

### Project list on phones and narrow windows (built 2026-12-29, push only)
- [ ] On a phone, sign in: your projects are listed on the first screen. Tap one and it opens.
- [ ] "‹ Projects" at the top of a job goes back to the list.
- [ ] My Profile and Sign Out are at the bottom of the list.
- [ ] On a computer nothing changes, apart from the first screen's button, which says "New Project" once you have projects.

### Backsplash cut short by a doorway (built 2026-12-29, push only)
- [ ] Open a job with a door or opening saved behind base cabinets or the range and pick a backsplash: the note under the menu names it and offers a Remove button. Removing it fills in the tile, and Undo brings it back.

### Openings can't go behind cabinets or appliances (built 2026-12-29, push only)
- [ ] Add a door where a cabinet stands: it lands in the nearest free spot and a message says why. On a full wall it isn't added.
- [ ] Drag a door or opening toward a cabinet (floor plan and elevation): it stops beside it, and hops over once there is room on the far side.
- [ ] Double-click an opening and make it wider or move it into a cabinet: it stays as it was, with a red note.
- [ ] A window still fits above base cabinets, but not behind an upper.
- [ ] Make a cabinet or appliance wider so it would cover a door: it isn't changed.
- [ ] In an older job where an opening is already behind a cabinet, it can still be dragged out or removed.

### Crown over the riser, custom riser height, legs to the floor (built 2026-12-30, push only)
- [ ] Finishes, Crown & trim: turn on crown and a riser. The crown lies over the face of the riser (3D, elevation, PDF). "Crown overlaps the riser" switches it.
- [ ] A job that already had both keeps the crown on top of the riser until that box is ticked. Ticking it on a "to the ceiling" riser makes the riser 3" taller, so check a typed riser price on the quote.
- [ ] "Custom riser height" takes any height (4 1/2). Double-click the riser or crown in the elevation to change it there. The quote and order list use the new height.
- [ ] Add, Cabinets, search "leg": LEG3 drops beside a sink base as a fluted leg to the floor.
- [ ] Double-click a filler on the floor: "At the floor" offers toe kick, plain to the floor, or fluted leg.
- [ ] Double-click a sink or other base: "At the floor" offers toe kick, legs at the corners, or framed to the floor.
- [ ] The order list, quote PDF and itemized share link name the leg or framed base. Legs and framed bases add no price of their own.

### Daylight lighting in 3D (built 2026-12-30, push only)
- [ ] 3D, Light: Daylight. White cabinets show their door panels, crown and edges, and a wood floor keeps its color in the sun.
- [ ] A dark kitchen still looks right.
- [ ] Warm interior and Studio: a wood floor keeps its color in the sun too, and white cabinets stand out from Studio's white backdrop.

### Design Check: two blind corners in one corner (built 2027-01-01, push only)
- [ ] "test 4": Check tab says "Two blind corner cabinets in one corner" and which one to change. Change it to a regular base with a filler: the message goes away.

### Countertop covers every inside corner (built 2027-01-01, push only)
- [ ] Blind corner on a short wall, long run on the other wall starting beside it: the top covers the corner in 3D.
- [ ] Two blind corners in one corner ("test 4"): the top covers the corner too.

### Fillers & end panels have their own row in Add (built 2027-01-01, push only)
- [ ] Add tab: Cabinets, then Fillers & end panels, then Appliances & fixtures. Fillers, the fluted leg and the base, wall and fridge end panels are only in the new row.
- [ ] "Type an exact size or position" in each row offers only its own types.
- [ ] The tiles in the new row show full names (Base End Panel), not codes.
- [ ] Press F: the new row opens with the cursor in its search box.
- [ ] Search "filler" under Cabinets: it points you to the new row.

## Design rules pass (2026-12-29)

- [ ] The home page, Find a Pro and Contact pages show the logo colors, on a computer and a phone.
- [ ] Signed in, My Profile reads well: Overview, Calendar, Company Settings, Subscription and Leads.
- [ ] A project's job page (from My Profile, then Projects) reads well.
- [ ] A quote PDF and a plans PDF print with the new font and colors.
- [ ] A new lead email arrives with the new colors.
- [ ] Sharing the site link in a text or on Facebook shows the new preview picture.
- [ ] Signed out, Sign In on the home page opens "Welcome back" and Sign Up opens "Create your free account". Both forms work.
