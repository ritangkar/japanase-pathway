#!/usr/bin/env python3
"""Builds handoff/part-0N-*.json from docs/*.md plus the inline structures below.

Run from the repo root:  python3 handoff/tools/build_handoff.py
Then:                    python3 handoff/tools/merge.py   (writes handoff/handoff.json)
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
OUT = ROOT / "handoff"
PROJECT_ID = "nihon-journey"
SPEC_VERSION = "1.0.0"
TOTAL_PARTS = 5


def read(name):
    return (DOCS / name).read_text(encoding="utf-8")


def table_rows(text, prefix):
    rows = []
    for line in text.splitlines():
        if line.startswith("| " + prefix):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            rows.append(cells)
    return rows


def expand_ids(text):
    """Extract grammar IDs, expanding 'G3-15 to G3-18' style ranges."""
    ids = []
    for m in re.finditer(r"(G\d)-(\d\d)(?:\s*(?:to|-)\s*(?:G\d-)?(\d\d))?", text):
        pre, a, b = m.group(1), int(m.group(2)), m.group(3)
        end = int(b) if b else a
        ids.extend(f"{pre}-{n:02d}" for n in range(a, end + 1))
    seen, out = set(), []
    for i in ids:
        if i not in seen:
            seen.add(i)
            out.append(i)
    return out


def envelope(part_no, name, body):
    return {
        "_meta": {
            "projectId": PROJECT_ID,
            "specVersion": SPEC_VERSION,
            "part": part_no,
            "totalParts": TOTAL_PARTS,
            "partName": name,
            "mergeInstructions": (
                "Run handoff/tools/merge.py. It loads part-01 to part-05, checks that every part has the same "
                "projectId and specVersion, merges top-level keys (keys must not collide), and writes "
                "handoff/handoff.json with a top-level 'parts' manifest."
            ),
        },
        **body,
    }


def dump(part_no, slug, body):
    data = envelope(part_no, slug, body)
    path = OUT / f"part-0{part_no}-{slug}.json"
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    json.loads(path.read_text(encoding="utf-8"))  # validity check
    print("wrote", path.name, path.stat().st_size, "bytes")


# --------------------------------------------------------------------------- parse markdown
curr = read("C-curriculum.md")
journey = read("D-journey-blueprint.md")
prd = read("B-prd.md")

grammar = []
for level, prefix, ncols in (("N5", "G5-", 5), ("N4", "G4-", 5), ("N3", "G3-", 4), ("N2", "G2-", 4)):
    for cells in table_rows(curr, prefix):
        if ncols == 5 and len(cells) == 5:
            gid, pat, reg, first, rec = cells
        elif len(cells) == 4:
            gid, pat, first, rec = cells
            reg = ""
        else:
            continue
        grammar.append({
            "id": gid, "level": level, "pattern": pat, "register": reg,
            "firstScene": first,
            "recycledIn": [s.strip() for s in re.split(r"[,;]", rec) if s.strip()],
        })

prof = []
for cells in table_rows(curr, "P"):
    if re.fullmatch(r"P\d\d", cells[0]) and len(cells) == 4:
        prof.append({"id": cells[0], "module": cells[1], "languageFocus": cells[2], "requires": cells[3]})

requirements = []
for cells in table_rows(prd, "REQ-"):
    if len(cells) == 3:
        requirements.append({"id": cells[0], "text": cells[1], "priority": cells[2]})
nfr = []
for cells in table_rows(prd, "NFR-"):
    if len(cells) == 2:
        nfr.append({"id": cells[0], "text": cells[1], "priority": "M"})
requirements.extend(nfr)

stories = []
for cells in table_rows(prd, "US-"):
    if len(cells) == 3:
        stories.append({"id": cells[0], "story": cells[1], "acceptance": cells[2]})
acceptance = [{"id": "AC-" + s["id"], "story": s["id"], "criteria": s["acceptance"], "testType": "e2e"} for s in stories]

# destinations ------------------------------------------------------------------------
CITY = {1: "Narita and Chiba", 2: "Tokyo", 3: "Kyoto", 4: "Osaka", 5: "Tokyo", 6: "Tokyo"}
CITY_OVERRIDE = {"D310": "Nara", "D512": "Hakone", "D513": "Sapporo", "D608": "Hiroshima"}
STAGE = {1: "S0-S1", 2: "S1-S2", 3: "S2", 4: "S2-S3", 5: "S3", 6: "S3-S4"}
CHAPTER_TITLE = {
    1: "Landing in Japan", 2: "Discovering Tokyo", 3: "Kyoto", 4: "Osaka",
    5: "Beyond the Tourist Experience", 6: "Living in Japan (added by design decision)",
}

dests = {}
current_ch = None
block_id = None
for line in journey.splitlines():
    m = re.match(r"## Chapter (\d)", line)
    if m:
        current_ch = int(m.group(1))
        block_id = None
        continue
    m = re.match(r"### (D\d{3}) (.+)", line)
    if m:
        block_id = m.group(1)
        dests[block_id] = {"id": block_id, "chapter": current_ch, "title": m.group(2).strip(), "blueprint": []}
        continue
    if line.startswith("## ") or line.startswith("---"):
        block_id = None
    if block_id and line.strip():
        dests[block_id]["blueprint"].append(line.rstrip())
    row = re.match(r"\| (D[56]\d\d) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+)(?: \| ([^|]+))? \|", line)
    if row and current_ch in (5, 6):
        did = row.group(1)
        dests[did] = {
            "id": did, "chapter": current_ch, "title": row.group(2).strip(),
            "blueprint": [f"Narrative: {row.group(3).strip()}", f"Key tasks: {row.group(4).strip()}",
                          f"Grammar: {row.group(5).strip()}"],
        }
        if row.group(6):
            dests[did]["unlockNote"] = row.group(6).strip()

ordered = sorted(dests.values(), key=lambda d: d["id"])
destinations = []
prev_by_ch = {}
for d in ordered:
    ch = d["chapter"]
    text = "\n".join(d["blueprint"])
    prev = prev_by_ch.get(ch)
    if prev is None:
        unlock = {"type": "chapter-gate", "requires": f"CH{ch-1:02d}-GATE" if ch > 1 else None}
    else:
        unlock = {"type": "mastery", "requires": prev, "rule": "M-DEFAULT"}
    prev_by_ch[ch] = d["id"]
    destinations.append({
        "id": d["id"],
        "chapter": f"CH{ch:02d}",
        "chapterTitle": CHAPTER_TITLE[ch],
        "city": CITY_OVERRIDE.get(d["id"], CITY[ch]),
        "title": d["title"],
        "stage": STAGE[ch],
        "grammar": expand_ids(text),
        "unlock": unlock,
        "mastery": {"rule": "M-DEFAULT", "minLearnedPct": 80, "minSuccessfulReviews": 2,
                    "maxCriticalErrors": 2, "listeningTask": True, "readingTask": True},
        "blueprint": d["blueprint"],
        "scenarioIds": [f"sc:{d['id']}"],
    })

chapters = []
for ch in range(1, 7):
    ids = [d["id"] for d in destinations if d["chapter"] == f"CH{ch:02d}"]
    chapters.append({
        "id": f"CH{ch:02d}", "title": CHAPTER_TITLE[ch], "stage": STAGE[ch], "destinations": ids,
        "gate": f"CH{ch:02d}-GATE",
        "gateRule": "Mixed scene of 20 to 30 earlier items plus a level-appropriate mock section (original items); thresholds in journey blueprint.",
    })

# scenarios: one record per destination, three fully written examples ---------------------
scenarios = []
for d in destinations:
    scenarios.append({
        "id": f"sc:{d['id']}", "destination": d["id"], "title": d["title"],
        "stages": ["explore", "observe", "listen", "understand", "interact", "practise", "retain", "progress"],
        "contentStatus": "outline",
        "grammar": d["grammar"],
        "notes": "Authored in the content pipeline from the destination blueprint; this record fixes IDs and links only.",
    })

FULL = {
    "sc:D102": {
        "contentStatus": "example-complete",
        "objectives": ["Answer routine immigration questions", "Say a number of days", "Name your lodging"],
        "dialogue": [
            {"speaker": "officer", "ja": "パスポートを見せてください。", "reading": "パスポートをみせてください。", "register": "polite"},
            {"speaker": "player", "ja": "はい、どうぞ。", "reading": "はい、どうぞ。", "register": "polite"},
            {"speaker": "officer", "ja": "日本へ来た目的は何ですか。", "reading": "にほんへきたもくてきはなんですか。", "register": "polite"},
            {"speaker": "player", "ja": "観光です。", "reading": "かんこうです。", "register": "polite"},
            {"speaker": "officer", "ja": "何日間いますか。", "reading": "なんにちかんいますか。", "register": "polite"},
            {"speaker": "player", "ja": "十四日間です。", "reading": "じゅうよっかかんです。", "register": "polite"},
            {"speaker": "officer", "ja": "どこに泊まりますか。", "reading": "どこにとまりますか。", "register": "polite"},
            {"speaker": "player", "ja": "東京のホテルです。", "reading": "とうきょうのホテルです。", "register": "polite"},
        ],
        "branching": [{"at": 2, "wrongChoice": "いいえ、いりません。", "consequence": "officer-clarifies-slowly"}],
    },
    "sc:D202": {
        "contentStatus": "example-complete",
        "objectives": ["Answer the cashier about a bag, heating, and payment", "Understand prices and quantities"],
        "dialogue": [
            {"speaker": "clerk", "ja": "いらっしゃいませ。袋はいりますか。", "reading": "いらっしゃいませ。ふくろはいりますか。", "register": "polite"},
            {"speaker": "player", "ja": "はい、お願いします。", "reading": "はい、おねがいします。", "register": "polite"},
            {"speaker": "clerk", "ja": "お弁当は温めますか。", "reading": "おべんとうはあたためますか。", "register": "polite"},
            {"speaker": "player", "ja": "はい、お願いします。", "reading": "はい、おねがいします。", "register": "polite"},
            {"speaker": "clerk", "ja": "お支払いはどうしますか。", "reading": "おしはらいはどうしますか。", "register": "polite"},
            {"speaker": "player", "ja": "現金でお願いします。", "reading": "げんきんでおねがいします。", "register": "polite"},
        ],
        "consequences": ["bag-added", "bento-heated", "paid-cash"],
    },
    "sc:D201": {
        "contentStatus": "example-complete",
        "objectives": ["Give your name for a reservation", "Understand breakfast times", "Handle a missing booking"],
        "dialogue": [
            {"speaker": "reception", "ja": "ご予約のお名前をお願いします。", "reading": "ごよやくのおなまえをおねがいします。", "register": "honorific"},
            {"speaker": "player", "ja": "アルジュンです。", "reading": "アルジュンです。", "register": "polite"},
            {"speaker": "reception", "ja": "はい、お待ちしておりました。朝食は七時から十時までです。",
             "reading": "はい、おまちしておりました。ちょうしょくはしちじからじゅうじまでです。", "register": "humble"},
        ],
    },
}
for s in scenarios:
    if s["id"] in FULL:
        s.update(FULL[s["id"]])

# --------------------------------------------------------------------------- PART 1
part1 = {
    "project": {
        "id": PROJECT_ID, "name": "Nihon Journey", "specVersion": SPEC_VERSION, "specDate": "2026-12-08",
        "summary": "Immersive, offline-first PWA that teaches Japanese (JLPT N5 to N2 plus professional track) through a virtual journey across Japan.",
        "scope": {"users": "single learner, personal use", "hosting": "GitHub Pages, public repository",
                  "backend": "none", "paidServices": "none", "repoContent": "code and licensed or original content, all in the repo"},
        "deliverables": ["docs/A-research-report.md", "docs/B-prd.md", "docs/C-curriculum.md",
                         "docs/D-journey-blueprint.md", "docs/E-ux-ui-spec.md", "docs/F-technical-architecture.md",
                         "handoff/handoff.json", "docs/H-claude-code-prompt.md"],
        "labels": {"V": "verified from retrieved source", "R": "research-based recommendation",
                   "D": "design decision", "U": "unverified or incomplete"},
    },
    "research": {
        "palteca": {
            "verifiedFacts": [
                "Palteca is a Spanish-only subscription app; its method page offers the method only for Spanish.",
                "Published principles: comprehensible input, affective filter, spaced repetition on the forgetting curve, item limits per session, ordering of related items, images for memory, minimal-pair listening, grammar as accelerator.",
                "The method page does not describe lesson structure, progression, or assessment.",
            ],
            "unverified": ["'Scientifically proven' has no cited study of Palteca itself",
                           "In-text citation numbers do not match the reference list",
                           "Von Restorff and elaborative encoding claims are uncited",
                           "The method page was read through a summarising fetch; re-read the original"],
            "consequence": "No Palteca method exists for Japanese; published principles are adapted and the rest is designed from scratch.",
        },
        "jlpt": {
            "verified": [
                "Five levels N1 to N5; N4/N5 basic Japanese learnt mainly in class; N1/N2 broad everyday scenes; N3 bridging level.",
                "2026 sittings were 5 July and 6 December.",
                "N3, N4, N5 have a separate vocabulary section; N1 and N2 combine vocabulary, grammar and reading.",
            ],
            "unavailable": ["Official summary of linguistic competence per level (site in maintenance on 2026-12-08)"],
            "listsPolicy": "No official vocabulary, kanji or grammar lists since 2010; lists are reconstructed and treated as ranges.",
        },
        "feasibility": {
            "asOf": "2026-12-08",
            "assumptions": ["No prior Japanese", "60 to 90 minutes every day", "Next sittings assumed first Sunday of July and December 2027 (unconfirmed)"],
            "hoursAvailable": {"toJuly2027": {"days": 208, "at60min": 208, "at90min": 312},
                               "toDecember2027": {"days": 362, "at60min": 362, "at90min": 543}},
            "thirdPartyHoursNeeded": {"N5": "150-300", "N4": "575-1000", "N3": "950-1700", "N2": "1600-2800"},
            "verdicts": {"N5": "achievable by July 2027",
                         "N4": "borderline for December 2027, low end only",
                         "N3": "not feasible by July 2027",
                         "N2": "not feasible by December 2027"},
            "fsiReference": "FSI category IV: about 88 weeks / 2200 class hours for professional working proficiency; not the same target as JLPT.",
            "decision": "Keep the learner's dates as targets, show the shortfall and a projected date, do not compress the curriculum.",
        },
        "citations": [
            {"id": "CIT-01", "title": "The Palteca Method", "url": "https://palteca.com/method"},
            {"id": "CIT-02", "title": "Meet Palteca", "url": "https://palteca.com/?p=7487"},
            {"id": "CIT-03", "title": "Palteca App Store listing", "url": "https://apps.apple.com/us/app/6494988466"},
            {"id": "CIT-04", "title": "JLPT: Select a suitable level", "url": "https://www.jlpt.jp/e/about/points.html"},
            {"id": "CIT-05", "title": "JLPT FAQ (2026 dates, sections)", "url": "https://jlpt.jp/e/faq/"},
            {"id": "CIT-06", "title": "JLPT test sections", "url": "https://jlpt.jp/e/guideline/testsections.html"},
            {"id": "CIT-07", "title": "JLPT CEFR reference", "url": "https://jlpt.jp/e/about/cefr_reference.html"},
            {"id": "CIT-08", "title": "FSI language categories (archived)", "url": "https://webarchive.library.unt.edu/web/20210105072258/https://www.state.gov/foreign-language-training"},
            {"id": "CIT-09", "title": "Web storage for the web (web.dev)", "url": "https://web.dev/articles/storage-for-the-web"},
            {"id": "CIT-10", "title": "MDN storage quotas and eviction", "url": "https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria"},
            {"id": "CIT-11", "title": "Can I use: Speech Recognition API", "url": "https://caniuse.com/speech-recognition"},
            {"id": "CIT-12", "title": "WebKit bug 250665 ja-JP voices", "url": "https://bugs.webkit.org/show_bug.cgi?id=250665"},
            {"id": "CIT-13", "title": "GitHub Pages limits", "url": "https://docs.github.com/de/enterprise-cloud@latest/pages/getting-started-with-github-pages/github-pages-limits"},
            {"id": "CIT-14", "title": "EDRDG licence statement", "url": "https://www.edrdg.org/edrdg/license.html"},
            {"id": "CIT-15", "title": "Tatoeba downloads and licence", "url": "https://tatoeba.org/oc/downloads"},
            {"id": "CIT-16", "title": "KanjiVG", "url": "https://kanjivg.tagaini.net/"},
            {"id": "CIT-17", "title": "Marugoto terms of use", "url": "https://marugoto.jpf.go.jp/en/sitepolicy/"},
            {"id": "CIT-18", "title": "Third-party JLPT hour estimates", "url": "https://www.japanesepod101.com/blog/?p=6999"},
            {"id": "CIT-19", "title": "vite-plugin-pwa docs index", "url": "https://docsearch.algolia.com/mcp/docs/repo/vite-pwa/vite-plugin-pwa"},
            {"id": "CIT-20", "title": "Deploy React Vite PWA to GitHub Pages", "url": "https://dev.to/iamfranco/deploy-react-vite-pwa-to-github-pages-35i"},
        ],
        "incomplete": [
            "Official JLPT level summary", "2027 JLPT dates and regional availability",
            "Full licence texts for JMdict, KANJIDIC2, KanjiVG",
            "Background audio behaviour on iOS and Android",
            "SpeechRecognition in an installed iOS PWA on current iOS",
            "Original Palteca method page read directly",
        ],
    },
    "methodology": {
        "name": "Palteca-principled Japanese immersion",
        "adaptationMatrix": [
            {"principle": "Comprehensible input", "adaptation": "i+1 scenes with image, audio, furigana; English hidden by default", "feature": "Scene viewer with tap-to-reveal", "outcome": "Reading and listening without translating each word"},
            {"principle": "Low affective filter", "adaptation": "No timers on first exposure, listen-only mode, consequences instead of failure screens", "feature": "Gentle feedback", "outcome": "Sustained 60 to 90 minute sessions"},
            {"principle": "Spaced repetition", "adaptation": "FSRS-style scheduler per item and per skill", "feature": "Review Centre", "outcome": "Retention across kana, vocabulary, kanji, grammar"},
            {"principle": "Item limits per session", "adaptation": "12 new words, 1 grammar point, 3 kanji by default", "feature": "Session planner", "outcome": "Avoids overload"},
            {"principle": "Order of related items", "adaptation": "Separate confusables at introduction, contrast later", "feature": "Confusable queue", "outcome": "Less interference"},
            {"principle": "Images for meaning", "adaptation": "Image-first cards for concrete items", "feature": "Vocabulary cards", "outcome": "Meaning without English first"},
            {"principle": "Minimal-pair listening", "adaptation": "Vowel length, geminates, voicing, ん, pitch pairs", "feature": "Listening Lab", "outcome": "Better mora and phoneme discrimination"},
            {"principle": "Grammar as accelerator", "adaptation": "Notes after exposure, linked to examples", "feature": "Contextual grammar cards", "outcome": "Explicit knowledge supporting acquisition"},
            {"principle": "Enjoyable and useful from day one", "adaptation": "Real tasks from first scene", "feature": "Journey scenes with consequences", "outcome": "Motivation and transfer"},
        ],
        "japaneseExtras": ["kana trainer with mora timing", "reading-first kanji path", "pitch accent awareness", "particle and conjugation drills", "register labels on every sentence"],
        "limitations": ["Comprehensible input alone is contested; output and interaction practice added",
                        "Minimal-pair evidence cited by Palteca concerns Japanese learners of English",
                        "Kanji cannot be acquired from audio; explicit spaced teaching required",
                        "Browser pronunciation scoring is not available"],
    },
    "learner_profile": {
        "nativeLanguage": "English", "level": "absolute beginner", "dailyMinutes": [60, 90],
        "preferredStyle": ["visual", "contextual", "auditory", "interactive"],
        "technology": ["mobile first", "offline capable", "fast", "clean"],
        "background": "SAP Commerce / enterprise commerce architecture",
        "targets": [
            {"level": "N5", "date": None, "note": "foundation"},
            {"level": "N4", "date": None, "note": "elementary"},
            {"level": "N3", "date": "2027-07", "feasibility": "not feasible at stated hours"},
            {"level": "N2", "date": "2027-12", "feasibility": "not feasible at stated hours"},
        ],
    },
    "learning_objectives": {
        "skills": ["conversation", "listening", "reading", "writing and typing", "hiragana and katakana", "kanji recognition and reading",
                   "grammar and sentence construction", "pronunciation and discrimination", "practical travel Japanese", "professional Japanese"],
        "successDefinition": [
            "Install on phone", "Start at Narita", "Progress through Japan", "Learn with images, audio, contexts and conversations",
            "Build vocabulary", "Understand grammar", "Read kana and kanji", "Listen to native Japanese",
            "Speak and construct sentences", "Use Japanese in everyday situations", "Prepare for N5 to N2",
            "Develop professional Japanese", "Track progress", "Learn offline", "Back up and restore", "No recurring infrastructure cost",
        ],
    },
    "assumptions": [
        {"id": "ASM-01", "text": "Single learner; no accounts or sharing."},
        {"id": "ASM-02", "text": "Repo is public; content in it is effectively redistributed, so only open-licensed or original content is included."},
        {"id": "ASM-03", "text": "2027 JLPT sittings fall on the first Sunday of July and December; unconfirmed."},
        {"id": "ASM-04", "text": "Third-party hour estimates are ranges, not official."},
        {"id": "ASM-05", "text": "Device Japanese TTS is available on the learner's phone or can be installed."},
        {"id": "ASM-06", "text": "Chapter 6 is added by design decision to carry N2 content."},
        {"id": "ASM-07", "text": "AI-assisted content is validated by lint and sampled human review before being marked reviewed."},
    ],
    "open_questions": [
        {"id": "OQ-01", "text": "Which source and licence for bundled native-sounding audio (open TTS model versus licensed clips)?", "blocking": False},
        {"id": "OQ-02", "text": "Which open source for pitch accent data?", "blocking": False},
        {"id": "OQ-03", "text": "Which reconstructed JLPT lists, and are they licence-compatible?", "blocking": False},
        {"id": "OQ-04", "text": "Official JLPT level summary wording once the site returns.", "blocking": False},
        {"id": "OQ-05", "text": "Does SpeechRecognition work in the installed iOS PWA on current iOS?", "blocking": False},
        {"id": "OQ-06", "text": "Who reviews Japanese content for naturalness (self, tutor, community)?", "blocking": False},
        {"id": "OQ-07", "text": "FSRS library licence or in-house implementation.", "blocking": False},
    ],
}

# --------------------------------------------------------------------------- PART 2
vocab_targets = [
    {"chapter": "CH01", "cumulativeWords": "120-180"}, {"chapter": "CH02", "cumulativeWords": "700-1000"},
    {"chapter": "CH03", "cumulativeWords": "1100-1400"}, {"chapter": "CH04", "cumulativeWords": "1500-1900"},
    {"chapter": "CH05", "cumulativeWords": "3000-3800"}, {"chapter": "CH06", "cumulativeWords": "5500-7500"},
]
part2 = {
    "curriculum": {
        "stages": [
            {"id": "S0", "jlpt": "pre-N5", "cefr": "pre-A1", "chapters": ["CH01"], "vocab": "0-60 survival words", "kanji": "0"},
            {"id": "S1", "jlpt": "N5", "cefr": "A1-A2", "chapters": ["CH01", "CH02"], "vocab": "700-1000", "kanji": "80-110", "grammar": "G5-01..G5-30"},
            {"id": "S2", "jlpt": "N4", "cefr": "A2", "chapters": ["CH02", "CH03", "CH04"], "vocab": "1500-1900", "kanji": "280-350", "grammar": "G4-01..G4-30"},
            {"id": "S3", "jlpt": "N3", "cefr": "B1", "chapters": ["CH04", "CH05"], "vocab": "3000-3800", "kanji": "600-700", "grammar": "G3-01..G3-34"},
            {"id": "S4", "jlpt": "N2", "cefr": "B1-B2", "chapters": ["CH05", "CH06"], "vocab": "5500-7500", "kanji": "950-1100", "grammar": "G2-01..G2-40"},
        ],
        "chapters": chapters,
        "grammarPoints": grammar,
        "coverageMatrix": [
            {"area": "Hiragana, katakana", "carriers": ["D101-D106", "D201"], "gap": False, "supplement": "Kana Dojo"},
            {"area": "Kanji N5", "carriers": ["D101-D216"], "gap": False, "supplement": "Kanji Garden"},
            {"area": "Kanji N4", "carriers": ["D301-D406"], "gap": "partial", "supplement": "Kanji Garden"},
            {"area": "Kanji N3 and N2", "carriers": ["D501-D612"], "gap": True, "supplement": "Reading Room D511, News Desk D510, Kanji Garden"},
            {"area": "Casual speech and Kansai-ben", "carriers": ["D218", "D407"], "gap": False},
            {"area": "Healthcare", "carriers": ["D504", "D505"], "gap": False},
            {"area": "Administration, banking, post", "carriers": ["D503", "D506"], "gap": False},
            {"area": "Emergencies", "carriers": ["D508"], "gap": False},
            {"area": "Passive and causative (deep)", "carriers": ["D308", "D501"], "gap": "partial", "supplement": "Grammar Workshop"},
            {"area": "Keigo", "carriers": ["D201", "D308", "D309", "D507", "P03", "P11"], "gap": "partial", "supplement": "Office lane"},
            {"area": "Formal writing, essays", "carriers": ["D510", "D511"], "gap": True, "supplement": "Writing Studio"},
            {"area": "Professional Japanese", "carriers": ["P01-P14"], "gap": False, "supplement": "Office lane"},
        ],
    },
    "jlpt_mapping": {
        "note": "Levels, counts and lists are reconstructed ranges; official lists do not exist since 2010 and the official level summary was unavailable.",
        "levels": [
            {"level": "N5", "cefr": "A1-A2", "kanjiRange": "80-110", "vocabRange": "700-1000", "hoursThirdParty": "150-300", "stage": "S1"},
            {"level": "N4", "cefr": "A2", "kanjiRange": "280-350", "vocabRange": "1500-1900", "hoursThirdParty": "575-1000", "stage": "S2"},
            {"level": "N3", "cefr": "B1", "kanjiRange": "600-700", "vocabRange": "3000-3800", "hoursThirdParty": "950-1700", "stage": "S3"},
            {"level": "N2", "cefr": "B1-B2", "kanjiRange": "950-1100", "vocabRange": "5500-7500", "hoursThirdParty": "1600-2800", "stage": "S4"},
        ],
        "testSections": {
            "N5": ["Vocabulary", "Grammar and Reading", "Listening"],
            "N4": ["Vocabulary", "Grammar and Reading", "Listening"],
            "N3": ["Vocabulary (30 min)", "Grammar and Reading (70 min)", "Listening (40 min)"],
            "N2": ["Vocabulary, Grammar, Reading (105 min)", "Listening (50 min)"],
        },
        "mockPolicy": "Original JLPT-style items only; official items are copyrighted and not copied.",
    },
    "vocabulary_strategy": {
        "source": "JMdict subset selected by frequency, scene relevance, reconstructed level",
        "introduction": "image first, audio, kana reading, kanji form after the kanji is learned",
        "newItemsPerSession": 12, "targets": vocab_targets,
        "domains": ["daily life", "food", "transport", "shopping", "accommodation", "directions", "time and dates", "family", "relationships",
                    "work", "technology", "healthcare", "entertainment", "culture", "social interaction", "business communication"],
        "confusablePolicy": "never introduce close synonyms or look-alike forms in one session; contrast later",
    },
    "grammar_strategy": {
        "approach": "scene first; pattern met 3 or more times before its note is offered; notes link back to scene lines",
        "registerTagging": "every sentence carries a register tag",
        "drills": ["conjugation", "particle choice", "register switching"],
        "totalPatterns": len(grammar),
    },
    "kanji_strategy": {
        "approach": "reading and recognition first; handwriting optional",
        "newPerSession": 3,
        "perKanjiFields": ["character", "meaning", "readings", "examples", "strokeOrder", "recognitionExercises", "readingExercises", "contexts", "reviewIntervals"],
        "listSource": "generated from KANJIDIC2 grade and frequency plus scene usage; KANJIDIC2 jlpt tag is the old four-level system and must not be treated as N5-N1",
        "n5Seed": "see docs/C-curriculum.md section 2.2",
        "initialIntervalsDays": [1, 3, 7, 16],
    },
    "listening_strategy": {
        "stages": {"S0": "mora, vowel length, geminates", "S1": "announcements 0.7x to 1.0x", "S2": "natural-speed dialogue", "S3": "long conversation, news, Kansai", "S4": "meetings, lectures, fast casual speech"},
        "labs": ["minimal pairs", "announcement simulator", "gist then detail", "shadowing"],
    },
    "speaking_strategy": {
        "approach": "shadowing and self-rating are the core; speech recognition is an optional transcription check",
        "disclosure": "UI must state transcription is not pronunciation scoring",
        "fallback": "shadowing when recognition is unavailable",
    },
    "reading_strategy": {"progression": ["signs", "menus and tickets", "messages and notices", "articles", "editorials and workplace documents"], "furigana": "toggle global, per scene, per tap", "sources": "original graded texts; no NHK material bundled"},
    "writing_strategy": {"progression": ["kana input", "sentence building and forms", "messages and simple emails", "short essays", "business emails and reports"], "grading": "normalised accepted-answer lists; open writing self-checked against a model"},
    "professional_japanese": {
        "modules": prof,
        "unlockRules": {"P01": "after S1 kana mastery and 100 words", "P06": "after N4-level mastery", "P09": "after N3-level mastery"},
        "glossarySeed": ["EC", "カート", "在庫", "注文", "決済", "配送", "商品マスタ", "価格", "カタログ", "API連携", "本番環境", "検証環境", "リリース", "不具合"],
        "p01Sample": "はじめまして。田中商事のアルジュンと申します。SAP Commerceのアーキテクトをしております。どうぞよろしくお願いいたします。",
    },
    "assessment": {
        "levels": ["item", "scene", "chapter", "level", "skill balance"],
        "itemMastery": "FSRS stability above threshold plus 2 successes at different intervals",
        "sceneGate": "short branching conversation, one listening task, one reading or cloze task",
        "chapterGate": "20 to 30 mixed earlier items plus level mock section",
        "mockScores": "percentages, labelled not official",
        "speaking": "self-rated shadowing; optional transcription; no pronunciation score",
        "placement": "none at start; skip-ahead test per stage",
        "validation": ["schema and reference", "traceability", "reading check", "kanji set check", "register lint", "audio hash check", "exercise quality", "sampled human review", "weakness alignment"],
    },
    "gamification": {
        "principle": "mastery gates content; XP, streaks, stamps never gate",
        "mechanics": ["destination unlocking", "chapters", "XP", "proficiency milestones", "streaks with rest days and freezes", "travel stamps", "collectible memories", "conversation and culture achievements", "mastery scores", "revisit mode"],
        "unlockRule": {"id": "REQ-GAM-001", "minLearnedPct": 80, "minSuccessfulReviews": 2, "maxCriticalErrors": 2},
        "adaptiveDifficulty": {"scaffoldAfterMisses": 3, "removeScaffoldAfterFirstTryCorrect": 5, "reintroduceForgotten": True, "weaknessRemedialWithinSessions": 2},
    },
}

# --------------------------------------------------------------------------- PART 3
part3 = {
    "japan_journey": {
        "narrative": "A software architect arrives in Japan for the first time and gradually becomes a resident and colleague.",
        "cast": ["Mizuki Sato (hotel clerk, friend)", "Kenji Tanaka (colleague)", "Haruka Ito (language teacher)", "Fumi (Osaka stallholder)"],
        "chapters": chapters,
        "defaultMastery": "M-DEFAULT: 80% required items learned, 2 successful reviews on separate days, scenario passed with no more than 2 critical errors, one listening and one reading task passed",
        "freeRoam": "after the final gate, all locations reopen with generated variations",
        "extraDestinationsRecommended": ["Nikko or Kamakura", "Fukuoka yatai", "Okinawa", "Rural homestay"],
        "supplementaryEnvironments": ["Kana Dojo", "Kanji Garden", "Listening Lab", "Counter Dojo", "Grammar Workshop", "Writing Studio", "Reading Room D511", "News Desk D510", "Office lane P01-P14"],
        "factCheckNote": "Procedures and chain-store facts in scenes must be re-checked against official sources before release.",
    },
    "destinations": destinations,
    "scenarios": scenarios,
}

# --------------------------------------------------------------------------- PART 4
schemas = {
    "$comment": "Representative JSON Schema 2020-12 fragments; full schemas live in content/schema/ once implemented.",
    "vocabulary": {
        "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://nihon-journey/schema/vocabulary-1.json",
        "type": "object", "required": ["id", "schemaVersion", "surface", "reading", "pos", "level", "glosses", "trace"],
        "properties": {
            "id": {"type": "string", "pattern": "^vocab:[a-z0-9_-]+$"},
            "schemaVersion": {"type": "string"},
            "surface": {"type": "string"}, "reading": {"type": "string", "pattern": "^[\\u3040-\\u309F\\u30A0-\\u30FFー]+$"},
            "pos": {"type": "array", "items": {"type": "string"}},
            "register": {"type": "string"},
            "level": {"enum": ["S0", "N5", "N4", "N3", "N2"]},
            "glosses": {"type": "array", "items": {"type": "object", "required": ["lang", "text"]}},
            "image": {"type": "string"}, "audio": {"type": "array", "items": {"type": "string"}},
            "trace": {"type": "object", "required": ["stage", "chapter", "destination", "scenarios", "exercises"]},
            "source": {"type": "object"}, "confusables": {"type": "array", "items": {"type": "string"}},
        },
    },
    "exercise": {
        "type": "object", "required": ["id", "type", "skill", "prompt", "answer", "targets"],
        "properties": {
            "type": {"enum": ["image-recognition", "audio-recognition", "matching", "sentence-building", "listening-discrimination", "cloze",
                              "sign-reading", "response-selection", "shadowing", "speaking", "recall", "kana-input", "typing"]},
            "skill": {"enum": ["recognise", "recall", "listen", "produce"]},
            "answer": {"type": "array"}, "acceptedAnswers": {"type": "array", "items": {"type": "string"}},
            "distractorRule": {"enum": ["same-category", "similar-sound", "similar-shape", "manual"]},
        },
    },
    "backup": {
        "type": "object", "required": ["format", "formatVersion", "schemaVersion", "createdAt", "data", "checksum"],
        "properties": {"format": {"const": "nihon-journey-backup"}, "formatVersion": {"type": "integer"}, "schemaVersion": {"type": "integer"},
                       "checksum": {"type": "string", "pattern": "^sha256:[0-9a-f]{64}$"}},
    },
}
part4 = {
    "ux_specification": {
        "tabs": ["Today", "Journey", "Review", "Progress", "More"],
        "screens": [
            {"n": 1, "name": "Onboarding", "reqs": ["REQ-ONB-001", "REQ-ONB-002", "REQ-ONB-003"]},
            {"n": 2, "name": "Learner profile", "reqs": ["REQ-PRF-001", "REQ-PRF-002"]},
            {"n": 3, "name": "Daily learning dashboard", "reqs": ["REQ-LRN-011"]},
            {"n": 4, "name": "Japan journey map", "reqs": ["REQ-JNY-001"]},
            {"n": 5, "name": "Destination selection", "reqs": ["REQ-JNY-002"]},
            {"n": 6, "name": "Interactive location experience", "reqs": ["REQ-LRN-001", "REQ-LRN-007"]},
            {"n": 7, "name": "Vocabulary learning", "reqs": ["REQ-LRN-003"]},
            {"n": 8, "name": "Listening practice", "reqs": ["REQ-LST-001", "REQ-LST-002"]},
            {"n": 9, "name": "Conversation practice", "reqs": ["REQ-LRN-006"]},
            {"n": 10, "name": "Grammar explanations", "reqs": ["REQ-GRM-001"]},
            {"n": 11, "name": "Kanji learning", "reqs": ["REQ-KNJ-001", "REQ-KNJ-004"]},
            {"n": 12, "name": "Review centre", "reqs": ["REQ-SRS-006"]},
            {"n": 13, "name": "JLPT progress", "reqs": ["REQ-JLP-001", "REQ-JLP-002"]},
            {"n": 14, "name": "Professional Japanese", "reqs": ["REQ-PRO-001"]},
            {"n": 15, "name": "Achievements", "reqs": ["REQ-GAM-003"]},
            {"n": 16, "name": "Travel journal", "reqs": ["REQ-GAM-003"]},
            {"n": 17, "name": "Settings", "reqs": ["REQ-SET-001"]},
            {"n": 18, "name": "Data backup and restoration", "reqs": ["REQ-BKP-001", "REQ-BKP-002", "REQ-BKP-003"]},
        ],
        "journeys": ["first run", "daily session", "offline flight", "failing a gate", "restore on new phone", "professional track"],
        "accessibility": ["WCAG 2.2 AA", "44px targets", "lang=ja on Japanese text", "ruby furigana", "reduced motion", "text size to 200%", "no timing on first exposure"],
        "navigation": "hash routes, bottom tab bar, scene auto-save",
    },
    "design_system": {
        "palette": {
            "paper": "#FFFFFF", "blossom-50": "#FFF5F8", "blossom-200": "#F5B8CA", "blossom-400": "#E58AA3",
            "sakura-700": "#B23A5A", "ink": "#2B2B3A", "ink-soft": "#5B5B6E", "matcha-700": "#2F6B3A",
            "torii-700": "#A8321F", "indigo-700": "#3B4A7A",
            "dark": {"background": "#1B1B26", "text": "#F2F2F7", "accent": "#F5B8CA"},
        },
        "contrastComputed": {"ink on paper": 13.91, "ink-soft on paper": 6.63, "sakura-700 on paper": 5.76, "matcha-700 on paper": 6.39,
                             "torii-700 on paper": 6.69, "indigo-700 on paper": 8.58, "blossom-400 on paper": 2.47},
        "rules": ["blossom-400 never for text", "no copyrighted imagery or brand logos", "avoid childish mascots"],
        "typography": {"japanese": ["Noto Sans JP", "Noto Serif JP"], "format": "WOFF2 subsets built from used characters", "scale": [14, 16, 18, 22, 28, 36], "japaneseBodyMinPx": 18, "lineHeight": {"ja": 1.6, "latin": 1.4}},
        "components": ["Button", "Tab bar", "Top bar", "Card", "Location card", "Map node", "Progress ring", "Chip", "Toast", "Bottom sheet", "Dialog", "Audio control",
                       "Image tile", "Choice list", "Word bank", "Cloze input", "Kana IME", "Stroke order viewer", "Waveform recorder", "Dialogue bubble", "Timeline", "Stat tile", "Streak calendar", "Empty state", "Skeleton"],
        "motion": {"durationMs": [200, 300], "reducedMotion": "respect prefers-reduced-motion"},
    },
    "technical_architecture": {
        "stack": {"build": "Vite", "language": "TypeScript strict", "ui": "Preact with signals", "routing": "hash router", "storage": "IndexedDB via idb",
                  "pwa": "vite-plugin-pwa (Workbox)", "srs": "FSRS-style (evaluate ts-fsrs)", "tests": ["Vitest", "Playwright", "Lighthouse CI", "axe-core"]},
        "rejected": {"Angular": "too heavy for a single-learner offline app", "React": "larger with no benefit over Preact here"},
        "layers": ["UI", "domain (scene, srs, mastery, planner, achievements, jlpt)", "repositories", "content loader", "audio manager", "service worker"],
        "folderStructure": ["docs/", "handoff/", "content/{schema,packs,lexicon,audio,images,licences}", "scripts/", "src/{ui,domain,data,content,audio,sw,util}", "public/", "tests/"],
        "pwa": {"base": "/<repo>/", "display": "standalone", "themeColor": "#B23A5A", "updateMode": "prompt", "precache": "app shell and fonts; packs downloaded explicitly"},
        "budgets": {"totalSiteMB": 300, "packMB": 40, "firstLoadJsKBGzip": 200},
        "githubPagesLimits": {"siteGB": 1, "bandwidthSoftGBPerMonth": 100, "deployTimeoutMin": 10, "buildsPerHourSoft": 10},
        "audio": {"resolution": ["bundled clip", "device TTS", "text only"], "voiceRegex": "/ja[-_]JP/", "speeds": [0.7, 1.0], "recording": "MediaRecorder, retained last 50, excluded from backup by default"},
        "adrs": ["ADR-001 UI framework", "ADR-002 routing", "ADR-003 IndexedDB wrapper", "ADR-004 SRS algorithm", "ADR-005 pack download", "ADR-006 audio source",
                 "ADR-007 licences in public repo", "ADR-008 backup format", "ADR-009 optional speech recognition", "ADR-010 chapter 6"],
    },
    "learning_content_model": {
        "entities": ["Learner", "Journey", "Region", "City", "Destination", "Scenario", "Lesson", "Objective", "Vocabulary", "Kanji", "Grammar", "Sentence", "Dialogue",
                     "Audio", "Image", "Exercise", "Assessment", "ReviewSchedule", "Progress", "Mastery", "Achievement", "Session", "ProfessionalModule"],
        "idScheme": {"vocab": "vocab:<slug>", "kanji": "kanji:<char>", "grammar": "grammar:<Gn-nn>", "scene": "scene:<Dnnn>", "dialogue": "dlg:<Dnnn>-<n>", "exercise": "ex:<scope>-<nn>", "audio": "aud:<scope>", "image": "img:<scope>"},
        "separation": "static content in content/ and packs; learner data only in IndexedDB; versions tracked separately",
        "packManifest": "content/packs/index.json with packId, version, files with sha256, requires, licenceIds",
        "idRemap": "removing an item ID requires an ID remap entry so SRS state survives",
        "examples": {
            "vocabulary": {"id": "vocab:omizu", "surface": "お水", "reading": "おみず", "level": "N5", "glosses": [{"lang": "en", "text": "water"}], "trace": {"stage": "S1", "chapter": "CH02", "destination": "D202"}},
            "kanji": {"id": "kanji:水", "character": "水", "meanings": ["water"], "readings": {"on": ["スイ"], "kun": ["みず"]}, "strokeCount": 4},
            "grammar": {"id": "grammar:G5-01", "pattern": "X は Y です", "level": "N5", "register": "polite"},
            "exercise": {"id": "ex:D202-ex-01", "type": "image-recognition", "skill": "recognise", "options": ["お水", "お茶", "お酒", "お湯"], "answer": [0]},
            "audioManifestEntry": {"id": "aud:D202-1-t1", "file": "audio/D202/D202-1-t1.opus", "textHash": "sha256:<computed at build>", "licence": "LIC-AUDIO-GEN"},
        },
    },
    "data_schemas": schemas,
    "indexeddb": {
        "database": "nihon-journey", "version": 1,
        "stores": [
            {"name": "profile", "key": "id"}, {"name": "settings", "key": "key"},
            {"name": "items", "key": ["itemId", "skill"], "indexes": ["due", "itemId", "state"]},
            {"name": "reviews", "key": "auto", "indexes": ["itemId", "ts"]},
            {"name": "mastery", "key": "id", "indexes": ["type"]},
            {"name": "progress", "key": "destinationId", "indexes": ["state"]},
            {"name": "sessions", "key": "id", "indexes": ["date"]},
            {"name": "achievements", "key": "id"}, {"name": "journal", "key": "auto", "indexes": ["ts"]},
            {"name": "notes", "key": "auto", "indexes": ["ts"]}, {"name": "packs", "key": "packId"},
            {"name": "recordings", "key": "auto", "indexes": ["ts"]}, {"name": "meta", "key": "key"},
        ],
        "rules": ["all writes in transactions", "review writes update items and append reviews atomically"],
    },
    "offline_strategy": {
        "precache": "app shell, fonts subset, core images",
        "packs": "explicit download into cache packs-v<N>, CacheFirst, size shown",
        "learnerData": "IndexedDB only",
        "missingPackOffline": "show download prompt, never a blank screen",
        "iosRisk": "Safari tab: 7-day cap on script-writable storage; home-screen apps exempt but data-loss reports exist; install, request persist(), prompt backups every 7 days",
        "updates": "prompt before swapping versions",
    },
    "backup_strategy": {
        "format": {"format": "nihon-journey-backup", "formatVersion": 1, "fields": ["schemaVersion", "appVersion", "createdAt", "installId", "contentVersions", "includes", "data", "checksum"]},
        "checksum": "SHA-256 of canonical JSON of data with sorted keys",
        "export": "single read transaction; Blob download; record lastBackupAt",
        "import": ["parse", "validate format, version, checksum", "migrate in memory", "diff summary", "confirmation", "pre-import snapshot kept 7 days", "single write transaction"],
        "reminders": ["7 days without backup", "after chapter gates"],
        "gitignore": "*backup*.json",
        "optional": "File System Access API auto-save where supported",
    },
}

# --------------------------------------------------------------------------- PART 5
sources = [
    {"id": "SRC-JMDICT", "name": "JMdict / EDICT", "url": "https://www.edrdg.org/edrdg/license.html", "purpose": "words, readings, glosses", "coverage": "about 199,000 entries (March 2023 figure)", "access": "download (XML) and jmdict-simplified JSON", "licence": "CC BY-SA (current statement v4.0; mirrors cite v3.0)", "attribution": "required, EDRDG wording", "restrictions": "share-alike for distributed derivatives; some fields have separate licences", "integration": "build-time import of lesson subset", "licenceId": "LIC-JMDICT"},
    {"id": "SRC-KANJIDIC2", "name": "KANJIDIC2", "url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project", "purpose": "kanji meanings, readings, grade, stroke count", "coverage": "13,108 kanji", "access": "download (XML)", "licence": "CC BY-SA", "attribution": "required", "restrictions": "share-alike; SKIP, Four Corner, Pinyin fields have separate conditions and are not imported", "integration": "build-time import", "licenceId": "LIC-KANJIDIC2"},
    {"id": "SRC-JMDICT-SIMPLIFIED", "name": "jmdict-simplified", "url": "https://github.com/scriptin/jmdict-simplified", "purpose": "JSON conversion of EDRDG files", "coverage": "JMdict, JMnedict, Kanjidic, Kradfile", "access": "GitHub releases", "licence": "derived files carry original licence; tooling MIT", "attribution": "required", "restrictions": "same as origin", "integration": "convenient build input", "licenceId": "LIC-JMDICT"},
    {"id": "SRC-KANJIVG", "name": "KanjiVG", "url": "https://kanjivg.tagaini.net/", "purpose": "stroke order SVG", "coverage": "thousands of kanji", "access": "GitHub download", "licence": "CC BY-SA 3.0", "attribution": "required (Ulrich Apel)", "restrictions": "share-alike; unresolved whether learner-traced strokes fall under it, so learner strokes are not exported or shared", "integration": "extract SVGs for used kanji", "licenceId": "LIC-KANJIVG"},
    {"id": "SRC-KANJIALIVE", "name": "Kanji alive", "url": "https://github.com/kanjialive/kanji-data-media", "purpose": "animations, example audio", "coverage": "about 10,187 audio files, 11,929 stroke images", "access": "GitHub", "licence": "CC BY 4.0", "attribution": "required", "restrictions": "check per-asset notes", "integration": "optional ingest after review", "licenceId": "LIC-KANJIALIVE"},
    {"id": "SRC-TATOEBA", "name": "Tatoeba", "url": "https://tatoeba.org/oc/downloads", "purpose": "example sentences", "coverage": "large; many Japanese and English sentences from the public-domain Tanaka Corpus", "access": "weekly downloads", "licence": "text CC BY 2.0 FR (some CC0); audio per speaker", "attribution": "required, per-sentence record", "restrictions": "audio may be CC BY-NC or unlicensed; include only CC BY or CC BY-SA clips", "integration": "select sentences, record IDs and authors", "licenceId": "LIC-TATOEBA-TEXT"},
    {"id": "SRC-BROWSER-TTS", "name": "Browser speechSynthesis", "url": "https://caniuse.com/mdn-api_speechsynthesisvoice", "purpose": "fallback Japanese audio", "coverage": "device voices", "access": "Web API", "licence": "device feature", "attribution": "n/a", "restrictions": "voice availability varies; some Chrome desktop voices need network", "integration": "runtime fallback with voice check", "licenceId": "LIC-NONE"},
    {"id": "SRC-ORIGINAL", "name": "Original content (dialogues, scenes, exercises)", "url": "n/a", "purpose": "journey content", "coverage": "authored for this project, AI-assisted and validated", "access": "repo", "licence": "CC BY-SA 4.0", "attribution": "project", "restrictions": "none", "integration": "content/packs", "licenceId": "LIC-ORIGINAL"},
    {"id": "SRC-MARUGOTO", "name": "Marugoto (Japan Foundation)", "url": "https://marugoto.jpf.go.jp/en/sitepolicy/", "purpose": "reference only", "coverage": "course materials", "access": "web", "licence": "copyright held by the Institute; personal use", "attribution": "n/a", "restrictions": "reproduction beyond personal use not allowed; audio not to be made available to third parties", "integration": "EXCLUDED from repo", "licenceId": None},
    {"id": "SRC-NHK-EASY", "name": "NHK Easy News", "url": "https://www3.nhk.or.jp/news/easy/index.html", "purpose": "reading reference", "coverage": "news", "access": "web", "licence": "no clear redistribution terms found", "attribution": "n/a", "restrictions": "unknown, treated as restricted", "integration": "EXCLUDED from repo", "licenceId": None},
    {"id": "SRC-JLPT-SAMPLES", "name": "JLPT sample questions", "url": "https://www.jlpt.jp/e/samples/forlearners.html", "purpose": "format reference", "coverage": "one sample per item type", "access": "web", "licence": "copyright held by test organisers", "attribution": "n/a", "restrictions": "do not copy items", "integration": "EXCLUDED; write original items", "licenceId": None},
    {"id": "SRC-VITE-PWA", "name": "vite-plugin-pwa", "url": "https://github.com/vite-pwa/vite-plugin-pwa", "purpose": "service worker and manifest", "coverage": "tooling", "access": "npm", "licence": "MIT (per repository listing; confirm)", "attribution": "n/a", "restrictions": "none", "integration": "devDependency", "licenceId": "LIC-MIT"},
    {"id": "SRC-FONTS", "name": "Noto Sans JP and Noto Serif JP", "url": "https://fonts.google.com/noto", "purpose": "typography", "coverage": "Japanese glyphs", "access": "download", "licence": "SIL OFL 1.1 (confirm in font files)", "attribution": "retain notices", "restrictions": "OFL terms on subsetting and renaming", "integration": "WOFF2 subsets", "licenceId": "LIC-OFL"},
]
licensing = {
    "repoVisibility": "public",
    "codeLicence": "MIT",
    "contentLicence": "CC BY-SA 4.0 (derived and original content)",
    "decisions": [
        "Only open-licensed or original content in the repo",
        "Marugoto, Japan Foundation material, NHK, and JLPT test items excluded",
        "Tatoeba audio only if CC BY or CC BY-SA; per-clip record",
        "SKIP, Four Corner, Pinyin fields not imported",
        "Attribution screen and ATTRIBUTION.md required",
        "CI fails when a content file lacks a licence manifest entry",
    ],
    "disclaimer": "Not legal advice; re-read full licence texts before first content release.",
    "licenceIds": ["LIC-ORIGINAL", "LIC-JMDICT", "LIC-KANJIDIC2", "LIC-KANJIVG", "LIC-KANJIALIVE", "LIC-TATOEBA-TEXT", "LIC-AUDIO-GEN", "LIC-MIT", "LIC-OFL", "LIC-NONE"],
}
risks = [
    {"id": "RISK-01", "text": "N3 and N2 target dates not achievable at stated hours", "impact": "high", "mitigation": "honest projection, no compression"},
    {"id": "RISK-02", "text": "Share-alike and per-clip licence errors in a public repo", "impact": "high", "mitigation": "licence manifest and CI guard"},
    {"id": "RISK-03", "text": "iOS storage eviction loses progress", "impact": "high", "mitigation": "install to Home Screen, persist(), 7-day backup prompts"},
    {"id": "RISK-04", "text": "Content volume at N2 level is very large", "impact": "high", "mitigation": "content pipeline, coverage dashboard, packs, no fake coverage"},
    {"id": "RISK-05", "text": "AI-authored Japanese contains errors", "impact": "medium", "mitigation": "lint, reading checks, sampled review, report button"},
    {"id": "RISK-06", "text": "Japanese TTS voice missing on device", "impact": "medium", "mitigation": "voice check panel, bundled clips for core words"},
    {"id": "RISK-07", "text": "Speech recognition unavailable or not offline", "impact": "low", "mitigation": "optional, shadowing fallback"},
    {"id": "RISK-08", "text": "Official JLPT level summary unavailable; reconstructed lists drift", "impact": "medium", "mitigation": "ranges, re-check when site returns"},
    {"id": "RISK-09", "text": "Bundle or repo exceeds Pages limits", "impact": "medium", "mitigation": "size budgets in CI, pack download"},
    {"id": "RISK-10", "text": "Service worker update swaps content mid-scene", "impact": "medium", "mitigation": "prompt-based update"},
    {"id": "RISK-11", "text": "Brand or image licensing problems in scene art", "impact": "medium", "mitigation": "original illustrations, generic signage, image manifest"},
    {"id": "RISK-12", "text": "Pitch accent data source unresolved", "impact": "low", "mitigation": "author 300 core words, defer rest"},
    {"id": "RISK-13", "text": "Scope creep from adding Chapter 6", "impact": "medium", "mitigation": "recorded as ADR-010, roadmap phase 9"},
]
roadmap = {
    "principle": "Build in vertical slices; each phase must ship working features, never placeholder buttons.",
    "phases": [
        {"id": "PH0", "name": "Repo, tooling, PWA shell, CI and Pages deploy", "exit": "installable empty shell served from Pages, offline reload works, licence guard in CI"},
        {"id": "PH1", "name": "Data layer: IndexedDB, repositories, migrations, backup and restore", "exit": "export then import round trip passes, migration fixtures pass"},
        {"id": "PH2", "name": "Content schemas, importers, linters, pack builder, coverage report", "exit": "lint passes on a sample pack, coverage.json generated"},
        {"id": "PH3", "name": "Learning engine: SRS, mastery, planner, scene engine", "exit": "unit and property tests pass, unlock gating verified"},
        {"id": "PH4", "name": "Core UI: onboarding, dashboard, map, scene player, kana trainer", "exit": "S0 kana flow usable end to end"},
        {"id": "PH5", "name": "Chapter 1 full content, audio pipeline, review centre", "exit": "Chapter 1 playable with audio, reviews, gate"},
        {"id": "PH6", "name": "Chapter 2 content, kanji learning, listening lab, grammar library", "exit": "N5 coverage dashboard shows each pattern with scene and exercises"},
        {"id": "PH7", "name": "JLPT progress, achievements, journal, professional lane P01-P05", "exit": "projected dates screen and honest status work"},
        {"id": "PH8", "name": "Chapters 3 and 4 content", "exit": "N4 coverage complete, N4 mock"},
        {"id": "PH9", "name": "Chapters 5 and 6 content, N3 and N2 mocks, professional P06-P14", "exit": "coverage gaps listed explicitly where incomplete"},
        {"id": "PH10", "name": "Hardening: accessibility, performance, device tests, docs", "exit": "device checklist signed off, Lighthouse budgets met"},
    ],
    "contentRule": "Where volume is too large, ship the pipeline and list gaps; never pad with repetitive sample lessons.",
}
part5 = {
    "content_sources": sources,
    "licensing": licensing,
    "requirements": requirements,
    "acceptance_criteria": acceptance,
    "testing_strategy": {
        "layers": ["unit (Vitest)", "content lint", "integration (fake-indexeddb)", "e2e (Playwright Chromium and WebKit)", "PWA (Lighthouse CI)", "accessibility (axe-core)", "manual device checklist", "performance budgets"],
        "invariants": ["review never produces a past due date", "import then export gives equal checksum", "unlock never occurs when mastery rules fail", "removing a content ID without remap fails the build"],
        "deviceChecklist": ["install on Android and iPhone", "offline start", "TTS Japanese voice present", "recording works", "speech recognition behaviour", "storage persistence status", "background audio behaviour"],
    },
    "deployment": {
        "host": "GitHub Pages, source GitHub Actions", "workflow": "lint, test, content check, build, budget, upload pages artifact, deploy",
        "prWorkflow": "tests, content checks, Playwright, Lighthouse without deploying",
        "versioning": "app vX.Y.Z; content versions tagged separately",
        "actionVersionsToRecheck": ["actions/checkout", "actions/setup-node", "actions/upload-pages-artifact", "actions/deploy-pages"],
    },
    "risks": risks,
    "implementation_roadmap": roadmap,
}

dump(1, "project-research-methodology", part1)
dump(2, "curriculum-and-strategies", part2)
dump(3, "journey-destinations-scenarios", part3)
dump(4, "ux-technical-data", part4)
dump(5, "sources-requirements-delivery", part5)
