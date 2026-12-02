import type { RadioMessage } from './types';

export class RadioComms {
  private queue: RadioMessage[] = [];
  private current: RadioMessage | null = null;
  private timer = 0;
  private history: RadioMessage[] = [];
  private seq = 0;

  push(
    speaker: string,
    channel: string,
    text: string,
    priority: RadioMessage['priority'] = 'routine',
    duration = 5.2
  ): RadioMessage {
    const msg: RadioMessage = {
      id: `radio_${++this.seq}`,
      speaker,
      channel,
      text,
      priority,
      duration,
    };
    this.history.unshift(msg);
    if (this.history.length > 24) this.history.pop();

    if (priority === 'alert') {
      this.current = msg;
      this.timer = duration;
    } else if (!this.current) {
      this.current = msg;
      this.timer = duration;
    } else {
      this.queue.push(msg);
    }
    return msg;
  }

  step(dt: number): RadioMessage | null {
    if (this.current) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.current = this.queue.shift() ?? null;
        this.timer = this.current ? this.current.duration : 0;
      }
    }
    return this.current;
  }

  active(): RadioMessage | null {
    return this.current;
  }

  recent(limit = 6): RadioMessage[] {
    return this.history.slice(0, limit);
  }

  clear(): void {
    this.queue = [];
    this.current = null;
    this.timer = 0;
  }
}

export const RADIO_TEMPLATES = {
  launch: [
    ['Commander Vance', 'KEPLER-ATC', 'Clear of the gantry, Pathfinder. Watch your lateral drift near the inner rocks.'],
    ['Traffic Control', 'KEPLER-ATC', 'Corridor green. Telemetry link locked and recording.'],
  ],
  collect: [
    ['Commander Vance', 'DISPATCH', 'Good catch. Signal confirmed in the cargo bay—keep sweeping the belt.'],
    ['Survey Relay', 'CORPS-NET', 'Telemetry packet uploaded. Proceed to the next beacon.'],
  ],
  emergency: [
    ['Ship AI', 'SYS-ALERT', 'Subsystem fault detected! Hold Repair [R] to stabilize before failure cascades.'],
  ],
  envEvent: [
    ['Orbital Watch', 'HAZARD-CH', 'Sensors picking up sudden orbital shear. Keep shields ready.'],
  ],
  readyToDock: [
    ['Dock Marshal', 'KEPLER-ATC', 'All primary targets secured. Align with the amber landing corridor to dock.'],
  ],
} as const;
