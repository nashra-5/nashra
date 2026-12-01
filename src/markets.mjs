// Market data from sources whose terms allow ad-supported public display.
//  - alternative.me API: crypto ticker + Fear & Greed (commercial use allowed; attribution next to data)
//  - Frankfurter (ECB reference rates): FX history
//  - US Treasury FiscalData: total public debt (open data, free for commercial use)
// Indicators (moving averages, RSI, ranges) are computed here, not fetched.
const UA = { 'user-agent': 'WorldwireBuild/1.0 (static site build)' };
async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    catch (e) { if (i === tries - 1) throw e; await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
  }
}
export const sma = (a, n) => a.map((_, i) => i < n - 1 ? null : a.slice(i - n + 1, i + 1).reduce((s, x) => s + x, 0) / n);
export function rsi(a, n = 14) {
  if (a.length <= n) return null;
  let g = 0, l = 0;
  for (let i = 1; i <= n; i++) { const d = a[i] - a[i - 1]; d >= 0 ? g += d : l -= d; }
  g /= n; l /= n;
  for (let i = n + 1; i < a.length; i++) { const d = a[i] - a[i - 1]; g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; }
  return l === 0 ? 100 : 100 - 100 / (1 + g / l);
}
export async function fetchMarkets() {
  const out = { crypto: null, fng: null, fx: null, debt: null, errors: [] };
  await Promise.all([
    (async () => {
      const j = await getJson('https://api.alternative.me/v2/ticker/?limit=100&structure=array');
      const coins = j.data.map(c => ({ name: c.name, sym: c.symbol, rank: c.rank, price: c.quotes.USD.price, ch1: c.quotes.USD.percentage_change_1h, ch24: c.quotes.USD.percentage_change_24h, ch7: c.quotes.USD.percentage_change_7d, mcap: c.quotes.USD.market_cap, vol: c.quotes.USD.volume_24h, t: c.last_updated * 1000 }))
        .filter(c => isFinite(c.price) && c.mcap > 0);
      out.crypto = coins;
    })().catch(e => out.errors.push('crypto ' + e.message)),
    (async () => {
      const j = await getJson('https://api.alternative.me/fng/?limit=120');
      out.fng = j.data.map(d => ({ v: +d.value, label: d.value_classification, t: +d.timestamp * 1000 })).reverse(); // oldest first
    })().catch(e => out.errors.push('fng ' + e.message)),
    (async () => {
      const start = new Date(Date.now() - 200 * 864e5).toISOString().slice(0, 10);
      const syms = ['EUR', 'GBP', 'JPY', 'CHF', 'CNY', 'INR'];
      const j = await getJson(`https://api.frankfurter.dev/v1/${start}..?base=USD&symbols=${syms.join(',')}`);
      const days = Object.keys(j.rates).sort();
      out.fx = syms.map(k => {
        const inv = k === 'EUR' || k === 'GBP';
        const vals = days.map(d => inv ? 1 / j.rates[d][k] : j.rates[d][k]);
        return { label: inv ? k + '/USD' : 'USD/' + k, days, vals };
      });
    })().catch(e => out.errors.push('fx ' + e.message)),
    (async () => {
      const j = await getJson('https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page%5Bsize%5D=30');
      out.debt = j.data.map(d => ({ date: d.record_date, v: +d.tot_pub_debt_out_amt })).reverse();
    })().catch(e => out.errors.push('debt ' + e.message)),
  ]);
  return out;
}
