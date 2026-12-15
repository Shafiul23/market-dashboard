import { lazy, Suspense, useState } from "react"
import { BrowserRouter, Route, Routes } from "react-router"
import { About } from "./components/About"
import { PageMetadata } from "./components/PageMetadata"
import { NavBar } from "./components/organisms/NavBar"
import { Dashboard } from "./components/Dashboard"
import { useOrderBook } from "./hooks/useOrderBook"

const Journal = lazy(() => import("./journal/Journal"))

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/journal/:slug?" element={
          <Suspense fallback={<p role="status">Loading journal…</p>}>
            <Journal />
          </Suspense>
        } />
        <Route path="/performance-lab" element={<PageNotice title="Performance Lab" />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<PageNotice />} />
      </Routes>
    </BrowserRouter>
  )
}

function PageNotice({ title }: { title?: string }) {
  return (
    <>
      <PageMetadata
        title={`${title ?? "Page not found"} · Orderbook Dashboard`}
        description={title ? `${title} is coming soon. Explore the BTC-GBP dashboard in the meantime.` : "This address does not match a page on Market Dashboard."}
      />
      <NavBar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-3xl font-semibold">{title ?? "Page not found"}</h1>
        <p className="mt-3 text-secondary">
          {title ? "This page is coming soon." : "We couldn’t find a page at this address."}
        </p>
      </main>
    </>
  )
}

function DashboardPage() {
  const [enabled, setEnabled] = useState(false)
  const { book, receivedAt, status, isStale, error, heartbeatCount } = useOrderBook(enabled)

  return (
    <>
      <PageMetadata
        title="Orderbook Dashboard"
        description="Explore live bitcoin buy and sell orders on Coinbase in British pounds, including the best bid, best ask and spread."
      />
      <Dashboard
        book={book}
        receivedAt={receivedAt}
        connectionLabel={status}
        heartbeatCount={heartbeatCount}
        error={enabled ? error : null}
        isStale={isStale}
        enabled={enabled}
        onToggle={() => setEnabled((previous) => !previous)}
      />
    </>
  )
}
