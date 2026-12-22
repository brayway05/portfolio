import { createClient } from '@sanity/client';
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';

// Neither value is secret: the dataset is public and read without a token.
// useCdn is off so a rebuild triggered by publishing never picks up stale content.
const client = createClient({
  projectId: 'tuz56r95',
  dataset: 'production',
  apiVersion: '2025-02-19',
  useCdn: false,
  perspective: 'published',
});

const imageUrl = createImageUrlBuilder(client);

export interface SiteImage {
  key: string;
  /** Sized for display on the page. */
  src: string;
  /** Larger version for viewing on its own. */
  fullSrc: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  githubUrl: string | null;
  liveUrl: string | null;
  writeUp: string | null;
  images: SiteImage[];
}

export interface SiteContent {
  name: string;
  tagline: string | null;
  bio: string | null;
  profilePhoto: SiteImage | null;
  resumeUrl: string | null;
  socialLinks: { platform: string; url: string }[];
  projects: Project[];
  companies: { id: string; name: string }[];
  photos: { film: SiteImage[]; digital: SiteImage[] };
}

interface RawImage {
  key: string;
  alt: string | null;
  source: SanityImageSource;
  crop: { top: number; bottom: number; left: number; right: number } | null;
  dimensions: { width: number; height: number };
}

type RawContent = {
  settings:
    | (Pick<SiteContent, 'name' | 'tagline' | 'bio' | 'resumeUrl'> & {
        profilePhoto: RawImage | null;
        socialLinks: SiteContent['socialLinks'] | null;
      })
    | null;
  projects: (Omit<Project, 'images'> & { images: RawImage[] | null })[];
  companies: SiteContent['companies'];
  photos: (RawImage & { medium: 'film' | 'digital' })[];
};

const IMAGE_FIELDS = `"source": {asset, crop, hotspot}, crop, "dimensions": asset->metadata.dimensions{width, height}`;

const CONTENT_QUERY = `{
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{
    name,
    tagline,
    bio,
    "profilePhoto": select(defined(profilePhoto.asset) => profilePhoto{"key": asset._ref, alt, ${IMAGE_FIELDS}}),
    "resumeUrl": resume.asset->url,
    socialLinks[]{platform, url}
  },
  "projects": *[_type == "project"] | order(coalesce(order, 9999) asc, _createdAt desc){
    "id": _id,
    title,
    category,
    description,
    githubUrl,
    liveUrl,
    writeUp,
    "images": images[defined(asset)]{"key": _key, alt, ${IMAGE_FIELDS}}
  },
  "companies": *[_type == "company"] | order(coalesce(order, 9999) asc, _createdAt asc){"id": _id, name},
  "photos": *[_type == "photo" && defined(image.asset)] | order(coalesce(order, 9999) asc, _createdAt desc){
    "key": _id,
    alt,
    medium,
    ...image{${IMAGE_FIELDS}}
  }
}`;

function toImage(raw: RawImage, fallbackAlt: string, displayWidth: number): SiteImage {
  const url = (width: number) =>
    imageUrl.image(raw.source).width(width).fit('max').auto('format').url();
  const { width, height } = raw.dimensions;
  const crop = raw.crop ?? { top: 0, bottom: 0, left: 0, right: 0 };
  return {
    key: raw.key,
    src: url(displayWidth),
    fullSrc: url(2400),
    alt: raw.alt ?? fallbackAlt,
    width: Math.round(width * (1 - crop.left - crop.right)),
    height: Math.round(height * (1 - crop.top - crop.bottom)),
  };
}

/** Fetches everything the site shows. Runs at build time (static export). */
export async function getSiteContent(): Promise<SiteContent> {
  // Without no-store, Next.js keeps this response in its build cache for a year and rebuilds
  // would publish old content.
  const { settings, projects, companies, photos } = await client.fetch<RawContent>(
    CONTENT_QUERY,
    {},
    { cache: 'no-store' }
  );
  if (!settings) {
    // Fail the build rather than publish an empty site.
    throw new Error('Sanity returned no published Site Settings document');
  }
  const photosFor = (medium: 'film' | 'digital') =>
    photos.filter((photo) => photo.medium === medium).map((photo) => toImage(photo, 'Photo', 1000));
  return {
    ...settings,
    profilePhoto: settings.profilePhoto && toImage(settings.profilePhoto, settings.name, 1400),
    socialLinks: settings.socialLinks ?? [],
    projects: projects.map((project) => ({
      ...project,
      images: (project.images ?? []).map((image, index) =>
        toImage(image, `${project.title} - Image ${index + 1}`, 1000)
      ),
    })),
    companies,
    photos: { film: photosFor('film'), digital: photosFor('digital') },
  };
}
