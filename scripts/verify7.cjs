// Verify Arabic rendering + compare box + language button; take screenshots.
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const OUT = '/downloads/ww-shots7';
fs.mkdirSync(OUT, { recursive: true });
const CHROME = '/home/sandbox/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
const BASE = 'http://127.0.0.1:8899';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function shot(browser, url, name, opts = {}) {
  const page = await browser.newPage();
  await page.setViewport(opts.mobile ? { width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 } : { width: 1366, height: 900 });
  if (opts.tz) await page.emulateTimezone(opts.tz);
  const reqs = [];
  page.on('request', r => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) reqs.push(r.url()); });
  await page.goto(BASE + url, { waitUntil: 'networkidle0', timeout: 30000 });
  // choose Arabic
  await page.select('#wwlang', 'ar');
  await sleep(1200);
  const info = await page.evaluate(() => {
    const leftover = [];
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const t = el.textContent.trim();
      if (/[A-Za-z]{4}/.test(t) && !el.querySelector('a') && !/GDELT|ECB|Frankfurter|alternative|Treasury|Fear|Greed|RSI|MACD|ADVERTISEMENT|World Bank|paged|UTC|Bitcoin/.test(t)) leftover.push(el.getAttribute('data-i18n') + '=' + t.slice(0, 60));
    });
    const cmp = document.getElementById('vscmp-body');
    return {
      dir: document.documentElement.dir,
      leftover: leftover.slice(0, 12),
      cmpText: cmp ? cmp.innerText.replace(/\n/g, ' | ').slice(0, 300) : null,
      h1: document.querySelector('h1') ? document.querySelector('h1').innerText.slice(0, 60) : null,
    };
  });
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  console.log('==', name, JSON.stringify(info, null, 1));
  if (reqs.length) console.log('  EXTERNAL REQS:', reqs.slice(0, 5));
  await page.close();
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  await shot(browser, '/country/south-africa/', 'ar-country-mobile', { mobile: true, tz: 'Africa/Cairo' });
  await shot(browser, '/', 'ar-home-mobile', { mobile: true, tz: 'Africa/Cairo' });
  await shot(browser, '/fx/eur-usd/', 'ar-fx-desktop', { tz: 'Africa/Cairo' });
  await shot(browser, '/coin/btc/', 'ar-coin-mobile', { mobile: true, tz: 'Africa/Cairo' });
  await shot(browser, '/day/', 'ar-day-desktop', { tz: 'Africa/Cairo' });
  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
