# The Clockmaker's Conservatory — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/museshiro/spot-the-difference-game-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/museshiro/spot-the-difference-game-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty: [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A complete, original spot-the-difference game that runs offline in a desktop
browser from static files. Five hand-drawn-by-code illustrated scenes — a glass
conservatory, a morning bakery, a harbour at dusk, a midnight library and a
lantern festival market — each hiding exactly **7 differences** between the two
near-identical panels.

![Gameplay: the conservatory level with three differences found](screenshots/1-play.jpg)

## How to play

- Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit
  http://localhost:8080). No network, no build step, no external assets: every
  scene is painted procedurally with Canvas 2D and every sound is synthesized.
- Click a difference in **either** panel. Found differences get a golden ring
  on both panels; the counter tracks how many remain.
- Wrong clicks cost 25 points and leave a fading red X. You have 3 hints per
  level (H) that pulse around one unfound difference for −50 points.
- Finish a level to earn 1–3 stars from your time and mistakes, unlock the next
  scene, and chase a best score saved in `localStorage`.

### Controls

| Input | Action |
| --- | --- |
| Mouse click | Guess a difference (either panel) |
| Arrow keys / WASD | Move the keyboard crosshair |
| Enter / Space | Guess at the crosshair |
| Tab | Switch the crosshair between panels |
| H | Hint (3 per level) |
| P | Pause / resume |
| R | Restart level |
| 1–5 | Jump to an unlocked level |
| M | Mute / unmute sound |

## Layout

- `game/` — the playable static game (`index.html` + `src/*.js`, plain ES modules)
- `screenshots/` — real renders of the game taken in headless Chrome
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json`
  with `buildDossier` from `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for previewing `game/`
- `DOSSIER.md` — design notes: levels, difference types, architecture

## License

MIT — see [LICENSE](LICENSE).
