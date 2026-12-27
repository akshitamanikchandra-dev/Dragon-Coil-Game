# DRAGON COIL — Lunar New Year Arcade

A festive, browser-based arcade game about Ember, a young dragon leading her neighborhood's Lunar New Year parade.

## Play

Guide Ember through the lantern courtyard. Catch playful spirits by steering in a loop around them and crossing your own trail to close it. The dashed trail preview turns green when a spirit is inside. Empty loops do not count. You can also Dash through nearby spirits.

### Rules

- Wave 1 asks you to catch 10 spirits; Wave 2 asks for 18; Wave 3 asks for 22. Each wave after that adds 4 to the goal. Choose one of three blessings between waves.
- Bumping a spirit costs one heart. Losing all hearts ends the run.
- Pearls grow Ember, Hongbao recharge Dash, and Dumplings restore one heart.
- Looping a Firecracker triggers a blast that can catch nearby spirits.
- The first time you play, a safe practice round teaches the loop and Dash. You can skip it.

## Controls

| Action | Mouse / Pointer | Keyboard |
| --- | --- | --- |
| Steer | Move the pointer | `W`, `A`, `S`, `D` or arrow keys |
| Dash | Click | `Space` |
| Pause / resume | HUD button | `Esc` or `P` |

## Run locally

```bash
npm install
npm run dev
```

## Build and deploy

```bash
npm run build
npm run preview
```

This is a static Vite app; no backend is required. Deploy the `dist` directory as a static site (for example, on Vercel or Render Static Sites).
