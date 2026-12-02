// Recipes section generator: /recipes/ (Arabic) + /recipes/en/ (English).
// Reads data/recipes.json, writes dish pages + searchable indexes, pushes paths into pages[] for the sitemap.
import fs from 'fs';
import path from 'path';

export function buildRecipes(ctx) {
  const { OUT, BASE, SITE_URL, BUILDV, adScript, esc, H_, pages } = ctx;
  const dishes = JSON.parse(fs.readFileSync('data/recipes.json', 'utf8')).dishes;
  fs.copyFileSync('assets/recipes.css', path.join(OUT, 'assets', 'recipes.css'));

  const CATS = { ar: { main: 'أطباق رئيسية', street: 'أكل شارع', dessert: 'حلويات', breakfast: 'فطار', app: 'مقبلات وسلطات' },
                 en: { main: 'Mains', street: 'Street food', dessert: 'Desserts', breakfast: 'Breakfast', app: 'Starters and salads' } };
  const GC = `<script data-goatcounter="https://nashra.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;

  function shell({ lang, dir, title, desc, path: p, body, alt, jsonld }) {
    const url = SITE_URL ? SITE_URL + BASE + p : '';
    const html = `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${url ? `<link rel="canonical" href="${esc(url)}">` : ''}${alt ? `<link rel="alternate" hreflang="${alt.lang}" href="${esc(SITE_URL + BASE + alt.path)}"><link rel="alternate" hreflang="${lang}" href="${esc(url)}">` : ''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article">
<link rel="icon" href="data:,"><meta name="theme-color" content="#070b16"><link rel="stylesheet" href="${H_('/assets/style.css')}?v=${BUILDV}"><link rel="stylesheet" href="${H_('/assets/recipes.css')}?v=${BUILDV}">${adScript()}${jsonld ? `<script type="application/ld+json">${jsonld}</script>` : ''}</head><body class="rcp">
<header class="rhdr"><div class="w"><a class="logo" href="${H_('/')}">Nash<b>ra</b></a><a class="rhome" href="${H_(lang === 'ar' ? '/recipes/' : '/recipes/en/')}">${lang === 'ar' ? 'كل الأكلات' : 'All dishes'}</a>${alt ? `<a class="rlang" href="${H_(alt.path)}">${alt.lang === 'en' ? 'EN' : 'عربي'}</a>` : ''}</div></header>
<main class="w rmain">${body}</main>
<footer><div class="w"><span>© ${new Date().getUTCFullYear()} Nashra. ${lang === 'ar' ? 'وصفات مكتوبة لفريق التحرير، الكميات استرشادية.' : 'Recipes written in-house; quantities are a guide.'}</span><a href="${H_('/privacy/')}">${lang === 'ar' ? 'الخصوصية' : 'Privacy'}</a></div></footer>
${GC}</body></html>`;
    const f = path.join(OUT, p.endsWith('.html') ? p : path.join(p, 'index.html'));
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
    pages.push(p);
  }

  const card = (d, lang) => {
    const t = d[lang]; const href = lang === 'ar' ? `/recipes/${d.slug}/` : `/recipes/en/${d.slug}/`;
    const search = (t.name + ' ' + d.ar.name + ' ' + d.en.name + ' ' + d.country.ar + ' ' + d.country.en).toLowerCase();
    return `<a class="rcard" data-s="${esc(search)}" href="${H_(href)}"><span class="rcat">${CATS[lang][d.cat] || d.cat}</span><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p><span class="rmeta">${esc(d.country[lang])} · ${d.time} ${lang === 'ar' ? 'دقيقة' : 'min'} · ${lang === 'ar' ? 'يكفي' : 'serves'} ${d.servings}</span></a>`;
  };

  function index(lang) {
    const ar = lang === 'ar';
    const body = `<h1 class="rtitle">${ar ? 'أشهر أكلات العالم' : 'The world\'s most famous dishes'}</h1><p class="rsub">${ar ? `ابحث في ${dishes.length} أكلة بالاسم أو البلد. وصفات مكتوبة بعناية بالكميات والخطوات.` : `Search ${dishes.length} dishes by name or country. Carefully written recipes with quantities and steps.`}</p>
<input id="rq" class="rsearch" type="search" placeholder="${ar ? 'ابحث عن أكلة… مثلًا: كشري، كيك، باستا' : 'Search a dish… e.g. koshari, cake, pasta'}" aria-label="${ar ? 'بحث' : 'Search'}">
<div id="rgrid" class="rgrid">${dishes.map(d => card(d, lang)).join('')}</div>
<p id="rnone" class="rnone" hidden>${ar ? 'مفيش نتائج. جرب اسم تاني.' : 'No results. Try another name.'}</p>
<script>(function(){var i=document.getElementById('rq'),n=document.getElementById('rnone');i.addEventListener('input',function(){var v=i.value.trim().toLowerCase(),shown=0;document.querySelectorAll('#rgrid [data-s]').forEach(function(c){var ok=!v||c.dataset.s.indexOf(v)>-1;c.style.display=ok?'':'none';if(ok)shown++});n.hidden=shown>0})})();</script>`;
    shell({ lang, dir: ar ? 'rtl' : 'ltr', path: ar ? '/recipes/' : '/recipes/en/', alt: { lang: ar ? 'en' : 'ar', path: ar ? '/recipes/en/' : '/recipes/' },
      title: ar ? 'أشهر أكلات العالم بالوصفة والمقادير | نشرة' : 'The world\'s most famous dishes, with recipes | Nashra',
      desc: ar ? 'وصفات مكتوبة بعناية لأشهر أكلات مصر والعالم: المقادير بالجرام والكوب والخطوات خطوة بخطوة.' : 'Carefully written recipes for the most famous dishes of Egypt and the world: quantities and step-by-step methods.', body });
  }

  function dish(d, lang) {
    const ar = lang === 'ar'; const t = d[lang];
    const p = ar ? `/recipes/${d.slug}/` : `/recipes/en/${d.slug}/`;
    const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Recipe', name: t.name, description: t.desc,
      recipeIngredient: t.ing, recipeInstructions: t.steps.map(s => ({ '@type': 'HowToStep', text: s })),
      recipeYield: String(d.servings), totalTime: 'PT' + d.time + 'M', recipeCuisine: d.country.en, inLanguage: lang });
    const body = `<nav class="rcrumb"><a href="${H_(ar ? '/recipes/' : '/recipes/en/')}">${ar ? 'كل الأكلات' : 'All dishes'}</a> / ${esc(t.name)}</nav>
<h1 class="rtitle">${esc(t.name)}</h1><p class="rmeta2">${esc(d.country[lang])} · ${CATS[lang][d.cat] || d.cat} · ${d.time} ${ar ? 'دقيقة' : 'min'} · ${ar ? 'يكفي' : 'serves'} ${d.servings}</p>
<p class="rlede">${esc(t.desc)}</p>
<h2>${ar ? 'المقادير' : 'Ingredients'}</h2><ul class="inglist">${t.ing.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
<h2>${ar ? 'الطريقة' : 'Method'}</h2><ol class="rsteps">${t.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
${t.notes && t.notes.length ? `<div class="rnotes"><h2>${ar ? 'ملاحظات مهمة' : 'Good to know'}</h2><ul>${t.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}`;
    shell({ lang, dir: ar ? 'rtl' : 'ltr', path: p, alt: { lang: ar ? 'en' : 'ar', path: ar ? `/recipes/en/${d.slug}/` : `/recipes/${d.slug}/` }, jsonld,
      title: `${t.name} - ${ar ? 'المقادير والطريقة' : 'ingredients and method'} | ${ar ? 'نشرة' : 'Nashra'}`,
      desc: t.desc, body });
  }

  index('ar'); index('en');
  for (const d of dishes) { dish(d, 'ar'); dish(d, 'en'); }
  console.log('recipes: built', dishes.length, 'dishes x2 languages');
}
