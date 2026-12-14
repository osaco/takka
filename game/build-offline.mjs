import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL(process.argv.includes('--grades') ? './dist-grades/' : './dist/', import.meta.url));
const template = await readFile(new URL('./offline-worker.js', import.meta.url), 'utf8');
const files = [];
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.name !== 'sw.js') files.push(relative(dist, path).split(sep).join('/'));
  }
}
// Narration is deferred. Remove only generated copies from the build output.
for (const file of await readdir(join(dist,'audio'))) {
  if (/^ar\.[0-9a-f]{16}\.mp3$/.test(file)) await unlink(join(dist,'audio',file));
}
await collect(dist);
files.sort();
const version = createHash('sha256').update(template);
for (const file of files) version.update(file).update(await readFile(join(dist, file)));
await writeFile(join(dist, 'sw.js'), template
  .replace('__VERSION__', version.digest('hex').slice(0, 20))
  .replace('__FILES__', JSON.stringify(files)));

