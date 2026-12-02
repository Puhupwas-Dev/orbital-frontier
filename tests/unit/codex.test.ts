import { describe, expect, it } from 'vitest';
import { CODEX_ENTRIES, searchCodex } from '../../src/content/codex';

describe('codex', () => {
  it('filters entries by search query and category', () => {
    expect(CODEX_ENTRIES.length).toBeGreaterThanOrEqual(8);
    const tractor = searchCodex('tractor', 'protocols');
    expect(tractor.length).toBe(1);
    expect(tractor[0].id).toBe('codex_tractor_physics');
  });
});
