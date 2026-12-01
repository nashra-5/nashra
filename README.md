# Worldwire

World news on a live map: headlines, per-country pages, country comparison indicators, and a currency converter.

- Static site, rebuilt hourly from GDELT by GitHub Actions and deployed to GitHub Pages.
- Sources: GDELT (headlines), World Bank (CC-BY-4.0 indicators), ECB + Frankfurter blended daily reference rates.
- Build: `node build.mjs` (env: `BASE_PATH`, `SITE_URL`, optional `WW_CACHE`, `ROBOTS_DISALLOW`).
- Headline translations: Argos OPUS-MT models at build time (`scripts/translate-*.py`), shipped as static per-language maps.
