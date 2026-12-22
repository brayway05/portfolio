import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import HomePage from '@/components/home-page';
import type { Photo, PhotoCollections } from '@/components/photography-section';

// Runs at build time (static export). Only the WebPs written by `npm run photos`
// are listed, so unprocessed originals never appear on the site.
async function readPhotos(folder: 'film' | 'digital'): Promise<Photo[]> {
  const dir = path.join(process.cwd(), 'public', 'photos', folder);
  if (!fs.existsSync(dir)) {
    return [];
  }
  const files = fs
    .readdirSync(dir)
    .filter((file) => path.extname(file) === '.webp')
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return Promise.all(
    files.map(async (file) => {
      // Dimensions let the browser reserve space before each photo loads.
      const { width, height } = await sharp(path.join(dir, file)).metadata();
      return {
        src: `/photos/${folder}/${encodeURIComponent(file)}`,
        alt: path
          .basename(file, path.extname(file))
          .replace(/[-_]+/g, ' ')
          .trim(),
        width,
        height,
      };
    })
  );
}

export default async function Page() {
  const photos: PhotoCollections = {
    film: await readPhotos('film'),
    digital: await readPhotos('digital'),
  };
  return <HomePage photos={photos} />;
}
