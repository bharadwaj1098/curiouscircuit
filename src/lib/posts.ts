import { getCollection, type CollectionEntry } from 'astro:content';
import { sitePath } from '../site';

export type Post = CollectionEntry<'posts'>;

/** The only publication policy. Routes, index and RSS all use this helper.
 * The production sitemap includes only the routes generated from these posts.
 */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('posts'))
    .filter((post) => import.meta.env.DEV || !post.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export function postPath(post: Post | string): string {
  const slug = typeof post === 'string' ? post : post.id;
  return sitePath(`/research/${slug.split('/').map(encodeURIComponent).join('/')}/`);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(date);
}

export function readingTime(body = ''): number {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[[^\]]*\]\([^)]*\)/g, (link) => link.slice(1, link.indexOf(']')))
    .replace(/[#*_`~]/g, ' ');
  // An estimate of prose reading time; readers may spend longer with the code.
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 220));
}
