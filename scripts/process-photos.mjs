// Usage: npm run photos
//
// Drop photos into public/photos/film or public/photos/digital, then run this.
// Originals are moved to photos-originals/ (gitignored) and a resized WebP with
// no metadata (GPS, camera info) is written to public/photos/ for the site.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_EDGE = 2000;
const QUALITY = 80;
const INPUT = /\.(jpe?g|png|tiff?|avif|gif|heic|heif)$/i;
const HEIC = /\.(heic|heif)$/i;

const stem = (file) => path.basename(file, path.extname(file));
const list = (dir, pattern) => fs.readdirSync(dir).filter((f) => !f.startsWith('.') && pattern.test(f));

async function convert(source, target) {
  let input = source;
  let tempDir;
  try {
    if (HEIC.test(source)) {
      // sharp's prebuilt binaries can't decode HEIC; macOS's sips can.
      tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'photos-'));
      input = path.join(tempDir, 'photo.jpg');
      execFileSync('sips', ['-s', 'format', 'jpeg', source, '--out', input], { stdio: 'ignore' });
    }
    // rotate() bakes in the EXIF orientation; sharp drops all metadata by default.
    const output = await sharp(input)
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer();
    fs.writeFileSync(target, output);
  } finally {
    if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

let failed = false;
for (const folder of ['film', 'digital']) {
  const publicDir = path.join(ROOT, 'public', 'photos', folder);
  const originalsDir = path.join(ROOT, 'photos-originals', folder);
  fs.mkdirSync(publicDir, { recursive: true });
  fs.mkdirSync(originalsDir, { recursive: true });

  for (const file of list(publicDir, INPUT)) {
    const clash = list(originalsDir, INPUT).find((f) => stem(f).toLowerCase() === stem(file).toLowerCase());
    if (clash) {
      console.error(`! ${folder}/${file}: an original named ${clash} already exists; rename one and rerun`);
      failed = true;
      continue;
    }
    fs.renameSync(path.join(publicDir, file), path.join(originalsDir, file));
  }

  let converted = 0;
  const originals = list(originalsDir, INPUT);
  for (const file of originals) {
    const target = path.join(publicDir, `${stem(file)}.webp`);
    if (fs.existsSync(target)) continue;
    try {
      await convert(path.join(originalsDir, file), target);
      converted += 1;
    } catch (error) {
      console.error(`! ${folder}/${file}: ${error.message}`);
      failed = true;
    }
  }
  console.log(`${folder}: ${converted} converted, ${originals.length - converted} already done or failed`);
}
process.exitCode = failed ? 1 : 0;
