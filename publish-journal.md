# Publish journal entries

The dashboard reads `src/journal/articles.json` and loads individual HTML bodies
from `src/journal/articles/`. Development, tests and production builds use these
files directly. Publishing updates local files only.

## Prepare the catalogue

1. Read `journal.md` without editing it. Compare its numbered steps with the
   `articles` array in `src/journal/articles.json`. Keep lettered substeps with
   their parent. The Web Worker experiment has its own entry. If numbering is
   ambiguous or a new standalone experiment needs a boundary, flag it before
   publishing.
2. Append one object per new article. Use the step number as a string for
   `id`, a unique lowercase kebab-case `slug`, a concise technical `title`,
   a one-sentence `summary` grounded in the writing and a `topics` array using
   existing tags where possible. Optionally add `related` as an array of other
   article IDs. Preserve existing IDs and URLs.
3. Leave the intro, step labels, reading times and HTML to the publisher.
   It renders the original Markdown in source order, estimates reading time at
   220 words per minute and links figures to their sections on GitHub.

## Render and check

From the repository root with development dependencies installed, run

```sh
node scripts/publish-journal.mjs
npm run build
npm run lint
npm test -- src/routes.test.tsx
```

Review the diff and untracked files. Each new entry should have a matching
HTML file. Check the first and last paragraphs, heading links and any figures
against the source. Investigate unexpected changes to older articles. Check
the new URL under `/journal/<slug>` and its previous and next links without
starting the feed. Leave changes uncommitted for review.

The [original build-time generator](https://github.com/Shafiul23/market-dashboard/tree/archive/journal-generator)
is available for comparison.
