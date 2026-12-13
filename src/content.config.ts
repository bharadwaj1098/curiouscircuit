import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { postKinds } from './lib/kinds';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(1),
    hook: z.string().min(1),
    date: z.coerce.date(),
    kind: z.enum(postKinds),
    tags: z.array(z.string()),
    draft: z.boolean().default(true),
  }),
});

export const collections = { posts };
