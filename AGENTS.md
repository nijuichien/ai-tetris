# AI-Tetris

## Structure

Svelte 5 + Vite 8 Tetris game — all code in this directory.

```
ai-tetris/
├── src/
│   ├── App.svelte       ← all game UI + state + canvas rendering
│   ├── main.js          ← Svelte 5 mount() entrypoint
│   ├── lib/
│   │   ├── constants.js ← board size, tetromino shapes/colors
│   │   └── gameLogic.js ← collision, rotation, line clearing, merge
│   └── app.css
├── package.json
├── vite.config.js
└── jsconfig.json
```

## Commands

```bash
npm run dev       # Vite dev server (HMR)
npm run build     # Production build → dist/
npm run preview   # Preview production build
```

**No lint, typecheck, or test scripts are defined.** If you add tooling, wire it into `package.json` scripts.

## Key Technical Details

- **Svelte 5** (not 4): uses `$state`, `$:` reactive statements, `mount()` API. Do not use Svelte 4 patterns (`new App()`, `$:` with stores).
- **Canvas rendering**: game board is drawn on `<canvas>`, not DOM elements. The `draw()` and `drawNext()` functions handle all rendering. Do not add DOM-based game rendering.
- **No TypeScript**: pure JS with `jsconfig.json` (`checkJs: true`). Do not add `.ts` files.
- **Single-component architecture**: all game logic, state, and UI live in `App.svelte`. Game logic helpers are extracted to `src/lib/`.

## Game Controls

- Arrow keys: move/rotate
- Space: hard drop
- P / Escape: pause
- Enter: restart after game over

## Conventions

- Neon/cyberpunk visual theme — use vibrant colors, gradients, glassmorphism effects.
- `Orbitron` font for headings, `Inter` for body text (loaded via Google Fonts in `<svelte:head>`).
- Blocks store their color string on the board array (not `1`), so each piece retains its color after locking.
