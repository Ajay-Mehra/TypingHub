# Courses System — How It Works

## Overview

Sabhi courses ek single file mein define hain. Landing page, Dashboard — dono usi file se data lete hain. Ek jagah change karo, sab jagah update ho jaata hai.

---

## File Structure

```
src/
├── data/
│   └── coursesData.ts          ← Single source of truth — saare courses yahan hain
├── components/
│   └── CourseCard/
│       ├── CourseCard.tsx       ← Shared card component
│       └── CourseCard.css       ← Shared card styles
├── pages/
│   └── TypingCourseLanding.tsx  ← Public landing page (featured courses only)
└── components/
    └── UserDashboard/
        └── UserDashboard.tsx    ← User dashboard (all courses)
```

---

## coursesData.ts — Main File

Location: `src/data/coursesData.ts`

Yahan har course ek object hai. Example:

```ts
{
  id: 'ssc-cgl',
  icon: faFileAlt,
  title: 'SSC-CGL Mocks',
  description: 'Real exam interface with 2000 key depressions in 15 minutes.',
  price: '₹499',
  category: 'SSC',
  color: '#2e7d32',
  featured: true,   // ← IMPORTANT: true = dikhega Landing page pe bhi
}
```

### featured flag

| Value | Kahan dikhega |
|-------|--------------|
| `featured: true` | Landing page + Dashboard |
| `featured: false` | Sirf Dashboard |

### Ready-made exports

```ts
// Sabhi 12 courses — Dashboard use karta hai
export const allCourses = coursesData;

// Sirf featured courses — Landing page use karta hai
export const featuredCourses = coursesData.filter(c => c.featured);
```

---

## Naya Course Add Karna

Sirf `coursesData.ts` mein ek object add karo:

```ts
{
  id: 'cpct',                    // unique id
  icon: faKeyboard,              // FontAwesome icon
  title: 'CPCT Typing Test',
  description: 'Madhya Pradesh CPCT exam preparation.',
  price: '₹349',
  category: 'State',
  color: '#6a1b9a',
  featured: false,               // true karo agar landing page pe bhi dikhana ho
},
```

Bas. Dashboard mein automatically aa jayega.

---

## Course Ko Featured Karna / Hatana

`coursesData.ts` kholO, us course ka `featured` flag change karo:

```ts
// Featured banana — Landing page pe dikhega
featured: true

// Hatana — Sirf Dashboard mein rahega
featured: false
```

Koi aur file touch karne ki zarurat nahi.

---

## CourseCard Component

Location: `src/components/CourseCard/CourseCard.tsx`

Yeh ek shared component hai. Landing page aur Dashboard dono isko use karte hain.

### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `course` | `Course` | ✅ | Course object from coursesData |
| `isPurchased` | `boolean` | ❌ | `true` = "Continue" button dikhega |
| `progress` | `number` | ❌ | 0–100, My Courses mein progress bar |
| `enrolledDate` | `string` | ❌ | My Courses mein enrolled date |
| `onAction` | `(course) => void` | ✅ | Button click handler |

### Color System

Har course ka apna `color` hota hai (e.g., `#2e7d32`). Yeh color CSS variable `--card-color` mein inject hota hai:

```tsx
<div style={{ '--card-color': course.color }}>
```

Isse:
- Top border = course color
- Icon background = course color
- Enroll button = course color

Teeno ek saath automatically match karte hain, koi extra CSS nahi likhna.

---

## Data Flow

```
coursesData.ts
      │
      ├── featuredCourses ──→ TypingCourseLanding.tsx (Public, featured only)
      │                              ↓
      │                        Search filter lagata hai
      │                              ↓
      │                        <CourseCard onAction={alert} />
      │
      └── allCourses ────────→ UserDashboard.tsx (Logged-in users, all courses)
                                       ↓
                              isCoursePurchased() check karta hai
                                       ↓
                         <CourseCard isPurchased onAction={navigate/enroll} />
```

---

## Payment Flow (Dashboard)

1. User "Enroll Now" click karta hai
2. `handleEnrollNow(course)` call hota hai → `PaymentModal` open hota hai
3. Payment complete hone pe `purchaseCourse(course)` call hota hai (CourseContext)
4. Course `purchasedCourses` array mein aa jaata hai
5. Ab button "▶ Continue" dikhata hai, click pe course page pe navigate karta hai

---

## Course Routes

```
/courses/complete-typing-course
/courses/ssc-cgl
/courses/ssc-chsl
/courses/rrb-ntpc
/courses/supreme-court
/courses/banking-exam
/courses/junior-assistant
/courses/superintendent
/courses/allahabad-high-court
/courses/up-police
/courses/bihar-police
/courses/aiims-crc
```

Route id, `coursesData.ts` mein defined `id` field se match karta hai.

---

## Quick Reference — Kya Karna Hai

| Task | Kya karo |
|------|----------|
| Naya course add karo | `coursesData.ts` mein object add karo |
| Course price change karo | `coursesData.ts` mein `price` update karo |
| Course landing page pe dikhao | `featured: true` karo |
| Course landing page se hatao | `featured: false` karo |
| Course ka color change karo | `color` field update karo |
| Course description update karo | `description` field update karo |
