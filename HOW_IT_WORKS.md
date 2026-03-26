# 🎂 How the Birthday Puzzle Website Works

A complete explanation of the codebase — architecture, game logic, UI system, and deployment.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [File Structure](#file-structure)
3. [How the Page Loads](#how-the-page-loads)
4. [The Modal (Birthday Welcome Screen)](#the-modal)
5. [The Header & Game State](#the-header--game-state)
6. [Block Puzzle Game](#block-puzzle-game)
7. [Memory Card Game](#memory-card-game)
8. [Scoring & Hearts System](#scoring--hearts-system)
9. [Win Condition & Celebration](#win-condition--celebration)
10. [Sound Engine](#sound-engine)
11. [Confetti System](#confetti-system)
12. [CSS Theme System](#css-theme-system)
13. [Animations & Transitions](#animations--transitions)
14. [GitHub Pages Deployment](#github-pages-deployment)

---

## Project Overview

This is a **100% static website** — no server, no framework, no build step. It is a birthday gift game for Amrita consisting of two mini-games (a block puzzle and a memory card game). Completing both games with enough score and hearts unlocks a personal birthday message.

**Technology stack:**
- HTML5 — structure
- Vanilla CSS — styling, animations
- Vanilla JavaScript — game logic, audio, state management
- Canvas API — block puzzle rendering
- Web Audio API — sound effects
- GitHub Actions — automatic deployment to GitHub Pages

---

## File Structure

```
birthday-puzzle/
│
├── index.html              ← Single page containing all HTML
├── .nojekyll               ← Tells GitHub Pages to skip Jekyll processing
├── README.md               ← Repo readme
│
├── css/
│   └── style.css           ← All styles, animations, and responsive rules
│
├── js/
│   ├── audio.js            ← Web Audio API sound effects engine
│   ├── confetti.js         ← Canvas-based confetti particle system
│   ├── block-puzzle.js     ← Block puzzle game (9×9 grid, drag & drop)
│   ├── memory-game.js      ← Memory card matching game
│   └── main.js             ← Global state (score, hearts), modal, game switcher
│
└── .github/
    └── workflows/
        └── deploy.yml      ← Auto-deploys to GitHub Pages on push
```

---

## How the Page Loads

1. The browser loads `index.html`.
2. Google Fonts (`Playfair Display`, `Nunito`) are fetched from CDN.
3. `css/style.css` is applied — the page fades in with a page-load animation.
4. The 5 JavaScript files are loaded **in order** (each depends on the previous):
   - `audio.js` → `confetti.js` → `block-puzzle.js` → `memory-game.js` → `main.js`
5. `DOMContentLoaded` fires and calls `Main.init()`, which:
   - Wires up the **"Let's Play!"** button click handler
   - Wires up the **🔊 sound toggle** button

At this point the birthday modal is visible and both games are paused.

---

## The Modal

**File:** `index.html` (structure) + `css/style.css` (animation)

The birthday welcome screen (`#birthday-modal`) starts with class `modal-overlay active`. When the user clicks **"Let's Play!"**:

```
start-btn click
  → removes .active, adds .hidden from modal-overlay
  → calls BlockPuzzle.init()   ← initialises the canvas game
  → calls MemoryGame.init()    ← builds the card grid
```

The modal uses a CSS spring animation (`modal-enter` keyframe) to slide in, and a breathing gold border glow (`border-glow` keyframe) that plays continuously.

---

## The Header & Game State

**File:** `js/main.js`

`Main` is a private IIFE module that owns all shared state:

| Variable | Purpose |
|---|---|
| `totalScore` | Cumulative points from both games |
| `hearts` | Hearts collected (max 5) |
| `winTriggered` | Prevents double-triggering the win screen |
| `activeGame` | Which panel is currently shown |

**Key functions:**

- `Main.addScore(pts)` — increments score, animates the counter, triggers `score` sound
- `Main.addHeart()` — fills the next empty heart, plays a warm chime
- `Main.setHeartsTo(n)` — used by Block Puzzle to set hearts from a milestone calculation
- `Main.checkWinCondition()` — fires `triggerCelebration()` if score ≥ 100 AND hearts = 5

**Game switching** (`switchGame(game)` in `main.js`):

Uses a two-phase CSS animation crossfade:
1. Outgoing panel gets `.panel-leaving` → CSS fade-out + slide-up plays (280ms)
2. On `animationend`, panel is hidden; incoming panel is shown with `.panel-entering` → fade-in + slide-down plays (380ms)

---

## Block Puzzle Game

**File:** `js/block-puzzle.js` | Rendered via **Canvas API**

### Grid

A 9×9 grid (`ROWS = COLS = 9`) stored as a 2D array. Each cell is either `0` (empty) or a colour string like `"#8b5e3c"` (filled).

### Pieces

Three "next pieces" are always visible in the side panel. Pieces are tetromino-style shapes defined as 2D arrays of 1s and 0s. They are grouped by difficulty per level:
- **Level 1** — 8 simpler shapes (3-cell, 2×2 square, S/Z shapes)
- **Level 2** — 16 shapes (adds 4-cell lines and L-shapes)
- **Level 3** — 22 shapes (adds 5-cell pieces and complex L/T combos)

### Drag & Drop

The game uses **two canvases**:
- `#bp-canvas` — the 9×9 play grid
- `#bp-pieces` — the next-pieces sidebar

**Mouse/touch flow:**
1. `mousedown` / `touchstart` on `#bp-pieces` → `startDrag()` picks a piece
2. `mousemove` / `touchmove` on `#bp-canvas` → `moveDrag()` updates cursor pos + redraws
3. `mouseup` / `touchend` → `endDrag()` tries to place the piece

On drop, `canPlaceAt(shape, row, col)` validates the placement. If valid:
- Piece is written into the grid with `placePiece()`
- `clearLines()` scans all rows and columns — full ones are cleared and score is awarded
- If all 3 pieces are used, 3 new random pieces are generated
- Level-up milestone: when `linesCleared >= levelDef.target`

### Rendering

`render()` calls two functions on every frame:
- `drawGrid()` — draws every cell with a wood-block bevel effect using highlight/shadow fills
- `drawDragPiece()` — draws a **ghost** (semi-transparent) on the grid showing where the piece will land, plus the floating piece following the cursor

### Levels

| Level | Name | Lines to Clear | Colour Palette |
|---|---|---|---|
| 1 | Forest Path | 3 | Browns, greens, gold |
| 2 | Golden Meadow | 6 | Golds, deep greens |
| 3 | Twilight Garden | 9 | Purple, teal, red added |

---

## Memory Card Game

**File:** `js/memory-game.js` | Rendered via **DOM (CSS 3D flip)**

### Grid

Cards are `<div class="mem-card">` elements inserted dynamically into `#memory-grid`. Each card has two faces:
- `.mem-card-back` — shown by default (brown with a ✦ motif)
- `.mem-card-front` — the emoji face, rotated 180° and hidden behind via `backface-visibility: hidden`

### Flip Mechanic

CSS `transform: rotateY(180deg)` on `.mem-card.flipped` reveals the front face. The parent grid has `perspective: 1000px` for a 3D feel.

### Match Logic

```
flipCard(card, index)
  if 1st card flipped → add to flipped[]
  if 2nd card flipped:
    moves++
    if emojis match → add .matched to both, award score + heart
    else → wait 900ms, remove .flipped from both
```

- Every 2 matches → `Main.addHeart()`
- Every match → `Main.addScore(15)`
- All pairs matched → level complete, check win

### Levels

| Level | Name | Pairs | Grid |
|---|---|---|---|
| 1 | Nature | 6 | 4×3 |
| 2 | Birthday | 8 | 4×4 |
| 3 | Games | 10 | 5×4 |

---

## Scoring & Hearts System

Both games feed into the same shared counters in `main.js`:

| Action | Score | Hearts |
|---|---|---|
| Block puzzle — clear 1 row/column | +10 | — |
| Block puzzle — every `target÷3` lines | — | +1 (up to 3) |
| Block puzzle — level complete | — | +1 |
| Memory — match a pair | +15 | — |
| Memory — every 2 matches | — | +1 |
| Memory — level complete | — | +1 |

**Win condition:** `score >= 100` AND `hearts == 5` → celebration triggers.

---

## Win Condition & Celebration

**Files:** `js/main.js`, `js/confetti.js`, `index.html`

When both win conditions are met:
1. `triggerCelebration()` removes `.hidden` from `#celebration-overlay`
2. `Confetti.start()` launches the particle system on `#confetti-canvas`
3. `Audio.celebrate()` plays a "Happy Birthday" melody using Web Audio oscillators

The celebration card shows a personal birthday message. The "Play Again 🎮" button calls `restartGame()`, which stops confetti, resets all state, and reinitialises both games.

---

## Sound Engine

**File:** `js/audio.js` | Uses **Web Audio API**

All sound is synthesised in real-time — no audio files required. The engine uses `OscillatorNode` + `GainNode`:

| Sound | Trigger | Waveform | Description |
|---|---|---|---|
| `place()` | Piece placed | triangle | Short soft tap |
| `clearRow()` | Row cleared | triangle | Ascending 4-note chime |
| `flip()` | Card flipped | sine | Single soft click |
| `match()` | Cards matched | triangle | 3-note chord |
| `heartEarned()` | Heart collected | sine | Rising two-note ding |
| `score()` | Score added | triangle | Quick tick |
| `restart()` | Game restarted | triangle | Two descending notes |
| `celebrate()` | Win condition | triangle | "Happy Birthday" melody |

The sound button (`#sound-btn`) toggles `enabled` in the module. When off, all `playTone()` calls return early.

---

## Confetti System

**File:** `js/confetti.js` | Uses **Canvas API**

120 particles are created, each with random:
- Position, velocity, rotation, size, colour, shape (`rect` / `circle` / `heart`)
- Gravity and horizontal drift

Each frame, `update()` applies physics and `draw()` renders the shape. Particles that fall off screen are recycled. Alpha fades to 0 as particles approach the bottom 30% of the screen for a smooth fade-out.

---

## CSS Theme System

**File:** `css/style.css`

All colours are defined as CSS custom properties in `:root`:

```css
:root {
  --brown-deep, --brown-mid, --brown-warm  ← dark to light browns
  --tan, --cream, --cream-dark             ← warm neutral tones
  --gold, --gold-light, --gold-bright      ← three gold tones
  --heart-red, --heart-full                ← heart colours
  --green-leaf, --green-light, --sage      ← botanical greens
  --shadow, --shadow-deep                  ← earthy transparencies
  --radius-sm/md/lg                        ← border radius scale
}
```

This makes the earthy palette consistent everywhere — buttons, modals, canvas backgrounds, and particles all reference these tokens.

---

## Animations & Transitions

| Animation | Element | Description |
|---|---|---|
| `page-fade-in` | `body` | 600ms fade + 6px slide on first load |
| `modal-enter` | `.modal-card` | Spring overshoot: translateY + scale |
| `border-glow` | `.modal-card` | Breathing gold box-shadow every 3.5s |
| `float` | Crown emoji | Y axis + rotation float |
| `title-shimmer` | Modal title | Brown → gold colour pulse |
| `name-glow` | Subtitle | Gold pulse + letter-spacing expand |
| `btn-shimmer` | CTA button | White streak sweep every 2.8s |
| `warm-pulse` | Active switcher | Box-shadow breathes with gold |
| `panel-fade-in/out` | Game panels | Crossfade on game switch |
| `progress-shimmer` | Progress bar | Moving white highlight |
| `heart-appear` | Filled hearts | Scale pop + rotation on earn |
| `score-bump` | Score counter | Scale burst + glow |
| `heart-pulse` | Celebration hearts | Gentle scale oscillation |
| `match-celebrate` | Matched cards | Quick scale pop on match |

All animations respect `@media (prefers-reduced-motion: reduce)` — duration drops to 0ms for users who need it.

---

## GitHub Pages Deployment

**File:** `.github/workflows/deploy.yml`

The workflow triggers on every push to `main`. It copies the project directory contents to the GitHub Pages branch and publishes them. The site is served at:

```
https://<your-username>.github.io/<repository-name>/
```

The `.nojekyll` file in the root tells GitHub Pages **not** to run Jekyll** processing, which would otherwise ignore files starting with `_` and may mishandle the `js/` and `css/` directories on some configurations.

**No subscription needed** — GitHub Pages is free for public repositories. ✅
