# ADR-003: SRS algorithm

Status: accepted (PH3)

Decision: use `ts-fsrs` 5.x (MIT; about 6.7 KB gzipped in a minimal bundle, measured; well inside the 200 KB first-load budget) rather than re-implementing FSRS. It is wrapped by a pure adapter (`src/domain/srs.ts`): every function takes `now` explicitly, fuzz is disabled so results are deterministic, and short-term (same-day) steps are disabled so the smallest interval is one day.

Adapter guarantees (property-tested): a review never produces a due date before `now`; the interval never exceeds the configured maximum (ts-fsrs can overshoot by a day on Easy, so the adapter clamps); results are finite and deterministic. `desiredRetention` (0.9) and `maximumIntervalDays` (365) are parameters.

Design choices on top of FSRS (documented because the spec leaves them open):

- **Per item and per skill** (`[itemId, skill]`), skills recognise/recall/listen/produce.
- **Peeks and scaffolds reduce credit:** a peek caps the stored rating at Hard (not a success); a scaffold caps it at Good.
- **"Learned" item** = every required skill has FSRS stability >= 2 days AND successful reviews (rating >= 3) on at least 2 separate calendar days (M-DEFAULT: "two successful reviews on separate days"). Consequence: a destination cannot be mastered on the day it is first played; the earliest unlock is the next day. This matches the spec but will feel slow; thresholds are parameters (`MasteryParams`).
- **Mastery score** depends only on review history and scheduler state, never the clock, so it cannot fall because time passes (it can fall after a lapse).
- Parameters are the library defaults (FSRS-6 weights); personalised optimisation is out of scope.
