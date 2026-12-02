export type ControllerLayoutId = 'standard' | 'ace' | 'salvage_rig' | 'accessible_one_stick';
export type TouchLayoutId = 'compact' | 'wide' | 'left_handed';

export interface ControllerProfile {
  id: ControllerLayoutId;
  name: string;
  description: string;
  deadzone: number;
  responseCurve: 'linear' | 'exponential';
  mappings: {
    thrustAxis: string;
    steerAxis: string;
    boostButton: string;
    brakeButton: string;
    tractorButton: string;
    dockButton: string;
    shieldButton: string;
  };
}

export const CONTROLLER_PROFILES: readonly ControllerProfile[] = [
  {
    id: 'standard',
    name: 'Standard Frontier',
    description: 'Left stick steers, right trigger thrusts, left trigger brakes, A docks.',
    deadzone: 0.15,
    responseCurve: 'linear',
    mappings: {
      thrustAxis: 'RT / LT',
      steerAxis: 'Left Stick X',
      boostButton: 'B / Circle',
      brakeButton: 'X / Square',
      tractorButton: 'LB / L1',
      dockButton: 'A / Cross',
      shieldButton: 'Y / Triangle',
    },
  },
  {
    id: 'ace',
    name: 'Ace Interceptor',
    description: 'Exponential steering curve for high-speed canyon weaving.',
    deadzone: 0.1,
    responseCurve: 'exponential',
    mappings: {
      thrustAxis: 'RT / LT',
      steerAxis: 'Left Stick X',
      boostButton: 'RB / R1',
      brakeButton: 'LB / L1',
      tractorButton: 'X / Square',
      dockButton: 'A / Cross',
      shieldButton: 'Y / Triangle',
    },
  },
  {
    id: 'salvage_rig',
    name: 'Salvage Rig',
    description: 'Dedicated bumper tractor lock for effortless towing.',
    deadzone: 0.18,
    responseCurve: 'linear',
    mappings: {
      thrustAxis: 'Right Stick Y',
      steerAxis: 'Left Stick X',
      boostButton: 'RT',
      brakeButton: 'LT',
      tractorButton: 'RB / R1',
      dockButton: 'A / Cross',
      shieldButton: 'B / Circle',
    },
  },
  {
    id: 'accessible_one_stick',
    name: 'One-Stick Accessible',
    description: 'Single-stick thrust & steering with forgiving deadzone.',
    deadzone: 0.22,
    responseCurve: 'linear',
    mappings: {
      thrustAxis: 'Left Stick Y',
      steerAxis: 'Left Stick X',
      boostButton: 'A / Cross',
      brakeButton: 'B / Circle',
      tractorButton: 'X / Square',
      dockButton: 'Y / Triangle',
      shieldButton: 'RB / R1',
    },
  },
];

export function applyResponseCurve(raw: number, deadzone: number, curve: 'linear' | 'exponential'): number {
  const abs = Math.abs(raw);
  if (abs < deadzone) return 0;
  const norm = (abs - deadzone) / (1 - deadzone);
  const shaped = curve === 'exponential' ? norm * norm : norm;
  return Math.sign(raw) * Math.min(1, shaped);
}
