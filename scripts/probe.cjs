const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({args:['--no-sandbox'], executablePath:'/home/sandbox/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell'});
  const page = await browser.newPage();
  await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  page.on('pageerror', e=>console.log('ERR', e.message));
  await page.goto('http://localhost:8899/', {waitUntil:'load', timeout:30000});
  await new Promise(r=>setTimeout(r,3000));
  console.log(await page.evaluate(()=>{
    const w=window.__ww||{}; const box=document.getElementById('gmap').getBoundingClientRect();
    const cv=document.querySelector('#gmap canvas');
    return JSON.stringify({T:w.T, fitK:w.fitK, B:w.B, W:w.W, H:w.H, box:{w:box.width,h:box.height}, cvCss:{w:cv.clientWidth,h:cv.clientHeight}, col0:(w.colors?w.colors():{})['world']});
  }));
  await browser.close();
})().catch(e=>{console.error('FATAL', e.message); process.exit(1);});
