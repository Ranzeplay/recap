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

## Analytics

Set `NEXT_PUBLIC_GA_ID` to a Google Analytics 4 measurement ID (for example,
`G-XXXXXXXXXX`) in `.env.local` or the build environment. The ID is public and
is embedded at build time in the static export. Leave it unset to disable the
integration. Enable Enhanced Measurement and its browser-history page-change
option in GA4 to track client-side page views.

Custom events are `image_view`, `theme_song_play`, `theme_song_complete`,
`theme_change` (with `theme`), and `language_change` (with `language`).
Additional events are `article_progress` (25, 50, 75, and 100 percent of the
article reached once per visit), `content_navigation` (with source and content
slug), `toc_select` (with section ID), and `theme_song_error`. Progress is
measured when scrolling and indicates content reached, not proof it was read.

## Bing Webmaster Tools

Set `BING_SITE_AUTH_TOKEN` to the verification token provided by Bing
Webmaster Tools in `.env.local` or the build environment. `pnpm build` then
generates `out/BingSiteAuth.xml` for the static export. Leave the variable
unset to omit the verification file.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Design and typography

Shared colors and base styles live in `app/globals.css`; typography roles and
component styles live in CSS modules. `app/fonts.ts` centralizes self-hosted Noto
Sans/Serif SC and Latin font definitions through `next/font/google`. CJK subsets
load on demand. A non-text skeleton appears while fonts load; actual content is
kept hidden until font readiness to avoid whole-font and individual-glyph swaps.
This deliberately retains `font-display: block`; Lighthouse's swap recommendation
conflicts with this site's no-swap requirement. Do not replace the fonts with
system fonts or remove the readiness gate solely to improve the score.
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

### Theme song

Each year's `meta.json` can optionally include `themeSong`. Leave it `null` or
omit it to hide the player. A NetEase song ID (as a string) is enough to enable
it on that year's articles:

```json
{
  "themeSong": {
    "neteaseId": "123456789"
  }
}
```

Title, artist, and album cover are fetched from NetEase during `next build`,
not in the reader's browser. Responses use Next's fetch cache. Optional `title`,
`artist`, and `coverUrl` override fetched values. Lookups time out after eight
seconds; failures warn and use manual metadata, or hide the player if title and
artist cannot be resolved. Rebuild to update the exported player metadata.

Optional `audioUrl` overrides the NetEase external-audio
endpoint; use a root-relative local file or an HTTPS audio URL you have permission
to publish. Without a NetEase ID, supply `title` and `artist` yourself.
NetEase may restrict external playback by track or region; the player
keeps a link to the original song. No API credentials or iframe are required.
Playback starts only on click, with no audio preload. The independent player
appears below the desktop TOC and above the article body on mobile. Playback stops
when leaving the article; it is not a site-wide background player.

### Virtual article anchors

Prefix a Markdown heading marker with `^` to add an addressable heading without
showing it in the article body. It appears in the article outline, and its
generated ID can be used as a timeline event's `fragment`:

```mdx
^# Summer trip
```

Use `^##` through `^######` to choose a deeper outline level. The existing
`VirtualAnchor` MDX component is also supported when an explicit ID is needed.

### Footnotes and tooltips

Use GFM footnotes for longer notes that belong at the end of an article:

```mdx
A sentence with a note.[^note]

[^note]: The note text appears in the footnotes section.
```

Use `Tooltip` for a short inline explanation. The label can receive keyboard
focus to reveal the same tooltip available on hover:

```mdx
<Tooltip content="A short explanation">technical term</Tooltip>
```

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

`pnpm build` and `pnpm dev` prepare content-addressed WebP variants (quality 82) at
384, 640, 848, 896, 1280, and 1920 pixels (without enlarging smaller sources).
PNG sources use lossless WebP encoding to retain sharp text and graphics; resizing
still applies. Animated and vector images retain their original delivery.
MDX emits `srcSet` and `sizes` for local raster images. The leading image loads
eagerly; subsequent images lazy-load. Fullscreen viewing still uses
the untouched original. Generated files in `public/_responsive/` are ignored by
Git, cached between builds, and included in the static export. Rerun the image
preparation script after adding images during a running development session.
An image manifest and plugin fingerprint invalidate cached MDX transformations
when source images or image-processing code change. Use the package scripts so
image preparation runs before Next reads its configuration.

Next.js generates Open Graph and Twitter preview cards for each locale,
collection, year, and MDX article using its title and optional description.
Both platforms use the same 1200 × 630 PNG image. Customize the card artwork
and typography in `utils/social-card-image.tsx`; titles and descriptions come
from the content frontmatter and collection metadata. Card generation fetches
glyphs from Google Fonts at build time, using the same Noto Sans SC family as
`next/font` on the site.

Image preparation processes up to four source images concurrently, capped by
available CPU parallelism. Each source's variants are encoded sequentially to
limit memory use. The manifest is published only after all images succeed; on
failure, active transformations finish and no further images are scheduled.

### Static hosting and Cloudflare

Serve the production export with `python3 -m http.server 8000 -d out`. Trailing
slashes produce route `index.html` files, so direct navigation works without
extension rewrites. Configure the production host to send long-lived immutable
cache headers for `/_next/static/*` and `/_responsive/*`; HTML should revalidate.
Response headers in Next route handlers are not a static hosting configuration.

Disable Cloudflare Rocket Loader for this hostname in the Cloudflare dashboard:
deferring React hydration also delays release of the font gate. Confirm its
impact with a deployed retest; the static export cannot change that setting. Cloudflare
beacon/challenge script cache policies and deprecated APIs are Cloudflare-owned.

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
