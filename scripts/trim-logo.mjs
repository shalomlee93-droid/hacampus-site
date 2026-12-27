import sharp from 'sharp';
const [,, src, out] = process.argv;
const i = await sharp(src).flatten({ background: '#fff' }).trim({ threshold: 12 }).extend({ top: 6, bottom: 6, left: 6, right: 6, background: '#fff' });
await i.png().toFile(out); console.log('ok', out, await sharp(out).metadata().then(m => m.width + 'x' + m.height));
