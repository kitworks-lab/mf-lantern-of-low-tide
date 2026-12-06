# LANTERN OF LOW TIDE

[![Competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kitworks-lab/mf-lantern-of-low-tide/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kitworks-lab/mf-lantern-of-low-tide/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A handcrafted maritime gouache point-and-click mystery set in **Oakhaven Harbor, 1912**. As Admiralty Signal Inspector **Maren Sol**, investigate three interconnected coastal rooms—**Oakhaven Quay**, **The Salt Boathouse**, and the **Prism Lantern Room**—outwit a thieving gull, navigate a fourteen-year feud between Harbormaster **Barnaby Vane** and clockwork toll-clerk **Sable**, and align the Fresnel beacon before the mail-ferry *Sable Wren* misses the low-tide bar.

Built for the [make.fun Best Point-and-Click Game competition](https://make.fun/bounty/best-point-and-click-game-20261206-2000) with zero external runtime dependencies—pure HTML5 Canvas, procedural Web Audio foley, and deterministic state architecture.

## How to Play

Requires Node.js 22+ (no `npm install` or build step needed):

```bash
node serve.ts
```

Then open `http://127.0.0.1:8080` in your browser.

To run the headless verification suite:

```bash
node --test tests/verify-game.test.mjs
```

## Controls

- **Left-click**: Walk, talk, pick up, enter rooms, or use a selected satchel item on a hotspot.
- **Double-click**: Snap immediately to a hotspot and interact.
- **Right-click**: Examine hotspots or inspect satchel items without using them (also deselects a held item).
- **1–6**: Select satchel items (or choose dialogue options while talking).
- **Tab**: Toggle hotspot highlights.
- **J**: Open or close the Inspector's Case Journal.
- **Space / Enter**: Advance or finish dialogue text.
- **M**: Mute / unmute procedural coastal audio and voice blips.
- **Esc**: Close open overlays (Fresnel dial, Journal, or dialogue) or deselect held item.

## Architecture

- `game/index.html` & `game/styles.css` — Responsive 16:9 letterboxed stage (`1280×720`) with accessible screen-reader live region.
- `game/src/state.js` — Pure, DOM-free deterministic state & puzzle engine (inventory, clues, NPC memory flags, Fresnel calibration).
- `game/src/story.js` — Rooms, hotspot hitboxes, multi-pass examine lines, and memory-reactive dialogue trees for Barnaby Vane and Sable.
- `game/src/rooms.js`, `game/src/characters.js`, `game/src/art-helpers.js` — Offscreen-cached painterly gouache backgrounds, procedural textures, rim-lit characters, and animated light beams.
- `game/src/ui.js` & `game/src/input.js` — Shared hitbox layout, storybook dialogue ribbon, Case Journal, Fresnel Alignment Dial, custom verb cursors, and keyboard/mouse routing.
- `game/src/audio.js` — Procedural Web Audio surf/wind ambience, maritime foley, and character voice blips.
- `game/src/shots.js` & `game/src/main.js` — Fixed-timestep game loop, DPR canvas scaling, and deterministic `?shot=<cover|memory|puzzle|finale>` presets.
- `serve.ts` & `main.ts` — Local static server and make.fun dossier bundler (`vendor/makefun-game.ts`).
