// Prefix root-relative links inside rendered guide content with BASE_PATH (no-op when deploying at "/").
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');
if (!base) process.exit(0);

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (p.endsWith('.html')) yield p;
  }
}
let n = 0;
for await (const file of walk('dist')) {
  const html = await readFile(file, 'utf8');
  const out = html.replace(/href="\/(?!\/)([^"]*)"/g, (m, rest) => (('/' + rest).startsWith(base + '/') ? m : `href="${base}/${rest}"`));
  if (out !== html) { await writeFile(file, out); n++; }
}
console.log(`postbuild: prefixed links with ${base} in ${n} files`);
