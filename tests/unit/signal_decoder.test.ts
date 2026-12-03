import { describe, expect, it } from 'vitest';
import { createSignalPuzzle, evaluateSignalMatch } from '../../src/game/signal_decoder';

describe('signal decoder', () => {
  it('locks onto harmonic signal when frequency and phase match target', () => {
    const puzzle = createSignalPuzzle(123);
    puzzle.currentFrequencyHz = puzzle.targetFrequencyHz;
    puzzle.currentPhaseDeg = puzzle.targetPhaseDeg;
    const match = evaluateSignalMatch(puzzle);
    expect(match.locked).toBe(true);
    expect(match.clarityPct).toBe(100);
  });
});
