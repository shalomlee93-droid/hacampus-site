import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const root = process.argv[2];
const svg = readFileSync(`${root}/public/favicon.svg`);
for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]])
  await sharp(svg, { density: 400 }).resize(size, size).png().toFile(`${root}/public/${name}`);
// OG image 1200x630: brand photo with dark teal gradient and the logo
const photo = await sharp(`${root}/src/assets/photo/library-student.webp`).resize(1200, 630, { fit: 'cover', position: 'attention' }).toBuffer();
const overlay = Buffer.from(`<svg width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a2f2f" stop-opacity=".92"/><stop offset=".55" stop-color="#0a2f2f" stop-opacity=".55"/><stop offset="1" stop-color="#0a2f2f" stop-opacity=".2"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><rect x="0" y="600" width="1200" height="30" fill="#e86828"/></svg>`);
const logo = await sharp(`${root}/src/assets/brand/logo-white.png`).resize({ width: 420 }).toBuffer();
await sharp(photo).composite([{ input: overlay }, { input: logo, left: 720, top: 70 }]).jpeg({ quality: 86 }).toFile(`${root}/public/og.jpg`);
// brand logo copy for schema.org
await sharp(`${root}/src/assets/brand/logo-dark.png`).png().toFile(`${root}/public/brand-logo.png`);
console.log('icons ok');
