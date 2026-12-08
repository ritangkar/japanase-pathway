# ADR-004: Audio playback and voices

Status: proposed, to be confirmed in PH4/PH5.

Resolution order: bundled clip, then device `speechSynthesis` with voices matching `/ja[-_]JP/` (retry voice loading), then text with a notice. Two speeds: pre-generated slow clips for core words, `playbackRate` with `preservesPitch` otherwise. Playback only after a user gesture. Missing-voice detection and iOS behaviour need a real device and go in the device checklist. Bundled audio source is undecided (OQ-01); until decided, ship TTS-only.
