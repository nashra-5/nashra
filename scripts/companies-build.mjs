// Companies section: profiles of listed Arab and global companies. Facts: Wikidata (CC0) plus manual checks.
// No price data is hosted: quotes are link-outs. Information, not investment advice.
import fs from 'fs';
import path from 'path';

export function buildCompanies(ctx) {
  const { OUT, BASE, SITE_URL, BUILDV, adScript, esc, H_, pages } = ctx;
  const cos = JSON.parse(fs.readFileSync('data/companies.json', 'utf8')).companies;
  for (const f of ['recipes.css', 'celebs.css']) fs.copyFileSync(path.join('assets', f), path.join(OUT, 'assets', f));
  const GC = `<script data-goatcounter="https://nashra.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;
  const T = {
    ar: { all: 'كل الشركات', ttl: 'شركات عربية وعالمية', sub: n => `${n} شركة مدرجة في البورصات: نبذة وقطاع النشاط والمقر والبورصة والرمز، مع روابط لمتابعة السعر من مصادر خارجية.`, ph: 'ابحث عن شركة أو بلد أو رمز…', a: 'الكل', ar: 'عربية', wo: 'عالمية', none: 'مفيش نتائج.', facts: 'معلومات أساسية', sector: 'القطاع', hq: 'المقر', country: 'الدولة', founded: 'التأسيس', exch: 'البورصة', tick: 'الرمز', site: 'الموقع الرسمي', quote: 'متابعة السعر (روابط خارجية)', q1: 'بحث عن السعر', q2: 'ياهو فاينانس', disc: 'معلومات عامة وليست نصيحة استثمارية. لا نعرض أسعارًا ولا نوصي بشراء أو بيع أي سهم. الرموز والبورصات قد تتغير، تأكد من مصدر البورصة.', note: 'المعلومات الأساسية من مصادر عامة (ويكيداتا) وراجعناها. لو لاحظت خطأ راسلنا من صفحة التواصل.', crumb: 'الشركات', foot: 'المعلومات من مصادر عامة (ويكيداتا). النصوص مكتوبة لفريق التحرير. ليست نصيحة استثمارية.' },
    en: { all: 'All companies', ttl: 'Arab and global companies', sub: n => `${n} listed companies: a short profile, sector, headquarters, exchange and ticker, with links to follow the price at external sources.`, ph: 'Search a company, country or ticker…', a: 'All', ar: 'Arab', wo: 'Global', none: 'No results.', facts: 'Key facts', sector: 'Sector', hq: 'Headquarters', country: 'Country', founded: 'Founded', exch: 'Exchange', tick: 'Ticker', site: 'Official website', quote: 'Follow the price (external links)', q1: 'Search the quote', q2: 'Yahoo Finance', disc: 'General information, not investment advice. We do not show prices and do not recommend buying or selling any stock. Tickers and listings can change, so check with the exchange.', note: 'Basic facts come from public sources (Wikidata) and were checked. If you spot an error, contact us from the contact page.', crumb: 'Companies', foot: 'Facts from public sources (Wikidata). Texts written in-house. Not investment advice.' },
  };
  const href = (c, lang) => lang === 'ar' ? `/companies/${c.slug}/` : `/companies/en/${c.slug}/`;
  const mono = (c, lang) => `<div class="cpic cnop cmono">${esc((c.name[lang].replace(/^The /, '')[0] || '?'))}</div>`;
  const tickTxt = c => c.tickers.join(', ');
  const bio = (c, lang) => {
    const n = c.name[lang], hq = c.hq && c.hq[lang], co = c.country[lang];
    if (lang === 'ar') return `${n} شركة في قطاع ${c.sector.ar}${c.founded ? ` تأسست عام ${c.founded}` : ''}${hq ? `، ومقرها ${hq}` : ''} في ${co}. أسهمها مدرجة في ${c.exch.ar} تحت ${c.tickers.length > 1 ? 'الرمزين' : 'الرمز'} ${tickTxt(c)}.`;
    return `${n} is a ${c.sector.en.toLowerCase()} company${c.founded ? ` founded in ${c.founded}` : ''}${hq ? `, headquartered in ${hq}` : ''}${hq ? ', ' : ' in '}${co}. Its shares are listed on ${c.exch.en} under ${c.tickers.length > 1 ? 'the tickers' : 'the ticker'} ${tickTxt(c)}.`;
  };

  function shell({ lang, title, desc, path: p, body, alt, jsonld }) {
    const ar = lang === 'ar', t = T[lang]; const url = SITE_URL ? SITE_URL + BASE + p : '';
    const html = `<!doctype html><html lang="${lang}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${url ? `<link rel="canonical" href="${esc(url)}">` : ''}${alt ? `<link rel="alternate" hreflang="${alt.lang}" href="${esc(SITE_URL + BASE + alt.path)}"><link rel="alternate" hreflang="${lang}" href="${esc(url)}">` : ''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<link rel="icon" href="data:,"><meta name="theme-color" content="#070b16"><link rel="stylesheet" href="${H_('/assets/style.css')}?v=${BUILDV}"><link rel="stylesheet" href="${H_('/assets/recipes.css')}?v=${BUILDV}"><link rel="stylesheet" href="${H_('/assets/celebs.css')}?v=${BUILDV}">${adScript()}${jsonld ? `<script type="application/ld+json">${jsonld}</script>` : ''}</head><body class="rcp">
<header class="rhdr"><div class="w"><a class="logo" href="${H_('/')}">Nash<b>ra</b></a><a class="rhome" href="${H_(ar ? '/companies/' : '/companies/en/')}">${t.all}</a>${alt ? `<a class="rlang" href="${H_(alt.path)}">${alt.lang === 'en' ? 'EN' : 'عربي'}</a>` : ''}</div></header>
<main class="w rmain">${body}</main>
<footer><div class="w"><span>© ${new Date().getUTCFullYear()} Nashra. ${t.foot}</span><a href="${H_('/privacy/')}">${ar ? 'الخصوصية' : 'Privacy'}</a></div></footer>
${GC}</body></html>`;
    const f = path.join(OUT, path.join(p, 'index.html'));
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); pages.push(p);
  }

  const card = (c, lang) => `<a class="rcard ccard" data-s="${esc((c.name.ar + ' ' + c.name.en + ' ' + c.country.ar + ' ' + c.country.en + ' ' + c.tickers.join(' ') + ' ' + c.sector.en + ' ' + c.sector.ar).toLowerCase())}" data-g="${c.group}" href="${H_(href(c, lang))}">${mono(c, lang)}<div><h3>${esc(c.name[lang])}</h3><span class="rmeta">${esc(c.sector[lang])} · ${esc(c.country[lang])}</span><span class="rmeta"><bdi dir="ltr">${esc(tickTxt(c))}</bdi> · ${esc(c.exch[lang])}</span></div></a>`;

  function index(lang) {
    const ar = lang === 'ar', t = T[lang];
    const body = `<h1 class="rtitle">${t.ttl}</h1><p class="rsub">${t.sub(cos.length)}</p><p class="cnote">${t.disc}</p>
<input id="rq" class="rsearch" type="search" placeholder="${t.ph}" aria-label="${ar ? 'بحث' : 'Search'}">
<div class="cfil"><button data-g="" class="on">${t.a}</button><button data-g="arab">${t.ar}</button><button data-g="world">${t.wo}</button></div>
<div id="rgrid" class="rgrid">${cos.map(c => card(c, lang)).join('')}</div><p id="rnone" class="rnone" hidden>${t.none}</p>
<script>(function(){var i=document.getElementById('rq'),n=document.getElementById('rnone'),g='';function run(){var v=i.value.trim().toLowerCase(),s=0;document.querySelectorAll('#rgrid [data-s]').forEach(function(c){var ok=(!v||c.dataset.s.indexOf(v)>-1)&&(!g||c.dataset.g===g);c.style.display=ok?'':'none';if(ok)s++});n.hidden=s>0}i.addEventListener('input',run);document.querySelectorAll('.cfil button').forEach(function(b){b.addEventListener('click',function(){g=b.dataset.g;document.querySelectorAll('.cfil button').forEach(function(x){x.classList.toggle('on',x===b)});run()})})})();</script>`;
    shell({ lang, path: ar ? '/companies/' : '/companies/en/', alt: { lang: ar ? 'en' : 'ar', path: ar ? '/companies/en/' : '/companies/' }, body,
      title: ar ? 'شركات عربية وعالمية: نبذة والبورصة والرمز | نشرة' : 'Arab and global companies: profiles, exchange and ticker | Nashra',
      desc: ar ? 'ملفات شركات عربية وعالمية مدرجة: القطاع والمقر والبورصة والرمز وروابط لمتابعة السعر. معلومات وليست نصيحة استثمارية.' : 'Profiles of listed Arab and global companies: sector, headquarters, exchange, ticker and price links. Information, not investment advice.' });
  }

  function company(c, lang) {
    const ar = lang === 'ar', t = T[lang], n = c.name[lang];
    const facts = [[t.sector, c.sector[lang]], [t.country, c.country[lang]], c.hq ? [t.hq, c.hq[lang]] : null, c.founded ? [t.founded, c.founded] : null, [t.exch, c.exch[lang]], [t.tick, tickTxt(c)]].filter(Boolean);
    const q = encodeURIComponent(`${c.name.en} ${c.tickers[0]} stock price`);
    const y = encodeURIComponent(c.name.en);
    const links = `<ul class="clinks"><li><a href="https://www.google.com/search?q=${q}" rel="nofollow noopener" target="_blank">${t.q1}</a></li><li><a href="https://finance.yahoo.com/lookup?s=${y}" rel="nofollow noopener" target="_blank">${t.q2}</a></li>${c.web ? `<li><a href="${esc(c.web)}" rel="nofollow noopener" target="_blank">${t.site}</a></li>` : ''}</ul>`;
    const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Corporation', name: c.name.en, alternateName: c.name.ar, ...(c.founded ? { foundingDate: c.founded } : {}), tickerSymbol: `${c.exch.en.replace(/ \(.*/, '')}:${c.tickers[0]}`, ...(c.web ? { url: c.web } : {}), sameAs: ['https://www.wikidata.org/wiki/' + c.qid] });
    const body = `<nav class="rcrumb"><a href="${H_(ar ? '/companies/' : '/companies/en/')}">${t.crumb}</a> / ${esc(n)}</nav>
<div class="chead">${mono(c, lang)}<div><h1 class="rtitle">${esc(n)}</h1><p class="rmeta2">${esc(c.sector[lang])} · ${esc(c.country[lang])}</p></div></div>
<p class="rlede">${esc(bio(c, lang))}</p>
<h2>${t.facts}</h2><dl class="cfacts">${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${k === t.tick ? `<bdi dir="ltr">${esc(v)}</bdi>` : esc(v)}</dd>`).join('')}</dl>
<h2>${t.quote}</h2>${links}<p class="cnote">${t.disc}</p><p class="cnote">${t.note}</p>`;
    shell({ lang, path: href(c, lang), alt: { lang: ar ? 'en' : 'ar', path: href(c, ar ? 'en' : 'ar') }, jsonld, body,
      title: ar ? `${n}: نبذة والبورصة والرمز | نشرة` : `${n}: profile, exchange and ticker | Nashra`,
      desc: bio(c, lang).slice(0, 200) });
  }
  index('ar'); index('en');
  for (const c of cos) { company(c, 'ar'); company(c, 'en'); }
}
