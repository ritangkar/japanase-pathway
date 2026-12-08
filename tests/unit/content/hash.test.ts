// @vitest-environment node
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS module
import { sha256 } from '../../../scripts/lib/util.mjs';

describe('asset hashing', () => {
  it('hashes raw bytes, so non-ASCII assets match what the browser computes', () => {
    const bytes = Buffer.from('<svg>日本 出口</svg>', 'utf8');
    expect(sha256(bytes)).toBe('sha256:' + createHash('sha256').update(bytes).digest('hex'));
  });
});
