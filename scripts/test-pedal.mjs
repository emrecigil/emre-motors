// Gaz pedalı etkileşimini uçtan uca test eder: pedala basılı tutar,
// hız göstergesini okur, arabanın çıkışını ve otomatik scroll'u doğrular.
import puppeteer from 'puppeteer-core'
import { CHROME_PATH } from './chrome-path.mjs'

const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: 'new',
  args: ['--window-size=1600,900', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 900 })
page.on('pageerror', (err) => console.log('[sayfa hatası]', err.message))

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 60000 })
// autoplay engelliyse kontak düğmesine bas
try {
  await page.waitForSelector('.loader-start', { timeout: 4000 })
  await page.click('.loader-start')
} catch {
  /* otomatik akış */
}
await page.waitForFunction(() => !document.querySelector('.loader'), { timeout: 30000 })
await new Promise((r) => setTimeout(r, 2500)) // araba girişi bitsin

const box = await (await page.$('.gas-pedal')).boundingBox()
if (!box) throw new Error('pedal bulunamadı')

// pedala bas ve tut
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
await page.mouse.down()
console.log('pedala basıldı, hızlanıyor...')

await new Promise((r) => setTimeout(r, 700))
const speedMid = await page.$eval('.gauge-num', (el) => el.textContent)
await page.screenshot({ path: '/tmp/emremotors-pedal-mid.png' })
console.log(`0.7 sn sonra hız göstergesi: ${speedMid} km/s`)

// yeni ivmeyle çıkış ~3 sn sürer; headless yavaş çalıştığı için payı bol tut
await new Promise((r) => setTimeout(r, 5800))
await page.screenshot({ path: '/tmp/emremotors-pedal-exit.png' })
await page.mouse.up()

// otomatik scroll'un araçlar bölümüne ulaşmasını bekle
await new Promise((r) => setTimeout(r, 2500))
const scrollY = await page.evaluate(() => Math.round(window.scrollY))
const vh = await page.evaluate(() => window.innerHeight)
console.log(`scrollY: ${scrollY}px (viewport: ${vh}px) → ${scrollY > vh * 0.6 ? 'OTOMATİK GEÇİŞ OK' : 'GEÇİŞ OLMADI!'}`)
await page.screenshot({ path: '/tmp/emremotors-pedal-after.png' })

// regresyon: sayfanın derinlerinde okurken kendiliğinden yukarı sarmamalı
await page.mouse.move(800, 450)
for (let i = 0; i < 6; i++) {
  await page.mouse.wheel({ deltaY: 700 })
  await new Promise((r) => setTimeout(r, 200))
}
await new Promise((r) => setTimeout(r, 1500))
const deepY = await page.evaluate(() => Math.round(window.scrollY))
await new Promise((r) => setTimeout(r, 4500)) // eski hata ~2.1 sn'de bir tetikleniyordu
const stillY = await page.evaluate(() => Math.round(window.scrollY))
console.log(
  `derin scroll: ${deepY}px → 4.5 sn sonra: ${stillY}px → ${
    Math.abs(stillY - deepY) < 60 ? 'GERİ SARMA YOK, OK' : 'GERİ SARIYOR, HATA!'
  }`
)
await page.screenshot({ path: '/tmp/emremotors-deep.png' })

await browser.close()
