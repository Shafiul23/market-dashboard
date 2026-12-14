import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

// Run after npm run build with CHROME_PATH set to a Chromium executable.
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  ignoreDefaultArgs: ['--hide-scrollbars'],
})
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  for (const width of [320, 375, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    await page.goto(server.resolvedUrls.local[0])
    const grouping = page.getByRole('combobox', { name: 'Grouping' })
    const list = page.getByRole('listbox')
    for (const label of ['Off', '£1000 buckets']) {
      assert.equal(await grouping.innerText(), label)
      await grouping.click()
      await list.waitFor()
      const bounds = await list.evaluate(el => ({
        width: el.clientWidth, content: el.scrollWidth,
        height: el.clientHeight, rows: el.scrollHeight,
        right: el.getBoundingClientRect().right,
      }))
      console.log(width, label, bounds)
      assert(bounds.content <= bounds.width && bounds.rows <= bounds.height)
      assert(bounds.right <= width)
      await grouping.press('End')
      await grouping.press('Enter')
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
