const puppeteer=require('puppeteer-core');
const EXE='/home/sandbox/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
(async()=>{
 const browser=await puppeteer.launch({executablePath:EXE,args:['--no-sandbox']});
 async function shot(name,w,h,actions){
   const page=await browser.newPage();
   await page.setViewport({width:w,height:h,isMobile:w<500,hasTouch:w<500});
   await page.setRequestInterception(true);
   let ext=0;
   page.on('request',r=>{const u=r.url();if(u.startsWith('http://localhost:8899'))r.continue();else{ext++;r.abort()}});
   await page.goto('http://localhost:8899/',{waitUntil:'networkidle0',timeout:20000});
   await new Promise(r=>setTimeout(r,1200));
   if(actions)await actions(page);
   await page.screenshot({path:'/downloads/ww-shots5/'+name+'.png'});
   const info=await page.evaluate(()=>({ext:0,dots:window.__ww?1:0}));
   console.log(name,'ok ext-blocked:',ext);
   await page.close();
 }
 const fs=require('fs');fs.mkdirSync('/downloads/ww-shots5',{recursive:true});
 // mobile home
 await shot('m5-home',390,844);
 // desktop home
 await shot('d5-home',1366,900);
 // desktop Arabic (headline swap + RTL)
 await shot('d5-arabic',1366,900,async p=>{await p.select('#wwlang','ar');await new Promise(r=>setTimeout(r,900))});
 // mobile Arabic
 await shot('m5-arabic',390,844,async p=>{await p.select('#wwlang','ar');await new Promise(r=>setTimeout(r,900))});
 // FX page with new indicators (desktop)
 { const page=await browser.newPage();await page.setViewport({width:1366,height:900});
   await page.goto('http://localhost:8899/fx/usd-eur/',{waitUntil:'networkidle0',timeout:20000});
   await new Promise(r=>setTimeout(r,600));
   const txt=await page.evaluate(()=>document.body.innerText);
   console.log('FX indicators:',['MACD','Bollinger','Stochastic','RSI'].map(k=>k+':'+txt.includes(k)).join(' '));
   await page.screenshot({path:'/downloads/ww-shots5/d5-fx.png'});await page.close(); }
 // coin page with new indicators
 { const page=await browser.newPage();await page.setViewport({width:1366,height:900});
   await page.goto('http://localhost:8899/coin/bitcoin/',{waitUntil:'networkidle0',timeout:20000});
   await new Promise(r=>setTimeout(r,600));
   const txt=await page.evaluate(()=>document.body.innerText);
   console.log('coin indicators:',['breadth','Fear & Greed','median'].map(k=>k+':'+txt.includes(k)).join(' '));
   await page.close(); }
 // Arabic headline swap check
 { const page=await browser.newPage();await page.setViewport({width:1366,height:900});
   await page.goto('http://localhost:8899/',{waitUntil:'networkidle0',timeout:20000});
   await page.select('#wwlang','ar');await new Promise(r=>setTimeout(r,800));
   const res=await page.evaluate(()=>{const els=[...document.querySelectorAll('[data-h]')];
     return {n:els.length,swapped:els.filter(e=>/[\u0600-\u06FF]/.test(e.textContent)).length,dir:document.documentElement.dir}});
   console.log('arabic swap:',JSON.stringify(res));await page.close(); }
 await browser.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
