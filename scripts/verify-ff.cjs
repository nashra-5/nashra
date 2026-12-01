const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({browser:'firefox', headless:true, args:['--no-sandbox']});
  const page = await browser.newPage();
  const errors=[]; page.on('pageerror', e=>errors.push(e.message));
  await page.setViewport({width:390,height:844});
  await page.goto('http://localhost:8899/', {waitUntil:'load', timeout:30000});
  await new Promise(r=>setTimeout(r,4000));
  const info = await page.evaluate(()=>{
    const cv=document.querySelector('#gmap canvas');
    const w=window.__ww||{};
    return {canvas:!!cv, k:w.T?w.T.k:0, W:w.W, H:w.H};
  });
  console.log('firefox mobile:', JSON.stringify(info));
  await page.screenshot({path:'/downloads/ww-shots4/ff-mobile.png'});
  // check animation advances: sample __ww frames indirectly via screenshot diff later; here just wait and shoot again
  await new Promise(r=>setTimeout(r,1000));
  await page.screenshot({path:'/downloads/ww-shots4/ff-mobile-t1.png'});
  console.log('firefox errors:', errors.length?errors.join(' | '):'none');
  await browser.close();
})().catch(e=>{console.error('FATAL', e.message); process.exit(1);});
