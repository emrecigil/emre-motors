// Siteyi headless Chrome'da açar, konsol hatalarını yazdırır ve
// hero + scroll ortası ekran görüntüsü alır.
// Kullanım: node scripts/screenshot.mjs
import puppeteer from 'puppeteer-core'
import { CHROME_PATH } from './chrome-path.mjs'

const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: 'new',
  args: ['--window-size=1600,900', '--hide-scrollbars'],
})

const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 900 })

page.on('console', (msg) => {
  const type = msg.type()
  if (type === 'error' || type === 'warning') console.log(`[konsol:${type}]`, msg.text())
})
page.on('pageerror', (err) => console.log('[sayfa hatası]', err.message))
page.on('requestfailed', (req) =>
  console.log('[istek hatası]', req.url(), req.failure()?.errorText)
)

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 60000 })
// autoplay engelliyse kontak düğmesine bas
try {
  await page.waitForSelector('.loader-start', { timeout: 4000 })
  await page.click('.loader-start')
} catch {
  /* otomatik akış */
}
// loader + araba girişi bitsin
await page.waitForFunction(() => !document.querySelector('.loader'), { timeout: 30000 })
await new Promise((r) => setTimeout(r, 2500))
await page.screenshot({ path: '/tmp/emremotors-hero.png' })
console.log('hero ekran görüntüsü alındı')

// scroll ortası: araba çıkış animasyonunun ortası
await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.5))
await new Promise((r) => setTimeout(r, 1500))
await page.screenshot({ path: '/tmp/emremotors-mid.png' })
console.log('scroll-ortası ekran görüntüsü alındı')

// araçlar bölümü
await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.6))
await new Promise((r) => setTimeout(r, 2000))
await page.screenshot({ path: '/tmp/emremotors-cars.png' })
console.log('araçlar ekran görüntüsü alındı')

await browser.close()
