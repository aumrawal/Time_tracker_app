# Project Command Centre — CLAUDE.md

## What This App Is

A personal productivity desktop app for macOS (via Electron + React) called **Project Command Centre**. It helps the user manage three concurrent projects alongside a part-time job, with five tabs:

1. **⏱ Tracker** — manual clock-in/clock-out time tracker per project
2. **Priorities** — ordered priority list with badges and decision rule
3. **Schedule** — weekly time-block grid (10am–1am schedule, night owl)
4. **Allocator** — interactive sliders to set weekly hour targets per project
5. **Strategy** — 6 principles for staying focused

---

## Tech Stack

- **Electron** — wraps the app as a native macOS `.app`
- **React 18** — UI framework (Vite for dev server + build)
- **No CSS framework** — all styling is inline React styles (dark theme, `#0f0f13` background)
- **electron-store** — persistent JSON storage for time logs and allocator settings across sessions
- **Node.js 18+** required

---

## Project Structure

```
project-command-centre/
├── CLAUDE.md                  ← this file
├── package.json
├── vite.config.js
├── electron/
│   ├── main.js                ← Electron main process
│   └── preload.js             ← context bridge (exposes storage API to renderer)
└── src/
    ├── main.jsx               ← React entry point
    ├── App.jsx                ← root component (tab shell + state)
    ├── components/
    │   ├── TimeTracker.jsx    ← clock in/out, session log, daily summary
    │   ├── Priorities.jsx     ← priority list cards
    │   ├── Schedule.jsx       ← weekly grid
    │   ├── Allocator.jsx      ← sliders + progress bars
    │   └── Strategy.jsx       ← principles list
    └── data/
        └── constants.js       ← PROJECTS, DAYS, SLOTS, SCHEDULE, PRIORITIES, PRINCIPLES
```

---

## Data & Persistence

All persistence goes through `electron-store` via the preload context bridge. The renderer accesses it as `window.store`.

### Keys stored in electron-store

| Key | Type | Description |
|-----|------|-------------|
| `elapsed` | `{ ml, net, learn, job }` (numbers, seconds) | Cumulative time per project for the current day |
| `lastResetDate` | `string` (ISO date, e.g. `"2026-05-12"`) | Used to auto-reset `elapsed` at midnight / next day |
| `sessionLog` | `Array<SessionEntry>` (max 100) | Full session history |
| `weeklyTargets` | `{ ml, net, learn }` (numbers, hours) | User-adjusted weekly targets from Allocator sliders |

### SessionEntry shape
```js
{
  id: "ml" | "net" | "learn" | "job",
  label: string,
  color: string,
  textColor: string,
  start: string,       // "HH:MM"
  end: string,         // "HH:MM"
  date: string,        // ISO date "YYYY-MM-DD"
  duration: number,    // seconds
}
```

### Daily reset logic
On app load (and on `App` mount), compare today's ISO date to `lastResetDate`. If different, reset `elapsed` to `{ ml:0, net:0, learn:0, job:0 }` and update `lastResetDate`. Do NOT clear `sessionLog` on reset — it accumulates indefinitely (capped at 100 entries).

---

## Projects (source of truth)

Defined in `src/data/constants.js`. Do not duplicate inline.

```js
export const PROJECTS = [
  { id:"ml",    label:"ML Project",        color:"#6c63ff", light:"#6c63ff22", border:"#6c63ff55", textColor:"#a29bfe" },
  { id:"net",   label:"Networking",        color:"#f59e0b", light:"#f59e0b22", border:"#f59e0b44", textColor:"#fbbf24" },
  { id:"learn", label:"Legal AI Research", color:"#22c55e", light:"#22c55e22", border:"#22c55e44", textColor:"#4ade80" },
  { id:"job",   label:"Part-time Job",     color:"#ff6b8a", light:"#ff4d6d22", border:"#ff6b8a44", textColor:"#ff9eb0" },
  { id:"rest",  label:"Rest / Buffer",     color:"#2a2a38", light:"#1e1e28",   border:"#2a2a38",   textColor:"#555"   },
];
export const TRACKER_PROJECTS = PROJECTS.filter(p => p.id !== "rest");
```

Weekly targets (defaults, overridable by user via Allocator):
- ML Project: 18h
- Networking: 8h
- Legal AI Research: 8h
- Part-time Job: 12h (fixed, not slider-adjustable)

---

## TimeTracker Component — Behaviour Spec

- Only one project can be active at a time (`activeId` state)
- Clock In on a new project while another is running → **auto clock-out** the previous one first, log the session, then clock in the new one
- Clock Out → saves session to `sessionLog` via `window.store`, clears `activeId`
- Reset (↺) → zeroes that project's elapsed seconds; if it was active, stops the ticker first
- Timer ticks every 1 second via `setInterval` in a `useEffect` that depends on `activeId`
- On unmount or activeId change, always `clearInterval`
- **Active banner** at top of tracker tab: shows pulsing dot, project name, live `HH:MM:SS`, Clock Out button
- **Progress bar** per card: `elapsed[id] / weeklyTarget * 100`, capped at 100%, turns green (`#22c55e`) when target is met
- **Daily total bar**: stacked proportional bar across all four projects, with per-project breakdowns below
- **Session log**: most-recent-first, shows project name, start → end times, duration. "Clear all" button wipes log (also clears from store)

---

## Allocator Component — Behaviour Spec

- Three sliders: ML (6–30h), Networking (2–20h), Legal AI (2–20h)
- Part-time job is fixed at ~12h — shown as a label, no slider
- Stacked bar shows proportional split across the three project sliders only
- Warning conditions:
  - `totalProjectHours + 12 > 50` → overcommit warning (red)
  - `mlH < 10` → ML underfunded warning (amber)
- Slider values persist to `window.store` key `weeklyTargets` on every change
- On mount, load from store (fall back to defaults if not set)
- The weekly target values from this component feed the progress bars in TimeTracker

---

## Schedule Component

Static data — no interactivity needed beyond rendering. The grid is:
- Rows: Morning (10am–1pm), Afternoon (1–5pm), Evening (5–9pm), Night (9pm–1am)
- Columns: Mon–Sun
- Colour-coded blocks using PROJECTS colour system

---

## Electron Main Process Notes

- Window size: `1000 × 700`, resizable, `minWidth: 800`, `minHeight: 600`
- `titleBarStyle: "hiddenInset"` for macOS native feel
- `backgroundColor: "#0f0f13"` to avoid white flash on load
- `webSecurity: false` only in development
- No external URLs loaded — purely local renderer
- Use `contextIsolation: true` and `nodeIntegration: false`; expose storage via preload

### Preload bridge (expose to renderer as `window.store`)
```js
contextBridge.exposeInMainWorld("store", {
  get: (key) => ipcRenderer.invoke("store:get", key),
  set: (key, value) => ipcRenderer.invoke("store:set", key, value),
});
```

---

## Styling Rules

- Background: `#0f0f13`
- Card background: `#1a1a24`, border: `#2a2a38`
- Body text: `#e8e6f0`, muted: `#888`, very muted: `#555`
- All styling is **inline React styles** — no CSS files, no Tailwind, no CSS modules
- Border radius for cards: `12px`; buttons: `8px`; dots: `50%`
- Font: `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- Monospace (timers): `monospace`
- Active state indicator: pulsing dot via `@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }`

---

## Build & Run Commands

```bash
# Install dependencies
npm install

# Dev (Electron + Vite hot reload)
npm run dev

# Build macOS .app
npm run build:mac
```

### package.json scripts expected
```json
{
  "main": "electron/main.js",
  "scripts": {
    "dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "build": "vite build",
    "build:mac": "npm run build && electron-builder --mac"
  }
}
```

### electron-builder config (in package.json)
```json
{
  "build": {
    "appId": "com.aum.commandcentre",
    "productName": "Command Centre",
    "mac": {
      "category": "public.app-category.productivity",
      "target": ["dmg", "zip"]
    },
    "directories": {
      "output": "dist-electron"
    }
  }
}
```

---

## Known Issues / Gotchas

- The original Claude.ai artifact version used in-memory state only (no persistence). The Electron version must wire all state reads/writes through `window.store` (electron-store via preload IPC).
- `doClockOut` in TimeTracker uses a closure over `elapsed` state — in the Electron version, ensure the store write uses the latest elapsed value, not a stale closure. Prefer passing elapsed as argument or reading from a ref.
- The `PRINCIPLES` array in the original JSX used inline JSX (`<strong>` tags) inside objects. In the Electron version, convert these to plain strings with a `bold` field, or keep JSX but ensure constants.js is a `.jsx` file.
- On macOS Apple Silicon (M4), ensure `electron-builder` targets `arm64` or `universal` to avoid Rosetta overhead.

---

## Future Enhancements (do not implement unless asked)

- Weekly session history view (group log by date)
- macOS menu bar mini-widget showing active project + live timer
- Native macOS notifications when a weekly target is hit
- CSV export of session log
- Editable project names and colours
