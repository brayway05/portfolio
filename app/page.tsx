import HomePage from '@/components/home-page';
import { getSiteContent } from '@/lib/sanity';

// Required for the static export, because the content fetch opts out of caching.
export const dynamic = 'force-static';

export default async function Page() {
  return <HomePage content={await getSiteContent()} />;
}
