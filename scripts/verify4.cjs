const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({args:['--no-sandbox'], executablePath:'/home/sandbox/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell'});
  const page = await browser.newPage();
  await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[], blocked=[];
  page.on('pageerror', e=>errors.push(e.message));
  // block EVERYTHING not same-origin: proves no third-party dependency
  await page.setRequestInterception(true);
  page.on('request', r=>{
    const u=r.url();
    if(u.startsWith('http://localhost:8899')||u.startsWith('data:')||u.startsWith('blob:')) r.continue();
    else { blocked.push(u.slice(0,90)); r.abort(); }
  });
  await page.goto('http://localhost:8899/', {waitUntil:'load', timeout:30000});
  await new Promise(r=>setTimeout(r,3500));
  const info = await page.evaluate(()=>{
    const cv=document.querySelector('#gmap canvas');
    return {canvas: !!cv, cw: cv?cv.width:0, svgHidden: document.getElementById('atlas').style.display};
  });
  console.log('map info:', JSON.stringify(info));
  await page.screenshot({path:'/downloads/ww-shots4/m4-home-t0.png'});
  await new Promise(r=>setTimeout(r,1000));
  await page.screenshot({path:'/downloads/ww-shots4/m4-home-t1.png'});
  // zoom over Egypt via wheel events
  await page.evaluate(()=>{ const cv=document.querySelector('#gmap canvas'); const r=cv.getBoundingClientRect();
    for(let i=0;i<14;i++){ cv.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width*0.6, clientY:r.top+r.height*0.45, deltaY:-240, bubbles:true, cancelable:true})); } });
  await new Promise(r=>setTimeout(r,1200));
  await page.screenshot({path:'/downloads/ww-shots4/m4-zoom-egypt.png'});
  // tap near a marker -> should navigate to a country page
  const tap = await page.evaluate(()=>{ const cv=document.querySelector('#gmap canvas'); const r=cv.getBoundingClientRect();
    return {x:r.left+r.width/2, y:r.top+r.height/2}; });
  // reset first
  await page.evaluate(()=>{ [...document.querySelectorAll('.mapbar .pill')].find(b=>b.dataset.act==='reset').click(); });
  await new Promise(r=>setTimeout(r,1500));
  // find USA marker screen pos by probing: use internal state? just tap center-ish of USA: project via page's own functions not exposed; instead tap a big marker: use Egypt (start). We'll tap using DOM overlay positions is not possible (canvas). Tap where Russia label approx? Skip precise: tap center of canvas where many EU markers are.
  await page.touchscreen.tap(tap.x, tap.y);
  await new Promise(r=>setTimeout(r,1500));
  console.log('after tap url:', page.url());
  await page.screenshot({path:'/downloads/ww-shots4/m4-after-tap.png'});
  // Arabic
  await page.goto('http://localhost:8899/', {waitUntil:'load', timeout:30000});
  await page.evaluate(()=>{ localStorage.setItem('ww-lang','ar'); });
  await page.reload({waitUntil:'load'});
  await new Promise(r=>setTimeout(r,2500));
  const ar = await page.evaluate(()=>({dir: document.documentElement.dir, h1: document.querySelector('h1.page').textContent, nav1: document.querySelector('nav a').textContent}));
  console.log('arabic:', JSON.stringify(ar));
  await page.screenshot({path:'/downloads/ww-shots4/m4-arabic.png'});
  console.log('page errors:', errors.length?errors.join(' | '):'none');
  console.log('blocked 3rd-party requests:', blocked.length?blocked.slice(0,10).join(' ; '):'none');
  await browser.close();
})().catch(e=>{console.error('FATAL', e.message); process.exit(1);});
