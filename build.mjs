// Builds the whole static site into ./dist. No server. Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fetchRows } from './src/gkg.mjs';
import { process as processRows, reduce } from './src/process.mjs';
import { TOPICS } from './src/classify.mjs';
import { landDots, dotsPath, proj, W, H } from './src/map.mjs';
import { esc, trunc, slug } from './src/util.mjs';
import { LEARN, INFO } from './src/learn.mjs';
import { fetchMarkets } from './src/markets.mjs';
import { cryptoPanel, marketsPanel, tickerItems, fngCard, moversCard, signalCard, line, L, gauge } from './src/mkpanels.mjs';
import { fxSignals, coinSignals } from './src/signals.mjs';
import { sma, rsi } from './src/markets.mjs';

const cfg = JSON.parse(fs.readFileSync('config/site.config.json', 'utf8'));
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
const SITE_URL = (process.env.SITE_URL || cfg.baseUrl || '').replace(/\/$/, '');
const OUT = 'dist';
const COLORS = { world: 'var(--world)', football: 'var(--foot)', markets: 'var(--mkt)', crashes: 'var(--crash)', crypto: 'var(--cry)', general: 'var(--cty)' };
const H_ = p => BASE + p;
// GDELT country code -> ISO2, and GDELT code -> currency
const ISO2 = { US: 'US', UK: 'GB', IN: 'IN', CA: 'CA', CH: 'CN', AS: 'AU', IS: 'IL', EI: 'IE', NI: 'NG', FR: 'FR', RS: 'RU', IR: 'IR', SP: 'ES', IT: 'IT', GR: 'GR', NL: 'NL', CY: 'CY', GM: 'DE', JA: 'JP', SF: 'ZA', PK: 'PK', KE: 'KE', NZ: 'NZ', GH: 'GH', RP: 'PH', BG: 'BD', MX: 'MX', KS: 'KR', MY: 'MY', AE: 'AE', AJ: 'AZ', SN: 'SG', TU: 'TR', VM: 'VN', SA: 'SA', BR: 'BR', SZ: 'CH', UP: 'UA', CE: 'LK', EG: 'EG', GZ: 'PS', AM: 'AM', GG: 'GE', UG: 'UG', QA: 'QA', SW: 'SE', LE: 'LB', MI: 'MW', JM: 'JM', TH: 'TH', PL: 'PL', CZ: 'CZ', HU: 'HU', RO: 'RO', DK: 'DK', NO: 'NO', ID: 'ID', HK: 'HK', BE: 'BE', PO: 'PT', AU: 'AT', FI: 'FI', AG: 'DZ', MO: 'MA', TS: 'TN', IZ: 'IQ', JO: 'JO', KU: 'KW', BA: 'BH', MU: 'OM', SY: 'SY', YE: 'YE', AF: 'AF', LY: 'LY', CO: 'CO', AR: 'AR', CL: 'CL', PE: 'PE', EC: 'EC', UY: 'UY' };
const CUR = { US: 'USD', UK: 'GBP', IN: 'INR', CA: 'CAD', CH: 'CNY', AS: 'AUD', IS: 'ILS', EI: 'EUR', NI: 'NGN', FR: 'EUR', RS: 'RUB', IR: 'IRR', SP: 'EUR', IT: 'EUR', GR: 'EUR', NL: 'EUR', CY: 'EUR', GM: 'EUR', JA: 'JPY', SF: 'ZAR', PK: 'PKR', KE: 'KES', NZ: 'NZD', GH: 'GHS', RP: 'PHP', BG: 'BDT', MX: 'MXN', KS: 'KRW', MY: 'MYR', AE: 'AED', AJ: 'AZN', SN: 'SGD', TU: 'TRY', VM: 'VND', SA: 'SAR', BR: 'BRL', SZ: 'CHF', UP: 'UAH', CE: 'LKR', EG: 'EGP', GZ: 'ILS', AM: 'AMD', GG: 'GEL', UG: 'UGX', QA: 'QAR', SW: 'SEK', LE: 'LBP', MI: 'MWK', JM: 'JMD', TH: 'THB', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', DK: 'DKK', NO: 'NOK', ID: 'IDR', HK: 'HKD', BE: 'EUR', PO: 'EUR', AU: 'EUR', FI: 'EUR', AG: 'DZD', MO: 'MAD', TS: 'TND', IZ: 'IQD', JO: 'JOD', KU: 'KWD', BA: 'BHD', MU: 'OMR', SY: 'SYP', YE: 'YER', AF: 'AFN', LY: 'LYD', CO: 'COP', AR: 'ARS', CL: 'CLP', PE: 'PEN', EC: 'USD', UY: 'UYU' };
const ISOCUR = {}; for (const g in ISO2) ISOCUR[ISO2[g]] = CUR[g];
const I2G = {}; for (const g in ISO2) I2G[ISO2[g]] = g;
const WB = fs.existsSync('data/wb.json') ? JSON.parse(fs.readFileSync('data/wb.json', 'utf8')) : {};
const WB2X = fs.existsSync('data/wb2.json') ? JSON.parse(fs.readFileSync('data/wb2.json', 'utf8')) : {};
const WB2 = {}; for (const k in WB) { const w = WB[k]; if (w && (w.pop || w.gdp)) { const x = WB2X[k] || {}; WB2[k] = [w.pop || 0, w.gdp ? Math.round(w.gdp) : 0, x.gdp ? Math.round(x.gdp) : null, x.life ? +x.life.toFixed(1) : null, x.unemp ? +x.unemp.toFixed(1) : null, x.infl ? +x.infl.toFixed(1) : null, x.popgrow ? +x.popgrow.toFixed(2) : null]; } }
const FXJ = fs.existsSync('data/fxlatest.json') ? JSON.parse(fs.readFileSync('data/fxlatest.json', 'utf8')) : null;
// Live builds (no WW_CACHE): refresh the Frankfurter v2 blend + previous-day rates for the ticker. Cached files are the fallback.
if (!process.env.WW_CACHE) {
  try {
    const r = await fetch('https://api.frankfurter.dev/v2/rates?base=eur');
    const j = await r.json();
    const rates = {}; for (const x of j) rates[x.quote] = x.rate;
    fs.writeFileSync('data/fx2.json', JSON.stringify({ date: j[0].date, rates }));
    for (let back = 1; back <= 4; back++) {
      const d = new Date(new Date(j[0].date).getTime() - back * 864e5).toISOString().slice(0, 10);
      const rp = await fetch('https://api.frankfurter.dev/v2/rates?base=eur&date=' + d);
      const jp = await rp.json();
      if (Array.isArray(jp) && jp.length) {
        const pr = {}; for (const x of jp) pr[x.quote] = x.rate;
        fs.writeFileSync('data/fx2prev.json', JSON.stringify({ date: jp[0].date, rates: pr }));
        break;
      }
    }
    console.log('fx refreshed', j[0].date);
  } catch (e) { console.log('fx refresh failed, using cached:', e.message); }
}
const FX2 = fs.existsSync('data/fx2.json') ? JSON.parse(fs.readFileSync('data/fx2.json', 'utf8')) : null;
// ECB daily rates win where present; Frankfurter v2 blended reference fills the rest (EGP, NGN, ...). Blend commercial use allowed per frankfurter.dev FAQ.
const FXR = Object.assign({}, FX2 ? FX2.rates : {}, FXJ ? (FXJ.rates || FXJ) : {});
const FXP = fs.existsSync('data/fx2prev.json') ? JSON.parse(fs.readFileSync('data/fx2prev.json', 'utf8')).rates : null;
const FXD = (FXJ && FXJ.date) || (FX2 && FX2.date) || '';

// ---------- data ----------
let data;
if (process.env.WW_CACHE && fs.existsSync(process.env.WW_CACHE)) {
  data = JSON.parse(fs.readFileSync(process.env.WW_CACHE, 'utf8'));
  data.last = new Date(data.last);
} else {
  const { rows, files, wanted, last } = await fetchRows({ hours: cfg.hoursBack, perHour: cfg.filesPerHour, reduce });
  console.log(`GDELT files ${files}/${wanted}, usable rows ${rows.length}`);
  if (files < Math.ceil(wanted / 2) || rows.length < 2000) throw new Error('Not enough fresh data; keeping the previous site.');
  data = { rows, last };
  if (process.env.WW_CACHE) fs.writeFileSync(process.env.WW_CACHE, JSON.stringify(data));
}
// Editorial rule (owner): no Israel coverage anywhere - drop rows that mention Israel before clustering.
data.rows = data.rows.filter(r => !/israel|tel aviv/i.test(r.title) && !/israel/i.test(r.dom||'') && !/israel/i.test(r.url||'') && !(r.counts && r.counts.IS));
const { stories: all, byCountry } = processRows(data.rows, { last: data.last });
const h32 = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
for (const s of all) s.slug = (slug(s.title).slice(0, 56).replace(/-$/, '') || 'story') + '-' + h32(s.title);
const INM = {}; for (const c of Object.values(byCountry)) { const i = ISO2[c.code]; if (i && !INM[i]) INM[i] = c.name; }
delete WB2.IL;
const last = data.last;
const BUILDV = Date.now().toString(36);
// quality gate: world/markets need 2+ sources, other topics 1+
const minSrc = { world: 2, markets: 2 };
const by = {}; for (const t of TOPICS) by[t.id] = all.filter(s => s.topics.includes(t.id) && s.sources >= (minSrc[t.id] || 1));
for (const s of all) s.topics = s.topics.filter(t => by[t].includes(s));
const top = s => s.topics[0] || 'general';
console.log('counts', Object.fromEntries(TOPICS.map(t => [t.id, by[t.id].length])), 'stories', all.length);

// Market data (crypto, FX, debt, fear and greed). Each source can fail alone; the page then hides that panel.
let M;
if (process.env.WW_CACHE && fs.existsSync(process.env.WW_CACHE + '.m')) M = JSON.parse(fs.readFileSync(process.env.WW_CACHE + '.m', 'utf8'));
else { M = await fetchMarkets(); if (process.env.WW_CACHE) fs.writeFileSync(process.env.WW_CACHE + '.m', JSON.stringify(M)); }
if (M.errors.length) console.warn('market sources failed:', M.errors.join('; '));
L.base = BASE; const COINS = (M.crypto || []).slice(0, 30).filter(c => /^[A-Za-z0-9]+$/.test(c.sym)); COINS.forEach(c => L.coins.add(c.sym));
const mkOk = !!(M.crypto && M.fx);
console.log('market data', { crypto: M.crypto?.length, fng: M.fng?.length, fx: M.fx?.length, debt: M.debt?.length });

// ---------- helpers ----------
const pad = n => String(n).padStart(2, '0');
const hhmm = d => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
const S = s => [s.title, s.slug, s.dom, s.sources, s.t];
function adSlot(id) {
  const a = cfg.ads || {};
  if (a.mode === 'off') return '';
  if (a.mode === 'live' && a.client && a.slots?.[id]) return `<div class="adlive"><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(a.client)}" data-ad-slot="${esc(a.slots[id])}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
  return a.mode === 'placeholder' ? `<div class="ad"><small data-i18n="ad.ph" data-v='{"id":"${id}"}'>ADVERTISEMENT · SLOT ${id}</small><span data-i18n="ad.off">placeholder, ads are off</span></div>` : '';
}
const adScript = () => {
  const a = cfg.ads || {};
  if (a.mode === 'live' && a.client) return `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(a.client)}" crossorigin="anonymous"></script>`;
  if (a.mode === 'monetag' && a.tag && a.zone) return `<script src="${esc(a.tag)}" data-zone="${esc(a.zone)}" async data-cfasync="false"></script>`;
  return '';
};
const NAV = [['/', 'Atlas', 'world', 'nav.atlas'], ['/day/', 'Day', 'world', 'nav.day'], ['/world/', 'World', 'world', 'nav.world'], ['/football/', 'Football', 'football', 'nav.football'], ['/markets/', 'Markets', 'markets', 'nav.markets'], ['/crashes/', 'Crashes', 'crashes', 'nav.crashes'], ['/crypto/', 'Crypto', 'crypto', 'nav.crypto'], ['/countries/', 'Countries', 'general', 'nav.countries'], ['/learn/', 'Learn', 'general', 'nav.learn'], ['/recipes/', 'Recipes', 'general', 'nav.recipes'], ['/celebrities/', 'Celebrities', 'general', 'nav.celebs'], ['/companies/', 'Companies', 'general', 'nav.companies']];
const LANGS = `<span class="langwrap" title="Language / اللغة"><select id="wwlang" class="lang" aria-label="Language"><option value="ar" title="العربية">AR</option><option value="en" selected title="English">EN</option><option value="fr" title="Français">FR</option><option value="es" title="Español">ES</option><option value="de" title="Deutsch">DE</option><option value="tr" title="Türkçe">TR</option><option value="ur" title="اردو">UR</option><option value="ru" title="Русский">RU</option></select></span>`;
function ticker() {
  const it = tickerItems(M); if (!it.length) return '';
  return `<div class="tick" aria-label="Market ticker"><div class="w"><span class="live">LIVE*</span><div class="mq">${it.map(f => `<span>${f.h ? `<a href="${H_(f.h)}">${f.l}</a>` : f.l} ${f.v}${f.ch == null ? '' : ` <span class="${f.ch >= 0 ? 'up' : 'dn'}">${f.ch >= 0 ? '▲' : '▼'}${Math.abs(f.ch).toFixed(2)}%</span>`}</span>`).join('')}<span style="color:var(--mu)" data-i18n="tick.note">*as of last site update. Crypto: alternative.me. FX: ECB via Frankfurter</span></div></div></div>`;
}
function page({ path: p, title, desc, body, active, json = '', noindex = false, extraHead = '', map = false }) {
  const url = SITE_URL ? SITE_URL + BASE + p : '';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : ''}${url ? `<link rel="canonical" href="${esc(url)}">` : ''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<link rel="icon" href="data:,"><meta name="theme-color" content="#070b16"><link rel="stylesheet" href="${H_('/assets/style.css')}?v=${BUILDV}">${adScript()}${extraHead}</head><body>
${ticker()}<header class="hdr"><div class="w"><a class="logo" href="${H_('/')}" data-i18n-html="brand">Nash<b>ra</b></a>${LANGS}<nav aria-label="Sections">${NAV.map(([h, n, c, k]) => `<a class="pill${active === h ? ' on' : ''}" style="--c:var(--${{ world: 'world', football: 'foot', markets: 'mkt', crashes: 'crash', crypto: 'cry', general: 'cty' }[c]})" href="${H_(h)}" data-i18n="${k}">${n}</a>`).join('')}</nav></div></header>
<main class="w">${body}</main>
<footer><div class="w"><span>© ${last.getUTCFullYear()} ${esc(cfg.name)}. <span data-i18n="foot.note" data-v='{"t":"${hhmm(last)}"}'>Headlines link to the original publishers, who own their content. News data: GDELT Project (gdeltproject.org). Market data: alternative.me, ECB via Frankfurter, US Treasury FiscalData. Updated ${hhmm(last)}.</span></span><a href="${H_('/about/')}" data-i18n="f.about">About</a><a href="${H_('/editorial-policy/')}" data-i18n="f.policy">Editorial policy</a><a href="${H_('/privacy/')}" data-i18n="f.privacy">Privacy</a><a href="${H_('/contact/')}" data-i18n="f.contact">Contact</a></div></footer>
<meta name="google" content="notranslate"><meta name="wwbase" content="${BASE}"><script src="${H_('/assets/i18n.js')}?v=${BUILDV}" defer></script>${map ? `<script src="${H_('/assets/vendor/topojson-client.min.js')}?v=${BUILDV}" defer></script><script src="${H_('/assets/map.js')}?v=${BUILDV}" defer></script>` : ''}<script src="${H_('/assets/extra.js')}?v=${BUILDV}" defer></script>
${json ? `<script type="application/json" id="wwdata">${json.replace(/</g, '\\u003c')}</script><script src="${H_('/assets/app.js')}?v=${BUILDV}" defer></script>` : ''}<script data-goatcounter="https://nashra.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></body></html>`;
  const f = path.join(OUT, p.endsWith('.html') ? p : path.join(p, 'index.html'));
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  pages.push(p);
}
const pages = [];
const fngKK = l => ({ 'Extreme Fear': 'fng.xfear', 'Fear': 'fng.fear', 'Neutral': 'fng.neu', 'Greed': 'fng.greed', 'Extreme Greed': 'fng.xgreed' }[l] || 'fng.neu');
const star = (key, label, href) => `<button class="star" type="button" data-watch="${esc(key)}" data-label="${esc(label)}" data-href="${esc(href)}" aria-pressed="false" data-i18n="act.follow">☆ Follow</button>`;
const RENDERED = new Set();
const rowHtml = (s, tag = top(s)) => { RENDERED.add(s.title); return `<div class="row" style="--c:${COLORS[tag]}"><span class="d"></span><div><a class="t" data-h="${esc(s.title)}" href="${H_(`/story/${s.slug}/`)}">${esc(s.title)}</a><span class="src"><u>${esc(s.dom)}</u>${s.sources > 1 ? ` · <span data-i18n="src.count" data-v='{"n":${s.sources}}'>${s.sources} sources</span>` : ''} · <span data-ts="${s.t}">${hhmm(new Date(s.t))}</span></span></div></div>`; };
const tcard = (s, t = top(s)) => { RENDERED.add(s.title); return `<div class="card tcard" style="--c:${COLORS[t]}"><span class="tag">${t}</span><h3><a data-h="${esc(s.title)}" href="${H_(`/story/${s.slug}/`)}">${esc(trunc(s.title, 120))}</a></h3><span class="src"><u>${esc(s.dom)}</u>${s.sources > 1 ? ` · <span data-i18n="src.count" data-v='{"n":${s.sources}}'>${s.sources} sources</span>` : ''}</span></div>`; };

// ---------- countries for the map ----------
const countries = Object.values(byCountry).filter(c => c.counts.all >= 4).sort((a, b) => b.counts.all - a.counts.all).slice(0, 90);
const cmap = {};
for (const c of countries) {
  const topT = ['crashes', 'markets', 'crypto', 'football', 'world'].map(t => [t, c.counts[t]]).sort((a, b) => b[1] - a[1])[0];
  c.top = topT[1] > 0 ? topT[0] : 'general';
  const t = { all: c.stories.slice(0, 8).map(S) };
  for (const x of TOPICS) t[x.id] = c.stories.filter(s => s.topics.includes(x.id)).slice(0, 6).map(S);
  c.page = c.counts.all >= 8 ? H_(`/country/${c.slug}/`) : null;
  cmap[c.code] = { la: c.lat, lo: c.lon, n: c.name, c: c.counts, top: c.top, t, page: c.page, x: 0, y: 0 };
}

// ---------- home (Atlas) ----------
const dots = landDots('data/map-dots.json');
let spots = '';
const labelled = new Set(countries.slice(0, 18).map(c => c.code));
for (const c of countries) {
  const [x, y] = proj([c.lon, c.lat]); if (!isFinite(x)) continue;
  const r = 5 + Math.min(20, Math.sqrt(c.counts.all) * 2.2), col = COLORS[c.top];
  spots += `<g class="h" data-c="${c.code}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" role="button" tabindex="0" aria-label="${esc(c.name)}, ${c.counts.all} stories"><circle r="${r * 1.9}" fill="${col}" opacity=".12"/><circle r="${r * 1.1}" fill="${col}" opacity=".25"/><circle class="dot" r="${r * .45}" fill="${col}"/><circle class="ring" r="${r * 1.25}"/><circle class="pulse" r="${(r * .45).toFixed(1)}" stroke="${col}"/><circle class="pulse p2" r="${(r * .45).toFixed(1)}" stroke="${col}"/>${labelled.has(c.code) ? `<text x="${r * .9}" y="${-r * .5}">${esc(c.name.replace('United States', 'USA').replace('United Kingdom', 'UK').replace('United Arab Emirates', 'UAE'))}</text>` : ''}</g>`;
}
const svg = `<svg id="atlas" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map of today's headlines. Glowing dots are countries with news; click one to read its headlines."><path d="${dotsPath(dots)}" stroke="#3b509c" stroke-width="3.6" stroke-linecap="round" opacity=".85"/>${spots}</svg>`;
const hk = st => st;
const rightNow = all.filter(s => s.topics.length && s.topics[0] !== undefined).slice(0, 8).map(hk);
const topicBlocks = TOPICS.map(t => `<h2 class="sec" data-i18n="nav.${t.id}">${t.name}</h2><div class="grid5">${by[t.id].slice(0, 4).map(s => tcard(hk(s), t.id)).join('') || '<p class="note" data-i18n="home.nostories">No stories yet in this section.</p>'}</div><a class="more" href="${H_('/' + t.id + '/')}" style="color:${t.color}" data-i18n="home.moretopic" data-v='{"t":"@nav.${t.id}"}'>All ${t.name} headlines →</a>`).join('');
const start = cmap.EG ? 'EG' : (countries[0] && countries[0].code);
const hrs = Array(24).fill(0); for (const s of all) { const i = Math.floor((last.getTime() - s.t) / 3600e3); if (i >= 0 && i < 24) hrs[23 - i]++; }
const cities = JSON.parse(fs.readFileSync('data/cities.json', 'utf8')).filter(ci => !/tel aviv|jerusalem|haifa|netanya|eilat|beer.?sheva|ashdod|rishon/i.test(ci.n));
// story-location dots: cluster today's stories by where they happened (GDELT city-level coordinates)
const ptsMap = new Map();
for (const st of all) {
  if (st.la == null || !st.cc || !cmap[st.cc]) continue;
  const k = Math.round(st.la / 1.8) + ':' + Math.round(st.lo / 1.8);
  let pt = ptsMap.get(k);
  if (!pt) { pt = { la: st.la, lo: st.lo, n: 0, cc: st.cc, top: top(st), tp: {} }; ptsMap.set(k, pt); }
  pt.n += (st.sources || 1); st.topics.forEach(t => { pt.tp[t] = 1 });
}
const pts = [...ptsMap.values()].sort((a, b) => b.n - a.n).slice(0, 160).map(pt => ({ la: +pt.la.toFixed(2), lo: +pt.lo.toFixed(2), n: pt.n, cc: pt.cc, top: pt.top, tp: Object.keys(pt.tp) }));
console.log('story dots', pts.length);
const homeData = { pts, colors: Object.fromEntries(Object.entries(COLORS)), countries: cmap, start, inm: INM, i2g: I2G, hrs: { t0: last.getTime(), c: hrs }, cities, coins: Object.fromEntries(COINS.map(c => [c.sym, { n: c.name, p: c.price, ch: c.ch24, page: H_(`/coin/${c.sym.toLowerCase()}/`) }])) };
page({
  path: '/', active: '/', title: `${cfg.name}: today's headlines on a world map`, desc: 'World news, football, markets, crashes and crypto on one interactive map. Every headline links to the original publisher.',
  json: JSON.stringify(homeData), map: true,
  body: `<h1 class="page" data-i18n="home.h1">${esc(cfg.tagline)}</h1><p class="lede" data-i18n="home.lede" data-v='{"t":"${hhmm(last)}","h":${cfg.hoursBack}}'>Glowing countries are where the news is. The color shows the topic making the most noise there. Updated ${hhmm(last)}; headlines from the last ${cfg.hoursBack} hours.</p>
<div class="layers"><button class="pill on" data-layer="all" style="--c:var(--cty)" data-i18n="layers.all"><i></i>All layers</button>${TOPICS.map(t => `<button class="pill" data-layer="${t.id}" style="--c:${t.color}" data-i18n="nav.${t.id}"><i></i>${t.name}</button>`).join('')}</div>
<div class="atlas"><div id="gmap" hidden></div>${svg}</div><div id="visit" class="visit" hidden></div>
<div id="mywatch" class="card panel" style="--c:var(--mkt);margin-top:14px" hidden></div>
<div class="cols"><div class="card panel" id="cpanel" style="--c:var(--cty)"><p class="note" data-i18n="map.tap">Click a glowing country.</p></div><div class="card panel"><span class="tag" style="--c:var(--world)" data-i18n="sec.rightnow">Right now</span>${rightNow.map(s => rowHtml(s)).join('')}${adSlot('A')}</div></div>
<h2 class="sec" id="vsnews-h" data-i18n="home.yournews0">News from your country</h2><div id="vsnews" class="card panel" style="--c:var(--cty)"><p class="note" data-i18n="home.detecting">Finding your country&hellip;</p></div>
${(M.fng && M.crypto) ? `<h2 class="sec" data-i18n="sec.marketpulse">Market pulse</h2><div class="mk">${fngCard(M.fng)}${moversCard(M.crypto)}</div><a class="more" href="${H_('/markets/')}" style="color:var(--mkt)" data-i18n="home.linkfx">FX charts and indicators →</a> <a class="more" href="${H_('/crypto/')}" style="color:var(--cry);margin-left:14px" data-i18n="home.linkcrypto">All crypto data →</a>` : ''}${topicBlocks}${adSlot('B')}
<h2 class="sec" data-i18n="sec.countries">Countries</h2><div class="cty">${countries.slice(0, 40).map(c => `<a href="${c.page || H_('/countries/')}"><span data-i18n="cty" data-v='{"cc":"${c.code}","c":"${esc(c.name)}"}'>${esc(c.name)}</span><span>${c.counts.all}</span></a>`).join('')}</div>`
});

// ---------- topic pages ----------
const INTRO = {
  world: 'Conflict, diplomacy, elections and protests from around the world, ranked by how many news sites are covering each story.',
  football: 'League, cup and transfer headlines from the big competitions. New to the tables? Read <a href="' + H_('/learn/how-football-league-tables-work/') + '">how league tables work</a>.',
  markets: 'Currency charts with moving averages and RSI, plus headlines on stocks, rates, oil, gold and the economy. Information only, not investment advice.',
  crashes: 'Headlines about sharp falls in stocks, crypto and currencies. For context, see <a href="' + H_('/learn/biggest-one-day-stock-market-falls/') + '">the biggest one-day falls in history</a> and <a href="' + H_('/learn/what-is-a-stock-market-crash/') + '">what a crash is</a>.',
  crypto: 'Bitcoin, Ethereum and the wider crypto market. Not sure why prices move so fast? Read <a href="' + H_('/learn/bitcoin-basics-why-the-price-moves-so-fast/') + '">Bitcoin basics</a>.',
};
for (const t of TOPICS) {
  const list = by[t.id].slice(0, 60);
  page({
    path: `/${t.id}/`, active: `/${t.id}/`, title: `${t.name} headlines, updated ${hhmm(last)} | ${cfg.name}`, desc: t.blurb + ' Each headline links to the original publisher.', json: '{"colors":{},"x":1}',
    body: `<h1 class="page" style="color:${t.color}" data-i18n="nav.${t.id}">${t.name}</h1><p class="lede" data-i18n-html="topic.intro.${t.id}" data-v='{"url":"${H_({ football: '/learn/how-football-league-tables-work/', crashes: '/learn/biggest-one-day-stock-market-falls/', crypto: '/learn/bitcoin-basics-why-the-price-moves-so-fast/' }[t.id] || '/learn/')}","url2":"${H_('/learn/what-is-a-stock-market-crash/')}"}'>${INTRO[t.id]}</p>${t.id === 'crypto' ? cryptoPanel(M) : t.id === 'markets' ? marketsPanel(M) : ''}
<div class="lay"><div>${adSlot('A')}${list.map(s => rowHtml(s, t.id)).join('') || '<p class="note" data-i18n="topic.empty">No matching headlines in the last 24 hours.</p>'}</div><aside>${adSlot('B')}<div class="card panel"><span class="tag" style="--c:${t.color}" data-i18n="topic.about">About this section</span><p class="note" style="margin-top:8px"><span data-i18n="blurb.${t.id}">${t.blurb}</span> <span data-i18n-html="topic.aboutbody" data-v='{"url":"${H_('/editorial-policy/')}"}'>Sorted automatically from news headlines, so a few mistakes are normal. See the <a href="${H_('/editorial-policy/')}" style="text-decoration:underline">editorial policy</a>.</span></p></div></aside></div>`
  });
}


const CFX = { JA: 'USD/JPY', CH: 'USD/CNY', IN: 'USD/INR', SZ: 'USD/CHF', UK: 'GBP/USD', GM: 'EUR/USD', FR: 'EUR/USD', IT: 'EUR/USD', SP: 'EUR/USD', NL: 'EUR/USD', BE: 'EUR/USD', AU: 'EUR/USD', FI: 'EUR/USD', EI: 'EUR/USD', PO: 'EUR/USD', GR: 'EUR/USD' };
const cols2 = { world: '#5eead4', football: '#4ade80', markets: '#fbbf24', crashes: '#fb7185', crypto: '#a78bfa' };
function cmix(c) {
  const tot = c.counts.all || 1, cols = cols2;
  const rows = TOPICS.map(t => [t, c.counts[t.id]]).filter(([, n]) => n > 0);
  const fx = CFX[c.code] && (M.fx || []).find(p => p.label === CFX[c.code]);
  let fxBox = '';
  if (fx) { const sg = fxSignals(fx.vals); fxBox = `<div class="card"><h3 data-i18n="fxcheck.title" data-v='{"pair":"${fx.label}"}'>Currency check: ${fx.label}</h3><p class="sub" data-i18n="fxcheck.sub" data-v='{"c":"${esc(c.name)}","cc":"${c.code}"}'>The main currency pair linked to ${esc(c.name)}, from ECB rates.</p>${gauge(sg.score, ['Down', 'Up'], ['gauge.down', 'gauge.up'])}<div class="big" style="font-size:22px" data-i18n="${sg.lk}">${sg.label}</div><div class="lg"><span class="dn" data-i18n="pct.down" data-v='{"n":${sg.bear}}'>${sg.bear}% down</span><span style="color:#fbbf24" data-i18n="pct.neu" data-v='{"n":${sg.neu}}'>${sg.neu}% neutral</span><span class="up" data-i18n="pct.up" data-v='{"n":${sg.bull}}'>${sg.bull}% up</span></div><p class="fine"><a href="${H_('/fx/' + fx.label.toLowerCase().replace('/', '-') + '/')}" style="text-decoration:underline" data-i18n="fxcheck.full" data-v='{"pair":"${fx.label}"}'>Full ${fx.label} analysis →</a> <span data-i18n="fxcheck.note">Indicator readout, not advice.</span></p></div>`; }
  return `<div class="mk"><div class="card bars"><h3 data-i18n="mix.title">What the news is about</h3><p class="sub" data-i18n="mix.sub" data-v='{"c":"${esc(c.name)}","cc":"${c.code}","h":${cfg.hoursBack}}'>Share of ${esc(c.name)} headlines by topic, last ${cfg.hoursBack} hours (headlines can fit more than one topic).</p>${rows.map(([t, n]) => `<div class="b"><b data-i18n="nav.${t.id}">${t.name}</b><span><span class="bar" style="width:${Math.max(3, n / tot * 100).toFixed(0)}%;background:${cols[t.id]}"></span></span><span>${(n / tot * 100).toFixed(1)}%</span></div>`).join('') || '<p class="note" data-i18n="mix.empty">No topic matches yet.</p>'}<p class="fine" data-i18n="mix.fine">The rest are general news. Sorted by keywords, so some mistakes happen.</p></div>${fxBox}</div>`;
}
// ---------- country pages ----------
const cpages = Object.values(byCountry).filter(c => c.counts.all >= 8).sort((a, b) => b.counts.all - a.counts.all);
for (const c of cpages) {
  const secs = TOPICS.map(t => [t, c.stories.filter(s => s.topics.includes(t.id)).slice(0, 5)]).filter(([, l]) => l.length);
  const general = c.stories.filter(s => !s.topics.length).slice(0, 15);
  page({
    path: `/country/${c.slug}/`, active: '/countries/', title: `${c.name}: latest headlines | ${cfg.name}`, desc: `Latest headlines about ${c.name}, with links to the original publishers. Updated ${hhmm(last)}.`,
    json: JSON.stringify({ colors: COLORS, pfx: FXP, cmp: { cc: c.code, iso2: ISO2[c.code] || '', cur: CUR[c.code] || '', name: c.name }, wb: WB2, fx: FXR, ic: ISOCUR, inm: INM, i2g: I2G }),
    body: `<h1 class="page" style="color:var(--cty)" data-i18n="cty" data-v='{"cc":"${c.code}","c":"${esc(c.name)}"}'>${esc(c.name)}</h1><p class="lede"><span data-i18n="ctry.lede" data-v='{"n":${c.counts.all},"h":${cfg.hoursBack},"c":"${esc(c.name)}","cc":"${c.code}"}'>${c.counts.all} headlines in the last ${cfg.hoursBack} hours where ${esc(c.name)} is the main place mentioned.</span> &nbsp; ${star('c:' + c.code, c.name, H_(`/country/${c.slug}/`))}</p>
<p class="note" style="max-width:860px"><span data-i18n="ctry.about" data-v='{"n":${c.counts.all},"h":${cfg.hoursBack},"s":${new Set(c.stories.map(s => s.dom)).size},"c":"${esc(c.name)}","cc":"${c.code}"}'>${c.counts.all} headlines about ${esc(c.name)} in the last ${cfg.hoursBack} hours, from ${new Set(c.stories.map(s => s.dom)).size} different news sites. Most-covered topics:</span> ${TOPICS.filter(t => c.counts[t.id] > 0).map(t => `<b style="color:${cols2[t.id]}" data-i18n="nav.${t.id}">${t.name}</b>`).join(' · ')}</p>
${cmix(c)}<div class="card" id="vsticker" style="--c:var(--mkt);margin-top:14px;padding:8px 14px;overflow:hidden;font-size:14px"></div><div class="card" id="vscmp" data-cc="${c.code}" style="margin-top:14px"><h3 data-i18n="cmp.title" data-v='{"c":"${esc(c.name)}","cc":"${c.code}"}'>You and ${esc(c.name)}</h3><div id="vscmp-body"></div><p class="fine" data-i18n="cmp.src" data-v='{"d":"${FXD}"}'>Indicators: World Bank (CC-BY-4.0). Rates: ECB + Frankfurter blended daily reference, ${FXD}.</p></div>${adSlot('C')}<div class="lay"><div>${adSlot('A')}${secs.map(([t, l]) => `<h2 class="sec" style="color:${t.color}" data-i18n="nav.${t.id}">${t.name}</h2>${l.map(s => rowHtml(s, t.id)).join('')}`).join('')}${general.length ? `<h2 class="sec" data-i18n="ctry.trending" data-v='{"c":"${esc(c.name)}","cc":"${c.code}"}'>Trending talk in ${esc(c.name)}</h2>${general.sort((a, b) => b.sources - a.sources).map(s => rowHtml(s, 'general')).join('')}` : ''}</div><aside>${adSlot('B')}</aside></div>`
  });
}
// ---------- currency converter ----------
const curopts = ['EUR', ...Object.keys(FXR).sort().filter(c => c !== 'EUR')].map(c => `<option value="${c}"${c === 'USD' ? '' : ''}>${c}</option>`).join('');
page({
  path: '/converter/', active: '/markets/', title: `Currency converter | ${cfg.name}`, desc: `Convert between ${Object.keys(FXR).length + 1} currencies with daily reference rates (ECB and Frankfurter blend, ${FXD}).`,
  json: JSON.stringify({ colors: {}, fx: FXR, fxdate: FXD, ic: ISOCUR }),
  body: `<h1 class="page" data-i18n="conv.h1">Currency converter</h1><p class="lede" data-i18n="conv.note" data-v='{"d":"${FXD}"}'>Daily reference rate dated ${FXD}, not a live quote.</p>
<div class="card panel" style="--c:var(--mkt);max-width:560px">
<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
<div style="flex:1;min-width:120px"><label class="note" data-i18n="conv.amount">Amount</label><input id="conv-amt" type="number" min="0" step="any" value="1" style="width:100%;padding:9px;border-radius:8px;border:1px solid rgba(120,140,180,.3);background:var(--bg,#0f1530);color:inherit;font-size:16px"></div>
<div><label class="note" data-i18n="conv.from">From</label><select id="conv-from" class="lang" style="max-width:110px">${curopts}</select></div>
<button id="conv-swap" class="pill" title="swap" style="padding:8px 12px" data-i18n="conv.swap">⇄</button>
<div><label class="note" data-i18n="conv.to">To</label><select id="conv-to" class="lang" style="max-width:110px">${curopts}</select></div>
</div>
<div id="conv-out" dir="ltr" style="font-size:24px;font-weight:800;margin-top:14px;min-height:30px;direction:ltr;unicode-bidi:isolate;text-align:end"></div>
<div id="conv-rate" class="note" dir="ltr" style="direction:ltr;unicode-bidi:isolate;text-align:end"></div></div>`});

// ---------- per-country story JSON for the home "your country" section ----------
const ccDir = path.join(OUT, 'assets', 'cc'); fs.mkdirSync(ccDir, { recursive: true });
const ccManifest = {};
for (const c of Object.values(byCountry)) {
  const iso = ISO2[c.code]; if (!iso || ccManifest[iso]) continue;
  const list = c.stories.slice(0, 10).map(s => { RENDERED.add(s.title); return [s.title, s.slug, s.dom, s.sources, s.t]; });
  if (!list.length) continue;
  ccManifest[iso] = c.name;
  fs.writeFileSync(path.join(ccDir, iso + '.json'), JSON.stringify(list));
}
fs.writeFileSync(path.join(ccDir, 'index.json'), JSON.stringify(ccManifest));
console.log('country JSON', Object.keys(ccManifest).length);

page({
  path: '/countries/', active: '/countries/', title: `News by country | ${cfg.name}`, desc: 'Headlines for every country with news right now.',
  body: `<h1 class="page" style="color:var(--cty)" data-i18n="nav.countries">Countries</h1><p class="lede" data-i18n="ctries.lede" data-v='{"n":8,"h":${cfg.hoursBack}}'>Every country with at least 8 headlines in the last ${cfg.hoursBack} hours.</p><div class="cty" style="margin-top:16px">${cpages.map(c => `<a href="${H_(`/country/${c.slug}/`)}"><span data-i18n="cty" data-v='{"cc":"${c.code}","c":"${esc(c.name)}"}'>${esc(c.name)}</span><span>${c.counts.all}</span></a>`).join('')}</div>${adSlot('A')}`
});

// ---------- day view ----------
const HRS = cfg.hoursBack;
const cells = {}; for (const t of TOPICS) cells[t.id] = Array.from({ length: HRS }, () => ({ n: 0, top: [] }));
const t0 = last.getTime();
for (const t of TOPICS) for (const s of by[t.id]) {
  const i = HRS - 1 - Math.min(HRS - 1, Math.max(0, Math.floor((t0 - s.t) / 3600e3)));
  cells[t.id][i].n++; cells[t.id][i].top.push(s);
}
const dayData = {};
for (const t of TOPICS) dayData[t.id] = cells[t.id].map((c, i) => ({ n: c.n, label: hhmm(new Date(t0 - (HRS - 1 - i) * 3600e3)).replace(':00 UTC', ':00') + ' UTC', top: c.top.sort((a, b) => b.score - a.score).slice(0, 4).map(S) }));
const LX = 130, LW = 1030, LH = 84, LY = 50;
let ds = '';
for (let i = 0; i < HRS; i += 4) { const x = LX + (i / (HRS - 1)) * LW; ds += `<text x="${x}" y="30" fill="#9aa6cb" text-anchor="middle" font-size="12" data-hts="${t0 - (HRS - 1 - i) * 3600e3}">${pad(new Date(t0 - (HRS - 1 - i) * 3600e3).getUTCHours())}:00</text><line x1="${x}" y1="38" x2="${x}" y2="${LY + TOPICS.length * LH}" stroke="#27325c" stroke-dasharray="3 5"/>`; }
TOPICS.forEach((t, li) => {
  const y = LY + li * LH; const mx = Math.max(1, ...cells[t.id].map(c => c.n));
  ds += `<rect x="10" y="${y}" width="1180" height="${LH - 8}" rx="14" fill="#0f1630" stroke="#27325c"/><text x="28" y="${y + 36}" fill="${t.color.replace('var(--world)', '#5eead4').replace('var(--foot)', '#4ade80').replace('var(--mkt)', '#fbbf24').replace('var(--crash)', '#fb7185').replace('var(--cry)', '#a78bfa')}" font-size="16" font-weight="800" data-i18n="nav.${t.id}">${t.name}</text><text x="28" y="${y + 56}" fill="#9aa6cb" font-size="12" data-i18n="day.headlines" data-v='{"n":${by[t.id].length}}'>${by[t.id].length} headlines</text>`;
  const col = { world: '#5eead4', football: '#4ade80', markets: '#fbbf24', crashes: '#fb7185', crypto: '#a78bfa' }[t.id];
  let lastLabelX = -999;
  cells[t.id].forEach((c, i) => {
    if (!c.n) return; const x = LX + (i / (HRS - 1)) * LW, r = 6 + 20 * Math.sqrt(c.n / mx);
    ds += `<g class="bub" data-l="${t.id}" data-i="${i}" data-name="${t.name}"><circle cx="${x}" cy="${y + 38}" r="${r * 1.6}" fill="${col}" opacity=".14"/><circle class="c" cx="${x}" cy="${y + 38}" r="${r}" fill="${col}"/></g>`;
  });
});
const dayBody = `<h1 class="page" data-i18n="day.h1">The Day, hour by hour</h1><p class="lede" data-i18n="day.lede">Five lanes, one clock (your local time). A bigger dot means more headlines in that hour. Click a dot to read them. Watch a market fall spread into crypto within hours.</p>
<div class="card" style="padding:12px;margin-top:14px"><div class="day" id="day"><svg viewBox="0 0 1200 ${LY + TOPICS.length * LH + 10}" role="img" aria-label="Timeline of headlines by topic for the last ${HRS} hours">${ds}</svg></div></div>
<div class="card panel" id="dayout" style="margin-top:14px"><p class="note" data-i18n="day.click">Click a dot to see the headlines from that hour.</p></div>${adSlot('A')}
<h2 class="sec" data-i18n="day.biggest">Biggest story in each lane</h2>${TOPICS.map(t => by[t.id][0] ? rowHtml(by[t.id][0], t.id) : '').join('')}`;
page({ path: '/day/', active: '/day/', title: `The Day: today's news hour by hour | ${cfg.name}`, desc: 'A 24-hour timeline of world news, football, markets, crashes and crypto headlines.', body: dayBody, json: JSON.stringify({ colors: COLORS, day: dayData }) });


// ---------- coin pages ----------
const fmtP = v => v >= 1000 ? '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : v >= 1 ? '$' + v.toFixed(2) : '$' + v.toPrecision(3);
const pc = v => `<span class="${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '▲' : '▼'}${Math.abs(v).toFixed(2)}%</span>`;
const bigN = v => v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + 'T' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : '$' + (v / 1e6).toFixed(0) + 'M';
const stat = (k, v, kk) => `<div class="kv"><span${kk ? ` data-i18n="${kk}"` : ''}>${k}</span><b>${v}</b></div>`;
for (const c of COINS) {
  const sig = coinSignals(c, M.crypto, M.fng), f = M.fng?.at(-1);
  const re = new RegExp('\\b(' + c.name.replace(/[^\w ]/g, '') + (c.sym.length >= 3 ? '|' + c.sym : '') + ')\\b', 'i');
  let news = by.crypto.filter(s => re.test(s.title)).slice(0, 12); const exact = news.length > 0;
  if (!exact) news = by.crypto.slice(0, 8);
  const p = `/coin/${c.sym.toLowerCase()}/`;
  page({
    path: p, active: '/crypto/', title: `${c.name} (${c.sym}) price, news and indicators | ${cfg.name}`, desc: `${c.name} price ${fmtP(c.price)}, 24h change ${c.ch24.toFixed(2)}%, news headlines and a momentum readout. Information only, not financial advice.`,
    body: `<h1 class="page" style="color:var(--cry)">${esc(c.name)} <small style="color:var(--mu);font-size:.5em">${esc(c.sym)} · <span data-i18n="coin.rankh" data-v='{"n":${c.rank}}'>rank #${c.rank}</span></small></h1><p class="lede"><b style="color:#fff;font-size:1.4em">${fmtP(c.price)}</b> &nbsp; ${pc(c.ch24)} <span data-i18n="coin.in24">in 24 hours</span> &nbsp; ${star('k:' + c.sym, c.name, H_(p))}</p>
<div class="mk">${signalCard(sig, `<span data-i18n="coin.readout" data-v='{"c":"${esc(c.name)}"}'>${esc(c.name)} momentum readout</span>`, `<span data-i18n="coin.readnote">This is a momentum reading built from price changes supplied by alternative.me and the top-100 market, not from order books or on-chain data.</span>`)}
<div class="card"><h3 data-i18n="coin.keynumbers">Key numbers</h3><p class="sub" data-i18n="coin.sub">Data: alternative.me, delayed up to about an hour.</p>${stat('Price', fmtP(c.price), 'stat.price')}${stat('1 hour', pc(c.ch1), 'stat.1h')}${stat('24 hours', pc(c.ch24), 'stat.24h')}${stat('7 days', pc(c.ch7), 'stat.7d')}${stat('Market cap', bigN(c.mcap), 'stat.mcap')}${stat('24h volume', bigN(c.vol), 'stat.vol')}${stat('Market rank', '#' + c.rank, 'stat.rank')}${f ? stat('Market mood (Fear & Greed)', `${f.v} <span data-i18n="${fngKK(f.label)}">${esc(f.label)}</span>`, 'stat.fng') : ''}<p class="fine" data-i18n-html="coin.fngfine">Fear &amp; Greed by <a href="https://alternative.me/crypto/fear-and-greed-index/" rel="nofollow noopener" target="_blank" style="text-decoration:underline">alternative.me</a>. Crypto can lose most of its value quickly. Never invest money you cannot afford to lose.</p></div></div>
${adSlot('A')}<h2 class="sec" style="color:var(--cry)" data-i18n="${exact ? 'coin.news' : 'coin.latest'}" data-v='{"c":"${esc(c.name)}"}'>${exact ? esc(c.name) + ' in the news' : 'Latest crypto news'}</h2>${exact ? '' : `<p class="note" data-i18n="coin.noexact" data-v='{"c":"${esc(c.name)}"}'>No headline in the last 24 hours names ${esc(c.name)} directly, so these are the top crypto stories.</p>`}${news.map(s => rowHtml(s, 'crypto')).join('') || '<p class="note" data-i18n="coin.nonews">No crypto headlines in the last 24 hours.</p>'}
<p class="fine"><a href="${H_('/crypto/')}" style="text-decoration:underline" data-i18n="coin.all">All crypto data</a> · <a href="${H_('/learn/bitcoin-basics-why-the-price-moves-so-fast/')}" style="text-decoration:underline" data-i18n="coin.why">Why crypto prices move so fast</a></p>${adSlot('B')}`
  });
}
// ---------- fx pages ----------
const FXNOTE = 'ECB reference rates are published once per business day, so this is a daily view.';
for (const pr of (M.fx || [])) {
  const slugp = pr.label.toLowerCase().replace('/', '-'), sg = fxSignals(pr.vals), v = pr.vals, n = 150;
  const sl = a => a.slice(-n), m20 = sma(v, 20), m50 = sma(v, 50);
  const dp = v.at(-1) > 20 ? 2 : 4, last = v.at(-1);
  const ch = (k) => v.length > k ? pc((last / v.at(-1 - k) - 1) * 100) : 'n/a';
  const rsis = v.map((_, i) => i < 15 ? null : rsi(v.slice(0, i + 1)));
  page({
    path: `/fx/${slugp}/`, active: '/markets/', title: `${pr.label} rate, chart and indicators | ${cfg.name}`, desc: `${pr.label} ECB reference rate ${last.toFixed(dp)}, 20 and 50-day averages, RSI and an indicator readout. Information only.`,
    body: `<h1 class="page" style="color:var(--mkt)">${pr.label} <small style="color:var(--mu);font-size:.5em" data-i18n="fx.h1sub">ECB reference rate</small></h1><p class="lede"><b style="color:#fff;font-size:1.4em">${last.toFixed(dp)}</b> &nbsp; ${pc((last / v.at(-2) - 1) * 100)} <span data-i18n="fx.onday">on the day</span> &nbsp; ${star('f:' + pr.label, pr.label, H_(`/fx/${slugp}/`))}</p>
<div class="mk"><div class="card" style="grid-column:span 2"><h3 data-i18n="fx.last150" data-v='{"n":${n}}'>Last ${n} business days</h3><p class="sub"><span data-i18n="fx.note">${FXNOTE}</span> <span data-i18n="fx.src">Source: ECB via Frankfurter.</span></p>${line(sl(v), { h: 220, w: 640, lines: [{ vals: sl(m20), color: '#fbbf24' }, { vals: sl(m50), color: '#a78bfa', dash: '5 4' }] })}<div class="lg"><span><i style="background:#5eead4"></i><span data-i18n="word.rate">Rate</span></span><span><i style="background:#fbbf24"></i><span data-i18n="ind.m20">20-day average</span></span><span><i style="background:#a78bfa"></i><span data-i18n="ind.m50">50-day average</span></span></div><h3 style="margin-top:14px">RSI (14)</h3>${line(sl(rsis).map(x => x ?? 50), { h: 70, w: 640, color: '#f472b6' })}<p class="fine" data-i18n="rsi.note">RSI above 70 is often read as stretched up, below 30 as stretched down. It is a measure of recent momentum, not a prediction.</p></div>
${signalCard(sg, `<span data-i18n="fx.readout" data-v='{"pair":"${pr.label}"}'>${pr.label} indicator readout</span>`, `<span data-i18n="fx.readnote">Built from the ECB daily rates above.</span>`)}</div>
<div class="card" style="margin-top:14px"><h3 data-i18n="fx.changes">Changes</h3>${stat('1 day', ch(1), 'ch.1d')}${stat('1 week (5 days)', ch(5), 'ch.1w')}${stat('1 month (21 days)', ch(21), 'ch.1m')}${stat('3 months (63 days)', ch(63), 'ch.3m')}</div>${adSlot('A')}
<p class="fine" style="max-width:780px" data-i18n-html="fx.foot" data-v='{"pair":"${pr.label}","url":"${H_('/markets/')}"}'>${pr.label} headlines and the wider currency picture are on the <a href="${H_('/markets/')}" style="text-decoration:underline">Markets page</a>. Moving averages and RSI are standard formulas computed from the ECB reference rates. These are reference rates, not tradeable prices. Nothing here is investment advice.</p>`
  });
}

// ---------- learn + info ----------
page({ path: '/learn/', active: '/learn/', title: `Learn: guides to markets, crypto and football | ${cfg.name}`, desc: 'Hand-written guides: stock market crashes, the biggest falls in history, reading charts, Bitcoin basics and how league tables work.', body: `<h1 class="page" data-i18n="nav.learn">Learn</h1><p class="lede" data-i18n="learn.lede">Short guides written by hand to explain the stories behind the headlines.</p><div class="grid5" style="margin-top:16px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${LEARN.map(a => `<a class="card tcard" href="${H_('/learn/' + a.slug + '/')}"><h3>${esc(a.title)}</h3><span class="src">${esc(a.desc)}</span></a>`).join('')}</div>${adSlot('A')}` });
for (const a of LEARN) page({ path: `/learn/${a.slug}/`, active: '/learn/', title: `${a.title} | ${cfg.name}`, desc: a.desc, body: `<div class="lay"><article class="prose"><h1 class="page">${esc(a.title)}</h1>${a.body.replace(/href="\.\.\/([^"]+)"/g, (m, p) => `href="${H_('/learn/' + p)}"`)}${adSlot('C')}<p class="note" data-i18n="learn.note">Written for information only. Not investment advice.</p></article><aside>${adSlot('B')}</aside></div>` });
const email = cfg.contactEmail ? `<p>Email: <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a></p>` : '<p><b>Contact address not set yet.</b> The site owner must add one in config/site.config.json (contactEmail) before applying for ads.</p>';
page({ path: '/about/', title: `About | ${cfg.name}`, desc: 'About this site.', body: `<div class="prose"><h1 class="page" data-i18n="f.about">About</h1>${INFO.about}</div>` });
page({ path: '/editorial-policy/', title: `Editorial policy | ${cfg.name}`, desc: 'How headlines are collected, sorted and shown.', body: `<div class="prose"><h1 class="page" data-i18n="f.policy">Editorial policy</h1>${INFO.editorial}</div>` });
page({ path: '/privacy/', title: `Privacy policy | ${cfg.name}`, desc: 'What data this site handles.', body: `<div class="prose"><h1 class="page" data-i18n="f.privacy">Privacy policy</h1>${INFO.privacy}</div>` });
page({ path: '/contact/', title: `Contact | ${cfg.name}`, desc: 'How to reach us.', body: `<div class="prose"><h1 class="page" data-i18n="f.contact">Contact</h1><p>Found a wrong headline, a mistake in a guide or a copyright concern? Write to us and we will respond.</p>${email}</div>` });
page({ path: '/404.html', title: `Page not found | ${cfg.name}`, desc: 'Not found.', noindex: true, body: `<div class="prose"><h1 class="page" data-i18n="nf.title">Page not found</h1><p><a href="${H_('/')}" data-i18n="nf.go">Go to the map</a>.</p></div>` });

// ---------- story pages ----------
for (const s of all) {
  if (!RENDERED.has(s.title)) continue;
  const tg = top(s);
  const srcs = (s.srcs && s.srcs.length ? s.srcs : [{ dom: s.dom, url: s.url }]).filter(x => /^https?:\/\//i.test(x.url || ''));
  page({
    path: `/story/${s.slug}/`,
    title: `${trunc(s.title, 90)} | ${cfg.name}`,
    desc: `${s.sources > 1 ? `Covered by ${s.sources} outlets. ` : ''}Links to the original reports.`,
    body: `<div class="lay"><div><article class="prose"><span class="tag" style="--c:${COLORS[tg]}">${tg}</span><h1 class="page" data-h="${esc(s.title)}">${esc(s.title)}</h1><p class="note"><span style="unicode-bidi:isolate" data-i18n="story.first" data-v='{"t":"${hhmm(new Date(s.t))}"}'>First seen ${hhmm(new Date(s.t))} UTC</span> · <span style="unicode-bidi:isolate" data-i18n="src.count" data-v='{"n":${s.sources}}'>${s.sources} sources</span></p><p data-i18n="story.sum" data-v='{"n":${s.sources}}'>Covered by ${s.sources} outlets in the last 24 hours. The most shared reports are linked below; each publisher owns their content.</p><h2 class="sec" data-i18n="story.links">Original reports</h2>${srcs.map(x => `<div class="row" style="--c:${COLORS[tg]}"><span class="d"></span><div><a class="t" href="${esc(x.url)}" target="_blank" rel="nofollow noopener">${esc(x.dom)} ↗</a></div></div>`).join('')}</article></div><aside>${adSlot('B')}</aside></div>`
  });
}

// ---------- files ----------
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const f of ['style.css', 'app.js', 'map.js', 'extra.js', 'i18n.js']) fs.copyFileSync(path.join('assets', f), path.join(OUT, 'assets', f));
fs.mkdirSync(path.join(OUT, 'assets/vendor'), { recursive: true });
fs.copyFileSync('node_modules/topojson-client/dist/topojson-client.min.js', path.join(OUT, 'assets/vendor/topojson-client.min.js'));
fs.copyFileSync('node_modules/world-atlas/countries-50m.json', path.join(OUT, 'assets/world-50m.json'));
// Recipes section (static, independent of the news pipeline)
try {
  (await import('./scripts/recipes-build.mjs')).buildRecipes({ OUT, BASE, SITE_URL, BUILDV, adScript, esc, H_, pages });
} catch (e) { console.error('recipes build failed:', e.message); process.exit(1); }

try {
  (await import('./scripts/celebs-build.mjs')).buildCelebs({ OUT, BASE, SITE_URL, BUILDV, adScript, esc, H_, pages });
} catch (e) { console.error('celebs build failed:', e.message); process.exit(1); }

try {
  (await import('./scripts/companies-build.mjs')).buildCompanies({ OUT, BASE, SITE_URL, BUILDV, adScript, esc, H_, pages });
} catch (e) { console.error('companies build failed:', e.message); process.exit(1); }

const urls = pages.filter(p => !p.endsWith('.html'));
if (SITE_URL) fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(p => `<url><loc>${SITE_URL}${BASE}${p}</loc><lastmod>${last.toISOString().slice(0, 10)}</lastmod></url>`).join('')}</urlset>`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), process.env.ROBOTS_DISALLOW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}${BASE}/sitemap.xml\n` : ''}`);
if (cfg.ads?.mode === 'live' && cfg.ads.client) fs.writeFileSync(path.join(OUT, 'ads.txt'), `google.com, ${cfg.ads.client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
fs.writeFileSync('data/rendered-titles.json', JSON.stringify([...RENDERED]));
const TRLANGS = ['ar', 'fr', 'es', 'de', 'tr', 'ur', 'ru'];
for (const tl of TRLANGS) {
  const src = fs.existsSync(`data/wwtr-${tl}2.json`) ? JSON.parse(fs.readFileSync(`data/wwtr-${tl}2.json`, 'utf8')) : {};
  const wout = {}; for (const t of RENDERED) if (src[t]) wout[t] = src[t];
  fs.writeFileSync(path.join(OUT, 'assets', `wwtr-${tl}.json`), JSON.stringify(wout));
  console.log('wwtr', tl, Object.keys(wout).length, '/', RENDERED.size);
}

console.log('rendered titles', RENDERED.size);
fs.writeFileSync(path.join(OUT, 'build.json'), JSON.stringify({ built: new Date().toISOString(), dataUntil: last.toISOString(), stories: all.length, topics: Object.fromEntries(TOPICS.map(t => [t.id, by[t.id].length])) }));
console.log(`built ${pages.length} pages into ${OUT}/`);
