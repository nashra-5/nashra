(function(){
var T_=window.WWt||function(k,v){var s=k;if(v)for(var p in v)s=s.replace('{'+p+'}',v[p]);return s};
var CN=window.WWcountry||function(cc,f){return f||cc};
var el=document.getElementById('wwdata');if(!el)return;var D=JSON.parse(el.textContent);
function ago(ms){var m=Math.max(1,Math.round((Date.now()-ms)/60000));if(m<60)return T_('time.minago',{n:m});var h=Math.round(m/60);return h<48?T_('time.hago',{n:h}):T_('time.dago',{n:Math.round(h/24)})}
function fix(){document.querySelectorAll('[data-ts]').forEach(function(n){n.textContent=ago(+n.getAttribute('data-ts'))})}
fix();window.WWfix=fix;
var COL=D.colors;
document.addEventListener('wwlang',function(){fix()});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function storyRow(s,tag){var wb=(document.querySelector('meta[name="wwbase"]')||{}).content||'';return '<div class="row" style="--c:'+(COL[tag]||COL.world)+'"><span class="d"></span><div><a class="t" data-h="'+esc(s[0])+'" href="'+wb+'/story/'+esc(s[1])+'/">'+esc(s[0])+'</a><span class="src"><u>'+esc(s[2])+'</u>'+(s[3]>1?' · '+esc(T_('src.count',{n:s[3]})):'')+' · <span data-ts="'+s[4]+'"></span></span></div></div>'}
// ---- atlas
var map=document.getElementById('atlas');
if(map&&D.countries){
  var layer='all',sel=null,panel=document.getElementById('cpanel');
  var spots=map.querySelectorAll('.h');
  function paint(){
    spots.forEach(function(g){var c=D.countries[g.dataset.c],n=c.c[layer]||0,v=g.querySelectorAll('circle');
      g.style.display=n?'':'none';if(!n)return;var r=5+Math.min(20,Math.sqrt(n)*2.2);
      var color=layer==='all'?COL[c.top]:COL[layer];
      v[0].setAttribute('r',r*1.9);v[1].setAttribute('r',r*1.1);v[2].setAttribute('r',r*.45);v[3].setAttribute('r',r*1.25);
      v[0].setAttribute('fill',color);v[1].setAttribute('fill',color);v[2].setAttribute('fill',color);
      var t=g.querySelector('text');if(t)t.setAttribute('x',r*.9)});
  }
  function show(cc){
    var c=D.countries[cc];if(!c)return;sel=cc;spots.forEach(function(g){g.classList.toggle('sel',g.dataset.c===cc)});
    var list=(layer==='all'?c.t.all:(c.t[layer]||[])).slice(0,6);
    var h='<span class="tag" style="--c:var(--cty)">'+esc(T_('cpanel.tag'))+'</span><h2>'+esc(CN(cc,c.n))+'</h2><div class="stats"><div>'+esc(T_('cpanel.stories'))+'<b>'+c.c.all+'</b></div><div>'+esc(T_('nav.markets'))+'<b>'+c.c.markets+'</b></div><div>'+esc(T_('nav.football'))+'<b>'+c.c.football+'</b></div><div>'+esc(T_('nav.world'))+'<b>'+c.c.world+'</b></div></div>';
    h+=list.map(function(s){return storyRow(s,layer==='all'?c.top:layer)}).join('')||'<p class="note">'+esc(T_('cpanel.nolayer'))+'</p>';
    if(c.page)h+='<a class="more" href="'+c.page+'">'+esc(T_('ctry.open',{c:CN(cc,c.n)}))+'</a>';
    panel.innerHTML=h;fix();if(window.WWapplyH)WWapplyH(panel);
  }
  spots.forEach(function(g){g.addEventListener('click',function(){show(g.dataset.c)})});
  document.querySelectorAll('[data-layer]').forEach(function(b){b.addEventListener('click',function(){
    layer=b.dataset.layer;document.querySelectorAll('[data-layer]').forEach(function(x){x.classList.toggle('on',x===b)});paint();if(sel)show(sel)})});
  paint();if(D.start)show(D.start);
  document.addEventListener('wwlang',function(){fix();if(sel)show(sel)});
}
// ---- day view
var day=document.getElementById('day');
if(day&&D.day){
  var out=document.getElementById('dayout');
  day.querySelectorAll('.bub').forEach(function(b){b.addEventListener('click',function(){
    var cell=D.day[b.dataset.l][b.dataset.i];
    out.innerHTML='<span class="tag" style="--c:'+COL[b.dataset.l]+'">'+esc(T_('nav.'+b.dataset.l)||b.dataset.name)+' · '+esc(cell.label)+' · '+esc(T_('day.headlines',{n:cell.n}))+'</span>'+cell.top.map(function(s){return storyRow(s,b.dataset.l)}).join('');fix();if(window.WWapplyH)WWapplyH(out);
    day.querySelectorAll('.bub').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel')})});
  // axis labels in the visitor's local time
  day.querySelectorAll('[data-hts]').forEach(function(t){var d=new Date(+t.dataset.hts);t.textContent=('0'+d.getHours()).slice(-2)+':00'});
}
})();
