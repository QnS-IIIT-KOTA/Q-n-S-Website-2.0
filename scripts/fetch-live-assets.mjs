// Downloads the club's existing images from the live site (paths recorded in audit/content.json)
// into assets-src/ so they can be optimized and self-hosted.
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const content = JSON.parse(await fs.readFile(path.join(root, 'audit/content.json'), 'utf8'));
const out = path.join(root, 'assets-src');
const LIVE = 'https://qnsiiitkota.vercel.app';

export const slugify = (s) =>
  s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const jobs = [];
for (const e of content.editions) jobs.push({ url: e.cover, file: `covers/${slugify(e.title)}${path.extname(new URL(e.cover).pathname)}` });
for (const m of content.team) jobs.push({ url: m.photo, file: `team/${slugify(m.name)}${path.extname(new URL(m.photo).pathname)}` });
jobs.push(
  { url: `${LIVE}/q-n-s.webp`, file: 'brand/q-n-s.webp' },
  { url: `${LIVE}/assets/career_catalyst_instagram.jpg`, file: 'media/career-catalyst.jpg' },
  { url: `${LIVE}/assets/team_in_action.jpg`, file: 'media/team-in-action.jpg' },
);

let ok = 0;
for (const j of jobs) {
  const dest = path.join(out, j.file);
  try {
    await fs.access(dest);
    ok++;
    continue;
  } catch {}
  const res = await fetch(j.url);
  if (!res.ok) { console.warn('FAILED', res.status, j.url); continue; }
  const type = res.headers.get('content-type') || '';
  if (!type.startsWith('image/')) { console.warn('NOT AN IMAGE', type, j.url); continue; }
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
  ok++;
}
console.log(`fetched ${ok}/${jobs.length} assets into assets-src/`);
