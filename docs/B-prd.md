# Deliverable B: Product Requirements Document

Product: **Nihon Journey** (working title). Project ID `nihon-journey`. Version 1.0 spec, 2026-12-08.

## 1. Product vision
A virtual Japan that teaches Japanese as you explore it. The learner arrives at Narita as a first-time visitor and, chapter by chapter, becomes someone who can live and work in Japan. The destination is functional proficiency and JLPT N5 to N2; the journey is the classroom. Travel phrases are the entry point, not the ceiling: the same world carries the full curriculum (Deliverable C), including complementary environments where travel scenes cannot.

Single learner, personal use, English native speaker, absolute beginner, 60-90 minutes a day, mobile first, offline first, no backend, no paid services.

## 2. Learner persona
**Primary (only) persona, "Arjun the architect":** English-speaking enterprise commerce (SAP Commerce) architect, studies daily on a phone, learns best from visual, contextual, auditory, interactive material, wants situations before rules, travels to Japan in the future, and wants professional Japanese in a separate track.
Secondary context: studies in short blocks on commutes and a long block at home; offline on flights and trains.

## 3. Scope
In scope: all 18 core screens, chapters 1 to 5, professional track, JLPT N5 to N2 mapping, SRS, backup and restore, PWA. Out of scope: accounts, multi-user, social features, server sync, paid AI, teacher tools. Optional: runtime AI helper (REQ-AI-001).

## 4. Functional requirements
IDs are stable. Priority: M = must, S = should, C = could.

### Onboarding and profile (ONB, PRF)
| ID | Requirement | Pri |
|---|---|---|
| REQ-ONB-001 | First launch runs onboarding: welcome, daily time budget (60/75/90 min), goal dates for N3 and N2 (defaults July and December 2027), audio check (Japanese voice available), storage check | M |
| REQ-ONB-002 | Onboarding offers a 3-minute "sound check" listening demo before any reading | S |
| REQ-ONB-003 | Onboarding prompts to install the app (Add to Home Screen on iOS, install prompt on Android) and explains why (storage) | M |
| REQ-PRF-001 | Learner profile stores name, time budget, goal dates, romaji/furigana preferences, audio speed default, theme | M |
| REQ-PRF-002 | Profile edits never reset progress | M |

### Journey and map (JNY)
| ID | Requirement | Pri |
|---|---|---|
| REQ-JNY-001 | Journey map shows Japan with five chapters, cities, destination nodes, locked/unlocked/mastered states | M |
| REQ-JNY-002 | Each destination opens a location card (summary, objectives, estimated minutes, mastery state) | M |
| REQ-JNY-003 | Unlocking follows mastery rules (REQ-GAM-001), never completion count alone | M |
| REQ-JNY-004 | Revisit mode lets any unlocked destination be replayed with new variations | S |
| REQ-JNY-005 | Complementary environments (language school, ward office, clinic, office) appear on the map where travel scenes cannot carry a topic | M |

### Learning activities (LRN)
| ID | Requirement | Pri |
|---|---|---|
| REQ-LRN-001 | Scene flow stages: Explore, Observe, Listen, Understand, Interact, Practise, Retain, Progress | M |
| REQ-LRN-002 | Explore shows an illustrated or photographic location with tappable objects, signs, and people | M |
| REQ-LRN-003 | Observe presents words with image first; English hidden until tapped; reading shown as kana (with optional furigana over kanji) | M |
| REQ-LRN-004 | Listen provides normal and slow playback, replay, and loop on every spoken item | M |
| REQ-LRN-005 | Understand shows graded dialogues with line-by-line reveal of reading and gloss | M |
| REQ-LRN-006 | Interact runs branching conversations; wrong or impolite choices cause in-scenario consequences, then a retry path | M |
| REQ-LRN-007 | Practise supports: image recognition, audio recognition, matching, sentence building, listening discrimination, cloze, sign reading, response selection, shadowing, speaking, recall | M |
| REQ-LRN-008 | Each lesson declares explicit learning objectives shown before and checked after | M |
| REQ-LRN-009 | New-item budget per session enforced (REQ-SRS-004) | M |
| REQ-LRN-010 | Every exercise has one unambiguous correct answer or an explicit accepted-answer list | M |
| REQ-LRN-011 | Session planner builds the daily plan for the time budget: reviews first, then new content, then a free-exploration slot | M |

### Writing systems and kanji (KNJ, KNA)
| ID | Requirement | Pri |
|---|---|---|
| REQ-KNA-001 | Hiragana and katakana trainer: audio, mora timing, dakuten, handakuten, small kana, long vowels, geminates | M |
| REQ-KNA-002 | Romaji support that is removable per learner and phased out by a configurable schedule (default: off for known kana after Chapter 1) | M |
| REQ-KNA-003 | Japanese keyboard input practice with an in-app kana IME fallback when the device keyboard is not Japanese | S |
| REQ-KNJ-001 | Each kanji record holds character, meaning, readings (on/kun), examples, stroke order, exercises, contexts, review intervals | M |
| REQ-KNJ-002 | Kanji are taught reading and recognition first; handwriting practice optional | M |
| REQ-KNJ-003 | Stroke order shown with animation from KanjiVG data | S |
| REQ-KNJ-004 | Furigana can be toggled globally and per scene | M |

### Grammar, vocabulary (GRM, VOC)
| ID | Requirement | Pri |
|---|---|---|
| REQ-GRM-001 | Grammar notes open after exposure in a scene; each note links back to example lines | M |
| REQ-GRM-002 | Conjugation drills for verbs and adjectives with register labels | M |
| REQ-GRM-003 | Politeness register tag on every sentence (casual, polite, honorific, humble, business) | M |
| REQ-VOC-001 | Vocabulary traceable to level, chapter, destination, scenario, exercises, review schedule | M |
| REQ-VOC-002 | Confusable items are separated at introduction and contrasted later | S |

### Listening, speaking, reading, writing (LST, SPK, RDG, WRT)
| ID | Requirement | Pri |
|---|---|---|
| REQ-LST-001 | Listening Lab: minimal pairs (vowel length, geminates, voicing, ん, pitch) | M |
| REQ-LST-002 | Announcement simulator with transport and airport announcements at graded speed | M |
| REQ-SPK-001 | Shadowing: play line, record learner, replay both, self-rate | M |
| REQ-SPK-002 | Optional speech recognition transcription check where supported; UI states clearly that it is transcription, not pronunciation scoring | S |
| REQ-SPK-003 | If recognition is unavailable the same activity falls back to shadowing | M |
| REQ-RDG-001 | Reading content: signs, menus, tickets, notices, messages, stories, articles, workplace text, graded by level | M |
| REQ-WRT-001 | Writing tasks: kana input, sentence construction, short messages, practical forms, emails | M |
| REQ-WRT-002 | Free-text answers are checked against accepted-answer lists with normalisation (kana variants, spaces, punctuation) | M |

### Review centre and SRS (SRS)
| ID | Requirement | Pri |
|---|---|---|
| REQ-SRS-001 | Each item has separate schedules per skill: recognise, recall, listen, produce | M |
| REQ-SRS-002 | Scheduler is a documented algorithm (FSRS-style); parameters stored in settings; deterministic and testable | M |
| REQ-SRS-003 | Old items reappear inside new scenes (interleaving) | M |
| REQ-SRS-004 | Defaults: up to 12 new words, 1 grammar point, 3 kanji per session; adjustable | M |
| REQ-SRS-005 | Weakness tracking: recurring mistakes raise review frequency and trigger remedial mini-scenes | M |
| REQ-SRS-006 | Review Centre shows due counts by skill, leech list, forecast | M |

### Progress, JLPT, mastery (PRG, JLP, GAM)
| ID | Requirement | Pri |
|---|---|---|
| REQ-GAM-001 | A destination unlocks only when mastery thresholds for its required items are met (default: 80% of required items at "learned" state, 2 successful reviews, scenario pass with no more than 2 critical errors) | M |
| REQ-GAM-002 | Mastery score per item, per skill, per destination, per level | M |
| REQ-GAM-003 | XP, streaks, travel stamps, collectible memories, achievements exist but never gate content | M |
| REQ-GAM-004 | Streak freeze and rest days; missing a day never deletes progress | S |
| REQ-GAM-005 | Adaptive difficulty: simplify input after struggle, raise complexity after ease, reintroduce forgotten items | M |
| REQ-JLP-001 | JLPT Progress screen shows coverage per level against the reconstructed lists, labelled as reconstructed | M |
| REQ-JLP-002 | Target-date tracker shows hours needed (as ranges), hours logged, projected date from measured pace, with an honest "not on track" state | M |
| REQ-JLP-003 | Mock sections at N5 to N2 style (vocabulary, grammar-reading, listening) written as original items | S |

### Professional track (PRO)
| ID | Requirement | Pri |
|---|---|---|
| REQ-PRO-001 | Professional track appears as a parallel lane; modules unlock by general-proficiency thresholds | M |
| REQ-PRO-002 | Modules cover: self-introduction, role explanation, project discussion, meetings, technical questions, problem reports, requirements, status updates, emails, client communication, architecture discussion, estimates and timelines | M |
| REQ-PRO-003 | IT and SAP Commerce glossary with registers (business, keigo) | M |
| REQ-PRO-004 | Email composer exercises with templates and checks | S |

### Data (DAT, BKP)
| ID | Requirement | Pri |
|---|---|---|
| REQ-DAT-001 | Static content separated from learner progress | M |
| REQ-DAT-002 | Content is versioned JSON in packs; new packs load without code change | M |
| REQ-DAT-003 | All learner data stored in IndexedDB | M |
| REQ-DAT-004 | Schema migrations versioned and tested | M |
| REQ-BKP-001 | Export complete learner data to a single JSON file; import restores it | M |
| REQ-BKP-002 | Import validates schema version and checksum, shows a diff summary, and requires confirmation before overwrite | M |
| REQ-BKP-003 | Auto-reminder to export every 7 days and after milestones | M |
| REQ-BKP-004 | Optional auto-export to a user-chosen file via the File System Access API where supported | C |

### Audio (AUD)
| ID | Requirement | Pri |
|---|---|---|
| REQ-AUD-001 | Audio source priority: bundled licensed clip, then device TTS | M |
| REQ-AUD-002 | Every bundled clip has a manifest entry with source, speaker, licence | M |
| REQ-AUD-003 | A voice check screen reports whether a Japanese TTS voice is available | M |
| REQ-AUD-004 | Subtle sound effects and environment ambience are optional and mutable | S |

### Optional AI (AI)
| ID | Requirement | Pri |
|---|---|---|
| REQ-AI-001 | Runtime AI is optional and off by default. No core feature depends on it. If added later, a user-supplied key is stored locally only | C |

### Screens (SCR) and settings (SET)
| ID | Requirement | Pri |
|---|---|---|
| REQ-SCR-001 | The 18 screens in section 7 exist and are reachable by the navigation in section 6 | M |
| REQ-SET-001 | Settings: audio, furigana, romaji, theme, motion, text size, SRS parameters, notifications reminders (in-app only), storage and persistence status, about and attributions | M |

## 5. Non-functional requirements
| ID | Requirement |
|---|---|
| NFR-HOST-001 | Static hosting on GitHub Pages; no backend, database server, or recurring cost |
| NFR-PWA-001 | Installable PWA with manifest, icons, service worker |
| NFR-OFF-001 | After first load and chapter download, all learning features except optional speech recognition work offline |
| NFR-PERF-001 | First contentful paint under 2 s and interactive under 3.5 s on a mid-range phone on 4G (measured with Lighthouse in CI, informative target) |
| NFR-PERF-002 | Initial JS under 200 KB gzipped; content loaded per pack |
| NFR-SIZE-001 | Total deployed site under 300 MB; individual pack under 40 MB |
| NFR-A11Y-001 | WCAG 2.2 AA for contrast, focus, target size (44 px), reduced motion, screen-reader labels, text scaling to 200% |
| NFR-MAINT-001 | TypeScript strict mode, unit tests for scheduler, schema, migration, backup |
| NFR-SEC-001 | No third-party scripts, no analytics, no network calls at runtime other than static asset fetches |
| NFR-PRIV-001 | No personal data leaves the device |
| NFR-LIC-001 | CI fails if an asset lacks a licence manifest entry |
| NFR-COMPAT-001 | Latest two major versions of Chrome Android and Safari iOS; desktop Chrome and Safari for development |
| NFR-I18N-001 | UI in English; learning content in Japanese with English glosses |

## 6. Navigation structure
Bottom tab bar (5): **Today**, **Journey**, **Review**, **Progress**, **More**.
- Today: daily dashboard, resume, session plan.
- Journey: map, destination selection, location experience, travel journal.
- Review: review centre, listening lab, kanji, vocabulary.
- Progress: JLPT progress, achievements, professional track.
- More: settings, backup and restoration, grammar library, about.

## 7. Screens (summary; details in Deliverable E)
1 Onboarding · 2 Learner profile · 3 Daily learning dashboard · 4 Japan journey map · 5 Destination selection · 6 Interactive location experience · 7 Vocabulary learning · 8 Listening practice · 9 Conversation practice · 10 Grammar explanations · 11 Kanji learning · 12 Review centre · 13 JLPT progress · 14 Professional Japanese · 15 Achievements · 16 Travel journal · 17 Settings · 18 Data backup and restoration.

## 8. Learning workflows
1. **Daily session (default 75 min):** reviews (about 15 min) then new scene (about 30 min) then kanji and kana (about 10 min) then listening or speaking (about 10 min) then free exploration or professional track (about 10 min).
2. **Scene workflow:** Explore, Observe, Listen, Understand, Interact, Practise, then a mastery check; items enter SRS on first correct recall.
3. **Weak-spot loop:** repeated errors create a remedial mini-scene that appears within the next two sessions.
4. **Gate workflow:** the map evaluates mastery for each locked node nightly (on app open) and unlocks when REQ-GAM-001 passes.

## 9. Gamification rules
- XP rewards effort and accuracy; XP never unlocks content.
- Streak: daily goal is minutes studied; rest days allowed; streak freezes earned weekly.
- Travel stamps: one per mastered destination. Collectible memories: illustrated cards unlocked by scenario outcomes. Achievements: conversation, culture, consistency.
- Mastery levels per item: new, seen, learning, reviewing, mastered. A destination is "mastered" when its required items are mastered.
- Adaptive difficulty: after 3 consecutive misses on an item, the next presentation adds scaffold (audio slow, image, furigana); after 5 consecutive correct first-try answers, scaffold is removed.

## 10. Offline requirements
- App shell and the current chapter pack precached; other packs downloadable and removable.
- IndexedDB writes are local; no queue is needed because there is no server.
- A storage panel shows used space, persistence status, and last backup date.
- On iOS the app asks the learner to install to the Home Screen and warns about Safari's seven-day eviction in the browser tab.

## 11. Data requirements
See Deliverable F section 7 (schemas) and `handoff/part-04-ux-technical-data.json`. Entities: Learner, Journey, Region, City, Destination, Scenario, Lesson, Objective, Vocabulary, Kanji, Grammar, Sentence, Dialogue, Audio, Image, Exercise, Assessment, ReviewSchedule, Progress, Mastery, Achievement, Session, ProfessionalModule.

## 12. User stories and acceptance criteria
| ID | Story | Acceptance criteria |
|---|---|---|
| US-001 | As a beginner I want to start at Narita so the journey begins at once | Given a fresh install, when I finish onboarding, then Chapter 1 scene 1 opens and no other chapter is unlocked |
| US-002 | I want to hear every Japanese line at two speeds | Every audio control offers normal and slow; both play without network after the pack is downloaded |
| US-003 | I want to learn words from pictures, not translations | Observe shows image and Japanese first; English appears only after a tap and is logged as a "peek" that lowers mastery credit |
| US-004 | I want conversations that react to my choices | Given a cashier asks about a bag, when I choose an impolite or wrong reply, then the cashier reacts and I get a retry; the choice is logged |
| US-005 | I want progress to need real understanding | Given I have clicked through all scenes without passing the mastery check, then the next destination remains locked |
| US-006 | I want old words to return naturally | Given a word was learnt in Chapter 1, then it appears in a later scene's practice within its due window |
| US-007 | I want to restore my data after losing my phone | Given a valid export file, when I import it on a fresh install, then all progress, SRS state, and settings match the export (hash equal) |
| US-008 | I want to use the app on a plane | Given airplane mode, when I open the installed app, then the current chapter works fully |
| US-009 | I want honest JLPT progress | Given I set the N3 target to July 2027, then the screen shows hours needed as a range, hours logged, and a projected date; when off track, it says so |
| US-010 | I want professional Japanese to open gradually | Given general proficiency below the unlock threshold, then professional modules above that threshold stay locked and show the requirement |
| US-011 | I want to know when speaking features are only transcription | Given a speech check, then the result screen labels it "transcription check, not pronunciation scoring" |
| US-012 | I want to report wrong content | Given a content item, when I tap Report, then it is stored locally in a "content issues" list that can be exported |

### Acceptance criteria index
Machine-readable acceptance criteria with test hooks are in `handoff/part-05-sources-requirements-delivery.json` under `acceptance_criteria`.
