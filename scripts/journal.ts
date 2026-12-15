import MarkdownIt from "markdown-it"
import { catalogue, type Entry } from "./catalogue.ts"

const md = new MarkdownIt({ html: false, linkify: true })
md.renderer.rules.link_open = (tokens, i, options, _env, renderer) => {
  const token = tokens[i]
  const href = String(token.attrGet("href"))
  if (!/^(?:[a-z]+:|[/#])/i.test(href)) {
    token.attrSet("href", "/" + href)
  } else if (/^(https?:)?\/\//i.test(href)) {
    token.attrSet("rel", "noopener noreferrer")
    token.attrSet("target", "_blank")
  }
  return renderer.renderToken(tokens, i, options)
}
md.renderer.rules.heading_open = (tokens, i, options, _env, renderer) =>
  renderer.renderToken(tokens, i, options) + `<a href="#${tokens[i].attrGet("id")}">`
md.renderer.rules.heading_close = (tokens, i, options, _env, renderer) =>
  "</a>" + renderer.renderToken(tokens, i, options)

const image = md.renderer.rules.image!
md.renderer.rules.image = (tokens, i, options, env, renderer) => {
  const token = tokens[i]
  const src = String(token.attrGet("src"))
  if (!/^(?:[a-z]+:|\/)/i.test(src)) token.attrSet("src", "/" + src)
  return image(tokens, i, options, env, renderer)
}

export function buildJournal(source: string, entries = catalogue) {
  for (const key of ["id", "slug"] as const) {
    const values = entries.map(entry => entry[key])
    if (new Set(values).size !== values.length || values.some(value => !/^[a-z0-9-]+$/.test(value))) {
      throw Error("Invalid or duplicate journal " + key)
    }
  }

  // CommonMark needs ASCII whitespace after hashes. Leave literal blocks intact.
  const lines = source.split(/\r?\n/)
  const literal = new Set<number>()
  for (const token of md.parse(source, {})) {
    if ((token.type === "code_block" || token.type === "fence") && token.map) {
      for (let i = token.map[0]; i < token.map[1]; i++) literal.add(i)
    }
  }
  const normalized = lines.map((line, i) => literal.has(i) ? line : line.replace(/^( {0,3}#{1,6})\u00a0/, "$1 ")).join("\n")
  const env = {}
  const tokens = md.parse(normalized, env)
  const starts: { index: number, entry: Entry }[] = []
  for (const [index, token] of tokens.entries()) {
    if (token.type !== "heading_open" || token.level !== 0) continue
    const label = tokens[index + 1].content.toLowerCase().replace(/\s/g, "")
    const step = /^(?:step)?(\d+)([a-z]?)$/.exec(label)
    const id = label === "webworkerexperiment" ? "worker" : step?.[1]
    if (!id) continue
    if (step?.[2] && starts.at(-1)?.entry.id === id) continue
    const entry = entries.find(item => item.id === id)
    if (!entry || starts.some(start => start.entry === entry)) throw Error("Unknown or repeated step " + id)
    starts.push({ index, entry })
  }
  if (starts.length !== entries.length) throw Error("Missing journal article")
  const references = new Set<string>()
  function render(part: typeof tokens, sections = new Set<string>()) {
    for (const token of part) {
      for (const child of token.children ?? []) {
        const url = child.attrGet("href") ?? child.attrGet("src")
        if (typeof url !== "string") continue
        if (url.split("#")[0] === "journal-figures.md") {
          child.attrSet("href", "https://github.com/shafiul23/market-dashboard/blob/main/" + url)
        } else if (url.startsWith("#")) {
          if (!sections.has(url.slice(1))) throw Error("Missing section " + url)
        } else if (!/^(?:[a-z]+:|\/\/)/i.test(url)) {
          references.add(url)
        }
      }
    }
    return md.renderer.render(part, md.options, env)
  }
  const intro = render(tokens.slice(0, starts[0].index))
  const articles = starts.map(({ index, entry }, n) => {
    const part = tokens.slice(index, starts[n + 1]?.index)
    const minutes = Math.max(1, Math.ceil(part.map(t => t.content).join(" ").trim().split(/\s+/).length / 220))
    const sections = new Set<string>()
    for (const [i, token] of part.entries()) {
      if (token.type !== "heading_open") continue
      const id = part[i + 1].content.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")
      if (sections.has(id)) throw Error("Duplicate section " + id)
      sections.add(id)
      token.attrSet("id", id)
      token.attrSet("tabindex", "-1")
      token.tag = part[i + 2].tag = "h2"
    }
    if (!part.some(t => ["paragraph_open", "fence", "code_block"].includes(t.type))) {
      throw Error("Empty journal article " + entry.id)
    }
    return {
      ...entry,
      reference: entry.id === "worker" ? "Experiment" : "Step " + entry.id,
      minutes, sections, html: render(part, sections),
    }
  })
  return { intro, articles, references }
}
