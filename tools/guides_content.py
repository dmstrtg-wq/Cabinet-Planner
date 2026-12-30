# The words on the cabinet size pages and pricing guides. Built into .html by build_guides.py.
def table(head, rows):
    h = ''.join(f'<th scope="col">{x}</th>' for x in head)
    return '<div class="scroll"><table class="table"><thead><tr>' + h + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'
def band(html, tint=False): return f'<section class="band{" tint" if tint else ""}"><div class="wrap read">\n{html}\n</div></section>\n'
def steps(items): return '<ol class="steps">' + ''.join(f'<li><h3>{h}</h3><p>{t}</p></li>' for h, t in items) + '</ol>'
SPEC = '<p>These are the common sizes in the United States. Every supplier has its own list, so check the spec sheet before you order.</p>'

PAGES = [
dict(slug='kitchen-cabinet-sizes', name='Kitchen Cabinet Sizes', title='Kitchen Cabinet Sizes Chart: Base, Wall and Tall Cabinets',
 desc='Standard kitchen cabinet sizes in one chart. See the widths, heights and depths of base, wall, sink, corner and tall cabinets, plus appliance openings.',
 h1='Kitchen cabinet sizes', lead='This is every common cabinet size on one page, with the heights that have to line up and the openings your appliances need.',
 alt='Chart of kitchen cabinet heights from the floor: base cabinets 34 and a half inches, counter at 36 inches, wall cabinets starting at 54 inches in 30, 36 and 42 inch heights, and tall cabinets at 84, 90 and 96 inches.',
 body=band('[[picture]]\n<h2>Standard sizes by cabinet</h2>' + SPEC + table(['Cabinet', 'Widths', 'Height', 'Depth'], [
   ['<a href="/base-cabinet-sizes">Base cabinet</a>', '9" to 36", usually in 3" steps', '34½"', '24"'],
   ['<a href="/base-cabinet-sizes">Drawer base</a>', '12" to 36"', '34½"', '24"'],
   ['<a href="/sink-base-cabinet-sizes">Sink base</a>', '24" to 42"', '34½"', '24"'],
   ['<a href="/wall-cabinet-sizes">Wall cabinet</a>', '9" to 36"', '12", 15", 18", 24", 30", 36" or 42"', '12", or 24" over a refrigerator'],
   ['<a href="/pantry-cabinet-sizes">Tall pantry</a>', '15" to 36"', '84", 90" or 96"', '24" or 12"'],
   ['<a href="/corner-cabinet-sizes">Base corner</a>', '33" or 36" on each wall for a lazy susan', '34½"', '24"'],
   ['<a href="/corner-cabinet-sizes">Wall corner</a>', '24" or 27" on each wall', '30", 36" or 42"', '12"'],
   ['<a href="/bathroom-vanity-cabinet-sizes">Vanity</a>', '24" to 72"', '31½" to 34½"', '21"']]))
 + band('<h2>The heights that have to line up</h2><p>A base cabinet is 34½ inches tall. Add a 1½ inch counter and you are at 36 inches. Wall cabinets usually start 18 inches above that, which puts the bottom at 54 inches from the floor.</p><p>From there the top of the wall cabinet decides the tall cabinet. A 30-inch wall cabinet ends at 84 inches, a 36-inch one at 90 and a 42-inch one at 96. Order the pantry and the wall cabinets as a matched pair, or the tops will not meet.</p>'
   '<h2>Openings for appliances</h2><p>These are the usual openings. The appliance manual always wins, because a panel, a hinge or a door swing can need more room.</p>' + table(['Appliance', 'Usual opening', 'What to check'], [
   ['Dishwasher', '24" wide, 34½" tall and 24" deep', 'Leave it next to the sink base, and do not put it tight in a corner where the door cannot open.'],
   ['Range', '30" wide', 'Check the clearance to the cabinet above. Many codes ask for 30" to an unprotected cabinet.'],
   ['Refrigerator', 'About 36" wide for a 36" class unit', 'Add room for hinges, end panels and air. Then check the height under the cabinet above it.'],
   ['Microwave over the range', '30" wide', 'The cabinet above it is usually 30" wide and 12" to 18" tall.']]), True)
 + band('<h2>What to do with odd inches</h2><p>Stock cabinets come in 3-inch steps, and walls do not. If a wall is 124½ inches and your cabinets add up to 120, the other 4½ inches become fillers. Put them at the walls and in the corners, where they also give doors and drawers room to open.</p><p>If the codes on your list do not make sense, the <a href="/cabinet-code-decoder">cabinet code decoder</a> turns each one into a size and a drawing.</p>'),
 more=[('base-cabinet-sizes', 'Base and drawer cabinet sizes'), ('wall-cabinet-sizes', 'Wall cabinet heights for 8 and 9 foot ceilings'), ('corner-cabinet-sizes', 'Corner cabinet sizes'), ('how-to-measure-a-kitchen-for-cabinets', 'How to measure a kitchen for cabinets')],
 cta_h='See these sizes in your own room.', cta_p='Draw the room in My Cabinet Planner, place the cabinets, and let Design Check point out what does not fit.'),

dict(slug='base-cabinet-sizes', name='Base Cabinet Sizes', title='Base Cabinet Sizes Chart: Widths, Height, Depth and Drawers',
 desc='Standard base cabinet sizes with a chart: widths from 9 to 36 inches, 34½ inches tall and 24 inches deep, plus drawer base sizes and what fits in each one.',
 h1='Base cabinet sizes', lead='Standard base cabinets are 34½ inches tall, 24 inches deep and 9 to 36 inches wide. The width is the part you choose.',
 alt='Chart of base cabinet widths drawn to scale: 9, 12, 15, 18, 21, 24, 27, 30, 33 and 36 inches, with drawer bases at 12, 15, 18, 24, 30 and 36 inches.',
 body=band('[[picture]]\n<h2>Which width to use where</h2>' + SPEC + table(['Width', 'Doors', 'Where it works'], [
   ['9"', 'One', 'It is best for trays, cutting boards or a spice pull-out. It is too narrow for general storage.'],
   ['12"', 'One', 'It fills the space beside a range and suits a pull-out for oils and spices.'],
   ['15"', 'One', 'It is the usual size for a single trash pull-out.'],
   ['18"', 'One', 'It holds a double trash pull-out in most lines, and it makes a good drawer base.'],
   ['21"', 'One', 'It is the widest common single door. Check that the door has room to swing.'],
   ['24"', 'One or two', 'Suppliers switch from one door to two around this size, so confirm it on the spec sheet.'],
   ['27"', 'Two', 'It helps a run land on the right number when 24 or 30 inches does not.'],
   ['30"', 'Two', 'It is a workhorse size for pots and small appliances.'],
   ['33"', 'Two', 'It is often used to finish a run without a large filler.'],
   ['36"', 'Two', 'It gives the most storage for the money. One large box usually costs less than two small ones.']]))
 + band('<h2>Drawer base sizes</h2><p>Drawer bases are usually 12, 15, 18, 21, 24, 30 or 36 inches wide, with the same height and depth as other base cabinets. A three-drawer base has one shallow drawer over two deep ones. A four-drawer base has more shallow drawers, which suits utensils and towels.</p><p>Wide drawers hold pots better than a door and a shelf, because nothing hides at the back. They also cost more than a door cabinet of the same width, so price the swap before you promise it.</p>'
   '<h2>Why the box is 34½ inches tall</h2><p>The counter makes up the rest. A 1½ inch counter brings the finished height to 36 inches. If the counter is thinner, or the floor goes in after the cabinets, the finished height changes. Dishwashers are the usual victim, because they need the full opening under the counter.</p>'
   '<h2>Base cabinets that are not 24 inches deep</h2><p>Many lines offer bases that are 12, 15, 18 or 21 inches deep. They work for a narrow walkway, the back of an island or a bar. Order them as a listed size when you can, since a cut-down box often costs more and takes longer.</p>', True)
 + band('<h2>Mistakes that cost a reorder</h2><ul><li>A drawer base sits tight against a wall or a corner, and the drawer hits the trim or the next handle. A 3-inch filler usually solves it.</li><li>The widths add up to the full wall with nothing left for fillers. Walls are rarely straight, so leave room to scribe.</li><li>The dishwasher end of a run has no cabinet or panel to hold up the counter.</li><li>The hinge side is missing from the order on a single-door cabinet.</li></ul>'),
 more=[('sink-base-cabinet-sizes', 'Sink base sizes and which sink fits'), ('corner-cabinet-sizes', 'Corner cabinet sizes'), ('kitchen-cabinet-sizes', 'The full kitchen cabinet size chart')],
 cta_h='Try the widths before you order them.', cta_p='Drop base cabinets on the wall in My Cabinet Planner. A filler you drag into a small gap sizes itself to fit.'),

dict(slug='wall-cabinet-sizes', name='Wall Cabinet Sizes', title='Wall Cabinet Sizes and Heights for 8 and 9 Foot Ceilings',
 desc='Wall cabinet sizes chart with widths, heights and depths. See which upper cabinet height fits an 8, 9 or 10 foot ceiling and how much room is left for crown.',
 h1='Wall cabinet sizes', lead='Wall cabinets are usually 12 inches deep, 9 to 36 inches wide, and 30, 36 or 42 inches tall. The ceiling decides the height.',
 alt='Drawing of 30, 36 and 42-inch wall cabinets hung 54 inches from the floor under an 8-foot ceiling and a 9-foot ceiling, with the space left above each one.',
 body=band('[[picture]]\n<h2>Upper cabinet height by ceiling height</h2><p>This assumes the bottom of the wall cabinet is 54 inches from the floor, which is 18 inches above a 36-inch counter.</p>' + table(['Cabinet height', 'Top of cabinet', '8 ft ceiling', '9 ft ceiling', '10 ft ceiling'], [
   ['30"', '84"', '12" left', '24" left', '36" left'], ['36"', '90"', '6" left', '18" left', '30" left'], ['42"', '96"', 'No space left', '12" left', '24" left'],
   ['42" with a 12" cabinet on top', '108"', 'Does not fit', 'No space left', '12" left']]) +
   '<p>Under an 8-foot ceiling, a 36-inch cabinet with crown is the safe choice. A 42-inch cabinet touches the ceiling, so there is no room for crown and no room for a ceiling that dips.</p><p>Under a 9-foot ceiling, a 42-inch cabinet leaves 12 inches. You can finish it with a riser and crown, or stack a second row of short cabinets.</p>')
 + band('<h2>Widths and doors</h2>' + SPEC + table(['Width', 'Doors', 'Notes'], [
   ['9", 12" and 15"', 'One', 'These finish a run or sit beside a hood.'], ['18" and 21"', 'One', 'Match them to the base cabinet below, so the doors line up.'],
   ['24" and 27"', 'One or two', 'Suppliers differ here, so check the spec sheet.'], ['30", 33" and 36"', 'Two', 'A 30" cabinet lines up over a 30" range.']]) +
   '<h2>Short and deep wall cabinets</h2><p>Heights of 12, 15, 18 and 24 inches go over a range, a refrigerator or a window. Over a refrigerator, order the 24-inch depth. A 12-inch-deep cabinet back there is hard to reach. W362424 means 36 inches wide, 24 tall and 24 deep.</p>'
   '<h2>How far above the counter and the range</h2><p>Eighteen inches above the counter is the usual starting point. Over a range the rule is different. Many building codes ask for 30 inches between the cooking surface and an unprotected cabinet, and less when the bottom is protected. The range and hood manuals and your local code have the final word.</p>', True)
 + band('<h2>Leave room for crown</h2><p>Crown needs more than its own height. It also needs a flat strip to nail to, and enough space for your hands and a nail gun. If the space left is under about 3 inches, plan on a small molding or a scribe strip. Measure the ceiling in several places first, and use the lowest number.</p><p>To work out how many pieces to buy, use the <a href="/cabinet-linear-foot-calculator">linear foot calculator</a>. It counts crown, light rail and toe kick.</p>'),
 more=[('pantry-cabinet-sizes', 'Pantry sizes that match your wall cabinets'), ('corner-cabinet-sizes', 'Corner wall cabinet sizes'), ('kitchen-cabinet-sizes', 'The full kitchen cabinet size chart')],
 cta_h='See the space above the cabinets.', cta_p='Set your ceiling height in My Cabinet Planner and look at each wall straight on, with the crown and risers in place.'),

dict(slug='sink-base-cabinet-sizes', name='Sink Base Cabinet Sizes', title='Sink Base Cabinet Sizes: Which Sink Fits Which Cabinet',
 desc='Sink base cabinet sizes from 24 to 42 inches, with a chart of the largest sink for each one, what changes for undermount and farmhouse sinks, and what to check.',
 h1='Sink base cabinet sizes', lead='Sink bases are usually 24 to 42 inches wide, 34½ inches tall and 24 inches deep. Pick the sink first, then the cabinet.',
 alt='Chart of sink base cabinets 24, 27, 30, 33, 36 and 42 inches wide, each with the largest sink that usually fits, which is 3 inches narrower than the cabinet.',
 body=band('[[picture]]\n<h2>What size sink fits</h2><p>A good starting rule is that the cabinet should be 3 inches wider than the outside of the sink. The box sides and the mounting clips take up that space.</p>' + table(['Sink base', 'Largest sink to start with', 'Common use'], [
   ['24"', '21"', 'It suits a bar or prep sink.'], ['27"', '24"', 'It suits a small kitchen or a laundry room.'], ['30"', '27"', 'It holds a single bowl.'],
   ['33"', '30"', 'It holds a large single bowl or a small double.'], ['36"', '33"', 'It is the most common choice for a full-size kitchen sink.'], ['42"', '39"', 'It holds a wide double bowl or a workstation sink.']]) +
   '<p>Sink makers list a minimum cabinet size on the spec sheet. If that number is different from this chart, use the sink maker\'s number.</p>')
 + band('<h2>Undermount sinks</h2><p>The bowl hangs under the counter, so the clips need room between the rim and the cabinet sides. A sink that fits as a drop-in may be too tight as an undermount in the same cabinet.</p>'
   '<h2>Farmhouse and apron-front sinks</h2><p>The front of the sink replaces the top of the cabinet. You need an apron sink base with short doors, or a cabinet the supplier allows you to cut. A standard sink base usually will not work, because the doors come up too high. Get the exact sink in hand, or its template, before you cut anything.</p>'
   '<h2>Why the top drawer does not open</h2><p>The bowl sits where the drawer would go. The front is fixed, although some lines offer a tilt-out tray behind it. Tell the customer before they ask why one drawer is fake.</p>', True)
 + band('<h2>Before you order the sink base</h2><ul><li>Find the center of the window and the drain. Customers notice when the sink is an inch off the window.</li><li>Put the dishwasher right beside the sink base, so the drain hose and water line stay short.</li><li>Leave out the back or plan the holes. Drain and supply lines have to pass through.</li><li>Check that a garbage disposal, a filter and the trap all fit under a deep bowl.</li><li>In a corner, keep the sink base away from the turn, so a person can stand there with the dishwasher open.</li></ul>'),
 more=[('base-cabinet-sizes', 'Base cabinet sizes'), ('bathroom-vanity-cabinet-sizes', 'Bathroom vanity cabinet sizes'), ('kitchen-cabinet-sizes', 'The full kitchen cabinet size chart')],
 cta_h='Center the sink on the window.', cta_p='In My Cabinet Planner you place the window and the sink base on the same wall and see both from the front.'),

dict(slug='pantry-cabinet-sizes', name='Pantry Cabinet Sizes', title='Pantry Cabinet Sizes: Heights, Widths and 8 Foot Ceilings',
 desc='Pantry and tall cabinet sizes: 15 to 36 inches wide, 84, 90 or 96 inches tall and 12 or 24 inches deep. See which height you can stand up under your ceiling.',
 h1='Pantry cabinet sizes', lead='Tall pantry cabinets are usually 84, 90 or 96 inches tall and 15 to 36 inches wide. The tallest one that fits is not always one you can stand up.',
 alt='Drawing of 84, 90 and 96-inch pantry cabinets under an 8-foot ceiling, showing the diagonal of each one. The 96-inch cabinet has a 99-inch diagonal and cannot be tilted up.',
 body=band('[[picture]]\n<h2>Match the pantry to the wall cabinets</h2>' + SPEC + table(['Pantry height', 'Wall cabinet it lines up with', 'Usual ceiling'], [
   ['84"', '30" wall cabinet', '8 ft, with 12" above'], ['90"', '36" wall cabinet', '8 ft, with 6" above for crown'], ['96"', '42" wall cabinet', '9 ft, with 12" above']]) +
   '<p>This assumes the wall cabinets start 54 inches from the floor. If you hang them higher or lower, the tops will not meet.</p>')
 + band('<h2>Can you stand it up?</h2><p>A tall cabinet usually arrives on its back. When you tilt it up, the corner swings higher than the cabinet is tall. The diagonal is what has to clear the ceiling.</p>' + table(['Cabinet', 'Diagonal', 'Under a 96" ceiling'], [
   ['84" tall and 24" deep', '87⅜"', 'It stands up with room to spare.'], ['90" tall and 24" deep', '93⅛"', 'It stands up with about 3" to spare.'], ['96" tall and 24" deep', '99"', 'It cannot be tilted up.'], ['96" tall and 12" deep', '96¾"', 'It cannot be tilted up.']]) +
   '<p>To check any size, square the height and the depth, add them, and take the square root. Then allow for light fixtures and a ceiling that dips. If a full-height cabinet has to go in an 8-foot room, ask for one with a separate toe kick or one that comes in two pieces.</p>', True)
 + band('<h2>Widths and depths</h2>' + table(['Width', 'What it holds'], [['15" and 18"', 'It suits a pull-out pantry or a broom closet with one door.'], ['24"', 'It works well with roll-out trays. It may have one door or two.'], ['30" and 36"', 'It gives full pantry storage behind two doors.']]) +
   '<p>A 24-inch depth lines up with the base cabinets. At that depth food gets lost at the back, so add roll-out trays. A 12-inch depth keeps everything in view and fits a shallow wall or a hallway.</p>'
   '<h2>What to check on site</h2><ul><li>Measure the path from the truck to the kitchen, including turns and stairs.</li><li>Look for a floor vent, a light switch or an outlet where the cabinet will stand.</li><li>Add an end panel if a side shows, and a filler if the pantry meets a wall.</li><li>Leave enough room for the doors to open past a refrigerator handle.</li></ul>'),
 more=[('wall-cabinet-sizes', 'Wall cabinet heights by ceiling'), ('base-cabinet-sizes', 'Base cabinet sizes'), ('kitchen-cabinet-sizes', 'The full kitchen cabinet size chart')],
 cta_h='Line up the tops before you order.', cta_p='My Cabinet Planner draws the pantry and the wall cabinets on the same wall, so you see right away if the heights do not match.'),

dict(slug='corner-cabinet-sizes', name='Corner Cabinet Sizes', title='Corner Cabinet Sizes: Lazy Susan, Blind and Diagonal',
 desc='Corner cabinet sizes for base and wall cabinets. Compare the wall space a lazy susan, a blind corner and a diagonal cabinet take, with plans and dimensions.',
 h1='Corner cabinet sizes', lead='A corner cabinet uses space on two walls. Get that number wrong and every cabinet after it is off.',
 alt='Three corner cabinets seen from above: a 36-inch lazy susan using 36 inches on each wall, a 36-inch blind base pulled 42 to 45 inches from the corner with a filler, and a 24-inch diagonal wall cabinet.',
 body=band('[[picture]]\n<h2>How much wall each one takes</h2>' + SPEC + table(['Corner cabinet', 'First wall', 'Second wall', 'What to know'], [
   ['Lazy susan base', '33" or 36"', 'The same', 'It is the easiest corner to plan, because it uses the same space on both walls.'],
   ['Blind base, 36" box', 'About 42" to 45"', '24" plus a filler', 'The box is pulled away from the corner, and the next run covers the blind part.'],
   ['Diagonal sink base', '36" to 42"', 'The same', 'It puts the sink across the corner. Check the depth of the counter behind it.'],
   ['Diagonal wall', '24" or 27"', 'The same', 'It has one angled door, and it is 12" deep where it meets the next cabinet.'],
   ['Blind wall', 'Check the spec sheet', '12" plus a filler', 'It costs less than a diagonal, but the back is harder to reach.']]))
 + band('<h2>Lazy susan base cabinets</h2><p>A 36-inch lazy susan takes 36 inches along each wall. A 33-inch one saves 3 inches on both walls, with smaller shelves. The box is large, so check that it fits through the doorways before you order it assembled.</p>'
   '<h2>Blind corner base cabinets</h2><p>The number in the code can mean two different things. Some suppliers use the width of the box, and others use the wall space it needs. A 36-inch box is often set so its far side lands 42 to 45 inches from the corner. The spec sheet calls this the pull. Read it before you add up the wall.</p><p>The pull gives you a few inches of adjustment, which makes a blind corner handy when a wall is an odd length.</p>'
   '<h2>Do not skip the filler</h2><p>When two runs meet in a corner, the first door or drawer can hit the handle on the other wall. A 3-inch filler on the second wall is the usual fix. Large handles and appliance doors may need more. An oven or a dishwasher near a corner needs the most care.</p>', True)
 + band('<h2>Which one to choose</h2><ul><li>Pick a lazy susan when both walls have the space and the customer wants to reach everything.</li><li>Pick a blind corner when one wall is short, the budget is tight, or you need the adjustment.</li><li>Pick drawers on both sides of an empty corner when storage in the corner is not worth the cost. You lose a 24 by 24 inch square, and both runs work better.</li></ul><p>Say what the customer gives up with each choice. Corners are where people are most often surprised after the install.</p>'),
 more=[('base-cabinet-sizes', 'Base cabinet sizes'), ('wall-cabinet-sizes', 'Wall cabinet sizes'), ('how-to-measure-a-kitchen-for-cabinets', 'How to measure a kitchen for cabinets')],
 cta_h='Watch the corner work itself out.', cta_p='Place a corner cabinet in My Cabinet Planner, and it takes the right space on both walls. Design Check warns you when a corner needs a filler.'),

dict(slug='bathroom-vanity-cabinet-sizes', name='Bathroom Vanity Cabinet Sizes', title='Bathroom Vanity Cabinet Sizes: Width, Height and Depth',
 desc='Bathroom vanity cabinet sizes from 24 to 72 inches wide, 21 inches deep and 31½ to 34½ inches tall, with single and double sink sizes and clearances.',
 h1='Bathroom vanity cabinet sizes', lead='Vanities are usually 24 to 72 inches wide, 21 inches deep and 31½ to 34½ inches tall. They are not the same depth as kitchen cabinets.',
 alt='Chart of vanity cabinets drawn to scale at 24, 30, 36, 48, 60 and 72 inches wide, with one sink up to 48 inches and two sinks at 60 and 72 inches.',
 body=band('[[picture]]\n<h2>Sizes and sinks</h2>' + SPEC + table(['Width', 'Sinks', 'Where it fits'], [
   ['24"', 'One', 'It suits a powder room or a small hall bath.'], ['30"', 'One', 'It gives a little counter on each side of the bowl.'], ['36"', 'One', 'It is a common size for a hall bath, often with drawers on one side.'],
   ['48"', 'One', 'It gives one sink and plenty of counter. It is tight for two people.'], ['60"', 'One or two', 'It is the usual starting point for two sinks.'], ['72"', 'Two', 'It gives two sinks with drawers between them.']]) +
   '<p>Wide vanities are often built from separate boxes. A 60-inch vanity can be a 24-inch sink base, a 12-inch drawer base and another 24-inch sink base.</p>')
 + band('<h2>Height</h2><p>Older vanities were built around 31½ inches tall. Many people now ask for 34½ inches, which matches a kitchen counter once the top is on. Kids and shorter users may prefer the lower height. If the sink sits on top of the counter, use a lower cabinet, because the bowl adds several inches.</p>'
   '<h2>Depth</h2><p>Twenty-one inches is standard, and 18 inches is common for small baths. A 24-inch kitchen base will work in a large bathroom, but it eats the floor space in a small one. It also needs a deeper top.</p>'
   '<h2>Clearances to check</h2><ul><li>Many codes ask for at least 15 inches from the center of the toilet to the side of the vanity, and 21 inches of clear floor in front. More is better, and your local code decides.</li><li>Open the bathroom door, the shower door and the vanity drawers on paper. They often want the same space.</li><li>Drawers next to a wall need a filler, or the trim will stop them.</li><li>Find the drain and the supply lines before you put drawers under the sink.</li></ul>', True),
 more=[('sink-base-cabinet-sizes', 'Kitchen sink base sizes'), ('kitchen-cabinet-sizes', 'The full cabinet size chart'), ('cabinet-quote-template', 'Free cabinet quote template')],
 cta_h='Lay out the whole bathroom.', cta_p='My Cabinet Planner has vanities, linen towers, toilets, tubs and showers, so you can check the clearances before you quote.'),

dict(slug='cabinet-linear-foot-calculator', name='Cabinet Linear Foot Calculator', app=True, title='Cabinet Linear Foot Calculator With Crown and Toe Kick',
 desc='Free cabinet linear foot calculator. Enter each wall in inches to get linear feet, plus how much crown, light rail and toe kick to buy.',
 h1='Cabinet linear foot calculator', lead='Enter the cabinets on each wall. You get the linear feet, a price at your own rate, and how much trim to buy.', scripts=['linear-foot.js'],
 body='''<section class="band"><div class="wrap calc">
<form id="lf-form" autocomplete="off">
  <p class="hint" style="margin:0 0 22px;font-size:16px;">The numbers below are an example, so replace them with your own. Measure the cabinets, and leave out the appliances.</p>
  <fieldset><legend>Your walls</legend><div class="runs" id="runs"></div>
  <div class="actions"><button type="button" class="btn btn-line" id="add-run">Add a wall</button><button type="button" class="btn btn-line" id="lf-clear">Clear the example</button></div></fieldset>
  <fieldset><legend>Trim</legend><div class="pair">
    <div class="field"><label for="ends">Open ends on the wall cabinets</label><input type="number" id="ends" min="0" step="1" value="2" inputmode="numeric"><p class="hint">Count each end that does not touch a wall or a tall cabinet.</p></div>
    <div class="field"><label for="waste">Extra for waste</label><div class="unit pct"><input type="number" id="waste" min="0" step="any" value="10" inputmode="decimal"></div></div></div></fieldset>
  <fieldset><legend>Your price per linear foot</legend><p class="hint" style="margin:0 0 12px;">This is optional. Use your own rates, because they vary by line and by area.</p><div class="pair">
    <div class="field"><label for="base-price">Base cabinets</label><div class="unit"><input type="number" id="base-price" min="0" step="any" inputmode="decimal"></div></div>
    <div class="field"><label for="wall-price">Wall cabinets</label><div class="unit"><input type="number" id="wall-price" min="0" step="any" inputmode="decimal"></div></div></div></fieldset>
</form>
<div class="result"><h2>Total linear feet</h2><div class="big" id="lf-total" aria-live="polite">29 ft</div>
  <table class="lines"><tbody id="lf-lines"></tbody></table><h3>Trim to buy, in 8-foot pieces</h3><table class="lines" style="margin-top:4px;"><tbody id="lf-trim"></tbody></table></div>
</div></section>
''' + band('<h2>How to calculate linear feet of cabinets</h2>' + steps([
   ('Add up the widths on each wall.', 'Use the cabinet widths in inches. Skip the dishwasher, the range and the refrigerator, unless there is a cabinet over them.'),
   ('Count each corner once.', 'If a lazy susan takes 36 inches on both walls, put it on the first wall only. Start the second wall after the corner. Counting it twice adds 3 feet that nobody is buying.'),
   ('Divide by 12.', 'A run of 120 inches is 10 linear feet. Keep base cabinets and wall cabinets as two separate numbers.')]) +
   '<h2>Ask what "linear foot" means</h2><p>There is no single rule. Some sellers count base and wall cabinets together as one foot of kitchen. Others count each one on its own, as this calculator does. The same kitchen can be 16 feet or 29 feet, depending on who is counting. Ask before you compare two prices.</p>', True)
 + band('<h2>When a linear foot price goes wrong</h2><p>A linear foot price is fine for a first conversation. It falls apart on the real order, because it treats every foot the same.</p><ul><li>Three feet of drawers costs more than 3 feet of doors.</li><li>Four 9-inch cabinets cost more than one 36-inch cabinet, and both are 3 feet.</li><li>A 42-inch wall cabinet costs more than a 30-inch one, and the feet do not change.</li><li>Pantries, panels, glass doors and pull-outs do not show up at all.</li></ul><p>Use linear feet to give a range, and price the actual cabinets before anyone signs. The <a href="/cabinet-job-calculator">job price calculator</a> takes it from there.</p>'),
 more=[('cabinet-job-calculator', 'Cabinet job price calculator'), ('how-to-price-cabinet-installation', 'How to price cabinet installation'), ('wall-cabinet-sizes', 'How much room crown needs')],
 cta_h='Stop adding up inches.', cta_p='Draw the kitchen in My Cabinet Planner, and it counts the cabinets and the crown from the drawing.'),

dict(slug='cabinet-quote-template', name='Cabinet Quote Template', title='Free Cabinet Quote Template for Excel and Google Sheets',
 desc='Download a free cabinet quote template for Excel or Google Sheets. It adds up cabinets, labor, tax and the deposit, and keeps your costs on a separate sheet.',
 h1='Free cabinet quote template', lead='This spreadsheet gives your customer a clear quote, and it keeps your costs and markup where they cannot see them.',
 alt='The cabinet quote template with sample numbers: an itemized list of cabinets, labor and delivery, a total, a deposit and a signature line.',
 body=band('''[[picture]]
<h2>Download the template</h2><p>It opens in Excel, Google Sheets and Numbers. You do not have to give us an email address. The sample lines are made up, so type over them.</p>
<div class="download"><a class="btn btn-main" href="/downloads/cabinet-quote-template.xlsx" download>Download the quote template</a></div>
<p>There are two sheets. Enter your costs and markup on the sheet named Costs, and the Quote sheet fills in the selling prices. Send the customer a PDF of the Quote sheet, not the spreadsheet itself, because the spreadsheet contains your costs.</p>''')
 + band('<h2>What a cabinet quote should include</h2>' + steps([
   ('Who and where', 'Put your company, your license number if your state asks for one, the customer and the job address.'),
   ('A date and an expiration', 'Suppliers change prices. A quote that is good for 30 days protects you when they do.'),
   ('The exact cabinets', 'Name the line, the door style, the finish and each cabinet with its size. "White shaker kitchen" is not enough when the customer says it was meant to have drawers.'),
   ('Everything that is not a box', 'List fillers, panels, crown, light rail, toe kick and hardware. If something is included, say so.'),
   ('Labor and delivery on their own lines', 'Customers compare quotes. If yours includes the install and the other one does not, make that easy to see.'),
   ('What is not included', 'Counters, plumbing, electrical, tear-out, painting and drywall repair cause the most arguments. Say who is doing each one.'),
   ('The deposit and the payment dates', 'Say what is due at signing, at delivery and at completion.'),
   ('A place to sign', 'Add a line that says the customer checked the layout, the sizes and the finish. Cabinets usually cannot be returned once they are ordered.')]), True)
 + band('<h2>Words you can use</h2><p>Change these to fit your business. Ask a local attorney to look over your terms, because the rules differ by state.</p><ul><li>"This quote is good for 30 days from the date above."</li><li>"Cabinets are ordered after we receive the signed quote and the deposit. Changes after that date may add cost and time."</li><li>"Plumbing, electrical, counters and wall repair are not included unless they are listed above."</li><li>"Please check the layout, the door style and the finish. Your signature approves the order as shown."</li></ul>'
   '<h2>When a spreadsheet stops working</h2><p>A template is fine for a few jobs a month. It gets risky when you change a layout and forget to change the list, or when a supplier updates 400 prices. At that point the drawing and the quote should be the same thing.</p>'),
 more=[('cabinet-job-calculator', 'Work out your price and profit'), ('how-to-price-cabinet-installation', 'How to price cabinet installation'), ('cabinet-linear-foot-calculator', 'Cabinet linear foot calculator')],
 cta_h='Let the drawing write the quote.', cta_p='In My Cabinet Planner every cabinet you place goes on the quote at your price. You print it with your logo and a signature line.'),

dict(slug='how-to-price-cabinet-installation', name='How to Price Cabinet Installation', title='How to Price Cabinet Installation: Per Box, Foot or Job',
 desc='How much to charge to install cabinets. Build your own rate from crew cost, overhead and profit, then turn it into a price per box, per foot or per job.',
 h1='How to price cabinet installation', lead='Do not copy a number from the internet. Work out what a day costs you, then turn it into a price per box, per foot or per job.',
 body=band('<h2>Start with what a day costs</h2><p>Every way of pricing comes back to one question. How many days will this take, and what does a day cost you? The numbers here are an example to show the math. They are not a going rate.</p>' + steps([
   ('Add up the crew.', 'Two people at $35 and $25 an hour for 8 hours is $480. Add payroll taxes and insurance. At 25% that is another $120, so the crew costs $600 a day.'),
   ('Add the truck and the tools.', 'Fuel, blades, shims, screws and wear might be $60 a day. The day now costs $660.'),
   ('Add your overhead.', 'Take a year of rent, phones, insurance, software and unpaid office time, and divide it by the days you can bill. If that is $30,000 over 200 days, add $150. The day now costs $810.'),
   ('Add your profit.', 'To keep 20% of the price, divide by 0.80. The day sells for about $1,013.')]))
 + band('<h2>Turn the day into a price</h2><p>Say the kitchen has 16 boxes and 24 linear feet, and you expect it to take two and a half days. At $1,013 a day, the install sells for about $2,533.</p>' + table(['Way to charge', 'The math', 'Your rate'], [
   ['By the job', '2.5 days × $1,013', '$2,533'], ['By the box', '$2,533 ÷ 16 boxes', 'About $158 a box'], ['By the linear foot', '$2,533 ÷ 24 feet', 'About $106 a foot']]) +
   '<p>All three are the same price. Once you know your rate per box, you can quote the next kitchen quickly. Check it against your real hours every few jobs.</p>'
   '<h2>Which one to use</h2><ul><li>A price per box is the easiest to defend, because the customer can count the boxes. It works well when you install for a dealer.</li><li>A price per foot is quick, and it misses tall cabinets, corners and trim.</li><li>A price for the job is best for odd kitchens, old houses and anything with a lot of trim.</li></ul>', True)
 + band('<h2>Charge for these on their own lines</h2><p>These are the hours that turn a good job into a bad one. Give each one a price, even if you decide to include it.</p><ul><li>Tearing out the old cabinets and hauling them away</li><li>Putting together cabinets that come flat</li><li>Crown, light rail, risers and valances</li><li>Panels, appliance panels and wood hoods</li><li>Drilling for handles and knobs</li><li>Islands, which have to be anchored to the floor</li><li>Floors and walls that are far out of level</li><li>Stairs, elevators, long carries and paid parking</li><li>A return trip for a damaged door or a late part</li></ul>'
   '<h2>Find the slow parts before you quote</h2><p>Bring a long level and check the floor where the cabinets go. A floor that drops an inch across the run means shims, scribing and a taller toe kick. Look at the ceiling the same way if there is crown. Ask who moves the plumbing, and when. Waiting on someone else is the most expensive hour of all.</p>'
   '<h2>If you also sell the cabinets</h2><p>Keep the install as its own number. The profit on the boxes should not hide a loss on the labor. The <a href="/cabinet-job-calculator">cabinet job price calculator</a> shows both, along with your margin on the whole job.</p>'),
 more=[('cabinet-job-calculator', 'Cabinet job price calculator'), ('cabinet-quote-template', 'Free cabinet quote template'), ('cabinet-linear-foot-calculator', 'Cabinet linear foot calculator')],
 cta_h='Count the boxes from the drawing.', cta_p='My Cabinet Planner counts every cabinet, filler and foot of crown, and it puts your labor on its own line of the quote.'),

dict(slug='how-to-measure-a-kitchen-for-cabinets', name='How to Measure a Kitchen for Cabinets', title='How to Measure a Kitchen for Cabinets, With a Free Sheet',
 desc='How to measure a kitchen for new cabinets in 8 steps, with a free measuring sheet to print. Covers walls, windows, plumbing, ceilings and out-of-square corners.',
 h1='How to measure a kitchen for cabinets', lead='A good measure takes less than an hour, and it prevents the mistakes that cost weeks. Write everything in inches.',
 alt='Kitchen floor plan showing what to measure: each wall at three heights, the window and door with their trim, the distance to the sink drain, the range and refrigerator locations, and both diagonals.',
 body=band('''[[picture]]
<div class="download"><a class="btn btn-main" href="/downloads/kitchen-measuring-sheet.pdf" download>Download the measuring sheet</a></div><p>It is one page to print, with a grid for the plan and a place for every number below.</p>
<h2>Measure in this order</h2>''' + steps([
   ('Draw the room first.', 'Make a rough plan from above and mark the doors, windows and appliances. Give each wall a letter, and work around the room in one direction.'),
   ('Measure each wall at three heights.', 'Measure near the floor, at counter height and at about 84 inches. Walls lean. Use the smallest number, because the cabinets have to fit through the tightest spot.'),
   ('Measure to the trim, not the opening.', 'For each door and window, write the distance from the corner to the outside of the trim. Then write the width with the trim, the height of the sill and the height of the top.'),
   ('Check that the pieces add up.', 'Add the corner to the window, the window, and the window to the next corner. It should match the full wall. If it is off by more than half an inch, measure again before you leave.'),
   ('Find the plumbing, power and gas.', 'Write the distance from the corner to the center of the drain, the water lines, the gas line and each outlet. Add their heights from the floor.'),
   ('Measure the ceiling in several places.', 'Take the height at each corner and in the middle. Use the lowest number to choose the wall cabinets and the crown.'),
   ('Check the corners and the floor.', 'From the corner, mark 36 inches on one wall and 48 inches on the other. If the corner is square, the marks are 60 inches apart. Then put a long level on the floor and note how far it drops.'),
   ('Write down the appliances.', 'Get the model numbers, not just the sizes. The manuals give the exact openings, the door swing and the clearances.')]))
 + band('<h2>What people forget</h2><ul><li>Floor vents, radiators and return air grilles that end up behind a toe kick</li><li>Soffits, and what is inside them</li><li>Light switches that land behind a tall cabinet</li><li>The thickness of new flooring, if it goes in before the cabinets</li><li>The path to the kitchen, with its doorways, turns and stairs</li><li>Tile or drywall that will be removed, which makes the room a little larger</li></ul>'
   '<h2>If the old cabinets are still there</h2><p>Measure above and below them, and measure the plumbing from inside the sink base. Take photos of every wall straight on, with a tape in the picture. Then plan a second measure after the tear-out, and do not send the order until you have it.</p>'
   '<h2>Who is responsible for the numbers?</h2><p>If a customer gives you the measurements, treat the quote as an estimate and say so in writing. Measure the room yourself before you order. A wrong cabinet belongs to whoever measured.</p>', True),
 more=[('kitchen-cabinet-sizes', 'Kitchen cabinet sizes chart'), ('corner-cabinet-sizes', 'How much wall a corner cabinet takes'), ('cabinet-quote-template', 'Free cabinet quote template')],
 cta_h='Turn the measurements into a drawing.', cta_p='Type the walls into My Cabinet Planner and see the room in 3D. With a free account you can also start from a photo of your sketch.'),

dict(slug='how-to-become-a-cabinet-dealer', name='How to Become a Cabinet Dealer', title='How to Become a Cabinet Dealer: Steps, Costs and Questions',
 desc='How to become a kitchen cabinet dealer, with or without a showroom. The paperwork suppliers ask for, how dealer pricing works and what to ask before you sign.',
 h1='How to become a cabinet dealer', lead='You can sell cabinets with a full showroom, or with sample doors and a laptop. Here is what suppliers ask for, and what to ask them.',
 body=band('<h2>Decide how you will sell</h2><p>Your answer changes which suppliers will work with you.</p>' + table(['How you sell', 'Good for', 'What to expect'], [
   ['A showroom', 'Walk-in customers and higher-end lines', 'You pay rent and buy displays. Some suppliers require set hours.'],
   ['By appointment', 'Designers and remodelers', 'You need samples and a place to meet. Some suppliers accept this, and some do not.'],
   ['As a contractor or installer', 'Adding cabinets to jobs you already have', 'Trade programs often skip the showroom, sometimes with a smaller discount.']]))
 + band('<h2>The steps</h2>' + steps([
   ('Set up the business.', 'Register it, get a federal tax ID, open a bank account and buy liability insurance. Check whether your state or city licenses the work, especially if you install.'),
   ('Get a resale certificate.', 'In most states with a sales tax, this lets you buy cabinets without paying tax, and you collect it from the customer. Your state tax office handles it, and most suppliers ask for a copy.'),
   ('Pick two or three lines.', 'Choose one good stock line and one semi-custom line before you add more. Every line has its own price list, codes and rules, and you have to learn all of them.'),
   ('Talk to the sales rep.', 'Many suppliers sell through a local representative who decides whether to open your account. The rep will want to know who else sells the line nearby and how much you expect to sell.'),
   ('Order samples and displays.', 'Ask what you have to buy, what it costs, and whether you get credit when you sell. Door samples and a color chain are the least you need.'),
   ('Set your prices before the first quote.', 'Learn how the supplier prices, choose a markup and add your labor. Decide on your deposit and your change policy now, not in front of a customer.'),
   ('Run one kitchen from start to finish.', 'Start with a friendly customer or your own house. You will learn the lead time, the damage claims and the missing parts while the stakes are low.')]), True)
 + band('<h2>How dealer pricing works</h2><p>Suppliers usually give you a list price and a multiplier. If the list price is $10,000 and your multiplier is 0.42, you pay $4,200. A lower multiplier is not always a better deal, because every supplier sets its own list price. Compare what you pay for the same 10 cabinets, with freight.</p>'
   '<p>The multiplier often improves as you sell more. Ask how much you have to sell to get a better one, and how long you keep it. The <a href="/cabinet-job-calculator">cabinet job price calculator</a> has a setting for list price and multiplier, so you can test a real kitchen.</p>'
   '<h2>Questions to ask a supplier</h2><ul><li>What is my multiplier, and what do I have to sell to improve it?</li><li>What does freight cost on a small order, and is there a minimum?</li><li>How long does an order take today, and how long does a replacement door take?</li><li>Who pays when something arrives damaged, and how many days do I have to report it?</li><li>Who else sells this line near me, and do you sell to homeowners directly?</li><li>Do the cabinets come assembled or flat?</li><li>How often do prices change, and how much notice do I get?</li><li>Can I get the price list as a spreadsheet?</li></ul>'
   '<h2>What it costs to start</h2><p>It depends on the displays, the rent and the lines you pick, so be careful with any single number you read online. Add up displays and samples, insurance, a design and quoting tool, a vehicle or delivery plan, and enough cash to cover an order. Customers pay deposits, but suppliers often want to be paid before the cabinets ship.</p>'
   '<h2>Finding the first customers</h2><ul><li>Remodelers and small builders who are tired of driving to a big store</li><li>Installers who are asked "where should I buy the cabinets?"</li><li>Property managers with tired rental kitchens</li><li>Real estate agents with listings that need a new kitchen</li><li>Homeowners searching nearby, through your business profile on Google and a listing on <a href="/find-a-pro">Find a Pro</a></li></ul>'),
 more=[('cabinet-job-calculator', 'Test your markup on a real job'), ('cabinet-quote-template', 'Free cabinet quote template'), ('how-to-measure-a-kitchen-for-cabinets', 'How to measure a kitchen')],
 cta_h='Look ready on your first job.', cta_p='My Cabinet Planner gives a new dealer the drawings, the 3D view and a quote with your name on it, without a big software contract.'),
# Prices below were read on each maker's own website on 2026-12-29. Recheck them, and the date on the page, every few months.
# Showroom: $1,795 / $2,395 and $1,895 / $2,195 / $2,495 / $2,995 a year. Shop and CNC: $125 / $225 / $325 a month, extra seat $60.
# Home design: $229 a month or $1,995 a year. Woodworking: $79.99 a month, $599.99 a year, or $69.95 once. General 3D: $99.99 a month, or $33.25 a month billed yearly.
dict(slug='cabinet-design-software-cost', name='Cabinet Design Software Cost', title='Cabinet Design Software Cost: 6 Types Compared',
 desc='What cabinet design software costs in the first year, from about $70 to $3,900. Compare six types by price, contract and what they do, including on a Mac.',
 h1='What cabinet design software costs', lead='The first year can cost about $70 or almost $4,000. The price mostly depends on whether you sell cabinets or build them.',
 body=band('<h2>First-year cost for one person</h2><p>We checked seven competitors on December 29, 2026, and used the prices on their own websites. Sales, taxes and training are not included.</p>' + table(['Type of software', 'Made for', 'Listed price', 'First year'], [
   ['My Cabinet Planner', 'Dealers and installers who sell cabinets', '$39 or $99 a month', '$468 or $1,188'],
   ['Showroom design software', 'Dealers who sell big cabinet brands', '$1,795 to $2,995 a year', '$1,795 to $2,995'],
   ['Cabinet shop software', 'Shops that build cabinets, often with a CNC router', '$125 to $325 a month', '$1,500 to $3,900'],
   ['Home design software', 'Remodelers and designers who draw whole houses', '$229 a month, or $1,995 a year', '$1,995 to $2,748'],
   ['Woodworking software', 'Small shops that need cut lists', '$69.95 once, up to $79.99 a month', 'About $70 to $960'],
   ['General 3D modeling software', 'People who want to model anything', '$99.99 a month, or $399 a year', '$399 to $1,200']])
   + '<p>Prices change, and some companies run sales. Check the current price before you decide.</p>')
 + band('<h2>Which type fits your work</h2><p>Start with what you hand to the next person. A customer needs a drawing and a price. A saw needs a cut list.</p>'
   '<h3>You sell cabinets that someone else builds</h3><p>You need the layout, the order list and a quote. If you sell national brands and want their catalogs built in, showroom software does that well, and those plans cost the most. If your suppliers send you a price list, you can use a tool that reads that list instead.</p>'
   '<h3>You build cabinets</h3><p>Buy software that makes cut lists and sends parts to your machines. My Cabinet Planner does not do either one, so it is the wrong choice for a production shop.</p>'
   '<h3>You remodel the whole house</h3><p>Home design software draws walls, roofs and construction plans. It is more than you need if you only quote the kitchen.</p>'
   '<h3>You make a few pieces a year</h3><p>A one-time purchase or a free trial of woodworking software is probably enough.</p>', True)
 + band('<h2>How My Cabinet Planner compares</h2><p>This compares us with showroom design software, because both are made for people who sell cabinets.</p>' + table(['What to compare', 'My Cabinet Planner', 'Showroom design software'], [
   ['Price', '$39 or $99 a month', '$1,795 to $2,995 a year'],
   ['Commitment', 'You pay by the month and can cancel anytime.', 'You buy a full year. Some let you spread out the payments.'],
   ['Cabinet catalogs', 'You get standard sizes, and you import your supplier\'s price list.', 'Higher plans include catalogs from many cabinet brands.'],
   ['3D pictures', 'You get a live 3D view that shows the layout and the finish.', 'You get more realistic pictures, which take longer to make.'],
   ['Electronic ordering', 'You print the order list or download it as a CSV file.', 'Some can send the order to the manufacturer.'],
   ['Quotes', 'Your prices, logo and signature line are on every paid plan.', 'Prices can come straight from the brand\'s catalog.'],
   ['Job tracking', 'Every paid plan has a job pipeline and a calendar.', 'Ask whether it is included or sold as an add-on.'],
   ['Trying it', 'The demo is free, with no account.', 'Ask for a trial or a guided demo.']])
   + '<p><strong>Choose showroom software</strong> if you sell several national brands every week and want exact catalog items, or if your manufacturer requires it.</p><p><strong>Choose My Cabinet Planner</strong> if you work from supplier price lists, want a quote the customer can sign, and do not want to pay for a year up front.</p>')
 + band('<h2>Cabinet software on a Mac</h2><p>Some cabinet programs only run on Windows. On a Mac, those need extra software that runs Windows, which adds cost and setup. Ask before you pay.</p><p>My Cabinet Planner runs in a web browser, so it works on a Mac or a Windows computer with nothing to install. You do need an internet connection to load it.</p>'
   '<h2>Costs that are easy to miss</h2><ul><li><strong>Extra users.</strong> Some charge for each person. One competitor adds $60 a month for each extra user.</li><li><strong>Catalogs.</strong> The lower price may leave out the cabinet brands you sell.</li><li><strong>Support.</strong> One competitor charges $300 to $500 more a year for the plan with extra help.</li><li><strong>The computer.</strong> Software that makes detailed 3D pictures may need a stronger graphics card.</li><li><strong>Renewal.</strong> Ask whether the price can go up, and how much notice you get.</li><li><strong>Your time.</strong> A cheap program that takes a month to learn is not cheap.</li></ul>', True)
 + band('<h2>Test it before you pay</h2><p>Use a kitchen you already sold, so you know the right answer. Do the same job in each program.</p>' + steps([
   ('Draw the room.', 'Include a window, a door and at least one corner. Time how long it takes.'),
   ('Price it from your own list.', 'Use one supplier and one door style. The total should match your old quote.'),
   ('Make a change.', 'Swap a 36-inch base for two 18-inch bases. The drawing, the price and the order list should all change together.'),
   ('Print what the customer gets.', 'Look at it as if you were the customer. You should understand it without an explanation.')])
   + '<p>If you are not ready for software yet, start with the <a href="/cabinet-quote-template">free cabinet quote template</a>.</p>'),
 more=[('cabinet-quote-template', 'Free cabinet quote template'), ('cabinet-job-calculator', 'Cabinet job price calculator'), ('how-to-become-a-cabinet-dealer', 'How to become a cabinet dealer')],
 cta_h='Run the test on a real kitchen.', cta_p='Draw one you already sold in My Cabinet Planner. The demo is free, and a paid plan adds your own prices and quotes.'),
]
HUB_ORDER = [p['slug'] for p in PAGES]
