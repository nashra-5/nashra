# Worldwire (working name): static news-map site

No server. A Node script reads free public data (GDELT headline files, ECB rates via Frankfurter), builds plain HTML into `dist/`, and a free host serves it. A scheduled GitHub Action rebuilds it twice an hour.

## Deploy (GitHub Pages, free)
1. Create a GitHub account and a **public** repository (free scheduled Actions need a public repo).
2. Upload this project (without node_modules/dist).
3. Repo Settings > Pages > Source: **GitHub Actions**.
4. Edit `config/site.config.json`: `name`, `tagline`, `contactEmail` (required before AdSense).
5. Actions tab > "Build and deploy" > Run workflow. The site appears at `https://<user>.github.io/<repo>/`.
No API keys are needed. If you add a keyed API later, store it as a GitHub Actions secret, never in the code.

Local test: `npm install && node build.mjs` then open `dist/` with any static server. Set `ROBOTS_DISALLOW=1` for test builds.

## Data sources and terms (checked 1 Dec 2026)
- News headlines: GDELT 2.0 GKG files (no key; free incl. commercial with citation).
- Crypto prices and Fear & Greed: alternative.me API (no key; commercial use allowed; attribution next to the data is shown on the pages; limit 60 requests/min, we make 2 per build).
- FX: Frankfurter, ECB reference rates (no key).
- US debt: Treasury FiscalData (open data, free incl. commercial).
- Interactive map: fully self-contained, drawn on a canvas in `assets/map.js` (no third-party tile server, no API key, works on networks that block map services). Country shapes: world-atlas / Natural Earth 1:50m (public domain, bundled as `assets/world-50m.json`, converted in the browser with topojson-client). ~260 major cities: Natural Earth populated places (public domain, `data/cities.json`). Zoom and pan are custom (pinch, drag, wheel), and the pulse animation is driven by requestAnimationFrame, so it is not affected by the phone's reduce-motion or CSS-animation settings. If the geometry fetch fails, the static SVG atlas is the fallback.
- Languages: built-in UI translations (`assets/i18n.js`) in Arabic (full RTL), English, French, Spanish, German, Turkish, Urdu and Russian. No external translation service, so nothing can be blocked. Only the site's interface strings are translated; headlines and country names stay in their original language (translating content needs a paid translation API). Adding a language is adding one dictionary.
- Moving averages, RSI, signal gauges, movers: computed in `src/markets.mjs`, `src/signals.mjs` and `src/mkpanels.mjs`.
- NOT used because terms forbid or limit it: Coinbase market data (no display/redistribution without consent), Binance (non-commercial; enterprise licence needed), CoinPaprika free (personal use only), CoinGecko free/keyless (commercial rights only on paid plans), Stooq (no redistribution), Yahoo/Google Finance (no licence), Kraken (reported as forbidding redistribution, not checked first-hand).
- Unverified: US Treasury daily yield curve CSV (public domain in principle, but it was blocked for our test machine, so not added). Stock indices, single stocks and commodities have no verified free source for ad-supported display.

## Ads
`ads.mode` in the config: `placeholder` (empty boxes), `off`, or `live` (needs `client` like `ca-pub-...` and slot ids A, B, C). Apply to AdSense only after the site has traffic, a contact email, and more hand-written pages in `src/learn.mjs`. A custom domain is strongly advised. EU/UK visitors need a consent banner (not built).

## Limits
- Not real-time: data is up to ~1 hour old. GitHub may delay or skip scheduled runs, and disables them after 60 days without repo activity (public repos).
- Topics are sorted by keywords, so some mistakes happen. Headlines only, with source and link.
- No stock, index or commodity prices (no source with ad-friendly terms found). Football has no scores.
- Crypto has no price history from allowed free sources, so coin gauges use only 1h/24h/7d changes and relative strength. FX gauges use Frankfurter history. All gauges are indicator readouts, not advice.
- Map zoom is smooth but limited to country/city detail (about 12 zoom levels): the bundled shapes have no streets. Street-level detail is not possible without a third-party tile server, which the user's network may block.
- If GDELT is down or changes format, the build fails and the old site stays up.
- AdSense can reject sites that mostly aggregate. Add original pages.
