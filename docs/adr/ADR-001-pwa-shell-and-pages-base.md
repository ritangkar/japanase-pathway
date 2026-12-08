# ADR-001: Vite + Preact PWA served under a Pages project-site base path

Status: accepted (PH0)

Decision: `base` is `/japanase-pathway/` (override `BASE_PATH`); `vite-plugin-pwa` with `generateSW`, `registerType: 'prompt'`, `injectRegister: false` (registered manually in `src/sw-register.ts`); manifest `start_url`, `scope`, `id` equal the base; hash routing (no 404 rewrites on Pages); a strict CSP `<meta>` with same-origin sources only.

Evidence (Playwright, `tests/e2e/pwa.spec.ts`, Chromium): manifest has the base as `start_url`/`scope`; icons resolve; the service worker scope is the base; after install, `context.setOffline(true)` plus reload shows the app and hash routes still work. axe (WCAG 2.2 AA tags) reports no violations. Lighthouse CI (performance ≥0.9, accessibility ≥0.95, best practices ≥0.9) passes.

Consequences: updates are applied only when the user taps "Update now" (RISK-10). Lighthouse no longer has a PWA category, so installability is covered by the Playwright test. WebKit and real iOS/Android devices are not tested here and are listed for PH10 in the device checklist.
