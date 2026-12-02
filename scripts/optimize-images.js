import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC_DIR = 'images-src';
const OUT_DIR = 'src/assets/images';

const PRESETS = {
  hero: [480, 960, 1440],
  product: [280, 560],
  category: [360, 720],
  footer: [768, 1260],
};

const FORMATS = {
  avif: (img) => img.avif({ quality: 55 }),
  webp: (img) => img.webp({ quality: 78 }),
  jpg: (img) => img.jpeg({ quality: 80, mozjpeg: true, progressive: true }),
};

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

async function run() {
  await mkdir(OUT_DIR, { recursive: true });
  const files = (await readdir(SRC_DIR)).filter((file) => /\.(png|jpe?g)$/i.test(file));
  const totals = { source: 0, avif: 0, webp: 0, jpg: 0 };

  for (const file of files) {
    const input = path.join(SRC_DIR, file);
    const name = path.parse(file).name;
    const widths = PRESETS[name.split('-')[0]] ?? [400, 800];
    totals.source += (await stat(input)).size;

    for (const width of widths) {
      for (const [ext, encode] of Object.entries(FORMATS)) {
        const output = path.join(OUT_DIR, `${name}-${width}.${ext}`);
        const pipeline = sharp(input).resize({ width, withoutEnlargement: true });
        const info = await encode(pipeline).toFile(output);
        if (width === widths.at(-1)) totals[ext] += info.size;
      }
    }
    console.log(`${file} → ${widths.join(', ')} px (avif, webp, jpg)`);
  }

  console.table({
    Sources: kb(totals.source),
    JPEG: kb(totals.jpg),
    WebP: kb(totals.webp),
    AVIF: kb(totals.avif),
  });
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
