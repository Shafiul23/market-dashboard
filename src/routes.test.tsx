// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, expect, it } from "vitest"
import App from "./App"

afterEach(() => window.history.replaceState(null, "", "/"))

it.each([
  ["/journal", "Engineering journal"],
  ["/performance-lab", "Performance Lab"],
  ["/about", "About the dashboard"],
  ["/missing/path", "Page not found"],
])("handles a direct visit to %s and navigation home", async (path, title) => {
  window.history.replaceState(null, "", path)
  render(<App />)

  expect(await screen.findByRole("heading", { name: title })).toBeTruthy()
  expect(screen.queryByRole("button", { name: "Start order book" })).toBeNull()
  const nav = within(screen.getByRole("navigation", { name: "Main navigation" }))
  fireEvent.click(nav.getByRole("link", { name: "Dashboard" }))

  expect(await screen.findByRole("heading", { name: "BTC-GBP" })).toBeTruthy()
  expect(window.location.pathname).toBe("/")
  expect(screen.getByRole("button", { name: "How the order book works" })).toBeTruthy()
  expect(screen.getByRole("region", { name: "Market overview" }).getAttribute("aria-busy")).toBe("false")
})

it("updates page metadata and exposes the project links on About", async () => {
  render(<App />)
  const description = () => document.head.querySelector('meta[name="description"]')?.getAttribute("content")
  expect(document.title).toBe("Orderbook Dashboard")
  expect(description()).toContain("Coinbase")

  fireEvent.click(screen.getByRole("link", { name: "About" }))
  expect(await screen.findByRole("link", { name: "About", current: "page" })).toBeTruthy()
  expect(document.title).toBe("About · Orderbook Dashboard")
  expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1)
  expect(description()).toContain("TypeScript")
  expect(screen.getByRole("link", { name: /GitHub/ }).getAttribute("href")).toBe("https://github.com/shafiul23/market-dashboard")
  expect(screen.getByRole("link", { name: "shafiul.dev" }).getAttribute("href")).toBe("https://shafiul.dev/")
})

it("opens a journal section directly and navigates in source order", async () => {
  window.history.replaceState(null, "", "/journal/feed-to-view#20b")
  await act(async () => { render(<App />) })
  const heading = await screen.findByRole("heading", { name: "20b" })
  expect(document.activeElement).toBe(heading)
  expect(document.title).toContain("Moving grouping into the dashboard")
  await act(async () => { fireEvent.click(screen.getByRole("link", { name: /Next → Comparing/ })) })
  expect(await screen.findByRole("heading", { name: "Comparing order book algorithms" })).toBe(document.activeElement)
  expect(screen.getByRole("link", { name: /Previous/ }).getAttribute("href")).toBe("/journal/feed-to-view")
})
