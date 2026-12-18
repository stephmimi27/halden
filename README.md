# Halden Chip Battle

A Pokémon-style, turn-based browser game. You are the Halden Microsystems chip designer. A customer brings an order (needs plus a budget). Pick a base chip, then upgrade it in a head-to-head against a rival chip to win the order.

## Run
Double-click `halden-chip-battle.html`. It is a single self-contained file that works offline in any modern browser (the pixel font loads from Google Fonts when online and falls back to a monospace font offline). No install, no login, no data collection.
For development use `index.html` (multi-file). Run `python3 build.py` to regenerate the single file after editing `js/` or `css/`.
To host it, upload `halden-chip-battle.html` to any static host. Nothing is deployed automatically.

## Structure
- `js/data.js` customers, chips, upgrade moves, rival tactics and competitors (add rows to extend)
- `js/battle.js` pure game logic: scoring, credits, budget limit, rival AI, result explanation
- `js/sprites.js` original pixel art drawn in code (cute chips that evolve with upgrades, portraits)
- `js/ui.js` title, marketplace, chip select, result and popups; `js/battleui.js` battle screen; `js/main.js` loop, sound, help
- `css/style.css` layout (phone: sprites top half, text bottom half; laptop: full-window three-column panel)

## Mechanics
- Everything the player sees is a 0-100 score where higher is better (efficiency = low power). Cost is in dollars against a hard budget.
- Fit score = weighted satisfaction of the customer's needs (weights shown as stars). Meeting a need scores 85 points total, with a small surplus bonus and an 8-point value bonus when every technical need is met with 15%+ budget to spare.
- Budget is a hard cap: moves that would exceed it are disabled, and an over-budget chip scores at most 20.
- 150 credits, up to 8 rounds. Repeating a move yields 35% less each time. The rival has the same credits, answers every round with its own tactics and explains each one.

## Assumptions
All figures are synthetic gameplay values. Halden is fictional. Competitor names are real products used only as illustrative opponents; their stats are not benchmarks.

## Tests
- `node tests/sim.js` enumerates every legal upgrade set per customer, chip and rival (balance check)
- `node tests/smoke.js` 2,000 random battles checking budget/credit invariants and result text
- `node tests/e2e.js` (needs `npm i jsdom`) plays the real bundle with a bot: 12 full battles, all four customers, popups, no runtime errors

## Known limitations
No human playtesting, and no real-device (iPhone Safari) or screenshot testing was possible. Layout uses `100dvh`, safe-area insets and breakpoints, but should be checked on real devices before release. Balance is a first pass: random play wins roughly 17-25% of battles, informed play wins more.
