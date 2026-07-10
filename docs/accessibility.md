# Accessibility

Target: WCAG AA.

## Required
- Full keyboard navigation on all interactive elements
- ARIA labels on icon-only buttons and non-text controls
- Visible focus states (never `outline: none` without a replacement)
- Sufficient color contrast (4.5:1 body text, 3:1 large text)
- Respect `prefers-reduced-motion`
- Skip-to-content link on pages with heavy navigation
- Form inputs always have an associated `<label>`
- Screen-reader-only text (`sr-only`) for icon-only actions

## Never
- Remove focus outlines without providing a visible alternative
- Use color alone to convey state (add icon/text too)
- Use `<div>`/`<span>` with click handlers instead of `<button>`
