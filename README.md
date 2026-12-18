# 🏍️ RETRO RUSH: Highway Legends

<div align="center">

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D-black?style=for-the-badge&logo=three.js&logoColor=white)
![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-000000?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-State-2C3E50?style=for-the-badge)
![Howler.js](https://img.shields.io/badge/Howler.js-Audio-FF6B6B?style=for-the-badge)
![Vitest](https://img.shields.io/badge/Vitest-0A9EDC?style=for-the-badge&logo=vitest&logoColor=white)
![Zero Assets](https://img.shields.io/badge/Zero-Third_Party_Assets-4CAF50?style=for-the-badge)

**A 3D arcade motorcycle racer with a 1990s feel.**

*Desktop (keyboard or gamepad) and phones (touch buttons) — original bikes, original sounds, original tracks.*

[✨ Features](#-features) • [🚀 Install and Run](#-install-and-run) • [🎮 Controls](#-controls) • [🏗️ Architecture](#-architecture) • [🧪 Testing](#-testing)

</div>

---

## 📖 Overview

**RETRO RUSH: Highway Legends** is a **3D arcade motorcycle racer** with a **1990s feel**, built with **React, TypeScript, and Three.js**.

### Core Idea

> **Original bikes. Original tracks. Original sounds.**
>
> **No third-party audio or models** — **everything is generated in code.**

### The Race Loop

```mermaid
flowchart LR
    Menu["🏠 Menu<br/>pick a mode"] --> Race["🏁 Race<br/><em>6 vehicles in traffic</em>"]
    Race --> Traffic["🚗 Dodge traffic<br/><em>always a way through</em>"]
    Race --> AI["🤖 Rival riders<br/><em>4 personalities</em>"]
    Race --> Coins["🪙 Collect coins<br/><em>+ near misses</em>"]
    Coins --> Boost["⚡ Boost<br/><em>charges from coins</em>"]
    Boost --> Finish["🏆 Finish<br/>top 3 unlocks next"]
    Finish --> Garage["🔧 Garage<br/><em>repaint · buy · equip</em>"]
    Garage --> Menu

    style Menu fill:#61DAFB,color:#000
    style Race fill:#FF6B6B,color:#fff
    style Traffic fill:#FFB454,color:#000
    style AI fill:#8B5CF6,color:#fff
    style Coins fill:#FFD700,color:#000
    style Boost fill:#22C55E,color:#fff
    style Finish fill:#0EA5E9,color:#fff
    style Garage fill:#0f3460,color:#fff
```

---

## ✨ Features

<div align="center">

| 🎮 Four Game Modes | 🏆 Career Mode |
|:---:|:---:|
| **Quick Race · Career · Endless · Time Trial** | **6 championships with 3 races each** — **finish top 3 to unlock the next** |
| **🏍️ 8 Original Motorcycles** | **🔧 Garage** |
| **Different top speed, acceleration, handling, braking, and stability** — **the numbers drive the physics** | **Rotate and zoom a 3D bike · repaint it · buy bikes with coins · equip one** |
| **🚗 Traffic** | **🤖 AI Riders** |
| **Cars · vans · trucks · buses · motorbikes** — **always leaves a way through** | **Four personalities — beginner, balanced, aggressive, expert** — **read traffic, change lanes, make mistakes** |
| **⚡ Boost** | **🏆 Achievements & Settings** |
| **Charges from coins and near misses** | **Pause menu** · **Versioned save data** · **Rebindable keys** |
| **🌄 Six Environments** | **🔊 Synthesized Audio** |
| **Countryside · sunset · desert · mountain · coast · neon city** | **Engine, effects, and music** — **all synthesized at startup** — **no third-party audio or models** |

</div>

---

## 🛠️ Tech Stack

<div align="center">

| Library | Role |
|:-------:|------|
| **React 19** | UI |
| **TypeScript** | Language |
| **Vite** | Build tool |
| **Tailwind CSS 4** | Styling |
| **Zustand** | State |
| **Three.js** | 3D rendering |
| **React Three Fiber** | React renderer for Three.js |
| **Drei** | R3F helpers |
| **Framer Motion** | Animation |
| **Howler.js** | Audio |
| **Lucide** | Icons |
| **Vitest** | Testing |

</div>

---

## 🚀 Install and Run

```bash
npm install
npm run dev        # development server
npm run build      # type-check and production build into dist/
npm run preview    # serve the production build
npm run test       # unit tests
```

---

## 🎮 Controls

### ⌨️ Keyboard

<div align="center">

| Key | Action |
|:---:|--------|
| **W / Up** | Accelerate |
| **S / Down** | Brake |
| **A / Left · D / Right** | Steer |
| **Shift** | Boost |
| **Esc** | Pause |
| **R** | Restart |

</div>

> 💡 **Keys can be rebound in Settings.**

### 🎮 Gamepad

<div align="center">

| Input | Action |
|:-----:|--------|
| **Stick or D-pad** | Steer |
| **RT or A** | Accelerate |
| **LT or B** | Brake |
| **X or RB** | Boost |
| **Start** | Pause |

</div>

### 📱 Mobile

> **Touch buttons appear on touch devices.**

<div align="center">

| Side | Buttons |
|:----:|---------|
| **One side** | **LEFT** and **RIGHT** |
| **Other side** | **GAS · BRAKE · BOOST** |

</div>

### 🛡️ Touch Design

> **Buttons use pointer capture, so several can be held at once** — **and the page never scrolls or zooms during play.**

### ⚙️ Mobile Settings

> **Landscape is best; portrait also works.**
>
> **Settings offer auto-accelerate and swapping the sides.**

---

## 🏗️ Architecture

### System Overview

```mermaid
flowchart TB
    subgraph ENGINE["⚙️ Engine (No React · No Three)"]
        World["World.ts<br/><em>the whole race simulation</em>"]
        Loop["GameLoop.ts<br/><em>steps at fixed 60 Hz</em>"]
    end

    subgraph GAME["🎮 Game Modules"]
        Motorcycle["motorcycle/<br/>physics · input controller<br/>bike model"]
        Traffic["traffic/<br/>pool · collision checks"]
        AI["ai/<br/>rider behaviour<br/>and personalities"]
        Environment["environment/<br/>road · terrain · sky<br/>per-environment props"]
        Systems["systems/<br/>boost · rewards<br/>achievements · audio"]
    end

    subgraph STORES["💾 Stores"]
        Zustand["Zustand stores<br/>game flow · player save<br/>settings"]
    end

    subgraph UI["🖥️ UI"]
        Components["components/<br/>menus · garage · HUD<br/>touch controls"]
    end

    subgraph DATA["📦 Data"]
        Data["data/<br/>bikes · tracks<br/>championships · achievements"]
    end

    ENGINE --> GAME
    GAME --> STORES
    STORES --> UI
    DATA --> GAME

    style ENGINE fill:#8B5CF6,color:#fff
    style GAME fill:#FF6B6B,color:#fff
    style STORES fill:#FFB454,color:#000
    style UI fill:#61DAFB,color:#000
    style DATA fill:#22C55E,color:#fff
```

### 📂 Project Structure

```
retro-rush/
├── src/
│   ├── game/
│   │   ├── engine/         World.ts (the whole race simulation,
│   │   │                   no React, no Three)
│   │   │                   GameLoop.ts (steps it at fixed 60 Hz)
│   │   ├── motorcycle/     physics · input controller · bike model
│   │   ├── traffic/        traffic pool and collision checks
│   │   ├── ai/             rider behaviour and personalities
│   │   ├── environment/    road · terrain · sky
│   │   │                   per-environment props
│   │   └── systems/        boost · rewards · achievements · audio
│   │
│   ├── stores/             Zustand stores: game flow,
│   │                       player save, settings
│   ├── components/         menus · garage · HUD · touch controls
│   ├── data/               bikes · tracks · championships
│   │                       achievements
│   └── utils/              i18n.ts
```

### Design Principles

<div align="center">

| Principle | Implementation |
|:---------:|---------------|
| **🧠 Simulation is React-free and Three-free** | **`World.ts` is the whole race simulation** — **testable without a renderer** |
| **⏱️ Fixed 60 Hz step** | **`GameLoop.ts` steps the simulation at a fixed rate** — **independent of render frame rate** |
| **📊 HUD is throttled** | **React only receives a HUD snapshot about 12 times a second** — **no per-frame UI re-renders** |
| **🛣️ Physics and visuals agree** | **The road is drawn relative to the player and bent with a shared function** — **so physics and visuals agree** |
| **🎨 Everything is procedural** | **3D models are built from code** · **music and effects are generated in the browser** |
| **🚗 Traffic always leaves a way through** | **The traffic system guarantees a passable lane** |
| **🤖 AI reads traffic** | **Riders read traffic, change lanes, and make mistakes** |
| **💾 Save repair** | **Every load is validated and repaired** — **a corrupted save falls back to safe defaults** |
| **⚙️ Quality settings** | **Resolution, antialiasing, draw distance, and effects are all configurable** |

</div>

### 🎯 The Architecture in One Sentence

> **The loop runs inside the Three.js frame callback and writes to plain objects** — **React only receives a HUD snapshot about 12 times a second.**

### 🎨 Rendering Optimizations

<div align="center">

| Technique | Purpose |
|:---------:|---------|
| **Instanced meshes with vertex colors** | **Scenery is cheap** |
| **Fixed traffic pool** | **No allocation during play** |
| **Quality settings** | **Resolution · antialiasing · draw distance · effects** |

</div>

---

## 💾 Persistence

<div align="center">

| Data | Key |
|:----:|-----|
| **Saves** | **`retro-rush-save`** *(version 2)* |
| **Settings** | **`retro-rush-settings`** |

</div>

> ✅ **Every load is validated and repaired** — **a corrupted save falls back to safe defaults.**

---

## 🧪 Testing

```bash
npm run test
```

### What the Test Suite Covers

<div align="center">

| Area | Coverage |
|:----:|:--------:|
| **Acceleration** | ✅ |
| **Steering** | ✅ |
| **Braking** | ✅ |
| **Boost** | ✅ |
| **Collisions** | ✅ |
| **Rewards** | ✅ |
| **Race completion** | ✅ |
| **Restart reset** | ✅ |
| **Traffic fairness** | ✅ |
| **AI behavior** | ✅ |
| **Input handling** | ✅ |
| **Save repair** | ✅ |
| **Persistence** | ✅ |
| **Screen flow** | ✅ |

</div>

---

## 🚢 Deployment

> **`npm run build` produces a static `dist/` folder** *(relative paths)* — **can be hosted on any static host.**

<div align="center">

| Host | Method |
|:----:|--------|
| **Netlify** | Drag and drop |
| **Vercel** | `npx vercel` |
| **GitHub Pages** | Push and enable Pages |
| **S3** | Upload `dist/` |

</div>

---

## 🎨 Asset Credits

> **Everything is original.**
>
> **3D models are built from code** · **music and effects are generated in the browser.**

**Fonts:** **Orbitron** and **Russo One** *(SIL Open Font License)* via Fontsource.

---

## 🗺️ Roadmap

### ✅ Current

- [x] React 19 + TypeScript + Vite foundation
- [x] Three.js with React Three Fiber, Drei, Framer Motion, Howler.js, and Lucide
- [x] Tailwind CSS 4 styling and Zustand state management
- [x] **Quick Race, Career, Endless, and Time Trial** modes
- [x] **Career with 6 championships, 3 races each, top-3 unlock**
- [x] **8 original motorcycles** with distinct stats
- [x] **Garage** — 3D rotate and zoom, repaint, buy with coins, equip
- [x] **Traffic** — cars, vans, trucks, buses, motorbikes that always leave a way through
- [x] **AI riders** with four personalities — beginner, balanced, aggressive, expert
- [x] AI reads traffic, changes lanes, and makes mistakes
- [x] **Boost** charged from coins and near misses
- [x] **Achievements**
- [x] **Settings** — including rebindable keys, auto-accelerate, and side swap
- [x] **Pause menu**
- [x] **Versioned save data** with validation and repair
- [x] **Six environments** — countryside, sunset, desert, mountain, coast, neon city
- [x] **All sound synthesized at startup** — engine, effects, music
- [x] **No third-party audio or models**
- [x] **Desktop keyboard controls** with rebinding
- [x] **Gamepad support** — stick/D-pad, RT, LT, X, Start
- [x] **Mobile touch controls** — LEFT/RIGHT, GAS/BRAKE/BOOST with pointer capture
- [x] **Page never scrolls or zooms during play**
- [x] **Auto-accelerate and side-swapping** in settings
- [x] **React-free, Three-free simulation** in `World.ts`
- [x] **Fixed 60 Hz step** in `GameLoop.ts`
- [x] **HUD snapshot at ~12 Hz** — no per-frame React re-renders
- [x] **Road drawn relative to the player and bent with a shared function** — physics and visuals agree
- [x] **Instanced meshes with vertex colors** for scenery
- [x] **Fixed traffic pool**
- [x] **Quality settings** — resolution, antialiasing, draw distance, effects
- [x] **Save repair** — corrupted saves fall back to safe defaults
- [x] **Vitest test suite** covering physics, traffic, AI, saves, and screen flow
- [x] **Static `dist/` deployable to any host**

### 🔜 Future Improvements

- [ ] **Rapier collision for rider-to-rider contact**
- [ ] **Ghost laps for Time Trial**
- [ ] **Weather**
- [ ] **Online leaderboards**
- [ ] **More languages** — the UI already reads text through `src/utils/i18n.ts`
- [ ] **Additional motorcycles** beyond the current 8
- [ ] **Additional environments** beyond the current 6
- [ ] **Additional championships** beyond the current 6
- [ ] **Additional achievements**
- [ ] **Replays** — watch and share your best runs

---

## 🤝 Contributing

Contributions are welcome. Please:

1. Fork the repository
2. **Keep the simulation React-free and Three-free** — `World.ts` must remain testable without a renderer
3. **Keep the fixed 60 Hz step** — physics must be deterministic
4. **Keep the HUD snapshot throttled** — no per-frame React re-renders
5. **Keep physics and visuals in agreement** — shared road-bending function
6. **Keep traffic fair** — always a way through
7. **Keep saves versioned** — validate and repair on load
8. **Keep everything procedural** — no third-party audio or models
9. **Keep desktop, gamepad, and touch parity**
10. Submit a Pull Request

### Guidelines

- **Never let the simulation depend on the render frame rate**
- **Never break the HUD throttling**
- **Never claim a save is valid without validation**
- **Never break the save compatibility** without a migration path
- **Never add a required external asset**
- **Never present a stub as a feature**

---

## 📜 License

MIT — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- **Three.js and React Three Fiber** — for 3D that feels like React
- **Howler.js** — for reliable audio playback
- **Every arcade racer that ever made you feel like a legend on a highway** — this one's for you

---

<div align="center">

### 🏍️ RIDE. DODGE. BOOST. WIN.

**A 3D arcade motorcycle racer with a 1990s feel.**

**Original bikes. Original tracks. Original sounds.**

<br>

> 🎮 **Desktop · gamepad · touch** — **all three supported.**

<br>

⭐ If RETRO RUSH made you feel like a legend, consider giving it a star.

<br>

[⬆ Back to Top](#️-retro-rush-highway-legends)

</div>
