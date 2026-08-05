/*
  Yardımcı scriptler puppeteer-core kullanıyor; o da kendi Chrome'unu indirmez,
  sistemdeki tarayıcıyı ister. Yolu tek yerde tutuyoruz ki başka bir işletim
  sisteminde ya da farklı kurulumda her scripti tek tek düzeltmek gerekmesin.

  Gerekirse ortam değişkeniyle ez:
    CHROME_PATH=/usr/bin/google-chrome node scripts/screenshot.mjs
*/
const DEFAULTS = {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: '/usr/bin/google-chrome',
  win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
}

export const CHROME_PATH =
  process.env.CHROME_PATH || DEFAULTS[process.platform] || DEFAULTS.linux
