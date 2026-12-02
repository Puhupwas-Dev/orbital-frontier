import { describe, expect, it } from 'vitest';
import { createDefaultDifficulty } from '../../src/game/difficulty';
import { createDefaultProfile } from '../../src/game/progression';
import { autosaveProfile, deleteSaveSlot, listSaveSlots, loadFromSlot, saveToSlot } from '../../src/game/saves';

function installMockStorage(): void {
  const store = new Map<string, string>();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    get length() { return store.size; },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    removeItem: (k: string) => { store.delete(k); },
    setItem: (k: string, v: string) => { store.set(k, v); },
  };
}

describe('multi-slot saves', () => {
  it('saves, lists, loads, and deletes profile slots with recovery', () => {
    installMockStorage();
    const profile = createDefaultProfile('ACE-99');
    profile.credits = 4500;
    const diff = createDefaultDifficulty();

    const saveRes = saveToSlot('slot_1', profile, diff);
    expect(saveRes.ok).toBe(true);
    expect(autosaveProfile(profile, diff).ok).toBe(true);

    const list = listSaveSlots();
    expect(list.some(s => s.slotId === 'slot_1' && s.callsign === 'ACE-99')).toBe(true);

    const loaded = loadFromSlot('slot_1');
    expect(loaded.ok).toBe(true);
    expect(loaded.profile.credits).toBe(4500);

    expect(deleteSaveSlot('slot_1')).toBe(true);
  });
});
