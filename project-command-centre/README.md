# Project Command Centre

A personal productivity desktop app for macOS built with Electron + React. Helps manage three concurrent projects alongside a part-time job with time tracking, priority management, and weekly hour allocation.

---

## Features

- **Tracker** — Clock in/out per project with live timers, daily progress bars, and a session log
- **Priorities** — Ordered priority stack with badges and a decision rule for when tasks compete
- **Schedule** — Weekly time-block grid (10am–1am, night-owl optimised)
- **Allocator** — Interactive sliders to set weekly hour targets; persists across sessions
- **Strategy** — Six focus principles for staying on track

## Tech Stack

- **Electron 28** — native macOS wrapper
- **React 18** — UI (Vite for dev/build)
- **electron-store** — persistent JSON storage (no server, fully local)
- All styling is inline React styles — no CSS framework

## Projects Tracked

| Project | Colour | Default Weekly Target |
|---|---|---|
| ML Project | Purple `#6c63ff` | 18h |
| Networking | Amber `#f59e0b` | 8h |
| Legal AI Research | Green `#22c55e` | 8h |
| Part-time Job | Pink `#ff6b8a` | 12h (fixed) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- macOS (Apple Silicon M4 recommended)

### Install & Run

```bash
# Clone and enter the project
cd project-command-centre

# Install dependencies
npm install

# Start dev server (Vite + Electron with hot reload)
npm run dev
```

### Build

```bash
# Build macOS app (arm64 DMG + ZIP → dist-electron/)
npm run build:mac
```

The built `.dmg` will be in `dist-electron/`. Drag **Command Centre** into Applications to install.

> **First launch note:** Since the app isn't code-signed, macOS will block it. Right-click → **Open** → **Open** to bypass the one-time warning.

---

## Project Structure

```
project-command-centre/
├── electron/
│   ├── main.js          — Electron main process + IPC handlers
│   └── preload.js       — contextBridge (exposes window.store to renderer)
├── src/
│   ├── App.jsx          — Tab shell, daily reset logic, weekly targets state
│   ├── components/
│   │   ├── TimeTracker.jsx   — Clock in/out, session log, progress bars
│   │   ├── Priorities.jsx    — Priority stack cards
│   │   ├── Schedule.jsx      — Weekly grid table
│   │   ├── Allocator.jsx     — Hour sliders + stacked bar
│   │   └── Strategy.jsx      — Focus principles
│   └── data/
│       └── constants.js      — PROJECTS, SCHEDULE, PRIORITIES, PRINCIPLES
├── index.html
├── vite.config.js
└── package.json
```

---

## Data & Persistence

All data is stored locally via `electron-store` at:
```
~/Library/Application Support/project-command-centre/config.json
```

| Key | Type | Description |
|---|---|---|
| `elapsed` | `{ ml, net, learn, job }` (seconds) | Cumulative daily time per project |
| `lastResetDate` | ISO date string | Triggers auto-reset of elapsed at midnight |
| `sessionLog` | Array (max 100) | Full session history across days |
| `weeklyTargets` | `{ ml, net, learn }` (hours) | User-set targets from Allocator |

Daily elapsed resets automatically when the date changes. Session log is never cleared by the reset — use the **Clear all** button in the Tracker if needed.

---

## How the Timer Works

The timer uses a **wall-clock reference timestamp** (not tick counting) to compute elapsed time. This means:

- Accuracy is maintained even if the window is minimised or the display sleeps
- `backgroundThrottling` is disabled in Electron so timers are never deprioritised
- Duration stored in the session log always matches the actual wall-clock time of the session
