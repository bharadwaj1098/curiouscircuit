# Curious Circuit

An open notebook by Sai Arrabelly for **https://curiouscircuit.tech**. Astro 7, MDX, plain CSS, local fonts, and static HTML. No browser JavaScript, analytics, remote fonts, or external runtime services are required.

## Run locally

Dependencies are already installed in this checkout. For a fresh checkout, use `npm ci` with the supplied lockfile. Use Node 24 or another version satisfying `package.json`’s engine requirement.

```sh
npm run dev -- --background
npm run astro -- dev status
npm run astro -- dev logs
npm run astro -- dev stop
```

The development URL is printed by Astro (normally `http://localhost:4321`). Drafts appear here with a preview label.

```sh
npm run build
npm run check:build
npm run preview -- --background
npm run astro -- preview stop
```

The production output is `dist/`. Build checks inspect required pages, internal links and anchors, active navigation, shared kind pills, metadata, absence of executable browser scripts, TOC, rendered math, highlighted code, numbered figures, RSS, and footnote support. They also check text and pill color contrast and the social PNG dimensions. Preview serves the production output, so drafts are absent. For offline local checks, prefix Astro commands with `ASTRO_TELEMETRY_DISABLED=1` to disable telemetry for that process.

The routes are `/`, `/research/`, `/research/[slug]/`, `/about/`, `/rss.xml`, and a custom 404. All pages share a fixed sidebar at widths of 900px and up. The navigation becomes a wrapping horizontal top bar on smaller screens.

## Publish a post: one file

Create `src/content/posts/your-slug.mdx` (or `.md` without components):

```mdx
---
title: "The question you tested"
hook: "One sharp sentence about why the work matters."
date: 2026-12-01
kind: research
tags: [Interpretability, Alignment]
draft: true
---

Start with the question, the evidence, and the limits.

## The experiment

Write your post here. Use level-two headings for main sections.
```

The filename supplies `/research/your-slug/`. The template renders the title as the H1. `kind` is `research`, `case-study`, `position`, or `note`. The accepted values and pill styles live in `src/lib/kinds.ts`. `tags` is an array. Use an ISO publication date. Posts default to drafts.

When ready, set `draft: false`, update the date if needed, and run `npm run build && npm run check:build`. Commit the post and its assets, then push to `main` to publish. The workflow builds the article, Writing index, RSS feed, and sitemap together. Posts with at least five minutes of prose and three main sections receive a table of contents.

`getPosts()` in `src/lib/posts.ts` includes drafts in development and filters them out in production. The post routes, Writing index, RSS feed, and post assets use this helper. Keep draft files and their assets in your local authoring checkout until they are ready for the public repository. Pages receives the checked static build in `dist/`.

### Math, code, and footnotes

Use `$x^2$` for inline math and separate `$$` lines for display math:

```tex
$$
\mathrm{score} = \frac{QK^{\mathsf T}}{\sqrt{d}}
$$
```

Math renders at build time with KaTeX HTML and accessible MathML. Invalid math fails the build. This Astro version uses the native Sätteri processor, so its `features.math` option and the small KaTeX HAST visitor in `src/lib/markdown.mjs` replace the older remark/rehype configuration. The installed `remark-math` and `rehype-katex` packages are not needed by that native pipeline.

Use language-labeled fenced blocks such as `python`, `bash`, or `text`; Shiki provides both color themes. Tables scroll within the article on small screens. Standard footnotes work:

```md
A claim with a source.[^source]

[^source]: Source details and a link.
```

### Figures in MDX

The article template provides `Figure`. Put a post’s images and videos in `src/post-assets/your-slug/`. Its files are served under `/figures/your-slug/` when the post is visible. Use `public/` for site-wide assets such as the favicon, since Astro copies that directory into every build.

```mdx
<Figure
  number={1}
  src="/figures/your-slug/your-plot.svg"
  alt="Describe the plotted relationship and the important uncertainty."
  width={960}
  height={540}
  caption="What this figure supports, including the relevant limits."
/>
```

Number figures in order within each post. `number` and `caption` are required; image figures also require nonempty `alt`. Use a slot for inline SVG or other static content:

```mdx
<Figure number={2} caption="Explain the schematic here.">

  Your SVG or other static content.

</Figure>
```

Give inline SVG a `viewBox`, an accessible title, and unique IDs. `<Figure id="custom-id" ...>` overrides the default `figure-2` anchor. Reference it with `[Figure 2](#figure-2)`.

## Site identity

- `src/site.ts` holds the name, production URL, author, description, optional contact address, and shared navigation. Fill `email` to enable a contact link on About.
- `src/styles/global.css` holds the design tokens and responsive and print styles. Fonts are self-hosted from the installed Fontsource packages.
- `public/favicon.svg` is the orange wordmark square; `public/favicon.ico` is its fallback. `public/og.svg` is the editable source for `public/og.png`, a 1200×630 social image with the new two-tone wordmark. The shared layout emits Open Graph, Twitter, canonical, and RSS metadata; articles also emit JSON-LD.

To regenerate the social PNG and fallback favicon after editing the SVGs, use the installed `sharp` library (offline, with no new dependencies):

```sh
node scripts/generate-brand.mjs
```

## GitHub Pages

The Pages workflow builds the static site with Node 24, checks the output, and deploys `dist/` on each push to `main`. In repository settings, use **Pages → Source → GitHub Actions**. The default project URL is `https://bharadwaj1098.github.io/curiouscircuit/`. The build reads the configured Pages URL for the site path, canonical links, RSS, and the sitemap.

Use `npm run dev -- --background` to preview a draft. Use `npm run build && npm run check:build` to check what will go live. The latest deployment and build logs are available under **Actions → Publish Curious Circuit**.

## Design rationale

Inter sets the wordmark and body, Newsreader sets headlines, and IBM Plex Mono sets metadata. Article code, tables, and display math scroll inside the reading column, with keyboard focus on code and table regions. The fonts are self-hosted. RSS is the subscription channel.
