# Decisions needed

Each item has a default that work continues with.

1. **GitHub Pages must be enabled** (Settings → Pages → Source: GitHub Actions) before the deploy workflow can publish. Default: workflow is in place; nothing else depends on it.
2. **Action versions.** Could not look up current versions of `actions/checkout`, `setup-node`, `upload-pages-artifact`, `deploy-pages` from this session (access limited to this repo). Default: versions from the spec (v4, v4, v3, v4). Please check for newer majors or deprecations when the first workflow runs.
3. **Repository name spelling.** The repo is `japanase-pathway`, so the Pages URL and base path use that spelling. Renaming the repo later means changing `BASE_PATH`'s default and re-installing the app (installed PWAs are tied to the URL).
4. **Open questions from the spec still open:** OQ-01 audio source, OQ-02 pitch accent data, OQ-03 JLPT lists, OQ-05 iOS speech recognition, OQ-06 who reviews Japanese content, OQ-07 FSRS library.
5. **Backup file delivery on mobile.** The data layer produces the file text and name; the download/share-sheet and File System Access auto-save (REQ-BKP-004, optional) are wired in the PH4 backup screen. Default: Blob download plus Web Share where available.
