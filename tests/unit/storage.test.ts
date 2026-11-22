import { describe, expect, it } from 'vitest';
import { readPreferences, savePreferences } from '../../src/game/storage';

describe('local preferences', () => {
  it('recovers safely from invalid or unavailable browser storage', () => {
    expect(readPreferences({ getItem: () => 'bad json' })).toEqual({ muted: false, quality: 'high', scores: {} });
    expect(readPreferences({ getItem: () => { throw new Error('blocked'); } }).quality).toBe('high');
    expect(() => savePreferences({ muted: true, quality: 'low', scores: {} }, { setItem: () => { throw new Error('quota'); } })).not.toThrow();
  });
  it('rejects invalid scores and unknown settings from persisted data', () => {
    const saved = { muted: 'false', quality: 'ultra', scores: { survey: 3500.7, deep: -100, rush: '5000', fake: 100 } };
    expect(readPreferences({ getItem: () => JSON.stringify(saved) })).toEqual({ muted: false, quality: 'high', scores: { survey: 3500 } });
  });
  it('round-trips audio, quality and mission records', () => {
    let data = '';
    const storage = { getItem: () => data, setItem: (_: string, value: string) => { data = value; } };
    const settings = { muted: true, quality: 'low' as const, scores: { deep: 9990 } };
    savePreferences(settings, storage);
    expect(readPreferences(storage)).toEqual(settings);
  });
});
