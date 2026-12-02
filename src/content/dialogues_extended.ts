import type { CharacterDialogue, FactionId } from '../game/types';

export const EXTENDED_DIALOGUES: readonly CharacterDialogue[] = [
  {
    id: 'vance_post_ch1',
    speaker: 'Commander Elena Vance',
    role: 'Mission Dispatcher · Station Authority',
    faction: 'station_authority',
    mood: 'concerned',
    text: 'The flight recorders from First Light Belt confirm it wasn’t solar weather. Something pulsed right through our relay frequencies. Are you ready to take the next leg into Haven Corridor?',
    choices: [
      {
        id: 'ready_immediately',
        label: 'Fuel the tanks. I’ll launch as soon as Rescue clears the lane.',
        reply: 'That’s the spirit, Pathfinder. Captain Chen is patching coordinates to your nav.',
        reputationDelta: { station_authority: 5, rescue_authority: 5 },
        unlockFlag: 'eager_responder',
      },
      {
        id: 'request_upgrade_time',
        label: 'I’ll refit my shields in the Hangar first.',
        reply: 'Smart pilot. Better to arrive five minutes late than in pieces.',
        reputationDelta: { station_authority: 4 },
        creditsDelta: 200,
      },
    ],
  },
  {
    id: 'chen_rescue_follow',
    speaker: 'Captain Mara Chen',
    role: 'Operations Lead · Rescue Authority',
    faction: 'rescue_authority',
    mood: 'urgent',
    text: 'We’ve got faint life-pod pings drifting toward the shadow shelf in Silent Expanse. If we send a heavy barge it’ll take too long. Can your ship handle a high-speed tow?',
    choices: [
      {
        id: 'accept_tow',
        label: 'My tractor emitter is calibrated. Count on me.',
        reply: 'Godspeed, Pathfinder. Med-bay telemetry is linked to your transponder.',
        reputationDelta: { rescue_authority: 8 },
        unlockFlag: 'trusted_rescuer',
      },
      {
        id: 'ask_escort',
        label: 'Have Patrol-04 clear the lane ahead of me.',
        reply: 'Done. Patrol-04 will sweep loose debris on your ingress vector.',
        reputationDelta: { rescue_authority: 5, station_authority: 4 },
      },
    ],
  },
  {
    id: 'jax_salvage_split',
    speaker: 'Foreman Jax Vance',
    role: 'Dockmaster · Salvagers Guild',
    faction: 'salvagers_guild',
    mood: 'pleased',
    text: 'Word travels fast in the dockyard. Those prototype coils you hauled out of Cinder Drift already have three buyers at Solstice Refinery.',
    choices: [
      {
        id: 'sell_to_guild',
        label: 'Keep the hardware inside the Guild.',
        reply: 'Loyal to the people who keep the lights on. Here’s your cut.',
        reputationDelta: { salvagers_guild: 10 },
        creditsDelta: 450,
      },
      {
        id: 'donate_to_corps',
        label: 'Hand the coils over to Survey Corps for anomaly shielding.',
        reply: 'Leaving credits on the table, huh? Lindqvist owes you a favor.',
        reputationDelta: { survey_corps: 10, salvagers_guild: -2 },
        unlockFlag: 'guild_coils_donated',
      },
    ],
  },
  {
    id: 'soren_abyss_brief',
    speaker: 'Director Soren Lindqvist',
    role: 'Lead Scientist · Survey Corps',
    faction: 'survey_corps',
    mood: 'calm',
    text: 'Every harmonic reading points to the Archon Relic Gate in the Kepler Abyssal Ring. Once you stabilize the dampener, we’ll finally know who built it.',
    choices: [
      {
        id: 'focus_science',
        label: 'I’ll log full spectrum telemetry during the approach.',
        reply: 'Thank you. Every data point rewrites our frontier charts.',
        reputationDelta: { survey_corps: 10 },
      },
      {
        id: 'focus_safety',
        label: 'Priority one is keeping the corridor safe for traffic.',
        reply: 'Of course. Science means nothing if pilots can’t fly home.',
        reputationDelta: { station_authority: 6, survey_corps: 5 },
      },
    ],
  },
];

export function getDialoguesForFaction(faction: FactionId): CharacterDialogue[] {
  return EXTENDED_DIALOGUES.filter(d => d.faction === faction);
}
