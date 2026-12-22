'use client';

import * as React from 'react';
import Link from 'next/link';
import { Camera, Film, Youtube } from 'lucide-react';
import { TreasureMapBackground } from '@/components/treasure-map-background';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface Photo {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface PhotoCollections {
  film: Photo[];
  digital: Photo[];
}

const YOUTUBE_URL = 'https://www.youtube.com/@nedyarbdrums';

function PhotoGrid({
  photos,
  emptyLabel,
  onSelect,
}: {
  photos: Photo[];
  emptyLabel: string;
  onSelect: (photo: Photo) => void;
}) {
  if (photos.length === 0) {
    return <p className="py-16 text-center text-lg text-muted-foreground">{emptyLabel}</p>;
  }
  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
      {photos.map((photo) => (
        <button
          key={photo.src}
          type="button"
          onClick={() => onSelect(photo)}
          className="mb-4 block w-full overflow-hidden rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {/* Plain <img> keeps each photo's natural aspect ratio in the masonry grid. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
            className="h-auto w-full transition-transform duration-300 hover:scale-105"
          />
        </button>
      ))}
    </div>
  );
}

export function PhotographySection({ photos }: { photos: PhotoCollections }) {
  const [selected, setSelected] = React.useState<Photo | null>(null);

  return (
    <section id="photography" className="dark relative overflow-hidden bg-black text-foreground">
      <TreasureMapBackground />
      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-32 pt-20 md:px-6 lg:px-8">
        <div className="relative mb-12 text-center">
          <h2 className="mb-4 text-4xl font-bold">Photography &amp; Videography</h2>
          <p className="text-lg text-muted-foreground">
            Some of my favorite shots on film and digital.
          </p>
          <Link
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-3 text-left font-medium underline-offset-4 hover:underline lg:absolute lg:right-0 lg:top-0 lg:mt-0 lg:max-w-[210px]"
          >
            <Youtube className="h-10 w-10 shrink-0 text-red-600" aria-hidden="true" />
            See my Drumming YouTube channel!
          </Link>
        </div>

        <Tabs defaultValue="film" className="w-full">
          <div className="mb-8 flex justify-center">
            <TabsList>
              <TabsTrigger value="film" className="gap-2">
                <Film className="h-4 w-4" />
                Film
              </TabsTrigger>
              <TabsTrigger value="digital" className="gap-2">
                <Camera className="h-4 w-4" />
                Digital
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="film">
            <PhotoGrid
              photos={photos.film}
              emptyLabel="Film photos coming soon."
              onSelect={setSelected}
            />
          </TabsContent>
          <TabsContent value="digital">
            <PhotoGrid
              photos={photos.digital}
              emptyLabel="Digital photos coming soon."
              onSelect={setSelected}
            />
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-5xl border-none bg-transparent p-0 shadow-none">
          <DialogTitle className="sr-only">{selected?.alt ?? 'Photo'}</DialogTitle>
          {selected && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={selected.src}
              alt={selected.alt}
              className="max-h-[85vh] w-full rounded-lg object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
