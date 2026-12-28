import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('public');
const iconsDir = path.join(outDir, 'icons');
await mkdir(iconsDir, { recursive: true });

function iconSvg({ size, maskable }) {
  const pad = maskable ? size * 0.18 : size * 0.08;
  const inner = size - pad * 2;
  const cx = size / 2;
  const cy = size / 2 + inner * 0.04;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${maskable ? 0 : size * 0.22}" fill="#c45c26"/>
  <rect x="${pad}" y="${pad}" width="${inner}" height="${inner}" rx="${inner * 0.18}" fill="#f6f0e6"/>
  <ellipse cx="${cx}" cy="${cy + inner * 0.18}" rx="${inner * 0.28}" ry="${inner * 0.08}" fill="#e7d3bf"/>
  <path d="M ${cx - inner * 0.26} ${cy + inner * 0.02}
           C ${cx - inner * 0.26} ${cy - inner * 0.22}, ${cx + inner * 0.26} ${cy - inner * 0.22}, ${cx + inner * 0.26} ${cy + inner * 0.02}
           L ${cx + inner * 0.22} ${cy + inner * 0.2}
           C ${cx + inner * 0.22} ${cy + inner * 0.28}, ${cx - inner * 0.22} ${cy + inner * 0.28}, ${cx - inner * 0.22} ${cy + inner * 0.2}
           Z" fill="#c45c26"/>
  <rect x="${cx - inner * 0.3}" y="${cy - inner * 0.02}" width="${inner * 0.6}" height="${inner * 0.07}" rx="${inner * 0.03}" fill="#8c3d16"/>
  <path d="M ${cx + inner * 0.08} ${cy - inner * 0.28}
           C ${cx + inner * 0.18} ${cy - inner * 0.42}, ${cx + inner * 0.34} ${cy - inner * 0.34}, ${cx + inner * 0.28} ${cy - inner * 0.18}"
        fill="none" stroke="#5c7a5a" stroke-width="${inner * 0.045}" stroke-linecap="round"/>
  <circle cx="${cx - inner * 0.08}" cy="${cy - inner * 0.3}" r="${inner * 0.035}" fill="#5c7a5a"/>
  <circle cx="${cx + inner * 0.02}" cy="${cy - inner * 0.34}" r="${inner * 0.028}" fill="#7d9a78"/>
</svg>`;
}

async function writePng(svg, file, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
}

const svg = iconSvg({ size: 512, maskable: false });
await writeFile(path.join(outDir, 'favicon.svg'), iconSvg({ size: 64, maskable: false }));
await writePng(iconSvg({ size: 180, maskable: false }), path.join(outDir, 'apple-touch-icon.png'), 180);
await writePng(iconSvg({ size: 192, maskable: false }), path.join(iconsDir, 'icon-192.png'), 192);
await writePng(iconSvg({ size: 512, maskable: false }), path.join(iconsDir, 'icon-512.png'), 512);
await writePng(iconSvg({ size: 192, maskable: true }), path.join(iconsDir, 'icon-maskable-192.png'), 192);
await writePng(iconSvg({ size: 512, maskable: true }), path.join(iconsDir, 'icon-maskable-512.png'), 512);
console.log('Generated PWA icons');
