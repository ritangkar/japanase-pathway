import { evaluateDestination, type DestinationEvidence, type DestinationRule } from './mastery';

export interface RefDestination {
  id: string;
  chapter: string;
  unlock: { type: 'chapter-gate' | 'mastery'; requires: string | null };
}
export interface RefChapter {
  id: string;
  gate: string;
  destinations: string[];
}
export type DestState = 'locked' | 'unlocked' | 'mastered';

/**
 * Chapter gate thresholds from docs/D-journey-blueprint.md. The gate scene mixes 20-30 earlier items; the mock
 * section percentage is from the blueprint (CH01 names no mock threshold, so only the mixed scene applies).
 */
export const GATES: Record<string, { mixedPct: number; mockPct: number | null; maxCriticalErrors: number }> = {
  'CH01-GATE': { mixedPct: 80, mockPct: null, maxCriticalErrors: 2 },
  'CH02-GATE': { mixedPct: 80, mockPct: 70, maxCriticalErrors: 2 },
  'CH03-GATE': { mixedPct: 80, mockPct: 70, maxCriticalErrors: 2 },
  'CH04-GATE': { mixedPct: 80, mockPct: 75, maxCriticalErrors: 2 },
  'CH05-GATE': { mixedPct: 80, mockPct: 70, maxCriticalErrors: 2 },
  'CH06-GATE': { mixedPct: 80, mockPct: 70, maxCriticalErrors: 2 },
};

export interface GateResult {
  mixedPct: number;
  mockPct: number | null;
  criticalErrors: number;
}

/** A gate is passed only if every destination of its chapter is mastered AND the gate scene meets its thresholds. */
export function gatePassed(
  gateId: string,
  chapterDestinations: string[],
  mastered: ReadonlySet<string>,
  result: GateResult | undefined,
): boolean {
  const g = GATES[gateId];
  if (!g || !result) return false;
  if (!chapterDestinations.every((d) => mastered.has(d))) return false;
  if (result.mixedPct < g.mixedPct) return false;
  if (g.mockPct !== null && (result.mockPct === null || result.mockPct < g.mockPct)) return false;
  return result.criticalErrors <= g.maxCriticalErrors;
}

export interface ProgressInput {
  destinations: RefDestination[];
  chapters: RefChapter[];
  /** Destinations whose evidence satisfies the mastery rule. */
  mastered: ReadonlySet<string>;
  gateResults: Record<string, GateResult>;
}

/** Computes every destination's state. A destination opens only when its prerequisite is mastered or its gate passed. */
export function computeProgress(p: ProgressInput): {
  states: Record<string, DestState>;
  gates: Record<string, boolean>;
} {
  const gates: Record<string, boolean> = {};
  for (const ch of p.chapters)
    gates[ch.gate] = gatePassed(ch.gate, ch.destinations, p.mastered, p.gateResults[ch.gate]);
  const states: Record<string, DestState> = {};
  for (const d of p.destinations) {
    const u = d.unlock;
    let open: boolean;
    if (u.type === 'chapter-gate') open = u.requires === null || gates[u.requires] === true;
    else open = u.requires !== null && p.mastered.has(u.requires);
    // A destination only counts as mastered if it is also reachable: mastery cannot be claimed past a closed door.
    states[d.id] = !open ? 'locked' : p.mastered.has(d.id) ? 'mastered' : 'unlocked';
  }
  return { states, gates };
}

export { evaluateDestination };
export type { DestinationEvidence, DestinationRule };
