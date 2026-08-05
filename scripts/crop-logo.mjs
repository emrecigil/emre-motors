// Logoyu boş kenarlarından kırpıp public/logo.png olarak yazar. Kaynak PNG'nin
// zemini düz siyahsa önce alfaya çevirir, böylece koyu temada kutu gibi durmaz.
// Kullanım: node scripts/crop-logo.mjs <kaynak.png>
import { readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { CHROME_PATH } from './chrome-path.mjs'

const input = process.argv[2]
if (!input) {
  console.error('Kullanım: node scripts/crop-logo.mjs <kaynak.png>')
  process.exit(1)
}
const src = readFileSync(input).toString('base64')

const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new' })
const page = await browser.newPage()

const out = await page.evaluate(async (b64) => {
  const img = new Image()
  img.src = `data:image/png;base64,${b64}`
  await img.decode()
  const c = document.createElement('canvas')
  c.width = img.width
  c.height = img.height
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const imgData = ctx.getImageData(0, 0, c.width, c.height)
  const { data, width, height } = imgData

  // Zemin şeffaf değilse (hiç saydam piksel yoksa) siyah zemini alfaya çevir:
  // parlaklık → alfa, renk kanalları unpremultiply. Siyah üzerine gri/gümüş
  // logolar koyu temada kutu gibi görünmesin diye.
  let hasAlpha = false
  for (let i = 3; i < data.length; i += 4) if (data[i] < 8) { hasAlpha = true; break }
  if (!hasAlpha) {
    for (let i = 0; i < data.length; i += 4) {
      const lum = Math.max(data[i], data[i + 1], data[i + 2])
      if (lum > 0) {
        data[i] = Math.min(255, Math.round((data[i] * 255) / lum))
        data[i + 1] = Math.min(255, Math.round((data[i + 1] * 255) / lum))
        data[i + 2] = Math.min(255, Math.round((data[i + 2] * 255) / lum))
      }
      data[i + 3] = lum
    }
    ctx.putImageData(imgData, 0, 0)
  }

  let minX = width, minY = height, maxX = 0, maxY = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  const pad = 8
  minX = Math.max(0, minX - pad)
  minY = Math.max(0, minY - pad)
  maxX = Math.min(width - 1, maxX + pad)
  maxY = Math.min(height - 1, maxY + pad)

  const w = maxX - minX + 1
  const h = maxY - minY + 1
  const c2 = document.createElement('canvas')
  c2.width = w
  c2.height = h
  c2.getContext('2d').drawImage(c, minX, minY, w, h, 0, 0, w, h)
  return { dataUrl: c2.toDataURL('image/png'), w, h }
}, src)

writeFileSync('public/logo.png', Buffer.from(out.dataUrl.split(',')[1], 'base64'))
console.log(`public/logo.png yazıldı (${out.w}x${out.h})`)
await browser.close()
