// Kökteki ham araç fotoğraflarını filigran/bant bölgelerinden kırpıp
// public/images/cars/<slug>.jpg olarak kaydeder. Kırpma değerleri oran (0-1)
// cinsinden, görüntünün korunacak bölgesini tarif eder.
//
// Ham .jpeg dosyaları repoda tutulmuyor; script kendi fotoğraflarınla aynı işi
// yapabilmen için duruyor. JOBS listesini kendi dosya adlarınla güncelle.
import { readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { CHROME_PATH } from './chrome-path.mjs'

const JOBS = [
  { src: 'sf90.jpeg', out: 'sf90.jpg' }, // temiz
  { src: 'gt2rs.jpeg', out: 'gt2rs.jpg' }, // temiz
  { src: 'huracan.jpeg', out: 'huracan.jpg', keep: { y0: 0, y1: 0.9 } }, // alttaki filigranlar
  { src: 'cullinan.jpeg', out: 'cullinan.jpg', keep: { y0: 0.09, y1: 0.905 } }, // üst/alt bayi bantları
  { src: 'esclade.jpeg', out: 'escalade.jpg', keep: { x0: 0.09, x1: 0.91 } }, // yanlardaki siyah bantlar
  { src: 's680.jpeg', out: 'maybach.jpg', keep: { y0: 0.27, y1: 1 } }, // üstteki logo + şerit
]

const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new' })
const page = await browser.newPage()

for (const job of JOBS) {
  const b64 = readFileSync(job.src).toString('base64')
  const keep = { x0: 0, x1: 1, y0: 0, y1: 1, ...job.keep }
  const out = await page.evaluate(
    async (data, k) => {
      const img = new Image()
      img.src = `data:image/jpeg;base64,${data}`
      await img.decode()
      const sx = Math.round(img.width * k.x0)
      const sy = Math.round(img.height * k.y0)
      const sw = Math.round(img.width * (k.x1 - k.x0))
      const sh = Math.round(img.height * (k.y1 - k.y0))
      // kart boyutu için 1280px genişlik yeterli
      const scale = Math.min(1, 1280 / sw)
      const c = document.createElement('canvas')
      c.width = Math.round(sw * scale)
      c.height = Math.round(sh * scale)
      c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height)
      return c.toDataURL('image/jpeg', 0.87)
    },
    b64,
    keep
  )
  const buf = Buffer.from(out.split(',')[1], 'base64')
  writeFileSync(`public/images/cars/${job.out}`, buf)
  console.log(`${job.out} yazıldı (${Math.round(buf.length / 1024)} KB)`)
}

await browser.close()
