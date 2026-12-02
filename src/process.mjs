import { isEnglish, cleanTitle, OK_LEN, topicsOf, SPAM } from './classify.mjs';
import { slug } from './util.mjs';
import { NAMES, countryInTitle } from './countries.mjs';

const tsOf = s => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12), +s.slice(12, 14));
const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

function parseLoc(loc) {
  const counts = {}, info = {};
  for (const e of loc.split(';')) {
    const f = e.split('#');
    if (f.length < 7) continue;
    const [type, name, cc, , , lat, lon] = f;
    if (!cc) continue;
    counts[cc] = (counts[cc] || 0) + 1;
    if (type === '1' && lat && lon) info[cc] = { name, lat: +lat, lon: +lon };
  }
  return { counts, info };
}

const THEME_KEEP = /(?:^|;)(ARMEDCONFLICT|TERROR|UNREST_BELLIGERENT|ALLIANCE|REBELLION|CEASEFIRE|REFUGEES|SANCTIONS|DIPLOMACY|MILITARY|BORDER|WB_2432_FRAGILITY_CONFLICT_AND_VIOLENCE|WB_2433_CONFLICT_AND_VIOLENCE|ELECTION|PROTEST|DEMOCRACY|ECON_STOCKMARKET|ECON_OILPRICE|ECON_CENTRALBANK|ECON_INTEREST_RATES),/g;
// Shrink a raw GKG row right away so memory stays small
export function reduce(r) {
  if (SPAM(r.dom) || SPAM(r.url)) return null;
  const title = cleanTitle(r.title, r.dom);
  if (!OK_LEN(title) || !isEnglish(title)) return null;
  const th = [...new Set([...(r.th || '').matchAll(THEME_KEEP)].map(m => m[1]))].join(';');
  const { counts, info } = parseLoc(r.loc || '');
  return { t: r.t, dom: r.dom, url: r.url, title, th, counts, info };
}

export function process(rows, { last }) {
  const countryInfo = {};
  const clusters = new Map();
  for (const r of rows) {
    const { title, counts, info } = r;
    for (const cc in info) if (!countryInfo[cc]) countryInfo[cc] = info[cc];
    const key = norm(title).slice(0, 80);
    let c = clusters.get(key);
    if (!c) {
      const ranked = Object.entries(counts).filter(([cc]) => NAMES[cc]).sort((a, b) => b[1] - a[1]);
      const named = countryInTitle(title);
      let cc = named || null;
      if (!cc && ranked.length && (ranked[0][1] >= 2 || ranked.length === 1)) cc = ranked[0][0];
      const li = (cc && info[cc]) || (ranked.length ? info[ranked[0][0]] : null) || null;
      c = { title, url: r.url, dom: r.dom, t: tsOf(r.t), th: r.th, cc, la: li ? li.lat : null, lo: li ? li.lon : null, doms: new Set(), srcs: new Map(), n: 0 };
      clusters.set(key, c);
    }
    c.doms.add(r.dom); c.n++;
    if (!c.srcs.has(r.dom) && c.srcs.size < 12) c.srcs.set(r.dom, r.url);
    const tt = tsOf(r.t); if (tt < c.t) c.t = tt;
  }
  const now = last.getTime();
  const stories = [];
  for (const c of clusters.values()) {
    const topics = topicsOf(c.title, c.th, c.cc);
    const sources = c.doms.size;
    const ageH = Math.max(0, (now - c.t) / 3600e3);
    const score = sources * 3 + Math.min(c.n, 6) + Math.max(0, 6 - ageH * 0.25) + (topics.length ? 1.5 : 0);
    stories.push({ title: c.title, url: c.url, dom: c.dom, t: c.t, cc: c.cc, la: c.la, lo: c.lo, topics, sources, score, srcs: [...c.srcs].map(([dom, url]) => ({ dom, url })) });
  }
  stories.sort((a, b) => b.score - a.score || b.t - a.t);
  // countries
  const byCountry = {};
  for (const s of stories) {
    if (!s.cc || !NAMES[s.cc] || !countryInfo[s.cc]) continue;
    const ci = { name: NAMES[s.cc], lat: countryInfo[s.cc].lat, lon: countryInfo[s.cc].lon };
    const o = (byCountry[s.cc] ||= { code: s.cc, name: ci.name, slug: slug(ci.name), lat: ci.lat, lon: ci.lon, stories: [], counts: { all: 0, world: 0, football: 0, markets: 0, crashes: 0, crypto: 0 } });
    o.stories.push(s); o.counts.all++;
    for (const t of s.topics) o.counts[t]++;
  }
  return { stories, byCountry, countryInfo };
}
