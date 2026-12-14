# 1A.1 Visitor experience audit

The dashboard identifies Coinbase, Bitcoin and British pounds. It shows a
Start control, connection and data status, and ten price levels per side.
It labels the units and explains how grouping rounds prices while the overview
keeps exact quotes. A first-time visitor still has to know what bids, asks and
the spread mean to interpret those numbers.

The [portfolio](https://shafiul.dev/) explains the learning goal and highlights
decimal precision, recovery, 500 ms updates and the rejected Web Worker
experiment. Its journal and source links lead to GitHub. Visitors who open the
dashboard directly miss that context and have no link to the journal.

## What still takes a trip to GitHub

- **What happens after Start?** The [README](README.md#how-it-works) defines
  bids and asks and explains why the feed waits for both an initial snapshot
  and a heartbeat before showing live prices.
- **Why can the pulse move while the timestamp stays still?** The README
  explains that the pulse tracks heartbeats. “Last book update” records when
  the browser received book data. It also explains why stopped values remain
  visible as stale and how reconnecting rebuilds the book.
- **What does the 500 ms interval mean?** The README distinguishes applying
  every accepted update from publishing changed snapshots to React twice a
  second. It also explains how the app selects ten prices from the full book.
- **What evidence shaped the design?** The [journal](journal.md) records the
  author's experiments and trade-offs. For example, the worker added messages
  for grouping and tab visibility with little measured benefit. The
  [benchmark protocol](src/dev/benchmark-fixtures.md) describes the offline
  workloads and their limitations.
