# CarFiMax

Car financing funnel: four taps and a contact form. Static, no build step. `index.html` is the funnel, `privacy.html` is the privacy policy.

Leads post to `https://pipe.carfimax.com/api/public/lead`. The consent wording is stored there by version, so change both together.

## Used inventory

`used.html` lists every used car in `inventory.json`. Tapping "Ask about financing" opens the funnel with that car and its price already on the lead.

Before this goes live:

1. Get Earnhardt's written OK to publish their listings, photos, and prices.
2. Get their used inventory file, plus the street address and sales hours for each store.
3. Put the addresses and hours in a `stores.json`, then run `node tools/import-inventory.mjs feed.csv stores.json`.

Never load copied or scraped listings. Cars are left out if their store has no address or hours, and the page hides the list when it's more than 48 hours old, so the file needs a daily refresh.
