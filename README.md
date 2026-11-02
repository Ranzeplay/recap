This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Design and typography

Shared colors and base styles live in `app/globals.css`; typography roles and
component styles live in CSS modules. `app/fonts.ts` loads self-hosted Noto Sans
and Noto Serif for Chinese and Japanese, plus JetBrains Mono, through
`next/font/google`. Chinese leads the default stack (including Latin glyphs);
Japanese passages select the Japanese families first. CJK subsets load on demand.
Reading text uses a serif face and generous line spacing;
navigation and metadata use sans serif. Mark Japanese passages with `lang="ja"`
and English passages with `lang="en"` in MDX for language-aware font selection
and punctuation wrapping. The interface currently supports Chinese and English.

## Article order

Each `content/[year]/meta.json` accepts an `order` array of article slugs:

```json
{ "title": "2025", "order": ["academic", "practice", "travel"] }
```

Both the year page and collection archive use this order. Unlisted articles
appear afterward alphabetically by slug; stale slugs are ignored. Nested slugs
use paths such as `chapter/part`.

### Image loading

Local Markdown images get their intrinsic width and height automatically during
the MDX build, including EXIF orientation. `/assets/[year]/...` maps to
`content/[year]/assets/`, other root-relative images map to `public/`, and relative
paths resolve from the article file. Missing or unreadable images produce a build
warning and retain the normal browser image fallback.

The image component reserves responsive space and shows a reduced-motion-aware
skeleton until loading completes. Cached images and load failures also clear the
skeleton. Only successfully loaded images can open the fullscreen viewer; press
Escape, use the close button, or click the backdrop to exit. Captions and wheel
zoom remain available.

Remote images are not fetched during builds. Supply `width` and `height` on an
MDX `<img>` to reserve accurate space for those images.

Run the image metadata tests with `pnpm test`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
