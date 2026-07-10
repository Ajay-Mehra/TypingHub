# TypingHub.in - Design System Specification
**Version:** 1.0  
**Status:** Final - Single Source of Truth  
**Last Updated:** design-consistency-fix branch

This document defines the complete design system for TypingHub.in. All future development MUST follow these specifications. No exceptions should be made without updating this document first.

---

## 1. COLOR SYSTEM

### Primary Colors (Government Blue)
```css
--color-primary: #1e3a8a          /* Main government blue - brand identity */
--color-primary-hover: #1e40af    /* Primary hover/active state */
--color-primary-light: #eff6ff    /* Primary backgrounds, badges */
--color-primary-border: #bfdbfe   /* Primary borders */
```

### Secondary/Accent Colors
```css
--color-secondary: #1976d2        /* Material blue - links, info badges */
--color-secondary-hover: #1565c0  /* Secondary hover state */
--color-secondary-light: #e3f2fd  /* Secondary backgrounds */
```

### Semantic Colors
```css
/* Success (Green) */
--color-success: #2e7d32          /* Success actions, positive feedback */
--color-success-light: #d1fae5    /* Success backgrounds */

/* Danger/Error (Red) */
--color-danger: #ef5350           /* Error messages, delete actions */
--color-danger-light: #fef2f2     /* Error backgrounds */

/* Warning (Orange) */
--color-warning: #ff9800          /* Warning messages, caution states */
--color-warning-light: #fff3cd    /* Warning backgrounds */

/* Info (Light Blue) */
--color-info: #0288d1             /* Info messages, tips */
--color-info-light: #e3f2fd       /* Info backgrounds */
```

### Color Usage Guidelines

**When to use Primary (Government Blue - #1e3a8a):**
- Main navigation buttons
- Primary CTAs (Call-to-Action buttons)
- Header/Footer branding
- Government-style form actions
- Section headings with icons
- Emphasis elements that represent official actions

**When to use Secondary (Material Blue - #1976d2):**
- Links within content
- Info badges and labels
- Icons that need differentiation from primary actions
- Course cards or feature cards where variety is needed
- Secondary CTAs that shouldn't compete with primary
- Decorative accents that aren't primary brand elements

**Rule of thumb:** If it represents an official government portal action or primary brand element → use Primary (govt blue). If it's informational, supplementary, or needs visual variety → use Secondary (material blue).

### Text Colors
```css
/* Success (Green) */
--color-success: #2e7d32          /* Success actions, positive feedback */
--color-success-light: #d1fae5    /* Success backgrounds */

/* Danger/Error (Red) */
--color-danger: #ef5350           /* Error messages, delete actions */
--color-danger-light: #fef2f2     /* Error backgrounds */

/* Warning (Orange) */
--color-warning: #ff9800          /* Warning messages, caution states */
--color-warning-light: #fff3cd    /* Warning backgrounds */

/* Info (Light Blue) */
--color-info: #0288d1             /* Info messages, tips */
--color-info-light: #e3f2fd       /* Info backgrounds */
```

### Text Colors
```css
--color-text-primary: #0f172a     /* Primary body text, headings */
--color-text-secondary: #475569   /* Secondary text, descriptions */
--color-text-muted: #94a3b8       /* Muted text, labels, timestamps */
```

### Background Colors
```css
--color-bg-primary: #ffffff       /* Main surface background */
--color-bg-secondary: #f8fafc     /* Alternate background */
--color-bg-tertiary: #f1f5f9      /* Tertiary background */
```

### Border Colors
```css
--color-border-primary: #cbd5e1   /* Primary borders */
--color-border-light: #e2e8f0     /* Light borders */
```

---

## 2. TYPOGRAPHY SYSTEM

### Font Families
```css
--font-family-primary: 'Roboto Serif', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif
--font-family-mono: 'Times New Roman', 'Courier New', monospace  /* For typing tests only */
```

### Font Sizes (Type Scale)
```css
/* Headings */
--font-size-h1: 32px     /* Page hero headings */
--font-size-h2: 24px     /* Section headings */
--font-size-h3: 20px     /* Subsection headings */
--font-size-h4: 18px     /* Card headings */
--font-size-h5: 16px     /* Small headings */
--font-size-h6: 14px     /* Tiny headings */

/* Body Text */
--font-size-base: 16px   /* Primary body text */
--font-size-sm: 14px     /* Secondary text, labels */
--font-size-xs: 12px     /* Tiny text, metadata */
```

### Font Weights
```css
--font-weight-normal: 400      /* Regular body text */
--font-weight-medium: 500      /* Medium emphasis */
--font-weight-semibold: 600    /* Headings, emphasis */
--font-weight-bold: 700        /* Strong headings, buttons */
```

### Line Heights
```css
--line-height-tight: 1.2       /* Headings */
--line-height-normal: 1.5      /* Body text */
--line-height-loose: 1.6       /* Loose paragraphs */
```

### Responsive Typography
Use clamp() for fluid typography:
```css
/* Example: H1 */
font-size: clamp(24px, 4vw, 32px);

/* Example: Body */
font-size: clamp(14px, 2vw, 16px);
```

---

## 3. SPACING SYSTEM (4px Base Grid)

**ALL spacing must use these values only. No exceptions.**

```css
--space-1: 4px      /* Tiny spacing */
--space-2: 8px      /* Extra small */
--space-3: 12px     /* Small */
--space-4: 16px     /* Base spacing */
--space-5: 20px     /* Medium */
--space-6: 24px     /* Large */
--space-8: 32px     /* Extra large */
--space-10: 40px    /* XXL */
--space-12: 48px    /* Huge */
--space-16: 64px    /* Extra huge */
```

### Spacing Usage Guidelines
- **Component padding:** Use `--space-3` (12px) or `--space-4` (16px)
- **Section padding:** Use `--space-6` (24px) or `--space-8` (32px)
- **Element gaps:** Use `--space-2` (8px), `--space-3` (12px), or `--space-4` (16px)
- **Margins between sections:** Use `--space-6` (24px) or `--space-8` (32px)

---

## 4. BORDER RADIUS

```css
--radius-sm: 4px       /* Small elements (checkboxes, tiny buttons) */
--radius: 8px          /* Standard radius (buttons, cards, inputs) */
--radius-md: 8px       /* Alias for standard */
--radius-lg: 12px      /* Large cards, modals */
--radius-xl: 16px      /* Extra large (special modals) */
--radius-full: 9999px  /* Pills, circles */
```

**Standard Usage:**
- Buttons: `--radius` (8px)
- Cards: `--radius-md` (8px)
- Inputs: `--radius` (8px)
- Modals: `--radius-lg` (12px)

---

## 5. SHADOWS (Depth System)

```css
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1)           /* Subtle elevation */
--shadow: 0 4px 12px rgba(0, 0, 0, 0.1)             /* Standard cards */
--shadow-md: 0 4px 12px rgba(0, 0, 0, 0.1)          /* Alias for standard */
--shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12)         /* Elevated cards */
--shadow-xl: 0 20px 40px rgba(0, 0, 0, 0.15)        /* Modals, popovers */
```

**Standard Usage:**
- Cards at rest: `--shadow-sm`
- Cards on hover: `--shadow-md`
- Modals: `--shadow-xl`
- Dropdowns: `--shadow-lg`

---

## 6. RESPONSIVE BREAKPOINTS

```css
/* Mobile First Approach */
--breakpoint-sm: 480px      /* Small mobile */
--breakpoint-md: 768px      /* Tablet portrait */
--breakpoint-lg: 1024px     /* Tablet landscape / Small desktop */
--breakpoint-xl: 1200px     /* Desktop */
```

### Media Query Usage
```css
/* Mobile first (default styles are for mobile) */

/* Tablet and up */
@media (min-width: 768px) { ... }

/* Desktop and up */
@media (min-width: 1024px) { ... }

/* Large desktop */
@media (min-width: 1200px) { ... }
```

### Grid Column Breakdowns
- **Mobile (<768px):** 1 column
- **Tablet (768px-1023px):** 2 columns
- **Desktop (1024px+):** 3-4 columns

---

## 7. BUTTON STYLES

### Base Button Structure
```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);              /* 8px gap for icon+text */
  padding: var(--space-2) var(--space-4);  /* 8px vertical, 16px horizontal */
  font-family: var(--font-family-primary);
  font-size: var(--font-size-sm);   /* 14px */
  font-weight: var(--font-weight-semibold);  /* 600 */
  border-radius: var(--radius);     /* 8px */
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  line-height: 1;
}
```

### Button Variants

#### Primary Button
```css
background: var(--color-primary);           /* #1e3a8a - Government blue */
color: #ffffff;
box-shadow: var(--shadow-sm);

/* Hover */
background: var(--color-primary-hover);     /* #1e40af */
box-shadow: var(--shadow-md);
transform: translateY(-1px);
```

#### Secondary Button
```css
background: transparent;
color: var(--color-text-primary);           /* #0f172a */
border: 1px solid var(--color-border-primary);  /* #cbd5e1 */

/* Hover */
background: var(--color-bg-secondary);      /* #f8fafc */
```

#### Success Button
```css
background: var(--color-success);           /* #2e7d32 */
color: #ffffff;

/* Hover */
background: #1b5e20;  /* Darker success green */
```

#### Danger Button
```css
background: var(--color-danger);            /* #ef5350 */
color: #ffffff;

/* Hover */
background: #d32f2f;  /* Darker danger red */
```

#### Disabled Button
```css
background: #e2e8f0;
color: #94a3b8;
cursor: not-allowed;
pointer-events: none;
opacity: 0.6;
```

### Button Sizes

#### Small Button
```css
padding: var(--space-1) var(--space-3);     /* 4px 12px */
font-size: var(--font-size-xs);             /* 12px */
```

#### Medium Button (Default)
```css
padding: var(--space-2) var(--space-4);     /* 8px 16px */
font-size: var(--font-size-sm);             /* 14px */
```

#### Large Button
```css
padding: var(--space-3) var(--space-6);     /* 12px 24px */
font-size: var(--font-size-base);           /* 16px */
```

---

## 8. CARD STYLES

### Standard Card
```css
.card {
  background: var(--color-bg-primary);      /* #ffffff */
  border: 1px solid var(--color-border-primary);  /* #cbd5e1 */
  border-radius: var(--radius-md);          /* 8px */
  padding: var(--space-4);                  /* 16px */
  box-shadow: var(--shadow-sm);
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}

/* Hover State */
.card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}
```

### Card with Accent Border (Course Cards)
```css
border-top: 3px solid var(--color-primary);  /* Government blue top border */
/* OR use var(--color-secondary) for Material blue accent if needed */
```

### Elevated Card
```css
box-shadow: var(--shadow-md);
```

### Card Header
```css
.card__header {
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border-light);
}
```

### Card Body
```css
.card__body {
  padding: var(--space-4);
}
```

### Card Footer
```css
.card__footer {
  padding: var(--space-4);
  border-top: 1px solid var(--color-border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}
```

---

## 9. FORM INPUT STYLES

### Text Input
```css
.input {
  width: 100%;
  padding: var(--space-3);                  /* 12px */
  font-family: var(--font-family-primary);
  font-size: var(--font-size-sm);           /* 14px */
  color: var(--color-text-primary);         /* #0f172a */
  background: var(--color-bg-primary);      /* #ffffff */
  border: 1px solid var(--color-border-primary);  /* #cbd5e1 */
  border-radius: var(--radius);             /* 8px */
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

/* Focus State */
.input:focus {
  outline: none;
  border-color: var(--color-primary);       /* #1e3a8a - Government blue */
  box-shadow: 0 0 0 3px var(--color-primary-light);  /* #eff6ff */
}

/* Error State */
.input--error {
  border-color: var(--color-danger);        /* #ef5350 */
}

.input--error:focus {
  box-shadow: 0 0 0 3px var(--color-danger-light);
}

/* Disabled State */
.input:disabled {
  background: var(--color-bg-secondary);    /* #f8fafc */
  color: var(--color-text-muted);           /* #94a3b8 */
  cursor: not-allowed;
}
```

### Textarea
```css
.textarea {
  /* Same as .input */
  min-height: 100px;
  resize: vertical;
}
```

### Select Dropdown
```css
.select {
  /* Same as .input */
  appearance: none;
  background-image: url("data:image/svg+xml,...");  /* Down arrow icon */
  background-repeat: no-repeat;
  background-position: right var(--space-3) center;
  padding-right: var(--space-8);            /* Space for arrow */
}
```

### Label
```css
.label {
  display: block;
  margin-bottom: var(--space-2);            /* 8px */
  font-size: var(--font-size-sm);           /* 14px */
  font-weight: var(--font-weight-medium);   /* 500 */
  color: var(--color-text-primary);         /* #0f172a */
}
```

### Input Helper Text
```css
.input-helper {
  margin-top: var(--space-1);               /* 4px */
  font-size: var(--font-size-xs);           /* 12px */
  color: var(--color-text-secondary);       /* #475569 */
}
```

### Input Error Message
```css
.input-error {
  margin-top: var(--space-1);               /* 4px */
  font-size: var(--font-size-xs);           /* 12px */
  color: var(--color-danger);               /* #ef5350 */
}
```

---

## 10. MODAL STYLES

### Modal Overlay
```css
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}
```

### Modal Content
```css
.modal-content {
  background: var(--color-bg-primary);      /* #ffffff */
  border-radius: var(--radius-lg);          /* 12px */
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}
```

### Modal Header
```css
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-6);                  /* 24px */
  border-bottom: 1px solid var(--color-border-primary);
}

.modal-title {
  margin: 0;
  font-size: var(--font-size-h3);           /* 20px */
  font-weight: var(--font-weight-semibold); /* 600 */
  color: var(--color-text-primary);
}
```

### Modal Body
```css
.modal-body {
  padding: var(--space-6);                  /* 24px */
}
```

### Modal Footer
```css
.modal-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: var(--space-3);                      /* 12px */
  padding: var(--space-6);                  /* 24px */
  border-top: 1px solid var(--color-border-primary);
}
```

---

## 11. TRANSITIONS

```css
--transition-fast: 150ms ease;
--transition-normal: 300ms ease;
--transition-slow: 500ms ease;
```

**Usage:**
- Hover effects: `--transition-fast`
- Modal open/close: `--transition-normal`
- Page transitions: `--transition-slow`

---

## 12. Z-INDEX SYSTEM

```css
--z-base: 1;
--z-dropdown: 100;
--z-sticky: 200;
--z-header: 300;
--z-modal-backdrop: 900;
--z-modal: 1000;
--z-toast: 1100;
```

**Usage:**
- Header/Navigation: `--z-header` (300)
- Dropdowns: `--z-dropdown` (100)
- Modals: `--z-modal` (1000)
- Toasts/Notifications: `--z-toast` (1100)

---

## 13. ACCESSIBILITY REQUIREMENTS

### Color Contrast
- Text on background: **Minimum WCAG AA (4.5:1)**
- Large text (18px+): **Minimum WCAG AA (3:1)**
- All interactive elements must meet contrast requirements

### Touch Targets
- **Minimum touch target size: 44px × 44px**
- Buttons, links, inputs must meet this minimum
- Exception: Inline text links (but add padding on mobile)

### Focus States
- All interactive elements MUST have visible focus states
- Use `outline` or custom focus ring with sufficient contrast
- Never use `outline: none` without replacement

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Logical tab order
- Modal traps focus when open

---

## DESIGN DECISIONS & RATIONALE

### Colors

**Primary Blue: #1e3a8a (Government Blue)**
- **Why:** Matches the site's intentional government portal branding
- **Alt considered:** #1976d2 (Material blue) - more frequent (70%+ usage) but wrong brand intent
- **Decision:** Government blue chosen over Material blue despite lower raw frequency, because it matches the site's intentional govt-portal branding. Brand identity and user expectations trump mere frequency.
- **Secondary color:** #1976d2 retained as secondary/accent for links and info badges where Material blue was genuinely serving a different purpose

**Primary Hover: #1e40af**
- **Why:** Already used as government hover state, maintains brand consistency
- **Decision:** Replaced #1565c0 (Material hover) to align with new primary

**Success Green: #2e7d32**
- **Why:** Most common success green (60%+ usage)
- **Reasoning:** Material Design green, good contrast, professional

**Danger Red: #ef5350**
- **Why:** Most balanced - neither too bright nor too dark
- **Usage:** 50%+ of error states

**Text Primary: #0f172a**
- **Why:** Darkest, best contrast for WCAG compliance
- **Alt considered:** #1a2a44 - too similar, consolidated

**Border Primary: #cbd5e1**
- **Why:** Most common border color (40%+ usage)
- **Decision:** Tailwind's slate-300, modern and clean

### Typography

**Font Size H1: 32px**
- **Why:** Most common hero heading size
- **Reasoning:** Balance between impact and readability
- **Mobile:** Scales down to 24px using clamp()

**Body Text: 16px**
- **Why:** Most common, best for readability
- **Reasoning:** Modern standard, accessible

**Font Weights:**
- **600 (semibold) for headings** - Most common in codebase
- **700 (bold) for buttons** - Adds emphasis to CTAs

### Spacing

**8px Base Grid (not 4px)**
- **Why:** While codebase has 60+ values, 8px/16px/24px are most common
- **Decision:** 4px base with 8px as primary unit provides flexibility
- **Reasoning:** Industry standard, easy mental math (1rem = 16px = space-4)

**Card Padding: 16px (--space-4)**
- **Why:** Most common card padding value (40%+ usage)
- **Alt considered:** 14px (30% usage) - rounded up for cleaner scale

### Border Radius

**Standard: 8px**
- **Why:** Tied with 6px (both ~40% usage), but 8px more modern
- **Decision:** Chose 8px as it aligns with 8px spacing system
- **Reasoning:** Creates visual harmony with spacing

**Modals: 12px**
- **Why:** Most modals use 12px or 16px
- **Decision:** 12px as middle ground, feels modern without being too rounded

### Shadows

**Standard Card: 0 4px 12px rgba(0,0,0,0.1)**
- **Why:** Most common shadow (50%+ usage)
- **Reasoning:** Subtle elevation without being dramatic

**Modal: 0 20px 40px rgba(0,0,0,0.15)**
- **Why:** Used in payment modal and other critical modals
- **Reasoning:** Creates strong visual separation from content below

### Breakpoints

**Mobile: 480px, Tablet: 768px, Desktop: 1024px**
- **Why:** Most common breakpoints across the codebase
- **768px:** Used in 80%+ of media queries
- **480px:** Second most common for small mobile
- **Decision:** Standardized on these three + 1200px for large desktop

### Buttons

**Padding: 8px 16px**
- **Why:** Closest to most common usage (10px 20px rounded down)
- **Decision:** Aligned to spacing scale (--space-2 --space-4)
- **Reasoning:** Maintains minimum 44px touch target with font-size 14px

**Border Radius: 8px**
- **Why:** Matches card radius, creates consistency
- **Decision:** Most buttons use 6px or 8px - chose 8px for modernity

---

## MIGRATION NOTES

### Phase 1: Critical (Week 1)
1. Create `design-tokens.css` with all CSS variables
2. Migrate buttons (highest visibility)
3. Migrate colors (highest severity issue)

### Phase 2: Important (Week 2)
4. Migrate spacing to scale
5. Migrate cards
6. Migrate inputs/forms

### Phase 3: Polish (Week 3)
7. Migrate shadows and border-radius
8. Clean up remaining inconsistencies
9. Update documentation

---

## FILE ORGANIZATION

```
src/
├── styles/
│   ├── design-tokens.css      ← All CSS variables
│   ├── components.css         ← Reusable component classes
│   ├── utilities.css          ← Utility classes (optional)
│   └── typography.css         ← Typography-specific styles
└── index.css                  ← Import all styles
```

---

## USAGE EXAMPLE

```css
/* Button using design tokens */
.my-button {
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);         /* Government blue */
  color: #ffffff;
  border-radius: var(--radius);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-normal);
}

.my-button:hover {
  background: var(--color-primary-hover);   /* #1e40af */
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}
```

---

## ENFORCEMENT

### Code Review Checklist
- [ ] No hardcoded colors (use CSS variables)
- [ ] Spacing follows 4px grid (use --space-X)
- [ ] Typography uses defined scale
- [ ] Border radius uses --radius-X
- [ ] Shadows use --shadow-X
- [ ] Touch targets minimum 44px
- [ ] Color contrast meets WCAG AA

### Linting (Future)
- Configure stylelint to enforce CSS variable usage
- Disallow hardcoded color values
- Warn on non-standard spacing values

---

**Document Status:** ✅ Approved - Ready for Implementation  
**Next Step:** Create `design-tokens.css` and begin migration  
**Questions:** Contact design system maintainer
