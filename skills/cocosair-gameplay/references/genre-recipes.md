# Genre recipes

Starting shapes, not templates to copy blindly. Each recipe assumes the
layering in [architecture](architecture.md): pure logic, node sync, fixed
step, seeded RNG, explicit states. Adjust numbers to the scope tier the
director set; a `prototype` takes the entity list and win/lose only.

## 2D arcade collector

Collect things, avoid hazards, beat the clock or the quota.

- **Entities**: player, collectibles (pooled), hazards (pooled),
  spawner, score/combo tracker, timer.
- **Input**: one move command (keys / drag / virtual stick all map to a
  direction vector); optional dash command with cooldown.
- **Camera**: fixed arena, or follow with dead zone if the arena exceeds
  the screen; clamp to arena bounds.
- **Win/lose**: reach quota before time out = won; touch hazard or timer
  expiry below quota = over. Combo multiplier rewards streaks without a
  miss.
- **Collision**: hand-written circle distance in logic; spatial grid only
  if entity counts pass a few hundred.
- **Save**: best score and best combo only. Nothing else persists.
- **Feel hooks**: collect pop + floating "+10", hazard hitstop + shake,
  combo pitch-rising blip if audio exists.
- **Test shape**: `reset(7)`, scripted moves, assert score and state at
  fixed step counts.

## Management simulation

Grow / raise / produce / sell on a map larger than the screen. (Field
experience: an electronic-farm game on a 364×384 back screen.)

- **Entities**: plots/tiles with growth stages, crops or stock with
  timers, inventory, currency, customers/orders, workers or animals with
  simple needs.
- **Input**: tap a specific plot/animal to act on that one (plant this,
  harvest this, collect this egg); drag to pan the map. Bulk actions are
  a convenience layer, never the only path.
- **Camera**: pan with bounds; edge indicators show what lies in each
  direction (ready crops, waiting customers) so off-screen state is never
  invisible. On a 364×384 viewport the element budget is brutal: few
  large targets, one bottom action bar, no overlapping panels.
- **Win/lose**: usually none; progression goals (earn X, unlock Y) with
  soft failure (orders expire, stock goes hungry) instead of game over.
  State machine still applies: `menu / playing / paused`, goals tracked
  separately.
- **Time model**: decide early — real-time pacing vs accelerated ticks.
  Growth timers live in logic with the fixed step; offline progress, if
  any, is computed from timestamps on load, capped.
- **Save**: full logic state (plots, inventory, currency, unlocks,
  timestamp), versioned. This genre lives or dies on save correctness.
- **Feel hooks**: harvest pop with floating reward text, coin fly-to-bar,
  button squash/ripple on every press; an action never looks ignored.
- **Test shape**: seed, plant, step past growth time, assert stage and
  inventory; simulate order expiry.

## Tower defence

Enemies walk a path; player places towers; waves escalate.

- **Entities**: path (waypoints), waves (composition table), enemies
  (pooled, HP/speed/armour), towers (range, rate, damage, targeting
  policy), projectiles (pooled), base HP, currency, build grid.
- **Input**: tap cell to select, tap tower card to place, tap placed
  tower for upgrade/sell. Placement validity (path blocked? funds?) is a
  logic query the UI displays, not a UI decision.
- **Camera**: whole map visible if possible; otherwise pan with bounds
  and a wave-direction indicator. Range preview ring on selection.
- **Win/lose**: survive all waves = won; base HP reaches zero = over.
  Interest/bonus for early wave call rewards confidence.
- **Collision/targeting**: range checks by squared distance; targeting
  policy explicit (first / strongest / closest) per tower type.
  Projectiles home or lead by rule — pick one, document it.
- **Save**: unlocked maps and best result per map; mid-wave save only if
  the tier demands it.
- **Feel hooks**: muzzle flash, hit spark, enemy death pop, base-hit
  shake scaled to damage, wave banner.
- **Test shape**: fixed seed, place known towers, step a full wave,
  assert leaks and currency exactly. Balance changes then show up as
  diffs, not surprises.

## Choosing and mixing

- One primary genre per game. Borrow a mechanic (combo scoring into a
  sim) only when it serves the core-loop contract.
- If none fit, write the entity/input/camera/win-lose/save lines for the
  new genre in `GAME_NOTES.md` before coding; the recipe format is the
  point, not the three entries.
