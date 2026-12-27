// Normalise partner logos into src/assets/partners/<key>.png (max 320px tall, transparent/white kept).
import sharp from 'sharp';
const [,, out, ...pairs] = process.argv;
for (const pair of pairs) {
  const [key, src] = pair.split('=');
  try {
    const img = sharp(src, { density: 300 });
    const m = await img.metadata();
    await img.resize({ height: 160, width: 600, fit: 'inside', withoutEnlargement: m.height > 200 }).png().toFile(`${out}/${key}.png`);
    console.log('ok', key, m.width + 'x' + m.height);
  } catch (e) { console.log('FAIL', key, e.message); }
}
