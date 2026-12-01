const puppeteer=require('puppeteer-core');
const EXE='/home/sandbox/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
(async()=>{
 const b=await puppeteer.launch({executablePath:EXE,args:['--no-sandbox']});
 const p=await b.newPage();await p.setViewport({width:1366,height:900});
 await p.goto('http://localhost:8899/fx/eur-usd/',{waitUntil:'networkidle0',timeout:20000});
 await new Promise(r=>setTimeout(r,500));
 await p.screenshot({path:'/downloads/ww-shots5/d5-fx.png'});
 await p.goto('http://localhost:8899/coin/btc/',{waitUntil:'networkidle0',timeout:20000});
 await new Promise(r=>setTimeout(r,500));
 await p.screenshot({path:'/downloads/ww-shots5/d5-coin.png'});
 await b.close();console.log('shots ok');
})().catch(e=>{console.error(e.message);process.exit(1)});
