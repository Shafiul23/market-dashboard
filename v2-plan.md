# Market Dashboard V2 Plan

## Vision

Make the engineering behind the BTC–GBP order book visible, understandable and
interactive.

The dashboard should demonstrate what I built, the engineering journal should
demonstrate how I think, and the Performance Lab should demonstrate how I
investigate and validate engineering decisions.

The project should be accessible to three audiences:

- **General visitors** — Understand what an order book is and how to interpret
  the application.
- **Recruiters and hiring managers** — Discover the technical challenges,
  research and engineering effort behind the project.
- **Software engineers** — Investigate architectural decisions, inspect runtime
  behaviour and reproduce performance experiments.

## Application structure

| Page                | Purpose                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| Dashboard           | Live market data, contextual explanations and runtime diagnostics          |
| Engineering Journal | Development history, research, experiments and engineering decisions       |
| Performance Lab     | Interactive benchmarks, configurable workloads and performance comparisons |
| About               | Project motivation, architecture, technology choices and relevant links    |

Only expose navigation items when their associated functionality is ready.

## Development instructions

Each checkbox represents one proposed commit. Use the bold text as its commit
subject.

- Read this plan, the latest journal entry and relevant source code before
  starting.
- Work on the first incomplete checkbox unless instructed otherwise.
- Complete one checkbox at a time. Split larger tasks into smaller commits where
  necessary.
- Explain the proposed approach, relevant technical concepts and trade-offs
  before implementation.
- After implementation, explain what changed, why it works and any alternatives
  considered.
- Recommend relevant primary documentation where useful.
- Include focused tests alongside the behaviour they cover.
- Tick the checkbox in the same commit that completes the work.
- Allow Shaf to review and understand each change before proceeding.
- Keep unrelated refactoring separate.
- Update the plan when evidence changes the proposed direction.

There is no deadline or obligation to complete the entire roadmap. Each phase
should end at a useful stopping point.

### Engineering journal ownership

**Shaf writes [journal.md](journal.md) by hand. Agents must leave its contents
untouched.**

The journal is a personal record of learning, research, experimentation and
engineering decisions.

Agents may:

- Read and analyse existing entries.
- Create separate metadata, titles, summaries and navigation.
- Identify connections between articles and application features.
- Suggest research topics, documentation and journal prompts.
- Highlight potential inaccuracies for Shaf to investigate.

Agents must not:

- Write or rewrite journal entries on Shaf's behalf.
- Invent observations, measurements, research or personal experiences.
- Remove unsuccessful experiments or alter historical conclusions.
- Attribute agent-generated reasoning to Shaf.

Preserve the original Markdown as the single source of truth.

### Design system

Use the published `@shafiul23/atoms` design system wherever appropriate.

Reuse its components, colour tokens, theme management, accessibility behaviour
and animations. Keep application-specific functionality within the dashboard
repository.

If a reusable capability is missing, identify the limitation and consider
addressing it separately in Atoms.

Preserve the existing visual identity across light and dark themes.

### Verification

Use Node 24. For code changes, run:

- `npm run lint`
- `npm test`
- `npm run build`

For visible changes, verify:

- Light and dark themes.
- Representative viewport widths of 320px, 375px, 768px and 1280px.
- Keyboard navigation, focus management and reduced motion.
- Loading, empty, stale and error states where applicable.
- Realistic content, long labels, overflow and clipping.
- Floating components near viewport boundaries.
- Direct URLs, refresh and browser navigation where applicable.

Use browser-based layout assertions and visual inspection where appropriate.
Functional tests alone do not establish visual correctness.

### Performance principles

- Preserve market data correctness and numerical precision.
- Avoid unnecessary WebSocket connections and React renders.
- Keep high-frequency processing independent of React where practical.
- Lazy-load journal content, search indexes and Performance Lab functionality.
- Bound diagnostic and historical data storage.
- Measure before optimising.
- Preserve the existing benchmark suite and verification protocol.

For performance comparisons, use consistent production builds, hardware,
browsers, viewports and workloads. Record variation and correctness alongside
speed.

Save existing results before rerunning `npm run perf -- --repeat 3` because the
latest report is overwritten.

See the [existing benchmark protocol](src/dev/benchmark-fixtures.md).

---

# Phase 1 — Introduce the project

Make the purpose of the application immediately understandable and establish the
navigation structure for V2.

- [ ] **1.1 Audit the existing visitor experience.** Review the dashboard,
      README, engineering journal and portfolio description. Identify important
      information currently hidden behind GitHub and record opportunities to
      improve discoverability.

- [x] **1.2 Expand the existing NavBar.** ~~Introduce a shared application shell.~~
      Keep the layout in Dashboard and use the existing Market dashboard brand
      as the home link. Support additional links, active page indicators, mobile
      and keyboard navigation, and keep the Atoms theme switcher.
      When the next page is ready, link to it from the NavBar so visitors can
      read about the project and browse and search the journal. Choose its name
      later. Keep unfinished pages hidden.

- [x] **1.3 Introduce client-side routing.** Establish routes for the dashboard,
      engineering journal, Performance Lab and About page. Handle browser
      history, unknown routes, direct navigation and refreshed URLs. Verify
      Cloudflare deployment compatibility.

- [x] **1.4 Add a concise project introduction.** Explain the application's
      purpose, Coinbase data source and engineering motivation. Make it clear
      that the project explores the challenges of processing and visualising
      high-frequency financial data.

- [x] **1.5 Improve the initial dashboard experience.** Explain what happens
      when the visitor starts the order book and why no data is initially
      displayed. Preserve manual connection behaviour and avoid unnecessary
      loading animations while stopped.

- [x] **1.6 Introduce a compact running state.** Reduce introductory content
      once the dashboard is active, keeping market data prominent and navigation
      accessible. Avoid layout shifts and feed remounts.

- [x] **1.7 Add an About page.** Explain the project motivation, scope,
      development process and technology choices. Include links to GitHub and
      shafiul.dev. Clarify that the application visualises market data and does
      not execute trades.

- [x] **1.8 Add page-specific metadata.** Provide meaningful titles and
      descriptions for each available page. Establish a reusable approach for
      future article and experiment metadata.

**Pause here.** Can a first-time visitor understand what the application does,
where the data comes from and why the project was built?

---

# Phase 2 — Publish the engineering journal

Transform the existing Markdown journal into a dedicated reading experience
within the application.

The journal should be independently accessible, individually shareable and
discoverable directly from the dashboard.

- [x] **2.1 Inventory the existing journal.** Identify numbered steps, substeps,
      irregular headings, experiments, opening prose, references, code blocks
      and embedded assets. Record ambiguous article boundaries before
      implementing the parser.

- [x] **2.2 Publish static articles and a journal index on demand.** Parse the Markdown using a
      Markdown-aware approach. Preserve source order and all original content.
      Account for inconsistent whitespace, non-breaking spaces and headings
      inside fenced code blocks.

- [x] **2.3 Establish stable article identities.** Maintain a single metadata
      catalogue containing identifiers, URL slugs, display titles, summaries,
      topics and optional related articles. Preserve URLs across title changes
      and reject duplicates.

- [x] **2.4 Render individual journal articles.** Load selected HTML content
      on demand. Disable unsafe raw HTML, resolve relative links and assets, and
      handle external references safely.

- [x] **2.5 Design the article reading experience.** Establish comfortable line
      lengths, typography, spacing, heading hierarchy, lists, quotations and
      inline code styling. Verify readability across both themes and mobile
      devices.

- [x] **2.6 Improve code block presentation.** Preserve original
      formatting and contain horizontal scrolling within code blocks.

- [x] **2.7 Create the journal index.** Display articles chronologically with
      descriptive titles, original step references, summaries, topic badges and
      estimated reading times.

- [x] **2.8 Title and categorise existing entries.** Read the original content
      and assign meaningful titles and topics through the metadata catalogue.
      Split the work into reviewable batches. Avoid inventing publication dates
      or conclusions.

- [x] **2.9 Make the journal prominently discoverable.** Keep a persistent
      Journal link in the navbar. Visitors should be able to discover it immediately
      without starting the order book.

- [x] **2.10 Add article navigation.** Provide previous and next articles,
      breadcrumbs and heading anchors.
      Handle keyboard focus, scroll restoration and direct section links.

- [x] **2.11 Support article sharing.** Add individual article URLs, meaningful
      document titles and direct links to sections. Verify
      shared links in a fresh browser session.

- [x] **2.12 Define the market feed lifecycle across navigation.** Ensure
      journal-only visits never establish a WebSocket connection. Decide
      explicitly how an active feed behaves when navigating away and returning.
      Leaving the dashboard stops the feed and resets grouping to Off.

- [x] **2.13 Validate journal completeness.** Add automated checks for missing
      content, duplicate identifiers, broken internal links and unresolved
      assets. Confirm article bodies are excluded from the initial dashboard bundle.

- [ ] **2.14 Visualise the feed-to-view data flow.** Start with step 20a.
      Use animated SVGs to trace an update through the feed, book, view and
      dashboard. Include a text description and a static view for reduced motion.
      Until then, link to the relevant sections of journal-figures.md on GitHub.

- [ ] **2.15 Optional: remember grouping across routes.** Restore the selected
      interval when returning to the dashboard. Keep the feed stopped until
      the user starts it again.

**Pause here.** Share a direct article link from the hosted application. Verify
that the article is readable, navigable and understandable without visiting
GitHub.

---

# Phase 3 — Showcase engineering decisions

Help visitors discover the most interesting parts of the journal without
requiring them to read the entire development history.

## Featured engineering decisions

- [ ] **3.1 Establish a topic taxonomy.** Derive categories from the existing
      journal. Consider networking, resilience, data structures, numerical
      precision, React, rendering, performance, testing and experimentation.

- [ ] **3.2 Design the journal landing page.** Introduce the motivation behind
      the journal and provide separate routes into featured engineering
      decisions and chronological reading.

- [ ] **3.3 Introduce featured decision cards.** Use Atoms components to present
      a curated selection of engineering questions, short summaries, relevant
      topics and links to the original articles.

- [ ] **3.4 Feature the Web Worker experiment.** Highlight the original
      hypothesis, architectural changes, benchmarking methodology and observed
      results. Preserve the limitations of the experiment and avoid generalising
      beyond the tested workload.

- [ ] **3.5 Feature the publication interval decision.** Explain the reasoning
      behind processing incoming updates continuously while publishing views at
      a 500 ms interval. Highlight the trade-off between responsiveness and
      rendering cost.

- [ ] **3.6 Feature connection recovery.** Highlight the research into WebSocket
      behaviour, retries, exponential backoff and jitter. Link to the original
      journal entries and existing primary references.

- [ ] **3.7 Add related reading.** Connect relevant articles and experiments
      through explicit metadata. Prioritise meaningful relationships between
      engineering decisions.

## Search and discovery

- [ ] **3.8 Add topic filtering.** Support filtering by engineering subject,
      active filter indicators, matching counts and clear controls. Preserve
      filter state in the URL.

- [ ] **3.9 Generate a local search index.** Index article titles, summaries,
      topics and original body content at build time. Load the index only when
      needed.

- [ ] **3.10 Implement journal search.** Support case-insensitive matching,
      relevant excerpts, safe highlighting, combined topic filters and
      accessible empty states. Restore search state when navigating back from an
      article.

- [ ] **3.11 Verify search performance.** Measure index size and search
      responsiveness. Confirm the search implementation introduces no
      significant cost to ordinary dashboard visits.

**Pause here.** Confirm that a visitor can independently discover the answers to
these questions:

- Why does the dashboard publish updates every 500 ms?
- What happens when the connection drops?
- Did introducing a Web Worker improve performance?
- How does the application handle financial precision?

---

# Phase 4 — Explain the application in context

Make the dashboard educational without overwhelming the live interface.

Use short explanations for unfamiliar terminology and deeper contextual content
for engineering decisions.

## Financial terminology

- [ ] **4.1 Establish a terminology catalogue.** Define typed identifiers, short
      definitions and optional extended explanations. Separate financial
      terminology from implementation details. Verify definitions against
      appropriate sources.

- [ ] **4.2 Explain what an order book is.** Introduce buyers, sellers, bids,
      asks and available quantities using a small numerical example. Make this
      accessible without requiring a live connection.

- [ ] **4.3 Explain the market overview.** Add contextual definitions for best
      bid, best ask and spread. Explain their units and demonstrate how the
      spread is calculated.

- [ ] **4.4 Explain order book rows and liquidity bars.** Describe price levels,
      BTC quantities, ordering and the meaning of horizontal bars. Clarify the
      distinction between aggregated price levels and individual orders.

- [ ] **4.5 Explain price grouping.** Describe why prices are grouped, how
      bucket boundaries are calculated and what information is lost through
      aggregation. Include a worked example and clarify that grouped boundaries
      are not executable quotes.

- [ ] **4.6 Explain data freshness.** Describe waiting, live, stale,
      reconnecting, stopped and unavailable states. Explain why previously
      received prices may remain visible after an interruption.

## Engineering explanations

- [ ] **4.7 Establish a contextual explanation pattern.** Use Atoms Tooltip for
      short supplementary definitions and Popover for longer explanations
      containing links. Support keyboard, touch, dismissal and fullscreen
      behaviour. Keep essential information accessible without hover.

- [ ] **4.8 Connect features to journal articles.** Introduce a typed mapping
      between application features and stable journal identifiers. Validate all
      referenced articles and section anchors at build time.

- [ ] **4.9 Explain market data ingestion.** Describe the initial snapshot,
      subsequent updates and maintenance of the local order book. Link to the
      corresponding WebSocket and data processing articles.

- [ ] **4.10 Explain heartbeat monitoring and recovery.** Describe how the
      application determines feed health, handles interruptions and schedules
      retries. Link to the research behind exponential backoff and jitter.

- [ ] **4.11 Explain numerical precision.** Demonstrate a verified
      floating-point limitation and explain the application's use of Big.js and
      decimal arithmetic. Link to the original investigation.

- [ ] **4.12 Explain data structures and aggregation.** Describe how price
      levels are stored, updated, sorted and grouped. Connect the implementation
      to the relevant journal entries and performance investigations.

- [ ] **4.13 Explain rendering cadence.** Distinguish message receipt, book
      updates, publication, React commits and browser rendering. Explain the
      existing 500 ms publication window and link to the supporting decisions.

- [ ] **4.14 Add an architecture overview.** Create an accessible diagram
      showing the actual data flow from Coinbase through the feed controller,
      local order book, publication mechanism and React interface. Provide an
      equivalent text explanation.

- [ ] **4.15 Connect architecture and journal navigation.** Link architecture
      stages to supporting journal articles and allow relevant articles to link
      back to dashboard features. Avoid automatically starting a market
      connection.

- [ ] **4.16 Review information density and performance.** Consolidate
      unnecessary information controls. Verify explanations do not interrupt
      market updates, reset grouping, reconnect the feed or introduce
      unnecessary renders.

**Pause here.** A visitor should be able to observe a feature, understand its
purpose and investigate the original engineering decision behind it.

---

# Phase 5 — Validate the portfolio experience

Complete the first major V2 milestone before introducing further performance
engineering.

- [ ] **5.1 Validate the general visitor journey.** Confirm that someone
      unfamiliar with financial markets can understand the application, start
      the book, interpret the spread and change grouping.

- [ ] **5.2 Validate the recruiter journey.** Confirm that project motivation,
      technical challenges, featured engineering decisions and the journal are
      immediately discoverable without starting the application.

- [ ] **5.3 Validate the engineering journey.** Follow a dashboard feature
      through its explanation, original journal entry, supporting references and
      related experiments.

- [ ] **5.4 Review accessibility and visual consistency.** Verify semantic
      structure, keyboard navigation, focus management, contrast, responsive
      layouts and reduced motion. Add appropriate visual regression coverage for
      stable layouts.

- [ ] **5.5 Verify production routing and performance.** Test direct article
      links, refreshed URLs, navigation and sharing on the deployed website.
      Compare initial bundle size and existing benchmark results against the
      pre-journal implementation.

- [ ] **5.6 Improve share previews.** Investigate build-time generation of
      article-specific HTML metadata for social platforms and messaging
      applications. Avoid introducing a dedicated server solely for metadata.

- [ ] **5.7 Update the repository README.** Highlight the live application,
      engineering journal, architecture and featured experiments. Preserve
      existing setup and benchmark instructions.

- [ ] **5.8 Prepare portfolio integration.** Identify stable URLs for the
      dashboard, journal and strongest engineering articles. Record suggested
      changes for shafiul.dev. Keep changes to other repositories in separate
      work.

- [ ] **5.9 Gather real visitor feedback.** Shaf should gather feedback from
      non-technical visitors and software engineers where possible. Record
      actual observations separately from assumptions. Agents must not invent
      feedback.

## First major milestone

The application should now:

- Explain its purpose without requiring external documentation.
- Showcase the original engineering journal.
- Highlight meaningful engineering decisions and experiments.
- Explain financial concepts and implementation details in context.
- Support direct article links, navigation, search and filtering.
- Preserve existing market data correctness and performance.

**Pause here.** This is an independently valuable release. Review the experience
and prioritise any remaining discoverability issues before continuing.

---

# Phase 6 — Instrument the application

Establish accurate runtime measurements before exposing diagnostics or
introducing adaptive performance behaviour.

- [ ] **6.1 Record the existing performance baseline.** Run the offline baseline
      and stress workloads. Record environment, commit, configuration, budgets,
      variation and final book correctness.

- [ ] **6.2 Define the metrics model.** Establish metric names, units, sampling
      windows, reset behaviour and measurement boundaries. Distinguish market
      data throughput, application processing, React rendering and browser frame
      behaviour.

- [ ] **6.3 Implement bounded metric storage.** Introduce counters and rolling
      percentile calculations using an injected monotonic clock. Test empty
      windows, expiry, reset and sustained bursts with fixed storage.

- [ ] **6.4 Instrument incoming market data.** Measure received messages,
      applied price-level changes, snapshots, heartbeats and rejected or
      irrelevant messages. Test multi-change messages and avoid additional React
      updates.

- [ ] **6.5 Instrument book publication.** Measure publication frequency,
      changes per publication and unchanged publication windows. Verify
      coalesced updates and the existing publication rules.

- [ ] **6.6 Measure processing cost.** Instrument significant operations such as
      applying updates, grouping, sorting and generating the published view. Use
      sampling where necessary to minimise measurement overhead.

- [ ] **6.7 Measure React rendering.** Record dashboard and order book commit
      counts using appropriate React instrumentation. Investigate production
      profiling support before reporting render durations. Keep development
      Strict Mode measurements separate from production results.

- [ ] **6.8 Measure update freshness.** Carry local sequence identifiers and
      receipt timestamps through to a DOM commit probe. Distinguish latest
      receipt-to-commit latency from exchange latency, scheduled benchmark
      arrival and screen paint.

- [ ] **6.9 Measure frame behaviour.** Use requestAnimationFrame timestamps to
      estimate callback frequency, frame intervals and p95 frame time. Account
      for high-refresh-rate displays, background tabs and resumed sessions. Do
      not present callback frequency as guaranteed displayed FPS.

- [ ] **6.10 Observe long tasks.** Use supported PerformanceObserver APIs to
      record main-thread blocking events. Handle unsupported browsers gracefully
      and distinguish long tasks from individual React renders.

- [ ] **6.11 Expose independent diagnostics snapshots.** Provide a low-frequency
      subscription mechanism separate from the order book's React update path.
      Start and stop optional probes appropriately.

- [ ] **6.12 Measure instrumentation overhead.** Compare benchmark results with
      diagnostics disabled, collecting and visible. Confirm instrumentation does
      not materially affect the behaviour it measures.

**Pause here.** Explain how many incoming changes are processed, how often views
are published, how often React commits and how frequently the browser receives
animation callbacks.

---

# Phase 7 — Build live performance diagnostics

Allow visitors to inspect the running application and understand the engineering
trade-offs behind its behaviour.

## Intended metrics

| Category      | Measurements                                                           |
| ------------- | ---------------------------------------------------------------------- |
| Connection    | Status, uptime, heartbeat age, reconnect attempts                      |
| Market data   | Messages per second, level changes per second, tracked price levels    |
| Publication   | Publication interval, publications per second, changes per publication |
| Processing    | Update processing, grouping, sorting and projection duration           |
| React         | Commit frequency and supported render timing measurements              |
| Browser       | Estimated FPS, frame intervals, p95 frame time and long tasks          |
| Freshness     | Latest update receipt-to-commit latency                                |
| Configuration | Visible rows, grouping, publication interval and performance mode      |
| Device        | Viewport, pixel ratio and supported capability hints                   |

- [ ] **7.1 Design the diagnostics experience.** Extend the existing diagnostics
      area into an expandable panel or drawer. Keep the default dashboard
      uncluttered. Support keyboard navigation, Escape, focus restoration and
      mobile scrolling.

- [ ] **7.2 Display connection and feed health.** Show connection age, heartbeat
      information, throughput, price-level changes and retry counts. Handle
      stale, reconnecting and stopped states accurately.

- [ ] **7.3 Display processing and publication statistics.** Show the
      relationship between incoming messages, applied changes and published
      views. Include measurement units and sampling windows.

- [ ] **7.4 Display rendering statistics.** Show estimated FPS, frame intervals,
      React commits, processing timings and update freshness where supported.
      Display warming-up or unavailable states instead of misleading zeros.

- [ ] **7.5 Add bounded performance charts.** Implement reusable lightweight
      sparklines for selected metrics such as frame time, message throughput and
      update latency. Include text summaries and avoid unnecessary chart updates
      when hidden.

- [ ] **7.6 Display device information.** Show relevant browser capability
      hints, viewport and pixel ratio where available. Label estimates clearly
      and avoid collecting or transmitting device identifiers.

- [ ] **7.7 Explain each metric.** Add contextual definitions explaining what is
      being measured, why it matters and the limitations of the measurement.
      Link relevant metrics to journal articles.

- [ ] **7.8 Visualise the live data pipeline.** Extend the architecture overview
      with bounded live counters for messages, changes, publications and React
      commits. Demonstrate how multiple updates can produce a single published
      view.

- [ ] **7.9 Add diagnostics controls.** Support resetting measurements and
      pausing the diagnostics display independently of the market feed. Clearly
      distinguish paused diagnostics from paused market data.

- [ ] **7.10 Verify diagnostics isolation.** Confirm that opening, closing,
      resetting and interacting with diagnostics does not reconnect the feed,
      reset the book or trigger avoidable dashboard renders.

**Pause here.** A visitor should be able to inspect the application's runtime
behaviour and follow a measurement back to its engineering explanation.

---

# Phase 8 — Support configurable rendering workloads

Prepare the application for interactive performance testing and device-specific
adaptation.

Separate market data correctness from presentation workload.

- [ ] **8.1 Lock down existing publication behaviour.** Extend tests covering
      initial snapshots, unchanged intervals, update bursts, reconnection and
      stale attempts. Assert final quantities and publication counts before
      refactoring.

- [ ] **8.2 Separate book state from the displayed projection.** Reuse the
      existing feed controller and extract only the functionality needed to
      generate configurable read-only views. Preserve Big.js precision and
      ensure subsequent updates cannot mutate previous views.

- [ ] **8.3 Introduce configurable visible row counts.** Replace hard-coded
      display limits with validated configuration. Initially support
      representative values such as 10, 25, 50, 100 and 250 rows per side.
      Preserve the complete underlying book regardless of visible rows.

- [ ] **8.4 Support configurable publication intervals.** Allow controlled
      changes to the publication cadence without restarting the feed or losing
      updates. Preserve 500 ms as the initial production default. Test interval
      changes with fake timers.

- [ ] **8.5 Isolate presentation settings.** Establish a typed configuration
      model for row count, publication interval, grouping and optional visual
      effects. Validate input ranges and provide a reset-to-defaults action.

- [ ] **8.6 Add dashboard display controls.** Use Atoms controls to allow
      visitors to adjust visible rows and supported presentation settings.
      Explain the performance implications of each setting.

- [ ] **8.7 Preserve responsive layouts at larger row counts.** Verify table
      sizing, scrolling, alignment, quantity bars and keyboard accessibility.
      Keep relevant headers and market information understandable as content
      grows.

- [ ] **8.8 Measure scaling behaviour.** Compare processing time, frame
      intervals, React commits, freshness and resource usage at progressively
      larger row counts. Identify whether bottlenecks arise from calculations,
      reconciliation, DOM size, layout or painting.

- [ ] **8.9 Investigate rendering optimisations.** Evaluate techniques such as
      memoisation, structural sharing, virtualisation or alternative rendering
      approaches only where measurements indicate a bottleneck. Compare one
      change at a time.

- [ ] **8.10 Validate configuration correctness.** Confirm that changing row
      count, publication interval or visual effects never drops market updates,
      corrupts quantities or changes the underlying book. Recheck the original
      benchmark budgets.

**Pause here.** Determine which parts of the application scale with incoming
messages, tracked price levels, visible rows and publication frequency.

---

# Phase 9 — Introduce deterministic market replay

Create a repeatable data source for experiments that does not depend on changing
live market conditions.

The existing synthetic benchmark workloads should remain available through the
CLI.

- [ ] **9.1 Define the replay format.** Specify a version, product, initial
      snapshot and ordered market messages with relative monotonic timestamps.
      Validate malformed inputs, decreasing offsets and equal-time ordering.

- [ ] **9.2 Create a deterministic synthetic session.** Derive a small replay
      from the existing seeded fixtures. Include snapshots, updates, removals,
      bursts and heartbeats. Store expected event counts and final book
      quantities.

- [ ] **9.3 Implement a virtual playback clock.** Support play, pause, restart
      and configurable speeds. Schedule from absolute offsets and test delayed
      callbacks, pause duration and speed changes without losing or duplicating
      events.

- [ ] **9.4 Connect replay to the existing feed.** Reuse the in-memory transport
      approach where practical. Drive publication timers and heartbeat behaviour
      consistently with replay time. Verify identical final quantities across
      playback speeds.

- [ ] **9.5 Support safe source switching.** Dispose the previous session and
      reject late callbacks when switching between live and replay modes. Verify
      that replay alone never opens an exchange connection.

- [ ] **9.6 Add accessible playback controls.** Provide progress, playback
      speed, pause, restart and completion states. Clearly distinguish replayed
      data from live market data at all times.

- [ ] **9.7 Introduce representative workloads.** Create bounded baseline, busy
      and stress scenarios using reproducible inputs. Document message rates,
      book depth, burst characteristics and expected outcomes.

- [ ] **9.8 Verify replay correctness and isolation.** Compare final state
      against the expected book for every scenario. Confirm replay resources are
      released on exit and stress fixtures are excluded from the normal
      dashboard bundle.

**Pause here.** The same market data sequence should now be reproducible across
multiple configurations and devices.

---

# Phase 10 — Build the Performance Lab

Create a dedicated interactive environment where visitors can investigate how
different workloads and rendering decisions affect the application on their own
devices.

The Performance Lab should make performance engineering an observable part of
the project.

## Configurable experiment variables

| Variable              | Example options                        |
| --------------------- | -------------------------------------- |
| Visible rows per side | 10, 25, 50, 100, 250, 500              |
| Publication interval  | 50 ms, 100 ms, 250 ms, 500 ms, 1000 ms |
| Market activity       | Baseline, busy, stress                 |
| Replay speed          | 0.5×, 1×, 2×, 5×                       |
| Price grouping        | Off and supported grouping intervals   |
| Visual effects        | Enabled or disabled                    |
| Performance mode      | Manual or adaptive                     |

Treat these as initial candidates. Validate supported ranges through measurement
before exposing them publicly.

## Experiment interface

- [ ] **10.1 Introduce the Performance Lab route.** Establish a lazy-loaded page
      with a concise explanation of its purpose, limitations and relationship to
      the live dashboard.

- [ ] **10.2 Add an experiment configuration panel.** Allow visitors to
      configure validated workloads and presentation settings using Atoms
      components. Include sensible defaults, presets and reset controls.

- [ ] **10.3 Embed the real dashboard rendering path.** Reuse the existing order
      book implementation with synthetic replay data. Avoid creating a
      simplified benchmark-specific renderer that bypasses production work.

- [ ] **10.4 Add live experiment monitoring.** Display the existing diagnostics
      alongside the experiment. Show how row count, publication cadence and
      activity affect frame behaviour, processing cost and freshness.

- [ ] **10.5 Add experiment safeguards.** Bound configuration ranges, run
      duration and memory usage. Provide an immediately accessible stop control.
      Avoid automatically starting expensive workloads on page load.

## Repeatable benchmarks

- [ ] **10.6 Define a browser benchmark protocol.** Establish warm-up duration,
      measurement duration, workload version, repetition count, configuration
      and correctness checks. Disable adaptive behaviour by default during
      controlled comparisons.

- [ ] **10.7 Implement automated benchmark runs.** Execute a fixed workload
      against the real rendering path. Record elapsed time, processed events,
      publications, React commits, frame intervals, processing timings and
      freshness.

- [ ] **10.8 Validate benchmark integrity.** Detect hidden tabs, interrupted
      runs, incomplete processing, invalid final quantities and unsupported
      measurements. Clearly mark invalid results and explain why.

- [ ] **10.9 Create a benchmark results summary.** Present configuration,
      environment, measured results, variation and correctness checks. Explain
      each metric in plain English.

- [ ] **10.10 Support before-and-after comparisons.** Let visitors retain a
      baseline and compare it with another configuration. Show absolute and
      percentage differences where meaningful. Highlight changed variables and
      warn about incomparable results.

- [ ] **10.11 Add a row-count scaling experiment.** Run the same workload across
      progressively larger visible row counts. Plot the relationship between row
      count, frame time, update freshness and rendering cost.

- [ ] **10.12 Add a publication interval experiment.** Compare publication
      cadences against identical market activity. Demonstrate the trade-off
      between frequent visual updates, computational cost and freshness.

- [ ] **10.13 Add a market activity experiment.** Compare baseline, busy and
      stress workloads while holding presentation settings constant. Show how
      ingestion throughput and rendering workload interact.

- [ ] **10.14 Support exporting and sharing experiments.** Allow visitors to
      copy configuration URLs and download bounded benchmark results as JSON or
      CSV. Keep local device measurements private unless explicitly exported.

- [ ] **10.15 Verify Performance Lab isolation.** Confirm that leaving the lab
      disposes replay sessions, observers, timers and subscriptions. Check that
      normal dashboard and journal visits do not download unnecessary experiment
      code.

**Pause here.** A visitor should now be able to answer questions such as:

- What happens if I increase the order book from 10 to 250 rows?
- How frequently can this device comfortably update the interface?
- Does publishing more frequently improve freshness enough to justify the
  additional work?
- How does the application behave during a sudden burst of market activity?
- Which operation becomes the bottleneck first?

---

# Phase 11 — Introduce adaptive performance

Enable the live dashboard to respond to measured device performance and changing
runtime conditions.

The application should preserve market data correctness while adjusting the
amount of presentation work performed.

## Adaptive performance principles

- Use observed runtime behaviour as the primary decision-making signal.
- Treat browser capability information as optional initial guidance.
- Avoid hard-coded assumptions based on device names, user agents or operating
  systems.
- Never discard market updates to achieve a higher frame rate.
- Never silently change financial calculations or price grouping semantics.
- Preserve manual configuration and allow users to disable automatic
  adjustments.
- Explain when an adjustment occurs and why.
- Prefer stable performance over repeatedly switching between quality levels.

## Implementation

- [ ] **11.1 Define performance objectives.** Use Performance Lab measurements
      to establish reasonable frame-time, responsiveness, processing and
      freshness budgets. Document the trade-offs behind the chosen thresholds.

- [ ] **11.2 Define presentation quality presets.** Establish a small number of
      measured presets controlling optional visual effects, publication
      intervals and visible row limits. Document what changes between presets
      and what remains invariant.

- [ ] **11.3 Establish initial capability detection.** Read supported capability
      hints such as viewport dimensions, available logical processors and device
      memory where exposed. Use conservative defaults when information is
      missing. Keep all processing local.

- [ ] **11.4 Establish runtime calibration.** Observe a short period of
      representative activity before making adaptive decisions. Account for
      display refresh rates, idle periods and insufficient samples.

- [ ] **11.5 Detect sustained performance degradation.** Evaluate rolling frame
      intervals, processing time, long tasks and update freshness. Ignore
      isolated spikes, background tabs, initial loading and resize activity.

- [ ] **11.6 Implement automatic quality reduction.** Reduce presentation
      workload one tier at a time when sustained degradation is detected. Prefer
      reducing optional effects before changing publication frequency or visible
      rows.

- [ ] **11.7 Implement cautious quality recovery.** Require a longer stable
      observation window and cooldown before attempting a higher quality tier.
      Roll back unsuccessful upgrades and prevent oscillation.

- [ ] **11.8 Apply configuration changes without reconnecting.** Ensure adaptive
      adjustments do not recreate the feed, discard book state or interrupt
      incoming market updates. Verify correct behaviour during grouping and
      reconnection.

- [ ] **11.9 Introduce Auto and Manual performance modes.** Allow visitors to
      choose automatic adaptation or manually configure supported settings.
      Preserve explicit user preferences and provide a reset action. Display the
      actual configuration currently in use.

- [ ] **11.10 Expose adaptive decisions in diagnostics.** Show the current
      quality tier, observed frame budget, active presentation settings, last
      adjustment and reason. Display a bounded history of recent adjustments.

- [ ] **11.11 Test adaptive behaviour deterministically.** Use injected metrics
      and fake time to test sustained overload, isolated spikes, recovery,
      cooldowns, missing browser APIs, manual overrides and alternating
      workloads.

- [ ] **11.12 Compare adaptive and fixed configurations.** Run identical replay
      workloads with adaptive behaviour enabled and disabled. Compare
      responsiveness, frame stability, update freshness and correctness. Record
      every configuration change made during adaptive runs.

- [ ] **11.13 Validate on real devices.** Test Chrome on the M1 MacBook Air and
      representative mobile devices where available. Check sustained workloads,
      orientation changes, background recovery, reduced motion and transitions
      between busy and quiet periods.

- [ ] **11.14 Release adaptive behaviour conservatively.** Enable Auto mode by
      default only if repeatable measurements demonstrate a meaningful
      improvement without unacceptable trade-offs. Otherwise retain it as an
      opt-in capability and document the findings.

**Pause here.** Demonstrate a specific performance degradation, the adjustment
made in response and whether the adjustment measurably improved the experience.

---

# Phase 12 — Publish engineering experiments

Bring completed investigations together within the Performance Lab and connect
them to the original engineering journal.

The aim is to make the entire engineering process discoverable, including
unsuccessful experiments and decisions to retain existing implementations.

- [ ] **12.1 Catalogue completed experiments.** Identify investigations with
      sufficient evidence to publish. Record their questions, hypotheses,
      methodology, environments, observations, limitations and conclusions using
      existing source material.

- [ ] **12.2 Create an experiment gallery.** Present completed investigations
      through individually addressable cards. Distinguish successful,
      unsuccessful and inconclusive outcomes. Hide unfinished experiments.

- [ ] **12.3 Publish the Web Worker investigation.** Present the motivation,
      architectural differences, benchmark conditions and measured outcome.
      Explain the limitations of the original investigation without inventing
      missing measurements.

- [ ] **12.4 Publish the row-count scaling investigation.** Present reproducible
      evidence of how increasing displayed data affects application performance.
      Link directly to the equivalent interactive experiment.

- [ ] **12.5 Publish the publication cadence investigation.** Explain the
      existing 500 ms decision alongside controlled comparisons of alternative
      intervals. Include freshness, frame behaviour and processing cost.

- [ ] **12.6 Publish the adaptive performance investigation.** Explain the
      metrics, thresholds, quality presets and recovery strategy. Include
      examples where adaptation helped and where it introduced trade-offs.

- [ ] **12.7 Document the benchmarking methodology.** Explain workload
      generation, warm-up, repeated runs, measurement boundaries, correctness
      checks and known sources of variation. Include instructions for
      reproducing results locally.

- [ ] **12.8 Connect experiments to the journal and source code.** Provide
      stable links between the original question, journal entry, relevant
      implementation commits, benchmark results and interactive demonstration.

- [ ] **12.9 Review the complete engineering experience.** Verify that a visitor
      can follow a technical question from the live dashboard through its
      original research, implementation, experiment and eventual conclusion.

**Pause here.** Further engineering work should begin with a specific question,
measurable limitation or new learning objective.

---

# Optional future investigations

These are potential research directions rather than committed roadmap items.

Only promote an investigation into the main plan when there is a clear
hypothesis and a way to measure the outcome.

- Web Workers for workloads that demonstrate meaningful main-thread contention.
- Shared Workers for sharing market data across multiple browser tabs.
- WebAssembly for computationally expensive operations.
- Alternative price-level data structures and sorting strategies.
- Incremental aggregation and projection.
- Table virtualisation for large visible row counts.
- Alternative rendering approaches for high-density financial data.
- Memory allocation and garbage collection profiling.
- Background tab and browser lifecycle optimisation.
- Alternative publication scheduling strategies.
- Real market session recording and deterministic playback.
- Additional exchange data sources where they introduce interesting engineering
  challenges.
- Automated performance regression checks in CI.

Avoid introducing technologies solely to increase the number of technologies
used by the project.

---

# Milestones

| Milestone                      | Phases | Outcome                                                              |
| ------------------------------ | ------ | -------------------------------------------------------------------- |
| Project discoverability        | 1      | Visitors understand the project and its purpose                      |
| Published engineering journal  | 2–3    | Personal research and engineering decisions are accessible           |
| Educational dashboard          | 4–5    | Visitors can explore financial concepts and implementation decisions |
| Observable application         | 6–7    | Runtime performance and data processing are visible                  |
| Configurable workloads         | 8–9    | Application behaviour can be tested reproducibly                     |
| Interactive Performance Lab    | 10     | Visitors can run and compare their own experiments                   |
| Adaptive performance           | 11     | The application responds to measured device performance              |
| Published engineering research | 12     | Questions, experiments, evidence and conclusions are interconnected  |

# Definition of success

A visitor should be able to:

1. Understand what the application does.
2. Understand why it was built.
3. Discover the engineering journal immediately.
4. Explore the research behind individual technical decisions.
5. Understand how market data travels through the application.
6. Inspect real-time processing and rendering performance.
7. Experiment with different workloads on their own device.
8. Observe how the application adapts to performance constraints.
9. Reproduce engineering experiments and evaluate their conclusions.

The project should demonstrate technical curiosity, independent research,
engineering judgement, frontend architecture, performance optimisation and
evidence-based decision-making.

The learning process remains the primary objective.
