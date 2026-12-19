# Small-viewport budgets and edge indicators

Reference target: a back-screen-class display around 364x384 — roughly square, thumb-operated, glanced at rather than stared at. The same budgeting applies, scaled, to any small embedded or watch-class viewport.

## Element budget

Treat on-screen elements like a hard budget, spent deliberately:

- Interactive elements visible at once: about 6-9 maximum at 364x384. Beyond that, targets shrink below the ~44px-equivalent minimum or labels become unreadable.
- Text lines in the HUD: 2-3 short values. A sentence on a back screen is a design smell; move explanation to a panel or an icon with a number.
- Panels show one decision at a time: a list of 3-4 large rows beats a grid of 12 small cells. Scrolling is allowed; squinting is not.
- Every resident element must justify itself against the question: "does the player need this without tapping?" If not, it lives one tap away.

## Edge indicators instead of resident panels

When the world is larger than the screen (a draggable farm map, a wide tank, a scrolling level):

- Show, at each screen edge, what lies in that direction: a small arrow or icon chip naming the off-screen thing that matters (ripe crop, hungry animal, exit). Indicators appear only when something relevant is off-screen and fade when it scrolls into view.
- Indicators are information, not buttons, unless tapping one pans the camera there — pick one behavior and keep it consistent.
- This replaces the permanent minimap or status list, which on 364x384 would eat a quarter of the play area to answer a question asked occasionally.
- Cap indicators per edge (2-3, merged by type with a count) so the border does not become a second HUD.

## Direct manipulation over menus

- Make individual positions clickable: tap a plot to plant it, tap an egg to collect it, tap a fish to feed it. Direct targets need no mode switches and give precise feedback.
- A selected-object panel, if used, is a slim bottom sheet with the object's name and 2-3 actions, dismissible by tapping elsewhere. It never covers the object it describes.
- Dragging the map and tapping objects must not fight: a press that moves beyond a small threshold becomes a drag and cancels the tap; a still press is a tap. Test both on the real size — thresholds tuned on desktop feel wrong under a thumb.

## Layout at 364x384

- Design at 364x384, do not design at phone size and shrink. Shrinking preserves proportions and destroys legibility.
- Corners hold HUD chips; the bottom edge holds the primary action row (thumb zone); the center stays clear for the world.
- Safe-area insets still apply: rounded corners and edge curvature eat the outermost pixels, so keep targets inset even though space is precious.
- Icons carry meaning, text confirms it: an icon plus a 2-4 character label beats a full word at small sizes, and beats an icon alone for first-time players.

## Anti-clutter rules

- No overlapping interactive elements, ever. If two targets overlap, one is unreachable and the other is a trap.
- Decorative elements never intercept input and never sit where a thumb expects a button.
- When adding an element, name what it replaces or which state it moves to. Budgets only work if additions force trade-offs.
- Review screenshots at 100% size, not zoomed. If it only reads when enlarged, it does not read.

## Checklist

1. Count interactive elements per state; within budget.
2. Every target meets the minimum size at the real viewport.
3. Off-screen relevance shown by edge indicators, not resident panels.
4. Drag vs tap threshold tested at target size.
5. Screenshot at 364x384 (or the real target) reviewed at 100%.
