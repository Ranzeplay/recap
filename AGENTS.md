<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project

- This is Ranzeplay's yearly retrospective site, built with Next.js App Router,
  React, TypeScript, MDX, and Tailwind CSS. Node.js 22.18 or newer and pnpm are
  required; the package manager version is specified in `package.json`.
- The site uses `output: "export"` and trailing slashes. Routes and data must
  work during static generation; do not assume a production Next.js server.
- The interface supports `zh-cn` and `en-us`, with `zh-cn` as the default.
  Locale configuration and dictionaries live in `lib/i18n/`.
- Articles and yearly assets live in `content/[year]/`; `meta.json` holds
  collection metadata, article order, and optional timeline and music data.
  Article routes and static parameters are derived from this content.

## Development and checks

- Use `pnpm dev` and `pnpm build`: `utils/run.mjs` prepares responsive images
  before Next loads its configuration and writes Bing verification after a
  successful production export. `pnpm build --webpack` selects webpack if needed.
- Run `pnpm test` for the Node tests, `pnpm lint` for Biome, and
  `pnpm exec tsc --noEmit --incremental false` for a separate type check. Choose
  checks appropriate to the change. `pnpm format` formats the entire project;
  target individual files when a narrower change is intended.
- Generated `public/_responsive/`, `public/og/`, `.next/`, and `out/` are ignored.
  Old `public/og/` files may be left over from an earlier generator and are
  copied into exports if present. Current social cards are generated at
  `/social/` by `app/social/[...card]/`; `utils/social-metadata.ts` supplies
  their Open Graph and Twitter metadata paths.
- Builds can fetch Google fonts, link metadata and favicons, and optional theme
  song metadata. Link previews and theme songs fall back gracefully on lookup
  failures. Social card font generation requires the font fetch to succeed.

## Content and presentation

- MDX components are registered in `mdx-components.tsx`; remark and rehype
  plugins are configured in `next.config.ts`. Standalone external Markdown links
  can become preview cards, while inline external links can show a title and
  favicon tooltip. Image syntax remains an image. Preserve ordinary-link
  fallbacks when metadata is unavailable.
- Responsive image generation, orientation, and MDX dimensions are coordinated
  by `utils/generate-responsive-images.ts`, `utils/responsive-images.ts`, and
  `utils/rehype-image-dimensions.ts`. The manifest and plugin fingerprint in
  `next.config.ts` invalidate cached MDX transforms when image inputs change.
- Follow the existing light and dark styling and responsive typography. Article
  paragraphs have an inherited text indent; account for it in nested UI. The
  font readiness gate and `font-display: block` deliberately prevent font swaps;
  preserve that behavior unless the task explicitly changes it.
- Do not modify `README.md` unless the user explicitly asks for it.
