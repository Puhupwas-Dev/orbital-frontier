export interface HandbookTopic {
  id: string;
  module: 'flight' | 'salvage' | 'systems' | 'world' | 'story' | 'production';
  title: string;
  keybindHint: string;
  steps: string[];
  tip: string;
}

export const PILOT_HANDBOOK: readonly HandbookTopic[] = [
  {
    id: 'hb_flight_1_10',
    module: 'flight',
    title: 'Responsive Thrust & Banking (Rev 1)',
    keybindHint: 'W / S / A / D',
    steps: [
      'Apply forward or reverse thrust smoothly.',
      'Notice the hull bank into turns to preview your lateral arc.',
      'Use Space to engage high-authority braking thrusters.',
    ],
    tip: 'Feather thrust before entering dense asteroid clusters.',
  },
  {
    id: 'hb_flight_1_22',
    module: 'flight',
    title: 'Lateral Thrusters & Quick Turn (Rev 1)',
    keybindHint: 'Z / X / B',
    steps: [
      'Use Z and X to strafe sideways without changing heading.',
      'Press B for a rapid 180-degree flip when reversing course.',
    ],
    tip: 'Combine lateral strafe with tractor towing to dodge drifting rocks.',
  },
  {
    id: 'hb_flight_1_33',
    module: 'flight',
    title: 'Controlled Dash & Roll (Rev 1)',
    keybindHint: 'V / , / .',
    steps: [
      'Press V for a short directional dash burst (2.6s cooldown).',
      'Use comma and period keys for optional roll attitude adjustments.',
    ],
    tip: 'Save Dash for clearing meteor showers or escaping tight pockets.',
  },
  {
    id: 'hb_salvage_1_44',
    module: 'salvage',
    title: 'Tether & Tractor Beam (Rev 1)',
    keybindHint: 'G',
    steps: [
      'Hold G within 72m of any salvage target to lock the tractor beam.',
      'Manage ship velocity so line tension stays below 80% on fragile pods.',
    ],
    tip: 'Route 60% power to Salvage [4] to extend tractor range.',
  },
  {
    id: 'hb_salvage_1_55',
    module: 'salvage',
    title: 'Interactive Docking Corridor (Rev 1)',
    keybindHint: 'E',
    steps: [
      'Align within 11m laterally of the station landing corridor.',
      'Reduce speed below 12 m/s within 23m and press E to dock.',
    ],
    tip: 'Enable Docking Assist in Difficulty settings for automatic lateral centering.',
  },
  {
    id: 'hb_systems_1_66',
    module: 'systems',
    title: 'Power Allocation Matrix (Rev 1)',
    keybindHint: '1 / 2 / 3 / 4',
    steps: [
      'Press 1 for Balanced, 2 for Engines, 3 for Shields, or 4 for Salvage.',
      'Shift power to Engines on timed runs or Salvage during heavy towing.',
    ],
    tip: 'Power shifts take effect immediately with zero cooldown.',
  },
  {
    id: 'hb_systems_1_77',
    module: 'systems',
    title: 'In-Flight Emergency Repairs (Rev 1)',
    keybindHint: 'R',
    steps: [
      'Heavy impacts can trigger thruster faults, fuel leaks, or scanner interference.',
      'Hold R to run the field repair cycle until the subsystem clears.',
    ],
    tip: 'Equipping Auto-Weld Repair Rig doubles repair speed.',
  },
  {
    id: 'hb_world_1_88',
    module: 'world',
    title: 'Living Stations & Traffic (Rev 1)',
    keybindHint: 'Visual / Radar',
    steps: [
      'Watch for rotating cargo cranes and blinking runway beacons at anchors.',
      'Civilian, patrol, and rescue vessels follow orbital lanes.',
    ],
    tip: 'Fly near landmarks to activate dormant beacons and decrypt flight logs.',
  },
  {
    id: 'hb_world_1_99',
    module: 'world',
    title: 'Environmental Events (Rev 1)',
    keybindHint: 'Hazard HUD',
    steps: [
      'Electrical storms drain boost reserve; solar flares elevate thruster heat.',
      'Meteor showers buffet unshielded hulls—pulse shields [F] to absorb hits.',
    ],
    tip: 'Reduced-motion settings automatically disable intense screen distortion.',
  },
  {
    id: 'hb_story_1_110',
    module: 'story',
    title: 'Factions & Campaign (Rev 1)',
    keybindHint: 'Story Tab',
    steps: [
      'Complete contracts for Survey Corps, Rescue Authority, Salvagers Guild, and Station Authority.',
      'Dialogue choices shape reputation, credits, and campaign outcomes.',
    ],
    tip: 'Check Environmental Flight Logs after visiting sector landmarks.',
  },
  {
    id: 'hb_production_1_121',
    module: 'production',
    title: 'Save Slots, Audio & Accessibility (Rev 1)',
    keybindHint: 'Career / Settings',
    steps: [
      'Use 3 manual save slots plus automatic checkpointing.',
      'Adjust Music, SFX, and Radio subtitle volumes independently.',
    ],
    tip: 'Adaptive quality automatically lowers expensive effects if frame rate drops.',
  },
  {
    id: 'hb_flight_2_132',
    module: 'flight',
    title: 'Responsive Thrust & Banking (Rev 2)',
    keybindHint: 'W / S / A / D',
    steps: [
      'Apply forward or reverse thrust smoothly.',
      'Notice the hull bank into turns to preview your lateral arc.',
      'Use Space to engage high-authority braking thrusters.',
    ],
    tip: 'Feather thrust before entering dense asteroid clusters.',
  },
  {
    id: 'hb_flight_2_144',
    module: 'flight',
    title: 'Lateral Thrusters & Quick Turn (Rev 2)',
    keybindHint: 'Z / X / B',
    steps: [
      'Use Z and X to strafe sideways without changing heading.',
      'Press B for a rapid 180-degree flip when reversing course.',
    ],
    tip: 'Combine lateral strafe with tractor towing to dodge drifting rocks.',
  },
  {
    id: 'hb_flight_2_155',
    module: 'flight',
    title: 'Controlled Dash & Roll (Rev 2)',
    keybindHint: 'V / , / .',
    steps: [
      'Press V for a short directional dash burst (2.6s cooldown).',
      'Use comma and period keys for optional roll attitude adjustments.',
    ],
    tip: 'Save Dash for clearing meteor showers or escaping tight pockets.',
  },
  {
    id: 'hb_salvage_2_166',
    module: 'salvage',
    title: 'Tether & Tractor Beam (Rev 2)',
    keybindHint: 'G',
    steps: [
      'Hold G within 72m of any salvage target to lock the tractor beam.',
      'Manage ship velocity so line tension stays below 80% on fragile pods.',
    ],
    tip: 'Route 60% power to Salvage [4] to extend tractor range.',
  },
  {
    id: 'hb_salvage_2_177',
    module: 'salvage',
    title: 'Interactive Docking Corridor (Rev 2)',
    keybindHint: 'E',
    steps: [
      'Align within 11m laterally of the station landing corridor.',
      'Reduce speed below 12 m/s within 23m and press E to dock.',
    ],
    tip: 'Enable Docking Assist in Difficulty settings for automatic lateral centering.',
  },
  {
    id: 'hb_systems_2_188',
    module: 'systems',
    title: 'Power Allocation Matrix (Rev 2)',
    keybindHint: '1 / 2 / 3 / 4',
    steps: [
      'Press 1 for Balanced, 2 for Engines, 3 for Shields, or 4 for Salvage.',
      'Shift power to Engines on timed runs or Salvage during heavy towing.',
    ],
    tip: 'Power shifts take effect immediately with zero cooldown.',
  },
  {
    id: 'hb_systems_2_199',
    module: 'systems',
    title: 'In-Flight Emergency Repairs (Rev 2)',
    keybindHint: 'R',
    steps: [
      'Heavy impacts can trigger thruster faults, fuel leaks, or scanner interference.',
      'Hold R to run the field repair cycle until the subsystem clears.',
    ],
    tip: 'Equipping Auto-Weld Repair Rig doubles repair speed.',
  },
  {
    id: 'hb_world_2_210',
    module: 'world',
    title: 'Living Stations & Traffic (Rev 2)',
    keybindHint: 'Visual / Radar',
    steps: [
      'Watch for rotating cargo cranes and blinking runway beacons at anchors.',
      'Civilian, patrol, and rescue vessels follow orbital lanes.',
    ],
    tip: 'Fly near landmarks to activate dormant beacons and decrypt flight logs.',
  },
  {
    id: 'hb_world_2_221',
    module: 'world',
    title: 'Environmental Events (Rev 2)',
    keybindHint: 'Hazard HUD',
    steps: [
      'Electrical storms drain boost reserve; solar flares elevate thruster heat.',
      'Meteor showers buffet unshielded hulls—pulse shields [F] to absorb hits.',
    ],
    tip: 'Reduced-motion settings automatically disable intense screen distortion.',
  },
  {
    id: 'hb_story_2_232',
    module: 'story',
    title: 'Factions & Campaign (Rev 2)',
    keybindHint: 'Story Tab',
    steps: [
      'Complete contracts for Survey Corps, Rescue Authority, Salvagers Guild, and Station Authority.',
      'Dialogue choices shape reputation, credits, and campaign outcomes.',
    ],
    tip: 'Check Environmental Flight Logs after visiting sector landmarks.',
  },
  {
    id: 'hb_production_2_243',
    module: 'production',
    title: 'Save Slots, Audio & Accessibility (Rev 2)',
    keybindHint: 'Career / Settings',
    steps: [
      'Use 3 manual save slots plus automatic checkpointing.',
      'Adjust Music, SFX, and Radio subtitle volumes independently.',
    ],
    tip: 'Adaptive quality automatically lowers expensive effects if frame rate drops.',
  },
  {
    id: 'hb_flight_3_254',
    module: 'flight',
    title: 'Responsive Thrust & Banking (Rev 3)',
    keybindHint: 'W / S / A / D',
    steps: [
      'Apply forward or reverse thrust smoothly.',
      'Notice the hull bank into turns to preview your lateral arc.',
      'Use Space to engage high-authority braking thrusters.',
    ],
    tip: 'Feather thrust before entering dense asteroid clusters.',
  },
  {
    id: 'hb_flight_3_266',
    module: 'flight',
    title: 'Lateral Thrusters & Quick Turn (Rev 3)',
    keybindHint: 'Z / X / B',
    steps: [
      'Use Z and X to strafe sideways without changing heading.',
      'Press B for a rapid 180-degree flip when reversing course.',
    ],
    tip: 'Combine lateral strafe with tractor towing to dodge drifting rocks.',
  },
  {
    id: 'hb_flight_3_277',
    module: 'flight',
    title: 'Controlled Dash & Roll (Rev 3)',
    keybindHint: 'V / , / .',
    steps: [
      'Press V for a short directional dash burst (2.6s cooldown).',
      'Use comma and period keys for optional roll attitude adjustments.',
    ],
    tip: 'Save Dash for clearing meteor showers or escaping tight pockets.',
  },
  {
    id: 'hb_salvage_3_288',
    module: 'salvage',
    title: 'Tether & Tractor Beam (Rev 3)',
    keybindHint: 'G',
    steps: [
      'Hold G within 72m of any salvage target to lock the tractor beam.',
      'Manage ship velocity so line tension stays below 80% on fragile pods.',
    ],
    tip: 'Route 60% power to Salvage [4] to extend tractor range.',
  },
  {
    id: 'hb_salvage_3_299',
    module: 'salvage',
    title: 'Interactive Docking Corridor (Rev 3)',
    keybindHint: 'E',
    steps: [
      'Align within 11m laterally of the station landing corridor.',
      'Reduce speed below 12 m/s within 23m and press E to dock.',
    ],
    tip: 'Enable Docking Assist in Difficulty settings for automatic lateral centering.',
  },
  {
    id: 'hb_systems_3_310',
    module: 'systems',
    title: 'Power Allocation Matrix (Rev 3)',
    keybindHint: '1 / 2 / 3 / 4',
    steps: [
      'Press 1 for Balanced, 2 for Engines, 3 for Shields, or 4 for Salvage.',
      'Shift power to Engines on timed runs or Salvage during heavy towing.',
    ],
    tip: 'Power shifts take effect immediately with zero cooldown.',
  },
  {
    id: 'hb_systems_3_321',
    module: 'systems',
    title: 'In-Flight Emergency Repairs (Rev 3)',
    keybindHint: 'R',
    steps: [
      'Heavy impacts can trigger thruster faults, fuel leaks, or scanner interference.',
      'Hold R to run the field repair cycle until the subsystem clears.',
    ],
    tip: 'Equipping Auto-Weld Repair Rig doubles repair speed.',
  },
  {
    id: 'hb_world_3_332',
    module: 'world',
    title: 'Living Stations & Traffic (Rev 3)',
    keybindHint: 'Visual / Radar',
    steps: [
      'Watch for rotating cargo cranes and blinking runway beacons at anchors.',
      'Civilian, patrol, and rescue vessels follow orbital lanes.',
    ],
    tip: 'Fly near landmarks to activate dormant beacons and decrypt flight logs.',
  },
  {
    id: 'hb_world_3_343',
    module: 'world',
    title: 'Environmental Events (Rev 3)',
    keybindHint: 'Hazard HUD',
    steps: [
      'Electrical storms drain boost reserve; solar flares elevate thruster heat.',
      'Meteor showers buffet unshielded hulls—pulse shields [F] to absorb hits.',
    ],
    tip: 'Reduced-motion settings automatically disable intense screen distortion.',
  },
  {
    id: 'hb_story_3_354',
    module: 'story',
    title: 'Factions & Campaign (Rev 3)',
    keybindHint: 'Story Tab',
    steps: [
      'Complete contracts for Survey Corps, Rescue Authority, Salvagers Guild, and Station Authority.',
      'Dialogue choices shape reputation, credits, and campaign outcomes.',
    ],
    tip: 'Check Environmental Flight Logs after visiting sector landmarks.',
  },
  {
    id: 'hb_production_3_365',
    module: 'production',
    title: 'Save Slots, Audio & Accessibility (Rev 3)',
    keybindHint: 'Career / Settings',
    steps: [
      'Use 3 manual save slots plus automatic checkpointing.',
      'Adjust Music, SFX, and Radio subtitle volumes independently.',
    ],
    tip: 'Adaptive quality automatically lowers expensive effects if frame rate drops.',
  },
  {
    id: 'hb_flight_4_376',
    module: 'flight',
    title: 'Responsive Thrust & Banking (Rev 4)',
    keybindHint: 'W / S / A / D',
    steps: [
      'Apply forward or reverse thrust smoothly.',
      'Notice the hull bank into turns to preview your lateral arc.',
      'Use Space to engage high-authority braking thrusters.',
    ],
    tip: 'Feather thrust before entering dense asteroid clusters.',
  },
  {
    id: 'hb_flight_4_388',
    module: 'flight',
    title: 'Lateral Thrusters & Quick Turn (Rev 4)',
    keybindHint: 'Z / X / B',
    steps: [
      'Use Z and X to strafe sideways without changing heading.',
      'Press B for a rapid 180-degree flip when reversing course.',
    ],
    tip: 'Combine lateral strafe with tractor towing to dodge drifting rocks.',
  },
  {
    id: 'hb_flight_4_399',
    module: 'flight',
    title: 'Controlled Dash & Roll (Rev 4)',
    keybindHint: 'V / , / .',
    steps: [
      'Press V for a short directional dash burst (2.6s cooldown).',
      'Use comma and period keys for optional roll attitude adjustments.',
    ],
    tip: 'Save Dash for clearing meteor showers or escaping tight pockets.',
  },
  {
    id: 'hb_salvage_4_410',
    module: 'salvage',
    title: 'Tether & Tractor Beam (Rev 4)',
    keybindHint: 'G',
    steps: [
      'Hold G within 72m of any salvage target to lock the tractor beam.',
      'Manage ship velocity so line tension stays below 80% on fragile pods.',
    ],
    tip: 'Route 60% power to Salvage [4] to extend tractor range.',
  },
  {
    id: 'hb_salvage_4_421',
    module: 'salvage',
    title: 'Interactive Docking Corridor (Rev 4)',
    keybindHint: 'E',
    steps: [
      'Align within 11m laterally of the station landing corridor.',
      'Reduce speed below 12 m/s within 23m and press E to dock.',
    ],
    tip: 'Enable Docking Assist in Difficulty settings for automatic lateral centering.',
  },
  {
    id: 'hb_systems_4_432',
    module: 'systems',
    title: 'Power Allocation Matrix (Rev 4)',
    keybindHint: '1 / 2 / 3 / 4',
    steps: [
      'Press 1 for Balanced, 2 for Engines, 3 for Shields, or 4 for Salvage.',
      'Shift power to Engines on timed runs or Salvage during heavy towing.',
    ],
    tip: 'Power shifts take effect immediately with zero cooldown.',
  },
  {
    id: 'hb_systems_4_443',
    module: 'systems',
    title: 'In-Flight Emergency Repairs (Rev 4)',
    keybindHint: 'R',
    steps: [
      'Heavy impacts can trigger thruster faults, fuel leaks, or scanner interference.',
      'Hold R to run the field repair cycle until the subsystem clears.',
    ],
    tip: 'Equipping Auto-Weld Repair Rig doubles repair speed.',
  },
  {
    id: 'hb_world_4_454',
    module: 'world',
    title: 'Living Stations & Traffic (Rev 4)',
    keybindHint: 'Visual / Radar',
    steps: [
      'Watch for rotating cargo cranes and blinking runway beacons at anchors.',
      'Civilian, patrol, and rescue vessels follow orbital lanes.',
    ],
    tip: 'Fly near landmarks to activate dormant beacons and decrypt flight logs.',
  },
  {
    id: 'hb_world_4_465',
    module: 'world',
    title: 'Environmental Events (Rev 4)',
    keybindHint: 'Hazard HUD',
    steps: [
      'Electrical storms drain boost reserve; solar flares elevate thruster heat.',
      'Meteor showers buffet unshielded hulls—pulse shields [F] to absorb hits.',
    ],
    tip: 'Reduced-motion settings automatically disable intense screen distortion.',
  },
  {
    id: 'hb_story_4_476',
    module: 'story',
    title: 'Factions & Campaign (Rev 4)',
    keybindHint: 'Story Tab',
    steps: [
      'Complete contracts for Survey Corps, Rescue Authority, Salvagers Guild, and Station Authority.',
      'Dialogue choices shape reputation, credits, and campaign outcomes.',
    ],
    tip: 'Check Environmental Flight Logs after visiting sector landmarks.',
  },
  {
    id: 'hb_production_4_487',
    module: 'production',
    title: 'Save Slots, Audio & Accessibility (Rev 4)',
    keybindHint: 'Career / Settings',
    steps: [
      'Use 3 manual save slots plus automatic checkpointing.',
      'Adjust Music, SFX, and Radio subtitle volumes independently.',
    ],
    tip: 'Adaptive quality automatically lowers expensive effects if frame rate drops.',
  },
  {
    id: 'hb_flight_5_498',
    module: 'flight',
    title: 'Responsive Thrust & Banking (Rev 5)',
    keybindHint: 'W / S / A / D',
    steps: [
      'Apply forward or reverse thrust smoothly.',
      'Notice the hull bank into turns to preview your lateral arc.',
      'Use Space to engage high-authority braking thrusters.',
    ],
    tip: 'Feather thrust before entering dense asteroid clusters.',
  },
  {
    id: 'hb_flight_5_510',
    module: 'flight',
    title: 'Lateral Thrusters & Quick Turn (Rev 5)',
    keybindHint: 'Z / X / B',
    steps: [
      'Use Z and X to strafe sideways without changing heading.',
      'Press B for a rapid 180-degree flip when reversing course.',
    ],
    tip: 'Combine lateral strafe with tractor towing to dodge drifting rocks.',
  },
  {
    id: 'hb_flight_5_521',
    module: 'flight',
    title: 'Controlled Dash & Roll (Rev 5)',
    keybindHint: 'V / , / .',
    steps: [
      'Press V for a short directional dash burst (2.6s cooldown).',
      'Use comma and period keys for optional roll attitude adjustments.',
    ],
    tip: 'Save Dash for clearing meteor showers or escaping tight pockets.',
  },
  {
    id: 'hb_salvage_5_532',
    module: 'salvage',
    title: 'Tether & Tractor Beam (Rev 5)',
    keybindHint: 'G',
    steps: [
      'Hold G within 72m of any salvage target to lock the tractor beam.',
      'Manage ship velocity so line tension stays below 80% on fragile pods.',
    ],
    tip: 'Route 60% power to Salvage [4] to extend tractor range.',
  },
  {
    id: 'hb_salvage_5_543',
    module: 'salvage',
    title: 'Interactive Docking Corridor (Rev 5)',
    keybindHint: 'E',
    steps: [
      'Align within 11m laterally of the station landing corridor.',
      'Reduce speed below 12 m/s within 23m and press E to dock.',
    ],
    tip: 'Enable Docking Assist in Difficulty settings for automatic lateral centering.',
  },
  {
    id: 'hb_systems_5_554',
    module: 'systems',
    title: 'Power Allocation Matrix (Rev 5)',
    keybindHint: '1 / 2 / 3 / 4',
    steps: [
      'Press 1 for Balanced, 2 for Engines, 3 for Shields, or 4 for Salvage.',
      'Shift power to Engines on timed runs or Salvage during heavy towing.',
    ],
    tip: 'Power shifts take effect immediately with zero cooldown.',
  },
  {
    id: 'hb_systems_5_565',
    module: 'systems',
    title: 'In-Flight Emergency Repairs (Rev 5)',
    keybindHint: 'R',
    steps: [
      'Heavy impacts can trigger thruster faults, fuel leaks, or scanner interference.',
      'Hold R to run the field repair cycle until the subsystem clears.',
    ],
    tip: 'Equipping Auto-Weld Repair Rig doubles repair speed.',
  },
  {
    id: 'hb_world_5_576',
    module: 'world',
    title: 'Living Stations & Traffic (Rev 5)',
    keybindHint: 'Visual / Radar',
    steps: [
      'Watch for rotating cargo cranes and blinking runway beacons at anchors.',
      'Civilian, patrol, and rescue vessels follow orbital lanes.',
    ],
    tip: 'Fly near landmarks to activate dormant beacons and decrypt flight logs.',
  },
  {
    id: 'hb_world_5_587',
    module: 'world',
    title: 'Environmental Events (Rev 5)',
    keybindHint: 'Hazard HUD',
    steps: [
      'Electrical storms drain boost reserve; solar flares elevate thruster heat.',
      'Meteor showers buffet unshielded hulls—pulse shields [F] to absorb hits.',
    ],
    tip: 'Reduced-motion settings automatically disable intense screen distortion.',
  },
  {
    id: 'hb_story_5_598',
    module: 'story',
    title: 'Factions & Campaign (Rev 5)',
    keybindHint: 'Story Tab',
    steps: [
      'Complete contracts for Survey Corps, Rescue Authority, Salvagers Guild, and Station Authority.',
      'Dialogue choices shape reputation, credits, and campaign outcomes.',
    ],
    tip: 'Check Environmental Flight Logs after visiting sector landmarks.',
  },
  {
    id: 'hb_production_5_609',
    module: 'production',
    title: 'Save Slots, Audio & Accessibility (Rev 5)',
    keybindHint: 'Career / Settings',
    steps: [
      'Use 3 manual save slots plus automatic checkpointing.',
      'Adjust Music, SFX, and Radio subtitle volumes independently.',
    ],
    tip: 'Adaptive quality automatically lowers expensive effects if frame rate drops.',
  },
];

export function getHandbookByModule(mod: HandbookTopic['module']): HandbookTopic[] {
  return PILOT_HANDBOOK.filter(t => t.module === mod);
}
