import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { getPosts } from '../../lib/posts';

const contentTypes: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
};

export const getStaticPaths = (async () => {
  const files = await Promise.all((await getPosts()).map(async ({ id }) => {
    const directory = resolve('src/post-assets', id);
    const entries = await readdir(directory, { withFileTypes: true }).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });

    return entries.filter((entry) => entry.isFile()).map(({ name }) => ({
      params: { path: `${id}/${name}` },
      props: { filename: join(directory, name) },
    }));
  }));

  return files.flat();
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ filename: string }> = async ({ props }) => {
  const { filename } = props;
  const contentType = contentTypes[extname(filename).toLowerCase()] ?? 'application/octet-stream';
  return new Response(new Uint8Array(await readFile(filename)), { headers: { 'Content-Type': contentType } });
};
