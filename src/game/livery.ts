export type LiveryId = 'pathfinder' | 'ember' | 'glacier';

export interface Livery {
  id: LiveryId;
  title: string;
  description: string;
  hull: number;
  trim: number;
  engine: number;
  canopy: number;
}

export const LIVERIES: readonly Livery[] = [
  { id: 'pathfinder', title: 'Pathfinder', description: 'Survey alloy with mint engine lighting.', hull: 0x687c79, trim: 0xd3dfd4, engine: 0xadf5d7, canopy: 0x1e6c69 },
  { id: 'ember', title: 'Ember', description: 'Warm copper alloy with amber engine lighting.', hull: 0x8b6150, trim: 0xf4d4a8, engine: 0xffb66f, canopy: 0x694d2d },
  { id: 'glacier', title: 'Glacier', description: 'Cool blue alloy with ice-blue engine lighting.', hull: 0x527e99, trim: 0xe0edff, engine: 0x93d4ff, canopy: 0x285372 },
];

export function getLivery(id: unknown): Livery {
  return LIVERIES.find(livery => livery.id === id) ?? LIVERIES[0];
}
