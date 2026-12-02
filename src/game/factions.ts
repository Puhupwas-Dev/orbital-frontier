import type { CharacterDialogue, DialogueChoice, FactionDefinition, FactionId, PilotProfile } from './types';

export const FACTIONS: readonly FactionDefinition[] = [
  {
    id: 'survey_corps',
    name: 'Kepler Survey Corps',
    shortName: 'SURVEY CORPS',
    leader: 'Director Soren Lindqvist',
    color: '#adf5d7',
    description: 'Cartographers and orbital scientists mapping anomaly corridors and lost research arrays across the outer belt.',
    perks: [
      { tier: 1, threshold: 25, title: 'Survey Clearance', bonus: '+10% scanning & anomaly contract payouts' },
      { tier: 2, threshold: 60, title: 'Telemetry Uplink', bonus: 'Unlocks deep-sector research beacons' },
      { tier: 3, threshold: 100, title: 'Chief Cartographer', bonus: '+20% XP on exploration expeditions' },
    ],
  },
  {
    id: 'rescue_authority',
    name: 'Orbital Rescue Authority',
    shortName: 'RESCUE AUTH',
    leader: 'Captain Mara Chen',
    color: '#7cc6fe',
    description: 'Emergency response fleet dedicated to locating stranded pilots, stabilizing escape pods, and clearing debris lanes.',
    perks: [
      { tier: 1, threshold: 25, title: 'Priority Beacon', bonus: '+15% rescue escort credits' },
      { tier: 2, threshold: 60, title: 'Medical Bay Access', bonus: 'Free hull patch after rescue missions' },
      { tier: 3, threshold: 100, title: 'Vanguard Wing', bonus: 'Unlocks priority responder radio channel' },
    ],
  },
  {
    id: 'salvagers_guild',
    name: 'Independent Salvagers Guild',
    shortName: 'SALVAGE GUILD',
    leader: 'Foreman Jax Vance',
    color: '#e5b878',
    description: 'Pragmatic haulers and wreck-divers who turn derelict hulks and forgotten satellites into frontier profit.',
    perks: [
      { tier: 1, threshold: 25, title: 'Black-Market Appraisal', bonus: '+12% optional relic value' },
      { tier: 2, threshold: 60, title: 'Dockyard Discount', bonus: '10% discount on salvage equipment' },
      { tier: 3, threshold: 100, title: 'Guild Master', bonus: 'Unlocks high-risk derelict contracts' },
    ],
  },
  {
    id: 'station_authority',
    name: 'Kepler Station Authority',
    shortName: 'STATION AUTH',
    leader: 'Commander Elena Vance',
    color: '#c9b6ff',
    description: 'Traffic control, docking marshals, and orbital infrastructure stewards keeping the Kepler Expanse running.',
    perks: [
      { tier: 1, threshold: 25, title: 'Fast-Track Docking', bonus: 'Wider docking corridor tolerance' },
      { tier: 2, threshold: 60, title: 'Fuel Subsidy', bonus: 'Faster station reserve recharge' },
      { tier: 3, threshold: 100, title: 'Command Liaison', bonus: 'Access to classified campaign briefings' },
    ],
  },
];

export const DISPATCHER_NAME = 'Commander Elena Vance';

export function getFaction(id: FactionId): FactionDefinition {
  return FACTIONS.find(f => f.id === id) ?? FACTIONS[0];
}

export function getFactionTier(reputation: number, factionId: FactionId): number {
  const faction = getFaction(factionId);
  let tier = 0;
  for (const perk of faction.perks) {
    if (reputation >= perk.threshold) tier = perk.tier;
  }
  return tier;
}

export function adjustReputation(profile: PilotProfile, factionId: FactionId, delta: number): number {
  const next = Math.max(0, Math.min(200, (profile.reputation[factionId] ?? 0) + delta));
  profile.reputation[factionId] = next;
  return next;
}

export const DIALOGUE_SCENES: readonly CharacterDialogue[] = [
  {
    id: 'intro_briefing',
    speaker: 'Commander Elena Vance',
    role: 'Mission Dispatcher · Station Authority',
    faction: 'station_authority',
    mood: 'calm',
    text: 'Pathfinder, traffic control has cleared your launch slot. The Kepler Expanse is restless today—several survey beacons went dark near the inner belt. How do you want to log this sortie?',
    choices: [
      {
        id: 'by_the_book',
        label: 'Run it strictly by Station protocol.',
        reply: 'Good. Clean telemetry and safe docking keep everyone alive out here.',
        reputationDelta: { station_authority: 6, survey_corps: 3 },
        unlockFlag: 'protocol_pilot',
      },
      {
        id: 'salvage_first',
        label: 'Keep an eye out for unlogged wreck salvage.',
        reply: 'Just don’t let the Guild’s detours cost you the extraction window.',
        reputationDelta: { salvagers_guild: 6 },
        creditsDelta: 150,
        unlockFlag: 'opportunist_pilot',
      },
    ],
  },
  {
    id: 'rescue_debrief',
    speaker: 'Captain Mara Chen',
    role: 'Operations Lead · Rescue Authority',
    faction: 'rescue_authority',
    mood: 'pleased',
    text: 'Our med-bay just cleared the pod crew you towed back. Without your tractor lock, they would have drifted past the outer marker. Take a moment—how should we file the commendation?',
    choices: [
      {
        id: 'credit_crew',
        label: 'Credit the station traffic controllers who spotted the flare.',
        reply: 'Generous—and noticed. Both crews will remember that.',
        reputationDelta: { rescue_authority: 5, station_authority: 5 },
      },
      {
        id: 'claim_bounty',
        label: 'Request the hazard-pay rescue stipend.',
        reply: 'Fair enough. Ships don’t repair themselves on gratitude.',
        reputationDelta: { rescue_authority: 4 },
        creditsDelta: 300,
      },
    ],
  },
  {
    id: 'anomaly_debrief',
    speaker: 'Director Soren Lindqvist',
    role: 'Lead Scientist · Survey Corps',
    faction: 'survey_corps',
    mood: 'concerned',
    text: 'These harmonic readings from the outer belt aren’t natural asteroid resonances. Something artificial is pulsing beneath the dust shelf. Will you share the raw log with the Council or keep it restricted?',
    choices: [
      {
        id: 'open_archive',
        label: 'Publish the telemetry to the Survey open archive.',
        reply: 'Every crew in the sector deserves to know what’s out there.',
        reputationDelta: { survey_corps: 8 },
        unlockFlag: 'shared_anomaly_data',
      },
      {
        id: 'restricted_brief',
        label: 'Send encrypted logs to Station Command only.',
        reply: 'Prudent. We’ll keep panic off the civilian bands until we know more.',
        reputationDelta: { station_authority: 8 },
        unlockFlag: 'encrypted_anomaly_data',
      },
    ],
  },
  {
    id: 'guild_offer',
    speaker: 'Foreman Jax Vance',
    role: 'Dockmaster · Salvagers Guild',
    faction: 'salvagers_guild',
    mood: 'urgent',
    text: 'Listen, pilot—an old relay barge broke apart near Cinder Drift. Half the hull is still intact, and the flight recorder could clear up who cut the tether.',
    choices: [
      {
        id: 'take_contract',
        label: 'I’ll recover the recorder and bring back what’s intact.',
        reply: 'Now you’re talking. Watch the electrical shear near the stern.',
        reputationDelta: { salvagers_guild: 7 },
        unlockFlag: 'cinder_contract_accepted',
      },
      {
        id: 'warn_rescue',
        label: 'Alert Rescue Authority first in case survivors are aboard.',
        reply: 'Smart call. Guild owes you one either way.',
        reputationDelta: { rescue_authority: 6, salvagers_guild: 3 },
        unlockFlag: 'cinder_rescue_alerted',
      },
    ],
  },
];

export function applyDialogueChoice(
  profile: PilotProfile,
  dialogueId: string,
  choiceId: string
): DialogueChoice | null {
  const scene = DIALOGUE_SCENES.find(d => d.id === dialogueId);
  const choice = scene?.choices?.find(c => c.id === choiceId);
  if (!choice) return null;
  if (choice.reputationDelta) {
    for (const [fId, delta] of Object.entries(choice.reputationDelta)) {
      if (typeof delta === 'number') adjustReputation(profile, fId as FactionId, delta);
    }
  }
  if (choice.creditsDelta) {
    profile.credits = Math.max(0, profile.credits + choice.creditsDelta);
  }
  if (choice.unlockFlag && !profile.storyFlags.includes(choice.unlockFlag)) {
    profile.storyFlags.push(choice.unlockFlag);
  }
  return choice;
}
