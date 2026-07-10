# Design System

Lock these values in. Do not improvise per-page — reuse what's here.

## Colors (exact hex)
- Primary: `#______`
- Secondary: `#______`
- Accent: `#______`
- Background: `#______`
- Text (primary/secondary): `#______` / `#______`
- Error / Success / Warning: `#______` / `#______` / `#______`

## Typography
- Font family: [e.g. Inter]
- Scale: h1 [__px/rem], h2 [__], h3 [__], body [__], small [__]
- Weight: headings [bold/semibold], body [regular]

## Spacing Scale (fixed values only — no arbitrary px)
`4 / 8 / 16 / 24 / 32 / 48 / 64` px — nothing outside this scale.

## Radius & Shadow
- Border radius: [e.g. 12px, one value, reuse everywhere]
- Shadow: single elevation style, defined once, reused — no custom
  one-off shadows

## Breakpoints
- Mobile: `<640px`
- Tablet: `640–1024px`
- Desktop: `>1024px`

## Components (reuse, never duplicate)
- Button → `src/components/ui/Button.tsx`
- Card → `src/components/ui/Card.tsx`
- Modal → `src/components/ui/Modal.tsx`
- Input → `src/components/ui/Input.tsx`
Before building a new UI element, search this folder first.

## Icons
One library only: [e.g. Lucide]. No mixing icon sets.

## Animation
One library only: [e.g. Framer Motion]. Max duration ~300ms. No infinite
loops. No bounce unless approved. Respect `prefers-reduced-motion`.

## Images
Next-gen formats (WebP/AVIF), responsive sizes, lazy-load below the fold,
explicit width/height to prevent layout shift.
