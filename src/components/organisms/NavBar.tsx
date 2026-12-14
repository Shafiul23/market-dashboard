import { ThemeSwitch, useTheme } from "@shafiul23/atoms"
import { themeOptions } from "../../theme"

export function NavBar() {
  const { theme, toggleTheme } = useTheme(themeOptions)

  return (
    <nav aria-label="Main navigation" className="border-b border-divider bg-surface px-4 sm:px-6">
      <div className="flex items-center justify-between gap-4 py-3">
        <a href="/" className="rounded text-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
          Market dashboard
        </a>
        <ThemeSwitch theme={theme} onToggle={toggleTheme} />
      </div>
    </nav>
  )
}
