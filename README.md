# CarFiMax

Car financing funnel: car, income, credit, budget, a recap, then a contact form, laid out like SmartR8's See My Options funnel. Static, no build step. `index.html` is the funnel, `privacy.html` is the privacy policy. `site.css` holds the shared look, `cars.svg` the car drawings, `share.png` the link preview picture.

The real address is `https://www.carfimax.com`. The address without www redirects there.

Leads post to `https://pipe.carfimax.com/api/public/lead`. The consent wording is stored there by version, so change both together.

The last screen shows three cars like the one they picked from `inventory.json`. With no fresh list it links to Earnhardt's used lists on nobull.com instead. It also takes a stop in request, sent as a second post with the same phone. The tracker adds it to that lead as a note reading `STOP IN REQUEST` with the day and time. For those links: don't copy their listings, photos, or prices here without their written OK.

## Used inventory

`used.html` links to Earnhardt's live used lists. The moment `inventory.json` holds a fresh list of cars, the page shows those cars instead, with filters and a button that carries the car and price into the lead.

Each car opens `car.html?id=VIN` with its photos and price. Store names, addresses, and hours stay in `inventory.json` but are off the pages, at Myke's request on January 1, 2027. A.R.S. 28-4415 covers what a specific car ad must show, so check it before changing this. The big photo is `cars/VIN.jpg`. The extras are `cars/VIN-1.jpg` and up, and the car's `more` number in `inventory.json` says how many. `car.html` hides extras under 600 pixels wide because they look blurry, so load full size files. Don't post photos of car keys: a clear one can be used to copy the key.

To turn the cars on:

1. Get Earnhardt's written OK to publish their listings, photos, and prices.
2. Get their used inventory file, plus the street address and sales hours for each store.
3. Put the addresses and hours in a `stores.json`, then run `node tools/import-inventory.mjs feed.csv stores.json`.

Never load copied or scraped listings. Cars are left out if their store has no address or hours. When the list is more than 48 hours old the page goes back to the links, so the file needs a daily refresh.
