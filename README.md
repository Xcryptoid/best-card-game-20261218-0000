# Emberfall Lanterns

[![Competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/Xcryptoid/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/Xcryptoid/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A festival card duel for the browser. Two lantern keepers face off across
three lanes — Sky, River and Hearth — each with 20 life. Light creatures and
tricks from four guilds, told apart by colour and shape (▲ Ember, ● Tide,
◆ Thorn, ★ Gilt), chain two cards of one guild for **Resonance +1/+1**, and
read the rival Marisol's telegraphed intent before she plays it. Dim her
keeper to zero before she dims yours.

## How to play

- **Light a card:** click a glowing hand card (or press 1–8), then click a
  glowing lane (Z / X / C). Lanterns refill and grow each round, up to 7.
- **Strike:** click a glowing creature. It hits the foe across its lane, or
  Marisol herself if that lane is empty. The defender strikes back.
- **Keywords:** Rush strikes at once · Ward soaks one hit · Anchor drags
  strikes to its lane · Spark pings its lane · Bloom heals 2 · Echo draws.
- **Read Marisol:** her intent panel shows the biggest card she means to
  light next turn. Fill that lane, raise a Ward, or race her life total.
- Space ends your turn, M mutes, H shows help, Enter restarts after a duel.

## Run it

Serve `game/` with any static file server and open `index.html`, or just
open the file in a desktop browser. No build step, no network requests, no
external fonts or images — every card is inline SVG and CSS, every sound is
synthesised with WebAudio.

Deterministic screenshot states: `?shot=cover`, `?shot=title`, `?shot=win`,
`?shot=loss`.

## Hand-in

`node main.ts` (Node 22) copies `game/` and `screenshots/` to the output
directory (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes
`dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.

## Source layout

- `game/src/card-catalogue.js` — the 20 cards and four guilds
- `game/src/deck-building.js` — seeded shuffle and the festival deck
- `game/src/duel-rules.js` — lanes, Resonance, keywords, combat
- `game/src/opponent-brain.js` — Marisol's readable AI and intent
- `game/src/card-faces.js` — SVG card art and faces
- `game/src/table-rendering.js` — table, title, win and loss screens
- `game/src/animation-effects.js` — damage numbers, shake, confetti, backdrop
- `game/src/sound-effects.js` — WebAudio plucks, strikes and fanfares
- `game/src/input-controls.js` — mouse and keyboard
- `game/src/screenshot-states.js` — staged tables for screenshots
- `game/src/game-boot.js` — boot and turn orchestration

MIT licensed; see `LICENSE`.
