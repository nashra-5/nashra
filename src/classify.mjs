import { decode } from './util.mjs';

const SPAM_DOMAINS = /(prnewswire|globenewswire|businesswire|einpresswire|openpr|accesswire|newsfilecorp|prlog|pr\.com|benzinga\.com\/pressreleases|marketscreener|tradingview|stocktwits|msn\.com\/en-us\/money\/slideshow|patch\.com\/.*events|eventbrite|craigslist|obituar|legacy\.com|dignitymemorial)/i;
const STOP = /\b(the|a|an|in|of|to|and|for|on|with|is|as|at|by|from|after|over|new|says|how|why|will|his|her|are|be|vs)\b/gi;

export function isEnglish(t) {
  const ascii = t.replace(/[^\x00-\x7F]/g, '').length / t.length;
  return ascii > 0.93 && (t.match(STOP) || []).length >= 2;
}
export function cleanTitle(raw, dom) {
  let t = decode(raw).replace(/\s+/g, ' ').trim();
  // drop a trailing " | Site Name" or " - Site Name" (short segment)
  const m = t.match(/^(.*\S)\s+[|–—-]\s+([^|–—-]{2,38})$/);
  if (m && m[1].length >= 25) t = m[1];
  return t;
}
export const OK_LEN = t => t.length >= 28 && t.length <= 170 && !/^[A-Z0-9\s\W]+$/.test(t);

const KW = {
  crypto: /\b(bitcoin|btc|crypto(currenc(y|ies))?|ethereum|ether|stablecoins?|solana|dogecoin|xrp|binance|coinbase|altcoins?|memecoins?|blockchain)\b/i,
  football: /\b(premier league|la liga|champions league|europa league|conference league|serie a|bundesliga|ligue 1|fifa|uefa|world cup|striker|midfielder|goalkeeper|soccer|football club|fa cup|carabao cup|manchester (united|city)|real madrid|liverpool|arsenal|chelsea|tottenham|juventus|inter milan|ac milan|bayern|psg|al ahly|zamalek|mohamed salah|haaland|mbapp[eé]|messi|ronaldo)\b/i,
  notFootball: /\b(deb haaland|odi|t20|wickets?|batsman|ipl|test series|cricket|nfl|american football|college football|high school|rugby|cricket|afl|super bowl|gridiron|quarterback|touchdown|hornet|varsity)\b/i,
  markets: /\b(stocks?|wall street|nasdaq|dow jones|s&p ?500|stock market|equities|oil prices?|brent|crude|gold prices?|silver prices?|interest rates?|rate (cut|hike)|federal reserve|the fed|central bank|inflation|treasury yields?|bond yields?|ftse|nikkei|dax|sensex|nifty|hang seng|earnings|ipo|currency|dollar index|euro)\b/i,
  notMarkets: /\b(wall street journal|stock photo|stockholm|stock car|christmas stocking)\b/i,
  crash: /\b(plunge[sd]?|plunging|crash(es|ed|ing)?|tumble[sd]?|tumbling|slump(s|ed)?|sell-?off|rout|tank(s|ed)?|plummet(s|ed)?|collapse[sd]?|wipe[sd]? out|worst (day|week|month|session)|sheds?|nosedive|freefall|slides?|sinks?)\b/i,
  worldTheme: /(^|;)(ARMEDCONFLICT|TERROR|UNREST_BELLIGERENT|ALLIANCE|REBELLION|CEASEFIRE|REFUGEES|SANCTIONS|DIPLOMACY)\b/,
  worldThemeAbroad: /(^|;)(MILITARY|BORDER|WB_2432_FRAGILITY_CONFLICT_AND_VIOLENCE|WB_2433_CONFLICT_AND_VIOLENCE)\b/,
  worldTheme2: /(^|;)(ELECTION|PROTEST|DEMOCRACY)\b/,
  marketTheme: /(^|;)(ECON_STOCKMARKET|ECON_OILPRICE|ECON_CENTRALBANK|ECON_INTEREST_RATES)\b/,
  core: /\b(stocks?|wall street|nasdaq|dow jones|s&p ?500|stock market|equities|oil|brent|crude|gold|silver|bitcoin|btc|crypto(currenc(y|ies))?|ethereum|currency|rupee|pound|yen|dollar|index|sensex|nifty|ftse|nikkei|dax|hang seng|bond|bonds|yields?|markets?)\b/i,
};

export function topicsOf(title, th, primaryCountry) {
  const out = [];
  const isCrypto = KW.crypto.test(title) && !/\bBTC Dramatic/.test(title);
  const isFootball = KW.football.test(title) && !KW.notFootball.test(title);
  const isMarkets = !KW.notMarkets.test(title) && (KW.markets.test(title) || (KW.marketTheme.test(th) && /\b(markets?|rates?|yields?)\b/i.test(title)));
  if (isCrypto) out.push('crypto');
  if (isFootball) out.push('football');
  if (isMarkets) out.push('markets');
  if ((isMarkets || isCrypto) && KW.crash.test(title) && KW.core.test(title) && !/\b(bank|firm|company|building|bridge|dam|roof|talks|deal)\s+(collapse|collapses|collapsed)\b/i.test(title) && !/\b(collapse[sd]?)\b.*\b(bank|arrest|probe)/i.test(title)) out.push('crashes');
  const abroad = primaryCountry && primaryCountry !== 'US';
  if (!isFootball && !isMarkets && !isCrypto && (KW.worldTheme.test(th) || (abroad && (KW.worldTheme2.test(th) || KW.worldThemeAbroad.test(th))))) out.push('world');
  return out;
}
export const SPAM = d => SPAM_DOMAINS.test(d);
export const TOPICS = [
  { id: 'world', name: 'World', color: 'var(--world)', blurb: 'Conflict, diplomacy, elections and big political stories from around the world.' },
  { id: 'football', name: 'Football', color: 'var(--foot)', blurb: 'League, cup and transfer headlines from the big competitions.' },
  { id: 'markets', name: 'Markets', color: 'var(--mkt)', blurb: 'Stocks, interest rates, oil, gold and the economy.' },
  { id: 'crashes', name: 'Crashes', color: 'var(--crash)', blurb: 'Sharp falls and sell-offs in stocks, crypto and currencies.' },
  { id: 'crypto', name: 'Crypto', color: 'var(--cry)', blurb: 'Bitcoin, Ethereum and the wider crypto market.' },
];
