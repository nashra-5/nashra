import fs from 'node:fs';
import { geoNaturalEarth1, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
export const W = 1200, H = 560;
export const proj = geoNaturalEarth1().fitExtent([[8, 6], [W - 8, H - 6]], { type: 'Sphere' });
export function landDots(cacheFile) {
  if (fs.existsSync(cacheFile)) return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  const topo = JSON.parse(fs.readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)));
  const land = feature(topo, topo.objects.land);
  const step = 8, pts = [];
  for (let y = 10; y < H - 4; y += step) for (let x = 12; x < W - 8; x += step) {
    const ll = proj.invert([x, y]);
    if (ll && !isNaN(ll[0]) && geoContains(land, ll)) pts.push([x, y]);
  }
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify(pts));
  return pts;
}
export const dotsPath = pts => pts.map(([x, y]) => `M${x} ${y}h0`).join('');
