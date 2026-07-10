# Performance Budget

## Targets
- JS bundle (initial): `< 200KB`
- CSS: `< 80KB`
- Images: `< 300KB` each, next-gen format
- Initial network requests: `< 30`

## Core Web Vitals
- LCP: `< 2.5s`
- CLS: `< 0.1`
- INP: `< 200ms`

## Rules
- Lazy-load below-the-fold images and non-critical components
- Code-split routes/features, avoid one giant bundle
- Cache static assets via CDN
- Check bundle size impact before adding a new dependency
