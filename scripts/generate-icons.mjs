import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('public');
const iconsDir = path.join(outDir, 'icons');
const mascot = path.join(outDir, 'art', 'bunnies.png');
await mkdir(iconsDir, { recursive: true });

async function writeIcon(file, size, { maskable = false, radius = true } = {}) {
  const pad = Math.round(size * (maskable ? 0.16 : 0.08));
  const inner = size - pad * 2;
  const mascotBuf = await sharp(mascot)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const canvas = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 250, g: 243, b: 234, alpha: 1 },
    },
  });

  let composed = canvas.composite([{ input: mascotBuf, left: pad, top: pad }]);
  if (radius && !maskable) {
    const r = Math.round(size * 0.22);
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}" fill="#fff"/></svg>`,
    );
    composed = sharp(await composed.png().toBuffer()).composite([{ input: mask, blend: 'dest-in' }]);
  }
  await composed.png().toFile(file);
}

await writeIcon(path.join(outDir, 'favicon.png'), 64, { radius: true });
await writeIcon(path.join(outDir, 'apple-touch-icon.png'), 180, { radius: false });
await writeIcon(path.join(iconsDir, 'icon-192.png'), 192);
await writeIcon(path.join(iconsDir, 'icon-512.png'), 512);
await writeIcon(path.join(iconsDir, 'icon-maskable-192.png'), 192, { maskable: true, radius: false });
await writeIcon(path.join(iconsDir, 'icon-maskable-512.png'), 512, { maskable: true, radius: false });

const faviconSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#FAF3EA"/>
  <image href="art/bunnies.png" x="4" y="6" width="56" height="52" preserveAspectRatio="xMidYMid meet"/>
</svg>`;
const { writeFile } = await import('node:fs/promises');
await writeFile(path.join(outDir, 'favicon.svg'), faviconSvg);
console.log('Generated Bunny Bistro icons');
