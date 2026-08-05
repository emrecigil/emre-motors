// Hard refresh senaryosu: önbellek kapalı, loader kalkar kalkmaz araba sahnede mi?
import puppeteer from 'puppeteer-core'
import { CHROME_PATH } from './chrome-path.mjs'

const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: 'new',
  args: ['--window-size=1600,900', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 900 })
await page.setCacheEnabled(false) // hard refresh gibi: her şey yeniden insin
page.on('pageerror', (err) => console.log('[sayfa hatası]', err.message))

const t0 = Date.now()
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 60000 })

// autoplay engellenirse kontak düğmesi çıkar: gerçek kullanıcı gibi tıkla
try {
  await page.waitForSelector('.loader-start', { timeout: 4000 })
  console.log('kontak düğmesi çıktı, tıklanıyor')
  await page.click('.loader-start')
} catch {
  console.log('autoplay serbest: otomatik akış')
}

// loader DOM'dan kalkana kadar bekle
await page.waitForFunction(() => !document.querySelector('.loader'), { timeout: 30000 })
console.log(`loader ${((Date.now() - t0) / 1000).toFixed(1)} sn'de kalktı`)

// perde kalktığı an: araba giriş animasyonu oynuyor olmalı (boş sahne OLMAMALI)
await page.screenshot({ path: '/tmp/emremotors-firstload-0.png' })
await new Promise((r) => setTimeout(r, 2500))
await page.screenshot({ path: '/tmp/emremotors-firstload-1.png' })
console.log('perde kalkışı ve 2.5 sn sonrası görüntülendi')
await browser.close()
