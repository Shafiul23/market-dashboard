import { Link } from "@shafiul23/atoms"
import { NavBar } from "./organisms/NavBar"
import { PageMetadata } from "./PageMetadata"

export function About() {
  return (
    <>
      <PageMetadata
        title="About · Orderbook Dashboard"
        description="How I built a BTC-GBP order book with React and TypeScript to explore decimal precision, live Coinbase data and browser rendering performance."
      />
      <NavBar />
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8 leading-7 text-secondary sm:px-6 sm:py-12">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
            About the dashboard
          </h1>
          <p className="mt-4 text-lg">
            How do you keep an order book accurate when prices change faster than
            someone can read them? I built this dashboard to explore that question
            and learn how to work with WebSockets in the browser.
          </p>
        </header>
        <section>
          <h2 className="text-xl font-semibold text-primary">What you see</h2>
          <p className="mt-2">
            The dashboard shows how much bitcoin people want to buy or sell at
            different prices in British pounds on Coinbase. It visualises public
            market data and does not execute trades.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-primary">Keeping up with the market</h2>
          <p className="mt-2">
            I used TypeScript to model the order book and big.js to keep decimal
            prices and quantities precise. The browser applies each update as it
            arrives. Every 500 ms, it sends React a fresh snapshot if the book has
            changed. That keeps the display readable even during bursts of activity.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-primary">How I tested it</h2>
          <p className="mt-2">
            I used simulated feeds to test how the dashboard recovers from a
            dropped connection. For performance experiments, I replayed the same
            workloads offline so I could compare changes without relying on how
            busy the market happened to be.
          </p>
        </section>
        <footer className="flex flex-wrap gap-6 border-t border-divider pt-6">
          <Link href="https://github.com/shafiul23/market-dashboard">Source on GitHub</Link>
          <Link href="https://shafiul.dev/">shafiul.dev</Link>
        </footer>
      </main>
    </>
  )
}
