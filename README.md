# RETRO RUSH: Highway Legends

A 3D arcade motorcycle racer with a 1990s feel, built with React, TypeScript and Three.js. It plays on desktop (keyboard or gamepad) and on phones (touch buttons).

## Features
- **Quick Race, Career, Endless and Time Trial** modes. Career has 6 championships with 3 races each; finish top 3 to unlock the next.
- **8 original motorcycles** with different top speed, acceleration, handling, braking and stability. The numbers drive the physics.
- **Garage**: rotate and zoom a 3D bike, repaint it, buy bikes with coins, equip one.
- **Traffic** (cars, vans, trucks, buses, motorbikes) that always leaves a way through; **AI riders** in four personalities (beginner, balanced, aggressive, expert) that read traffic, change lanes and make mistakes.
- **Boost** that charges from coins and near misses. **Achievements**, **settings**, **pause menu**, versioned **save data**.
- Six environments: countryside, sunset, desert, mountain, coast and neon city.
- All sound (engine, effects, music) is synthesised at start-up. No third-party audio or models are used.

## Screenshots
Add your own captures to `docs/` and link them here.

## Tech stack
React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, Three.js, React Three Fiber, Drei, Framer Motion, Howler.js, Lucide, Vitest.

## Install and run
```
npm install
npm run dev        # development server
npm run build      # type-check and production build into dist/
npm run preview    # serve the production build
npm run test       # unit tests
```

## Controls
| Key | Action |
|---|---|
| W / Up | Accelerate |
| S / Down | Brake |
| A / Left, D / Right | Steer |
| Shift | Boost |
| Esc | Pause |
| R | Restart |

Keys can be rebound in Settings. Gamepad: stick or D-pad steers, RT or A accelerates, LT or B brakes, X or RB boosts, Start pauses.

## Mobile
Touch buttons appear on touch devices: LEFT and RIGHT on one side, GAS, BRAKE and BOOST on the other. Buttons use pointer capture, so several can be held at once, and the page never scrolls or zooms during play. Landscape is best; portrait also works. Settings offer auto-accelerate and swapping the sides.

## Architecture
```
src/game/engine       World.ts is the whole race simulation (no React, no Three). GameLoop.ts steps it at a fixed 60 Hz.
src/game/motorcycle   physics, input controller, bike model
src/game/traffic      traffic pool and collision checks
src/game/ai           rider behaviour and personalities
src/game/environment  road, terrain, sky, per-environment props
src/game/systems      boost, rewards, achievements, audio
src/stores            Zustand stores: game flow, player save, settings
src/components        menus, garage, HUD, touch controls
src/data              bikes, tracks, championships, achievements
```
The loop runs inside the Three.js frame callback and writes to plain objects. React only receives a HUD snapshot about 12 times a second, so the game never re-renders UI per frame. The road is drawn relative to the player and bent with a shared function, so physics and visuals agree. Scenery uses instanced meshes with vertex colours, traffic uses a fixed pool, and quality settings change resolution, antialiasing, draw distance and effects.

## Persistence
Saves live in `localStorage` under `retro-rush-save` (version 2) and settings under `retro-rush-settings`. Every load is validated and repaired, so a corrupted save falls back to safe defaults.

## Testing
`npm run test` covers acceleration, steering, braking, boost, collisions, rewards, race completion, restart reset, traffic fairness, AI behaviour, input handling, save repair, persistence and screen flow.

## Deployment
`npm run build` produces a static `dist/` folder (relative paths) that can be hosted on any static host: Netlify, Vercel, GitHub Pages or an S3 bucket.

## Asset credits
Everything is original: 3D models are built from code, music and effects are generated in the browser. Fonts: Orbitron and Russo One (SIL Open Font License) via Fontsource.

## Future improvements
Rapier collision for rider-to-rider contact, ghost laps for time trial, weather, online leaderboards, more languages (the UI already reads text through `src/utils/i18n.ts`).
