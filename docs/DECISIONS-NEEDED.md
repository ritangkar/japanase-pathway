# Decisions needed

Each item has a default that work continues with.

1. **GitHub Pages must be enabled** (Settings → Pages → Source: GitHub Actions) before the deploy workflow can publish. Default: workflow is in place; nothing else depends on it.
2. **Action versions.** Could not look up current versions of `actions/checkout`, `setup-node`, `upload-pages-artifact`, `deploy-pages` from this session (access limited to this repo). Default: versions from the spec (v4, v4, v3, v4). Please check for newer majors or deprecations when the first workflow runs.
3. **Repository name spelling.** The repo is `japanase-pathway`, so the Pages URL and base path use that spelling. Renaming the repo later means changing `BASE_PATH`'s default and re-installing the app (installed PWAs are tied to the URL).
4. **Open questions from the spec still open:** OQ-01 audio source, OQ-02 pitch accent data, OQ-03 JLPT lists, OQ-05 iOS speech recognition, OQ-06 who reviews Japanese content, OQ-07 FSRS library.
5. **Backup file delivery on mobile.** The data layer produces the file text and name; the download/share-sheet and File System Access auto-save (REQ-BKP-004, optional) are wired in the PH4 backup screen. Default: Blob download plus Web Share where available.
6. **Who reviews the Japanese?** Every sentence, dialogue and exercise is AI-written and `unreviewed`. A native or advanced speaker should read Chapter 1 (see `DEVICE-CHECKLIST.md`) before it is trusted, and the same for every later chapter. Default: content is labelled unreviewed in the app.
7. **Audio source (OQ-01).** All speech is device text-to-speech. Recorded audio needs either a licensed corpus, a paid voice, or a recording session; each changes the licence manifest and the size budget. Default: device voice with an on-screen notice when none exists.
8. **How much content, and in what order?** Chapter 1 (6 destinations) is authored. The curriculum has 66 destinations, 134 grammar points and four JLPT levels; at the current authoring rate each chapter is a substantial writing and review job. Default: stop at honest coverage numbers (`dist/coverage.json`, Progress → JLPT) rather than padding. Tell me which chapter or level to author next.
9. **Real dictionary/kanji data.** Importers for JMdict, KANJIDIC2 and KanjiVG are tested on fixtures only. Pulling the real files was not done in this environment. Default: no third-party data is bundled; kanji stroke-order screens are not built.
