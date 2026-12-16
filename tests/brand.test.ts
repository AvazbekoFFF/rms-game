import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { GAME_DESCRIPTION, GAME_LOGO, GAME_NAME } from '../src/brand'

it('keeps the static launch and sharing metadata in sync with the game logo', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'))
  expect(manifest).toMatchObject({ name: GAME_NAME, short_name: GAME_NAME, description: GAME_DESCRIPTION })
  expect([GAME_LOGO.firstLine, GAME_LOGO.secondLine].join(' ')).toBe(GAME_NAME.toUpperCase())
  expect(html).toContain(`<title>${GAME_NAME}</title>`)
  for (const name of ['application-name', 'apple-mobile-web-app-title', 'og:title', 'og:site_name', 'twitter:title'])
    expect(html).toContain(`"${name}" content="${GAME_NAME}"`)
  for (const name of ['description', 'og:description', 'twitter:description']) expect(html).toContain(`"${name}" content="${GAME_DESCRIPTION}"`)
})
