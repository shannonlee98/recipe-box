import { cp, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';

const sourceDir = path.resolve('recipes');
const targetDir = path.resolve('public/recipes');

await mkdir(targetDir, { recursive: true });
const files = (await readdir(sourceDir)).filter((file) => file.endsWith('.json'));
for (const file of files) {
  await cp(path.join(sourceDir, file), path.join(targetDir, file));
}
console.log(`Copied ${files.length} recipe JSON files to public/recipes`);
