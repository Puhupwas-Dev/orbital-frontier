export type MissionId = 'survey' | 'deep' | 'rush' | 'practice' | 'daily' | 'salvage' | 'rescue' | 'scan' | 'delivery' | 'campaign';

export type MissionCategory =
  | 'survey'
  | 'salvage'
  | 'rescue'
  | 'scan'
  | 'delivery'
  | 'practice'
  | 'daily'
  | 'campaign';

export type Phase = 'flying' | 'paused' | 'complete' | 'failed';

export interface Vec2 {
  x: number;
  z: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface FlightInput {
  thrust: number;
  steer: number;
  boost: boolean;
  brake: boolean;
  dock: boolean;
  strafe?: number;
  roll?: number;
  dash?: boolean;
  quickTurn?: boolean;
  tractor?: boolean;
  repair?: boolean;
}

export interface Asteroid extends Vec2 {
  radius: number;
  rotation: number;
  variant: number;
  destructible?: boolean;
  hp?: number;
  maxHp?: number;
  destroyed?: boolean;
}

export type SalvageKind = 'core' | 'cargo' | 'research' | 'recorder' | 'satellite' | 'optional_relic' | 'escape_pod' | 'anomaly';

export interface Core extends Vec2 {
  id: number;
  collected: boolean;
  kind?: SalvageKind;
  label?: string;
  optional?: boolean;
  fragile?: boolean;
  integrity?: number;
  mass?: number;
  value?: number;
  scanned?: boolean;
  scanProgress?: number;
  vx?: number;
  vz?: number;
  escortActive?: boolean;
}

export interface DestructibleDebris extends Vec2 {
  id: number;
  radius: number;
  hp: number;
  maxHp: number;
  kind: 'panel' | 'strut' | 'container' | 'wreck_section';
  rotation: number;
  destroyed: boolean;
  value: number;
}

export interface Landmark extends Vec2 {
  id: string;
  name: string;
  kind: 'station' | 'wreck' | 'relay' | 'beacon' | 'outpost' | 'monolith';
  radius: number;
  discovered: boolean;
  doorOpen?: boolean;
  beaconActive?: boolean;
  machineryOnline?: boolean;
  logId?: string;
  description: string;
}

export type PowerSubsystem = 'engines' | 'shields' | 'salvage';

export interface PowerAllocation {
  engines: number;
  shields: number;
  salvage: number;
}

export type EmergencyKind = 'engine_failure' | 'fuel_leak' | 'scanner_damage' | 'hull_breach';

export interface EmergencyEventState {
  id: string;
  kind: EmergencyKind;
  label: string;
  description: string;
  severity: 'warning' | 'critical';
  active: boolean;
  repairProgress: number;
  repairRequired: number;
  timeRemaining: number;
}

export interface TractorState {
  active: boolean;
  lockedTargetId: number | null;
  distance: number;
  tension: number;
  pulling: boolean;
  maxRange: number;
  heatLoad: number;
}

export interface DockingCorridorState {
  inCorridor: boolean;
  aligned: boolean;
  assistActive: boolean;
  lateralError: number;
  angleError: number;
  distanceToPad: number;
  approachSpeed: number;
  stage: 'away' | 'approach' | 'aligned' | 'ready' | 'docked';
}

export interface ManeuverState {
  bankAngle: number;
  rollAngle: number;
  driftFactor: number;
  dashCooldown: number;
  dashTimer: number;
  quickTurnTimer: number;
  brakingIntensity: number;
  lateralThrust: number;
}

export type EnvironmentalEventKind = 'meteor_shower' | 'electrical_storm' | 'solar_flare' | 'debris_surge';

export interface ActiveEnvironmentalEvent {
  id: string;
  kind: EnvironmentalEventKind;
  label: string;
  description: string;
  elapsed: number;
  duration: number;
  intensity: number;
  center: Vec2;
  radius: number;
}

export type TrafficRole = 'civilian' | 'patrol' | 'salvage' | 'responder';

export interface TrafficVessel {
  id: string;
  name: string;
  role: TrafficRole;
  position: Vec2;
  velocity: Vec2;
  heading: number;
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
  active: boolean;
}

export type DifficultyPreset = 'cadet' | 'frontier' | 'veteran' | 'hardcore' | 'custom';

export interface DifficultySettings {
  preset: DifficultyPreset;
  hazardIntensity: number; // 0.5 to 2.0
  timerMultiplier: number; // 0.6 to 1.6
  damageMultiplier: number; // 0.25 to 2.0
  dockingAssist: boolean;
  flightAssist: boolean;
  emergencyFrequency: number; // 0 to 2.0
}

export type ShipId = 'pathfinder' | 'kestrel' | 'titan' | 'specter' | 'aegis';

export interface ShipDefinition {
  id: ShipId;
  name: string;
  callsign: string;
  role: string;
  description: string;
  cost: number;
  unlockRank: number;
  equipmentSlots: number;
  baseStats: {
    maxSpeed: number;
    acceleration: number;
    turnRate: number;
    hullMax: number;
    fuelMax: number;
    scannerRange: number;
    cargoCapacity: number;
    tractorPower: number;
  };
}

export type UpgradeKey = 'engines' | 'shields' | 'fuel' | 'scanner' | 'cargo' | 'tractor';

export interface ShipUpgrades {
  engines: number;
  shields: number;
  fuel: number;
  scanner: number;
  cargo: number;
  tractor: number;
}

export type EquipmentId =
  | 'reinforced_shield_core'
  | 'deep_scan_array'
  | 'mag_grapple_coil'
  | 'expanded_cargo_rack'
  | 'emergency_repair_rig'
  | 'overdrive_capacitor'
  | 'stealth_baffle'
  | 'stabilizer_fins';

export interface EquipmentDefinition {
  id: EquipmentId;
  name: string;
  category: 'defense' | 'salvage' | 'utility' | 'propulsion';
  description: string;
  tradeoff: string;
  cost: number;
  modifiers: {
    shieldDurationBonus?: number;
    cargoDelta?: number;
    scannerRangeBonus?: number;
    tractorRangeBonus?: number;
    tractorForceBonus?: number;
    repairSpeedBonus?: number;
    boostEfficiencyBonus?: number;
    driftControlBonus?: number;
  };
}

export type FactionId = 'survey_corps' | 'rescue_authority' | 'salvagers_guild' | 'station_authority';

export interface FactionDefinition {
  id: FactionId;
  name: string;
  shortName: string;
  leader: string;
  color: string;
  description: string;
  perks: { tier: number; threshold: number; title: string; bonus: string }[];
}

export interface DialogueChoice {
  id: string;
  label: string;
  reply: string;
  reputationDelta?: Partial<Record<FactionId, number>>;
  creditsDelta?: number;
  unlockFlag?: string;
}

export interface CharacterDialogue {
  id: string;
  speaker: string;
  role: string;
  faction: FactionId;
  mood: 'calm' | 'urgent' | 'pleased' | 'concerned';
  text: string;
  choices?: DialogueChoice[];
}

export type CertificationTrack = 'rescue' | 'racing' | 'exploration' | 'salvage';

export interface CertificationLevel {
  track: CertificationTrack;
  tier: number;
  title: string;
  requirement: string;
  rewardCredits: number;
  rewardTitle: string;
}

export type PaintPattern = 'solid' | 'stripe' | 'chevron' | 'hazard' | 'orbital';
export type DecalId = 'none' | 'compass' | 'phoenix' | 'guild_crest' | 'frontier_star' | 'rescue_cross';
export type EngineColorId = 'mint' | 'amber' | 'cobalt' | 'crimson' | 'violet';
export type CockpitThemeId = 'mint_ops' | 'amber_industrial' | 'cobalt_tactical' | 'high_contrast';

export interface ShipAppearance {
  liveryId: string;
  pattern: PaintPattern;
  decal: DecalId;
  engineColor: EngineColorId;
  cockpitTheme: CockpitThemeId;
  shipName: string;
}

export interface SectorNode {
  id: string;
  name: string;
  region: string;
  x: number;
  y: number;
  seed: number;
  hazardLevel: 1 | 2 | 3 | 4 | 5;
  discovered: boolean;
  cleared: boolean;
  faction: FactionId;
  landmarks: string[];
  description: string;
  connectedTo: string[];
  recommendedRank: number;
}

export interface EnvironmentalLog {
  id: string;
  title: string;
  author: string;
  sectorId: string;
  timestamp: string;
  excerpt: string;
  discovered: boolean;
}

export interface CampaignChapter {
  id: string;
  chapter: number;
  title: string;
  faction: FactionId;
  sectorId: string;
  missionCategory: MissionCategory;
  briefing: string;
  dispatcherIntro: string;
  objectiveSummary: string;
  rewardCredits: number;
  rewardReputation: number;
  prerequisiteChapter?: number;
  consequenceNote: string;
}

export interface PilotProfile {
  callsign: string;
  credits: number;
  xp: number;
  rank: number;
  activeShip: ShipId;
  unlockedShips: ShipId[];
  upgrades: ShipUpgrades;
  equipped: EquipmentId[];
  appearance: ShipAppearance;
  reputation: Record<FactionId, number>;
  certifications: Record<CertificationTrack, number>;
  campaignProgress: number;
  storyFlags: string[];
  discoveredSectors: string[];
  clearedSectors: string[];
  discoveredLogs: string[];
  rescuedPilots: number;
  totalContracts: number;
  totalOptionalCargo: number;
  unlockedCosmetics: string[];
  completedChallenges: string[];
}

export interface AudioChannels {
  master: number;
  music: number;
  sfx: number;
  radio: number;
  subtitles: boolean;
}

export interface RadioMessage {
  id: string;
  speaker: string;
  channel: string;
  text: string;
  priority: 'routine' | 'alert' | 'story';
  duration: number;
}

export interface PerformanceSettings {
  preset: 'low' | 'medium' | 'high' | 'ultra';
  fpsLimit: 30 | 60 | 120 | 0;
  adaptiveQuality: boolean;
  bloom: boolean;
  particles: number;
  screenDistortion: boolean;
}

export interface SaveSlotMeta {
  slotId: string;
  label: string;
  updatedAt: string;
  callsign: string;
  credits: number;
  rank: number;
  ship: ShipId;
  contracts: number;
  corrupted?: boolean;
}

export interface ReplayBookmark {
  id: string;
  time: number;
  label: string;
  kind: 'collect' | 'impact' | 'emergency' | 'dock' | 'manual';
}

export interface Mission {
  id: MissionId;
  name: string;
  subtitle: string;
  description: string;
  category?: MissionCategory;
  faction?: FactionId;
  sectorId?: string;
  cores: number;
  optionalTargets?: number;
  duration: number;
  asteroids: number;
  spread: number;
  seed: number;
  practice?: boolean;
  rewardCredits?: number;
  fragileCargo?: boolean;
  chainId?: string;
  chainStep?: number;
}

export interface FlightState {
  mission: Mission;
  phase: Phase;
  position: Vec2;
  velocity: Vec2;
  heading: number;
  hull: number;
  maxHull: number;
  fuel: number;
  maxFuel: number;
  elapsed: number;
  immunity: number;
  cores: Core[];
  asteroids: Asteroid[];
  debris: DestructibleDebris[];
  landmarks: Landmark[];
  collected: number;
  optionalCollected: number;
  score: number;
  creditsEarned: number;
  failure: string;
  boosting: boolean;
  heat: number;
  overheated: boolean;
  shieldTime: number;
  shieldCooldown: number;
  supplies: import('./supplies').Supply[];
  power: PowerAllocation;
  maneuver: ManeuverState;
  tractor: TractorState;
  docking: DockingCorridorState;
  emergencies: EmergencyEventState[];
  envEvents: ActiveEnvironmentalEvent[];
  traffic: TrafficVessel[];
  flightPath: Vec2[];
  recoveryChoice: 'pending' | 'quick_return' | 'deep_salvage';
  metrics: {
    damageTaken: number;
    maxSpeed: number;
    boostSeconds: number;
    travelled: number;
    nearMisses: number;
    emergenciesRepaired: number;
    debrisCleared: number;
  };
}

export type FlightEvent =
  | { type: 'collect'; id: number; optional?: boolean }
  | { type: 'supply'; kind: import('./supplies').Supply['kind']; id: number }
  | { type: 'impact'; damage: number; nx?: number; nz?: number; speed?: number }
  | { type: 'emergency'; kind: EmergencyKind }
  | { type: 'repaired'; kind: EmergencyKind }
  | { type: 'env_event'; kind: EnvironmentalEventKind }
  | { type: 'landmark'; id: string }
  | { type: 'debris_destroyed'; id: number }
  | { type: 'dash' }
  | { type: 'quick_turn' }
  | { type: 'complete' | 'failed' };
