import puppeteer from 'puppeteer-core'
import { CHROME_PATH } from './chrome-path.mjs'
const browser = await puppeteer.launch({
  executablePath: CHROME_PATH,
  headless: 'new',
  args: ['--window-size=1600,900', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 900 })
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 60000 })
await new Promise((r) => setTimeout(r, 6500))
await page.evaluate(() => document.querySelector('#iletisim').scrollIntoView())
await new Promise((r) => setTimeout(r, 3500))
await page.screenshot({ path: '/tmp/emremotors-contact.png' })
console.log('iletişim bölümü görüntüsü alındı')
await browser.close()
