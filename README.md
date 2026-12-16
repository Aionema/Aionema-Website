# Aionema 恒宇

The Chinese and English website for [Aionema](https://aionema.chat/), an open-source AI chat companion for QQ and Telegram. The Chinese homepage lives at `/` and the English homepage at `/en/`.

## Local development

Use Node.js 24 as pinned in `.node-version`.

```sh
npm ci
npm run dev
```

`npm run check` checks the Astro components and TypeScript. `npm test` builds the site and checks language links, sitemap entries, social images, structured data and Alpha download destinations. Run `npm run preview` to serve the build locally.

## Cloudflare Workers Builds

Connect `Aionema/Aionema-Website` on `main` to the `aionema-website` Worker. Use the repository root, build with `npm run build` and deploy with `npx wrangler deploy`. The [Wrangler configuration](wrangler.jsonc) publishes the static files in `dist` and serves Astro's `404.html` for unknown paths.

To check the deployment locally without uploading, run `npm run build` followed by `npx wrangler deploy --dry-run`. See [Cloudflare's static site guide](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).

## Cloudflare Pages

Connect the `Aionema/Aionema-Website` repository and select the following settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Output directory | `dist` |
| Custom domain | `aionema.chat` |

The output is static. Cloudflare Pages serves `404.html` for unknown paths and applies the cache rules in `public/_headers`. The two localized pages share the production origin in `astro.config.mjs`. For deployment details see the [Pages build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [custom domains guide](https://developers.cloudflare.com/pages/configuration/custom-domains/).

## Content

- `src/components/Site.astro` assembles both pages. Each component keeps its Chinese and English strings together.
- During Alpha, both download actions link to the public [GitHub releases](https://github.com/Aionema/Aionema/releases) list. When public beta starts, update `src/product.ts`, the download copy, the metadata and the Alpha assertions in the site tests together.
- The chat previews are local scripted exchanges. The music uses Web Audio and starts on request. The artwork, icons and fonts load locally.
- The long-term memory section at `#memory` follows a lighthouse trip across four conversations. Both languages link directly to the memory handbook.
- Aster's five original illustrations are in `public/art`. The emblem is taken from the project's original brand SVG. The wordmark uses Cormorant Garamond, the signature uses Allura and the Chinese display font is a subset of Noto Serif SC. Extend the font subset when adding new Chinese display text.
- The site uses Host Grotesk, Tabler Icons, Simple Icons and the Taste Skill layout and motion assets. Font and icon license files are in `public/licenses`.
