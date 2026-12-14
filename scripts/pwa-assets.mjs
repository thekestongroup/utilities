// Generates Keston Utilities PWA icons and iOS startup splash screens on solid
// brand navy (#023750). Needs Playwright (e.g. from a Keston UI checkout):
//   NODE_PATH="../ui/node_modules" node scripts/pwa-assets.mjs
const { chromium } = await import('playwright').catch(() =>
  import(new URL('../../ui/node_modules/playwright/index.mjs', import.meta.url).href),
)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const svg = readFileSync('public/brand/utilities-splash.svg', 'utf8')
mkdirSync('public/icons', { recursive: true })
mkdirSync('public/startup', { recursive: true })

// CSS width × height, pixel ratio (portrait).
const devices = [
  [440, 956, 3], [402, 874, 3], [420, 912, 3], [430, 932, 3], [393, 852, 3], [428, 926, 3], [390, 844, 3],
  [375, 812, 3], [414, 896, 3], [414, 896, 2], [375, 667, 2], [414, 736, 3], [320, 568, 2],
  [1032, 1376, 2], [1024, 1366, 2], [834, 1210, 2], [834, 1194, 2], [820, 1180, 2], [834, 1112, 2], [810, 1080, 2], [768, 1024, 2], [744, 1133, 2],
]

const browser = await chromium.launch()

async function renderSquare(size, markPct) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
  await page.setContent(
    `<body style="margin:0;width:100vw;height:100vh;display:grid;place-items:center;background:#023750"><div style="width:${markPct}%;height:${markPct}%">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`,
  )
  const buf = await page.screenshot()
  await page.close()
  return buf
}

// App icons (safe-zone padded so maskable and any both look crisp).
writeFileSync('public/icons/icon-192.png', await renderSquare(192, 92))
writeFileSync('public/icons/icon-512.png', await renderSquare(512, 92))
const touchIcon = await renderSquare(180, 94)
writeFileSync('public/apple-touch-icon.png', touchIcon)
writeFileSync('public/apple-touch-icon-precomposed.png', touchIcon)

const links = []
for (const [w, h, dpr] of devices) {
  for (const landscape of w >= 744 ? [false, true] : [false]) {
    const [vw, vh] = landscape ? [h, w] : [w, h]
    const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: dpr })
    await page.setContent(
      `<body style="margin:0;height:100vh;display:grid;place-items:center;background:#023750"><div style="width:150px;height:150px">${svg.replace('<svg ', '<svg width="150" height="150" ')}</div></body>`,
    )
    const name = `${vw * dpr}x${vh * dpr}.png`
    writeFileSync(`public/startup/${name}`, await page.screenshot())
    await page.close()
    links.push(
      `    <link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${dpr}) and (orientation: ${landscape ? 'landscape' : 'portrait'})" href="./startup/${name}" />`,
    )
  }
}

await browser.close()
console.log(links.join('\n'))
