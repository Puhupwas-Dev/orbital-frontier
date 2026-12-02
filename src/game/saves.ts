import type { DifficultySettings, PilotProfile, SaveSlotMeta } from './types';
import { createDefaultProfile } from './progression';
import { createDefaultDifficulty } from './difficulty';

export interface SaveSlotPayload {
  version: number;
  slotId: string;
  label: string;
  updatedAt: string;
  profile: PilotProfile;
  difficulty: DifficultySettings;
  checksum: string;
}

const SLOT_PREFIX = 'orbital-frontier:slot:';
const AUTOSAVE_SLOT = 'autosave';
const SLOT_IDS = ['slot_1', 'slot_2', 'slot_3', AUTOSAVE_SLOT] as const;

export function computeChecksum(raw: string): string {
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function listSaveSlots(): SaveSlotMeta[] {
  const slots: SaveSlotMeta[] = [];
  for (const id of SLOT_IDS) {
    const label = id === AUTOSAVE_SLOT ? 'Autosave' : `Slot ${id.split('_')[1]}`;
    try {
      const raw = localStorage.getItem(`${SLOT_PREFIX}${id}`);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<SaveSlotPayload>;
      if (!parsed.profile || typeof parsed.profile.callsign !== 'string') {
        slots.push({
          slotId: id,
          label,
          updatedAt: parsed.updatedAt ?? 'Unknown',
          callsign: 'CORRUPTED',
          credits: 0,
          rank: 1,
          ship: 'pathfinder',
          contracts: 0,
          corrupted: true,
        });
        continue;
      }
      slots.push({
        slotId: id,
        label: parsed.label ?? label,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
        callsign: parsed.profile.callsign,
        credits: parsed.profile.credits ?? 0,
        rank: parsed.profile.rank ?? 1,
        ship: parsed.profile.activeShip ?? 'pathfinder',
        contracts: parsed.profile.totalContracts ?? 0,
      });
    } catch {
      slots.push({
        slotId: id,
        label,
        updatedAt: 'Error',
        callsign: 'CORRUPTED',
        credits: 0,
        rank: 1,
        ship: 'pathfinder',
        contracts: 0,
        corrupted: true,
      });
    }
  }
  return slots;
}

export function saveToSlot(
  slotId: string,
  profile: PilotProfile,
  difficulty: DifficultySettings,
  label?: string
): { ok: boolean; error?: string; recovered?: boolean } {
  const payloadBase = {
    version: 2,
    slotId,
    label: label ?? (slotId === AUTOSAVE_SLOT ? 'Autosave' : `Slot ${slotId.replace('slot_', '')}`),
    updatedAt: new Date().toISOString(),
    profile,
    difficulty,
  };
  const body = JSON.stringify(payloadBase);
  const full: SaveSlotPayload = { ...payloadBase, checksum: computeChecksum(body) };
  const serialized = JSON.stringify(full);
  try {
    localStorage.setItem(`${SLOT_PREFIX}${slotId}`, serialized);
    return { ok: true };
  } catch (err) {
    // Recovery: clear oldest non-autosave replay/cache or fallback to autosave slot
    try {
      localStorage.removeItem('orbital-frontier:v1:replays');
      localStorage.setItem(`${SLOT_PREFIX}${slotId}`, serialized);
      return { ok: true, recovered: true };
    } catch {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Browser storage quota exceeded or disabled.',
      };
    }
  }
}

export function loadFromSlot(slotId: string): {
  ok: boolean;
  profile: PilotProfile;
  difficulty: DifficultySettings;
  error?: string;
} {
  try {
    const raw = localStorage.getItem(`${SLOT_PREFIX}${slotId}`);
    if (!raw) {
      return {
        ok: false,
        profile: createDefaultProfile(),
        difficulty: createDefaultDifficulty(),
        error: 'No save found in this slot.',
      };
    }
    const parsed = JSON.parse(raw) as SaveSlotPayload;
    if (!parsed.profile || !parsed.difficulty) {
      return {
        ok: false,
        profile: createDefaultProfile(),
        difficulty: createDefaultDifficulty(),
        error: 'Save data is incomplete or corrupted. Loaded safe defaults.',
      };
    }
    return {
      ok: true,
      profile: { ...createDefaultProfile(), ...parsed.profile },
      difficulty: { ...createDefaultDifficulty(), ...parsed.difficulty },
    };
  } catch {
    return {
      ok: false,
      profile: createDefaultProfile(),
      difficulty: createDefaultDifficulty(),
      error: 'Could not parse save slot. Safe default profile restored.',
    };
  }
}

export function deleteSaveSlot(slotId: string): boolean {
  try {
    localStorage.removeItem(`${SLOT_PREFIX}${slotId}`);
    return true;
  } catch {
    return false;
  }
}

export function autosaveProfile(profile: PilotProfile, difficulty: DifficultySettings): { ok: boolean; error?: string } {
  return saveToSlot(AUTOSAVE_SLOT, profile, difficulty, 'Autosave');
}
