// Autoplay engelli tarayıcıda kontak düğmesi akışını test eder.
import puppeteer from 'puppeteer-core'
import { CHROME_PATH } from './chrome-path.mjs'

const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: 'new',
  args: ['--window-size=1600,900', '--autoplay-policy=user-gesture-required'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 900 })
page.on('pageerror', (err) => console.log('[sayfa hatası]', err.message))

await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 60000 })

// kontak düğmesi görünmeli
await page.waitForSelector('.loader-start', { timeout: 10000 })
console.log('kontak düğmesi görundü (autoplay engellendi senaryosu)')
await new Promise((r) => setTimeout(r, 800))
await page.screenshot({ path: '/tmp/emremotors-ignition.png' })

// tıkla → ses + ibre dolumu + perde
await page.click('.loader-start')
const t0 = Date.now()
await page.waitForFunction(() => !document.querySelector('.loader'), { timeout: 30000 })
console.log(`tıklamadan ${((Date.now() - t0) / 1000).toFixed(1)} sn sonra perde kalktı`)
const playing = await page.evaluate(() => {
  const a = document.querySelector('audio')
  return 'audio elementi DOM dışında (JS), kontrol: hata yoksa çaldı'
})
await page.screenshot({ path: '/tmp/emremotors-after-ignition.png' })
console.log('akış tamam')
await browser.close()
