import { use, useLayoutEffect, useRef } from "react"
import { Link, useLocation, useNavigationType, useParams } from "react-router"
import manifest from "./articles.json"
import { NavBar } from "../components/organisms/NavBar"
import { PageMetadata } from "../components/PageMetadata"
import "./journal.css"

const { articles } = manifest
type Article = typeof articles[number]

const pages = import.meta.glob<string>("./articles/*.html", { query: "?raw", import: "default" })
const bodies = new Map<string, Promise<string>>()
const positions = new Map<string, number>()

function load(slug: string) {
  if (!bodies.has(slug)) bodies.set(slug, pages[`./articles/${slug}.html`]())
  return bodies.get(slug)!
}

export default function Journal() {
  const { slug } = useParams()
  const index = articles.findIndex(article => article.slug === slug)
  const article = articles[index]
  const title = article?.title ?? (slug ? "Article not found" : "Engineering journal")
  const { key, hash } = useLocation()
  const navigation = useNavigationType()
  const main = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = hash && document.getElementById(hash.slice(1))
    const saved = navigation === "POP" ? positions.get(key) : undefined
    const target = section || main.current!.querySelector("h1")!
    target.focus({ preventScroll: true })
    if (section && saved === undefined) section.scrollIntoView()
    else if (window.scrollY !== (saved ?? 0)) window.scrollTo(0, saved ?? 0)
    return () => { positions.set(key, window.scrollY) }
  }, [key, hash, navigation])

  return (
    <>
      <PageMetadata title={`${title} · Orderbook Dashboard`} description={article?.summary ?? "Building a BTC-GBP order book, from decimal arithmetic to browser performance experiments."} />
      <NavBar />
      <main ref={main} className="journal mx-auto max-w-3xl px-5 py-9 sm:px-8 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-2 text-sm text-secondary">
          <Link to="/">Dashboard</Link> /
          {slug ? <><Link to="/journal">Engineering journal</Link> / {article?.reference ?? title}</> : "Journal"}
        </nav>
        <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {article ? <Reader key={slug} article={article} body={use(load(article.slug))} index={index} />
          : slug ? <Link className="mt-6 block" to="/journal">Browse all articles</Link> : <Index />}
      </main>
    </>
  )
}

function Details({ article }: { article: Article }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-secondary">
      <span className="font-mono text-accent-text">{article.reference}</span> · {article.minutes} min read
      {article.topics.map(topic => <span className="rounded bg-surface-raised px-2 py-1" key={topic}>{topic}</span>)}
    </div>
  )
}

function Index() {
  return (
    <>
      <section className="mt-6 space-y-4 leading-7 text-secondary">
        <h2 className="text-xl font-semibold tracking-tight text-primary">About this journal</h2>
        <p>This journal is my braindump for the project. It’s my way of making sure I understand what I’m building while still benefiting from agentic development.</p>
        <p>Before committing any change, I review the code, make sure I understand it and, where necessary, have the agent quiz me on it. I’ve also paused development to study unfamiliar concepts along the way, as you’ll see in my entry on retries, backoff and jitter.</p>
        <p>
          The agents working on this project are explicitly instructed never to edit <code>journal.md</code>. You can read the{" "}
          <a className="text-accent-text underline underline-offset-4" href="https://github.com/shafiul23/market-dashboard/blob/main/journal.md">original, unedited journal on GitHub</a>.
        </p>
        <p>For readability, I’ve presented the journal as a collection of articles here. In the interest of transparency, Codex generated the article titles and summaries you see below. The journal entries themselves are entirely my own.</p>
      </section>
      <p className="mt-10 mb-3 text-sm font-semibold">{articles.length} articles · Oldest first</p>
      <ol className="divide-y divide-divider border-y border-divider">
        {articles.map(article => (
          <li key={article.id}>
            <Link className="group block py-6" to={article.slug}>
              <Details article={article} />
              <h2 className="my-2 text-xl font-semibold tracking-tight group-hover:text-accent-text">{article.title}</h2>
              <p className="leading-7 text-secondary">{article.summary}</p>
            </Link>
          </li>
        ))}
      </ol>
    </>
  )
}

function Reader({ article, body, index }: { article: Article, body: string, index: number }) {
  return (
    <article>
      <div className="mt-5">
        <Details article={article} />
      </div>
      <div className="prose" dangerouslySetInnerHTML={{ __html: body }} />
      {article.related?.length && <aside className="mt-10">
        <h2 className="mb-2 font-semibold">Related articles</h2>
        {articles.filter(item => article.related!.includes(item.id)).map(item =>
          <Link key={item.id} className="block py-1" to={`/journal/${item.slug}`}>{item.title}</Link>)}
      </aside>}
      <nav aria-label="Articles" className="mt-10 grid gap-6 border-t border-divider pt-6 sm:grid-cols-2">
        {[articles[index - 1], articles[index + 1]].map((item, i) => item && (
          <Link key={item.id} to={`/journal/${item.slug}`} className={i ? "sm:col-start-2 sm:text-right" : ""}>
            <span className="mb-1 block text-sm text-secondary">{i ? "Next →" : "← Previous"}</span>{" "}{item.title}
          </Link>
        ))}
      </nav>
    </article>
  )
}
