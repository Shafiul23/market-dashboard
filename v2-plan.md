# Market Dashboard v2 plan

Make the engineering behind the BTC–GBP order book visible. A visitor should be able to watch the book change, inspect what the browser is doing and follow a decision back to the journal.

## How to pick this up again

Each checkbox is one proposed commit. Use the bold text as its subject. The rest describes the change and how to check it. Work down the list at your own pace. Every section ends at a useful stopping point. No deadline or obligation to finish the list.

- Before starting, read the last journal entry and find the first open box. Keep unfinished experiments out of the public navigation.
- Include focused tests with the behaviour they cover. With Node 24, run `npm run lint`, `npm test` and `npm run build` for code changes. Check visible changes in both themes and at phone width. Keep unrelated cleanup separate.
- Tick the box in the same commit. If the diff needs two independent explanations, split the box first. A failed experiment with a written conclusion is a valid result.
- **Shaf writes [journal.md](journal.md) by hand.** Agents must leave it untouched. When journaling, capture the question, what changed, one observation and what remains uncertain. Include a test, screenshot or measurement where useful. A short note is enough.
- For performance claims, use the same production build settings, machine, browser, viewport and input before and after. Save the baseline before rerunning `npm run perf -- --repeat 3` because the latest report is overwritten. Record variation and correctness alongside speed. See the [existing protocol](src/dev/benchmark-fixtures.md).

## 1. Publish the journal

- [ ] **1.1 Inventory journal entries.** Parse the existing numbered step headings into a build-time manifest. Preserve opening prose and source order. Test that no section disappears, including headings inside fenced examples that should remain code.
- [ ] **1.2 Give entries stable addresses.** Add a sidecar catalogue keyed by step with a slug, display title and optional topics. Start with one titled entry and fall back to the original heading for the rest. Reject duplicate slugs and keep URLs stable across title edits.
- [ ] **1.3 Render one entry safely.** Load Markdown on demand with raw HTML disabled. Resolve relative repo links and style code, lists and long lines. Check a real code-heavy entry on a narrow screen.
- [ ] **1.4 Add journal navigation.** Link the dashboard to a chronological index and article pages. Handle direct loads, back, unknown slugs and return to dashboard. Verify a refreshed production preview link and avoid opening a socket on a journal-only visit.
- [ ] **1.5 Title the existing entries.** Read each step and give it a descriptive title and topic in the catalogue. Review the index alone to see whether someone can find the reason for the 500 ms publish interval. Shaf can proofread individual entries separately as he revisits them.
- [ ] **1.6 Add article navigation.** Show previous and next entries plus section links where headings exist. Verify keyboard focus and the first and last entries.
- [ ] **1.7 Search the journal locally.** Lazy-load a generated index of titles, topics and body text. Show matching excerpts, a clear control and an empty state. Test a term found only in body text and restore the query on Back.

**Pause here.** Share a direct article link from the hosted site. Journal idea — Which decision was hardest to discover from the dashboard alone?

## 2. Measure the existing dashboard

- [ ] **2.1 Record the current baseline.** Run the existing offline baseline and stress cases. Summarise environment, commit, budgets and results in a short performance note. Check final book verification before interpreting any timing.
- [ ] **2.2 Add bounded metric windows.** Implement counters and rolling percentiles with an injected monotonic clock. Test empty windows, expiry, reset and a long burst with fixed storage.
- [ ] **2.3 Count the feed pipeline.** Instrument [bookFeed](src/feed/bookFeed.ts) for received messages, applied level changes and changed-book publications. Test one multi-change message and a heartbeat. Keep metrics off the React update path.
- [ ] **2.4 Measure update freshness.** Carry a local sequence and receipt time through to a dashboard commit probe. Test two coalesced updates. Label latest receipt to DOM commit separately from the CLI’s scheduled arrival metric and from screen paint.
- [ ] **2.5 Sample frame intervals.** Use animation frame timestamps for callback rate and p95 interval. Exclude hidden periods and reset on resume. Test 60 Hz, 120 Hz and a long background gap. Keep these distinct from book publications.
- [ ] **2.6 Expose a low-frequency diagnostics snapshot.** Subscribe independently of [useOrderBook](src/hooks/useOrderBook.ts). Stop optional probes on unsubscribe. Test that starting and stopping inspection neither reconnects the feed nor adds book renders. Compare overhead against 2.1.

**Pause here.** Explain how many changes reached the book between two screen updates.

## 3. Let visitors inspect performance

- [ ] **3.1 Add a diagnostics drawer.** Extend the existing dashboard controls with a keyboard-accessible panel. Check Escape, focus return, phone scrolling and uninterrupted Start/Stop behaviour.
- [ ] **3.2 Display feed health.** Show throughput, changes, publishes, heartbeats, connection age and retry count with units. Check reconnect, stale and stopped states using fake sockets.
- [ ] **3.3 Display rendering statistics.** Show frame intervals, callback rate, book commits and freshness. Give each a plain-English definition. Show unavailable or warming up instead of misleading zeros.
- [ ] **3.4 Plot recent performance.** Reuse one bounded sparkline for frame time and message rate. Include text summaries. Freeze chart updates when closed and verify the charts do not trigger dashboard renders.
- [ ] **3.5 Show device hints.** Report viewport, pixel ratio and supported capability hints locally. Omit unknown fields, label estimates and test with missing browser APIs. Avoid collecting device identifiers.
- [ ] **3.6 Link metrics to decisions.** Point publication cadence and reconnect help to the relevant journal slugs. Check links at build time and verify returning to a running book without creating another feed.

**Pause here.** A visitor can now follow a live number to its explanation. What did opening the drawer cost?

## 4. Compare three visual directions

- [ ] **4.1 Set up a development-only scene.** Use a lazy-loaded Three.js canvas with a seeded synthetic sequence containing a persistent wall, a removal and a moving spread. Use dashboard theme colours. Confirm the normal dashboard downloads no graphics code.
- [ ] **4.2 Prototype the landscape.** Plot fixed GBP price buckets across, BTC size vertically and elapsed history into depth. Mark the newest slice and check the wall stays at the same price as the mid moves.
- [ ] **4.3 Prototype the terminal.** Use the same sequence and scales with crisp stepped bars, restrained lighting and price labels. Check whether the removal is easier to locate on a phone.
- [ ] **4.4 Prototype the experimental view.** Try shader highlights or particles for changes in displayed size. Test reduced motion. L2 reductions alone cannot identify trades or cancellations.
- [ ] **4.5 Choose a direction.** Compare screenshots, readability, frame intervals and interaction on Chrome on the M1 Air and a phone where available. Record what was actually tested. Keep one candidate or stop if none explains the book clearly.

**Pause here.** The comparison itself is a journal entry. The public dashboard still works independently of the experiment.

## 5. Separate market data from drawing

- [ ] **5.1 Lock down publication behaviour.** Extend fake-socket tests around the first snapshot, unchanged intervals, a burst within 500 ms and a stale attempt after reconnect. Assert final quantities and publication counts before refactoring.
- [ ] **5.2 Isolate the published book projection.** Reuse the existing feed controller. Extract only the conversion needed for a stable read-only view at publication time. Test that later updates cannot mutate a previous view. Keep Big.js precision in the engine.
- [ ] **5.3 Share one publication across consumers.** Let the table and a test visualiser observe the same revision without separate sockets. Keep subscription identities stable in React. Mount, unmount and remount under Strict Mode and check cleanup.
- [ ] **5.4 Add a draw scheduler.** Read the latest published revision on demand outside React. Coalesce redundant redraws, invalidate on interaction and sleep when idle. Test that skipped draws never skip feed updates. Recheck the original benchmark budgets.

**Pause here.** Keep the existing 500 ms default until a measured use case warrants changing it. Which work scales with messages and which scales with frames?

## 6. Keep a bounded liquidity history

- [ ] **6.1 Define one depth slice.** Group levels on a fixed GBP grid using existing grouping rules. Store bid and ask quantities separately with a timestamp and origin. Test boundary prices, empty buckets, removal and conservation of in-range BTC.
- [ ] **6.2 Bound the history buffer.** Implement a fixed-capacity circular buffer with reusable numeric storage for display only. Test wraparound and chronological reads. Document bytes per slice × capacity including both sides.
- [ ] **6.3 Sample at a fixed cadence.** Begin with one sample every 500 ms from the latest valid publication, including unchanged live intervals. Test quiet periods and bursts with fake time. Never invent samples across stale or hidden gaps.
- [ ] **6.4 Handle discontinuities.** Mark gaps on disconnect and clear incompatible history on regrouping, grid recentering or source changes. Check that a stationary wall never slides into a different price bucket and old attempts cannot append.
- [ ] **6.5 Inspect a known sequence.** Feed the prototype scenario through the real buffer. Compare oldest and newest slices to expected quantities after multiple wraps and verify storage plateaus.

**Pause here.** Document the history retained for a chosen memory budget and what events between samples are invisible.

## 7. Ship one 3D liquidity view

- [ ] **7.1 Add an opt-in view switch.** Keep the table available. Lazy-load the selected scene behind a development flag first. Test loading, unsupported graphics and import failure with the table still usable.
- [ ] **7.2 Draw one real slice.** Bind the newest sample to reusable geometry or instances. Compare several bid and ask buckets with the table at matching grouping and revision.
- [ ] **7.3 Draw historical slices.** Update only the changed buffer region where practical. Show time direction, gap markers and a labelled quantity scale. Verify wraparound with the known sequence.
- [ ] **7.4 Support touch and keyboard navigation.** Add bounded orbit, zoom and reset. Keep ordinary page scrolling possible. Verify portrait rotation, resize and reduced motion.
- [ ] **7.5 Inspect a bucket.** On tap or pointer selection show side, price range, BTC size and sample age in accessible text. Clear expired selections. Confirm values against a fixed slice.
- [ ] **7.6 Freeze the view.** Hold a bounded copy while the live feed continues. Label the frozen timestamp and jump to current data on resume. Test a freeze longer than buffer capacity.
- [ ] **7.7 Expose graphics cost.** Add scene FPS, draw calls, triangles and texture counts to diagnostics where supported. Mark idle frames separately. Verify counts stabilise after repeated view switches.
- [ ] **7.8 Recover and release resources.** Dispose geometry, materials, listeners and pending frames on exit. Simulate context loss and provide a table fallback and retry without restarting the feed.
- [ ] **7.9 Release the chosen view.** Remove unused experiments and enable the switch after checking both themes, phone layout, desktop performance and the original table benchmark. Record any untested devices.

**Pause here.** Can a visitor identify where liquidity disappeared and verify the quantity without relying on colour?

## 8. Adapt to slower devices

- [ ] **8.1 Define measured quality presets.** Use the scene results to choose pixel ratio caps, optional effects and draw rates. Start conservatively when capability hints are missing. Test that all presets preserve identical book data.
- [ ] **8.2 Detect sustained overload.** Compare active frame intervals with the intended draw budget. Ignore idle, hidden, loading and resize samples. Test that a spike does nothing and persistent misses lower one tier.
- [ ] **8.3 Allow cautious recovery.** Require a longer stable window and cooldown before trialling a higher tier. Roll back a failed trial. Test alternating loads and a capped display where faster callbacks are impossible.
- [ ] **8.4 Apply changes in place.** Adjust resolution and effects without remounting the feed. Respect reduced motion and pause hidden rendering. Verify the same final book and history across a quality change.
- [ ] **8.5 Add Auto and manual controls.** Show active tier, last reason, observed frame budget and effect of the change in diagnostics. Test manual lock, return to Auto and unsupported settings.
- [ ] **8.6 Validate on mobile.** Repeat a fixed scene on desktop and phone with Auto and fixed quality. Record frame times, readability, orientation changes and background recovery. Tune one threshold only if the comparison warrants it.

**Pause here.** Write up a specific downgrade and whether it actually improved interaction.

## 9. Replay a session and benchmark it

The repo already runs synthetic baseline and stress workloads through the real dashboard. Preserve that CLI and its budgets. Replay is for exploring a sequence. A benchmark fixes the input and settings so a change can be evaluated fairly.

- [ ] **9.1 Define the replay format.** Specify version, product, initial snapshot and ordered raw messages with relative monotonic offsets. Validate malformed inputs, decreasing offsets and equal-time ordering. Include heartbeats for the existing watchdog.
- [ ] **9.2 Bundle one small synthetic session.** Derive a deterministic sequence from the existing seeded fixture in a development script. Store expected final quantities and event count. Label it synthetic and load only on request. Check the live bundle excludes the full stress fixture.
- [ ] **9.3 Implement a virtual playback clock.** Schedule from absolute offsets with play, pause, restart and 0.5×, 1×, 2× speeds. Test late callbacks, paused time and speed changes without losing or duplicating events.
- [ ] **9.4 Connect replay to the feed.** Reuse the benchmark’s in-memory transport pattern and drive heartbeat expiry and publication timers from replay time. Verify a long pause causes no reconnect. Compare final quantities at every speed.
- [ ] **9.5 Switch sources safely.** Dispose the previous session, clear history and reject late callbacks. Test live → replay → live with fake sockets. Assert replay alone opens no exchange connection.
- [ ] **9.6 Expose playback controls.** Show a persistent synthetic replay label, progress, speed, play/pause and restart. Stop cleanly at the end. Check phone controls and distinguish playback pause from freezing the camera view.
- [ ] **9.7 Add one repeatable browser run.** Use fixed input, speed, grouping, view and quality with Auto disabled. Reset state, warm up, then measure against real elapsed time. Keep late events and flag hidden tabs, interruptions or incorrect final state as invalid.
- [ ] **9.8 Summarise results in diagnostics.** Report workload version, settings, processed count, elapsed time, p95 freshness and frame intervals. Separate browser measurements from CLI-only metrics. Test a valid run, cancellation and a failed correctness check.
- [ ] **9.9 Publish a reproducible comparison.** Repeat the same workload before and after one isolated rendering change. Report variation, final-state checks and limitations alongside the existing CLI results. Keep a negative result if the change did not help.

**Pause here.** A visitor can replay a deterministic example and you can defend a performance claim with evidence. Real recordings, scrubbing, a scenario library and alternative engines can wait for a concrete question.
