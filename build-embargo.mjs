import {cpSync, mkdirSync, readdirSync} from 'node:fs';
import {join, relative, resolve, sep} from 'node:path';

const root = process.cwd();
const output = resolve(root, 'vercel-static');
const skipRoot = new Set(['.git', '.vercel', 'vercel-static', 'vercel.json', 'build-embargo.mjs', 'node_modules']);
const embargo = new Set([
  'assets/video-review/national-v9.mp4',
  'assets/video-review/national-v9.jpg',
  'assets/video-review/national-v9-400.webp',
  'assets/video-review/national-v9-800.webp',
  'assets/video-review/kahnec-studio-showreel.mp4',
  'assets/video-review/kahnec-studio-showreel-400.webp',
  'assets/video-review/kahnec-studio-showreel-800.webp',
]);

mkdirSync(output);
for (const entry of readdirSync(root)) {
  if (skipRoot.has(entry)) continue;
  const source = join(root, entry);
  cpSync(source, join(output, entry), {
    recursive: true,
    filter: (path) => !embargo.has(relative(root, path).split(sep).join('/')),
  });
}
