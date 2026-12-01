import { sma, rsi } from './markets.mjs';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = v => `<span class="${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '▲' : '▼'}${Math.abs(v).toFixed(2)}%</span>`;
const money = v => v >= 1000 ? '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : v >= 1 ? '$' + v.toFixed(2) : '$' + v.toPrecision(3);
const big = v => v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + 'T' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : '$' + (v / 1e6).toFixed(0) + 'M';
export const L = { base: '', coins: new Set(), fx: new Set() };
const ATTR_AM = '<p class="fine" data-i18n-html="attr.am">Data: <a href="https://alternative.me/" rel="nofollow noopener" target="_blank" style="text-decoration:underline">alternative.me</a>. Prices refresh when the site is rebuilt (about every 30 to 60 minutes), so they are delayed. Information only, not investment advice.</p>';
export const FNGK = { 'Extreme Fear': 'fng.xfear', 'Fear': 'fng.fear', 'Neutral': 'fng.neu', 'Greed': 'fng.greed', 'Extreme Greed': 'fng.xgreed' };
const fngK = l => FNGK[l] || 'fng.neu';
const V = o => JSON.stringify(o).replace(/"/g, '&quot;');

export function fngLabel(v) { return v < 25 ? 'Extreme Fear' : v < 45 ? 'Fear' : v <= 55 ? 'Neutral' : v < 75 ? 'Greed' : 'Extreme Greed'; }
export function gauge(v, ends = ['0 Fear', 'Greed 100'], ek = ['fng.end0', 'fng.end1']) {
  const pt = (a, r) => [150 + r * Math.cos(Math.PI - a), 150 - r * Math.sin(Math.PI - a)];
  const segs = [[0, 25, '#fb7185'], [25, 45, '#fb923c'], [45, 55, '#fbbf24'], [55, 75, '#a3e635'], [75, 100, '#4ade80']];
  const arc = (a0, a1, c) => { const [x0, y0] = pt(a0 / 100 * Math.PI, 120), [x1, y1] = pt(a1 / 100 * Math.PI, 120); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A120 120 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${c}" stroke-width="22" opacity=".9"/>`; };
  const ang = -90 + v * 1.8;
  return `<svg class="gauge" viewBox="0 0 300 175" role="img" aria-label="Gauge, ${v} out of 100">${segs.map(([a, b, c]) => arc(a + .6, b - .6, c)).join('')}<g class="needle" style="transform:rotate(${ang}deg)"><line x1="150" y1="150" x2="150" y2="48" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g><circle cx="150" cy="150" r="9" fill="#fff"/><text x="22" y="172" fill="#9aa6cb" font-size="11" data-i18n="${ek[0]}">${ends[0]}</text><text x="278" y="172" fill="#9aa6cb" font-size="11" text-anchor="end" data-i18n="${ek[1]}">${ends[1]}</text></svg>`;
}
export function line(vals, { w = 360, h = 110, lines = [], color = '#5eead4', fill = true } = {}) {
  const all = [vals, ...lines.map(l => l.vals)].flat().filter(x => x != null);
  const mn = Math.min(...all), mx = Math.max(...all), pad = (mx - mn) * .08 || 1;
  const x = i => (i / (vals.length - 1)) * w, y = v => h - ((v - (mn - pad)) / (mx - mn + 2 * pad)) * h;
  const path = a => a.map((v, i) => v == null ? '' : `${(a.slice(0, i).some(z => z != null) ? 'L' : 'M')}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-hidden="true">${fill ? `<path d="${path(vals)}L${w} ${h}L0 ${h}Z" fill="${color}" opacity=".12"/>` : ''}${lines.map(l => `<path d="${path(l.vals)}" fill="none" stroke="${l.color}" stroke-width="1.6" stroke-dasharray="${l.dash || ''}" vector-effect="non-scaling-stroke"/>`).join('')}<path d="${path(vals)}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}
export function fxCard(p) {
  const v = p.vals, last = v.at(-1), prev = v.at(-2), m20 = sma(v, 20), m50 = sma(v, 50), r = rsi(v);
  const n = 100, sl = a => a.slice(-n);
  const rzk = r == null ? 'fx.rzMid' : r >= 70 ? 'fx.rzOver' : r <= 30 ? 'fx.rzUnder' : 'fx.rzMid';
  const rz = r == null ? '' : r >= 70 ? 'above 70 (often called overbought)' : r <= 30 ? 'below 30 (often called oversold)' : 'between 30 and 70 (neutral range)';
  const trendk = m50.at(-1) == null ? 'fx.trendUp' : last > m50.at(-1) ? 'fx.trendUp' : 'fx.trendDown';
  const trend = m50.at(-1) == null ? '' : last > m50.at(-1) ? `above its 50-day average (${m50.at(-1).toFixed(4)})` : `below its 50-day average (${m50.at(-1).toFixed(4)})`;
  const hi = Math.max(...v.slice(-30)), lo = Math.min(...v.slice(-30));
  const d = p.days.at(-1);
  return `<div class="card"><h3><a href="${L.base}/fx/${p.label.toLowerCase().replace("/", "-")}/">${p.label}</a> <span class="badge">${last.toFixed(last > 20 ? 2 : 4)}</span> ${pct((last / prev - 1) * 100)}</h3><p class="sub" data-i18n="fx.sub" data-v="${V({ d })}">ECB reference rate, ${d}. Last 100 business days.</p>${line(sl(v), { lines: [{ vals: sl(m20), color: '#fbbf24' }, { vals: sl(m50), color: '#a78bfa', dash: '5 4' }] })}<div class="lg"><span><i style="background:#5eead4"></i><span data-i18n="word.rate">Rate</span></span><span><i style="background:#fbbf24"></i><span data-i18n="ind.m20short">20-day avg</span></span><span><i style="background:#a78bfa"></i><span data-i18n="ind.m50short">50-day avg</span></span></div><div class="kv"><span>RSI (14)</span><b>${r == null ? 'n/a' : r.toFixed(0)}</b></div><div class="kv"><span data-i18n="ind.range30">30-day range</span><b data-i18n="ph.range" data-v="${V({ lo: lo.toFixed(last > 20 ? 2 : 4), hi: hi.toFixed(last > 20 ? 2 : 4) })}">${lo.toFixed(last > 20 ? 2 : 4)} to ${hi.toFixed(last > 20 ? 2 : 4)}</b></div><p class="fine"><a href="${L.base}/fx/${p.label.toLowerCase().replace("/", "-")}/" style="text-decoration:underline" data-i18n="fx.full">Full analysis page →</a> <span data-i18n="fx.fine" data-v="${V({ trend: '@' + trendk, rz: '@' + rzk, m: m50.at(-1) == null ? '' : m50.at(-1).toFixed(4) })}">Computed here from ECB rates: the rate sits ${trend}. RSI is ${rz}.</span></p></div>`;
}
export function fngCard(f) {
  const cur = f.at(-1), y = f.at(-2), w = f.at(-8), m = f.at(-31);
  const a7 = f.slice(-7).reduce((s, x) => s + x.v, 0) / 7, a30 = f.slice(-30).reduce((s, x) => s + x.v, 0) / 30;
  const s7 = sma(f.map(x => x.v), 7);
  return `<div class="card"><h3 data-i18n="fng.title">Crypto Fear &amp; Greed</h3><p class="sub" data-i18n="fng.sub">Sentiment score from 0 (extreme fear) to 100 (extreme greed), by alternative.me.</p>${gauge(cur.v)}<div class="big">${cur.v}</div><div class="lab" data-i18n="${fngK(cur.label)}">${esc(cur.label)}</div>${line(f.slice(-90).map(x => x.v), { color: '#a78bfa', lines: [{ vals: s7.slice(-90), color: '#fbbf24' }] })}<div class="lg"><span><i style="background:#a78bfa"></i><span data-i18n="fng.daily">Daily score, 90 days</span></span><span><i style="background:#fbbf24"></i><span data-i18n="fng.avg7">7-day average</span></span></div><div class="kv"><span data-i18n="time.yesterday">Yesterday</span><b>${y.v} <span data-i18n="${fngK(y.label)}">${esc(y.label)}</span></b></div><div class="kv"><span data-i18n="time.weekago">A week ago</span><b>${w.v} <span data-i18n="${fngK(w.label)}">${esc(w.label)}</span></b></div><div class="kv"><span data-i18n="time.monthago">A month ago</span><b>${m.v} <span data-i18n="${fngK(m.label)}">${esc(m.label)}</span></b></div><div class="kv"><span data-i18n="fng.avg730">7-day / 30-day average</span><b>${a7.toFixed(0)} / ${a30.toFixed(0)}</b></div><p class="fine" data-i18n-html="fng.fine">Data: <a href="https://alternative.me/crypto/fear-and-greed-index/" rel="nofollow noopener" target="_blank" style="text-decoration:underline">Crypto Fear &amp; Greed Index by alternative.me</a>. Averages computed here. Information only.</p></div>`;
}
export function moversCard(coins) {
  const STABLE = /^(USDT|USDC|DAI|TUSD|USDD|FDUSD|PYUSD|BUSD|USDE|USDS|GUSD|USDP)$/; const top = coins.slice(0, 50).filter(c => isFinite(c.ch24) && !STABLE.test(c.sym) && Math.abs(c.ch24) >= 0.3); const s = [...top].sort((a, b) => b.ch24 - a.ch24);
  const row = c => { const w = Math.min(100, Math.abs(c.ch24) * 6); return `<div class="b"><b>${esc(c.sym)}</b><span><span class="bar" style="width:${w}%;background:${c.ch24 >= 0 ? '#4ade80' : '#fb7185'}"></span></span>${pct(c.ch24)}</div>`; };
  return `<div class="card bars"><h3 data-i18n="mov.title">Biggest movers, 24 hours</h3><p class="sub" data-i18n="mov.sub">Among the top 50 coins by market cap (stablecoins and tiny moves left out).</p>${s.filter(c => c.ch24 > 0).slice(0, 5).map(row).join('')}<div style="height:8px"></div>${s.filter(c => c.ch24 < 0).slice(-5).reverse().map(row).join('')}<p class="fine" data-i18n="mov.fine">Data: alternative.me. Delayed. Information only.</p></div>`;
}
export function cryptoTable(coins, n = 15) {
  const btc = coins.find(c => c.sym === 'BTC'), tot = coins.reduce((s, c) => s + c.mcap, 0), tv = coins.reduce((s, c) => s + c.vol, 0);
  const up = coins.filter(c => c.ch24 > 0).length;
  return `<div class="card" style="grid-column:1/-1"><h3 data-i18n="ctab.title">Top cryptocurrencies</h3><p class="sub" data-i18n="${btc ? 'ctab.sub' : 'ctab.subnob'}" data-v="${V({ tot: big(tot), sh: btc ? (btc.mcap / tot * 100).toFixed(1) : '', vol: big(tv), up: String(up), pct: up.toFixed(0) })}">Top 100 by market cap: total ${big(tot)}${btc ? `, Bitcoin share ${(btc.mcap / tot * 100).toFixed(1)}%` : ''}, 24h volume ${big(tv)}. ${up} of 100 coins are up in 24 hours (${(up).toFixed(0)}%).</p><div class="tw"><table class="ct"><thead><tr><th data-i18n="th.coin">Coin</th><th data-i18n="th.price">Price</th><th>1h</th><th>24h</th><th>7d</th><th data-i18n="th.mcap">Market cap</th><th data-i18n="th.vol">24h volume</th></tr></thead><tbody>${coins.slice(0, n).map(c => `<tr><td>${L.coins.has(c.sym) ? `<a href="${L.base}/coin/${c.sym.toLowerCase()}/"><b>${esc(c.name)}</b> <span style="color:var(--mu)">${esc(c.sym)}</span></a>` : `<b>${esc(c.name)}</b> <span style="color:var(--mu)">${esc(c.sym)}</span>`}</td><td>${money(c.price)}</td><td>${pct(c.ch1 ?? 0)}</td><td>${pct(c.ch24 ?? 0)}</td><td>${pct(c.ch7 ?? 0)}</td><td>${big(c.mcap)}</td><td>${big(c.vol)}</td></tr>`).join('')}</tbody></table></div>${ATTR_AM}</div>`;
}
export function debtCard(d) {
  const last = d.at(-1), first = d[0]; const days = (new Date(last.date) - new Date(first.date)) / 864e5;
  const per = (last.v - first.v) / Math.max(1, days);
  return `<div class="card"><h3 data-i18n="debt.title">US national debt</h3><p class="sub" data-i18n="debt.sub" data-v="${V({ d: last.date })}">Total public debt outstanding, US Treasury "Debt to the Penny", ${last.date}.</p><div class="big">$${(last.v / 1e12).toFixed(2)}T</div><div class="lab" data-i18n="${per >= 0 ? 'debt.rising' : 'debt.falling'}" data-v="${V({ v: Math.abs(per / 1e9).toFixed(1), n: String(Math.round(days)) })}">${per >= 0 ? 'rising' : 'falling'} about $${Math.abs(per / 1e9).toFixed(1)}B per day over the last ${Math.round(days)} days</div>${line(d.map(x => x.v), { color: '#fb7185' })}<p class="fine" data-i18n-html="debt.fine">Data: <a href="https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/" rel="nofollow noopener" target="_blank" style="text-decoration:underline">U.S. Treasury FiscalData</a> (open data). The Treasury is not affiliated with this site.</p></div>`;
}
export function mood(M) {
  const bits = [];
  if (M.fng) { const c = M.fng.at(-1); bits.push(`<span data-i18n="mood.1" data-v="${V({ v: String(c.v), label: '@' + fngK(c.label), w: String(M.fng.at(-8).v) })}">Crypto sentiment reads <b>${c.v} (${esc(c.label)})</b>, versus ${M.fng.at(-8).v} a week ago.</span>`); }
  if (M.crypto) { const b = M.crypto.find(c => c.sym === 'BTC'); if (b) bits.push(`<span data-i18n="mood.2" data-v="${V({ p: money(b.price), d1: b.ch24 >= 0 ? '@word.up' : '@word.down', c1: Math.abs(b.ch24).toFixed(1), d2: b.ch7 >= 0 ? '@word.up' : '@word.down', c2: Math.abs(b.ch7).toFixed(1) })}">Bitcoin trades near <b>${money(b.price)}</b>, ${b.ch24 >= 0 ? 'up' : 'down'} ${Math.abs(b.ch24).toFixed(1)}% in 24 hours and ${b.ch7 >= 0 ? 'up' : 'down'} ${Math.abs(b.ch7).toFixed(1)}% over 7 days.</span>`); }
  if (M.fx) { const e = M.fx.find(p => p.label === 'EUR/USD'); if (e) { const m50 = sma(e.vals, 50).at(-1); bits.push(`<span data-i18n="mood.3" data-v="${V({ v: e.vals.at(-1).toFixed(4), ab: e.vals.at(-1) > m50 ? '@word.above' : '@word.below', r: rsi(e.vals).toFixed(0) })}">EUR/USD is ${e.vals.at(-1).toFixed(4)}, ${e.vals.at(-1) > m50 ? 'above' : 'below'} its 50-day average, with RSI ${rsi(e.vals).toFixed(0)}.</span>`); } }
  return bits.length ? `<div class="card panel" style="--c:var(--mkt);margin-top:14px"><span class="tag" data-i18n="mood.tag">Market snapshot (auto-generated)</span><p style="margin:8px 0 0;line-height:1.6">${bits.join(' ')}</p><p class="fine" data-i18n="mood.fine">Computed automatically from the data below. Information only, not investment advice.</p></div>` : '';
}
export function cryptoPanel(M) {
  if (!M.crypto && !M.fng) return '';
  return `<div class="mk">${M.fng ? fngCard(M.fng) : ''}${M.crypto ? moversCard(M.crypto) : ''}${M.crypto ? cryptoTable(M.crypto) : ''}</div>`;
}
export function marketsPanel(M) {
  return `${mood(M)}<div class="mk">${M.fx ? M.fx.map(fxCard).join('') : ''}${M.debt ? debtCard(M.debt) : ''}</div><p class="fine" style="max-width:820px" data-i18n-html="mkt.note">FX rates: <a href="https://frankfurter.dev/" rel="nofollow noopener" target="_blank" style="text-decoration:underline">Frankfurter</a>, ECB reference rates (published once per business day, around 16:00 CET). Not included: stock prices, stock indices, commodities and bond yields, because no free source we found allows ad-supported public display. Moving averages and RSI are standard formulas computed here. Nothing on this page is investment advice.</p>`;
}
export function tickerItems(M) {
  const a = [];
  if (M.crypto) for (const c of M.crypto.slice(0, 8)) a.push({ h: L.coins.has(c.sym) ? `/coin/${c.sym.toLowerCase()}/` : '', l: c.sym + '/USD', v: c.price >= 1000 ? c.price.toFixed(0) : c.price >= 1 ? c.price.toFixed(2) : c.price.toPrecision(3), ch: c.ch24 });
  if (M.fx) for (const p of M.fx) { const v = p.vals.at(-1); a.push({ h: `/fx/${p.label.toLowerCase().replace('/', '-')}/`, l: p.label, v: v.toFixed(v > 20 ? 2 : 4), ch: (v / p.vals.at(-2) - 1) * 100 }); }
  if (M.fng) a.push({ l: 'Fear&Greed', v: M.fng.at(-1).v, ch: null });
  return a;
}

export function signalCard(sig, title, note) {
  const col = v => v > 0 ? '#4ade80' : v < 0 ? '#fb7185' : '#fbbf24';
  const row = r => `<div class="kv"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${col(r.v)};margin-right:7px"></i><span${r.nk ? ` data-i18n="${r.nk}"` : ''}>${r.n}</span></span><b style="font-weight:600;text-align:right"${r.tk ? ` data-i18n="${r.tk}" data-v="${V(r.tv || {})}"` : ''}>${r.t}</b></div>`;
  return `<div class="card"><h3>${title}</h3><p class="sub" data-i18n="sig.sub">Indicator readout, computed on this site. Not a forecast and not financial advice.</p>${gauge(sig.score, ['Down', 'Up'], ['gauge.down', 'gauge.up'])}<div class="big" style="font-size:24px" data-i18n="${sig.lk}">${sig.label}</div><div class="sigbar" role="img" aria-label="${sig.bull}% pointing up, ${sig.neu}% neutral, ${sig.bear}% pointing down"><span style="width:${sig.bear}%;background:#fb7185"></span><span style="width:${sig.neu}%;background:#fbbf24"></span><span style="width:${sig.bull}%;background:#4ade80"></span></div><div class="lg"><span class="dn" data-i18n="sig.down" data-v="${V({ n: String(sig.bear) })}">${sig.bear}% pointing down</span><span style="color:#fbbf24" data-i18n="sig.neu" data-v="${V({ n: String(sig.neu) })}">${sig.neu}% neutral</span><span class="up" data-i18n="sig.up" data-v="${V({ n: String(sig.bull) })}">${sig.bull}% pointing up</span></div>${sig.rows.map(row).join('')}<p class="fine">${note} <span data-i18n="sig.fine" data-v="${V({ n: String(sig.rows.length) })}">The percentages are the share of the ${sig.rows.length} indicators above that point up, are neutral, or point down. Past movement does not predict future prices. Information only, not investment advice.</span></p></div>`;
}
