// Imports the site's original content into Sanity. Safe to rerun: it creates missing
// documents and fills empty fields, but never overwrites anything edited in the Studio.
//
//   npx sanity exec scripts/import-content.ts --with-user-token
//   npx sanity exec scripts/import-content.ts -- --dry-run <folder>   (writes images locally only)
//
// The dataset is public, so the email and Facebook links are deliberately left out and all
// image metadata is stripped before upload. The resume is uploaded as is.
import fs from 'node:fs'
import path from 'node:path'
import {getCliClient} from 'sanity/cli'
import sharp from 'sharp'

const ROOT = path.resolve(process.cwd(), '..')
const dryRunIndex = process.argv.indexOf('--dry-run')
const DRY_RUN_DIR = dryRunIndex === -1 ? null : process.argv[dryRunIndex + 1]
if (dryRunIndex !== -1 && !DRY_RUN_DIR) throw new Error('--dry-run needs an output folder')

const client = getCliClient({apiVersion: '2025-02-19'}).withConfig({useCdn: false})

type ImageInput = {file: string; alt: string}
type ProjectInput = {
  title: string
  category: 'personal' | 'school' | 'internship'
  order: number
  description: string
  githubUrl?: string
  liveUrl?: string
  images?: ImageInput[]
  writeUpFile?: string
}

const IMG = 'assets/project_images'

const projects: ProjectInput[] = [
  {
    title: 'Hearth',
    category: 'personal',
    order: 1,
    description:
      'Private family photo albums: no public profiles and no strangers. Only the people you invite can see your photos. On iOS, screenshots and saving are blocked so family members cannot post photos to the public internet without permission or put children into AI tools without consent.',
    liveUrl: 'https://hearth.braydendev.com/',
    images: [{file: `${IMG}/hearth/account.png`, alt: 'Hearth account settings page'}],
  },
  {
    title: 'Home Lab (Raspberry Pi 5)',
    category: 'personal',
    order: 2,
    description:
      'Raspberry Pi 5 home server running Dockerized self-hosted services and smart home bridges, reachable remotely over Tailscale and WireGuard with no public port forwards. It also hosts my Frigate NVR and the Salon Inventory Agent backend.',
  },
  {
    title: 'Home Camera Dashboard 2.0 (Frigate NVR)',
    category: 'personal',
    order: 3,
    description:
      'Local Frigate NVR on a Raspberry Pi 5: Pi Zero CSI, two Thingino Wyze Cam v3s, a Ring camera and a Nanit Pro baby monitor, one go2rtc pull each, motion clips on a USB SSD, Tailscale HTTPS for remote view and two-way talk. Forked go2rtc so the Ring OAuth flow re-runs automatically instead of needing a manual re-login every month.',
    writeUpFile: 'public/projects/home-camera-dashboard-2.md',
  },
  {
    title: 'Salon Inventory Agent',
    category: 'personal',
    order: 4,
    description:
      'Mastra-powered AI assistant for salon hair color inventory: natural-language stock updates, PostgreSQL-backed data, Open WebUI chat, hybrid Raspberry Pi and AWS deployment over WireGuard.',
    images: [
      {file: `${IMG}/salon-inventory/chat.png`, alt: 'Chat with the salon inventory agent listing hair colors in stock'},
    ],
    writeUpFile: 'public/projects/salon-inventory.md',
  },
  {
    title: 'KitchenFront (Startup MVP)',
    category: 'personal',
    order: 5,
    description:
      'Marketplace MVP for home-run kitchens: consumers discover vendors on a map and place orders; sellers manage menus, orders, and analytics. Next.js + Supabase Auth with consumer/seller roles.',
    images: [
      {file: `${IMG}/kitchenfront/discover.png`, alt: 'KitchenFront discover page with search and featured vendors'},
    ],
    writeUpFile: 'public/projects/kitchenfront.md',
  },
  {
    title: 'Home Camera Dashboard',
    category: 'personal',
    order: 6,
    description:
      'Private camera dashboard with LiveKit WHIP streaming from a Pi Zero + Pi 5 bridge, plus YOLO11n cat detection on a gaming PC GPU that saves snapshots to Supabase. Full home LAN architecture.',
    writeUpFile: 'public/projects/home-camera-dashboard.md',
  },
  {
    title: 'ML Ops Spot Parking Final Project',
    category: 'school',
    order: 1,
    description: 'AWS ML Ops final project moving an a small-scale video inference system to AWS',
    images: [
      {file: `${IMG}/spot-parking-architecture.png`, alt: 'AWS architecture diagram for the Spot Parking inference system'},
    ],
  },
  {
    title: 'End-to-End ML Pipeline',
    category: 'school',
    order: 2,
    description:
      'AWS ML Ops midterm project using AWS Glue, S3, and Sagemaker for the EDA, feature engineering, model training, selection, and deployment, and API Gateway for the public endpoint.',
    images: [
      {file: `${IMG}/e2e_ml_pipeline/architecture.png`, alt: 'AWS architecture diagram of the machine learning pipeline'},
    ],
  },
  {
    title: 'Credit Card Fraud detection model',
    category: 'school',
    order: 3,
    description:
      'Machine Learning group final project using Kaggle dataset to predict credit card fraud. Used SMOTE, PCA, and XGBoost to achieve 99% accuracy.',
    githubUrl: 'https://github.com/brayway05/fraud-detection',
    images: [
      {file: `${IMG}/cc_fraud/roc.png`, alt: 'ROC curve for the isolation forest model'},
      {file: `${IMG}/cc_fraud/confusion_matrix.png`, alt: 'Confusion matrix for the fraud detection model'},
      {file: `${IMG}/cc_fraud/table.png`, alt: 'Table comparing accuracy, precision, F1, recall and AUC by model'},
    ],
  },
  {
    title: 'Deep Learning Final Project',
    category: 'school',
    order: 4,
    description: 'Language classification using deep learning techniques',
    githubUrl: 'https://github.com/brayway05/language-classification',
    images: [
      {file: `${IMG}/lang_detect/AST.png`, alt: 'Audio spectrogram transformer architecture diagram'},
      {file: `${IMG}/lang_detect/metrics.png`, alt: 'Table of train and test accuracy and loss by model'},
      {file: `${IMG}/lang_detect/plots.png`, alt: 'CNN mel spectrogram training plots, confusion matrix and ROC curve'},
    ],
  },
  {
    title: 'Category Pricing Tool @ Pattern',
    category: 'internship',
    order: 1,
    description:
      'Data warehouse analysis on US Amazon category price trends. Streamlit app to automate data query, run category pricing algorithm and download data for marketing team analysis and visualization.',
    images: [
      {file: `${IMG}/cat_pricing/pricing_1.png`, alt: 'Category pricing app with category, year and file title inputs'},
      {file: `${IMG}/cat_pricing/pricing_2.png`, alt: 'Line chart of brand and consumer price changes over a year'},
    ],
  },
]

const companies = ['Pattern', 'Bricks and Minifigs Franchising', 'Missionary Training Center']

const photos: Record<'film' | 'digital', [file: string, alt: string][]> = {
  film: [
    ['IMG_7579', 'Hillside old city skyline with a cathedral spire and a square fortress'],
    ['IMG_7580', 'Garden walkway under a rusted metal arbor covered in climbing vines'],
    ['IMG_7582', 'Vine-covered arches in a sunlit garden beside a stone building'],
    ['IMG_7583', 'Gothic cathedral spires against a cloudy sky'],
    ['IMG_7587', 'Vaulted stone church interior with a chandelier and a bright window'],
    ['IMG_7590', 'Narrow old town street hung with red banners in warm light'],
    ['IMG_7597', 'Out-of-focus chapel interior with a red altarpiece and a glowing chandelier'],
  ],
  digital: [
    ['DSC_0005', 'Red tractor at the edge of a green field in evening light'],
    ['DSC_0009', 'Golden altarpiece and a statue seen through black iron bars'],
    ['DSC_0024', 'Close-up of purple wildflowers in a green meadow'],
    ['DSC_0025', 'Tall meadow grass and blurred purple flowers with mountains behind'],
    ['DSC_0026', 'River curving past trees toward an old stone bridge'],
    ['DSC_0030', 'Orange apartment buildings with an ivy-covered facade'],
    ['DSC_0031', 'Cobblestone alley between an orange building and an ivy-covered wall'],
    ['DSC_0033', 'Person standing in a cobblestone alley beside an orange building'],
    ['DSC_0042', 'Sagrada Família towers and a construction crane against a blue sky'],
    ['DSC_0057', 'Rows of red and white striped arches above visitors in a columned hall'],
    ['DSC_0064', 'Carved wooden door and patterned marble facade of a cathedral'],
    ['DSC_0074', 'Red and white striped arches beneath an ornate golden vaulted ceiling'],
    ['DSC_0082', 'Green, pink and white marble wall with a row of carved shields'],
    ['DSC_0094', 'Ponte Vecchio and riverside buildings reflected in the river'],
    ['DSC_0103', 'Country road leading through tall green trees'],
    ['DSC_0106', 'Red tractor in a wide green field under bright clouds'],
    ['DSC_0116', 'Tall palm tree in a white courtyard with wooden shutters'],
    ['DSC_0118', 'Courtyard with a palm tree, climbing vines and arched walkways'],
    ['DSC_0121', 'White wildflowers across a meadow under large clouds'],
    ['DSC_0142', 'Blue mountain lake beneath snow-streaked peaks'],
    ['DSC_0149', 'Person with a backpack on a garden path between tall hedges'],
    ['DSC_0150', 'Round turquoise fountain pool surrounded by trees'],
    ['DSC_0193', 'Tall stained glass windows inside a dark Gothic chapel'],
    ['DSC_0195', 'Close-up of red and blue stained glass panels'],
    ['DSC_0221', 'Waterfall pouring over layered rock into a pool with driftwood'],
    ['DSC_0243', 'River winding through a forested valley below a mountain range'],
    ['DSC_0268', 'Low clouds over rocky mountains and evergreen forest'],
    ['DSC_0269', 'Hillside densely covered in evergreen trees'],
    ['DSC_0278', 'Rural road with a red vehicle beside tall evergreens and low clouds'],
    ['DSC_0284', 'Mist drifting over an evergreen hillside'],
    ['DSC_0288', 'Bright yellow field below a forested hill and low clouds'],
    ['DSC_0294', 'Long straight road running toward misty hills past a yellow field'],
    ['IMG_1344', 'Sagrada Família interior with tree-like columns and glowing stained glass'],
    ['IMG_1434', 'Carved plaster arches and calligraphy above geometric mosaic tile'],
    ['IMG_1617', 'Notre-Dame cathedral on a rainy day with people holding umbrellas'],
    ['IMG_1634', 'Formal garden with swirling lawns and rows of potted trees'],
  ],
}

// Screenshot areas that show contact details, painted over before upload.
const REDACTIONS: Record<string, {left: number; top: number; width: number; height: number}> = {
  [`${IMG}/hearth/account.png`]: {left: 1060, top: 795, width: 400, height: 75},
}

async function cleanImage(file: string): Promise<Buffer> {
  const source = path.join(ROOT, file)
  // Photos in public/photos were already resized and stripped by `npm run photos`.
  if (file.startsWith('public/photos/')) {
    const meta = await sharp(source).metadata()
    if (meta.exif || meta.xmp || meta.iptc) throw new Error(`${file} still contains metadata`)
    return fs.readFileSync(source)
  }
  // sharp drops all metadata by default; rotate() first bakes in the EXIF orientation.
  let image = sharp(source).rotate()
  const area = REDACTIONS[file]
  if (area) {
    const {data} = await sharp(source)
      .extract({left: area.left + area.width, top: area.top, width: 1, height: 1})
      .removeAlpha()
      .raw()
      .toBuffer({resolveWithObject: true})
    const [r, g, b] = data
    const cover = {width: area.width, height: area.height, channels: 3 as const, background: {r, g, b}}
    image = image.composite([{input: {create: cover}, left: area.left, top: area.top}])
  }
  return /\.jpe?g$/i.test(file)
    ? image.resize({width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true}).jpeg({quality: 88}).toBuffer()
    : image.png().toBuffer()
}

async function uploadImage({file, alt}: ImageInput, key?: string) {
  const body = await cleanImage(file)
  if (DRY_RUN_DIR) {
    fs.writeFileSync(path.join(DRY_RUN_DIR, file.replaceAll('/', '__')), body)
    return null
  }
  // Sanity deduplicates by content hash, so reruns reuse the same asset.
  const asset = await client.assets.upload('image', body, {filename: path.basename(file)})
  return {
    ...(key ? {_key: key} : {}),
    _type: 'image' as const,
    alt,
    asset: {_type: 'reference' as const, _ref: asset._id},
  }
}

async function uploadResume() {
  if (DRY_RUN_DIR) return null
  const body = fs.readFileSync(path.join(ROOT, 'public/files/resume.pdf'))
  const asset = await client.assets.upload('file', body, {
    filename: 'resume.pdf',
    contentType: 'application/pdf',
  })
  return {_type: 'file' as const, asset: {_type: 'reference' as const, _ref: asset._id}}
}

/** Runs tasks a few at a time to stay well under API rate limits. */
async function inBatches<T>(items: T[], run: (item: T) => Promise<void>, size = 6) {
  const queue = [...items]
  await Promise.all(
    Array.from({length: size}, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await run(item)
    }),
  )
}

/** Creates the document, or fills only its empty fields if one already matches. */
async function createOrFill(id: string | null, doc: {_type: string; _id?: string} & Record<string, unknown>) {
  if (DRY_RUN_DIR) return
  if (!id) {
    await client.create(doc)
    return
  }
  const {_type, _id, ...fields} = doc
  await client.patch(id).setIfMissing(fields).commit()
}

const defined = (value: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined))

async function run() {
  const settingsId = 'siteSettings'
  const settings = await client.fetch<{links: string[] | null} | null>(
    `*[_id == $id][0]{"links": socialLinks[].platform}`,
    {id: settingsId},
  )
  const profilePhoto = await uploadImage({file: 'assets/profile_pic.jpeg', alt: 'Brayden Christensen'})
  await createOrFill(settings ? settingsId : null, {
    _id: settingsId,
    _type: 'siteSettings',
    name: 'Brayden Christensen',
    tagline: 'Software Engineer | AI Engineer',
    bio: "I love building things and having real-world impact. Some of the topics that I'm most interested in are networking, machine learning, and computer vision. Here are some of my personal projects!",
    profilePhoto,
    resume: await uploadResume(),
    socialLinks: [],
  })
  const links = [
    {platform: 'github', url: 'https://github.com/brayway05'},
    {platform: 'linkedin', url: 'https://www.linkedin.com/in/brayden-w-christensen/'},
    {platform: 'youtube', url: 'https://www.youtube.com/@nedyarbdrums'},
  ]
    .filter(({platform}) => !settings?.links?.includes(platform))
    .map((link) => ({_key: link.platform, _type: 'socialLink', ...link}))
  if (links.length > 0 && !DRY_RUN_DIR) await client.patch(settingsId).append('socialLinks', links).commit()

  await inBatches(projects, async ({images = [], writeUpFile, ...fields}) => {
    const id = await client.fetch<string | null>(`*[_type == "project" && title == $title][0]._id`, {
      title: fields.title,
    })
    const uploaded = await Promise.all(images.map((image, i) => uploadImage(image, `image-${i + 1}`)))
    const writeUp = writeUpFile && fs.readFileSync(path.join(ROOT, writeUpFile), 'utf8')
    await createOrFill(id, {
      _type: 'project',
      ...defined({...fields, writeUp, images: uploaded.length > 0 ? uploaded : undefined}),
    })
  })

  await inBatches(companies.map((name, i) => ({name, order: i + 1})), async (company) => {
    const id = await client.fetch<string | null>(`*[_type == "company" && name == $name][0]._id`, {
      name: company.name,
    })
    await createOrFill(id, {_type: 'company', ...company})
  })

  const allPhotos = (['film', 'digital'] as const).flatMap((medium) => {
    const listed = photos[medium].map(([file]) => `${file}.webp`)
    const unlisted = fs
      .readdirSync(path.join(ROOT, 'public/photos', medium))
      .filter((file) => file.endsWith('.webp') && !listed.includes(file))
    if (unlisted.length > 0) throw new Error(`Add alt text for ${medium}: ${unlisted.join(', ')}`)
    return photos[medium].map(([file, alt], i) => ({medium, alt, order: i + 1, file: `${file}.webp`}))
  })
  await inBatches(allPhotos, async ({file, alt, medium, order}) => {
    const image = await uploadImage({file: `public/photos/${medium}/${file}`, alt})
    const id = await client.fetch<string | null>(
      `*[_type == "photo" && medium == $medium && image.asset->originalFilename == $file][0]._id`,
      {medium, file},
    )
    // The photo document has its own alt field, so it isn't repeated on the image.
    await createOrFill(id, {
      _type: 'photo',
      alt,
      medium,
      order,
      image: image && {_type: 'image', asset: image.asset},
    })
  })

  console.log(
    `${DRY_RUN_DIR ? 'Dry run' : 'Imported'}: ${projects.length} projects, ${companies.length} companies, ${allPhotos.length} photos`,
  )
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
