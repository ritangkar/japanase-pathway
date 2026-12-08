# Deliverable A: Research Report

Project ID: `nihon-journey` · Spec date: 2026-12-08 · Scope: single learner, personal use, public static hosting.

Labels used throughout: **[V]** verified from a source retrieved in this research, **[R]** research-based recommendation, **[D]** design decision, **[U]** unverified or incomplete.

---

## 1. Palteca methodology research

### 1.1 What Palteca is [V]
- Palteca is a **Spanish-only** subscription app. Its method page offers the method only for Spanish and never mentions other languages (https://palteca.com/method). A travel blog states the same: "Palteca teaches Spanish and nothing else" (https://drifttravel.com/?p=64326).
- It is a paid product (monthly and annual subscriptions, per its App Store listing: https://apps.apple.com/us/app/6494988466).
- Founder story and positioning: a software engineer who failed with other apps and built a method around comprehensible input (https://palteca.com/?p=7487).
- **Consequence:** there is no "Palteca method for Japanese". This project adapts Palteca's *published principles*. Lesson structure, progression, and assessment are **our own design [D]**, because Palteca does not publish them.

### 1.2 Published principles (from https://palteca.com/method, read through a summarising fetch; re-check the original before relying on detail) [V]
| Area | What the page states | Citation status on the page |
|---|---|---|
| Comprehensible input | Learn through content you can understand, like a first language | Cites Krashen (1985) Input Hypothesis and Affective Filter |
| Entertaining and useful from day one | Content should be enjoyable and practical | No citation |
| Spaced repetition | Based on the forgetting curve | Cites Murre and Dros (2015) |
| Item limits per session | Limit new items | Cites Miller (1956) |
| Ordering of related items | Ordering matters | Cites Tinkham (1997) |
| Images for memory | "Optimizing memory with images" | Cites Bower (1970); no detail on app usage |
| Listening / minimal pairs | Overcome the brain's block toward similar new sounds | Cites Goto (1971), Lively et al. (1993), McClelland et al. (2002); all studies of Japanese learners of English /r/-/l/ |
| Grammar as accelerator | "Strategic grammar insights" | Cites Norris and Ortega (2000), Ellis (2006), Goo et al. (2015), Spada and Tomita (2010) |
| Von Restorff, elaborative encoding, practical tips, "Scientifically Proven" | Asserted | **No citation** |
| Lesson structure, progression, assessment | **Not described** | n/a |

Other sources agree on the headline features: spaced repetition with images ("visual mnemonics"), 100% target-language immersion with no translations from lesson one (https://spanishnewstoday.com/download-palteca-the-revolutionary-new-app-for-expats-to-learn-spanish_1000143112-a.html), and optional grammar (https://alternativeto.net/software/palteca/about).

### 1.3 Unverified or weak claims [U]
- "Scientifically proven" has no cited study of Palteca itself.
- In-text citation numbers do not match the reference list on the method page.
- A habit-building point cites a popular book, not peer-reviewed work.
- Third-party reviews are mixed (one reviewer says the method can be replicated with YouTube immersion material).

### 1.4 Methodology adaptation matrix [D]

| Palteca principle | Japanese adaptation | Application feature | Expected learning outcome |
|---|---|---|---|
| Comprehensible input | Every scene is built from i+1 input: known words plus a small number of new ones, supported by image, audio, and furigana. English glosses are hidden by default and revealed on demand | Scene viewer with tap-to-reveal gloss, graded dialogue, input-difficulty tag per line | Reading and listening without translating every word |
| Low affective filter | No timers on first exposure, no loss penalties, and a "listen only" mode; mistakes are shown as scenario consequences, not failures | Gentle feedback, optional hearts-free mode, no public ranking | Sustained 60-90 minute sessions without anxiety |
| Spaced repetition on the forgetting curve | FSRS-style scheduler per item *and per skill* (recognise, recall, listen, produce) | Review Centre; per-skill review cards | Retention across kana, vocabulary, kanji, grammar |
| Item limits per session | Cap on new items per session (default 8 to 12 new words, 1 grammar point, 3 kanji) tied to the 60-90 minute budget | Session planner with new-item budget | Avoids overload |
| Order of related items | Avoid introducing close synonyms or look-alike kana/kanji together; separate confusable items into later sessions, then contrast them deliberately | Confusable-pair queue; contrast drills | Fewer interference errors [R, see 1.5] |
| Images for meaning | Photo or illustration per concrete noun and scene object; abstract items use scenario imagery, not stock icons | Image-first vocabulary cards | Meaning without English-first translation |
| Minimal-pair listening | Japanese-specific contrasts: short/long vowels (おばさん/おばあさん), single/double consonants (かた/かった), voiced/unvoiced (かく/がく), ん types, pitch pairs (はし 箸/橋) | Listening Lab with minimal-pair discrimination | Better phoneme and mora discrimination |
| Grammar as optional accelerator | Grammar notes appear *after* the pattern has been met in a scene; learner can open "Why?" notes | Contextual grammar cards | Explicit knowledge that supports acquisition |
| Enjoyable, useful from day one | Real tasks from the first scene (immigration, ordering) | Journey scenes with consequences | Motivation and transfer |
| Palteca gaps: structure, progression, assessment | Designed from scratch (see Deliverables B-D) | Mastery gates, JLPT mapping, adaptive difficulty | Evidence-based progression |
| Japanese extras: kana, kanji, pitch, particles, conjugation, politeness | Dedicated scaffolds that sit inside scenes (see Deliverable C) | Kana trainer, kanji reading-first path, pitch cards, conjugation drills, register labels | Full-language coverage |

### 1.5 Comparison with acquisition research and limitations
The items below are from my background knowledge and **were not re-verified in this session [U]**; treat as hypotheses for the validation plan.
- **Comprehensible input alone is not sufficient.** Krashen's hypotheses are influential but contested. Output and interaction research (for example Swain's output hypothesis) argues speaking and writing practice matter. Palteca itself adds optional grammar. The design therefore includes shadowing, constructed responses, and branching conversation, not only input.
- **Explicit instruction helps adults.** Palteca cites Norris and Ortega (2000) and Spada and Tomita (2010) for grammar; that supports short, well-timed grammar notes.
- **Semantic clustering.** Studies of vocabulary learning (including Tinkham's line of work) are commonly read as showing that teaching closely related words together can slow learning. Palteca cites Tinkham for "ordering related items", but I could not verify its exact claim; the design above takes the cautious reading (separate confusables).
- **Minimal-pair evidence** cited by Palteca is for English /r/-/l/ with Japanese listeners. Transfer to English-speaking learners of Japanese is plausible but not demonstrated by the cited studies.
- **Japanese-specific limits.** CI is hard to apply to the writing system: kanji cannot be "picked up" from audio. Kanji needs explicit, spaced, reading-first teaching.
- **Pronunciation assessment cannot be done reliably in-browser** (see section 9).

---

## 2. Evidence and citations
All URLs are listed in `handoff/part-05-sources-requirements-delivery.json` under `content_sources` (sources) and `research.citations` in `handoff/part-01-project-research-methodology.json`. Key ones:
- Palteca: https://palteca.com/method, https://palteca.com/about, https://apps.apple.com/us/app/6494988466
- JLPT: https://www.jlpt.jp/e/about/points.html, https://jlpt.jp/e/guideline/testsections.html, https://jlpt.jp/e/faq/, https://jlpt.jp/e/about/cefr_reference.html
- FSI: https://webarchive.library.unt.edu/web/20210105072258/https://www.state.gov/foreign-language-training
- Storage: https://web.dev/articles/storage-for-the-web, https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria

## 3. Japanese pedagogy adaptation
Covered by the matrix in 1.4 and expanded in Deliverable C. Principles:
1. Sound first, then script. Kana is taught with audio and mora timing from the first hour; romaji is a removable scaffold (see C section 2.1).
2. Scene-first grammar. A pattern is met 3 or more times in context before its note is offered.
3. Reading before writing for kanji. Recognition and reading come first; handwriting is optional practice.
4. Register labelled everywhere (casual, polite, honorific, humble) so politeness is learnt as part of meaning.
5. Mastery over completion. Progress is gated by retrieval performance, not clicks.

## 4. JLPT curriculum research

### 4.1 Verified [V]
- The JLPT has five levels, N1 to N5. N4 and N5 measure basic Japanese learned mainly in class; N1 and N2 measure Japanese in a broad range of actual everyday scenes; N3 bridges the two (https://www.jlpt.jp/e/about/points.html).
- 2026 sittings: July 5 and December 6 (https://jlpt.jp/e/faq/). The December 2026 sitting has already taken place as of this spec date.
- For N3, N4 and N5, vocabulary is a separate section from grammar and reading; for N1 and N2 vocabulary, grammar and reading are one section (https://jlpt.jp/e/faq/). Listening is separate at every level. N2 listening is 50 minutes; N2 language/reading is 105 minutes; N3 splits 30 minutes vocabulary, 70 minutes grammar and reading, 40 minutes listening (https://jlpt.jp/e/guideline/testsections.html).
- Beginning July 2025, score reports include an official CEFR indication (per Wikipedia, https://en.wikipedia.com/wiki/JLPT), and the JLPT site has a CEFR reference page (https://jlpt.jp/e/about/cefr_reference.html). The level mapping used in this spec (N5 A1-A2, N4 A2, N3 B1, N2 B1-B2) is the commonly used textbook mapping; I did not verify it against the official page, so check it there [U].

### 4.2 Unavailable or unverified [U]
- The official "Summary of Linguistic Competence Required for Each Level" page was returning a **maintenance notice** on 2026-12-08 (https://jlpt.jp/e/about/levelsummary.html). Level competence statements in Deliverable C are therefore **paraphrased from the verified level descriptions above plus third-party summaries**, and must be re-checked against the official page.
- **No official vocabulary, kanji, or grammar lists exist since 2010.** One reconstruction site states the JLPT stopped publishing official lists in 2010 (https://www.nihongomaster.com/how-many-kanji). Counts differ between sources (for example N5 about 100 kanji and 800 words per https://www.tanos.co.uk/jlpt/aboutjlpt; 103 kanji per Nihongo Master). The project treats all counts as **ranges** and builds coverage from open lists (see C section 4), not from an official list.
- Official sample questions exist at https://www.jlpt.jp/e/samples/forlearners.html. Test items are copyrighted by the organisers (https://jlpt.jp/e/faq/), so the app **writes original practice items** in the JLPT *style* and does not copy real items.

### 4.3 Feasibility of the target dates [R]
Assumptions: today is 2026-12-08, no prior Japanese, 60-90 minutes per day every day, next sittings assumed on the first Sunday of July and December (**2027 dates not yet confirmed [U]**).

Study hours available:
| Window | Days | Hours at 60 min/day | Hours at 90 min/day |
|---|---|---|---|
| To July 2027 sitting (about 4 Jul) | about 208 | about 208 | about 312 |
| To December 2027 sitting (about 5 Dec) | about 362 | about 362 | about 543 |

Third-party hour estimates (not official; no official body publishes hours per JLPT level; table below is for learners without prior kanji knowledge, quoted from a JapanesePod101 article and a Wikipedia table, https://www.japanesepod101.com/blog/?p=6999 and https://en.wikipedia.com/wiki/JLPT): N4 575-1,000 h; N3 950-1,700 h; N2 1,600-2,800 h. For N5, sources range from about 150 to about 300 hours (https://www.tanos.co.uk/jlpt/aboutjlpt; https://onlinecourseing.com/?p=2053326). The US Foreign Service Institute puts Japanese in its hardest category, 88 weeks or 2,200 class hours, for **professional working proficiency**, which is a different target from JLPT (https://webarchive.library.unt.edu/web/20210105072258/https://www.state.gov/foreign-language-training).

Projection at a sustained 90 min/day (about 547 h/year; **my arithmetic from the unverified ranges**):
| Target | Learner's date | Hours needed (3rd-party) | Earliest realistic | Verdict |
|---|---|---|---|---|
| N5 | n/a | 150-300 | about mid-2027 | Achievable by the July 2027 sitting |
| N4 | n/a | 575-1,000 | about early 2028 to late 2028 | Borderline for December 2027 only at the low end |
| N3 | **July 2027** | 950-1,700 | about late 2028 to early 2030 | **Not feasible** by July 2027 (needs 3 to 5 times the available hours) |
| N2 | **December 2027** | 1,600-2,800 | about late 2029 to late 2031 | **Not feasible** by December 2027 |

**Design decision [D]:** the curriculum is **not compressed**. The app tracks your dates as *targets*, shows the hours shortfall honestly on the JLPT Progress screen, and shows a projected date from your actual measured pace. A learner who is a software professional with strong study habits may sit at the faster end of these ranges, but the 2027 dates for N3 and N2 would require far more than 90 minutes a day.

## 5. Language-learning resource analysis
See `handoff/part-05-sources-requirements-delivery.json` (`content_sources`) for the full per-resource record (name, URL, purpose, coverage, API or download, licence, attribution, restrictions, integration). Summary:

| Resource | Purpose | Licence (as found) | Use in this project |
|---|---|---|---|
| JMdict / EDICT (EDRDG) | Word meanings, readings, POS | CC BY-SA (current licence page says v4.0; some mirrors cite v3.0) | Build-time import of the subset used by lessons |
| KANJIDIC2 (EDRDG) | Kanji meaning, readings, grade, JLPT tag, stroke count | CC BY-SA 4.0 per jmdict-simplified; older sources cite 3.0 | Build-time import |
| KanjiVG | Stroke order SVG | CC BY-SA 3.0 (https://kanjivg.tagaini.net/) | Stroke-order display |
| Kanji alive | Kanji animations, example audio | CC BY 4.0 (https://github.com/kanjialive/kanji-data-media) | Optional audio and animations |
| Tatoeba | Example sentences | Text CC BY 2.0 FR (some CC0); **audio varies per speaker** (https://tatoeba.org/oc/downloads) | Selected sentences only; per-sentence attribution record |
| jmdict-simplified | JSON conversion of JMdict and KANJIDIC | Derived files carry the original licence | Convenient build input |
| Browser TTS | Offline-where-available Japanese audio | Device feature | Default audio (see section 9) |

Excluded from the repo [D]: Marugoto, Japan Foundation course material (terms restrict reproduction to personal use and bar making audio available to third parties; https://marugoto.jpf.go.jp/en/sitepolicy/), NHK Easy News (no clear redistribution terms found [U]), and any JLPT test items.

## 6. Content licensing analysis [V unless marked]
- EDRDG files are CC BY-SA; the EDRDG licence page lists conditions including attribution wording and extra conditions for some fields (SKIP codes have their own licence; Four Corner and Pinyin data have separate permissions) (https://www.edrdg.org/edrdg/license.html). **Decision [D]:** do not import SKIP, Four Corner, or Pinyin fields.
- **Share-alike consequence:** any data file derived from JMdict, KANJIDIC2, or KanjiVG that is distributed must be released under the same or a compatible licence. Because the repo is public, the derived content packs in the repo are **CC BY-SA** and the repo's `LICENSE-CONTENT` says so. App source code can be MIT; content and code are licensed separately.
- Tatoeba text is CC BY 2.0 FR (attribution required); audio carries individual licences including CC BY-NC and some with no public licence. **Decision [D]:** bundle Tatoeba audio only where a clip's licence is CC BY or CC BY-SA and record speaker, ID, licence per clip; otherwise exclude it.
- **Original content** (dialogues, scenario text, exercises) is authored for this project. It is AI-assisted, then validated (Deliverable F section 12). Licence: CC BY-SA 4.0 for content, so it can sit with the derived data.
- The repo is **public**. Anything in the repo is effectively redistributed. This is why Marugoto and Japan Foundation material is excluded even though your use is personal.
- Personal use of the app does not remove obligations for content in a public repo; attribution is shown on an About screen and in `ATTRIBUTION.md`.
- This is not legal advice. Re-read the full licence texts before the first content release [U].

## 7. Technical architecture research [R unless marked]
Detailed in Deliverable F. Headline decisions:
- **Vite + TypeScript, no heavy framework.** A small component layer (Preact or Svelte) is recommended over React or Angular for startup speed and bundle size; Angular is rejected as too heavy for a single-learner offline app.
- **vite-plugin-pwa** (Workbox) for service worker and manifest; it precaches css, js and html by default and must be told to include other asset types via `globPatterns` (https://docsearch.algolia.com/mcp/docs/repo/vite-pwa/vite-plugin-pwa [V]). A GitHub Pages project site needs Vite's `base` set to the repo name (https://dev.to/iamfranco/deploy-react-vite-pwa-to-github-pages-35i [V]), and the manifest `start_url` and `scope` must match.
- **IndexedDB through the small `idb` wrapper** or Dexie; evaluate both in a spike [U].
- **GitHub Pages limits [V]:** published sites no larger than 1 GB, source repo recommended under 1 GB, deployments time out after 10 minutes, soft bandwidth limit 100 GB per month (https://docs.github.com/de/enterprise-cloud@latest/pages/getting-started-with-github-pages/github-pages-limits). The content budget is set at 300 MB total build size [D].

## 8. PWA feasibility analysis
- Static hosting on GitHub Pages is sufficient for a PWA: service worker, manifest, IndexedDB, Cache API all run client-side. Feasible [V in principle].
- Installability: Android Chrome installs from the manifest; iOS installs via "Add to Home Screen" [R; verify on device].
- **iOS storage risk [V]:** Safari applies a seven-day cap on script-writable storage (IndexedDB, service worker registration, Cache API) when the user does not interact with a site; home-screen web apps are exempt and have their own use counter (https://web.dev/i18n/ja/storage-for-the-web/; https://www.theregister.com/2020/03/26/apple_relax_were_not_totally/). Some developers reported data loss even for home-screen apps (https://bugs.webkit.org/show_bug.cgi?id=232302). **Design response [D]:** install to Home Screen on iOS, call `navigator.storage.persist()` where supported, auto-reminder to export a backup every 7 days, and keep JSON backup as the primary safety net.
- Quota: for WebKit apps on iOS 17 and macOS 14, an origin can store up to about 60% of disk, and a home-screen app uses the same origin quota (https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria [V]).

## 9. Browser capability limitations
| Capability | Finding | Design response |
|---|---|---|
| Speech recognition (`SpeechRecognition`) | Caniuse lists "partial support" in Chrome, Chrome for Android, Safari, and Safari on iOS (https://caniuse.com/speech-recognition [V]); another tracker lists it as limited availability (https://web-platform-dx.github.io/web-features-explorer/features/speech-recognition [V]). Historic WebKit report: not available in home-screen web apps (https://bugs.webkit.org/show_bug.cgi?id=225298 [V, 2021; re-test]). One report says Safari prompts about sending data to Apple and does not work offline (https://blog.addpipe.com/apple-speechanalyzer-api/ [V, single source]) | Speaking is **optional enhancement**. Core speaking practice is shadowing with self-assessment (record and compare). Recognition is used as a *transcription check only* |
| Pronunciation assessment | Web Speech returns text and confidence, not phoneme-level scores. **Transcription is not pronunciation assessment** | UI never claims a pronunciation score. It shows "heard as" text and says what that does and does not mean. Pitch-accent feedback is visual comparison of the learner's recorded contour to a reference, labelled experimental [D] |
| Speech synthesis (`speechSynthesis`) | Widely supported; Japanese voice availability varies. iOS regressions removed some ja-JP voices from `getVoices()` while text could still be spoken (https://bugs.webkit.org/show_bug.cgi?id=250665 [V]). Android may report `ja_JP` with an underscore (https://frontendfoc.us/link/52601/web [V]). Chrome desktop voices need network access (https://readium.org/speech/docs/WebSpeech.html [V]) | Detect voices with `/ja[-_]JP/`; show a "no Japanese voice" panel with instructions to install one; prefer bundled clips where licensed |
| Background audio | Not verified in this research [U] | Do not depend on background playback; test on device |
| Offline | Works via service worker and IndexedDB, subject to iOS eviction above | Precache the app shell and the current chapter pack; chapters downloadable on demand |

## 10. Risks and mitigations
See `handoff/part-05-sources-requirements-delivery.json` (`risks`). Top five:
1. **Date feasibility (high impact):** N3 and N2 2027 dates are not achievable at stated hours. Mitigation: honest projections, no compression.
2. **Content licensing in a public repo (high):** share-alike obligations and per-clip audio licences. Mitigation: licence manifest per asset, CI check blocks unlicensed files.
3. **iOS storage eviction (high):** loss of progress. Mitigation: install to Home Screen, persist request, periodic backup prompts.
4. **Content volume (high):** N2-level content is very large. Mitigation: content pipeline plus a coverage dashboard; release in packs; do not fake coverage.
5. **AI-authored Japanese errors (medium):** wrong readings or unnatural lines. Mitigation: validation pipeline (morphological readings check, native-review flag, learner "report issue" button).

## 11. Open research items [U]
- Official JLPT level summary (site down).
- 2027 JLPT dates, and whether and where the test is offered in your region (not yet checked); confirm the venue and dates when they are published.
- Full licence texts for JMdict, KANJIDIC2, KanjiVG.
- Background audio behaviour on iOS and Android.
- Current Palteca method page text read directly (the retrieved copy was summarised).
- Real-device test of `SpeechRecognition` in an installed iOS PWA.
