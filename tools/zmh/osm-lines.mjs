// Mapa Lokalita: hranice CHKO Moravský kras (Nominatim, OSM relace 2022068) a cyklotrasy KČT v okolí (OSM API)
// Zdroje uložené v project/osm/, výstup project/map/lokalita-lines.json (formát renderLines šablony + výplň plochy)
import fs from 'fs';
const dp = (pts, eps) => { if (pts.length < 3) return pts; let dm = 0, idx = 0; const [a, b] = [pts[0], pts[pts.length - 1]];
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]; const dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / (Math.hypot(dx, dy) || 1e-12); if (d > dm) { dm = d; idx = i; } }
  return dm > eps ? [...dp(pts.slice(0, idx + 1), eps).slice(0, -1), ...dp(pts.slice(idx), eps)] : [a, b]; };
// uzavřený prstenec: zjednodušit po polovinách (DP na shodném začátku a konci by ho zhroutil)
const ring = (r, eps) => { const h = Math.floor(r.length / 2); return [...dp(r.slice(0, h + 1), eps).slice(0, -1), ...dp(r.slice(h), eps)]; };
const ll = pts => pts.map(([lng, lat]) => ({ lat: +lat.toFixed(5), lng: +lng.toFixed(5) }));
const chko = JSON.parse(fs.readFileSync('project/osm/chko-moravsky-kras.json', 'utf8'))[0].geojson;
const out = chko.coordinates.map(r => ({ kind: 'area', title: 'CHKO Moravský kras', path: ll(ring(r, 0.00008)), strokeColor: '#1f6b2c', strokeWeight: 2.5, strokeOpacity: 1, dashArray: '7 6', fillColor: '#2f8a3e', fillOpacity: .32 }));
for (const r of JSON.parse(fs.readFileSync('project/osm/cyklotrasy.json', 'utf8')))
  for (const s of r.segs) out.push({ kind: 'bike', title: `Cyklotrasa ${r.ref}${r.name && !r.name.startsWith(r.ref) ? ' ' + r.name : r.name ? r.name.slice(r.ref.length) : ''}`.trim(), path: ll(dp(s, 0.00004)), strokeColor: '#c2410c', strokeWeight: 3, strokeOpacity: .85 });
fs.mkdirSync('project/map', { recursive: true });
fs.writeFileSync('project/map/lokalita-lines.json', JSON.stringify(out));
console.log('lines', out.length, 'kB', (JSON.stringify(out).length / 1024).toFixed(0));
