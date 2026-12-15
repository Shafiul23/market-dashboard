export type Entry = {
  id: string
  slug: string
  title: string
  summary: string
  topics: string[]
  related?: string[]
}

function entry(id: string, slug: string, title: string, summary: string, topics: string[], related?: string[]): Entry {
  return { id, slug, title, summary, topics, related }
}

export const catalogue = [
  // 1–10 • Building and maintaining the book
  entry("1", "decimal-precision", "Why prices need decimal arithmetic", "Where floating-point rounding enters a calculation and how big.js handles decimal strings.", ["Precision", "JavaScript"]),
  entry("2", "snapshot", "From a snapshot to the best ten prices", "Follow bid and ask tuples into maps and trace how the visible levels are selected.", ["Order book", "Algorithms"], ["25"]),
  entry("3", "level-updates", "Applying incremental price updates", "How incoming changes replace quantities and remove levels from a snapshot.", ["Order book"]),
  entry("4", "book-view", "Formatting an immutable book view", "Decimal formatting, best prices, spread and the limits of Object.freeze.", ["Precision", "Rendering"]),
  entry("5", "message-validation", "Validating Coinbase messages", "Checking the shape of incoming data before the book relies on it.", ["TypeScript", "Validation"], ["24"]),
  entry("6", "dashboard-outline", "Sketching the BTC-GBP dashboard", "The first responsive layout, semantic headings and a move to pounds.", ["UI", "Tailwind"]),
  entry("7", "dashboard-sections", "Making the order book readable", "A tour of the header, market overview and tables, including what screen readers announce.", ["UI", "Accessibility"]),
  entry("8", "feed-controller", "Building the feed controller", "Following socket events through the controller with fixtures and a fake socket.", ["WebSockets", "Testing"]),
  entry("9", "retries", "Retrying with backoff and jitter", "How the WebSocket protocol and AWS guidance informed the timing of reconnects.", ["WebSockets", "Resilience"]),
  entry("10", "browser-lifecycle", "When the browser goes offline", "How browser lifecycle events interact with the controller and its retry logic.", ["Browser APIs", "Resilience"]),

  // 11–20 • Publishing and interacting with market data
  entry("11", "publication-throttle", "Separating updates from publication", "Batching changes for display while keeping the internal book current.", ["Performance", "Rendering"]),
  entry("12", "live-dashboard", "Connecting the dashboard to the feed", "Wiring up the view, adding start and stop controls, handling hidden tabs and surfacing errors.", ["React", "WebSockets"]),
  entry("13", "integration-tests", "Testing the path to the screen", "What integration tests with fake data cover beyond individual functions.", ["Testing", "Accessibility"]),
  entry("14", "heartbeat", "Showing a heartbeat in a quiet market", "From a pulsing icon to a diagnostics display, with a detour into animation timing.", ["Animation", "UI"]),
  entry("15", "quantity-scale", "Finding a shared scale for quantities", "Computing one maximum across both sides of the book for proportional bars.", ["Order book", "Visualisation"]),
  entry("16", "depth-bars", "Drawing depth bars behind prices", "Sizing the bars and separating the rendering logic for bids and asks.", ["React", "Visualisation"]),
  entry("17", "fullscreen", "Taking the dashboard fullscreen", "Choosing a fullscreen view and keeping React in sync when Escape closes it.", ["Browser APIs", "React"]),
  entry("18", "price-buckets", "Grouping prices into buckets", "How the side of the book determines the boundary for each price and quantity.", ["Algorithms", "Precision"]),
  entry("19", "grouped-view", "Keeping exact prices alongside grouped rows", "Deriving grouped levels, calculating the spread and simplifying interval checks.", ["Order book", "Algorithms"]),
  entry("20", "feed-to-view", "Moving grouping into the dashboard", "Tracing a published snapshot through the hook to the view and its grouping control.", ["Architecture", "React"], ["18", "worker"]),

  // 21–29 • Experiments and interface refinements
  entry("21", "algorithm-benchmarks", "Comparing order book algorithms", "The benchmark setup, comparison runs and limits of the simulated workload.", ["Performance", "Testing"]),
  entry("22", "themes", "Adding a light theme", "A navigation switch and a saved preference for returning visitors.", ["UI", "Theming"]),
  entry("23", "browser-benchmarks", "Measuring updates through to DOM commit", "Building a repeatable browser benchmark and interpreting tail latency under throttling.", ["Performance", "Testing"]),
  entry("24", "price-validation", "Profiling decimal parsing in DevTools", "Testing a cheaper price check and revisiting what the profiler’s self time means.", ["Performance", "Precision"]),
  entry("worker", "web-worker", "What would a Web Worker change?", "Moving view computation off the main thread and weighing the measurements against the extra complexity.", ["Performance", "Architecture"], ["20", "23"]),
  entry("25", "top-ten", "Searching the top ten from the back", "Changing the order of price comparisons and repeating the stressed benchmark.", ["Performance", "Algorithms"]),
  entry("26", "repeated-parsing", "Avoiding repeated decimal parsing", "Reusing parsed prices and interpreting differences smaller than a millisecond.", ["Performance", "Precision"]),
  entry("27", "grouping-dropdown", "Building a keyboard-friendly grouping menu", "Tracking the active option, handling Home and End and wrapping arrow-key navigation.", ["Accessibility", "React"]),
  entry("28", "mobile-layout", "Refining the dashboard on small screens", "Stacking controls, simplifying market statistics and tuning animations.", ["Responsive design", "Animation"]),
  entry("29", "dashboard-help", "Explaining the dashboard to new visitors", "How early feedback shaped the help panels, About page and plans for the journal.", ["Accessibility", "UI"]),
]
