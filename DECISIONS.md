# DECISIONS.md

## 1. Agent Thoughts

**Decision:** Coordinator thoughts are shown collapsed by default under a "Coordinator reasoning" toggle at the top of the run. Task-level thoughts (e.g. from `t_005`) are shown inside the expanded TaskCard under an "Agent reasoning" section. Neither is visible by default — they require a click.

**Why:** The primary user is a financial analyst, not a developer. Their goal is to understand *what the system found*, not *how it decided to find it*. Surfacing thoughts prominently would add cognitive load and dilute the most valuable signal: the final output. However, hiding them entirely would waste a transparency opportunity that builds trust. The collapsible pattern lets curious users inspect the reasoning without forcing it on everyone. Coordinator-level thoughts are separated from task-level thoughts because they represent different scopes: one is about orchestration strategy, the other about execution reasoning.

**What would cause reconsideration:** User research showing analysts frequently open the reasoning panel, or a use case where an analyst needs to audit the coordinator's decomposition decision (e.g. regulated environments). In that case, thoughts should default to open, and a persistent preference should be stored.

---

## 2. Parallel Task Layout

**Decision:** Tasks sharing a `parallel_group` are visually grouped under a section header with a vertical left-rail line (a thin coloured bar) and a "Parallel · N tasks" label with animated dots when any task in the group is running. The group is collapsible to a set of pill-shaped summaries.

**Why:** A vertical list of tasks with no grouping implies sequential execution — that's the wrong mental model for parallelism. The left rail visually communicates "these things are happening at the same time" without requiring a horizontal Gantt-style layout that would break at mobile widths and be hard to scan. The animated bouncing dots in the group header give a live signal that work is in progress. Collapsing to pills lets the user focus on the group status rather than per-task noise when detail isn't needed.

**What would cause reconsideration:** If parallel groups grow to 6+ tasks, the vertical stacking becomes unwieldy and a compact grid or horizontal scroll within the group boundary would be preferable. Additionally, if analysts want to compare tool call timelines across parallel tasks, a timeline/Gantt view becomes worth the layout complexity.

---

## 3. Partial Outputs (`is_final: false`)

**Decision:** Intermediate partial outputs are shown inline within the TaskCard body but only as a single-line preview (line-clamp-2) while the task is still running. They appear below the agent/status metadata. When the task completes, only the final output (`is_final: true`) is shown in the expanded section. Intermediate outputs are not accumulated in a log; only the latest one is previewed.

**Why:** Partial outputs carry real signal — "Apple R&D spend: 2019 $16.2B → 2023 $29.9B" is useful context even before synthesis. But showing every intermediate update in a growing log creates clutter and draws focus away from the final result. The single-line-preview approach gives analysts a sense of what the task has found so far without interrupting their attention. When the task completes, the final output replaces the preview in the expanded body, making the canonical result clear.

**What would cause reconsideration:** If tasks emit many semantically distinct intermediate outputs (not just updated versions of the same fact), discarding all but the latest would lose value. A "Show output history" toggle that reveals all intermediate outputs in chronological order would be worth adding. Usage telemetry on whether analysts expand tasks while they're still running would inform this.

---

## 4. `cancelled` with `reason: "sufficient_data"`

**Decision:** Cancelled-sufficient-data tasks use an amber/gold colour scheme with the icon `◈` and the badge label "Sufficient data" (not "Cancelled"). The cancel message (e.g. "3 of 4 peers fetched. Coordinator proceeding with available data.") is shown inline in the card without requiring expansion. The overall visual tone is neutral-to-positive: amber is associated with information and caution, not failure.

**Why:** "Cancelled" has a strong failure connotation in most UIs. An analyst seeing a red or grey cancelled badge with no explanation might lose confidence in the output. The coordinator stopping a task early because it already has enough data is a sign of efficiency, not error. Amber communicates "noteworthy, but not a problem." The `◈` icon (a filled diamond) is distinct from both the success checkmark and the failure X, visually placing it in a separate category. Showing the message inline (without requiring expansion) ensures the analyst understands *why* without having to hunt for it.

**What would cause reconsideration:** If user testing shows amber causes anxiety in financial analysts (who may associate amber with warning states in trading dashboards), a neutral blue-grey with a different icon ("◉ Completed early") might work better. Testing with actual analyst users is the right signal here.

---

## 5. Task Dependency Display

**Decision:** Dependencies are not drawn as graph edges or listed explicitly in the UI. Instead, the rendering order of tasks naturally reflects the dependency structure: sequential tasks appear before the parallel group that depends on them, and the synthesis task (`t_005`) appears after the parallel group. The `depends_on` field is used internally to validate rendering order but is not surfaced as a UI element. The one exception: when a synthesis task depends on tasks that include a cancelled one, this is *not* flagged as incomplete — the fact that synthesis completed successfully is sufficient resolution.

**Why:** Drawing dependency arrows in a vertical list creates visual noise for a small DAG. The natural ordering of the task list (tasks appear as they are spawned, which already follows causal order) is enough for an analyst to understand the flow. Showing "depends on t_001, t_002, t_003" on every task would be repetitive and require the user to cross-reference task IDs. The cancelled-task-in-depends_on case is resolved implicitly: if the synthesis task completes with a final output and a quality score, the analyst has all the evidence they need that the cancellation was handled correctly. Flagging it as an "incomplete dependency" would be technically accurate but misleading.

**What would cause reconsideration:** If runs regularly involve non-obvious dependency structures — tasks that depend on other tasks mid-list, or branching retry paths — then a compact dependency indicator (e.g. "↳ after t_001, t_002") on each card becomes worth the space. A graph view becomes worthwhile if analysts need to audit why a task started when it did.
