export interface SignalPuzzle {
  id: string;
  targetFrequencyHz: number;
  targetPhaseDeg: number;
  toleranceHz: number;
  toleranceDeg: number;
  currentFrequencyHz: number;
  currentPhaseDeg: number;
  locked: boolean;
  rewardCredits: number;
}

export function createSignalPuzzle(seed: number): SignalPuzzle {
  const targetFrequencyHz = 10 + (Math.abs(seed * 7) % 80);
  const targetPhaseDeg = 15 + (Math.abs(seed * 13) % 320);
  return {
    id: `sig_${seed}`,
    targetFrequencyHz,
    targetPhaseDeg,
    toleranceHz: 4,
    toleranceDeg: 18,
    currentFrequencyHz: 50,
    currentPhaseDeg: 180,
    locked: false,
    rewardCredits: 260 + (Math.abs(seed) % 180),
  };
}

export function evaluateSignalMatch(puzzle: SignalPuzzle): {
  clarityPct: number;
  locked: boolean;
  hint: string;
} {
  const freqDiff = Math.abs(puzzle.targetFrequencyHz - puzzle.currentFrequencyHz);
  const phaseDiff = Math.abs(puzzle.targetPhaseDeg - puzzle.currentPhaseDeg);
  const freqScore = Math.max(0, 1 - freqDiff / 45);
  const phaseScore = Math.max(0, 1 - phaseDiff / 180);
  const clarityPct = Math.round(((freqScore + phaseScore) / 2) * 100);
  const locked = freqDiff <= puzzle.toleranceHz && phaseDiff <= puzzle.toleranceDeg;
  puzzle.locked = locked;

  let hint = 'Harmonic lock acquired!';
  if (!locked) {
    if (freqDiff > puzzle.toleranceHz) {
      hint = puzzle.currentFrequencyHz < puzzle.targetFrequencyHz ? 'Increase frequency (Hz)' : 'Decrease frequency (Hz)';
    } else {
      hint = puzzle.currentPhaseDeg < puzzle.targetPhaseDeg ? 'Shift phase angle higher' : 'Shift phase angle lower';
    }
  }

  return { clarityPct, locked, hint };
}
