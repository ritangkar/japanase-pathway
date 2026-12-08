import { describe, expect, it } from 'vitest';
import { chapters, destinations, modules } from '../../../src/journey/ref';

describe('professional lane', () => {
  it('has the 14 handoff modules, kept apart from the 66 destinations', () => {
    expect(modules.map((m) => m.id)).toEqual(
      Array.from({ length: 14 }, (_, i) => `P${String(i + 1).padStart(2, '0')}`),
    );
    expect(destinations.length).toBe(66);
    expect(destinations.some((d) => d.id.startsWith('P'))).toBe(false);
  });
  it('unlocks every module behind a real chapter gate, never earlier modules out of order', () => {
    const gates = new Set(chapters.map((c) => c.gate));
    let last = -1;
    for (const m of modules) {
      expect(m.unlock.type).toBe('chapter-gate');
      expect(gates.has(m.unlock.requires as string)).toBe(true);
      const idx = chapters.findIndex((c) => c.gate === m.unlock.requires);
      expect(idx).toBeGreaterThanOrEqual(last);
      last = idx;
    }
  });
});
