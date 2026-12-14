import { useId, useRef, type ReactNode } from "react"

type HelpButtonProps = {
  label: string
  icon: "question" | "info"
  openOnHover?: boolean
  children: ReactNode
}

export function HelpButton({
  label,
  icon,
  openOnHover,
  children,
}: HelpButtonProps) {
  const id = useId()
  const iconSize = icon === "question" ? 24 : 18
  const panel = useRef<HTMLDivElement>(null)
  const preview = useRef(false)
  const closeTimer = useRef<number>(undefined)

  function scheduleClose() {
    if (!preview.current) return

    // Allow the pointer to cross the gap between the button and the panel.
    closeTimer.current = window.setTimeout(() => {
      if (preview.current) panel.current?.hidePopover()
    }, 200)
  }

  return (
    <div
      onPointerEnter={() => window.clearTimeout(closeTimer.current)}
      onPointerLeave={scheduleClose}
    >
      <button
        type="button"
        aria-label={label}
        popoverTarget={id}
        onPointerEnter={(event) => {
          if (!openOnHover || event.pointerType !== "mouse") return
          if (!panel.current || panel.current.matches(":popover-open")) return
          panel.current.showPopover({ source: event.currentTarget })
          preview.current = true
        }}
        onClick={(event) => {
          // Pin a hover preview on the first click instead of toggling it closed.
          if (preview.current && panel.current?.matches(":popover-open")) {
            event.preventDefault()
          }
          preview.current = false
        }}
        className="grid size-8 cursor-pointer place-items-center rounded-full text-secondary hover:bg-surface-hover hover:text-accent-text focus-visible:outline-2 focus-visible:outline-focus-ring"
      >
        <svg
          aria-hidden="true"
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9.5" />
          {icon === "question" ? (
            <path d="M9.3 9a2.8 2.8 0 1 1 4.4 2.9C12.6 12.6 12 13 12 14.1M12 17v.1" />
          ) : (
            <path d="M12 11v5M12 7.5v.1" />
          )}
        </svg>
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="note"
        aria-label={label}
        className="sm-popover help-panel"
      >
        {children}
      </div>
    </div>
  )
}
