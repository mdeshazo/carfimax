// Turns a dealer's used inventory file (CSV, tab or pipe) into inventory.json for used.html.
//   node tools/import-inventory.mjs feed.csv stores.json [inventory.json]
// stores.json: { "Store name as it appears in the feed": { "address": "street, city, state ZIP", "hours": "Mon to Sat 9am to 8pm" } }
// Only run this on a file the dealer sent us with written OK to publish it. Never on copied or scraped listings.
import { readFileSync, writeFileSync } from 'node:fs';

export function parse(text) {
  text = text.replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/, 1)[0], sep = ['\t', '|', ','].map(s => [s, first.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && !cell) q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

const NAMES = {
  vin: ['vin'], stock: ['stock', 'stocknumber', 'stockno'], cond: ['newused', 'condition', 'type', 'inventorytype', 'vehicletype'],
  year: ['year', 'modelyear'], make: ['make'], model: ['model'], trim: ['trim', 'series', 'trimlevel'], body: ['bodystyle', 'bodytype', 'body'],
  miles: ['mileage', 'miles', 'odometer'], price: ['finalprice', 'internetprice', 'sellingprice', 'saleprice', 'price'],
  store: ['dealername', 'dealership', 'dealer', 'location', 'store'], photo: ['photourls', 'photourl', 'imagelist', 'imageurls', 'images', 'photos', 'photo'],
  url: ['vdpurl', 'vehicleurl', 'detailurl', 'vdplink', 'url', 'link'],
};
const key = s => String(s).toLowerCase().replace(/[^a-z]/g, ''), num = s => Math.round(Number(String(s || '').replace(/[^0-9.]/g, ''))) || 0;
const clean = s => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
const https = s => { try { const u = new URL(String(s).trim()); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
export const bodyType = s => /convertible|cabriolet/i.test(s) ? 'Sports' : /suv|sport utility|crossover/i.test(s) ? 'SUV' : /truck|pickup|\bcab\b/i.test(s) ? 'Truck' : /van/i.test(s) ? 'Van' : /coupe|convertible|2dr|roadster/i.test(s) ? 'Sports' : /sedan|4dr|hatch|wagon/i.test(s) ? 'Sedan' : 'Other';

export function build(feed, stores, now = new Date()) {
  const [head, ...rows] = parse(feed), at = {}, skipped = {}, used = {}, cars = [], seen = new Set(), skip = why => { skipped[why] = (skipped[why] || 0) + 1; };
  const cols = head.map(key); for (const [k, names] of Object.entries(NAMES)) { const n = names.find(x => cols.includes(x)); if (n) at[k] = cols.indexOf(n); }
  const missing = ['vin', 'cond', 'year', 'make', 'model', 'price', 'store'].filter(k => at[k] === undefined);
  if (missing.length) throw new Error('The file is missing these columns: ' + missing.join(', ') + '. It has: ' + head.join(', '));
  for (const r of rows) {
    const g = k => at[k] === undefined ? '' : clean(r[at[k]]), cond = g('cond'), vin = g('vin').toUpperCase(), price = num(g('price')), store = g('store'), s = stores[store];
    if (!/^(u|used|c|cpo|certified.*|pre-?owned.*)$/i.test(cond)) { skip('not used'); continue; }
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) { skip('bad VIN'); continue; }
    if (seen.has(vin)) { skip('listed twice'); continue; }
    if (price < 500) { skip('no price'); continue; }
    // A.R.S. 28-4415(B)(2): an ad for a specific car needs the street address and hours where a buyer can see it.
    if (!s || !/\d/.test(s.address || '') || !/\d/.test(s.hours || '')) { skip('store has no address or hours'); continue; }
    seen.add(vin); used[store] = { address: clean(s.address), hours: clean(s.hours) };
    cars.push({ id: vin, name: [g('year'), g('make'), g('model'), g('trim')].filter(Boolean).join(' ').slice(0, 60), year: num(g('year')), make: g('make'), type: bodyType(g('body')), miles: num(g('miles')), price, store, stock: g('stock'), img: https(g('photo').split(/[|,;\s]+/)[0]), url: https(g('url')) });
  }
  return { data: { updated: now.toISOString(), stores: used, cars }, skipped };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [, , feed, stores, out = 'inventory.json'] = process.argv;
  if (!feed || !stores) { console.error('Use: node tools/import-inventory.mjs feed.csv stores.json [inventory.json]'); process.exit(1); }
  const { data, skipped } = build(readFileSync(feed, 'utf8'), JSON.parse(readFileSync(stores, 'utf8')));
  if (!data.cars.length) { console.error('No cars made it through, so nothing was written.', skipped); process.exit(1); }
  writeFileSync(out, JSON.stringify(data)); console.log(`${data.cars.length} used cars at ${Object.keys(data.stores).length} stores written to ${out}. Left out:`, skipped);
}
