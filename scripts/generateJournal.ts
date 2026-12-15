import { mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs"
import { buildJournal } from "./journal.ts"

const output = "src/journal/generated"
const { intro, articles, references } = buildJournal(readFileSync("journal.md", "utf8"))

for (const reference of references) {
  const [path] = reference.split("#")
  if (!statSync("public/" + path).isFile()) throw Error("Missing journal asset " + path)
}

mkdirSync(output, { recursive: true })
const entries = articles.map(({ html, sections, ...entry }) => {
  if (!sections.size) throw Error("Missing article heading " + entry.id)
  for (const id of entry.related ?? []) {
    if (!articles.some(article => article.id === id)) throw Error("Missing related article " + id)
  }
  writeFileSync(`${output}/${entry.slug}.html`, html)
  return entry
})

writeFileSync(`${output}/manifest.json`, JSON.stringify({
  intro,
  articles: entries,
}, null, 2))

// Vite picks up every HTML file in this generated directory, including old slugs.
const current = new Set(articles.map(article => article.slug + ".html"))
for (const file of readdirSync(output)) {
  if (file.endsWith(".html") && !current.has(file)) {
    unlinkSync(`${output}/${file}`)
  }
}
