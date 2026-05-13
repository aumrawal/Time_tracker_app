# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start Vite dev server + Electron (hot reload)
npm run build        # Vite production build → dist/
npm run build:mac    # Vite build + electron-builder arm64 DMG → dist-electron/
```

No linter or test suite is configured.

## Architecture

Two processes communicate via IPC:

**Main process** (`electron/main.js`) — creates the window, owns the `electron-store` instance, and exposes two IPC handlers: `store:get` and `store:set`. `backgroundThrottling: false` is set intentionally so the timer stays accurate when the window is minimised.

**Renderer process** (React/Vite) — has no Node access. Reaches the store exclusively through `window.store.get(key)` / `window.store.set(key, value)`, both of which return Promises and must be awaited. This bridge is registered in `electron/preload.js` via `contextBridge`.

### State ownership

`App.jsx` holds two pieces of global state and does the daily elapsed reset on mount:
- `weeklyTargets` — passed down to `TimeTracker` (for progress bars) and `Allocator` (for sliders). Allocator calls `onTargetsChange` which writes back to the store.
- `ready` — gate that prevents rendering until the store init completes.

### TimeTracker timer design

`TimeTracker.jsx` uses a **wall-clock reference timestamp** rather than counting `setInterval` ticks. On every clock-in, `clockInTimestampRef` is set to `Date.now()` and `elapsedAtClockInRef` captures the pre-existing accumulated seconds for that project. The interval then recomputes `elapsed[id] = elapsedAtClockIn + floor((Date.now() - clockInTimestamp) / 1000)` each tick. This means missed ticks (JS event loop pressure, display sleep) never cause drift.

Four refs prevent stale closures in the async clock-out path:
- `elapsedRef` — mirrors `elapsed` state; read in `doClockOut` for the final persisted value
- `sessionLogRef` — mirrors `sessionLog` state; read in `doClockOut` to prepend entries
- `elapsedAtClockInRef` — baseline seconds at clock-in for the active project
- `clockInTimestampRef` — `Date.now()` at clock-in; used to compute wall-clock duration

`doClockOut` is a plain async function (not `useCallback`) so it always closes over current render state when called from user-event handlers.

### Data layer

`src/data/constants.js` is the single source of truth for `PROJECTS`, `TRACKER_PROJECTS`, `SCHEDULE`, `PRIORITIES`, and `PRINCIPLES`. Never duplicate project definitions inline. `constants.js` is a plain `.js` file — keep it JSX-free. `PRINCIPLES` entries use `{ boldPhrase, rest }` shape; `Strategy.jsx` renders the bold part with `<strong>`.

Store keys: `elapsed` (daily seconds per project), `lastResetDate` (ISO date), `sessionLog` (array, capped at 100), `weeklyTargets` (hours for ml/net/learn).

### Styling

All styles are inline React objects — no CSS files, no Tailwind. Colour tokens: background `#0f0f13`, card `#1a1a24`, border `#2a2a38`, text `#e8e6f0`, muted `#888`. Project colours come from `PROJECTS` in constants.js.
