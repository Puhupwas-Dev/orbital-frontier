import { speed, type FlightState } from './model';

interface Lesson {
  title: string;
  instruction: string;
  completed: (state: FlightState) => boolean;
}

const LESSONS: readonly Lesson[] = [
  { title: 'Light the engines', instruction: 'Hold W, ↑, the touch thrust button, or the right trigger to begin moving.', completed: s => s.metrics.maxSpeed > 5 },
  { title: 'Find your heading', instruction: 'Turn with A/D, ←/→, or the left stick. The scanner keeps north at the top.', completed: s => Math.abs(s.heading) > 0.3 },
  { title: 'Make a controlled stop', instruction: 'Reach 10 m/s, then hold Space, BRAKE, or controller B until nearly stopped.', completed: s => s.metrics.maxSpeed >= 10 && speed(s) < 3 },
  { title: 'Recover the first signal', instruction: 'Follow the bearing guidance and fly through a mint survey core.', completed: s => s.collected > 0 },
  { title: 'Complete the survey', instruction: 'Use Q or Next signal to choose another core. Recover every remaining signal.', completed: s => s.collected === s.mission.cores },
  { title: 'Bring it home', instruction: 'Return to the amber station, brake below 12 m/s within 23 m, then press E or Dock.', completed: s => s.phase === 'complete' },
];

export interface TutorialStatus {
  visible: boolean;
  title: string;
  instruction: string;
  progress: number;
  total: number;
}

export class TutorialGuide {
  private lesson = 0;
  private skipped = false;

  reset(): void {
    this.lesson = 0;
    this.skipped = false;
  }

  skip(): void {
    this.skipped = true;
  }

  update(state: FlightState): TutorialStatus {
    while (this.lesson < LESSONS.length && LESSONS[this.lesson].completed(state)) this.lesson++;
    const current = LESSONS[this.lesson];
    return {
      visible: !!state.mission.practice && !this.skipped && !!current && (state.phase === 'flying' || state.phase === 'paused'),
      title: current?.title ?? 'Flight school complete',
      instruction: current?.instruction ?? 'You are ready for a scored expedition.',
      progress: Math.min(this.lesson + 1, LESSONS.length),
      total: LESSONS.length,
    };
  }
}
