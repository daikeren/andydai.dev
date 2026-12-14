import { readFile, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import process from 'node:process'
import { parse } from 'node-html-parser'
import sharp from 'sharp'

async function finish(input, output, grain) {
  const { data, info } = await sharp(input).autoOrient().resize(1440, 800).flatten({ background: '#fffced' }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })

  if (grain) {
    // Vary the ink coverage equally across channels so the paper stays neutral.
    let seed = 114
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 2 ** 32
    }
    for (let i = 0; i < data.length; i += 3) {
      const noise = (random() + random() + random() - 1.5) * 13
      const fleck = random() ** 160 * 0.31
      for (let j = i; j < i + 3; j++) {
        data[j] = Math.min(255, Math.max(0, data[j] + noise + (248 - data[j]) * fleck))
      }
    }
  }

  const webp = await sharp(data, { raw: info }).webp({ quality: 86, effort: 6 }).toBuffer()
  await writeFile(output, webp, { flag: 'wx' })
}

async function check() {
  const slugs = new Set()
  const missing = new Set()
  for (const home of ['dist/index.html', 'dist/en/index.html']) {
    const rows = parse(await readFile(home, 'utf8')).querySelectorAll('li[data-topics] a')
    if (!rows.length)
      throw new Error(`No posts in ${home}. Run pnpm build and check PostList.astro.`)

    for (const row of rows) {
      const href = row.getAttribute('href')
      const slug = basename(href)
      slugs.add(slug)
      const article = parse(await readFile(join('dist', href, 'index.html'), 'utf8'))
      for (const [page, width] of [[row, 576], [article, 1440]]) {
        const src = page.querySelector('img.post-cover')?.getAttribute('src')
        if (!src) {
          missing.add(slug)
          continue
        }
        const meta = await sharp(join('dist', src)).metadata()
        if (!basename(src).startsWith(`${slug}.`) || meta.width !== width || meta.height !== width * 5 / 9)
          throw new Error(`Unexpected cover for ${href}: ${src} (${meta.width}×${meta.height})`)
      }
    }
  }
  console.log(`${slugs.size} posts, ${missing.size} missing covers`)
  for (const slug of missing)
    console.log(slug)
  if (missing.size)
    process.exitCode = 1
}

const [command, input, output, flag] = process.argv.slice(2)
if (command === 'check') {
  await check()
}
else if (command === 'finish' && input && output?.endsWith('.webp') && (!flag || flag === '--grain')) {
  await finish(input, output, flag === '--grain')
}
else {
  console.log('From repo root: node covers.mjs check (after pnpm build) | finish input.png new.webp [--grain]')
  process.exitCode = command === '--help' ? 0 : 1
}
