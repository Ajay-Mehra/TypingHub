# SEO + GEO

## Every New Page Must Have
- Unique `<title>` + meta description
- One `<h1>`, logical heading hierarchy after that
- Canonical tag
- Open Graph + Twitter card tags
- Alt text on every image
- Added to sitemap generation → [point to file, e.g. `src/app/sitemap.ts`]
- Internal links to at least N related pages → [point to related-content logic]
- Structured data (schema.org) where relevant (Article / Product / FAQ /
  LocalBusiness — specify which apply here)

## GEO (AI answer-engine optimization)
- Clear, direct answers near the top of the content
- FAQ sections where relevant, scannable headers
- Maintain `public/llms.txt` describing the site for AI crawlers
- Avoid critical text that only renders after heavy client-side JS —
  AI crawlers often can't execute it

## Required Root Files
- `robots.txt`
- `sitemap.xml` (or dynamic sitemap route)
- `ads.txt` — only if using ad networks, exact publisher ID: `[fill in]`
- `public/llms.txt`
- `.well-known/security.txt`
- favicon + `manifest.json`

## Metadata Source of Truth
[Point to the central config, e.g. `src/lib/seo.config.ts`] — don't
hardcode meta tags per page outside this system.
