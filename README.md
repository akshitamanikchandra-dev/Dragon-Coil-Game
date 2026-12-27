<div align="center">

# 🐉 DRAGON COIL
### Lunar New Year Arcade

*Coil your dragon around mischievous spirits and keep the neighbourhood parade dancing.*

[![Play Live](https://img.shields.io/badge/▶_Play_Live-e63946?style=for-the-badge)](https://dragon-coil-game.onrender.com/)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![HTML5 Canvas](https://img.shields.io/badge/HTML5_Canvas-E34F26?style=flat-square&logo=html5&logoColor=white)
![Web Audio](https://img.shields.io/badge/Web_Audio_API-ffb703?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-06d6a0?style=flat-square)](LICENSE)

<img src="docs/screenshots/demo.gif" alt="Ember looping spirits" width="720">

</div>

---

A browser-based 2D arcade game in which you guide **Ember**, a young dragon leading her neighbourhood’s Lunar New Year parade. There are no bullets: **your body is the weapon.** Circle a spirit, cross your own trail, and it is caught.

## ✨ Highlights

| 🐉 Loop to capture | 👹 Boss battle | 🎆 Festival finale |
| --- | --- | --- |
| Movement is both attack and defence | The Great Spirit charges and summons imps | Fireworks after the first boss, then endless play |
| **🥁 Live drum beat** | **🧧 Festive pickups** | **📱 Touch ready** |
| Synthesised in the browser, faster for the boss | Hongbao, dumplings and pearls | On-screen Dash button on touch devices |

## Contents

- [Highlights](#-highlights)
- [Overview and objectives](#overview-and-objectives)
- [Festival theme and concept](#festival-theme-and-concept)
- [Features](#features)
- [How to play](#how-to-play)
- [Gameplay mechanics](#gameplay-mechanics)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Technical highlights](#technical-highlights)
- [Project structure](#project-structure)
- [Installation and execution](#installation-and-execution)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [Credits and references](#credits-and-references)
- [License](#license)

## Overview and objectives

Dragon Coil is an endless, wave-based arcade game. Instead of shooting, you defeat spirits mainly by **drawing a loop around them with your body**, which makes movement both your attack and your defence.

The project set out to:

1. Turn the dragon dance into the core mechanic, not just the artwork.
2. Be learnable in under a minute, with a safe practice round.
3. Stay varied through new enemy types, a boss every third wave and a choice of upgrades.
4. Run in a browser with no backend and no game engine.

## Festival theme and concept

**Festival: Lunar New Year (春节), with the dragon dance (舞龙) at its centre.**

The festival marks a fresh start, celebrated with family, lanterns and parades. In many communities, dragon dancers move to the beat of drums as a wish for good fortune. In the game, Ember’s winding body is the dancing dragon, and the courtyard is her parade route.

| Festival element | In the game |
| --- | --- |
| Dragon dance | You steer a long, segmented dragon and coil it to catch spirits |
| Lanterns | Lantern borders frame the courtyard |
| Red envelopes (Hongbao 红包) | Pickup that gives points and recharges Dash |
| Dumplings (饺子) | Pickup that restores a heart |
| Pearls | Pickup that makes the dragon longer, echoing the pearl that leads the dance |
| Firecrackers | Spirit that explodes when caught and damages those nearby |
| Red and gold | The main colours of the dragon and interface |

## Features

- Loop-capture combat with a live dashed preview that turns **green** when a spirit is inside
- Dash move with a cooldown bar and brief invulnerability
- Four spirit types, including a telegraphed charger and a boss with a health bar
- Endless waves with a choice of 3 random blessings (from 5) between them
- Combo scoring that rewards catching several spirits without getting hit
- Guided, skippable practice round for first-time players
- Particle fireworks, shockwave rings, floating score text and screen shake
- Synthesised drum beat (faster during boss fights) and sound effects, with a mute button
- Festival finale with fireworks after the first boss, then endless play
- Dash button on touch devices
- Pause menu, run summary and a high score saved in the browser
- Fills the window and renders sharply on high-DPI screens

## How to play

### Goal

Catch the number of spirits shown for each wave. Survive as long as you can and set a high score. You start with 5 hearts, and the run ends when all are lost.

### Controls

| Action | Mouse / pointer | Keyboard |
| --- | --- | --- |
| Steer | Move the pointer | `W` `A` `S` `D` or arrow keys |
| Dash | Click, or the **DASH** button on touch devices | `Space` |
| Pause / resume | **Pause** button | `Esc` or `P` |
| Mute / unmute | **Sound** button | — |

### Closing a loop

1. Steer Ember around one or more spirits.
2. Bring her head back to touch her own body.
3. Spirits inside the loop (or very near its centre) are caught.

Crossing your own body is safe. An empty loop does nothing.

## Gameplay mechanics

### Spirits

| Spirit | Appears | Health | Behaviour | Points |
| --- | --- | --- | --- | --- |
| Imp | From wave 1 | 1 | Chases Ember and speeds up each wave | 120 |
| Firecracker | From wave 1 | 1 | Chases Ember; when looped, blasts nearby spirits | 120 |
| Charger | From wave 2 | 2 | Shows a dashed warning line, then lunges | 220 |
| Boss | Every 3rd wave | 9 | Charges after a warning line and summons imps; takes 3 loops or 5 dashes, and always drops a dumpling | 800 |

A loop deals 3 damage. A dash deals 3 damage, or 2 against the boss. Bumping a spirit costs one heart and grants a short invulnerability window.

### Pickups

| Pickup | Effect | Source |
| --- | --- | --- |
| Pearl | +100 points, dragon grows by one segment | Appears in the courtyard |
| Hongbao | +250 points, cuts 0.6 s from the Dash cooldown | Courtyard and defeated spirits |
| Dumpling | +300 points, restores one heart | Dropped by the boss; rarely appears in the courtyard when you are hurt |

Nearby pickups are pulled towards Ember. They disappear after 16 seconds.

### Dash

Dash lasts 0.24 s at 2.15× speed, with a base cooldown of 1.6 s.

### Waves

| Wave | 1 | 2 | 3 | 4 | Each later wave |
| --- | --- | --- | --- | --- | --- |
| Spirits to catch | 10 | 18 | 22 | 26 | +4 |

### Blessings

| Blessing | Effect |
| --- | --- |
| 🐉 Imperial Dragon Tail | +6 segments, for wider loops |
| 💨 Wind-Rider Scales | +15% of base movement speed |
| 🔥 Phoenix Surge | 28% shorter Dash cooldown (minimum 0.65 s) |
| 💚 Jade Longevity | +1 maximum heart and restore 2 hearts |
| 🔮 Pearl Magnetism | Larger pickup pull radius |

### Scoring

On top of the points for each defeated spirit, a loop earns a bonus:

```text
bonus = spirits caught in the loop × 150 × max(1, floor(combo / 2))
```

The combo rises with every spirit caught by a loop or hit by a dash, and resets when you lose a heart.

## Screenshots

<table>
<tr>
<td align="center" width="50%"><img src="docs/screenshots/01-title.png" alt="Title screen"><br><sub><b>Title screen</b></sub></td>
<td align="center" width="50%"><img src="docs/screenshots/02-tutorial.png" alt="Practice round"><br><sub><b>Practice round</b></sub></td>
</tr>
<tr>
<td align="center" width="50%"><img src="docs/screenshots/03-gameplay.png" alt="Closing a loop"><br><sub><b>Closing a loop</b></sub></td>
<td align="center" width="50%"><img src="docs/screenshots/06-boss.png" alt="The Great Spirit"><br><sub><b>The Great Spirit</b></sub></td>
</tr>
<tr>
<td align="center" width="50%"><img src="docs/screenshots/05-upgrade.png" alt="Choosing a blessing"><br><sub><b>Choosing a blessing</b></sub></td>
<td align="center" width="50%"><img src="docs/screenshots/07-finale.png" alt="Festival finale"><br><sub><b>Festival finale</b></sub></td>
</tr>
<tr>
<td align="center" width="50%"><img src="docs/screenshots/04-pause.png" alt="Pause menu"><br><sub><b>Pause menu</b></sub></td>
<td align="center" width="50%"><img src="docs/screenshots/08-game-over.png" alt="Run summary"><br><sub><b>Run summary</b></sub></td>
</tr>
</table>

<div align="center"><img src="docs/screenshots/09-mobile.png" alt="Touch layout with Dash button" width="260"><br><sub><b>Touch layout with Dash button</b></sub></div>

## Technology stack

| Area | Tool |
| --- | --- |
| Language | TypeScript (strict mode) |
| Rendering | HTML5 Canvas 2D API |
| Interface | HTML and CSS overlay |
| Audio | Web Audio API |
| Storage | `localStorage` (high score, tutorial status) |
| Build and dev server | Vite 6 |
| Package manager | npm |

There are no runtime dependencies; TypeScript and Vite are used only for development.

## System architecture

The game runs entirely on the client. `DragonGame` owns the state and loop, and reports changes to `UIManager` through callbacks. The UI calls public methods on the game in return.

```mermaid
flowchart LR
    Input[Mouse and keyboard] --> Game[DragonGame<br/>state and game loop]
    Input --> UI[UIManager<br/>HUD and menus]
    UI -- start, pause, upgrade --> Game
    Game -- HUD, phase, game over --> UI
    Game --> Canvas[Canvas 2D]
    Game --> FX[ParticleSystem]
    FX --> Canvas
    Game --> Audio[DragonAudio<br/>Web Audio]
    Game <--> Store[(localStorage)]
```

**Each frame** (`requestAnimationFrame`, with delta time capped at 50 ms):

1. Read input and move the head.
2. Pull the body segments along behind it.
3. Check for a closed loop.
4. Update spawns, pickups, spirits, collisions and effects.
5. Render the scene and update the HUD.

**Game phases:** `title`, `tutorial`, `playing`, `upgrade`, `paused`, `gameover`, `finale`.

**Loop detection:** when the head comes within 28 px of a body segment (skipping the first eight), the segments between them form a polygon. A ray-casting point-in-polygon test finds the spirits inside, with a 55 px tolerance around the centre.

## Technical highlights

- **Loops from movement:** the body trail becomes a polygon, tested with ray casting, so any loop shape works.
- **Forgiving capture:** a tolerance around the loop’s centre and a live green preview make near misses readable.
- **Frame-based timing:** movement uses delta time, capped to avoid jumps after a stalled frame.
- **No media files for play:** graphics are drawn on the canvas and audio is synthesised.
- **Separated concerns:** game logic, interface, audio and particles live in separate modules with shared types.

## Project structure

```text
.
├── docs/
│   └── screenshots/          # Images used in this README
├── public/
│   └── favicon.svg
├── src/
│   ├── audio/
│   │   └── DragonAudio.ts    # Synthesised drums and sound effects
│   ├── engine/
│   │   └── ParticleSystem.ts # Particles, rings, floating text
│   ├── game/
│   │   └── DragonGame.ts     # Loop, physics, spirits, waves, rendering
│   ├── styles/
│   │   └── main.css          # HUD and menu styling
│   ├── types/
│   │   └── game.ts           # Shared TypeScript types
│   ├── ui/
│   │   └── UIManager.ts      # HUD and overlay screens
│   └── main.ts               # Entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── LICENSE
└── README.md
```

## Installation and execution

### Prerequisites

- [Node.js](https://nodejs.org/) 18, 20, or 22 and later
- npm (bundled with Node.js)
- A modern desktop browser

### Run locally

```bash
git clone https://github.com/akshitamanikchandra-dev/Dragon-Coil-Game.git
cd Dragon-Coil-Game
npm install
npm run dev
```

Open the address shown in the terminal (usually `http://localhost:5173`).

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Check types without building |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |

### Deployment

The build is a static site. On Vercel, Netlify or Render, use `npm run build` as the build command and `dist` as the output directory. The app expects to be served from the domain root. For GitHub Pages, change `base` in `vite.config.ts` to `'/Dragon-Coil-Game/'` and update the favicon path in `index.html`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| No sound | Click inside the page first (browsers block audio until you interact), and check the **Sound** button |
| Practice round does not appear | It shows only once. Clear the site’s local storage to see it again |
| Blank page after opening `index.html` directly | Run `npm run dev` or `npm run preview` instead |

## Known limitations

- Designed for desktop play with a mouse or keyboard; touch devices are supported but not fully tested.
- High scores are stored per browser; there is no online leaderboard.
- Background audio is a drum beat only.

## Credits and references

**Author:** Akshita Manik Chandra

| Resource | Use | License |
| --- | --- | --- |
| [Cinzel](https://fonts.google.com/specimen/Cinzel) | Display font, loaded from Google Fonts | SIL Open Font License |
| [Inter](https://fonts.google.com/specimen/Inter) | Interface font, loaded from Google Fonts | SIL Open Font License |
| [Vite](https://vite.dev/) | Build tool | MIT |
| [TypeScript](https://www.typescriptlang.org/) | Language and compiler | Apache 2.0 |

In-game graphics are drawn with canvas code, and sound effects are generated with the Web Audio API, so no external image or audio files are used. Emoji icons are rendered by the player’s system font.

**References:** [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) · [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

## License

Released under the [MIT License](LICENSE).