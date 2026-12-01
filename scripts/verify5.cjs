const puppeteer = require('puppeteer');
const EXE='/home/sandbox/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
(async () => {
  const browser = await puppeteer.launch({args:['--no-sandbox'], executablePath:EXE});
  // ---- mobile ----
  let page = await browser.newPage();
  await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[]; page.on('pageerror', e=>errors.push('M:'+e.message));
  await page.setRequestInterception(true);
  const blocked=[];
  page.on('request', r=>{ const u=r.url();
    if(u.startsWith('http://localhost:8899')||u.startsWith('data:')) r.continue(); else { blocked.push(u.slice(0,80)); r.abort(); } });
  await page.goto('http://localhost:8899/', {waitUntil:'load', timeout:30000});
  await new Promise(r=>setTimeout(r,3500));
  await page.screenshot({path:'/downloads/ww-shots4/m4-home-t0.png'});
  await new Promise(r=>setTimeout(r,1000));
  await page.screenshot({path:'/downloads/ww-shots4/m4-home-t1.png'});
  // moderate zoom over Egypt area (right-center)
  await page.evaluate(()=>{ const cv=document.querySelector('#gmap canvas'); const r=cv.getBoundingClientRect();
    for(let i=0;i<7;i++){ cv.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width*0.62, clientY:r.top+r.height*0.42, deltaY:-260, bubbles:true, cancelable:true})); } });
  await new Promise(r=>setTimeout(r,1200));
  await page.screenshot({path:'/downloads/ww-shots4/m4-zoom-egypt.png'});
  // deep zoom stress (should stop at cap and still show borders)
  await page.evaluate(()=>{ const cv=document.querySelector('#gmap canvas'); const r=cv.getBoundingClientRect();
    for(let i=0;i<12;i++){ cv.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width*0.62, clientY:r.top+r.height*0.42, deltaY:-260, bubbles:true, cancelable:true})); } });
  await new Promise(r=>setTimeout(r,1200));
  const z = await page.evaluate(()=>window.__ww ? window.__ww.T.k/window.__ww.fitK : -1);
  console.log('zoom after stress (cap 12):', z.toFixed(1));
  await page.screenshot({path:'/downloads/ww-shots4/m4-zoom-max.png'});
  console.log('blocked 3rd-party:', blocked.length?blocked.join(';'):'none');
  await page.close();
  // ---- desktop ----
  page = await browser.newPage();
  await page.setViewport({width:1366,height:900,deviceScaleFactor:1});
  page.on('pageerror', e=>errors.push('D:'+e.message));
  await page.goto('http://localhost:8899/', {waitUntil:'load', timeout:30000});
  await new Promise(r=>setTimeout(r,3500));
  await page.screenshot({path:'/downloads/ww-shots4/d4-home.png'});
  // desktop: click a marker via mouse (center of europe cluster)
  await page.mouse.move(683,450); await page.mouse.wheel({deltaY:-700}); await new Promise(r=>setTimeout(r,900));
  await page.screenshot({path:'/downloads/ww-shots4/d4-zoom.png'});
  // coin + fx + country desktop
  await page.goto('http://localhost:8899/coin/btc/', {waitUntil:'load'}); await new Promise(r=>setTimeout(r,800));
  await page.screenshot({path:'/downloads/ww-shots4/d4-btc.png'});
  // arabic desktop
  await page.goto('http://localhost:8899/', {waitUntil:'load'});
  await page.evaluate(()=>localStorage.setItem('ww-lang','ar'));
  await page.reload({waitUntil:'load'}); await new Promise(r=>setTimeout(r,2500));
  await page.screenshot({path:'/downloads/ww-shots4/d4-arabic.png'});
  const ar = await page.evaluate(()=>({dir:document.documentElement.dir, h1:document.querySelector('h1.page').textContent}));
  console.log('desktop arabic:', JSON.stringify(ar));
  console.log('page errors:', errors.length?errors.join(' | '):'none');
  await browser.close();
})().catch(e=>{console.error('FATAL', e.message); process.exit(1);});
