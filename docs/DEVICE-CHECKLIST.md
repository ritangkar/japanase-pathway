# Device checklist

Things that cannot be verified from the build environment (a headless Linux Chromium). Run each on the real device and tick it off. Where a result differs from the expectation, record it in `docs/STATUS.md` rather than adjusting the expectation.

## Install and offline

- [ ] **Android Chrome**: open the site, use the install prompt (or menu → Install app). The icon appears and the app opens standalone.
- [ ] **iPhone Safari**: Share → Add to Home Screen. The app opens without Safari chrome. Complete onboarding once inside the installed app (storage is separate from the Safari tab).
- [ ] After a first full load, switch on airplane mode and open the app: Today, Kana and a downloaded chapter all work.
- [ ] Update flow: publish a new build, reopen the app, confirm the "A new version is available" prompt appears and "Update now" reloads into the new version without losing progress.

## Storage durability

- [ ] Onboarding "Ask the browser to keep my data": note the answer (granted, denied, or unsupported) on each browser.
- [ ] iPhone: confirm the in-app warning about site data being cleared is shown and understandable. Make a backup, then restore it on a second browser profile.
- [ ] Backup file: export works through download or the share sheet on the phone. Import of that file on another device shows the diff summary and restores.

## Audio

- [ ] Settings → Audio: at least one Japanese voice is listed on each device (iOS: Settings → Accessibility → Spoken Content → Voices → Japanese; Android: text-to-speech engine language data). If none, the notice appears instead of silence.
- [ ] Normal and 0.7× playback are audibly different and speak the displayed text.
- [ ] Recording (Settings or kana trainer): the microphone prompt appears only after tapping, the recording plays back, and the container format is usable on iPhone Safari.
- [ ] Speech recognition (where offered): the transcript shown is labelled as what the browser heard, never as a pronunciation score.
- [ ] Audio only starts after a tap (no autoplay) on iPhone.

## Layout and input

- [ ] 360×640 Android and 390×844 iPhone: no horizontal scrolling on any tab; the tab bar does not cover content; the on-screen keyboard does not hide the answer field.
- [ ] Text size 200 % (Settings) and the system font-size setting at maximum: nothing is cut off.
- [ ] Japanese romaji typing in the quiz converts to kana as you type on both phones; the phone's own Japanese keyboard also works (kana typed directly is accepted).
- [ ] Dark, light, and high-contrast themes are readable outdoors.
- [ ] Screen reader (TalkBack, VoiceOver): onboarding, a quiz question, a dialogue choice and the journey list can be completed. Japanese is read with a Japanese voice (the `lang="ja"` attributes are in place).

## Content

- [ ] A Japanese speaker reads every sign, dialogue and example in Chapter 1 and flags errors. Until someone does, everything stays `unreviewed` (see OQ-06).

- [ ] Announcements (Review > Listening lab > Announcements): in Live mode the button plays once and then reads “Played once”; Practice mode replays and slows; the voice is Japanese; questions appear after playing.
- [ ] Email composer on a phone: long Japanese lines wrap inside the cards and Copy email puts the text on the clipboard.

- [ ] Journey log > Memories on a phone: choose a photo from the camera roll (try a large one and, on iPhone, a HEIC), save, reload, and export a backup; the photo should still show after restoring it.
