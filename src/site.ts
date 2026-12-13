const siteUrl = new URL(process.env.SITE_URL || 'https://curiouscircuit.tech');
export const basePath = siteUrl.pathname.replace(/\/+$/, '');

export function sitePath(path: string): string {
  return `${basePath}${path}`;
}

export const site = {
  name: 'Curious Circuit',
  url: `${siteUrl.origin}${basePath}`,
  author: 'Sai Arrabelly',
  description: 'An open notebook by Sai Arrabelly.',
  language: 'en',
  image: sitePath('/og.png'),
  email: 'bharadwaj.reddy98@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bharadwaj1098/',
  googleScholar: 'https://scholar.google.com/citations?user=gYmyIKYAAAAJ&hl=en',
} as const;

/** One navigation registry for the desktop rail, mobile bar, and footer. */
export const navigation = [
  { href: sitePath('/'), label: 'Home' },
  { href: sitePath('/research/'), label: 'Writing' },
  { href: sitePath('/about/'), label: 'About' },
  { href: sitePath('/rss.xml'), label: 'RSS' },
] as const;
