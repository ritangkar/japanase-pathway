# Deliverable E: UX/UI Specification

Mobile first. Baseline viewport 390 x 844 CSS px; scale up to tablet and desktop with a centred 480 px content column and a wider map. Contrast ratios below were computed for this spec (WCAG relative luminance).

## 1. Information architecture
```
Today ─ dashboard, session plan, resume
Journey ─ map → chapter → destination card → location experience → journal
Review ─ review centre, kanji, vocabulary, listening lab
Progress ─ JLPT progress, professional track, achievements
More ─ settings, backup and restoration, grammar library, attributions
```
Onboarding and profile are modal flows launched from first run and from More.

## 2. Screen inventory (18)
| # | Screen | Tab | Purpose | REQ |
|---|---|---|---|---|
| 1 | Onboarding | n/a | Set time budget, goals, audio and storage checks, install prompt | REQ-ONB-001 to 003 |
| 2 | Learner profile | More | Edit preferences and goals | REQ-PRF-001, 002 |
| 3 | Daily learning dashboard | Today | Today's plan, streak, due reviews, resume | REQ-LRN-011 |
| 4 | Japan journey map | Journey | Illustrated map of chapters and cities | REQ-JNY-001 |
| 5 | Destination selection | Journey | Location cards with state and objectives | REQ-JNY-002 |
| 6 | Interactive location experience | Journey | Eight-stage scene player | REQ-LRN-001 to 007 |
| 7 | Vocabulary learning | Review | Image-first word cards | REQ-LRN-003 |
| 8 | Listening practice | Review | Listening Lab and announcement simulator | REQ-LST-001, 002 |
| 9 | Conversation practice | Journey | Branching dialogue player | REQ-LRN-006 |
| 10 | Grammar explanations | More | Grammar library and in-scene notes | REQ-GRM-001 |
| 11 | Kanji learning | Review | Kanji cards, readings, stroke order | REQ-KNJ-001 to 004 |
| 12 | Review centre | Review | SRS queue, forecast, leeches | REQ-SRS-006 |
| 13 | JLPT progress | Progress | Coverage, hours, projected dates | REQ-JLP-001, 002 |
| 14 | Professional Japanese | Progress | Parallel track modules | REQ-PRO-001 to 004 |
| 15 | Achievements | Progress | Stamps, memories, achievements | REQ-GAM-003 |
| 16 | Travel journal | Journey | Illustrated log of outcomes and notes | REQ-GAM-003 |
| 17 | Settings | More | Audio, display, SRS, storage | REQ-SET-001 |
| 18 | Data backup and restoration | More | Export, import, reminders | REQ-BKP-001 to 004 |

## 3. Navigation
- Bottom tab bar with five tabs, each 56 px high, with icon and label; the active tab uses the blossom-deep accent and a filled icon.
- Scene player is full screen with a top progress bar; the back gesture asks to pause, never discards progress (state auto-saved after each exercise).
- Deep links (`#/journey/D202`) are supported for resume and for testing.
- A persistent mini-player appears when audio is running.

## 4. Design system

### 4.1 Palette (light theme)
| Token | Hex | Use | Contrast (computed) |
|---|---|---|---|
| `--paper` | #FFFFFF | Page background | n/a |
| `--blossom-50` | #FFF5F8 | Card background | ink on it 13.03:1 |
| `--blossom-200` | #F5B8CA | Illustration tint, borders | decorative only |
| `--blossom-400` | #E58AA3 | Illustration accents, selected fills | 2.47:1 on white: **never for text** |
| `--sakura-700` | #B23A5A | Primary action, links, active tab | 5.76:1 on white; white text on it 5.76:1 |
| `--ink` | #2B2B3A | Body text, headings | 13.91:1 on white |
| `--ink-soft` | #5B5B6E | Secondary text | 6.63:1 on white |
| `--matcha-700` | #2F6B3A | Success | 6.39:1 on white |
| `--torii-700` | #A8321F | Error and critical | 6.69:1 on white |
| `--indigo-700` | #3B4A7A | Info and Japanese-glossary accents | 8.58:1 on white |

Dark theme: background #1B1B26, text #F2F2F7 (15.28:1), accent #F5B8CA on dark 10.23:1. Theme follows system by default; a manual override exists.

### 4.2 Typography
- Japanese: **Noto Sans JP** for UI and exercises; **Noto Serif JP** for story and reading content. Both are SIL OFL fonts [V general knowledge; confirm in the font licence file before bundling]. Because full CJK fonts are large, bundle **subsets** generated at build time from the characters actually used in the content packs (WOFF2); fall back to system Japanese fonts.
- Latin: system UI font stack.
- Scale: 14 / 16 / 18 / 22 / 28 / 36. Japanese body text is 18 px minimum in scenes, with a user text-size slider (up to 200%).
- Furigana rendered with `<ruby>` at 55% size; toggle global, per scene, and per tap.
- Line height 1.6 for Japanese text, 1.4 for Latin.

### 4.3 Components
Button (primary, secondary, ghost, destructive), Tab bar, Top bar, Card, Location card, Map node, Progress ring, Linear progress, Chip (level, register, state), Toast, Bottom sheet (gloss, grammar note, settings), Dialog, Audio control (play, slow, loop, speed), Image tile (vocabulary), Choice list (multi-choice, response selection), Word bank (sentence building), Cloze input, Kana IME, Stroke order viewer, Waveform recorder, Dialogue bubble (speaker avatar, register chip), Timeline (journal), Stat tile, Streak calendar, Empty state, Skeleton.

### 4.4 Iconography and imagery
- Icons: a single open-licence icon set (to be chosen; licence check [U]); stroke 2 px.
- Illustrations: original SVG illustrations in the blossom palette for each location (commissioned or authored; **no copyrighted artwork or branded mascots**). Photography only from sources whose licence permits redistribution (for example Wikimedia Commons CC BY or CC BY-SA, or the learner's own photos); each photo has an attribution entry. Photo licensing is to be verified per image [U].
- Brand logos on shop signs (7-Eleven, FamilyMart, Lawson) are **not reproduced**; scenes use generic storefronts with invented names or abstracted marks. The vocabulary says コンビニ, and the scene teaches the chain names as text only.

### 4.5 Motion and sound
- Transitions: 200 to 300 ms ease-out; map pan and zoom with inertia; petals drifting on the dashboard (disabled under reduced motion).
- Sound: soft tap, success chime, ambience per location (station jingle-like tones are original and not copies of real melodies).
- All motion respects `prefers-reduced-motion`; all sound has a master mute and a "sound effects" toggle.

## 5. Interaction patterns
- **Tap to reveal:** Japanese, then reading, then English; each reveal is logged.
- **Audio:** single tap plays; long press loops; two-speed toggle (0.7x and 1.0x); audio never autoplays on scene entry without a first user gesture.
- **Branching dialogue:** choices appear as tappable Japanese phrases with optional reading; the NPC reacts with expression change, a line, and a consequence strip ("You got a bag", "The cashier looks puzzled").
- **Sentence building:** drag or tap tiles into slots; tiles include distractors from the confusable list.
- **Errors:** wrong answers show the correct form and a one-line why; errors never remove progress.

## 6. Core mobile layouts (wireframes)

### 6.1 Today (screen 3)
```
┌──────────────────────────────┐
│ Good evening          🔥 12d │
│ Chapter 2 · Tokyo            │
│ ┌──────────────────────────┐ │
│ │ Today's plan   75 min    │ │
│ │ ○ Reviews (18)   15 min  │ │
│ │ ○ Scene: Ramen shop 30   │ │
│ │ ○ Kanji (3 new)  10 min  │ │
│ │ ○ Listening Lab  10 min  │ │
│ │ [ Continue ]             │ │
│ └──────────────────────────┘ │
│ Weakest skill: listening     │
│ Last backup: 3 days ago      │
├──────────────────────────────┤
│ Today Journey Review Progress More │
└──────────────────────────────┘
```

### 6.2 Journey map (screens 4 and 5)
Illustrated Japan with five to six chapter regions. Nodes are circular with state: locked (grey outline), open (blossom-deep), mastered (matcha tick plus stamp). Tapping a node raises a bottom sheet (location card): title, one-line story, objectives, estimated minutes, mastery meter, "Start" or "Replay".

### 6.3 Scene player (screen 6)
Top: progress bar with eight stage dots. Middle: illustrated scene with tappable hotspots. Bottom: an action zone that changes by stage (Observe cards, Listen controls, dialogue choices, exercises). A small "Help" button opens the gloss sheet.

### 6.4 Vocabulary card (screen 7)
Large image, Japanese in large type, reading under it, a speaker button, slow-speaker button, "Show meaning" button, a "Peek" log on use, and "I know this" and "Show again" actions.

### 6.5 Kanji (screen 11)
Character at 96 px, meaning (hidden until tapped), on and kun readings with word examples, stroke animation, quiz buttons (recognise, read). Handwriting practice is behind a "Practise writing" toggle.

### 6.6 JLPT progress (screen 13)
Level tabs (N5 to N2); coverage bars for vocabulary, grammar, kanji; hours panel: "Logged 148 h · Estimated needed 575 to 1,000 h (third-party estimate)"; target date row with a projected date and an honest status chip (On track, At risk, Not feasible at current pace). A footnote links to the reconstruction note.

### 6.7 Backup (screen 18)
Primary "Export backup" button; last backup date and size; "Import backup" with a file picker; after import, a summary table showing differences and a confirm checkbox; a warning panel about iOS storage when not installed.

## 7. User journeys
1. **First run:** open URL → onboarding (time, goals, audio check, install prompt) → sound check demo → Chapter 1 scene D101 → first review created → first backup prompt on day 7.
2. **Daily session:** Today → Continue → reviews → scene stages → mastery check → stamp animation or "try again later" → session summary with XP and weakest skill.
3. **Offline flight:** open installed app → current chapter works → review runs offline → progress stored locally → export reminder on landing.
4. **Failing a gate:** scene check fails → remedial mini-scene suggested → items re-queued → retry offered next session; a locked node shows exactly which items are missing.
5. **Restore on new phone:** install app → onboarding offers "Restore from backup" → file picker → validation → diff summary → confirm → app opens at the same position.
6. **Professional track:** Progress → Professional → locked module shows the requirement → after unlock, module launches in the scene player with an Office background.

## 8. Accessibility
- WCAG 2.2 AA targets: contrast per section 4.1; touch targets at least 44 x 44 px; visible focus ring; logical focus order; every control labelled for screen readers; Japanese text marked with `lang="ja"`; furigana exposed via `<ruby>` with `<rt>`.
- Audio-first activities provide a text alternative toggle; visual-only activities provide described alternatives where feasible.
- Reduced motion, high-contrast option, text size slider (up to 200%), dyslexia-friendly font option [D].
- No timing pressure on first exposure; timed drills are optional and have a pause.
- Keyboard accessible for desktop testing.

## 9. Illustrative visual references
No copyrighted imagery is used or linked. Visual direction notes for the illustrator or generator:
- White space, a pale blossom wash, thin ink linework, subtle paper grain.
- Maps drawn as a stylised woodblock-inspired landscape, not a literal copy of any existing artwork.
- Scene illustrations: warm, slightly muted colours, human figures simplified, signage legible and authored by us.
- Avoid childish mascots, cartoon animals, or game-like neon.

## 10. States and empty cases
Loading (skeleton), offline (banner "Working offline"), content missing (pack not downloaded: offer download), audio unavailable (voice check panel), storage full (shows what to delete), import failure (explains which check failed), first run (no data), streak lost (no shaming, offers freeze or restart).
