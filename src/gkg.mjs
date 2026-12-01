// Fetch GDELT GKG 15-minute files (static files, no API key, no rate limit) and parse them.
import zlib from 'node:zlib';
const BASE = 'https://data.gdeltproject.org/gdeltv2/';
const UA = 'worldwire-build/1.0 (static news index; contact via site)';

async function get(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(90000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (i === tries - 1) { console.warn('fetch failed', url, e.message); return null; } await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
  }
}
// minimal single-entry zip reader (central directory, deflate)
function unzipOne(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('bad zip');
  const cd = buf.readUInt32LE(e + 16);
  const method = buf.readUInt16LE(cd + 10), csize = buf.readUInt32LE(cd + 20), lho = buf.readUInt32LE(cd + 42);
  const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28);
  const data = buf.subarray(start, start + csize);
  return method === 0 ? data : zlib.inflateRawSync(data);
}
const pad = n => String(n).padStart(2, '0');
const stamp = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;

export async function latestStamp() {
  const t = await get(BASE.replace('data.', 'data.') + 'lastupdate.txt');
  if (!t) throw new Error('lastupdate.txt unreachable');
  const m = t.toString().match(/(\d{14})\.gkg\.csv\.zip/);
  if (!m) throw new Error('no gkg entry in lastupdate');
  return m[1];
}
function stampToDate(s) { return new Date(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12))); }

// hours: how many hours back; per hour we take `perHour` files (1 = one file per hour, 4 = all)
export async function fetchRows({ hours = 24, perHour = 1, concurrency = 2, reduce } = {}) {
  const last = stampToDate(await latestStamp());
  const stamps = [];
  for (let h = 0; h < hours; h++) for (let k = 0; k < perHour; k++) stamps.push(stamp(new Date(last.getTime() - h * 3600e3 - k * 15 * 60e3)));
  const rows = []; let ok = 0, idx = 0;
  async function worker() {
    while (idx < stamps.length) {
      const s = stamps[idx++];
      const z = await get(`${BASE}${s}.gkg.csv.zip`);
      if (!z) continue;
      let txt; try { txt = unzipOne(z).toString('utf8'); } catch (e) { console.warn('unzip failed', s); continue; }
      ok++;
      let pos = 0;
      while (pos < txt.length) {
        let nl = txt.indexOf('\n', pos); if (nl < 0) nl = txt.length;
        const line = txt.slice(pos, nl); pos = nl + 1;
        const f = line.split('\t');
        if (f.length < 27 || f[2] !== '1') continue;
        const m = f[26].match(/<PAGE_TITLE>([\s\S]*?)<\/PAGE_TITLE>/);
        if (!m) continue;
        const row = { t: f[1], dom: f[3], url: f[4], th: f[8], loc: f[10], title: m[1] };
        const red = reduce ? reduce(row) : row;
        if (red) rows.push(red);
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return { rows, files: ok, wanted: stamps.length, last };
}
