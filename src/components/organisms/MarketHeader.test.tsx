// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import { MarketHeader } from "./MarketHeader"

it("keeps help separate from the order book toggle and live status", () => {
  const props = { isStale: true, isWaiting: true, heartbeatCount: 0, onToggle: vi.fn() }
  render(<MarketHeader {...props} connectionLabel="Stopped" />)

  for (const [name, text] of [
    ["How the order book works", "500 ms"],
    ["About diagnostics", "heartbeat"],
  ]) {
    const button = screen.getByRole("button", { name })
    const panel = document.getElementById(button.getAttribute("popovertarget")!)
    expect(panel?.getAttribute("popover")).toBe("auto")
    expect(panel?.textContent).toContain(text)
    expect(screen.getByRole("status").contains(panel)).toBe(false)
    fireEvent.click(button)
  }
  expect(props.onToggle).not.toHaveBeenCalled()
})
