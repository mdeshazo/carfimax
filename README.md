# CarFiMax

Car financing funnel: car, income, credit, budget, a recap, then a contact form, laid out like SmartR8's See My Options funnel. Static, no build step. `index.html` is the funnel, `privacy.html` is the privacy policy. `site.css` holds the shared look, `cars.svg` the car drawings, `share.png` the link preview picture.

The real address is `https://www.carfimax.com`. The address without www redirects there.

Leads post to `https://pipe.carfimax.com/api/public/lead`. The consent wording is stored there by version, so change both together.

The last screen and one FAQ answer link to Earnhardt's live used lists on nobull.com. Links only: don't copy their listings, photos, or prices here without their written OK.

## Used inventory

`used.html` links to Earnhardt's live used lists. The moment `inventory.json` holds a fresh list of cars, the page shows those cars instead, with filters, the store's address and hours, and a button that carries the car and price into the lead.

To turn the cars on:

1. Get Earnhardt's written OK to publish their listings, photos, and prices.
2. Get their used inventory file, plus the street address and sales hours for each store.
3. Put the addresses and hours in a `stores.json`, then run `node tools/import-inventory.mjs feed.csv stores.json`.

Never load copied or scraped listings. Cars are left out if their store has no address or hours. When the list is more than 48 hours old the page goes back to the links, so the file needs a daily refresh.
