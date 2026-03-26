# 🎂 Birthday Block Puzzle Quest

A birthday-themed browser game website featuring **Block Puzzle** and **Memory Cards**, built with pure HTML/CSS/JS — ready to deploy on GitHub Pages.

---

## 🎮 Features

- **Block Puzzle** — 3 levels with increasing difficulty (Forest Path → Golden Meadow → Twilight Garden)
- **Memory Card Game** — 3 themed levels (Nature → Birthday → Games)
- **Birthday Modal** — Animated welcome screen with crown, shimmer text, and challenge message
- **Hearts System** — Earn hearts by clearing rows and matching cards
- **Win Celebration** — Confetti explosion + birthday fanfare at 100 pts + 5 hearts
- **Soft Sound Effects** — Web Audio API tones for placement, matches, clears, celebration
- **Earthy Elegant Theme** — Deep browns, warm golds, sage greens — no generic pastels

---

## 🚀 Deploy to GitHub Pages

### Option A — GitHub Actions (Automatic)

1. Create a new repository on GitHub
2. Upload all files (keep folder structure intact)
3. Go to **Settings → Pages**
4. Under **Build and deployment**, set Source to **GitHub Actions**
5. Push to `main` — it auto-deploys!

### Option B — Manual gh-pages

1. Push files to a repository
2. Go to **Settings → Pages**
3. Set Source: **Deploy from a branch**
4. Branch: `main` / Root: `/ (root)`
5. Save — your site will be live at `https://yourusername.github.io/repo-name`

---

## 📁 File Structure

```
index.html
css/
  style.css
js/
  audio.js       — Web Audio sound engine
  confetti.js    — Canvas particle confetti
  block-puzzle.js — 9×9 block puzzle, 3 levels
  memory-game.js  — Memory card game, 3 levels
  main.js        — Score, hearts, win condition, game switcher
.github/
  workflows/
    deploy.yml   — Auto-deploy GitHub Action
```

---

## 🎨 Customization

**Change the birthday name/message:**
In `index.html`, find the `.modal-subtitle` and `.celebration-note` elements.

**Change win conditions:**
In `main.js`, adjust `WIN_SCORE` and `WIN_HEARTS`.

**Add a custom birthday note:**
Edit the `#celebration-note` paragraph in `index.html`.

---

Made with 💛 — earthy, elegant, and full of birthday love.
