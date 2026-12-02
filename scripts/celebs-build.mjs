// Celebrities section: /celebrities/ (Arabic) + /celebrities/en/, person pages, "today's birthdays".
// Facts come from Wikidata (CC0); bios are written in-house. Photos only from Wikimedia Commons with a free license, shown with credit.
import fs from 'fs';
import path from 'path';

export function buildCelebs(ctx) {
  const { OUT, BASE, SITE_URL, BUILDV, adScript, esc, H_, pages } = ctx;
  const people = JSON.parse(fs.readFileSync('data/celebs.json', 'utf8')).people;
  fs.copyFileSync('assets/recipes.css', path.join(OUT, 'assets', 'recipes.css'));
  fs.copyFileSync('assets/celebs.css', path.join(OUT, 'assets', 'celebs.css'));
  fs.mkdirSync(path.join(OUT, 'assets', 'celeb'), { recursive: true });
  for (const f of fs.readdirSync('assets/celeb')) fs.copyFileSync(path.join('assets/celeb', f), path.join(OUT, 'assets', 'celeb', f));

  const GC = `<script data-goatcounter="https://nashra.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;
  const FIELD = { ar: { football: 'كرة القدم', music: 'الموسيقى', film: 'السينما والتمثيل', science: 'العلوم', lit: 'الأدب' }, en: { football: 'Football', music: 'Music', film: 'Film and acting', science: 'Science', lit: 'Literature' } };
  const MON = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  const dateStr = (iso, lang) => { const [y, m, d] = iso.split('-').map(Number); return lang === 'ar' ? `${d} ${MON.ar[m - 1]} ${y}` : `${MON.en[m - 1]} ${d}, ${y}`; };
  const ph = (p) => p.photo ? `<img class="cpic" src="${H_('/assets/celeb/' + p.photo.file)}?v=${BUILDV}" alt="${esc(p.name.en)}" width="180" height="180" loading="lazy">` : `<div class="cpic cnop">${esc((p.name.en || '?')[0])}</div>`;
  const place = (p, lang) => p.place ? (p.place[lang] || p.place.en) : '';
  const country = (p, lang) => p.country ? (p.country[lang] || p.country.en) : '';

  function shell({ lang, title, desc, path: p, body, alt, jsonld }) {
    const ar = lang === 'ar'; const url = SITE_URL ? SITE_URL + BASE + p : '';
    const html = `<!doctype html><html lang="${lang}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${url ? `<link rel="canonical" href="${esc(url)}">` : ''}${alt ? `<link rel="alternate" hreflang="${alt.lang}" href="${esc(SITE_URL + BASE + alt.path)}"><link rel="alternate" hreflang="${lang}" href="${esc(url)}">` : ''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="profile">
<link rel="icon" href="data:,"><meta name="theme-color" content="#070b16"><link rel="stylesheet" href="${H_('/assets/style.css')}?v=${BUILDV}"><link rel="stylesheet" href="${H_('/assets/recipes.css')}?v=${BUILDV}"><link rel="stylesheet" href="${H_('/assets/celebs.css')}?v=${BUILDV}">${adScript()}${jsonld ? `<script type="application/ld+json">${jsonld}</script>` : ''}</head><body class="rcp">
<header class="rhdr"><div class="w"><a class="logo" href="${H_('/')}">Nash<b>ra</b></a><a class="rhome" href="${H_(ar ? '/celebrities/' : '/celebrities/en/')}">${ar ? 'كل المشاهير' : 'All people'}</a><a class="rhome" href="${H_(ar ? '/celebrities/today/' : '/celebrities/en/today/')}">${ar ? 'أعياد ميلاد اليوم' : "Today's birthdays"}</a>${alt ? `<a class="rlang" href="${H_(alt.path)}">${alt.lang === 'en' ? 'EN' : 'عربي'}</a>` : ''}</div></header>
<main class="w rmain">${body}</main>
<footer><div class="w"><span>© ${new Date().getUTCFullYear()} Nashra. ${ar ? 'المعلومات من مصادر عامة (ويكيداتا). النصوص مكتوبة لفريق التحرير. الصور من ويكيميديا كومنز بتراخيص حرة مع نسبة المصدر.' : 'Facts from public sources (Wikidata). Texts written in-house. Photos from Wikimedia Commons under free licenses, with credit.'}</span><a href="${H_('/privacy/')}">${ar ? 'الخصوصية' : 'Privacy'}</a></div></footer>
${GC}</body></html>`;
    const f = path.join(OUT, path.join(p, 'index.html'));
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
    pages.push(p);
  }

  const href = (p, lang) => lang === 'ar' ? `/celebrities/${p.slug}/` : `/celebrities/en/${p.slug}/`;
  const card = (p, lang) => `<a class="rcard ccard" data-s="${esc((p.name.ar + ' ' + p.name.en + ' ' + country(p, 'ar') + ' ' + country(p, 'en') + ' ' + p.role.ar + ' ' + p.role.en).toLowerCase())}" data-g="${p.group}" data-f="${p.field}" href="${H_(href(p, lang))}">${ph(p)}<div><h3>${esc(p.name[lang])}</h3><span class="rmeta">${esc(p.role[lang])} · ${esc(country(p, lang))}</span><span class="rmeta">${lang === 'ar' ? 'مواليد' : 'Born'} ${esc(dateStr(p.birth, lang))}</span></div></a>`;

  function index(lang) {
    const ar = lang === 'ar';
    const body = `<h1 class="rtitle">${ar ? 'مشاهير العرب والعالم' : 'Arab and world celebrities'}</h1><p class="rsub">${ar ? `${people.length} اسمًا من نجوم الغناء والتمثيل وكرة القدم والعلوم والأدب: تاريخ الميلاد ونبذة قصيرة وصورة حرة الترخيص.` : `${people.length} names across music, film, football, science and literature: birth date, a short profile and a freely licensed photo.`}</p>
<p><a class="cbtn" href="${H_(ar ? '/celebrities/today/' : '/celebrities/en/today/')}">${ar ? 'مين عيد ميلاده النهاردة؟' : 'Whose birthday is today?'}</a></p>
<input id="rq" class="rsearch" type="search" placeholder="${ar ? 'ابحث عن اسم أو بلد…' : 'Search a name or country…'}" aria-label="${ar ? 'بحث' : 'Search'}">
<div class="cfil"><button data-g="" class="on">${ar ? 'الكل' : 'All'}</button><button data-g="arab">${ar ? 'عرب' : 'Arab'}</button><button data-g="world">${ar ? 'عالميين' : 'World'}</button></div>
<div id="rgrid" class="rgrid">${people.map(p => card(p, lang)).join('')}</div>
<p id="rnone" class="rnone" hidden>${ar ? 'مفيش نتائج.' : 'No results.'}</p>
<script>(function(){var i=document.getElementById('rq'),n=document.getElementById('rnone'),g='';function run(){var v=i.value.trim().toLowerCase(),s=0;document.querySelectorAll('#rgrid [data-s]').forEach(function(c){var ok=(!v||c.dataset.s.indexOf(v)>-1)&&(!g||c.dataset.g===g);c.style.display=ok?'':'none';if(ok)s++});n.hidden=s>0}i.addEventListener('input',run);document.querySelectorAll('.cfil button').forEach(function(b){b.addEventListener('click',function(){g=b.dataset.g;document.querySelectorAll('.cfil button').forEach(function(x){x.classList.toggle('on',x===b)});run()})})})();</script>`;
    shell({ lang, path: ar ? '/celebrities/' : '/celebrities/en/', alt: { lang: ar ? 'en' : 'ar', path: ar ? '/celebrities/en/' : '/celebrities/' },
      title: ar ? 'مشاهير العرب والعالم: تاريخ الميلاد ونبذة | نشرة' : 'Arab and world celebrities: birthdays and profiles | Nashra',
      desc: ar ? 'نجوم الغناء والتمثيل وكرة القدم والعلوم: تاريخ الميلاد والمعلومات الأساسية ونبذة مكتوبة لك.' : 'Stars of music, film, football and science: birth dates, key facts and a short profile.', body });
  }

  function person(p, lang) {
    const ar = lang === 'ar'; const n = p.name[lang];
    const alive = !p.death;
    const facts = [[ar ? 'تاريخ الميلاد' : 'Born', dateStr(p.birth, lang)], p.death ? [ar ? 'تاريخ الوفاة' : 'Died', dateStr(p.death, lang)] : null,
      place(p, lang) ? [ar ? 'مكان الميلاد' : 'Birthplace', place(p, lang)] : null, country(p, lang) ? [ar ? 'الجنسية' : 'Nationality', country(p, lang)] : null,
      [ar ? 'المهنة' : 'Occupation', p.role[lang]], [ar ? 'المجال' : 'Field', FIELD[lang][p.field]]].filter(Boolean);
    const credit = p.photo ? `<p class="ccredit">${ar ? 'الصورة' : 'Photo'}: ${esc(p.photo.author)}, ${esc(p.photo.license)}, <a href="${esc(p.photo.page)}" rel="nofollow noopener" target="_blank">Wikimedia Commons</a></p>` : '';
    const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: p.name.en, alternateName: p.name.ar, birthDate: p.birth, ...(p.death ? { deathDate: p.death } : {}),
      jobTitle: p.role.en, ...(p.country ? { nationality: p.country.en } : {}), ...(p.place ? { birthPlace: p.place.en } : {}), ...(p.photo && SITE_URL ? { image: SITE_URL + BASE + '/assets/celeb/' + p.photo.file } : {}), sameAs: ['https://www.wikidata.org/wiki/' + p.qid] });
    const body = `<nav class="rcrumb"><a href="${H_(ar ? '/celebrities/' : '/celebrities/en/')}">${ar ? 'المشاهير' : 'People'}</a> / ${esc(n)}</nav>
<div class="chead">${ph(p)}<div><h1 class="rtitle">${esc(n)}</h1><p class="rmeta2">${esc(p.role[lang])} · ${esc(country(p, lang))}</p></div></div>
<p class="rlede">${esc(p.bio[lang])}</p>
<h2>${ar ? 'معلومات أساسية' : 'Key facts'}</h2><dl class="cfacts">${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
${credit}<p class="cnote">${ar ? 'المعلومات من مصادر عامة (ويكيداتا) وتتضمن حقائق أساسية فقط. لو لاحظت خطأ راسلنا من صفحة التواصل.' : 'Facts come from public sources (Wikidata) and cover basics only. If you spot an error, contact us from the contact page.'}</p>`;
    shell({ lang, path: href(p, lang), alt: { lang: ar ? 'en' : 'ar', path: href(p, ar ? 'en' : 'ar') }, jsonld,
      title: ar ? `${n}: تاريخ الميلاد ونبذة ومعلومات | نشرة` : `${n}: birthday, profile and key facts | Nashra`,
      desc: ar ? `${n}، ${p.role.ar}. مواليد ${dateStr(p.birth, 'ar')}. ${p.bio.ar}`.slice(0, 220) : `${n}, ${p.role.en.toLowerCase()}. Born ${dateStr(p.birth, 'en')}. ${p.bio.en}`.slice(0, 220), body });
  }

  // Today's birthdays: client-side, so the page is correct every day without a rebuild.
  function today(lang) {
    const ar = lang === 'ar';
    const data = people.filter(p => !p.death).map(p => ({ s: p.slug, n: p.name[lang], r: p.role[lang], c: country(p, lang), b: p.birth, f: p.photo ? p.photo.file : '' }));
    const all = people.map(p => ({ s: p.slug, n: p.name[lang], b: p.birth, d: p.death ? 1 : 0 }));
    const body = `<h1 class="rtitle">${ar ? 'أعياد ميلاد المشاهير النهاردة' : "Today's celebrity birthdays"}</h1><p class="rsub" id="tdate"></p>
<div id="tlist" class="rgrid"></div><p id="tnone" class="rnone" hidden>${ar ? 'مفيش حد من الأسماء عندنا عيد ميلاده النهاردة. شوف الأقرب:' : 'None of our people have a birthday today. Closest ones:'}</p><div id="tnext" class="rgrid"></div>
<h2>${ar ? 'كل الأعياد على مدار السنة' : 'All birthdays through the year'}</h2>
<ul class="cyear">${[...people].sort((a, b) => a.birth.slice(5).localeCompare(b.birth.slice(5))).map(p => `<li><a href="${H_(href(p, lang))}">${esc(p.name[lang])}</a> <span>${esc(dateStr(p.birth, lang).replace(/ ?\d{4}$|, \d{4}$/, ''))}</span></li>`).join('')}</ul>
<script>(function(){var A=${JSON.stringify(all)},P=${JSON.stringify(data)},ar=${ar},base=${JSON.stringify(H_('/celebrities/'))},img=${JSON.stringify(H_('/assets/celeb/'))};
var now=new Date(),m=now.getMonth()+1,d=now.getDate(),y=now.getFullYear();
var MN=${JSON.stringify(MON[lang])};document.getElementById('tdate').textContent=ar?d+' '+MN[m-1]+' '+y:MN[m-1]+' '+d+', '+y;
function card(p){var yr=+p.b.slice(0,4);return '<a class="rcard ccard" href="'+base+(ar?'':'en/')+p.s+'/">'+(p.f?'<img class="cpic" src="'+img+p.f+'" alt="" width="180" height="180" loading="lazy">':'<div class="cpic cnop">'+p.n[0]+'</div>')+'<div><h3></h3><span class="rmeta">'+p.r+' · '+p.c+'</span><span class="rmeta">'+(ar?'يكمل ':'Turns ')+(y-yr)+(ar?' سنة':'')+'</span></div></a>'}
function esc(s){var e=document.createElement('div');e.textContent=s;return e.innerHTML}
function fill(el,list){el.innerHTML=list.map(function(p){return card(p)}).join('');var h=el.querySelectorAll('h3');list.forEach(function(p,i){h[i].textContent=p.n})}
var hit=P.filter(function(p){return +p.b.slice(5,7)===m&&+p.b.slice(8,10)===d});
if(hit.length){fill(document.getElementById('tlist'),hit)}else{document.getElementById('tnone').hidden=false;
var doy=function(mm,dd){return (new Date(2001,mm-1,dd)-new Date(2001,0,1))/864e5};var t=doy(m,d);
var nx=P.map(function(p){var q=doy(+p.b.slice(5,7),+p.b.slice(8,10));var diff=(q-t+365)%365;return {p:p,diff:diff}}).sort(function(a,b){return a.diff-b.diff}).slice(0,3).map(function(o){return o.p});fill(document.getElementById('tnext'),nx)}})();</script>`;
    shell({ lang, path: ar ? '/celebrities/today/' : '/celebrities/en/today/', alt: { lang: ar ? 'en' : 'ar', path: ar ? '/celebrities/en/today/' : '/celebrities/today/' },
      title: ar ? 'أعياد ميلاد المشاهير النهاردة | نشرة' : "Today's celebrity birthdays | Nashra",
      desc: ar ? 'مين من نجوم الغناء والتمثيل وكرة القدم عيد ميلاده النهاردة؟ وقائمة بأعياد الميلاد على مدار السنة.' : "Which singers, actors and footballers have a birthday today? Plus a list of birthdays through the year.", body });
  }

  index('ar'); index('en'); today('ar'); today('en');
  for (const p of people) { person(p, 'ar'); person(p, 'en'); }
}
