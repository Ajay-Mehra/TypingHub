# Complete Typing Course — How It Works

## Overview

30 levels mein divided ek complete typing course jo beginner ko exam-ready banata hai.
Teen phases hain — har phase mein UI aur difficulty alag hai.

---

## Architecture

```
src/
├── data/levels/
│   ├── level1.json    ← Level ka data (practice text, targetKeys, fingerHints)
│   ├── level2.json
│   └── ... level30.json
├── pages/courses/
│   ├── CompleteTypingCourse.tsx     ← Level selector (30 levels ka grid)
│   └── CompleteTypingCourseLevel.tsx ← Actual practice UI
```

---

## How a Level Works

### Route
```
/courses/complete-typing-course/level/1
/courses/complete-typing-course/level/15
```

### Data Loading
`CompleteTypingCourseLevel.tsx` `levelId` URL param se level number uthata hai aur dynamically JSON import karta hai:
```js
const levelModule = await import(`../../data/levels/level${id}.json`);
```

### JSON File Structure
```json
{
  "level": 1,
  "phase": 1,
  "title": "Left Hand Home Row",
  "subtitle": "Learn A S D F keys",
  "duration": "10–15 min",
  "targetKeys": ["a", "s", "d", "f"],
  "allowedKeys": ["A","S","D","F"],
  "targetAccuracy": 70,
  "targetWPM": 10,
  "fingerHints": {
    "a": { "finger": "left-pinky", "color": "#8e24aa", "label": "Left Pinky" }
  },
  "practice": [
    "asdf asdf",
    "sad dad fad"
  ]
}
```

### Progress Tracking
localStorage mein save hota hai:
```json
{
  "completedLevels": [1, 2, 3],
  "currentLevel": 4,
  "overallProgress": 10
}
```

---

## 3 Phase System

### Phase 1 — Virtual Keyboard (Level 1–10)
- Virtual keyboard dikhta hai — next key highlight hoti hai
- Finger color hints dikhte hain (left pinky = purple, index = orange etc.)
- Practice text chhota — 5-15 words, specific keys only
- UI: Upar practice text, neeche virtual keyboard
- **Goal:** Finger placement seekhna bina keyboard dekhe

### Phase 2 — Highlighted Passage (Level 11–20)
- Virtual keyboard band ho jaata hai
- Passage character-by-character highlight hota hai (typing engine style)
- Neeche textarea — user type kare
- Practice text medium — 30-50 words, all rows mixed
- **Goal:** Passage dekh ke type karna seekhna

### Phase 3 — Full Typing Engine (Level 21–30)
- Poora TypingEngine component use hota hai
- Timer, WPM, accuracy, backspace tracking
- 100-200 word passages — govt exam style
- **Goal:** Real exam conditions mein practice

---

## Level-by-Level Plan

### Phase 1 — Virtual Keyboard (Level 1–10)

| Level | Title | Keys | Practice Focus |
|-------|-------|------|---------------|
| 1 | Left Hand Home Row | A S D F | Left hand only |
| 2 | Right Hand Home Row | J K L ; | Right hand only |
| 3 | Full Home Row | A S D F J K L ; | Both hands combined |
| 4 | Top Row Left | Q W E R T | Left top row |
| 5 | Top Row Right | Y U I O P | Right top row |
| 6 | Full Top Row | Q-P | All top row keys |
| 7 | Bottom Row Left | Z X C V B | Left bottom row |
| 8 | Bottom Row Right | N M , . / | Right bottom row |
| 9 | All Rows Mixed | All letters | Short mixed words |
| 10 | Home Row Revision | A-; focus | Speed building |

### Phase 2 — Highlighted Passage (Level 11–20)

| Level | Title | Focus |
|-------|-------|-------|
| 11 | Capital Letters | Shift key practice |
| 12 | Numbers Row | 1-0 with Shift for symbols |
| 13 | Punctuation | . , ! ? : ; |
| 14 | Home Row Words | Meaningful word practice |
| 15 | Top Row Words | wrote, quite, type, power |
| 16 | Bottom Row Words | move, name, combine |
| 17 | Short Sentences | All rows, 15-20 words |
| 18 | Numbers in Sentences | "Level 3 has 25 marks" |
| 19 | Medium Paragraphs | 30-40 words |
| 20 | Speed Challenge | 50 words, accuracy focus |

### Phase 3 — Full Typing Engine (Level 21–30)

| Level | Title | Focus |
|-------|-------|-------|
| 21 | Easy Passage | 50 words, no pressure |
| 22 | Medium Passage | 75 words |
| 23 | Government Style | Official language text |
| 24 | Numbers + Special Chars | Mixed content |
| 25 | Speed Target 25 WPM | 100 words |
| 26 | Accuracy Target 95% | Error reduction focus |
| 27 | Govt Terminology | SSC/RRB style vocabulary |
| 28 | Long Passage | 150 words |
| 29 | Full Mock Test | 200 words, timed |
| 30 | Final Exam | SSC pattern, 10 minutes |

---

## Finger Color Coding (Phase 1)

| Finger | Color | Keys |
|--------|-------|------|
| Left Pinky | Purple `#8e24aa` | A, Q, Z |
| Left Ring | Blue `#1976d2` | S, W, X |
| Left Middle | Green `#2e7d32` | D, E, C |
| Left Index | Orange `#e65100` | F, G, R, T, V, B |
| Right Index | Orange `#e65100` | J, H, U, Y, M, N |
| Right Middle | Green `#2e7d32` | K, I, , |
| Right Ring | Blue `#1976d2` | L, O, . |
| Right Pinky | Purple `#8e24aa` | ;, P, / |

---

## Phase Transition Logic (in CompleteTypingCourseLevel.tsx)

```js
// Virtual keyboard show karo sirf Phase 1 mein
const showVirtualKeyboard = levelNumber <= 10;

// Highlighted passage show karo Phase 2 mein
const showHighlightedPassage = levelNumber >= 11 && levelNumber <= 20;

// Full typing engine Phase 3 mein
const showTypingEngine = levelNumber >= 21;
```

---

## Adding New Level Data

1. `src/data/levels/level{N}.json` file banao
2. Structure follow karo (upar dekho)
3. `practice` array mein strings add karo — har string ek practice line hai
4. `targetKeys` mein woh keys jo is level mein focus hain
5. `fingerHints` mein har key ke liye finger info
6. `CompleteTypingCourse.tsx` mein level title/subtitle update karo

---

## DEV Mode — All Levels Unlocked

`CompleteTypingCourse.tsx` mein abhi sabhi levels unlocked hain development ke liye:

```js
// completedLevels: 1-29 already complete → level 30 tak sab unlock
completedLevels: Array.from({ length: 29 }, (_, i) => i + 1)
```

Production mein yeh hata dena — user ko sequentially complete karna padega.
