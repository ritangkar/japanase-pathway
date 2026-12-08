import { describe, expect, it } from 'vitest';
import { parseHash } from '../../src/router';

describe('parseHash', () => {
  it('treats empty hash as root', () => expect(parseHash('')).toEqual({ path: '/', segments: [] }));
  it('parses nested paths', () =>
    expect(parseHash('#/journey/D202')).toEqual({ path: '/journey/D202', segments: ['journey', 'D202'] }));
  it('ignores query strings', () => expect(parseHash('#/a?x=1').path).toBe('/a'));
});
