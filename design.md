# TypingHub.in — Comprehensive UI & System Architecture Design Specification

> **Document Version:** 2.0 (Production Master)  
> **Last Updated:** 27 Aug 2026  
> **Scope:** Public Storefront, Test Simulation Engines, Legal/Document System, and Enterprise Admin Operations Portal  
> **Purpose:** Canonical design standard, design token directory, layout pattern manual, and architectural blueprint for the entire TypingHub platform.

---

## Table of Contents

1. [Design System Foundation & Token Architecture](#1-design-system-foundation--token-architecture)
2. [Global Layout Shell (Header, Navigation & Footer)](#2-global-layout-shell)
3. [Public Storefront & Educational Hub Pages](#3-public-storefront--educational-hub-pages)
4. [Typing Engines & Government Exam Simulators](#4-typing-engines--government-exam-simulators)
5. [Document & Legal Policy Layer (th-doc)](#5-document--legal-policy-layer)
6. [Enterprise Admin Operations Architecture](#6-enterprise-admin-operations-architecture)
7. [Admin Department Detailed Blueprint](#7-admin-department-detailed-blueprint)
8. [Blog Manager MS Word-Style Editorial Suite](#8-blog-manager-ms-word-style-editorial-suite)
9. [UI Component Parity, Card Symmetry & Whitespace Rules](#9-ui-component-parity-card-symmetry--whitespace-rules)
10. [Responsive Strategy & Zoom Scaling System](#10-responsive-strategy--zoom-scaling-system)
11. [Accessibility, Motion & Performance Standards](#11-accessibility-motion--performance-standards)
12. [Complete Application Route & Asset Map](#12-complete-application-route--asset-map)

---

## 1. Design System Foundation & Token Architecture

### 1.1 Multi-Tier Layered Architecture

The TypingHub UI architecture is composed of five specialized CSS layers that cascade deterministically:

| Layer | File / Scope | Purpose |
|-------|--------------|---------|
| **1. Global Tokens** | `styles/design-tokens.css` (`:root`) | Platform-wide CSS custom properties for palette, typography, radii, elevations, and animations. |
| **2. Page Scope System** | `styles/th-system.css` (`.th-scope`) | Universal container wrappers, section shells, headers, card grids, button hierarchy, and badge pills. |
| **3. Document Layer** | `styles/th-doc.css` (`.th-scope.th-doc`) | Specialized typography, numbered clause sections, legal callouts, and structured prose layout. |
| **4. Admin Master Theme** | `admin/styles/admin-theme.css` + `DepartmentPages.css` | Enterprise administration tokens, master shells, subpage headers, 2-card filter structures, metric grids, and tables. |
| **5. Component Scopes** | `[Component].css` | Micro-interactions, custom layouts, and view-specific components. |

---

### 1.2 Core Color Palette Tokens

```css
:root {
  /* Surface & Background */
  --gov-page-bg: linear-gradient(180deg, #f1f5f9 0%, #eef2f7 38%, #f8fafc 100%);
  --gov-surface: #ffffff;
  --gov-surface-soft: linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
  --gov-surface-alt: #f8fafc;

  /* Borders & Dividers */
  --gov-border: #e3e9f2;
  --gov-border-strong: #cfdcf3;
  --gov-border-subtle: #f1f5f9;

  /* Typography Ink */
  --gov-text: #0f172a;        /* Deep Navy Black */
  --gov-subtext: #475569;     /* Slate Secondary */
  --gov-muted: #64748b;       /* Muted Labels & Timestamps */
  --gov-disabled: #94a3b8;    /* Disabled State */

  /* Primary Brand Government Blue */
  --gov-primary: #1e3a8a;
  --gov-primary-hover: #1d4ed8;
  --gov-primary-light: #eff6ff;
  --gov-primary-border: #bfdbfe;
}
```

---

### 1.3 4-Family Accent Cycle

Interactive panels, metric widgets, and department cards rotate through 4 standardized, high-contrast accent families:

| Accent Family | Primary (`--accent`) | Surface (`--accent-soft`) | Border (`--accent-line`) | Ink (`--accent-ink`) | Best Used For |
|:--------------|:---------------------|:--------------------------|:-------------------------|:---------------------|:--------------|
| **Blue**      | `#2563eb`            | `#eff6ff`                 | `#bfdbfe`                | `#1d4ed8`            | Courses, Tests, Primary Stats |
| **Green**     | `#16a34a`            | `#f0fdf4`                 | `#bbf7d0`                | `#15803d`            | Approvals, Revenue, Active Status |
| **Orange**    | `#ea580c`            | `#fff7ed`                 | `#fed7aa`                | `#c2410c`            | Coupons, Deletions, Urgent Notices |
| **Purple**    | `#9333ea`            | `#faf5ff`                 | `#e9d5ff`                | `#7e22ce`            | Super Admin, Featured Packages, VIP |

---

### 1.4 Typography Standard

> [!IMPORTANT]
> **Strict Font Policy:** All platform pages, user interfaces, and administrative dashboards must use `'Montserrat', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`. Hardcoded overrides of `Roboto Serif` are strictly deprecated and prohibited.

| Content Area | Font Family | Size / Line Height | Usage |
|:-------------|:------------|:-------------------|:------|
| **Headings (`h1`, `h2`)** | `Montserrat, Inter, sans-serif` | `22px - 32px` / `1.25` | Section headers, page titles |
| **Card Titles (`h3`)** | `Montserrat, Inter, sans-serif` | `15px - 18px` / `1.3` | Panel and metric titles |
| **Body & Descriptions** | `Montserrat, Inter, sans-serif` | `13.5px - 15px` / `1.55` | General prose copy |
| **Pills, Badges & Tags** | `Montserrat, Inter, sans-serif` | `11px - 12.5px` / `1.0` | Status chips (`UPPERCASE`, bold) |
| **Typing Engine Passage** | `'Times New Roman', Times, serif` | `18px` / `1.7` | Official Government Exam Format |
| **Hindi / Devanagari** | `'Noto Sans Devanagari', 'Mangal', sans-serif` | `14px - 17px` / `1.6` | Hindi exams and bilingual labels |

---

### 1.5 Button Hierarchy

All buttons enforce `font-weight: 700`, `border-radius: 6px - 8px`, `display: inline-flex`, `align-items: center`, `justify-content: center`, and `white-space: nowrap !important`:

```
┌────────────────────────────────────────────────────────┐
│ .th-btn--primary / .cc-primary-btn                    │  Solid Navy Blue Gradient (#2a4ba8 → #1e3a8a)
├────────────────────────────────────────────────────────┤
│ .th-btn--secondary / .cc-secondary-btn                │  White Surface, Slate Border (#cbd5e1), Dark Ink
├────────────────────────────────────────────────────────┤
│ .cc-delete-btn                                         │  Rose Tint Surface (#fef2f2), Crimson Border & Ink
├────────────────────────────────────────────────────────┤
│ .th-btn--soft                                          │  Tinted Accent Background, Dynamic Hover Fill
└────────────────────────────────────────────────────────┘
```

---

## 2. Global Layout Shell

### 2.1 Sticky Glassmorphic Header (`Header.tsx` & `Header.css`)
* **Height:** `64px` fixed, sticky `top: 0`, `z-index: 6000`.
* **Surface:** `rgba(255, 255, 255, 0.92)` with `backdrop-filter: blur(12px)`.
* **Border:** `2.5px solid #2563eb` bottom underline.
* **Branding:** TypingHub.in logo image + bold navy logotype.
* **Navigation:** Compact pill-style menu links with active state indicator.

### 2.2 Enterprise Footer (`Footer.tsx` & `Footer.css`)
* **Surface:** `linear-gradient(180deg, #0b1329 0%, #060a17 100%)` (Deep Navy Midnight).
* **Border Top:** `3px solid #2563eb` with top radial glow pseudo-element.
* **Grid:** 5-column layout (`1.8fr 1fr 1.05fr 1fr 1fr`).
* **Content:** Platform mission, Exam Hub links, Typing courses, Legal compliance links, and Security trust badges.

---

## 3. Public Storefront & Educational Hub Pages

### 3.1 Storefront & Landing Pages
* **Homepage (`/`):** Hero live ticker (WCAG 2.2.2 compliant pause/resume controls), Exam preparation categories, 4-accent feature cards, customer reviews, and live typing certificate tester.
* **TypeGear Store (`/typegear` & `/products/:slug`):** Mechanical keyboards, silent membrane keyboards, keycaps, wrist rests, and typing accessories with Razorpay checkout integration.
* **Course Catalog (`/typing-course` & `/courses/:slug`):** Complete typing mastery passes (SSC, High Court, Railway, Banking, Police), validity tiers, and discount badges.

---

## 4. Typing Engines & Government Exam Simulators

### 4.1 Exam Engine Specifications
* **Font:** `Times New Roman` at `18px` (Exact SSC/NTPC/High Court TCS pattern).
* **Metrics Tracked:** Gross Speed (WPM/CPM), Net Speed, Raw Accuracy %, Error Count (Full/Half errors according to exam criteria), Backspace count, and Elapsed Time.
* **Modes:** Real-time character evaluation, instant highlights, backspace lock/unlock simulation, and detailed result scorecards.

---

## 5. Document & Legal Policy Layer (`th-doc`)

Used across `/terms-of-service`, `/privacy-policy`, `/refund-policy`, `/declaration`, `/about-us`, and `/contact-us`:
* Standardized document hero with document title, last revised date badge, and official seal icon.
* Numbered clause cards with left accent border indicators.
* Highlighted alert callouts (`IMPORTANT`, `NOTE`, `WARNING`).

---

## 6. Enterprise Admin Operations Architecture

### 6.1 Master Shell Container (`dept-page-master-shell`)

All administrative operational departments share a unified, modern container structure:

```html
<div className="department-page">
  <div className="dept-page-master-shell">
    
    <!-- 1. Department Header -->
    <header className="dept-subpage-header">
      <div className="dept-subpage-info">
        <div className="dept-breadcrumb-row">
          <span className="breadcrumb-link">Operations Console</span>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">Department Name</span>
        </div>
        <h1 className="dept-subpage-title">Department Title</h1>
        <p className="dept-subpage-desc">Operational scope and duties description</p>
      </div>
      <div className="dept-subpage-actions">
        <button className="th-back-btn">Back to Dashboard</button>
      </div>
    </header>

    <!-- 2. Department Tab Navigation -->
    <nav className="dept-navigation-tabbar">
      <button className="dept-tab-btn is-active">1. Overview & Stats</button>
      <button className="dept-tab-btn">2. Main Management</button>
      <button className="dept-tab-btn">3. Secondary Control</button>
    </nav>

    <!-- 3. Operational Tab Panels -->
    ...
  </div>
</div>
```

---

### 6.2 The 2-Card Layout Standard

For all administrative lists, data grids, and management tools:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ CARD 1: Fixed Filter & Action Bar (.cc-fixed-filter-bar)                     │
│ ┌──────────────────────────────────────┐  ┌───────────────────────────────┐ │
│ │ [Search Input]  [Category Dropdown]  │  │ [Bulk Delete]  [+ Add Item]   │ │
│ └──────────────────────────────────────┘  └───────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│ CARD 2: Primary Content / Data Table Card (.cc-content-card)                │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ Responsive Data Table with Sticky Header, Status Pills & Action Buttons │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### 6.3 4-Column Metric Grid (`.cc-metrics-grid`)

Every administrative overview dashboard features 4 summary cards:

```css
.cc-metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 18px;
}
```

* **Card 1 (Blue):** Total Primary Records (`faGraduationCap`, `faBroadcastTower`, `faUserClock`).
* **Card 2 (Green / Orange):** Active Operations / Live Broadcasts / Active Coupons (`faTag`, `faCheckCircle`).
* **Card 3 (Orange / Purple):** Performance Metric / Average Discount % / Pending Queue (`faPercent`, `faTrash`).
* **Card 4 (Purple):** Security / Clearance Level / Featured Tiers (`faShieldAlt`, `faStar`).

---

## 7. Admin Department Detailed Blueprint

### 7.1 Admin & Security Control (`/admin/department/admin-control`)
* **Role Gate:** Super Administrator clearance verified via JWT token role verification.
* **Tab 1 — Overview & Security Metrics:** Live metrics for pending sub-admin applications, authorized staff count, content deletion queues, and super-admin clearance badges.
* **Tab 2 — Admin Authorization Requests (`AdminRequests`):** Sub-admin registration approvals, contact info, masked Aadhaar badge (`1234 XXXX 5678`), and Secure Encrypted Aadhaar Viewer Modal.
* **Tab 3 — Content Deletion Approvals (`DeleteRequests`):** Sub-admin requested permanent content deletions (Passages, Tests, Questions) with Super Admin two-step confirmation.

---

### 7.2 Courses & Coupons Department (`/admin/department/courses-coupons`)
* **Tab 1 — Overview & Catalog Stats:** Total packages, active coupons, average discount %, featured tiers, and quick catalog preview tables.
* **Tab 2 — Typing Courses & Packages:** Fixed filter bar (search + category filter on a single line), Add/Edit course package form with auto-calculated discount %, brand color picker, icon selector, interactive feature checkmarks builder, and responsive courses data table.
* **Tab 3 — Promo Coupons & Offers:** Single-line search, Add Coupon modal form (uppercase code, percentage/flat discount, max redemptions limit, validity date range, applicability), and promo coupons data table.

---

### 7.3 News & Announcements / Ads & News (`/admin/department/ads-news`)
* **Tab 1 — Overview & Broadcast Metrics:** Metrics for hero ticker slides, active live broadcasts, published notices, and open career postings.
* **Tab 2 — Hero News & Slides (`HeroSlideManager`):** Ticker management with single-line tag badges (`NEW ARRIVAL`, `LIVE`, `RESULTS`, `IMPORTANT`, `UPDATE`), live broadcast toggle switches (`Broadcasting` / `Paused`), and headline editor.
* **Tab 3 — Recruitment & Notices (`NoticeManager`):** Job openings, role categories (Full Time, Part Time, Internship), application URLs/emails, pinned badges, and login page visibility toggles.

---

### 7.4 Content & Typing Passages (`/admin/department/content-passages`)
* 4 Operational Sub-Hub Cards: **Passage Management**, **Add New Passage**, **Unassigned Passages Pool**, and **Exam Hierarchy Settings**.

---

### 7.5 Store & Orders Department (`/admin/department/store-orders`)
* Product inventory management, SKU tracking, pricing/discount configuration, customer order fulfilment, and payment verification tracking.

---

## 8. Blog Manager MS Word-Style Editorial Suite

The Blog Manager (`/admin/department/blog-management`) features a full Microsoft Word-inspired desktop interface:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ MS WORD RIBBON TAB BAR: [File] [Home] [Insert] [Page Layout] [Review] [View]│
├─────────────────────────────────────────────────────────────────────────────┤
│ RIBBON TOOLBAR:                                                             │
│ • Font Family Dropdown (21 Google & System Fonts)                           │
│ • Font Size (8pt – 72pt) & Formatting (B, I, U, S, Sub, Super)              │
│ • 10-Column Word Theme Color Palette Grid with 5 Lightness Tints            │
│ • Text Alignment (Left, Center, Right, Justify) & Line Spacing              │
│ • Quick 3x3 Table Inserter Grid                                             │
│ • Page Layout Tools: Clean Extra Spaces, Word/Char Counter, Reading Time    │
├─────────────────────────────────────────────────────────────────────────────┤
│ FLOATING MINI-TOOLBAR & CONTEXT MENU:                                       │
│ • Automatically displays near text selection for instant formatting         │
│ • Right-Click custom context menu for cut, copy, paste, and styling        │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. UI Component Parity, Card Symmetry & Whitespace Rules

### 9.1 The Horizontal Single-Line Alignment Rule

To ensure clean enterprise aesthetics on high-density screens:
1. **Filter Bars:** Search input boxes, category selector dropdowns, and counter badges must remain on a single horizontal row (`flex-wrap: nowrap !important`).
2. **Action Buttons:** Button labels (`+ Add Item`, `Create Coupon`, `Delete Selected`) must never wrap text across multiple lines (`white-space: nowrap !important`, `min-width: max-content !important`, `flex-shrink: 0 !important`).
3. **Badges & Tags:** All status badges (`.slide-tag-badge`, `.cc-ticket-badge`, `.dr-type-badge`, `.cc-status-pill`) must enforce `white-space: nowrap !important`.
4. **Checkbox Label Fields:** Checkbox rows in forms must span full grid width or 2 columns with `white-space: nowrap` to prevent awkward word wrapping.

---

### 9.2 Pixel-Perfect Card Symmetry

1. **Fixed Label Heights:** Fixed label height `18px`, `overflow: hidden`, `text-overflow: ellipsis`.
2. **Standardized Card Height:** `.modern-panel-card` minimum height `218px` with `display: flex`, `flex-direction: column`.
3. **Clamped Descriptions:** Descriptions clamped to exactly 2 lines (`-webkit-line-clamp: 2`, `height: 38px`).
4. **Bottom Baseline Alignment:** Card footers use `margin-top: auto` with `border-top: 1px solid #e3e9f2` for consistent horizontal alignment across columns.

---

## 10. Responsive Strategy & Zoom Scaling System

### 10.1 Global Desktop Zoom (`zoom: 0.9`)
To maximize usable workspace on modern displays (1920x1080 and above), public pages and administrative consoles operate at `zoom: 0.9` on screens `> 900px`.

### 10.2 Responsive Breakpoints

| Breakpoint | Layout Adaptations |
|:-----------|:-------------------|
| **Desktop (> 1300px)** | `zoom: 0.9`, 4-column metric grids, full horizontal filter bars. |
| **Laptops (901px – 1300px)** | `zoom: 0.9`, 3-column or 2-column metric grids, scrollable table wraps. |
| **Tablets & Mobile (<= 900px)** | **Major Transition:** `zoom: 1.0` (drops 0.9), type scale scales down ~10%, metric grids become 2-column. |
| **Phones (<= 600px)** | 1-column layouts, full-width action buttons, compact table cards. |

---

## 11. Accessibility, Motion & Performance Standards

* **`prefers-reduced-motion: reduce`:** Automatically disables CSS transitions and transforms; pauses hero announcement tickers.
* **Keyboard Focus Visibility:** `outline: 2px solid #2563eb`, `outline-offset: 2px` on all interactive links, buttons, and inputs.
* **WCAG 2.2.2 Live Ticker Compliance:** Ticker slides pause on hover, when `.is-paused`, and include keyboard accessible toggle buttons.
* **Component Lazy-Loading:** Heavy modules (`AdminControl`, `CourseCouponDepartment`, `AdsAndNews`, `BlogManager`) are dynamically imported via `React.lazy()` to maintain fast First Contentful Paint (FCP).

---

## 12. Complete Application Route & Asset Map

| Route URL | Component | Department / Area | Layout Architecture |
|:----------|:----------|:------------------|:--------------------|
| `/` | `Home` | Storefront | Self-Contained (`#home-page`) |
| `/typing-test` | `TypingTest` | Tool Engine | `th-scope` |
| `/live-typing-test` | `LiveTypingTest` | Tool Engine | `th-scope` |
| `/exam-wise-test` | `ExamWiseTest` | Exam Hub | `th-scope` |
| `/typing-course` | `TypingCourseLanding` | Catalog | `th-scope` |
| `/typegear` | `TypeGear` | Storefront | Store System |
| `/blog` | `Blog` | Blog Reader | `th-scope` |
| `/about-us` | `AboutUs` | Institutional | `th-scope th-doc` |
| `/terms-of-service` | `TermsOfService` | Legal | `th-scope th-doc` |
| `/privacy-policy` | `PrivacyPolicy` | Legal | `th-scope th-doc` |
| `/admin/dashboard` | `DepartmentHome` | Admin Console | `admin-master-shell` |
| `/admin/department/content-passages` | `ContentProducts` | Admin Operations | `dept-page-master-shell` |
| `/admin/department/exam-competition` | `ExamCompetition` | Admin Operations | `dept-page-master-shell` |
| `/admin/department/courses-coupons` | `CourseCouponDepartment` | Admin Operations | `dept-page-master-shell` (3 Tabs) |
| `/admin/department/ads-news` | `AdsAndNews` | Admin Operations | `dept-page-master-shell` (3 Tabs) |
| `/admin/department/store-orders` | `ProductManager` & `OrderManager` | Admin Operations | `dept-page-master-shell` (2 Tabs) |
| `/admin/department/admin-control` | `AdminControl` | Admin Operations | `dept-page-master-shell` (3 Tabs) |
| `/admin/department/blog-management` | `BlogManager` | Admin Editorial | MS Word Ribbon Suite |

---

> **End of TypingHub.in Master Design Specification (v2.0)**  
> Maintained strictly for visual consistency, structural parity, and seamless user experience across the TypingHub ecosystem.
