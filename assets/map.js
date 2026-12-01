(function(){
var el=document.getElementById('wwdata');if(!el)return;
var D=JSON.parse(el.textContent);
var box=document.getElementById('gmap'),svg=document.getElementById('atlas');if(!box)return;
var T_=window.WWt||function(k,v){var s=k;if(v)for(var p in v)s=s.replace('{'+p+'}',v[p]);return s};
var base=(document.currentScript&&document.currentScript.src||'').replace(/assets\/map\.js.*$/,'');
function fallback(){box.hidden=true;if(svg)svg.style.display=''}
if(!window.topojson||!window.requestAnimationFrame){fallback();return}
function cssVar(v){var m=/^var\((--[a-z-]+)\)$/.exec(v);return m?getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim()||'#5eead4':v}
var COL={};for(var ck in D.colors)COL[ck]=cssVar(D.colors[ck]);
var layer='all';
var codes=Object.keys(D.countries);
var top18=codes.slice().sort(function(a,b){return D.countries[b].c.all-D.countries[a].c.all}).slice(0,18);
function shortN(n){return n.replace('United States','USA').replace('United Kingdom','UK').replace('United Arab Emirates','UAE')}

// ---- Natural Earth projection (forward only), raw units
function prj(lon,lat){var phi=lat*Math.PI/180,p2=phi*phi,p4=p2*p2,l=lon*Math.PI/180;
  return [l*(0.8707-0.131979*p2+p4*(-0.013791+p4*(0.003971*p2-0.001529*p4))),
          phi*(1.007226+p2*(0.015085+p4*(-0.044475+0.028874*p2-0.005916*p4)))]}

box.hidden=false;if(svg)svg.style.display='none';
var cv=document.createElement('canvas');
cv.setAttribute('role','img');cv.setAttribute('aria-label','World map. Glowing circles are countries with news. Use the country list below for keyboard navigation.');
box.appendChild(cv);
var ctx=cv.getContext('2d');
var bcv=document.createElement('canvas'),bctx=bcv.getContext('2d');
var W=0,H=0,dpr=Math.min(2,window.devicePixelRatio||1);
var T={cx:0,cy:0,k:1},Tb={cx:0,cy:0,k:1},fitK=1,B=null,baseDirty=true,lastBase=0;

function scr(p){return [(p[0]-T.cx)*T.k+W/2,(T.cy-p[1])*T.k+H/2]}
function unscr(px,py){return [T.cx+(px-W/2)/T.k,T.cy-(py-H/2)/T.k]}
function zoom(){return T.k/fitK}
function clampT(){var z=Math.max(0.7,Math.min(12,T.k/fitK));T.k=fitK*z;
  if(B){var mx=(B[1][0]-B[0][0])*0.6,my=(B[1][1]-B[0][1])*0.6;
  T.cx=Math.max(B[0][0]-mx,Math.min(B[1][0]+mx,T.cx));T.cy=Math.max(B[0][1]-my,Math.min(B[1][1]+my,T.cy))}}

var GEO=null,CITIES=D.cities||[];
function eachRing(g,cb){var i,j,gs=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
  for(i=0;i<gs.length;i++)for(j=0;j<gs[i].length;j++)cb(gs[i][j])}

function drawBase(){
  if(!GEO||!W)return;
  bcv.width=W*dpr;bcv.height=H*dpr;bctx.setTransform(dpr,0,0,dpr,0,0);
  bctx.clearRect(0,0,W,H);
  var z=zoom(),i,f,feats=GEO.features;
  bctx.beginPath();
  for(i=0;i<feats.length;i++){eachRing(feats[i].geometry,function(ring){
    var px=null;
    for(var j=0;j<ring.length;j++){var s=scr(prj(ring[j][0],ring[j][1]));
      if(px===null||Math.abs(ring[j][0]-px)>180)bctx.moveTo(s[0],s[1]);else bctx.lineTo(s[0],s[1]);px=ring[j][0]}})}
  bctx.fillStyle='#14203e';bctx.fill();
  bctx.strokeStyle='rgba(126,163,224,.45)';bctx.lineWidth=Math.max(.4,Math.min(1.2,.55*Math.sqrt(z)));bctx.stroke();
  // cities (decluttered: skip labels too close to one already drawn)
  var shown=0,placed=[];
  bctx.textBaseline='middle';bctx.font='500 10px Inter,Arial,sans-serif';
  for(i=0;i<CITIES.length&&shown<140;i++){var c=CITIES[i],thr=c.sr<=2?1.6:c.sr<=5?2.6:c.sr<=7?4.2:6.5;
    if(z<thr)continue;var s=scr(prj(c.lo,c.la));if(s[0]<-40||s[0]>W+40||s[1]<-20||s[1]>H+20)continue;
    var clash=false;for(var q=0;q<placed.length;q++){if(Math.abs(placed[q][0]-s[0])<34&&Math.abs(placed[q][1]-s[1])<12){clash=true;break}}
    if(clash)continue;placed.push(s);
    bctx.fillStyle='#8ba3d8';bctx.beginPath();bctx.arc(s[0],s[1],1.7,0,7);bctx.fill();
    bctx.fillStyle='rgba(158,178,222,.92)';bctx.fillText(c.n,s[0]+4,s[1]);shown++}
  // country labels
  bctx.font='600 11.5px Inter,Arial,sans-serif';
  codes.forEach(function(cc){var c=D.countries[cc];if(c.la==null)return;
    if(top18.indexOf(cc)<0&&z<3.2)return;
    if(!(c.c[layer]||0))return;
    var s=scr(prj(c.lo,c.la));if(s[0]<-60||s[0]>W+60||s[1]<-20||s[1]>H+20)return;
    bctx.fillStyle='#fff';bctx.shadowColor='#000';bctx.shadowBlur=3;
    bctx.fillText(shortN(c.n),s[0]+10,s[1]-8);bctx.shadowBlur=0});
  bctx.font='500 10px Inter,Arial,sans-serif';bctx.fillStyle='rgba(140,160,205,.75)';
  bctx.fillText('Map: Natural Earth',8,H-10);
  Tb={cx:T.cx,cy:T.cy,k:T.k};baseDirty=false;lastBase=performance.now();
}

function markersVisible(){var out=[],i;
  if(D.pts&&D.pts.length){for(i=0;i<D.pts.length;i++){var q=D.pts[i];
    if(layer!=='all'&&q.tp.indexOf(layer)<0)continue;
    out.push({cc:q.cc,top:q.top,n:q.n,p:prj(q.lo,q.la)})}return out}
  for(i=0;i<codes.length;i++){var c=D.countries[codes[i]];
  if(c.la==null)continue;var n=c.c[layer]||0;if(!n)continue;
  out.push({cc:codes[i],top:c.top,n:n,p:prj(c.lo,c.la)})}return out}

function drawFrame(now){
  if(document.hidden||!GEO)return;
  if(baseDirty&&now-lastBase>130)drawBase();
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  // composite base with affine remap
  var sx=T.k/Tb.k,tx=(Tb.cx-T.cx)*T.k+W/2*(1-sx),ty=(Tb.cy-T.cy)*T.k+H/2*(1-sx);
  if(baseDirty){ctx.setTransform(dpr*sx,0,0,dpr*sx,dpr*tx,dpr*ty);ctx.drawImage(bcv,0,0,W,H);ctx.setTransform(dpr,0,0,dpr,0,0)}
  else ctx.drawImage(bcv,0,0,W,H);
  // markers + pulse rings (pure JS, no CSS animation)
  var ms=markersVisible();
  for(var i=0;i<ms.length;i++){var m=ms[i],s=scr(m.p);
    if(s[0]<-60||s[0]>W+60||s[1]<-60||s[1]>H+60)continue;
    var r0=(5+Math.min(20,Math.sqrt(m.n)*2.2))*.42;
    var col=layer==='all'?COL[m.top]:COL[layer];
    var beat=1+0.16*Math.sin(now/340+i);
    for(var w=0;w<2;w++){var ph=((now/2400)+w*0.5+(i%7)*0.05)%1;
      var rr=r0+ph*(r0*2.6+9);
      ctx.globalAlpha=(1-ph)*0.75;ctx.strokeStyle=col;ctx.lineWidth=1.7;
      ctx.beginPath();ctx.arc(s[0],s[1],rr,0,7);ctx.stroke()}
    ctx.globalAlpha=1;ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;
    ctx.beginPath();ctx.arc(s[0],s[1],r0*beat,0,7);ctx.fill();ctx.shadowBlur=0}
  ctx.globalAlpha=1;
  requestAnimationFrame(drawFrame);
}

// ---- tween
var tw=null;
function flyTo(lon,lat,z,dur){var p=prj(lon,lat),t0=performance.now(),a={cx:T.cx,cy:T.cy,k:T.k},bk=fitK*z;
  tw={step:function(now){var u=Math.min(1,(now-t0)/(dur||900)),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    T.cx=a.cx+(p[0]-a.cx)*e;T.cy=a.cy+(p[1]-a.cy)*e;T.k=a.k+(bk-a.k)*e;clampT();baseDirty=true;
    if(u<1)requestAnimationFrame(function(n){tw&&tw.step(n)});else tw=null}};
  requestAnimationFrame(function(n){tw&&tw.step(n)})}
var interacted=false;
function homeK(){return Math.max(fitK,Math.min(0.84*H/(B[1][1]-B[0][1]),fitK*3.4))}
function homeTarget(){var k=homeK(),p=prj(8,26),cy;
  if(k<=fitK*1.02)cy=(B[0][1]+B[1][1])/2;else cy=B[1][1]+(14-H/2)/k;
  return {p:[p[0],cy],z:k/fitK}}
function applyHome(){if(!B)return;var t=homeTarget();T.cx=t.p[0];T.cy=t.p[1];T.k=t.z*fitK;clampT();baseDirty=true}
function home_(){if(!B)return;var t=homeTarget();flyToRaw(t.p,t.z,900)}
function flyToRaw(p,z,dur){var t0=performance.now(),a={cx:T.cx,cy:T.cy,k:T.k},bk=fitK*z;
  tw={step:function(now){var u=Math.min(1,(now-t0)/dur),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    T.cx=a.cx+(p[0]-a.cx)*e;T.cy=a.cy+(p[1]-a.cy)*e;T.k=a.k+(bk-a.k)*e;clampT();baseDirty=true;
    if(u<1)requestAnimationFrame(function(n){tw&&tw.step(n)});else tw=null}};
  requestAnimationFrame(function(n){tw&&tw.step(n)})}

// ---- interaction
var ptrs=new Map(),moved=0,downT=0,pinchD=0;
cv.addEventListener('pointerdown',function(e){interacted=true;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===1){moved=0;downT=performance.now()}else if(ptrs.size===2){var a=[...ptrs.values()];pinchD=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}
  tw=null;cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',function(e){if(!ptrs.has(e.pointerId))return;
  var r=cv.getBoundingClientRect(),prev=ptrs.get(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===1){var dx=e.clientX-prev[0],dy=e.clientY-prev[1];moved+=Math.abs(dx)+Math.abs(dy);
    T.cx-=dx/T.k;T.cy+=dy/T.k;clampT();baseDirty=true}
  else if(ptrs.size===2){var a=[...ptrs.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);
    if(pinchD>0){var mx=(a[0][0]+a[1][0])/2-r.left,my=(a[0][1]+a[1][1])/2-r.top;zoomAt(mx,my,d/pinchD)}pinchD=d}});
function endPtr(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);cv.style.cursor='grab';
  if(ptrs.size<2)pinchD=0;
  if(ptrs.size===0&&moved<8&&performance.now()-downT<500)tap(e.clientX,e.clientY)}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',function(e){interacted=true;e.preventDefault();var r=cv.getBoundingClientRect();
  zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*0.0016))},{passive:false});
cv.addEventListener('dblclick',function(e){var r=cv.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,2)});
function zoomAt(px,py,f){var p=unscr(px,py),z=Math.max(0.7,Math.min(12,T.k/fitK*f));T.k=fitK*z;
  T.cx=p[0]-(px-W/2)/T.k;T.cy=p[1]+(py-H/2)/T.k;clampT();baseDirty=true}

function go(cc){var c=D.countries[cc];if(!c)return;
  if(c.page){location.href=c.page;return}
  var g=document.querySelector('#atlas g.h[data-c="'+cc+'"]');if(g)g.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  var p=document.getElementById('cpanel');if(p)p.scrollIntoView({behavior:'smooth',block:'center'})}
function tap(cx0,cy0){var r=cv.getBoundingClientRect(),px=cx0-r.left,py=cy0-r.top;
  var ms=markersVisible(),best=null,bd=34;
  for(var i=0;i<ms.length;i++){var s=scr(ms[i].p),d=Math.hypot(s[0]-px,s[1]-py);if(d<bd){bd=d;best=ms[i].cc}}
  if(best){go(best);return}
  if(!GEO)return;var p=unscr(px,py),lonlat=[p[0]/0.8707,p[1]]; // approx not needed; do polygon test in projected units
  var feats=GEO.features;
  for(var f=0;f<feats.length;f++){var ft=feats[f],nm=(ft.properties&&ft.properties.name)||'';
    if(pointInFeat(ft.geometry,p)){var cc=codeByName(nm);if(cc)go(cc);return}}}
function pointInFeat(g,p){var hit=false;
  var gs=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
  for(var i=0;i<gs.length&&!hit;i++){var poly=gs[i];
    if(ringHit(poly[0],p)){var hole=false;
      for(var h=1;h<poly.length;h++)if(ringHit(poly[h],p)){hole=true;break}
      if(!hole)hit=true}}
  return hit}
function ringHit(ring,p){var inside=false;
  for(var i=0,j=ring.length-1;i<ring.length;j=i++){var a=prj(ring[i][0],ring[i][1]),b=prj(ring[j][0],ring[j][1]);
    if(((a[1]>p[1])!==(b[1]>p[1]))&&(p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]))inside=!inside}
  return inside}
var NC=null;
function codeByName(nm){if(!NC){NC={};codes.forEach(function(cc){NC[D.countries[cc].n.toLowerCase()]=cc})}
  return NC[nm.toLowerCase()]||null}

// ---- buttons
var bar=document.createElement('div');bar.className='mapbar';
function barHtml(){bar.innerHTML='<button type="button" class="pill" data-act="near" style="--c:var(--cty)">'+T_('btn.near')+'</button><button type="button" class="pill" data-act="rand" style="--c:var(--cry)">'+T_('btn.rand')+'</button><button type="button" class="pill" data-act="reset" style="--c:var(--mkt)">'+T_('btn.reset')+'</button><span class="hint">'+T_('map.hint')+'</span>'}
barHtml();
box.parentNode.insertBefore(bar,box);
function dist(a,b,c,d){var R=Math.PI/180,x=(c-a)*R*Math.cos((b+d)/2*R),y=(d-b)*R;return Math.sqrt(x*x+y*y)}
bar.addEventListener('click',function(ev){var a=ev.target.getAttribute&&ev.target.getAttribute('data-act');if(!a)return;
  if(a==='reset')home_();
  if(a==='rand'){var v=codes.filter(function(k){return D.countries[k].la!=null}),c=D.countries[v[Math.floor(Math.random()*v.length)]];flyTo(c.lo,c.la,4.5,1200)}
  if(a==='near'){if(!navigator.geolocation){alert(T_('geo.err'));return}
    navigator.geolocation.getCurrentPosition(function(p){var la=p.coords.latitude,lo=p.coords.longitude,best=null,bd=1e9;
      codes.forEach(function(k){var c=D.countries[k];if(c.la==null)return;var d=dist(lo,la,c.lo,c.la);if(d<bd){bd=d;best=k}});
      flyTo(lo,la,7,1400);
      if(best){var t=document.createElement('a');t.className='pill on nearlink';t.href=D.countries[best].page||'#';t.style.cssText='--c:var(--cty);margin-left:6px';t.textContent=T_('near.link',{n:D.countries[best].n});var old=bar.querySelector('.nearlink');if(old)old.remove();bar.appendChild(t)}
    },function(){alert(T_('geo.err'))},{enableHighAccuracy:false,timeout:10000})}});

// ---- layers
document.querySelectorAll('[data-layer]').forEach(function(b){b.addEventListener('click',function(){layer=b.dataset.layer;baseDirty=true})});
document.addEventListener('wwlang',function(){barHtml()});

// ---- sizing
function size(){var r=box.getBoundingClientRect();W=Math.max(280,r.width|0);H=Math.max(300,r.height|0);
  cv.width=W*dpr;cv.height=H*dpr;
  if(B){var nk=Math.min(W/(B[1][0]-B[0][0]),H/(B[1][1]-B[0][1]))*0.94,ratio=nk/fitK;fitK=nk;T.k=T.k*ratio;if(!interacted)applyHome();clampT()}
  baseDirty=true}
window.addEventListener('resize',size);

// ---- load geometry
fetch(base+'assets/world-50m.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(topo){
  GEO=topojson.feature(topo,topo.objects.countries);
  // projected bounds
  var x0=9,y0=9,x1=-9,y1=-9;
  GEO.features.forEach(function(f){eachRing(f.geometry,function(ring){for(var j=0;j<ring.length;j++){var p=prj(ring[j][0],ring[j][1]);
    if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}})});
  B=[[x0,y0],[x1,y1]];
  size();
  applyHome();
  baseDirty=true;drawBase();
  requestAnimationFrame(drawFrame);
  window.__ww={get T(){return T},get fitK(){return fitK},get B(){return B},get W(){return W},get H(){return H},get COL(){return COL},colors:function(){return D.colors}};
}).catch(function(){fallback()});
})();
