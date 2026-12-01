import { sma, rsi } from './markets.mjs';
// Indicator readouts computed from allowed data. Not predictions, not advice.
export function fxSignals(vals) {
  const last = vals.at(-1), m20 = sma(vals, 20).at(-1), m50 = sma(vals, 50).at(-1), r = rsi(vals);
  const v10 = vals.at(-11), v50 = vals.at(-51) || vals[0], win = vals.slice(-30), mid = (Math.max(...win) + Math.min(...win)) / 2;
  const d14 = vals.slice(-15), vol14 = d14.slice(1).reduce((a, b, i) => a + Math.abs(b / d14[i] - 1), 0) / 14;
  const win20 = vals.slice(-20), ma20 = win20.reduce((a, b) => a + b, 0) / win20.length, sd20 = Math.sqrt(win20.reduce((a, b) => a + (b - ma20) ** 2, 0) / win20.length);
  const pctB = sd20 ? (last - (ma20 - 2 * sd20)) / (4 * sd20) : 0.5;
  const w14 = vals.slice(-14), lo14 = Math.min(...w14), hi14 = Math.max(...w14), k14 = hi14 > lo14 ? (last - lo14) / (hi14 - lo14) * 100 : 50;
  const seq = vals.slice(-260); let e12 = seq[0], e26 = seq[0], mline = 0, sline = null;
  for (const v of seq) { e12 = v * (2 / 13) + e12 * (11 / 13); e26 = v * (2 / 27) + e26 * (25 / 27); mline = e12 - e26; sline = sline === null ? mline : mline * (2 / 10) + sline * (8 / 10); }
  const mh = mline - sline;
  const rows = [
    { n: 'Rate vs 20-day average', nk: 'ind.rate20', v: last > m20 ? 1 : -1, t: last > m20 ? `above (${m20.toFixed(4)})` : `below (${m20.toFixed(4)})`, tk: last > m20 ? 'ph.above' : 'ph.below', tv: { v: m20.toFixed(4) } },
    { n: 'Rate vs 50-day average', nk: 'ind.rate50', v: last > m50 ? 1 : -1, t: last > m50 ? `above (${m50.toFixed(4)})` : `below (${m50.toFixed(4)})`, tk: last > m50 ? 'ph.above' : 'ph.below', tv: { v: m50.toFixed(4) } },
    { n: '20-day vs 50-day average', nk: 'ind.20v50', v: m20 > m50 ? 1 : -1, t: m20 > m50 ? 'short average above long average' : 'short average below long average', tk: m20 > m50 ? 'ph.shortabove' : 'ph.shortbelow' },
    { n: 'RSI (14)', nk: 'ind.rsi', v: r >= 60 ? 1 : r <= 40 ? -1 : 0, t: `${r.toFixed(0)}, ${r >= 70 ? 'above 70, stretched up' : r <= 30 ? 'below 30, stretched down' : r >= 60 ? 'leaning up' : r <= 40 ? 'leaning down' : 'neutral'}`, tk: r >= 70 ? 'ph.rsi.over' : r <= 30 ? 'ph.rsi.under' : r >= 60 ? 'ph.rsi.leanup' : r <= 40 ? 'ph.rsi.leandown' : 'ph.rsi.neu', tv: { v: r.toFixed(0) } },
    { n: '10-day change', nk: 'ind.ch10', v: Math.abs(last / v10 - 1) < 0.002 ? 0 : last > v10 ? 1 : -1, t: `${((last / v10 - 1) * 100).toFixed(2)}%` },
    { n: '50-day change', nk: 'ind.ch50', v: Math.abs(last / v50 - 1) < 0.005 ? 0 : last > v50 ? 1 : -1, t: `${((last / v50 - 1) * 100).toFixed(2)}%` },
    { n: 'Position in 30-day range', nk: 'ind.pos30', v: Math.abs(last - mid) < (Math.max(...win) - Math.min(...win)) * 0.1 ? 0 : last > mid ? 1 : -1, t: last > mid ? 'upper half' : 'lower half', tk: last > mid ? 'ph.upper' : 'ph.lower' },
    { n: 'MACD momentum (12-26-9)', nk: 'ind.macd', v: mh > 0 ? 1 : -1, t: mh > 0 ? 'short momentum above its signal line' : 'short momentum below its signal line', tk: mh > 0 ? 'ph.macdUp' : 'ph.macdDown' },
    { n: 'Bollinger position (20-day)', nk: 'ind.boll', v: pctB > 0.8 ? 1 : pctB < 0.2 ? -1 : 0, t: `${(pctB * 100).toFixed(0)}% up the 20-day band`, tk: 'ph.boll', tv: { p: (pctB * 100).toFixed(0) } },
    { n: 'Stochastic momentum (14-day)', nk: 'ind.stoch', v: k14 > 65 ? 1 : k14 < 35 ? -1 : 0, t: `${k14.toFixed(0)} of 100`, tk: 'ph.stoch', tv: { v: k14.toFixed(0) } },
    { n: 'Daily volatility (14-day)', nk: 'ind.vol14', v: 0, t: `±${(vol14 * 100).toFixed(2)}% per day on average`, tk: 'ph.vol14', tv: { p: (vol14 * 100).toFixed(2) } },
  ];
  return summarize(rows);
}
export function coinSignals(c, all, fng) {
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const m24 = med(all.map(x => x.ch24).filter(isFinite)), m7 = med(all.map(x => x.ch7).filter(isFinite));
  const upShare = Math.round(all.filter(x => x.ch24 > 0).length / Math.max(1, all.length) * 100);
  const fg = fng && fng.length ? fng.at(-1) : null;
  const sg = (x, th = 0.2) => Math.abs(x) < th ? 0 : x > 0 ? 1 : -1;
  const rows = [
    { n: '1-hour change', nk: 'ind.ch1', v: sg(c.ch1), t: `${c.ch1.toFixed(2)}%` },
    { n: '24-hour change', nk: 'ind.ch24', v: sg(c.ch24), t: `${c.ch24.toFixed(2)}%` },
    { n: '7-day change', nk: 'ind.ch7', v: sg(c.ch7), t: `${c.ch7.toFixed(2)}%` },
    { n: '24h vs the top-100 median', nk: 'ind.vsmed24', v: sg(c.ch24 - m24, 0.3), t: `${(c.ch24 - m24).toFixed(2)} pts ${c.ch24 >= m24 ? 'ahead of' : 'behind'} the market`, tk: 'ph.vsmed', tv: { v: (c.ch24 - m24).toFixed(2), dir: c.ch24 >= m24 ? '@word.ahead' : '@word.behind' } },
    { n: '7d vs the top-100 median', nk: 'ind.vsmed7', v: sg(c.ch7 - m7, 0.5), t: `${(c.ch7 - m7).toFixed(2)} pts ${c.ch7 >= m7 ? 'ahead of' : 'behind'} the market`, tk: 'ph.vsmed', tv: { v: (c.ch7 - m7).toFixed(2), dir: c.ch7 >= m7 ? '@word.ahead' : '@word.behind' } },
    { n: 'Volume vs market cap', nk: 'ind.volmcap', v: c.vol / c.mcap > 0.1 ? 1 : 0, t: `${(c.vol / c.mcap * 100).toFixed(1)}% of market cap traded in 24h`, tk: 'ph.volmcap', tv: { p: (c.vol / c.mcap * 100).toFixed(1) } },
    { n: 'Market breadth (top 100)', nk: 'ind.breadth', v: upShare > 55 ? 1 : upShare < 45 ? -1 : 0, t: `${upShare}% of the top 100 coins up in 24h`, tk: 'ph.breadth', tv: { p: String(upShare) } },
    ...(fg ? [{ n: 'Fear & Greed index', nk: 'ind.fng', v: fg.v >= 55 ? 1 : fg.v <= 45 ? -1 : 0, t: `${fg.v}/100, ${String(fg.label).toLowerCase()}`, tk: 'ph.fng', tv: { v: String(fg.v), label: '@fng.' + ({ 'Extreme Fear': 'xfear', 'Fear': 'fear', 'Neutral': 'neu', 'Greed': 'greed', 'Extreme Greed': 'xgreed' }[fg.label] || 'neu') } }] : []),
  ];
  return summarize(rows);
}
function summarize(rows) {
  const up = rows.filter(r => r.v > 0).length, dn = rows.filter(r => r.v < 0).length, ne = rows.length - up - dn, n = rows.length;
  const bull = Math.round(up / n * 100), bear = Math.round(dn / n * 100), neu = 100 - bull - bear;
  const label = bull - bear >= 50 ? 'Strong upward lean' : bull - bear >= 20 ? 'Upward lean' : bear - bull >= 50 ? 'Strong downward lean' : bear - bull >= 20 ? 'Downward lean' : 'Mixed';
  const lk = bull - bear >= 50 ? 'lean.strongup' : bull - bear >= 20 ? 'lean.up' : bear - bull >= 50 ? 'lean.strongdown' : bear - bull >= 20 ? 'lean.down' : 'lean.mixed';
  return { rows, bull, bear, neu, label, lk, score: Math.round(50 + (up - dn) / n * 50) };
}
