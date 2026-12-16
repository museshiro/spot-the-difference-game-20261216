# Dossier — The Clockmaker's Conservatory (Spot the Difference)

An original, complete spot-the-difference game for desktop browsers. It runs
offline from static files (`game/index.html`), with keyboard and mouse, no
network requests, no external assets, fonts or libraries: all five scenes are
painted procedurally with Canvas 2D and all sounds are synthesized with
WebAudio.

## The game

Two near-identical illustrated pictures sit side by side. Each level hides
exactly **7 differences**. Clicking a difference in either picture rings it in
gold on **both** panels, bursts sparkles, plays a chime and advances the
counter pill in the HUD ("Found 3 / 7 · 4 still hidden", with seven progress
dots). Wrong clicks stamp a fading red X, shake the panels and cost 25 points.
Three hints per level pulse a teal ring around one unfound difference for
−50 points. A timer, score, pause, restart, sound toggle and level pips are
always on screen; finishing a level awards a speed bonus and 1–3 stars,
unlocks the next scene, and persists stars/unlocked/best score in
`localStorage`. Clearing all five shows a final tour-complete screen.

## The five levels

1. **The Conservatory** — glass dome, brass clock, ferns, a smug ginger cat.
   Differences: clock time, plant-sign word (FERNS/HERBS), a vanished
   butterfly, lantern glow colour, tulip-bed colour, the cat's bow colour, a
   frog appearing by the pond.
2. **The Morning Bakery** — striped awning, chalk menu, jam jars, cupcakes.
   Differences: polka dots on one awning stripe, the menu special (RYE·3 / PIE·5), the
   middle lamp out, a missing cupcake cherry, a jam flavour, a bunting flag,
   an extra loaf in the basket.
3. **Harbour at Dusk** — lighthouse beam, sailboats, gulls, cottages.
   Differences: a lighthouse stripe, the sail emblem (star/crescent), a
   missing gull, a dark cottage window, a flag colour, a repainted rowing
   boat, the moon's phase.
4. **The Midnight Library** — tall shelves, globe, owl, candelabra.
   Differences: one book spine, a globe continent, the owl's closed eyes, a
   candle flame out, the window moon's phase, the rug medallion, the lamp
   shade.
5. **The Lantern Festival** — string lanterns, stalls, ferris wheel, drum.
   Differences: one lantern's colour, the banner word (FESTIVAL/FAIR DAY), a
   drifted balloon, the fruit kind, a ferris cabin, a vanished bright star,
   the drum pattern.

Scenes are deliberately dense — seeded scatter (stars, books, grass, waves)
is identical in both panels, so every change is fair: clearly visible once
spotted, never a single pixel, never a giant swap.

## Controls

Mouse click guesses in either panel. Keyboard: arrow keys/WASD move a teal
crosshair, Enter/Space guesses, Tab switches picture, H hint, P pause,
R restart, 1–5 jump to an unlocked level, M mute. Help is printed in the
footer and on the title screen, which also shows live previews of all five
scenes as level cards.

## Architecture (game/src/)

- `config.js` — board geometry, scoring rules, and the five level
  definitions; each difference carries the click target (x, y, radius) and a
  plain-English label used in feedback messages.
- `draw-helpers.js` — the painter's toolkit: gradients, glows, leaves,
  flowers, cats, birds, lanterns, jars, loaves, moons, a deterministic RNG.
- `scenes.js` — one painter per level; each takes the set of altered
  difference ids and branches exactly where `config.js` puts the target, so
  artwork and hit-testing cannot drift apart.
- `input.js` — pointer-to-view coordinate conversion, panel hit-testing, the
  keyboard crosshair, and DOM event wiring.
- `audio.js` — synthesized WebAudio effects (find chime, wrong thud, hint,
  win arpeggio), fully guarded and mutable.
- `main.js` — state, screens (title / playing / paused / level complete /
  tour complete), HUD and counter, markers, particles, scoring, persistence.
  Panels are pre-rendered to offscreen canvases once per level and blitted
  each frame, so animation stays smooth; the canvas supersamples 2× for
  crisp lines. A `#shot=…` hash composes deterministic states for taking
  screenshots, and `#autotest` plays level 1 through the real guess path for
  headless verification.

## Hand-in

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to
`/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with
`buildDossier` from the kit's `vendor/makefun-game.ts`, copied unchanged.
`serve.ts` is a tiny static server for local preview. Screenshots are real
headless-Chrome renders of the game at 1280×800.
