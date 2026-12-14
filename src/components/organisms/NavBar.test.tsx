// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { expect, it } from "vitest"
import { NavBar } from "./NavBar"

it("marks the dashboard as current and links to all planned pages", () => {
  render(<MemoryRouter><NavBar /></MemoryRouter>)

  const nav = within(screen.getByRole("navigation", { name: "Main navigation" }))
  expect(nav.getByRole("link", { name: /shafiul *\.dashboard/ }).getAttribute("href")).toBe("/")
  const home = nav.getByRole("link", { name: "Dashboard", current: "page" })
  expect(home.getAttribute("href")).toBe("/")
  expect(nav.getByRole("link", { name: "Journal" }).getAttribute("href")).toBe("/journal")
  expect(nav.getByRole("link", { name: "Performance Lab" }).getAttribute("href")).toBe("/performance-lab")
  expect(nav.getByRole("link", { name: "About" }).getAttribute("href")).toBe("/about")
  expect(nav.getByRole("switch")).toBeTruthy()
})
