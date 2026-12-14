import { Link, NavLink, useInRouterContext } from "react-router"
import { ThemeSwitch, useTheme } from "@shafiul23/atoms"
import { themeOptions } from "../../theme"

const pages = [
  { href: "/", label: "Dashboard" },
  { href: "/journal", label: "Journal" },
  { href: "/performance-lab", label: "Performance Lab" },
  { href: "/about", label: "About" },
]

export function NavBar() {
  // Standalone fixture and benchmark pages run outside the router.
  const inRouter = useInRouterContext()
  const wordmark = <>shafiul<span className="text-primary">.dashboard</span></>
  const brandClass = "mr-auto rounded text-[21px] font-[650] tracking-[-0.06em] text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
  const { theme, toggleTheme } = useTheme(themeOptions)

  return (
    <nav aria-label="Main navigation" className="border-b border-divider bg-surface px-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        {inRouter
          ? <Link to="/" className={brandClass}>{wordmark}</Link>
          : <a href="/" className={brandClass}>{wordmark}</a>}
        <div className="order-last flex w-full flex-wrap items-center justify-between gap-2 md:order-none md:ml-auto md:w-auto md:gap-6">
          {inRouter && pages.map(({ href, label }) => (
            <NavLink
              key={href}
              to={href}
              className="rounded py-2 text-xs font-semibold min-[360px]:text-sm tracking-tight aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              {label}
            </NavLink>
          ))}
        </div>
        <ThemeSwitch theme={theme} onToggle={toggleTheme} />
      </div>
    </nav>
  )
}
