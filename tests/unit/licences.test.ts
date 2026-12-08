import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS module
import { check } from '../../scripts/check-licences.mjs';

const licences = { licences: [{ id: 'LIC-ORIGINAL' }, { id: 'LIC-NONE', forbidden: true }] };

describe('licence guard', () => {
  it('passes when covered', () =>
    expect(
      check(['content/a/b.json'], { entries: [{ path: 'content/a/**', licence: 'LIC-ORIGINAL' }] }, licences),
    ).toEqual([]));
  it('fails on an uncovered file', () =>
    expect(check(['content/x.json'], { entries: [] }, licences)[0]).toMatch(/no licence manifest entry/));
  it('fails on unknown licence id', () =>
    expect(check([], { entries: [{ path: 'content/a', licence: 'LIC-X' }] }, licences)[0]).toMatch(/unknown/));
  it('fails on forbidden licence', () =>
    expect(check([], { entries: [{ path: 'content/a', licence: 'LIC-NONE' }] }, licences)[0]).toMatch(/not allowed/));
});
