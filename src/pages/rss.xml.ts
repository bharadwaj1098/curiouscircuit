import rss from '@astrojs/rss';
import { getPosts, postPath } from '../lib/posts';
import { site } from '../site';

export async function GET() {
  const posts = await getPosts();
  return rss({
    title: site.name,
    description: site.description,
    site: site.url,
    customData: `<language>${site.language}</language>`,
    items: posts.map((post) => ({
      title: post.data.title, description: post.data.hook,
      pubDate: post.data.date, link: postPath(post), categories: post.data.tags,
    })),
  });
}
