(function(){
var KEY='ww_watch',LV='ww_last';
var T_=window.WWt||function(k,v){var s=k;if(v)for(var p in v)s=s.replace('{'+p+'}',v[p]);return s};
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function paintStars(){var w=load();document.querySelectorAll('[data-watch]').forEach(function(b){var on=!!w[b.dataset.watch];b.classList.toggle('on',on);b.textContent=on?T_('act.following'):T_('act.follow');b.setAttribute('aria-pressed',on)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-watch]');if(!b)return;var w=load(),k=b.dataset.watch;if(w[k])delete w[k];else w[k]={l:b.dataset.label,h:b.dataset.href};save(w);paintStars()});
paintStars();
var dEl=document.getElementById('wwdata'),D=dEl?JSON.parse(dEl.textContent):null;
// watchlist panel (home)
var mw=document.getElementById('mywatch');
function paintWatch(){if(!mw||!D)return;var w=load(),ks=Object.keys(w);
  if(!ks.length){mw.hidden=true;return}
  var h='<span class="tag">'+esc(T_('watch.title'))+'</span>';
  ks.forEach(function(k){var t=k.split(':'),v=w[k],extra='';
    if(t[0]==='c'&&D.countries&&D.countries[t[1]]){var c=D.countries[t[1]];extra=T_('watch.today',{n:c.c.all});var s=c.t.all[0];if(s)extra+=T_('watch.latest')+esc(s[0])}
    if(t[0]==='k'&&D.coins&&D.coins[t[1]]){var q=D.coins[t[1]];extra='$'+(q.p>=1?q.p.toFixed(2):q.p.toPrecision(3))+' · 24h '+(q.ch>=0?'+':'')+q.ch.toFixed(2)+'%'}
    h+='<div class="row" style="--c:var(--mkt)"><span class="d"></span><div><a class="t" href="'+esc(v.h)+'">'+esc(v.l)+'</a><span class="src">'+extra+'</span></div></div>'});
  mw.innerHTML=h;mw.hidden=false}
paintWatch();
// new since last visit (home)
var vb=document.getElementById('visit');
function paintVisit(){if(!vb||!D||!D.hrs)return;var last=+localStorage.getItem(LV)||0,now=Date.now();
  if(!last)return;
  var n=0;D.hrs.c.forEach(function(c,i){var t=D.hrs.t0-(23-i)*3600e3;if(t>last)n+=c});
  if(now-last>20*60e3){vb.textContent=T_('visit.back',{n:n.toLocaleString()});vb.hidden=false}}
paintVisit();
try{localStorage.setItem(LV,String(Date.now()))}catch(e){}
document.addEventListener('wwlang',function(){paintStars();paintWatch();paintVisit();fillCmp()});
// ---- visitor country detection + compare box (country pages)
var TZ2CC={'Africa/Cairo':'EG','Europe/London':'GB','Europe/Berlin':'DE','Europe/Paris':'FR','Europe/Madrid':'ES','Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/Brussels':'BE','Europe/Vienna':'AT','Europe/Stockholm':'SE','Europe/Oslo':'NO','Europe/Copenhagen':'DK','Europe/Helsinki':'FI','Europe/Warsaw':'PL','Europe/Prague':'CZ','Europe/Budapest':'HU','Europe/Bucharest':'RO','Europe/Athens':'GR','Europe/Istanbul':'TR','Europe/Kyiv':'UA','Europe/Kiev':'UA','Europe/Moscow':'RU','Asia/Riyadh':'SA','Asia/Dubai':'AE','Asia/Qatar':'QA','Asia/Karachi':'PK','Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Dhaka':'BD','Asia/Bangkok':'TH','Asia/Jakarta':'ID','Asia/Manila':'PH','Asia/Singapore':'SG','Asia/Kuala_Lumpur':'MY','Asia/Seoul':'KR','Asia/Tokyo':'JP','Asia/Shanghai':'CN','Asia/Hong_Kong':'HK','Asia/Jerusalem':'IL','Asia/Baghdad':'IQ','Asia/Amman':'JO','Asia/Beirut':'LB','Australia/Sydney':'AU','Australia/Melbourne':'AU','Pacific/Auckland':'NZ','America/New_York':'US','America/Chicago':'US','America/Denver':'US','America/Los_Angeles':'US','America/Toronto':'CA','America/Mexico_City':'MX','America/Sao_Paulo':'BR','America/Argentina/Buenos_Aires':'AR','Africa/Lagos':'NG','Africa/Nairobi':'KE','Africa/Johannesburg':'ZA','Africa/Accra':'GH','Africa/Casablanca':'MA','Africa/Algiers':'DZ','Africa/Tunis':'TN'};
function tzCC(){try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;if(tz&&TZ2CC[tz])return TZ2CC[tz]}catch(e){}
  var m=String(navigator.language||'').match(/-([A-Za-z]{2})\b/);return m?m[1].toUpperCase():null}
function manualCC(){try{return localStorage.getItem('ww-cc')||null}catch(e){return null}}
function cachedIpCC(){try{return localStorage.getItem('ww-ipcc')||null}catch(e){return null}}
var ipReq=null;
function ipCC(){if(ipReq)return ipReq;
  ipReq=fetch('https://ipwho.is/?fields=success,country_code').then(function(r){return r.json()}).then(function(j){
    return j&&j.success&&j.country_code?j.country_code:null}).catch(function(){return null})
    .then(function(cc){if(cc)return cc;
      return fetch('https://api.country.is/').then(function(r){return r.json()}).then(function(j){return j&&j.country?j.country:null}).catch(function(){return null})})
    .then(function(cc){if(cc){try{localStorage.setItem('ww-ipcc',cc)}catch(e){}}return cc});
  return ipReq}
function nm(iso){var en=(D.inm&&D.inm[iso])||iso;var g=D.i2g&&D.i2g[iso];return g&&window.WWcountry?window.WWcountry(g,en):en}
function fmtW(v){if(!v)return '\u2014';
  if(v>=1e12){var t=v/1e12;return T_('num.trillion',{v:t>=100?Math.round(t):t.toFixed(1)})}
  if(v>=1e9){var b=v/1e9;return T_('num.billion',{v:b>=100?Math.round(b):b.toFixed(1)})}
  if(v>=1e6){var m=v/1e6;return T_('num.million',{v:m>=100?Math.round(m):m.toFixed(1)})}
  if(v>=1e3){var k=v/1e3;return T_('num.thousand',{v:k>=100?Math.round(k):k.toFixed(1)})}
  return String(v)}
function fmtN(v){return v?fmtW(v):'\u2014'}
function rate(a,b){var rA=a==='EUR'?1:D.fx[a],rB=b==='EUR'?1:D.fx[b];if(!rA||!rB)return null;var r=rB/rA;return r>=100?r.toFixed(1):r>=1?r.toFixed(3):r.toPrecision(3)}
var vscmpVC=null; // currently shown visitor country
function paintPicker(card){var old=card.querySelector('.vscmp-pickrow');if(old)old.remove();
  if(!D.inm)return;
  var row=document.createElement('div');row.className='vscmp-pickrow';row.style.cssText='margin:-4px 0 10px;font-size:13px;color:var(--mu)';
  var lab=document.createElement('span');lab.textContent=T_('cmp.pick')+' ';row.appendChild(lab);
  var sel=document.createElement('select');sel.className='lang';sel.style.maxWidth='170px';
  var det=vscmpVC;
  var o0=document.createElement('option');o0.value='';o0.textContent=det?nm(det)+' ('+T_('cmp.auto')+')':T_('cmp.auto');sel.appendChild(o0);
  Object.keys(D.inm).sort(function(a,b){return D.inm[a].localeCompare(D.inm[b])}).forEach(function(iso){
    var o=document.createElement('option');o.value=iso;o.textContent=nm(iso);sel.appendChild(o)});
  sel.value=manualCC()||'';
  sel.addEventListener('change',function(){try{if(sel.value)localStorage.setItem('ww-cc',sel.value);else localStorage.removeItem('ww-cc')}catch(e){}
    vscmpVC=null;fillCmp()});
  row.appendChild(sel);card.insertBefore(row,card.querySelector('#vscmp-body'))}
function renderCmp(box,vc){
  var cm=D.cmp,out='';
  var w=D.wb&&D.wb[cm.iso2],wv=vc&&D.wb?D.wb[vc]:null;
  var vCur=vc&&D.ic?D.ic[vc]:null;
  var same=vc&&vc===cm.iso2;
  var S='display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:9px 0;border-top:1px solid rgba(120,140,180,.14)';
  function ind(k,ya,ta,f){
    if(ya==null&&ta==null)return;
    var yv=ya==null?'\u2014':f(ya),tv=ta==null?'\u2014':f(ta);
    var win=(ya!=null&&ta!=null&&ya!==ta)?(ya>ta):null;
    var yc=win===true?'color:var(--ac,#2dd4bf);font-weight:700':(win===false?'color:var(--mu)':'');
    var tc=win===false?'color:var(--ac,#2dd4bf);font-weight:700':(win===true?'color:var(--mu)':'');
    out+='<div style="padding:9px 0;border-top:1px solid rgba(120,140,180,.14)">';
    out+='<div style="font-size:12px;color:var(--mu);margin-bottom:5px">'+esc(T_(k))+'</div>';
    out+='<div style="'+S+';border-top:none;padding:0">';
    out+='<span style="'+yc+'">'+esc(nm(vc))+': '+yv+(win===true?' \u25B2':'')+'</span>';
    out+='<span style="'+tc+'">'+esc(nm(cm.iso2))+': '+tv+(win===false?' \u25B2':'')+'</span></div>';
    if(win!==null)out+='<div style="font-size:12px;color:var(--ac,#2dd4bf);margin-top:4px">'+esc(T_('cmp.higher',{c:nm(win?vc:cm.iso2)}))+'</div>';
    out+='</div>'}
  ind('cmp.pop',wv&&wv[0]!=null?wv[0]:null,w&&w[0]!=null?w[0]:null,fmtW);
  ind('cmp.gdp',wv&&wv[1]!=null?wv[1]:null,w&&w[1]!=null?w[1]:null,function(v){return '$'+fmtW(v)});
  ind('cmp.gdptot',wv&&wv[2]!=null?wv[2]:null,w&&w[2]!=null?w[2]:null,function(v){return '$'+fmtW(v)});
  ind('cmp.life',wv&&wv[3]!=null?wv[3]:null,w&&w[3]!=null?w[3]:null,function(v){return T_('cmp.years',{v:v})});
  ind('cmp.unemp',wv&&wv[4]!=null?wv[4]:null,w&&w[4]!=null?w[4]:null,function(v){return v+'%'});
  ind('cmp.infl',wv&&wv[5]!=null?wv[5]:null,w&&w[5]!=null?w[5]:null,function(v){return v+'%'});
  ind('cmp.popgrow',wv&&wv[6]!=null?wv[6]:null,w&&w[6]!=null?w[6]:null,function(v){return v+'%'});
  if(vCur||cm.cur){
    out+='<div style="padding:9px 0;border-top:1px solid rgba(120,140,180,.14)">';
    out+='<div style="font-size:12px;color:var(--mu);margin-bottom:5px">'+esc(T_('cmp.cur'))+'</div>';
    out+='<div style="'+S+';border-top:none;padding:0"><span>'+esc(nm(vc))+': '+esc(vCur||'\u2014')+'</span><span>'+esc(nm(cm.iso2))+': '+esc(cm.cur||'\u2014')+'</span></div>';
    if(!same&&vCur&&cm.cur&&vCur!==cm.cur){
      var r=rate(vCur,cm.cur);
      if(r)out+='<div style="font-size:13px;color:var(--ac,#2dd4bf);margin-top:4px;font-weight:700">'+esc(T_('cmp.rate',{a:vCur,r:r,b:cm.cur}))+'</div>';
      if(!r)out+='<p class="note" style="margin:4px 0 0">'+esc(T_('cmp.norate',{cur:(vCur==='EUR'||D.fx[vCur])?cm.cur:vCur}))+'</p>';
      var wb0=(document.querySelector('meta[name="wwbase"]')||{}).content||'';
      out+='<a class="more" href="'+wb0+'/converter/?from='+vCur+'&to='+cm.cur+'" style="color:var(--mkt);display:inline-block;margin-top:6px">'+esc(T_('conv.link'))+'</a>'}
    out+='</div>'}
  if(!out)out='<p class="note">'+esc(T_('cmp.nodata',{c:cm.name}))+'</p>';
  box.innerHTML=out;
  var h3=box.parentElement.querySelector('h3');
  if(h3)h3.textContent=same?T_('cmp.single',{c:nm(cm.iso2)}):T_('cmp.title',{c:nm(cm.iso2),cc:cm.cc,c:nm(cm.iso2)})}
function fillCmp(){var box=document.getElementById('vscmp-body');if(!box||!D||!D.cmp)return;
  var card=box.parentElement;
  var m=manualCC(),vc=m||cachedIpCC()||vscmpVC||tzCC();
  vscmpVC=vc;renderCmp(box,vc);paintPicker(card);
  if(vc==='IL')vc=null;
  if(!m&&!cachedIpCC()){ipCC().then(function(cc){if(!cc||cc==='IL'||manualCC())return;
    vscmpVC=cc;renderCmp(box,cc);paintPicker(card)})}}
fillCmp();

// ---- trading-style ticker (country pages) ----
(function(){
function _wwRenderTicker(){
  var tk=document.getElementById('vsticker');if(!tk||!D||!D.cmp)return;
  var fx=D.fx||{},pfx=D.pfx||{};
  function per(a,b,src){src=src||fx;var rA=a==='EUR'?1:src[a],rB=b==='EUR'?1:src[b];return rA&&rB?rB/rA:null}
  function fmtP(v){return v>=1000000?(v/1e6).toFixed(2)+'M':v>=1000?v.toLocaleString('en-US',{maximumFractionDigits:0}):v>=100?v.toFixed(1):v>=1?v.toFixed(2):v.toPrecision(4)}
  var items=[];
  function add(l,p,c){items.push({l:l,p:p,c:c})}
  var lc=D.cmp.cur;
  if(lc){var v=per('USD',lc),pv=per('USD',lc,pfx);if(v)add('USD/'+lc,fmtP(v),pv?(v/pv-1)*100:null)}
  var g=fx.XAU&&fx.USD?fx.USD/fx.XAU:null,gp=pfx.XAU&&pfx.USD?pfx.USD/pfx.XAU:null;
  if(g)add(T_('tick.gold'),'$'+fmtP(g),gp?(g/gp-1)*100:null);
  var bt=fx.BTC&&fx.USD?fx.USD/fx.BTC:null,bp=pfx.BTC&&pfx.USD?pfx.USD/pfx.BTC:null;
  if(bt)add('BTC','$'+fmtP(bt),bp?(bt/bp-1)*100:null);
  if(!items.length){tk.style.display='none';return}
  var prev=tk.__items;
  tk.__items=items;
  if(JSON.stringify(prev)===JSON.stringify(items)&&tk.querySelector('.tk-wrap'))return;
  function ih(it){
    var col=it.c==null?'var(--mu)':it.c>=0?'#4ade80':'#fb7185';
    var ar=it.c==null?'':it.c>=0?' \u25B2 ':' \u25BC ';
    return '<span style="margin-inline-end:26px;white-space:nowrap">'+esc(it.l)+' <b>'+esc(it.p)+'</b> <span style="color:'+col+';font-weight:700">'+ar+(it.c==null?'':Math.abs(it.c).toFixed(2)+'%')+'</span></span>'}
  var html=items.map(ih).join('')+'<span class="note" style="font-size:11px">'+esc(T_('tick.daily'))+'</span><span style="margin-inline-end:26px"></span>';
  tk.innerHTML='<div class="tk-wrap" style="display:inline-block;white-space:nowrap;will-change:transform">'+html+html+'</div>';
  if(tk.__raf)cancelAnimationFrame(tk.__raf);
  var wrap=tk.querySelector('.tk-wrap'),x=0,last=0;
  function step(ts){if(!wrap.isConnected)return;
    if(!last)last=ts;var dt=ts-last;last=ts;
    x-=dt*0.03;var w=wrap.scrollWidth/2;if(w>0&&-x>=w)x+=w;
    wrap.style.transform='translateX('+x+'px)';
    tk.__raf=requestAnimationFrame(step)}
  tk.__raf=requestAnimationFrame(step);
}
var _tkEl=document.getElementById('vsticker');
if(_tkEl){
  _wwRenderTicker();
  var _lg=document.getElementById('wwlang');
  if(_lg)_lg.addEventListener('change',function(){setTimeout(_wwRenderTicker,60)});
}
})();

// ---- currency converter page ----
(function(){
  var amt=document.getElementById('conv-amt');if(!amt||!D||!D.fx)return;
  var F=document.getElementById('conv-from'),T=document.getElementById('conv-to');
  var out=document.getElementById('conv-out'),rl=document.getElementById('conv-rate');
  function cr(a,b){var rA=a==='EUR'?1:D.fx[a],rB=b==='EUR'?1:D.fx[b];return rA&&rB?rB/rA:null}
  function cf(v){return v>=1e6?fmtW(v):v>=1000?Math.round(v).toLocaleString('en-US'):v>=1?v.toFixed(2):v.toPrecision(3)}
  function calc(){var a=parseFloat(amt.value);var r=cr(F.value,T.value);
    if(!a||a<=0||!r){out.textContent='';rl.textContent='';return}
    out.textContent=cf(a)+' '+F.value+' = '+cf(a*r)+' '+T.value;
    rl.textContent='1 '+F.value+' = '+(r>=100?r.toFixed(1):r>=1?r.toFixed(4):r.toPrecision(3))+' '+T.value}
  [amt,F,T].forEach(function(el){el.addEventListener('input',calc);el.addEventListener('change',calc)});
  var sw=document.getElementById('conv-swap');if(sw)sw.addEventListener('click',function(){var v=F.value;F.value=T.value;T.value=v;calc()});
  var q=new URLSearchParams(location.search);
  function okCur(c){return c&&(c==='EUR'||D.fx[c])?c:null}
  var df=okCur(q.get('from')),dt=okCur(q.get('to'));
  if(!df){var vc=cachedIpCC()||tzCC();df=(vc&&D.ic&&okCur(D.ic[vc]))||'USD'}
  if(!dt)dt='USD';
  if(df===dt)dt=df==='USD'?'EUR':'USD';
  F.value=df;T.value=dt;
  calc();
})();

// ---- visitor-localized news (home page) ----
(function(){
  var box=document.getElementById('vsnews');if(!box)return;
  var head=document.getElementById('vsnews-h');
  var base=(document.querySelector('meta[name="wwbase"]')||{}).content||'';
  var ccList=null,curNewsCC=null;
  function setHead(cc){if(head){head.removeAttribute('data-i18n');head.textContent=T_('home.yournews',{c:nm(cc)})}}
  function paintNewsPicker(){
    var old=box.parentElement.querySelector('.vsnews-pickrow');if(old)old.remove();
    if(!ccList||!ccList.length)return;
    var row=document.createElement('div');row.className='vsnews-pickrow';row.style.cssText='margin:-4px 0 10px;font-size:13px;color:var(--mu)';
    var lab=document.createElement('span');lab.textContent=T_('cmp.pick')+' ';row.appendChild(lab);
    var sel=document.createElement('select');sel.className='lang';sel.style.maxWidth='170px';
    var det=manualCC()?null:curNewsCC;
    var o0=document.createElement('option');o0.value='';o0.textContent=det?nm(det)+' ('+T_('cmp.auto')+')':T_('cmp.auto');sel.appendChild(o0);
    ccList.forEach(function(iso){var o=document.createElement('option');o.value=iso;o.textContent=nm(iso);sel.appendChild(o)});
    sel.value=manualCC()||'';
    sel.addEventListener('change',function(){try{if(sel.value)localStorage.setItem('ww-cc',sel.value);else localStorage.removeItem('ww-cc')}catch(e){}
      renderNews(sel.value||curNewsCC)});
    row.appendChild(sel);
    box.parentElement.insertBefore(row,box)}
  function renderNews(cc){
    if(!cc){box.innerHTML='<p class="note">'+esc(T_('home.nodetect'))+'</p>';paintNewsPicker();return}
    curNewsCC=cc;setHead(cc);
    fetch(base+'/assets/cc/'+cc+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(list){
      var h='';
      list.slice(0,8).forEach(function(s){
        h+='<div class="row" style="--c:var(--cty)"><span class="d"></span><div><a class="t" data-h="'+esc(s[0])+'" href="'+esc(s[1])+'" target="_blank" rel="nofollow noopener">'+esc(s[0])+'</a><span class="src"><u>'+esc(s[2])+'</u> · <span data-ts="'+s[4]+'"></span></div></div>'});
      box.innerHTML=h||'<p class="note">'+esc(T_('home.nocc',{c:nm(cc)}))+'</p>';
      if(window.WWfix)WWfix();if(window.WWapplyH)WWapplyH(box);paintNewsPicker();
    }).catch(function(){box.innerHTML='<p class="note">'+esc(T_('home.nocc',{c:nm(cc)}))+'</p>';paintNewsPicker()})}
  document.addEventListener('wwlang',function(){if(curNewsCC)setHead(curNewsCC);paintNewsPicker()});
  fetch(base+'/assets/cc/index.json').then(function(r){return r.json()}).then(function(j){
    ccList=Object.keys(j).sort(function(a,b){return nm(a).localeCompare(nm(b))});
    var m=manualCC();
    if(m&&m!=='IL'){renderNews(m);return}
    var cached=cachedIpCC();
    if(cached&&cached!=='IL'){renderNews(cached);return}
    ipCC().then(function(cc){
      var mm=manualCC();if(mm&&mm!=='IL'){renderNews(mm);return}
      if(cc&&cc!=='IL'){renderNews(cc);return}
      var tz=tzCC();renderNews(tz&&tz!=='IL'?tz:null)});
  }).catch(function(){box.innerHTML='';});
})();})();
