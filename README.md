# Agent Run Panel — JcurveIQ Frontend Assessment

A live-updating React component that visualises a multi-agent AI research pipeline unfolding in real time. Built with React 18, Tailwind CSS 3, and Vite.

---

## Getting Started

### Prerequisites

- Node.js 18+ (check with `node -v`)
- npm 9+ (bundled with Node)

### Install and run

```bash
# Clone or unzip the project, then:
cd agent-run-panel
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Switching Between Fixtures

Two fixtures are included:

| Fixture | What it covers |
|---|---|
| **Success** | Full run: sequential task, parallel group with retry + cancel, synthesis, final output |
| **Error** | Partial run: some tasks complete, two in flight when `run_error` fires, one never started |

### In the UI

On the idle screen, click:
- **▶ Run success fixture** — plays the full happy path
- **⚠ Run error fixture** — plays the failure scenario

While a run is active, the same buttons appear in the top nav bar. Click either to stop the current run and replay from the beginning.

Click **↺ Reset** to return to the idle state.

### Replay speed

The `_delay` field on each event controls timing (milliseconds from run start). To make the mock faster during development, reduce all `_delay` values proportionally in `mock/fixtures/run_success.json` or `mock/fixtures/run_error.json`.

---

## Project Structure

```
/
├── src/
│   ├── components/
│   │   ├── AgentRunPanel.jsx      # Root panel, fixture control
│   │   ├── RunHeader.jsx          # Query, status badge, elapsed time
│   │   ├── TaskList.jsx           # Renders tasks and parallel groups
│   │   ├── TaskCard.jsx           # Individual task card with expand
│   │   ├── ParallelGroup.jsx      # Groups tasks with same parallel_group
│   │   ├── CoordinatorThoughts.jsx # Collapsible coordinator reasoning
│   │   ├── FinalOutput.jsx        # Prominent final research output
│   │   └── IdleState.jsx          # No-run empty state
│   ├── hooks/
│   │   └── useAgentRun.js         # useReducer state machine for run lifecycle
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── mock/
│   ├── MockEventEmitter.js        # setTimeout-driven fixture replayer
│   └── fixtures/
│       ├── run_success.json       # Full happy-path fixture (14 steps)
│       └── run_error.json         # Error fixture (partial run)
├── DECISIONS.md                   # Design decisions for ambiguous requirements
├── README.md
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Architecture Notes

### State machine (`useAgentRun.js`)

All run state lives in a single `useReducer`. Each incoming event maps to a case in the reducer. Key design choices:

- **Task records** are keyed by `task_id` in a map for O(1) lookup; a separate `taskOrder` array preserves insertion order for rendering.
- **Error history** on each task tracks failed → retry sequences. When a task transitions from `failed` back to `running`, the last error entry is marked `recovered: true`. This lets the UI distinguish a task that failed-and-recovered from one that failed permanently.
- **Partial outputs** are accumulated as an array. The final output (`is_final: true`) is also stored separately on the task for quick access.
- **Agent thoughts** are stored both globally (for the coordinator thoughts panel) and on individual tasks (for in-card display).

### Mock emitter (`MockEventEmitter.js`)

A simple class that schedules each fixture event with `setTimeout` using the `_delay` field. `_delay` is stripped before the event reaches the reducer. The emitter exposes `start()` and `stop()` — `stop()` clears all pending timers, preventing state updates after a fixture is swapped mid-run.

---

## Known Gaps (given more time)

1. **Accessibility** — No ARIA live regions for screen readers. A running agent panel should announce status changes to assistive technology. `aria-live="polite"` on the task list and `role="status"` on the run header would be the starting points.

2. **Animation on task entry** — New tasks appear instantly. A subtle slide-in or fade-in when `task_spawned` fires would reinforce the real-time feel.

3. **Timestamps on events** — Tool calls and outputs don't show their wall-clock time. Adding relative timestamps (e.g. "+3.2s") would help analysts audit the timeline.

4. **Quality score visualisation** — The quality score is currently shown as a percentage number. A small bar or ring indicator would be more scannable.

5. **Persistent fixture preference** — The selected fixture resets on page reload. Storing the last-used fixture in `localStorage` would be a minor UX improvement.

6. **Error fixture partial results** — The error fixture currently ends cleanly on `run_error`. A real error UX would surface whatever partial outputs are available and clearly flag which tasks never completed.
